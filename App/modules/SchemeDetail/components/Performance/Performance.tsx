'use client';

import * as Tabs from "@radix-ui/react-tabs";
import Box from "@ui/Box/Box";
import { getAlphaBetaSharpeRatio, getAnnualPeriodReturns, getMonthPeriodReturns, getQuarterPeriodReturns, getTrailingReturnChart } from "@App/api/scheme";
import { useEffect, useState } from 'react';
import styles from "../../SchemeDetail.module.scss";
import Period from "./Period";
import RatioSection from "./RatioSection";
import Summary from "./Summary";
import Trailing from "./Trailing";

export default function Performance({ schemeDetails }: any) {

    let dataForTrailing = {
        scheme_subcategory: schemeDetails?.scheme_subcategory,
        scheme_category: schemeDetails?.scheme_category
    }
    const [selectedTab, setSelectedTab] = useState('summary');
    let [trailingChart, settrailingChart] = useState<any>([]);
    let [ratio, setRatio] = useState<any>([]);
    let [annaulChartData, setAnnaulChartData] = useState<any>([]);
    let [quarterChartData, setQuarterChartData] = useState<any>([]);
    let [monthChartData, setMonthChartData] = useState<any>([]);




    const trailingReturnChartAPI = async () => {
        try {

            let payload = {
                scheme_id: schemeDetails.id,
            }
            const chartData = await getTrailingReturnChart(payload);

            if (chartData?.data?.data) {
                settrailingChart(chartData?.data?.data);
            }
        } catch (error) {
        }
    };

    const getAlphaBetaSharpeDataAPI = async () => {
        try {

            let payload = {
                id: schemeDetails.id,
                subcategory_id: schemeDetails?.subcategory_id
            }
            const chartData = await getAlphaBetaSharpeRatio(payload);

            if (chartData?.data?.data) {
                setRatio(chartData?.data?.data);
            }
        } catch (error) {
        }
    };

    const getAnnualPeriodReturnsAPI = async () => {
        try {

            let payload = {
                id: schemeDetails.id,
                subcategory_id: schemeDetails?.subcategory_id
            }
            const chartData = await getAnnualPeriodReturns(payload);

            if (chartData?.data?.data) {

                setAnnaulChartData(chartData?.data?.data);
            }
        } catch (error) {
        }
    };

    const getQuarterPeriodReturnsAPI = async () => {
        try {

            let payload = {
                id: schemeDetails.id,
                subcategory_id: schemeDetails?.subcategory_id
            }
            const chartData = await getQuarterPeriodReturns(payload);

            if (chartData?.data?.data) {

                setQuarterChartData(chartData?.data?.data);
            }
        } catch (error) {
        }
    };

    const getMonthlyPeriodReturnsAPI = async () => {
        try {

            let payload = {
                id: schemeDetails.id,
                subcategory_id: schemeDetails?.subcategory_id
            }
            const chartData = await getMonthPeriodReturns(payload);

            if (chartData?.data?.data) {

                setMonthChartData(chartData?.data?.data);
            }
        } catch (error) {
        }
    };

    let periodReturns = {
        periodReturnAnnual: annaulChartData,
        periodReturnQuarter: quarterChartData,
        periodReturnMonth: monthChartData,
        scheme_subcategory: schemeDetails?.scheme_subcategory,
        scheme_category: schemeDetails?.scheme_category
    }

    useEffect(() => {
        if (Object.keys(schemeDetails).length > 0) {

            trailingReturnChartAPI()
            getAlphaBetaSharpeDataAPI()
            getAnnualPeriodReturnsAPI()
            getQuarterPeriodReturnsAPI()
            getMonthlyPeriodReturnsAPI()
        }
    }, []);

    const scrollToSection = (sectionId: string) => {
        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <Tabs.Root defaultValue="summary">
            <Box className={`d-flex flex-column${styles.brCard}`}>
                <Box className={`${styles.TabsRoot}`} style={{ width: '116px', marginTop: '22px' }}>
                    <Box className={`${styles.Navigation}`}>
                        <Box
                            className={`${styles.Tab} ${selectedTab === 'summary' ? styles.TabActive : ''}`}
                            onClick={() => {
                                setSelectedTab('summary');
                                scrollToSection('summary');
                            }}
                        >
                            Summary
                        </Box>
                        <Box
                            className={`${styles.Tab} ${selectedTab === 'trailing' ? styles.TabActive : ''}`}
                            onClick={() => {
                                setSelectedTab('trailing');
                                scrollToSection('trailing');
                            }}
                        >
                            Trailing returns
                        </Box>
                        <Box
                            className={`${styles.Tab} ${selectedTab === 'period' ? styles.TabActive : ''}`}
                            onClick={() => {
                                setSelectedTab('period');
                                scrollToSection('period');
                            }}
                        >
                            Period returns
                        </Box>
                        <Box
                            className={`${styles.Tab} ${selectedTab === 'ratio' ? styles.TabActive : ''}`}
                            onClick={() => {
                                setSelectedTab('ratio');
                                scrollToSection('ratio');
                            }}
                        >
                            Alpha, beta and sharpe ratios
                        </Box>
             
                    </Box>
                </Box>
                <Box className={`${styles.schemeTabContent} col align-items-start bg-white- border- border-white rounded-3 py-3 px-3`}>
                    <Box className="col">
                        <Summary schemeDetails={schemeDetails} />
                        <Trailing trailingData={dataForTrailing} trailingChart={trailingChart} />
                        <Period periodReturnsCharts={periodReturns} />
                        <RatioSection ratioDataArray={ratio} />
                        {/* <Drawdowns /> */}
                    </Box>
                </Box>
            </Box>
        </Tabs.Root>
    );
}
