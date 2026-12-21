'use client';

import * as Tabs from "@radix-ui/react-tabs";
import Box from "@ui/Box/Box";
import styles from "../../SchemeDetail.module.scss";
import ReactECharts from 'echarts-for-react';
import React, { useState } from 'react';


interface TabTriggerProps {
    value: string;
    label: string;
}

function TabTrigger(props: TabTriggerProps) {
    
    return (
        <Tabs.Trigger className={styles.TabTrigger} value={props.value}>
            {props.label}
        </Tabs.Trigger>
    );
}
function Period({periodReturnsCharts}:any) {

  let [propsTab, setpropsTab] = useState<any>([]);

  let AnnaulArray = periodReturnsCharts.periodReturnAnnual
  let QuarterArray = periodReturnsCharts.periodReturnQuarter
  let MonthArray = periodReturnsCharts.periodReturnMonth


   

    const chartOptionsAnnual = {
        tooltip: {},
        grid: {
            left: "60",
            right: "30"
        },
        xAxis: {
            type: 'category',
            data: AnnaulArray.yearArray,
        },
        yAxis: {
            type: 'value',
            axisLabel: {
                show: true,
                formatter: '{value}%'
            },
            // minInterval: 20,
            splitLine: {
                show: true,
                lineStyle: {
                  color: "rgba(255, 255, 255, 0.05)"
                }
            }
        },
        legend: {
            data: ['Fund', 'Category ('+periodReturnsCharts?.scheme_category?.Name+' : '+periodReturnsCharts?.scheme_subcategory?.Name+')'],
            bottom: 0,
            itemShape: 'circle',
            textStyle: {
                color: "rgba(255, 255, 255, 1)"
            }
        },
        series: [
            {
                name: 'Fund',
                type: 'bar',
                color: "#0a5195",
                barWidth: 20,
                data: AnnaulArray.schemeReturnArray,
                label: {
                    show: true,
                    position: 'top',
                    rotate: 90,
                    offset: [20, 5],
                    formatter: '{c}%',
                    color: "rgba(255,255,255,0.7)",
                    shadowColor: "transparent",
                }
            },
            {
                name: 'Category ('+periodReturnsCharts?.scheme_category?.Name+' : '+periodReturnsCharts?.scheme_subcategory?.Name+')',
                type: 'bar',
                color: "#09a9c8",
                barWidth: 20,
                data: AnnaulArray.categoryReturnArray,
                label: {
                    show: true,
                    position: 'top',
                    rotate: 90,
                    offset: [20, 5],
                    formatter: '{c}%',
                    color: "rgba(255,255,255,0.7)",
                    shadowColor: "transparent",
                }
            }
        ]
    };

    const chartOptionsQuarter = {
        tooltip: {},
        grid: {
            left: "60",
            right: "30"
        },
        xAxis: {
            type: 'category',
            data: QuarterArray.quarterArray,
        },
        yAxis: {
            type: 'value',
            axisLabel: {
                show: true,
                formatter: '{value}%'
            },
            minInterval: 20,
            max: 80,
            min: -40,
            splitLine: {
                show: true,
                lineStyle: {
                  color: "rgba(255, 255, 255, 0.05)"
                }
            }
        },
        legend: {
            data: ['Fund', 'Category ('+periodReturnsCharts?.scheme_category?.Name+' : '+periodReturnsCharts?.scheme_subcategory?.Name+')'],
            bottom: 0,
            itemShape: 'circle',
            textStyle: {
                color: "rgba(255, 255, 255, 1)"
            }
        },
        series: [
            {
                name: 'Fund',
                type: 'bar',
                color: "#0a5195",
                barWidth: 20,
                data: QuarterArray.schemeReturnArray,
                label: {
                    show: true,
                    position: 'top',
                    rotate: 90,
                    offset: [20, 5],
                    formatter: '{c}%',
                    color: "rgba(255,255,255,0.7)",
                    shadowColor: "transparent",
                }
            },
            {
                name: 'Category ('+periodReturnsCharts?.scheme_category?.Name+' : '+periodReturnsCharts?.scheme_subcategory?.Name+')',
                type: 'bar',
                color: "#09a9c8",
                barWidth: 20,
                data: QuarterArray.categoryReturnArray,
                label: {
                    show: true,
                    position: 'top',
                    rotate: 90,
                    offset: [20, 5],
                    formatter: '{c}%',
                    color: "rgba(255,255,255,0.7)",
                    shadowColor: "transparent",
                }
            }
        ]
    };

    const chartOptionsMonth = {
        tooltip: {},
        grid: {
            left: "60",
            right: "30"
        },
        xAxis: {
            type: 'category',
            data: MonthArray.monthArray,
        },
        yAxis: {
            type: 'value',
            axisLabel: {
                show: true,
                formatter: '{value}%'
            },
            minInterval: 20,
            max: 80,
            min: -40,
            splitLine: {
                show: true,
                lineStyle: {
                  color: "rgba(255, 255, 255, 0.05)"
                }
            }
        },
        legend: {
            data: ['Fund', 'Category ('+periodReturnsCharts?.scheme_category?.Name+' : '+periodReturnsCharts?.scheme_subcategory?.Name+')'],
            bottom: 0,
            itemShape: 'circle',
            textStyle: {
                color: "rgba(255, 255, 255, 1)"
            }
        },
        series: [
            {
                name: 'Fund',
                type: 'bar',
                color: "#0a5195",
                barWidth: 20,
                data: MonthArray.schemeReturnArray,
                label: {
                    show: true,
                    position: 'top',
                    rotate: 90,
                    offset: [20, 5],
                    formatter: '{c}%',
                    color: "rgba(255,255,255,0.7)",
                    shadowColor: "transparent",
                }
            },
            {
                name: 'Category ('+periodReturnsCharts?.scheme_category?.Name+' : '+periodReturnsCharts?.scheme_subcategory?.Name+')',
                type: 'bar',
                color: "#09a9c8",
                barWidth: 20,
                data: MonthArray.categoryReturnArray,
                label: {
                    show: true,
                    position: 'top',
                    rotate: 90,
                    offset: [20, 5],
                    formatter: '{c}%',
                    color: "rgba(255,255,255,0.7)",
                    shadowColor: "transparent",
                }
            }
        ]
    };
    
    return (
        <div id='period'>
            <Box className={styles.tab2Row}>
                <Box className="col">
                    <Box className={styles.headingDetails}>
                        <Box className={styles.customText}>Period returns</Box>
                        <Box className={styles.summaryData}>
                            A look at yearly, quarterly and monthly returns of the scheme and the category. Toggle to view scheme’s percentile rank for each period.
                        </Box>
                    </Box>
                    <Box className={styles.chartContainer}>
                    <Box>
                        <Tabs.Root defaultValue="annual">
                        <Tabs.List className={`${styles.TabList} justify-content-start`} aria-label="Performance Data">
                            <TabTrigger value="annual"  label="Annual" />
                            <TabTrigger value="quarterly" label="Quarterly" />
                            <TabTrigger value="monthly" label="Monthly" />
                        </Tabs.List>
                        <Tabs.Content value="annual">
                            <ReactECharts option={chartOptionsAnnual} />
                        </Tabs.Content>
                        <Tabs.Content value="quarterly">
                            <ReactECharts option={chartOptionsQuarter} />
                        </Tabs.Content>
                        <Tabs.Content value="monthly">
                            <ReactECharts option={chartOptionsMonth} />
                        </Tabs.Content>
                        </Tabs.Root>
                    </Box>
                    </Box>
                </Box>
            </Box>
        </div>
    );
}

export default Period;
