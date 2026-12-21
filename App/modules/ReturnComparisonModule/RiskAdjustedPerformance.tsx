import React from 'react'
import style from "./ReturnComparison.module.scss";
import Box from '@ui/Box/Box'
import ReactECharts from "echarts-for-react";
import { MdCheck } from 'react-icons/md';

const RiskAdjustedPerformance = () => {

    const RiskAdjustedPerformanceChart = {
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: "none",
            }
        },
        legend: {
            show: false
        },
        grid: {
            show: false
        },
        xAxis: {
            show: false,
            data: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "30", "31"],
            splitLine: {
                show: false
            }
        },
        yAxis: {
            show: false,
            splitLine: {
                show: false
            }
        },
        series: [{
            //   name: "Sale",
            type: "bar",
            data: [5, -20, 36, 10, 10, 20, 4, 5, 20, -36, 10, 10, 20, 4, 5, 20, 36, -10, 10, 20, 4, 5, 20, 36, 10, 10, 20, 4, 5, 20, 36, 10, 10, 20, 4],
            label: {},
            barWidth: 3,
            barGap: "0%",
            barCategoryGap: 0
        }]
    };
    const RiskAdjustedPerformance = [
        {
            label: "Return",
            labelDescription: "(vis-a-vis best-worst in category)",
            schemeReturn: [
                {
                    schemeName: "Nipon",
                    schemeColor: "#27ABBA ",
                    minValue: 9.11,
                    currentValue: 22.36,
                    maxValue: 27.11,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "#1AFC4B",
                    minValue: 4.11,
                    currentValue: 6.36,
                    maxValue: 7.11,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "rgb(160, 32, 240)",
                    minValue: 4.11,
                    currentValue: 5.36,
                    maxValue: 10.11,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "#3dbacc",
                    minValue: 1.11,
                    currentValue: 6.36,
                    maxValue: 39.11,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "pink",
                    minValue: 9.11,
                    currentValue: 22.36,
                    maxValue: 27.11,
                },
            ]
        },
        {
            label: "Monthly SIP",
            labelDescription: "(of 1000)",
            schemeSIP: [
                {
                    schemeName: "Nipon",
                    investedValue: 36000,
                    currentValue: 52858.1,
                },
                {
                    schemeName: "Axix",
                    investedValue: 36000,
                    currentValue: 52858.1,
                },
                {
                    schemeName: "Axix",
                    investedValue: 36000,
                    currentValue: 52858.1,
                },
                {
                    schemeName: "Axix",
                    investedValue: 36000,
                    currentValue: 52858.1,
                },
                {
                    schemeName: "Axix",
                    investedValue: 36000,
                    currentValue: 52858.1,
                },
            ]
        },
        {
            label: "Monthly Outperformance",
            schemeOutperformance: [
                {
                    schemeName: "Nipon",
                    schemeColor: "#27ABBA ",
                    value: 80,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "#1AFC4B",
                    value: 50,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "rgb(160, 32, 240)",
                    value: 30,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "#3dbacc",
                    value: 55,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "pink",
                    value: 72,
                },
            ]
        },
        {
            label: "Volatility",
            schemeVolatility: [
                {
                    schemeName: "Nipon",
                    schemeColor: "#27ABBA ",
                    value: 6.92,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "#1AFC4B",
                    value: 0.8,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "rgb(160, 32, 240)",
                    value: 1.79,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "#3dbacc",
                    value: 1.28,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "pink",
                    value: 50,
                },
            ]
        },
        {
            label: "Beta",
            schemeBeta: [
                {
                    schemeName: "Nipon",
                    schemeColor: "#27ABBA ",
                    value: 0.78,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "#1AFC4B",
                    value: 0.23,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "rgb(160, 32, 240)",
                    value: 0.69,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "#3dbacc",
                    value: 0.44,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "pink",
                    value: "-",
                },
            ]
        },
        {
            label: "Sharpe Ratio",
            schemeSharpeRatio: [
                {
                    schemeName: "Nipon",
                    schemeColor: "#27ABBA ",
                    value: 2.44,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "#1AFC4B",
                    value: 0.5,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "rgb(160, 32, 240)",
                    value: -0.01,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "#3dbacc",
                    value: 0.46,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "pink",
                    value: "",
                },
            ]
        },
        {
            label: "Jensen Alpha",
            schemeJensenAlpha: [
                {
                    schemeName: "Nipon",
                    schemeColor: "#27ABBA ",
                    value: 12.48,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "#1AFC4B",
                    value: 0.34,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "rgb(160, 32, 240)",
                    value: 0.14,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "#3dbacc",
                    value: 1.19,
                },
                {
                    schemeName: "Axix",
                    schemeColor: "pink",
                    value: "-",
                },
            ]
        },
    ];
    return (
        <>
            <Box className={`${style.mycard}`}>
                <Box className={`${style.cardTitle}`}>
                    <Box className={`d-flex align-items-center justify-content-between`}>
                        <Box>RISK ADJUSTED PERFORMANCE</Box>
                        <Box className={`d-flex gap-2 mx-3`}>
                            <Box className={`${style.chartTabDark}`}>
                                <Box className="mx-auto">1Y</Box>
                            </Box>
                            <Box className={`${style.chartTabLight}`}>
                                <Box className="mx-auto">3Y</Box>
                            </Box>
                            <Box className={`${style.chartTabLight}`}>
                                <Box className="mx-auto">5Y</Box>
                            </Box>
                        </Box>
                        <Box className={`${style.note}`}>* Annualized returns are displayed for 1 year and above.</Box>
                    </Box>
                </Box>

                <Box className={`px-md-3`}>
                    {
                        RiskAdjustedPerformance?.length && RiskAdjustedPerformance.map((sector, i) => {
                            return (

                                <Box className={`row row-cols-1 row-cols-sm-6 g-0`}>
                                    <Box className={`col`}>
                                        <Box className={`${style.schemeTopSection}`}>
                                            <Box className={`${style.schemeColumn}`}>
                                                <Box className={`${style.compareRow}`}>
                                                    <Box>
                                                        {sector.label}
                                                        <Box className={`${style.labelDes}`}>{sector.labelDescription}</Box>
                                                    </Box>
                                                </Box>
                                            </Box>
                                        </Box>
                                    </Box>
                                    {sector?.schemeReturn?.length && sector.schemeReturn.map(scheme => {
                                        return (

                                            <Box className={`col`}>
                                                <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`} >
                                                        <Box className={`${style.compareRow2} flex-wrap`}>
                                                            <Box className={`col col-12 text-end`}>{scheme?.currentValue}%</Box>
                                                            <Box className={`col col-12 ${style.progressBar}`}><Box className={`col ${style.progress}`} style={{ width: `${scheme?.currentValue}%` }}></Box></Box>
                                                            <Box className={`col col-6`}>{scheme?.minValue}%</Box>
                                                            <Box className={`col col-6 text-end`}>{scheme?.maxValue}%</Box>
                                                        </Box>
                                                    </Box>
                                                </Box>
                                            </Box>
                                        )
                                    })}
                                    {sector?.schemeSIP?.length && sector.schemeSIP.map(scheme => {
                                        return (

                                            <Box className={`col`}>
                                                <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`} >
                                                        <Box className={`${style.compareRow} flex-wrap`}>
                                                            <Box className={`col col-6 text-end pe-3`}>Invested Amt.</Box><Box className={`col col-6`}>{scheme?.investedValue}</Box>
                                                            <Box className={`col col-6 text-end pe-3`}>Current Amt.</Box><Box className={`col col-6`}>{scheme?.currentValue}</Box>
                                                        </Box>
                                                    </Box>
                                                </Box>
                                            </Box>
                                        )
                                    })}
                                    {sector?.schemeOutperformance?.length && sector.schemeOutperformance.map(scheme => {
                                        return (

                                            <Box className={`col`}>
                                                <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`} >
                                                        <Box className={`${style.compareRow} flex-wrap flex-column`}>
                                                            <ReactECharts
                                                                option={RiskAdjustedPerformanceChart}
                                                                style={{ height: 100, width: "100%" }}
                                                                opts={{ renderer: "svg" }}
                                                            />
                                                            <Box className={`text-center ${style.result}`}><span className={``}>{scheme?.value}%</span> +ve months</Box>
                                                        </Box>
                                                    </Box>
                                                </Box>
                                            </Box>
                                        )
                                    })}
                                    {sector?.schemeVolatility?.length && sector.schemeVolatility.map(scheme => {
                                        return (

                                            <Box className={`col`}>
                                                <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`} >
                                                        <Box className={`${style.compareRow}`}>
                                                            <Box className={`col col-12 text-center`}>{scheme?.value} %</Box>
                                                        </Box>
                                                        <MdCheck className={`${style.tickMark}`}  />
                                                    </Box>
                                                </Box>
                                            </Box>
                                        )
                                    })}
                                    {sector?.schemeBeta?.length && sector.schemeBeta.map(scheme => {
                                        return (

                                            <Box className={`col`}>
                                                <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`} >
                                                        <Box className={`${style.compareRow}`}>
                                                            <Box className={`col col-12 text-center`}>{scheme?.value}</Box>
                                                        </Box>
                                                        <MdCheck className={`${style.tickMark}`}  />
                                                    </Box>
                                                </Box>
                                            </Box>
                                        )
                                    })}
                                    {sector?.schemeSharpeRatio?.length && sector.schemeSharpeRatio.map(scheme => {
                                        return (

                                            <Box className={`col`}>
                                                <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`} >
                                                        <Box className={`${style.compareRow}`}>
                                                            <Box className={`col col-12 text-center`}>{scheme?.value}</Box>
                                                        </Box>
                                                        <MdCheck className={`${style.tickMark}`}  />
                                                    </Box>
                                                </Box>
                                            </Box>
                                        )
                                    })}
                                    {sector?.schemeJensenAlpha?.length && sector.schemeJensenAlpha.map(scheme => {
                                        return (

                                            <Box className={`col`}>
                                                <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`} >
                                                        <Box className={`${style.compareRow}`}>
                                                            <Box className={`col col-12 text-center`}>{scheme?.value} %</Box>
                                                        </Box>
                                                        <MdCheck className={`${style.tickMark}`}  />
                                                    </Box>
                                                </Box>
                                            </Box>
                                        )
                                    })}
                                </Box>
                            )
                        })
                    }
                </Box>


            </Box>
        </>
    )
}

export default RiskAdjustedPerformance