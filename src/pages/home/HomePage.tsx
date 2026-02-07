import './HomePage.css';
import { useEffect } from 'react';
import { Text, Grid, Row, Col } from 'rsuite';
import Library from "../../components/home/Library";

const HomePage = () => {
    useEffect(() => {
        const fetchData = async () => {
            await window.settingsService.createStore();
        };

        fetchData();
    }, []);

    return (
        <>
            <Grid fluid>
                <Row>
                    <Col span={24}>
                        <Text className="home-label" size="3xl" weight="bold">Home</Text>
                    </Col>
                </Row>
                <Row mt={20}>
                    <Col span={24}>
                        <Library />
                    </Col>
                </Row>
            </Grid>
        </>
    );
};

export default HomePage;
