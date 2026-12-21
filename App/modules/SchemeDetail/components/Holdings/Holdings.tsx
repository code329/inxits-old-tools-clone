'use client';

import React, { useEffect, useState } from 'react';
import Box from "@ui/Box/Box";
import * as Tabs from "@radix-ui/react-tabs";
// import styles from './Holdings.module.scss';
import styles from '../../SchemeDetail.module.scss';
import Snapshots from './Snapshots';
import Allocation from './Allocation';
import TopHolding from './TopHoldings';
import Sector from './Sector';
import { getHoldingLastThreeMonth } from '@App/api/scheme';

export default function Holdings(propData: any) {
    const [selectedTab, setSelectedTab] = useState('snapshots');
    const [holdingData, setHoldingData] = useState({});
    const schemeData = propData?.schemeDetails
    const scrollToSection = (sectionId: string) => {
        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({ behavior: 'smooth' });
        }
    };

    useEffect(() => {
        if (Object.keys(schemeData).length > 0) {

        getHoldingLastThreeMonthData()
        }
    }, [])

    const getHoldingLastThreeMonthData = async () => {
        try {
            const obj = {
                ISIN: schemeData?.schemeISIN
            }
            const data = await getHoldingLastThreeMonth(obj)
            if (data.data?.data) {
                setHoldingData(data.data?.data)
            }

        } catch (err) {

        }
    }

    return (
        <Tabs.Root defaultValue="snapshots">
            <Box className={`d-flex flex-column${styles.brCard}`}>
                <Box className={`${styles.TabsRoot}`} style={{ width: '116px', marginTop: '22px' }}>
                    <Box className={`${styles.Navigation}`}>
                        <Box
                            className={`${styles.Tab} ${selectedTab === 'snapshots' ? styles.TabActive : ''}`}
                            onClick={() => {
                                setSelectedTab('snapshots');
                                scrollToSection('snapshots');
                            }}
                        >
                            Holding snapshot
                        </Box>
                        <Box
                            className={`${styles.Tab} ${selectedTab === 'allocation' ? styles.TabActive : ''}`}
                            onClick={() => {
                                setSelectedTab('allocation');
                                scrollToSection('allocation');
                            }}
                        >
                            Asset allocation
                        </Box>
                        <Box
                            className={`${styles.Tab} ${selectedTab === 'topHoldings' ? styles.TabActive : ''}`}
                            onClick={() => {
                                setSelectedTab('topHoldings');
                                scrollToSection('topHoldings');
                            }}
                        >
                            Top holdings
                        </Box>
                        <Box
                            className={`${styles.Tab} ${selectedTab === 'sector' ? styles.TabActive : ''}`}
                            onClick={() => {
                                setSelectedTab('sector');
                                scrollToSection('sector');
                            }}
                        >
                            Sector allocation
                        </Box>
                    </Box>
                </Box>
                <Box className={`${styles.schemeTabContent} col align-items-start bg-white- border- border-white rounded-3 py-3 px-3`}>
                    <Box className="col">
                        {Object.keys(holdingData).length > 0 ? (
                            <>
                                <Snapshots schemeDetails={propData?.schemeDetails} holdingData={holdingData} />
                                <Allocation holdingData={holdingData} />
                                <TopHolding holdingData={holdingData} />
                                <Sector holdingData={holdingData} />
                            </>

                        ) : <></>

                        }

                    </Box>
                </Box>
            </Box>
        </Tabs.Root>
    );
}
