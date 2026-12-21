'use client';

import { useState } from "react";
import Box from "@ui/Box/Box";
import styles from "./Holdings.module.scss";
import { FaArrowAltCircleUp, FaSortDown, FaArrowAltCircleDown, FaSortUp, FaSort } from "react-icons/fa";
import * as Tabs from "@radix-ui/react-tabs";
import { ConfigProvider, Space, Table } from "antd";

function TopHolding(prop: any) {
    const holdingData = prop?.holdingData
    let monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];


    let months = Object.keys(holdingData.topHoldingData).sort((a, b) => {
        const [monthA, yearA] = a.split(' ');
        const [monthB, yearB] = b.split(' ');

        // First, compare by year (convert to numbers for proper comparison)
        if (Number(yearA) !== Number(yearB)) {
            return Number(yearA) - Number(yearB);
        }

        // If years are the same, compare by month using monthOrder
        return monthNames.indexOf(monthA) - monthNames.indexOf(monthB);
    });
    const lastThreemonths = months.slice(-3);

    const [list, setShowList] = useState(holdingData.topHoldingData[lastThreemonths[0]])

    const [selectedTab, setSelectedTab] = useState(lastThreemonths[0]);

    const columns = [
        {
            title: '',
            dataIndex: 'name',
            key: 'name',
        },
        {
            title: 'Weight (%)',
            dataIndex: 'portfolio_weighting',
            key: 'portfolio_weighting',
            render: ((value: any, record: any) => (value) ? value.toFixed(2): 0),

            sorter: (a: any, b: any) => a.portfolio_weighting - b.portfolio_weighting,

        },
        {
            title: 'Change (%)',
            dataIndex: 'portfolio_weighting',
            key: 'Change',
            render: ((value: any, record: any) => calcChange(value, record)),
            sorter: (a: any, b: any) => a.portfolio_weighting - b.portfolio_weighting,


        },
    ];

    const onChangeTab = (event: any) => {
        setSelectedTab(event)
        setShowList(holdingData.topHoldingData[event])
    }

    const calcChange = (weight: any, record: any) => {
        const index = months.indexOf(selectedTab)
        if (index)
            if (index >= 1) {
                const lastMonth = months[index - 1];
                const lastMonthData = holdingData.topHoldingData[lastMonth]
                const find = lastMonthData.find((item: any) => {
                    return record.ticker == item?.ticker
                })
                if (find) {
                    weight = weight - find?.portfolio_weighting
                }

            }

        weight = weight ? weight.toFixed(2) : 0
        return <Space>
            {weight}
            {weight < 0 ? (
                <FaArrowAltCircleDown className={styles.down} />
            ) : (
                <FaArrowAltCircleUp className={styles.up} />
            )}
        </Space>

    }



    return (
        <div id='topHoldings'>
            <Box className={styles.tab2Row}>
                <Box className="col">
                    <Box className={styles.headingDetails}>
                        <Box className={styles.customText}>Top holdings</Box>
                        <Box className={styles.summaryData}>
                            A look at top holdings of the scheme (and MoM change) split across Indian Equities, Foreign Equities, Debt and Others (primarily Cash).
                        </Box>
                    </Box>
                    <Box>
                        <Tabs.Root value={selectedTab} onValueChange={onChangeTab}>
                            <Tabs.List className={styles.TabsList} aria-label='hello'>
                                {
                                    lastThreemonths?.length > 0 ? lastThreemonths.map((item: any, index: number) => {
                                        return (
                                            <>
                                                <Tabs.Trigger className={styles.TabsTrigger} value={item}>
                                                    {item}
                                                </Tabs.Trigger>
                                            </>
                                        )
                                    }) : <></>
                                }


                            </Tabs.List>
                        </Tabs.Root>
                        <Box className={`${styles.exploreBox}`}>
                            <Box className="table-responsive">
                                <ConfigProvider
                                    theme={{
                                        components: {
                                            Table: {
                                                headerBg: "rgba(255,255,255,0.05)",
                                                headerColor: "#ffffff",
                                                borderColor: "rgba(255,255,255,0.2)",
                                                colorText: "#ffffff",
                                                colorBgContainer: "rgba(20,20,20,0)",
                                                rowExpandedBg: "rgba(20,20,20,1)",
                                                rowHoverBg: "rgba(255,255,255,0.1)",
                                                colorLinkActive	:'red',
                                                colorLinkHover	:'red',
                                                fixedHeaderSortActiveBg:'red',
                                                colorIcon:'rgba(255,255,255,0.5)',
                                                colorIconHover:'rgba(255,255,255,0.8)',
                                            },
                                        },
                                    }}
                                >
                                    <Table className={styles.holdindTable} dataSource={list} columns={columns} pagination={false} showSorterTooltip={{ target: 'sorter-icon' }}
                                    />
                                </ConfigProvider>

                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Box>
        </div>
    );
}

export default TopHolding;
