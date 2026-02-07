import './SettingsPage.css';
import { Text, Grid, Row, Col } from 'rsuite';
import LibrarySettings from '../../components/settings/LibrarySettings';
import CalibreSettings from '../../components/settings/CalibreSettings';
import AmazonSettings from '../../components/settings/AmazonSettings';
import SmtpSettings from '../../components/settings/SmtpSettings';

const SettingsPage = () => {
    return (
        <>
            <Grid fluid>
                <Row>
                    <Col span={24}>
                        <Text className="settings-label" size="3xl" weight="bold">Settings</Text>
                    </Col>
                </Row>
                <Row mt={20}>
                    <Col span={24}>
                        <Text className="settings-label" size="xl" weight="semibold">Library Settings</Text>
                    </Col>
                </Row>
                <Row mt={10}>
                    <Col span={24}>
                        <LibrarySettings />
                    </Col>
                </Row>
                <Row mt={20}>
                    <Col span={24}>
                        <Text className="settings-label" size="xl" weight="semibold">Calibre Settings</Text>
                    </Col>
                </Row>
                <Row mt={10}>
                    <Col span={24}>
                        <CalibreSettings />
                    </Col>
                </Row>
                <Row mt={20}>
                    <Col span={24}>
                        <Text className="settings-label" size="xl" weight="semibold">Amazon Settings</Text>
                    </Col>
                </Row>
                <Row mt={10}>
                    <Col span={24}>
                        <AmazonSettings />
                    </Col>
                </Row>
                <Row mt={20}>
                    <Col span={24}>
                        <Text className="settings-label" size="xl" weight="semibold">SMTP Settings</Text>
                    </Col>
                </Row>
                <Row mt={10}>
                    <Col span={24}>
                        <SmtpSettings />
                    </Col>
                </Row>
            </Grid>
        </>
    );
};

export default SettingsPage;
