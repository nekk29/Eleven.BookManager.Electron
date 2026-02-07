import net from 'node:net';
import path from 'node:path';

/*
 * GNOME on Wayland keeps a launched app "starting", and out of the dock, until it gets the
 * launch token back or 15 seconds pass. Electron does not send it back, so we do it here
 * with a minimal Wayland client calling gtk_shell1.set_startup_id(token).
 * Other desktops do not offer gtk_shell1, so this does nothing there.
 */

const DISPLAY_ID = 1;
const REGISTRY_ID = 2;
const REGISTRY_DONE_ID = 3;
const GTK_SHELL_ID = 4;
const REQUEST_DONE_ID = 5;

const uint32 = (value: number): Buffer => {
    const buffer = Buffer.alloc(4);
    buffer.writeUInt32LE(value);
    return buffer;
};

// Wayland strings: length (with the final NUL), bytes, padding to 4 bytes.
const text = (value: string): Buffer => {
    const bytes = Buffer.from(`${value}\0`);
    const padding = Buffer.alloc((4 - (bytes.length % 4)) % 4);
    return Buffer.concat([uint32(bytes.length), bytes, padding]);
};

const request = (objectId: number, opcode: number, ...args: Buffer[]): Buffer => {
    const body = Buffer.concat(args);
    return Buffer.concat([uint32(objectId), uint32(((8 + body.length) << 16) | opcode), body]);
};

const sendStartupId = (socketPath: string, token: string): void => {
    const socket = net.createConnection(socketPath);
    let pending = Buffer.alloc(0);
    let gtkShellName: number | undefined;

    socket.setTimeout(3000, () => socket.destroy());
    socket.on('error', (error) => console.warn('Startup notification failed:', error.message));

    socket.on('connect', () => {
        socket.write(Buffer.concat([
            request(DISPLAY_ID, 1, uint32(REGISTRY_ID)), // wl_display.get_registry
            request(DISPLAY_ID, 0, uint32(REGISTRY_DONE_ID)), // wl_display.sync
        ]));
    });

    socket.on('data', (data) => {
        pending = Buffer.concat([pending, data]);

        while (pending.length >= 8) {
            const objectId = pending.readUInt32LE(0);
            const header = pending.readUInt32LE(4);
            const size = header >>> 16;
            const opcode = header & 0xffff;
            if (size < 8 || pending.length < size) {
                break;
            }
            const body = pending.subarray(8, size);
            pending = pending.subarray(size);

            if (objectId === DISPLAY_ID && opcode === 0) { // wl_display.error
                socket.destroy();
                return;
            }
            if (objectId === REGISTRY_ID && opcode === 0) { // wl_registry.global
                const length = body.readUInt32LE(4);
                if (body.toString('utf8', 8, 8 + length - 1) === 'gtk_shell1') {
                    gtkShellName = body.readUInt32LE(0);
                }
            }
            if (objectId === REGISTRY_DONE_ID) {
                if (gtkShellName === undefined) {
                    socket.end();
                    return;
                }
                socket.write(Buffer.concat([
                    // wl_registry.bind
                    request(REGISTRY_ID, 0, uint32(gtkShellName), text('gtk_shell1'), uint32(3), uint32(GTK_SHELL_ID)),
                    request(GTK_SHELL_ID, 1, text(token)), // gtk_shell1.set_startup_id
                    request(DISPLAY_ID, 0, uint32(REQUEST_DONE_ID)), // wl_display.sync
                ]));
            }
            if (objectId === REQUEST_DONE_ID) {
                socket.end();
                return;
            }
        }
    });
};

/** Tells the desktop that the app has started. Only the first call does anything. */
export const completeStartupNotification = (): void => {
    const token = process.env.XDG_ACTIVATION_TOKEN || process.env.DESKTOP_STARTUP_ID;
    const runtimeDir = process.env.XDG_RUNTIME_DIR;
    const display = process.env.WAYLAND_DISPLAY;

    if (process.platform !== 'linux' || !token || !runtimeDir || !display) {
        return;
    }

    // The token is single use, and programs started by the app must not inherit it.
    delete process.env.XDG_ACTIVATION_TOKEN;
    delete process.env.DESKTOP_STARTUP_ID;

    sendStartupId(path.resolve(runtimeDir, display), token);
};
