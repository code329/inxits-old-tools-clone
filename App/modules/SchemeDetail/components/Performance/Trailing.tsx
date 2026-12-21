'use client';

import Box from "@ui/Box/Box";
import styles from "../../SchemeDetail.module.scss";
import ReactECharts from 'echarts-for-react';

function Trailing({trailingData,trailingChart}:any) {


    let legendName1 = 'Fund'
    let legendName2 = 'Category ('+trailingData?.scheme_category?.Name+' : '+trailingData?.scheme_subcategory?.Name+')'


    const chartOptions = {
        tooltip: {},
        grid: {
            left: "30",
            right: "30"
        },
        xAxis: {
            type: 'category',
            data: ['1Y', '3Y', '5Y', '10Y'],
        },
        yAxis: {
            type: 'value',
            axisLine: {
                show: true
            },
            axisTick: {
                show: false
            },
            axisLabel: {
                show: false
            },
            splitLine: {
                show: true,
                lineStyle: {
                  color: "rgba(255, 255, 255, 0.05)"
                }
            }
        },
        legend: {
            data: [legendName1, legendName2],
            bottom: 0,
            itemShape: 'circle',
            textStyle: {
                color: "rgba(255, 255, 255, 1)"
            }
        },
        series: [
            {
                name: legendName1,
                type: 'bar',
                data: trailingChart?.schemeArray,
                color: "#0a5195",
                barWidth: 20,
                label: {
                    show: true,
                    position: 'top',
                    rotate: 90,
                    offset: [20, 5],
                    formatter: '{c}%',
                    color: "rgba(255,255,255,0.7)",
                    shadowColor: "transparent",
                },
            },
            {
                name: legendName2,
                type: 'bar',
                data: trailingChart?.catArray,
                color: "#09a9c8",
                barWidth: 20,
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
        <div id='trailing'>
            <Box className={styles.tab2Row}>
                <Box className="col">
                    <Box className={styles.headingDetails}>
                        <Box className={styles.customText}>Trailing Returns</Box>
                        <Box className={styles.summaryData}>
                            Trailing returns of the scheme along with average returns of the category. To view table, toggle to table view.
                        </Box>
                    </Box>
                    <Box className={styles.chartContainer}>
                        <ReactECharts option={chartOptions} />
                    </Box>
                </Box>
            </Box>
        </div>
    );
}

export default Trailing;
