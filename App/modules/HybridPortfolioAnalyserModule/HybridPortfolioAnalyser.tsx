import Box from "@ui/Box/Box";
import Layout from "@App/shared/components/Layout";
import React, { useEffect, useMemo, useRef, useState } from "react";
import style from "./HybridPortfolioAnalyser.module.scss";
import styles from "../SchemeDetail/SchemeDetail.module.scss";
import Image from "next/image";
import star from "/public/star/star0.png";
import star1 from "/public/star/star1.png";
import star2 from "/public/star/star2.png";
import star3 from "/public/star/star3.png";
import star4 from "/public/star/star4.png";
import star5 from "/public/star/star5.png";

import { getDebtAllocationList, getEquityAllocationList, getEquityDebtAllocation, getHoldingClassificationList, getRiskAdjustedPerformanceDataList, getSchemeGraphDataReturnComparison, getSchemelist, getSectorAllocation, getSubCategoryList } from "@App/api/scheme";
import { showToast } from "@App/services/displayErrorService";
import PageSubHeaderModule from "@App/shared/components/PageSubHeader/PageSubHeader";
import { ConfigProvider, Rate, Select, Switch } from "antd";
import ReactECharts from "echarts-for-react";
import { MdClose } from "react-icons/md";
import * as Tabs from "@radix-ui/react-tabs";
import { IoCaretDownOutline, IoSearchOutline } from "react-icons/io5";
import { GRAPH_COLORS, USER_DATA } from "@App/utils/constants";
import { getLS } from "@App/utils/helpers";
import { BYPASS_VALIDATION } from "@App/devBypass";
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

const showStarsRating = (rating: number) => {
  const images: any = {
    0: star,
    1: star1,
    2: star2,
    3: star3,
    4: star4,
    5: star5,
  };

  return rating ? images[rating] : images[0];
};



const Title: React.FC<Readonly<{ title?: string }>> = (props) => (
  <Box align="center" justify="space-between">
    {props.title}
    <a href="https://www.google.com/search?q=antd" target="_blank" rel="noopener noreferrer">
      more
    </a>
  </Box>
);

const renderItem = (title: string, count: number) => ({
  value: title,
  label: (
    <Box className="d-flex justify-content-between align-items-center">
      {title}
      <span>
        {/* <UserOutlined />  */}
        {count}
      </span>
    </Box>
  ),
});

const HybridPortfolioAnalyserModule = () => {
  let getMonthDate = addMonths(new Date(), -6);
  let fromDate = dateFormat(getMonthDate)
  let toDate = dateFormat(new Date())

  let [schemeData, setSchemeData] = useState([]);
  let [subCategoryData, setSubCategoryData] = useState([]);
  const [loader, setLoader] = useState(false);
  const [schemeSelect, setSchemeSelect] = useState<any>({});
  const [allSchemeSelect, setAllSchemeSelect] = useState<any>([]);
  const [allSchemeAllocation, setAllSchemeAllocation] = useState<any>([]);
  const [sectorAllocationData, setSectorAllocationData] = useState<any>([])
  const [assteAllocationData, setAssteAllocationData] = useState<any>([])
  const [topHoldingData, setTopHoldingData] = useState<any>([])
  const [selctorArray, setSelctorArray] = useState<any>([])
  const [schemeNameArr, setSchemeNameArr] = useState<any>([])
  let month = new Date().getUTCMonth();
  let year = new Date().getUTCFullYear();
  const [isSearchEnabled, setIsSearchEnabled] = useState(false);
  const [arrowDownIcon, setArrowDownIcon] = useState<any>(<IoCaretDownOutline color={"#FFF"}></IoCaretDownOutline>);
  const [switchData, setSwitchData] = useState<boolean>(false);

  let lastMonthfirstDay = new Date(year, month - 1, 1); //get first date of the month

  let getMonthDate1 = addYears(new Date(lastMonthfirstDay), 1);
  let fromDate1 = dateFormat(getMonthDate1)
  let toDate1 = dateFormat(new Date(lastMonthfirstDay))
  let [activeTab, setActiveTab] = useState<any>("sixMonth");
  let [activeTabEquity, setActiveTabEquity] = useState<any>("oneYear");
  let [activeTabDebt, setActiveTabDebt] = useState<any>("oneYear");
  let [filter, setFilter] = useState<any>({ 'fromDate': fromDate, 'toDate': toDate, 'id': 258 });
  let [filterEquity, setFilterEquity] = useState<any>({ 'fromDate': fromDate1, 'toDate': toDate1, 'Tab': "oneYearRisk" });
  let [filterDebt, setFilterDebt] = useState<any>({ 'fromDate': fromDate1, 'toDate': toDate1, 'Tab': "oneYearRisk" });

  let [activeTabRisk, setActiveTabRisk] = useState<any>("oneYearRisk");
  let [filterRisk, setFilterRisk] = useState<any>({ 'fromDate': fromDate1, 'toDate': toDate1, 'Tab': "oneYearRisk" });

  let [inputFromDate, setInputFromDate] = useState<any>();
  let [inputToDate, setInputToDate] = useState<any>();
  let [legendData, setLegendData] = useState<any>([]);
  let [seriesData, setSeriesData] = useState<any>([]);
  let [seriesEquityData, setSeriesEquityData] = useState<any>([]);
  let [seriesDebtData, setSeriesDebtData] = useState<any>([]);
  let [riskAdjustedPerformanceData, setRiskAdjustedPerformanceData] = useState<any>();
  let [holdingClassificationDebt, setHoldingClassificationDebt] = useState<any>();
  let [holdingClassificationEquity, setHoldingClassificationEquity] = useState<any>();

  let [riskReturnData, setRiskReturnData] = useState<any>();
  let [schemeLabel, setSchemeLabel] = useState<any>('');
  let [subCategoryLabel, setsSubCategoryLabel] = useState<any>('');

  let [isShowChart, setIsShowChart] = useState(false)
  let [riskReturnSchemeArr, setRiskReturnSchemeArr] = useState<any>();
  let [equityMinMaxChartData, setEquityMinMaxChartData] = useState<any>([]);
  let [debtMinMaxChartData, setDebtMinMaxChartData] = useState<any>([]);
  let [returnMinMaxChartData, setReturnMinMaxChartData] = useState<any>([]);




  let date = new Date();
  let formattedDate = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  // const barColor = ["#952f4b", "#b44671", "#cd5a91", "#e76db0", "#ff80ce", "#ff94d5", "#ffafe0", "#f9b4de"];
  // const barColor = ["#6A2C01", "#8B3B01", "#A24904", "#D25A02", "#F66802", "#F37B18", "#F19552", "#FDA667", "#FCBA8A", "#F7DBC8"];
  const barColor = ["#6aacbe", "#3891a9", "#067593", "#055e76", "#033b4a"];
  const chColor = ["#0a5195", "#067593", "#09a9c8", "#37beb0", "#0c6170", "#08aad2", "#8c8c94"]
  const chartRef: any = useRef(null);
  const chartRef1: any = useRef(null);
  const chartRef2: any = useRef(null);
  const barWidth = 40;

  // const debtChart = {
  //   xAxis: {
  //     type: 'category',
  //     data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  //     splitLine: {
  //       show: false
  //     }
  //   },
  //   yAxis: {
  //     type: 'value',
  //     splitLine: {
  //       show: false
  //     }
  //   },
  //   series: [
  //     {
  //       data: [820, 932, 901, 934, 1290, 1330, 1320],
  //       type: 'line',
  //       smooth: true
  //     },
  //     {
  //       data: [ 934, 1290, 1330, 820, 932, 901,1320],
  //       type: 'line',
  //       smooth: true
  //     }
  //   ]
  // };

  const customStylesMorning = `
  /* Higher specificity targeting Ant Design Rate stars */
    .ant-rate-star {
    font-size: 11px;
  }

  .ant-rate-star .ant-rate-star-first,
  .ant-rate-star .ant-rate-star-second {
    color:rgba(91, 90, 90, 0.3) !important; /* grey for unselected stars */
  }
  .ant-rate-star.ant-rate-star-full .ant-rate-star-first,
  .ant-rate-star.ant-rate-star-full .ant-rate-star-second {
    color: #ffd700 !important; /* Yellow for selected stars */
  }
`;
  const holdingClassificationChart: any = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        // Use axis to trigger tooltip
        type: 'none' // 'shadow' as default; can also be 'line' or 'shadow'
      },
      // backgroundColor: "#6a6a6a",
      borderRadius: 20,
      textStyle: {
        // color: "white",
        fontSize: 12
      },
      showContent: false
    },
    legend: {
      bottom: "0%",
      textStyle: {
        color: "rgba(255, 255, 255, 1)"
      }
    },
    grid: {
      left: '3%',
      // right: '4%',
      // bottom: '3%',
      top: 'top',
      width: '100%',
      containLabel: true,
    },
    xAxis: {
      show: false,
      type: 'value',
      splitLine: {
        show: false
      }
    },
    yAxis: {
      axisLine: {
        show: false
      },
      axisTick: {
        show: false
      },
      type: 'category',
      splitLine: {
        show: false
      },
      axisLabel: {
        color: "rgba(255, 255, 255, 1)",
        width: "100%",
        overflow: "break"
      },
      data: schemeNameArr
    },
    color: barColor,
    series: [
      {
        name: 'SOV',
        type: 'bar',
        stack: 'total',
        stackType: '100%',
        barGap: '20%',
        label: {
          show: true,
          color: "#fff",
          fontFamily: "IntertightRegular",
          fontSize: 11,
          position: "top",
          align: "center"
        },
        emphasis: {
          focus: 'series'
        },
        data: holdingClassificationDebt?.SOV,
        animationEasing: 'sinusoidalIn',
        animationDuration: 800,
        animationDurationUpdate: 1500
      },
      {
        name: 'AAA',
        type: 'bar',
        stack: 'total',
        stackType: '100%',
        barWidth: barWidth,
        barGap: '20%',
        label: {
          show: true,
          color: "#fff",
          fontFamily: "IntertightRegular",
          fontSize: 11,
          position: "top",
          align: "center"
        },
        emphasis: {
          focus: 'series'
        },
        data: holdingClassificationDebt?.AAA,
        animationEasing: 'sinusoidalIn',
        animationDuration: 800,
        animationDurationUpdate: 1500
      },
      {
        name: 'AA',
        type: 'bar',
        stack: 'total',
        stackType: '100%',
        barWidth: barWidth,
        barGap: '20%',
        // barCategoryGap:'20%',
        label: {
          show: true,
          color: "#fff",
          fontFamily: "IntertightRegular",
          fontSize: 11,
          position: "top",
          align: "center"
        },
        emphasis: {
          focus: 'series'
        },
        data: holdingClassificationDebt?.AA,
        animationEasing: 'sinusoidalIn',
        animationDuration: 800,
        animationDurationUpdate: 1500
      },
      {
        name: 'A',
        type: 'bar',
        stack: 'total',
        stackType: '100%',
        barWidth: barWidth,
        barGap: '20%',
        label: {
          show: true,
          color: "#fff",
          fontFamily: "IntertightRegular",
          fontSize: 11,
          position: "top",
          align: "right"
        },
        emphasis: {
          focus: 'series'
        },
        data: holdingClassificationDebt?.A,
        animationEasing: 'sinusoidalIn',
        animationDuration: 800,
        animationDurationUpdate: 1500
      },
      {
        name: 'UNRATED',
        type: 'bar',
        stack: 'total',
        stackType: '100%',
        barGap: '20%',
        barCategoryGap: '20%',
        label: {
          show: true,
          color: "#fff",
          fontFamily: "IntertightRegular",
          fontSize: 11,
          position: ["50%", "-40%"],
          align: "left"
        },
        emphasis: {
          focus: 'series'
        },
        data: holdingClassificationDebt?.Unrated,
        animationEasing: 'sinusoidalIn',
        animationDuration: 800,
        animationDurationUpdate: 1500
      }
    ],
    media: [
      {
        query: {
          maxWidth: 576
        },
        option: {
          yAxis: {
            axisLabel: {
              width: "100",
            },
          },
        }
      },
      {
        option: {
          yAxis: {
            axisLabel: {
              width: "100%",
            },
          },
        }
      }
    ]
  };

  const holdingClassificationEquityChart: any = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        // Use axis to trigger tooltip
        type: 'none' // 'shadow' as default; can also be 'line' or 'shadow'
      },
      // backgroundColor: "#6a6a6a",
      borderRadius: 20,
      textStyle: {
        // color: "white",
        fontSize: 12
      },
      showContent: false
    },
    legend: {
      bottom: "0%",
      textStyle: {
        color: "rgba(255, 255, 255, 1)"
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      show: false,
      type: 'value',
      splitLine: {
        show: false
      },
    },
    yAxis: {
      axisLine: {
        show: false
      },
      axisTick: {
        show: false
      },
      type: 'category',
      splitLine: {
        show: false
      },
      axisLabel: {
        color: "rgba(255, 255, 255, 1)",
        width: "100%",
        overflow: "break"
      },
      data: schemeNameArr
    },
    color: barColor,
    series: [
      {
        name: 'Large Cap',
        type: 'bar',
        stack: 'x',
        barWidth: barWidth,
        barGap: '20%',
        label: {
          show: true,
          color: "#fff",
          fontFamily: "IntertightRegular",
          fontSize: 11,
          position: "top",
          align: "center"
        },
        emphasis: {
          focus: 'series'
        },
        data: holdingClassificationEquity?.marketcap_large,
        animationEasing: 'sinusoidalIn',
        animationDuration: 800,
        animationDurationUpdate: 1500
      },
      {
        name: 'Mid Cap',
        type: 'bar',
        stack: 'x',
        barWidth: barWidth,
        barGap: '20%',
        label: {
          show: true,
          color: "#fff",
          fontFamily: "IntertightRegular",
          fontSize: 11,
          position: "top",
          align: "center"
        },
        emphasis: {
          focus: 'series'
        },
        data: holdingClassificationEquity?.marketcap_mid,
        animationEasing: 'sinusoidalIn',
        animationDuration: 800,
        animationDurationUpdate: 1500
      },
      {
        name: 'Small Cap',
        type: 'bar',
        stack: 'x',
        barWidth: barWidth,
        barGap: '20%',
        label: {
          show: true,
          color: "#fff",
          fontFamily: "IntertightRegular",
          fontSize: 11,
          position: "top",
          align: "right"
        },
        emphasis: {
          focus: 'series'
        },
        data: holdingClassificationEquity?.marketcap_small,
        animationEasing: 'sinusoidalIn',
        animationDuration: 800,
        animationDurationUpdate: 1500
      },
      {
        name: 'Micro',
        type: 'bar',
        stack: 'x',
        barWidth: barWidth,
        barGap: '20%',
        label: {
          show: true,
          color: "#fff",
          fontFamily: "IntertightRegular",
          fontSize: 11,
          position: ["50%", "-40%"],
          align: "left"
        },
        emphasis: {
          focus: 'series'
        },
        data: holdingClassificationEquity?.marketcap_micro
      }
    ],
    media: [
      {
        query: {
          maxWidth: 576
        },
        option: {
          yAxis: {
            axisLabel: {
              width: "100",
            },
          },
        }
      },
      {
        option: {
          yAxis: {
            axisLabel: {
              width: "100%",
            },
          },
        }
      }
    ]
  };

  let debtChart = {
    tooltip: {
      trigger: "axis",
      formatter: function (params: any) {
        let date = new Date(params?.[0]?.axisValueLabel);
        var formattedDate = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        var output = 'Date: ' + formattedDate + '<br/>';
        output += '<table width="100%">';
        let loop = seriesData.length;

        for (let i = 0; i < loop; i++) {
          const value: any = (params[i]?.data) ? parseFloat(params[i].data[1]).toFixed(2) : 'NaN';
          if (value !== 'NaN') {
            output += `<tr>
                <td>${params[i].marker}</td>
                <td>${params[i].seriesName}</td>
                <td class="text-end text-bold tabular-nums"><strong>${value}</strong></td>
              </tr>`;
          }
        }
        return output + '</table>';
      },
      confine: true,
      axisPointer: {
        type: "none",
      },
      // backgroundColor: "#6a6a6a",
      borderRadius: 20,
      textStyle: {
        // color: "white",
        fontSize: 12
      }
    },
    legend: {
      icon: "circle",
      textStyle: {
        color: "rgba(255, 255, 255, 1)"
      },
      data: legendData,
    },
    Animation: true,
    animationDuration: 2000,
    AnimationEasing: "circularIn",
    grid: {
      top: "25%",
      left: "8%",
      right: "4%",
      bottom: "15%",
      containLabel: true,
    },
    dataZoom: [
      {
        type: 'slider',
        bottom: '5%',
        height: 20,
        // start: 0,
        // end: 50
      },
      // {
      //   start: 0,
      //   end: 10
      // }
    ],
    xAxis: [
      {
        type: "time",
        boundaryGap: false,
        // min: filter.fromDate,
        max: filter.toDate,
        hideOverlap: true,
        minInterval: 1,
        maxInterval: `${activeTabDebt == 'oneYear' || activeTabDebt == 'threeYear' || activeTabDebt == 'fiveYear' || activeTabDebt == 'Max' ? 'year' : ''}`,
        axisLabel: {
          formatter: `${activeTabDebt == 'oneYear' || activeTabDebt == 'threeYear' || activeTabDebt == 'fiveYear' || activeTabDebt == 'Max' ? "{MMM}-{yyyy}" : "{dd}-{MMM}"} `,
          rotate: 45,
          interval: 'auto',
          hideOverlap: true,
        },
        splitLine: {
          show: false
        }
      },
    ],
    yAxis: [
      {
        type: "value",
        boundaryGap: [0, '100%'],
        // maxInterval: 50,
        min: Math.min(...debtMinMaxChartData),
        max: Math.max(...debtMinMaxChartData),
        // maxInterval: `${activeTab == 'oneMonth' ? 100 : 50}`,
        // min: (graphData?.data?.getMinValue) ? getFloorRoundValue(Math.round(graphData?.data?.getMinValue),500) : 0,
        // max: (graphData?.data?.getMaxValue) ? getRoundValue(Math.round(graphData?.data?.getMaxValue),500) : 0,
        splitLine: {
          show: true,
          lineStyle: {
            // color: "rgba(255, 255, 255, 0.05)",
            color: "rgba(0,0,0,0.1)"
          }
        }
      },
    ],
    series: [],

  };

  useEffect(() => {
    if (allSchemeSelect?.length > 0) {
      let instance: any = chartRef.current.getEchartsInstance();
      instance.setOption({
        series: seriesDebtData,
      }, {
        replaceMerge: ['series']
      })
    }
  }, [seriesDebtData])
  // let getSeriesDebtData = useMemo(() => {

  //   debtChart.series = seriesDebtData

  // }, [seriesDebtData])
  let equityChart = {
    tooltip: {
      trigger: "axis",
      formatter: function (params: any) {
        let date = new Date(params?.[0]?.axisValueLabel);
        var formattedDate = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        var output = 'Date: ' + formattedDate + '<br/>';
        output += '<table width="100%">';
        let loop = seriesData.length;
        for (let i = 0; i < loop; i++) {
          const value: any = (params[i]?.data) ? parseFloat(params[i].data[1]).toFixed(2) : 'NaN';
          if (value !== 'NaN') {
            output += `<tr>
                <td>${params[i].marker}</td>
                <td>${params[i].seriesName}</td>
                <td class="text-end text-bold tabular-nums"><strong>${value}</strong></td>
              </tr>`;
          }
        }
        return output + '</table>';
      },
      confine: true,
      axisPointer: {
        type: "none",
      },
      // backgroundColor: "#6a6a6a",
      borderRadius: 20,
      textStyle: {
        // color: "white",
        fontSize: 12
      }
    },
    legend: {
      icon: "circle",
      textStyle: {
        color: "rgba(255, 255, 255, 1)"
      },
      data: legendData,
    },
    Animation: true,
    animationDuration: 2000,
    AnimationEasing: "circularIn",
    grid: {
      top: "25%",
      left: "8%",
      right: "4%",
      bottom: "15%",
      containLabel: true,
    },
    dataZoom: [
      {
        type: 'slider',
        bottom: '5%',
        height: 20,
        // start: 0,
        // end: 50
      },
      // {
      //   start: 0,
      //   end: 10
      // }
    ],
    xAxis: [
      {
        type: "time",
        boundaryGap: false,
        // min: filter.fromDate,
        max: filter.toDate,
        hideOverlap: true,
        minInterval: 1,
        maxInterval: `${activeTabEquity == 'oneYear' || activeTabEquity == 'threeYear' || activeTabEquity == 'fiveYear' || activeTabEquity == 'Max' ? 'year' : ''}`,
        axisLabel: {
          formatter: `${activeTabEquity == 'oneYear' || activeTabEquity == 'threeYear' || activeTabEquity == 'fiveYear' || activeTabEquity == 'Max' ? "{MMM}-{yyyy}" : "{dd}-{MMM}"} `,
          rotate: 45,
          interval: 'auto',
          hideOverlap: true,
        },
        splitLine: {
          show: false
        }
      },
    ],
    yAxis: [
      {
        type: "value",
        boundaryGap: [0, '100%'],
        // maxInterval: 50,
        min: Math.min(...equityMinMaxChartData),
        max: Math.max(...equityMinMaxChartData),
        // maxInterval: `${activeTab == 'oneMonth' ? 100 : 50}`,
        // min: (graphData?.data?.getMinValue) ? getFloorRoundValue(Math.round(graphData?.data?.getMinValue),500) : 0,
        // max: (graphData?.data?.getMaxValue) ? getRoundValue(Math.round(graphData?.data?.getMaxValue),500) : 0,
        splitLine: {
          show: true,
          lineStyle: {
            // color: "rgba(255, 255, 255, 0.05)"
            color: "rgba(0,0,0,0.1)"
          }
        }
      },
    ],
    series: [],
  };

  useEffect(() => {
    if (allSchemeSelect?.length > 0) {
      let instance: any = chartRef1.current.getEchartsInstance();
      instance.setOption({
        series: seriesEquityData,

      }, {
        replaceMerge: ['series']
      })
    }
  }, [seriesEquityData])

  let option = {
    tooltip: {
      trigger: "axis",
      formatter: function (params: any) {
        let date = new Date(params?.[0]?.axisValueLabel);
        var formattedDate = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        var output = 'Date: ' + formattedDate + '<br/>';
        output += '<table width="100%">';
        let loop = seriesData.length;
        for (let i = 0; i < loop; i++) {
          const value: any = (params[i]?.data) ? parseFloat(params[i].data[1]).toFixed(2) : 'NaN';
          if (value !== 'NaN') {
            output += `<tr>
                <td>${params[i].marker}</td>
                <td>${params[i].seriesName}</td>
                <td class="text-end text-bold tabular-nums"><strong>${value}</strong></td>
              </tr>`;
          }
        }
        return output + '</table>';
      },
      confine: true,
      axisPointer: {
        type: "none",
      },
      // backgroundColor: "#6a6a6a",
      borderRadius: 20,
      textStyle: {
        // color: "white",
        fontSize: 12
      }
    },
    legend: {
      icon: "circle",
      textStyle: {
        color: "rgba(255, 255, 255, 1)"
      },
      data: legendData,
    },
    Animation: true,
    animationDuration: 2000,
    AnimationEasing: "circularIn",
    grid: {
      top: "25%",
      left: 60,
      right: "4%",
      //   bottom: "3%",
      //   containLabel: true,
    },
    dataZoom: [
      {
        type: 'slider',
        // start: 0,
        // end: 50
      },
      // {
      //   start: 0,
      //   end: 10
      // }
    ],
    xAxis: [
      {
        type: "time",
        boundaryGap: false,
        // min: filter.fromDate,
        max: filter.toDate,
        hideOverlap: true,
        minInterval: 1,
        maxInterval: `${activeTab == 'oneMonth' ? 'year' : activeTab == 'sixMonth' || activeTab == 'oneYear' || activeTab == 'threeYear' || activeTab == 'fiveYear' || activeTab == 'tenYear' || activeTab == 'Max' ? 'year' : ''}`,
        axisLabel: {
          formatter: `${activeTab == 'threeYear' || activeTab == 'fiveYear' || activeTab == 'tenYear' || activeTab == 'Max' ? "{MMM}-{yyyy}" : "{dd}-{MMM}"} `,
          rotate: 0,
        },
        splitLine: {
          show: false
        }
      },
    ],
    yAxis: [
      {
        type: "value",
        boundaryGap: [0, '100%'],
        // maxInterval: 50,
        min: Math.min(...returnMinMaxChartData),
        max: Math.max(...returnMinMaxChartData),
        // maxInterval: `${activeTab == 'oneMonth' ? 100 : 50}`,
        // min: (graphData?.data?.getMinValue) ? getFloorRoundValue(Math.round(graphData?.data?.getMinValue),500) : 0,
        // max: (graphData?.data?.getMaxValue) ? getRoundValue(Math.round(graphData?.data?.getMaxValue),500) : 0,
        splitLine: {
          show: true,
          lineStyle: {
            color: "rgba(255, 255, 255, 0.05)"
          }
        }
      },
    ],
    series: [],
  };

  useEffect(() => {
    if (allSchemeSelect?.length > 0) {
      let instance2: any = chartRef2.current.getEchartsInstance();
      instance2.setOption({
        series: seriesData,

      }, {
        replaceMerge: ['series']
      })
    }
  }, [seriesData])
  // let getSeriesData = useMemo(() => {
  //   option.series = seriesData

  // }, [seriesData])

  function getRoundValue(value: any, roundTo: any) {
    var modValue = Math.round(value % roundTo);

    if (modValue == 0) {
      return value;
    }
    else {
      var result = (value - modValue) + roundTo;

      return result;
    }
  }

  function getFloorRoundValue(value: any, roundTo: any) {
    var modValue = Math.round(value % roundTo);

    if (modValue == 0) {
      return value;
    }
    else {
      return (value - modValue);
    }
  }

  const onChangeDebt = (value: any) => {
    setActiveTabDebt(value)

    if (value == 'oneYear') {
      let getMonthDate = addYears(new Date(), 1);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilterDebt({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == 'threeYear') {
      let getMonthDate = addYears(new Date(), 3);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilterDebt({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == 'fiveYear') {
      let getMonthDate = addYears(new Date(), 5);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilterDebt({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == 'Max') {
      // let getMonthDate = addYears(new Date(), 10);
      // let fromDate = dateFormat(getMonthDate)
      // let toDate = dateFormat(new Date())
      setFilterDebt({ 'tab': 'Max' })
    }

  }

  const onChangeEquity = (value: any) => {
    setActiveTabEquity(value)

    if (value == 'oneYear') {
      let getMonthDate = addYears(new Date(), 1);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilterEquity({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == 'threeYear') {
      let getMonthDate = addYears(new Date(), 3);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilterEquity({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == 'fiveYear') {
      let getMonthDate = addYears(new Date(), 5);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilterEquity({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == 'Max') {
      // let getMonthDate = addYears(new Date(), 10);
      // let fromDate = dateFormat(getMonthDate)
      // let toDate = dateFormat(new Date())
      setFilterEquity({ 'tab': 'Max' })
    }

  }

  const onChangePeriod = (value: any) => {
    setActiveTab(value)
    if (value == 'oneMonth') {
      let getMonthDate = addMonths(new Date(), -1);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilter({ 'fromDate': fromDate, 'toDate': toDate })
      // getGraphData()
    }
    if (value == 'sixMonth') {
      let getMonthDate = addMonths(new Date(), -6);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilter({ 'fromDate': fromDate, 'toDate': toDate })
      // getGraphData()
    }
    if (value == 'oneYear') {
      let getMonthDate = addYears(new Date(), 1);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilter({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == 'threeYear') {
      let getMonthDate = addYears(new Date(), 3);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilter({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == 'fiveYear') {
      let getMonthDate = addYears(new Date(), 5);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilter({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == 'tenYear') {
      let getMonthDate = addYears(new Date(), 10);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilter({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == 'Max') {
      // let getMonthDate = addYears(new Date(), 10);
      // let fromDate = dateFormat(getMonthDate)
      // let toDate = dateFormat(new Date())
      setFilter({ 'tab': 'Max' })
    }

  }


  const getHoldingClassification = async (SchemeData: any) => {
    try {

      setLoader(true);
      let SchemeArr = []
      let SchemeIdArr = []
      let SchemeNameArr = []
      let scheme_type_arr = []

      for (const element of SchemeData) {
        SchemeArr.push(element.schemeISIN)
        SchemeIdArr.push(element.id)
        SchemeNameArr.push(element.schemeName)
        scheme_type_arr.push(element.scheme_type)
      }
      setSchemeNameArr(SchemeNameArr)

      let obj = {
        'SchemeIdArr': SchemeIdArr,
        'SchemeArr': SchemeArr,
        'scheme_type_arr': scheme_type_arr,
      }

      const data = await getHoldingClassificationList(obj);

      if (data.data) {
        let dataArr = data?.data?.data;
        setHoldingClassificationDebt(dataArr?.Debt)
        setHoldingClassificationEquity(dataArr?.Equity)
        setLoader(false);
      }
    } catch (error) {
      setLoader(false);
    }
  };



  const getEquityAllocation = async (filterData: any, data: any) => {
    try {
      let SchemeNames: any[] = []
      let EquityArray: any = []
      let minMaxArray: any = []


      let index = 0
      setIsShowChart(false)
      // let colors = ["#8010E8", "#E753AF", '#A446BB', '#EA7879', '#4ABFD9']
      // let colors = ["#0a5195", "#067593", "#09a9c8", "#37beb0", "#0c6170", "#08aad2", "#8c8c94"]
      let colors = GRAPH_COLORS

      const callapi = async (index: number, scheme: any) => {
        const rec = scheme[index]

        if (rec) {
          SchemeNames.push(rec?.schemeName)
          filterData.isin = rec.schemeISIN
          filterData.scheme_type = rec.scheme_type
          filterData.subcategory_id = rec.subcategory_id
          const data = await getEquityAllocationList(filterData);
          if (data.data) {

            let dd: any = {
              name: rec.schemeName,
              type: "line",
              // symbol: "none",
              showSymbol: false,
              smooth: true,
              areaStyle: {
                opacity: 0,
              },
              lineStyle: {
                width: 2
              },
              // emphasis: {
              // focus: "series",
              // },
              data: data?.data?.data?.schemeArray || [],
              // data: firstOption,
              color: colors[index]
            }
            EquityArray.push(dd)
            minMaxArray.push(data?.data?.data.getMinValue)
            minMaxArray.push(data?.data?.data.getMaxValue)

            index++
            callapi(index, scheme);
          }

        } else {
          setLegendData(SchemeNames)
          if (EquityArray.length > 0) {

            setSeriesEquityData(EquityArray)
            setEquityMinMaxChartData(minMaxArray)

          } else {
            setSeriesEquityData([])
          }
          setIsShowChart(true)

        }


      }


      const res = callapi(index, data)


    } catch (error) {
    }
  };
  useMemo(async () => {
    await getEquityAllocation(filterEquity, allSchemeSelect)
  }, [filterEquity])


  const getDebtAllocation = async (filterData: any, data: any) => {
    try {
      let SchemeNames: any[] = []
      let DebtArray: any = []
      let minMaxArray: any = []

      let index = 0
      setIsShowChart(false)
      // let colors = ["#8010E8", "#E753AF", '#A446BB', '#EA7879', '#4ABFD9']
      // let colors = ["#0a5195", "#067593", "#09a9c8", "#37beb0", "#0c6170", "#08aad2", "#8c8c94"]
      let colors = GRAPH_COLORS

      const callapi = async (index: number, scheme: any) => {
        const rec = scheme[index]


        if (rec) {
          SchemeNames.push(rec?.schemeName)
          filterData.isin = rec.schemeISIN
          filterData.scheme_type = rec.scheme_type
          filterData.subcategory_id = rec.subcategory_id
          const data = await getDebtAllocationList(filterData);
          if (data.data) {

            let dd: any = {
              name: rec.schemeName,
              type: "line",
              // symbol: "none",
              showSymbol: false,
              smooth: true,
              areaStyle: {
                opacity: 0,
              },
              lineStyle: {
                width: 2
              },
              // emphasis: {
              // focus: "series",
              // },
              data: data?.data?.data?.DebtArray || [],
              // data: firstOption,
              color: colors[index]
            }
            DebtArray.push(dd)
            minMaxArray.push(data?.data?.data.getMinValue)
            minMaxArray.push(data?.data?.data.getMaxValue)
            index++
            callapi(index, scheme);
          }

        } else {
          setLegendData(SchemeNames)
          if (DebtArray.length > 0) {
            setSeriesDebtData(DebtArray)
            setDebtMinMaxChartData(minMaxArray)
          } else {
            setSeriesDebtData([])
          }
          setIsShowChart(true)
        }
      }

      const res = callapi(index, data)

    } catch (error) {
    }
  };
  useMemo(async () => {
    await getDebtAllocation(filterDebt, allSchemeSelect)
  }, [filterDebt])

  const getRiskAdjustedPerformanceData = async (filterRisk: any, SchemeData: any) => {
    try {
      setLoader(true);
      let SchemeArr = []
      let SchemeIdArr = []
      for (const element of SchemeData) {
        SchemeArr.push(element.schemeISIN)
        SchemeIdArr.push(element.id)
      }
      let obj = {
        'SchemeIdArr': SchemeIdArr,
        'SchemeArr': SchemeArr,
        'filterRisk': filterRisk,
      }

      const data = await getRiskAdjustedPerformanceDataList(obj);
      if (data.data) {
        setRiskAdjustedPerformanceData(data?.data?.data)
        setLoader(false);
      }
    } catch (error) {
      setLoader(false);
    }
  };

  // useMemo(async () => {

  // }, [filterRisk])

  useEffect(() => {
    getRiskAdjustedPerformanceData(filterRisk, allSchemeSelect)

    //   async () => {
    //     try {
    //       await getRiskAdjustedPerformanceData(filterRisk, allSchemeSelect)
    //     } catch (e) {
    //     }
    // }
  }, [filterRisk])


  function addMonths(date: any, months: any) {
    date.setMonth(date.getMonth() + months);
    return date;
  }

  function addYears(date: any, years: any) {
    date.setFullYear(date.getFullYear() - years);
    return date;
  }

  function dateFormat(date: any) {
    var currentDate = new Date(date)
    var day = currentDate.getDate()
    var month = currentDate.getMonth() + 1
    var year = currentDate.getFullYear();
    return year + "-" + month + "-" + day;
  }

  const onChangeFromDate = (e: any) => {
    setInputFromDate(e.target.value)
    if (inputToDate < e.target.value) {
      alert('Please Select From Date Less than to To Date')
      setInputFromDate(null)
    } else {
      if (inputToDate) {
        const date1: Date = new Date(inputToDate);
        const date2: Date = new Date(e.target.value);
        const differenceInMs: number =
          Math.abs(date2.getTime() - date1.getTime());
        const millisecondsInDay: number = 1000 * 60 * 60 * 24;
        const differenceInDays: number = Math.floor(differenceInMs / millisecondsInDay);

        if (differenceInDays <= 31) {
          setActiveTab('oneMonth')
        } else if (differenceInDays <= 180) {
          setActiveTab('sixMonth')
        } else if (differenceInDays > 180) {
          setActiveTab('threeYear')
        }
        setFilter({ 'fromDate': e.target.value, 'toDate': (inputToDate) ? inputToDate : null, 'id': 258 })
        // getGraphData()

      }
    }
  }



  const getGraphData = async (filterData: any, data: any) => {
    try {
      let SchemeNames: any[] = []
      let SchemeArr: any = []
      let minMaxArray: any[] = []
      let index = 0
      setIsShowChart(false)
      // let colors = ["#8010E8", "#E753AF", '#A446BB', '#EA7879', '#4ABFD9']
      // let colors = ["#0a5195", "#067593", "#09a9c8", "#37beb0", "#0c6170", "#08aad2", "#8c8c94"]
      let colors = GRAPH_COLORS

      const callapi = async (index: number, scheme: any) => {
        const rec = scheme[index]
        if (rec) {
          SchemeNames.push(rec?.schemeName)
          filterData.id = rec.id
          const data = await getSchemeGraphDataReturnComparison(filterData);
          if (data.data) {


            let dd: any = {
              name: rec.schemeName,
              type: "line",
              // symbol: "none",
              showSymbol: false,
              smooth: true,
              areaStyle: {
                opacity: 0,
              },
              lineStyle: {
                width: 2
              },
              // emphasis: {
              // focus: "series",
              // },
              data: data?.data?.data?.schemeArray || [],
              // data: firstOption,
              color: colors[index]
            }
            SchemeArr.push(dd)
            minMaxArray.push(data?.data?.data?.getMinValue)
            minMaxArray.push(data?.data?.data?.getMaxValue)

            index++
            callapi(index, scheme);
          }

        } else {
          setLegendData(SchemeNames)
          if (SchemeArr.length > 0) {
            setSeriesData(SchemeArr)
            setReturnMinMaxChartData(minMaxArray)

          } else {
            setSeriesData([])
          }
          setIsShowChart(true)

        }


      }


      const res = callapi(index, data)




    } catch (error) {
    }
  };


  useMemo(async () => {
    await getGraphData(filter, allSchemeSelect)
  }, [filter])



  const onChangeToDate = (e: any) => {


    setInputToDate(e.target.value)
    if (inputFromDate > e.target.value) {
      alert('Please Select From Date Less than to To Date')
      setInputToDate(null)
    } else {
      const date1: Date = new Date(e.target.value);
      const date2: Date = new Date(inputFromDate);
      const differenceInMs: number =
        Math.abs(date2.getTime() - date1.getTime());
      const millisecondsInDay: number = 1000 * 60 * 60 * 24;
      const differenceInDays: number = Math.floor(differenceInMs / millisecondsInDay);

      if (differenceInDays <= 31) {
        setActiveTab('oneMonth')
      } else if (differenceInDays <= 180) {
        setActiveTab('sixMonth')
      } else if (differenceInDays > 180) {
        setActiveTab('threeYear')
      }
      setFilter({ 'fromDate': (inputFromDate) ? inputFromDate : null, 'toDate': e.target.value, 'id': 258 })
      getGraphData({ 'fromDate': (inputFromDate) ? inputFromDate : null, 'toDate': e.target.value, 'id': 258 }, allSchemeSelect)
    }
  }

  useEffect(() => {
    getSubCategory();

  }, []);
  const getSubCategory = async () => {
    try {
      setLoader(true);
      const data = await getSubCategoryList(3);
      if (data.data) {
        let subCategories = data?.data?.data?.filter((subCategory: any) => (subCategory?.Name != "Arbitrage" && subCategory?.Name != "Fund of Funds"))
        setSubCategoryData(subCategories);
        // LOCAL ONLY: preselect so the page works on the first click
        if (BYPASS_VALIDATION && subCategories?.[0]) onChangeSubCategory(JSON.stringify(subCategories[0]));
        setLoader(false);
      }
    } catch (error) {
      setLoader(false);
    }
  };

  const onChangeSubCategory = (value: any) => {
    let data = JSON.parse(value);
    setIsSearchEnabled(false);
    setSchemeLabel('')

    setsSubCategoryLabel(data?.Name)
    getSchemeData(data?.id);
  };

  const getSchemeData = async (value: any) => {
    try {

      setLoader(true);
      const user = getLS(USER_DATA);
      const data = await getSchemelist({ selectCategory: 3, selectSubCategory: [value], "sort": { "name": "ASC" }, 
        scheme_type: user?.user.userType || 'R' });//For Direct, Set to 'D' Later...
      if (data?.data) {
        setSchemeData(data?.data?.data?.rows);
        // LOCAL ONLY: preselect so the page works on the first click
        if (BYPASS_VALIDATION && data?.data?.data?.rows?.[0]) onChangeScheme(JSON.stringify(data.data.data.rows[0]));
        setLoader(false);
      }
    } catch (error) {
      setLoader(false);
    }
  };

  const onClearAll = async () => {
    setAllSchemeSelect([]);
    getGraphData(filter, [])
    getRiskAdjustedPerformanceData(filterRisk, [])
    setAllSchemeAllocation([]); // Update state with the new array
  }

  const onChangeScheme = (value: any) => {
    let data = JSON.parse(value)
    setIsSearchEnabled(false);

    let val = {
      schemeISIN: data.schemeISIN,
      schemeName: data.name,
      schemeColor: style[`mycard${allSchemeSelect.length + 1}`],
      schemeColorPerformance: style[`schemecolor${allSchemeSelect.length + 1}`],
      fundManager: data?.scheme_fundmanagers && data?.scheme_fundmanagers[0]?.manager_name == null ? '' : data?.scheme_fundmanagers[0]?.manager_name,
      exp: data.net_expense_ratio || 0,
      exit: data.exit_load || 0,
      brief: (data?.scheme_performances[0]?.AUM / 10000000).toFixed(2),
      year: data?.inception_age,
      scheme_subcategory: data?.scheme_subcategory?.Name,
      id: data?.id,
      scheme_type: data.scheme_type,
      subcategory_id: data.scheme_subcategory.id,
      overallRating: data?.scheme_performances && data?.scheme_performances[0]?.OverallRating == null ? 0 : data?.scheme_performances[0]?.OverallRating,
      performanceRating: data?.scheme_performances && data?.scheme_performances[0]?.performanceRating == null ? 0 : data?.scheme_performances[0]?.performanceRating * 20,
      safetyRating: data?.scheme_performances && data?.scheme_performances[0]?.safetyRating == null ? 0 : data?.scheme_performances[0]?.safetyRating * 20,
      volatilityRating: data?.scheme_performances && data?.scheme_performances[0]?.volatilityRating == null ? 0 : data?.scheme_performances[0]?.volatilityRating * 20,
      Return1yr: data?.scheme_performances && data?.scheme_performances[0]?.Return1yr == null ? '-' : data?.scheme_performances[0]?.Return1yr.toFixed(2),
      Returns3yr: data?.scheme_performances && data?.scheme_performances[0]?.Returns3yr == null ? '-' : data?.scheme_performances[0]?.Returns3yr.toFixed(2),
      Returns5yr: data?.scheme_performances && data?.scheme_performances[0]?.Returns5yr == null ? '-' : data?.scheme_performances[0]?.Returns5yr.toFixed(2),
      Returns10yr: data?.scheme_performances && data?.scheme_performances[0]?.Returns10yr == null ? '-' : data?.scheme_performances[0]?.Returns10yr.toFixed(2),
      SharpeRatio1Yr: data?.scheme_riskratios && data?.scheme_riskratios[0]?.SharpeRatio1Yr == null ? '-' : data?.scheme_riskratios[0]?.SharpeRatio1Yr.toFixed(2),
      SharpeRatio3Yr: data?.scheme_riskratios && data?.scheme_riskratios[0]?.SharpeRatio3Yr == null ? '-' : data?.scheme_riskratios[0]?.SharpeRatio3Yr.toFixed(2),
      SharpeRatio5Yr: data?.scheme_riskratios && data?.scheme_riskratios[0]?.SharpeRatio5Yr == null ? '-' : data?.scheme_riskratios[0]?.SharpeRatio5Yr.toFixed(2),
      StandardDeviation3Yr: data?.scheme_riskratios && data?.scheme_riskratios[0]?.StandardDeviation3Yr == null ? 0 : data?.scheme_riskratios[0]?.StandardDeviation3Yr.toFixed(2),
      Mean3Yr: data?.scheme_riskratios && data?.scheme_riskratios[0]?.Mean3Yr == null ? 0 : data?.scheme_riskratios[0]?.Mean3Yr.toFixed(2),
    }
    setSchemeSelect(val)
    setSchemeLabel(data.name)
  };

  const onChangeAdd = async () => {
    if (!Object.keys(schemeSelect).length) {
      return null
    }
    if (allSchemeSelect.length == 5) {
      showToast("error", "You can add five funds at a time");
      return
    }
    if (allSchemeSelect.find((allSchemeSelect: { id: any; }) => allSchemeSelect.id === schemeSelect.id)) {
      showToast("error", "Scheme Already Added");
      return
    }


    let obj = {
      isin: schemeSelect.schemeISIN,
      scheme_type:schemeSelect?.scheme_type
    }
    const data = await getEquityDebtAllocation(obj);
    schemeSelect.Equity = data?.data?.data?.Equity?.holding_percent || 0
    schemeSelect.Debt = data?.data?.data?.Debt?.holding_percent || 0
    schemeSelect.Other = data?.data?.data?.other?.holding_percent || 0

    setAllSchemeSelect([...allSchemeSelect, schemeSelect])
    getGraphData(filter, [...allSchemeSelect, schemeSelect])
    getRiskAdjustedPerformanceData(filterRisk, [...allSchemeSelect, schemeSelect])
    getHoldingClassification([...allSchemeSelect, schemeSelect])
    getEquityAllocation(filterEquity, [...allSchemeSelect, schemeSelect])
    getDebtAllocation(filterEquity, [...allSchemeSelect, schemeSelect])
    try {
      const obj = {
        ISIN: schemeSelect?.schemeISIN,
        schemeName: schemeSelect?.schemeName,
        scheme_type:schemeSelect?.scheme_type,
        subcategory_id: schemeSelect?.subcategory_id
      }
      console.log(obj,'objobjobjobj');
      
      const data = await getSectorAllocation(obj)

      if (data.data?.data) {
        setAllSchemeAllocation([...allSchemeAllocation, data.data?.data])
      }
      setSchemeLabel('')
      setSchemeSelect({})
    } catch (err) {

    }
  };

  useMemo(async () => {
    let SectorName: any = []

    for (const element of allSchemeAllocation) {
      Object.keys(element.sectorAllcationData).forEach((key) => {
        if (!(SectorName.includes(key))) {
          SectorName.push(key);
        }
      });
    }



    let sectorAllocation: any = []
    for await (const element of allSchemeAllocation) {
      for (let key of SectorName) {
        const find = sectorAllocation.find((item: any) => {
          return item?.asset == key
        })
        if (find) {
          if (element.sectorAllcationData[key]) {
            find?.values.push(element.sectorAllcationData[key].toFixed(2))
          } else {
            find?.values.push(0)
          }
        } else {
          let val = 0
          if (element?.sectorAllcationData[key]) {
            val = element?.sectorAllcationData[key].toFixed(2) || 0
          }
          sectorAllocation.push({
            asset: key,
            values: [val]
          })
        }
      }
    }
    if (sectorAllocation.length > 0) {
      setSelctorArray(SectorName)
      setSectorAllocationData(sectorAllocation)
    } else {
      setSelctorArray([])
      setSectorAllocationData([])
    }

    let holding_type: any = []

    for (const element of allSchemeAllocation) {

      Object.keys(element.assetAllcationData).forEach((key) => {
        if (!(holding_type.includes(key))) {
          holding_type.push(key);
        }
      });


    }

    let assteDataAllocation: any = []

    for await (const element of allSchemeAllocation) {

      for (const key of holding_type) {
        if (!element?.assetAllcationData[key]) {
          element.assetAllcationData = { ...element.assetAllcationData, [key]: 0 }
        }

      }
      assteDataAllocation.push(element.assetAllcationData)
    }

    setAssteAllocationData(assteDataAllocation)

    let topHoldingsData: any = []

    for await (const element of allSchemeAllocation) {
      let topHoldings = {
        title: {
          x: "left",
        },
        tooltip: {
          trigger: "item",
          formatter: "{a} <br/>{b} : {c} ({d}%)",
        },
        legend: {
          orient: "horizontal",
          // left: 'left',
          top: 0,
          // bottom: "1%",
          data: ["Top 5", "Top 10", "Others"],
          // data: legendNamesMF,
          textStyle: {
            color: "rgba(255, 255, 255, 1)"
          }
        },
        color: ["#962dff", "#9d45b6", "#5d3f91", "#4a3aff"],
        series: [
          {
            name: "Top Holding",
            type: "pie",
            // radius: "55%",
            radius: ['40%', '70%'],
            center: ["50%", "50%"],
            avoidLabelOverlap: false,
            data: [
              {
                value: 50,
                name: "Top 5",
              },
              {
                value: 22,
                name: "Top 10",
              },
              {
                value: 28,
                name: "Others",
              },
            ],
            itemStyle: {
              emphasis: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: "rgba(0, 0, 0, 0.5)",
              },
              borderRadius: 8,
              // borderColor: '#fff',
              borderWidth: 2
            },
            label: {
              formatter: "{c}%",
              position: "inside",
            },
          },
        ],
      };

      let Others = (100 - (element.topFive + element.topTen)).toFixed(2)
      let data = [
        {
          value: element.topFive.toFixed(2),
          name: "Top 5",
        },
        {
          value: element.topTen.toFixed(2),
          name: "Top 10",
        },
        {
          value: Others,
          name: "Others",
        },
      ]
      topHoldings.series[0].data = data
      topHoldingsData.push({ name: element.schemeName, chart: topHoldings })


    }
    setTopHoldingData(topHoldingsData)
    let RiskReturn: any = []
    let RiskReturnScheme: any = []
    for (const element of allSchemeSelect) {
      RiskReturn.push([element.StandardDeviation3Yr, element.Mean3Yr, element.schemeName])
      RiskReturnScheme.push([element.schemeName])
    }
    setRiskReturnData(RiskReturn)
    setRiskReturnSchemeArr(RiskReturnScheme)



  }, [allSchemeAllocation]);


  const getMonthlyOutperformance = (val: any, index: number) => {


    const RiskAdjustedPerformanceChart = {
      tooltip: {
        trigger: 'axis',
        type: "none",
      },
      legend: {
        show: false
      },
      grid: {
        show: false
      },
      xAxis: {
        type: 'category',
        show: false,
        // data: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "30", "31"],
        // splitLine: {
        //     show: false
        // }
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
        data: val,
        label: {},
        barWidth: 3,
        barGap: "0%",
        barCategoryGap: 0
      }]
    };
    return RiskAdjustedPerformanceChart
  }

  const onClickRemove = (idToRemove: any, index: number) => {
    const updatedSchemes = allSchemeSelect.filter((allSchemeSelect: { id: any; }) => allSchemeSelect.id !== idToRemove);
    setAllSchemeSelect(updatedSchemes);
    getGraphData(filter, updatedSchemes)
    getRiskAdjustedPerformanceData(filterRisk, updatedSchemes)
    getHoldingClassification([...updatedSchemes])
    getEquityAllocation(filterEquity, [...updatedSchemes])
    getDebtAllocation(filterEquity, [...updatedSchemes])

    const newData = [...allSchemeAllocation];
    newData.splice(index, 1); // Remove 1 element at the given index
    setAllSchemeAllocation(newData); // Update state with the new array

    // setAllSchemeSelect()
  }

  useEffect(() => {
    if (isSearchEnabled)
      setArrowDownIcon(<IoSearchOutline color={"#FFF"}></IoSearchOutline>);
    else
      setArrowDownIcon(<IoCaretDownOutline color={"#FFF"}></IoCaretDownOutline>);
  }, [isSearchEnabled])

  const onChangeSwitch = async (e: any) => {
    setSwitchData(!switchData);
  }

  return (
    <>
      <Layout>
        <PageSubHeaderModule title="Hybrid Portfolio Analyser" backBut={"true"}
          info="Analyze hybrid funds' equity and debt allocation, assessing their balanced risk-reward profile."
          // video={"https://www.youtube.com/embed/9HaU8NjH7bI?si=0pSjt3jOhZ3dq60Z"}
          >
        </PageSubHeaderModule>
        <Box className="container-fluid">
          <Box className="row mt-0">
            <Box className={`col-12 mb-2`}>
              <Box className={`${style.toolCard}`}>
                <Box className="d-sm-flex flex-sm-row align-items-center justify-content-between gap-2 px-2">
                  <Box
                    className={`py-2 d-flex align-items-center justify-content-start flex-wrap gap-2`}
                  >
                    <Box className={`${style.holdingWidth} text-left d-md-flex align-items-center`}>
                      <Box>
                        <label className={`${style.label} `}>Category</label>
                      </Box>
                      <Box>
                        <ConfigProvider
                                                theme={{
                                                  token: {
                                                    /* here is your global tokens */
                                                    colorBgContainer: "hsla(190, 91%, 41%, 0.3) !important",
                                                    colorText: "white",
                                                    colorBorder: "rgba(255, 255, 255, 0)",
                                                    colorIcon: "white",
                                                    colorBgElevated: "#0f4053",
                                                    colorTextPlaceholder: "#aaa"
                                                  },
                                                  components: {
                                                    Select: {
                                                      /* here is your component tokens */
                                                      optionActiveBg: "#09A9C8",
                                                      optionSelectedBg: "#292929"
                                                    }
                                                  },
                                                }}
                                              >
                          <Select
                            showSearch
                            value={subCategoryLabel || undefined}
                            placeholder="Select Category"
                            optionFilterProp="label"
                            style={{ width: 250, height: 32 }}
                            options={subCategoryData?.map((item: any) => ({
                              value: JSON.stringify(item),
                              label: item.Name,
                            }))}
                            onChange={onChangeSubCategory}
                            onClick={(eve) => { setIsSearchEnabled(true) }}
                            suffixIcon={arrowDownIcon}
                          />
                        </ConfigProvider>
                      </Box>
                    </Box>
                    <Box className={`${style.holdingWidth} text-left d-md-flex align-items-center`}>
                      <Box>
                        <label className={`${style.label} `}>Scheme</label>
                      </Box>
                      <Box>
                        <ConfigProvider
                                                theme={{
                                                  token: {
                                                    /* here is your global tokens */
                                                    colorBgContainer: "hsla(190, 91%, 41%, 0.3) !important",
                                                    colorText: "white",
                                                    colorBorder: "rgba(255, 255, 255, 0)",
                                                    colorIcon: "white",
                                                    colorBgElevated: "#0f4053",
                                                    colorTextPlaceholder: "#aaa"
                                                  },
                                                  components: {
                                                    Select: {
                                                      /* here is your component tokens */
                                                      optionActiveBg: "#09A9C8",
                                                      optionSelectedBg: "#292929"
                                                    }
                                                  },
                                                }}
                                              >
                          <Select
                            showSearch
                            value={schemeLabel}
                            placeholder="Select Scheme"
                            optionFilterProp="label"
                            style={{ width: 250, height: 32 }}
                            options={schemeData.map((item: any) => ({
                              value: JSON.stringify(item),
                              label: item.ms_fullname,
                            }))}
                            onChange={onChangeScheme}
                            onClick={(eve) => { setIsSearchEnabled(true) }}
                            suffixIcon={arrowDownIcon}
                          />
                        </ConfigProvider>
                      </Box>
                    </Box>
                    <Box className="text-center mt-4 mt-sm-0">
                      <button className={`${style.actionButton}`} onClick={onChangeAdd}>
                        Add
                      </button>
                    </Box>
                  </Box>
                  {/* <Box className="d-flex flex-row align-items-center justify-content-between gap-2"> */}

                  <Box className="text-right text-sm-center">
                    <button className={`${style.actionButton}`} onClick={() => onClearAll()}>
                      Clear All
                    </button>
                  </Box>
                  {/* </Box> */}
                </Box>
              </Box>
              {allSchemeSelect?.length > 0 ? (
                <Box className={`row`}>
                  <Box className={`col col-12 col-sm-12 col-md-12 col-lg-12 col-xl-12 col-xxl-12 `}>
                    {/* ${style.schemeRowSticky} */}
                    <Box className={`row row-cols-2 row-cols-sm-2 row-cols-md-2 row-cols-lg-2 row-cols-xl-5 row-cols-xxl-5 g-3 g-sm-4`}>

                      {
                        allSchemeSelect?.length && allSchemeSelect.map((sector: any, i: number) => {
                          return (
                            <Box className={`col mb-sm-3`}>
                              <Box className={`${style.mycard} ${style[`mycard${i + 1}`]} d-flex flex-column pb-0`} style={{ height: "100%" }}>
                                <button className={`${style.clearScheme}`} onClick={() => onClickRemove(sector.id, i)}>
                                  <MdClose />
                                </button>
                                <Box className={`mb-sm-2 ${style.schemeName}`}>{sector?.schemeName}</Box>
                                <Box className={`row ${style.fundRatingRow} flex-grow-1`}>
                                  <Box className={`col-12`}>
                                    <Box>
                                      <Box className={`${style.fundCategory}`}>Category&nbsp;:&nbsp;{sector?.scheme_subcategory}</Box>
                                      {/* <Box className={`${style.fundAssetSplit}`}>
                                        Equity&nbsp;:&nbsp;{sector?.Equity}% | Debt&nbsp;:&nbsp;{sector?.Debt}%
                                      </Box> */}
                                      <Box className={`flex flex-wrap flex-col sm:flex-row ${style.fundAssetSplit}`}>
                                        <span>Equity:&nbsp;{sector?.Equity?.toFixed(2)}%</span>
                                        <span className="hidden sm:inline">&nbsp;|&nbsp;</span>
                                        <span>Debt:&nbsp;{sector?.Debt?.toFixed(2)}%</span>
                                        <span className="hidden sm:inline">&nbsp;|&nbsp;</span>
                                        <span>Other:&nbsp;{sector?.Other?.toFixed(2)}%</span>
                                      </Box>
                                    </Box>
                                  </Box>
                                  <Box className={`col d-flex justify-content-end align-items-end p-0 mx-1 ${style.ratingCard}`}>
                                    <style>{customStylesMorning}</style>
                                    <Box className={`px-2 pb-1 ${style.ratingContainer} d-flex justify-content-center align-items-center`}>

                                      {/* <Image src={showStarsRating(sector?.overallRating || 0)} alt="logo" width={24} height={24} />  */}
                                      <Rate
                                        value={sector?.overallRating || 0}
                                        disabled
                                        allowHalf={true}
                                        className="custom-rate"
                                      />
                                    </Box>
                                  </Box>
                                </Box>
                              </Box>
                            </Box>
                          )
                        })
                      }
                    </Box>
                  </Box>

                  <Box className={`col col-12 col-md-12 col-lg-6 col-xl-6 col-xxl-6 mt-4 mt-sm-0`}>
                    <Box className={`${style.mainCard} pb-3`}>
                      <Box className={`${style.cardTitle}`}>Equity</Box>
                      <Box>
                        <Box className={`${styles.schemeCard}`}>
                          <Box
                            className={`d-md-flex justify-content-between align-items-start p-2`}>
                            <Box
                              className={`px-2 my-auto ${styles.performanceSlider}`}>
                              <Box className="d-flex gap-2 px-1">
                                <Box className={`${activeTabEquity == 'oneYear' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`} onClick={() => {
                                  onChangeEquity('oneYear')
                                }}>
                                  <Box className="mx-auto" >1Y</Box>
                                </Box>
                                <Box
                                  className={`${activeTabEquity == 'threeYear' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`} onClick={() => {
                                    onChangeEquity('threeYear')
                                  }}>
                                  <Box className="mx-auto" >3Y</Box>
                                </Box>
                                <Box
                                  className={`${activeTabEquity == 'fiveYear' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`} onClick={() => {
                                    onChangeEquity('fiveYear')
                                  }}>
                                  <Box className="mx-auto" >5Y</Box>
                                </Box>

                                {/* <Box
                                  className={`${activeTabEquity == 'Max' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`} onClick={() => {
                                    onChangeEquity('Max')
                                  }}>
                                  <Box className="mx-auto" >Max</Box>
                                </Box> */}
                              </Box>
                            </Box>


                          </Box>
                          <Box>
                            <ReactECharts
                              key="static-key"
                              ref={chartRef1}
                              option={equityChart}
                              style={{ height: 450 }}
                              opts={{ renderer: "svg" }}
                            />
                          </Box>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                  <Box className={`col col-12 col-md-12 col-lg-6 col-xl-6 col-xxl-6`}>
                    <Box className={`${style.mainCard} pb-3`}>
                      <Box className={`${style.cardTitle}`}>Debt</Box>
                      <Box>
                        <Box className={`${styles.schemeCard}`}>
                          <Box
                            className={`d-md-flex justify-content-between align-items-start p-2`}>
                            <Box
                              className={`px-2 my-auto ${styles.performanceSlider}`}>
                              <Box className="d-flex gap-2 px-1">
                                <Box className={`${activeTabDebt == 'oneYear' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`} onClick={() => {
                                  onChangeDebt('oneYear')
                                }}>
                                  <Box className="mx-auto" >1Y</Box>
                                </Box>
                                <Box
                                  className={`${activeTabDebt == 'threeYear' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`} onClick={() => {
                                    onChangeDebt('threeYear')
                                  }}>
                                  <Box className="mx-auto" >3Y</Box>
                                </Box>
                                <Box
                                  className={`${activeTabDebt == 'fiveYear' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`} onClick={() => {
                                    onChangeDebt('fiveYear')
                                  }}>
                                  <Box className="mx-auto">5Y</Box>
                                </Box>

                                {/* <Box
                                  className={`${activeTabDebt == 'Max' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`} onClick={() => {
                                    onChangeDebt('Max')
                                  }}>
                                  <Box className="mx-auto">Max</Box>
                                </Box> */}
                              </Box>
                            </Box>


                          </Box>
                          <Box>
                            <ReactECharts
                              key="static-key1"
                              ref={chartRef}
                              option={debtChart}
                              style={{ height: 450 }}
                              opts={{ renderer: "svg" }}
                            />


                          </Box>

                        </Box>
                      </Box>
                    </Box>
                  </Box>
                  <Box className={`col col-12 col-md-12 col-lg-12 col-xl-12 col-xxl-12`}>
                    <Box className={`${style.mainCard} pb-3`}>
                      <Box>
                        <Box className="d-md-flex justify-content-md-between align-items-center">
                          <Box className={`${style.cardTitle}`}>Holding Classification</Box>
                          {/* <Box>
                              <Box className={`${style.TabListBg}`}>
                                <Tabs.List className={styles.TabList} aria-label="Performance Data">
                                  <TabTrigger value="debt" label="Debt" />
                                  <TabTrigger value="equity" label="Equity" />
                                </Tabs.List>
                              </Box>
                            </Box> */}
                          <ConfigProvider
                            theme={{
                              components: {
                                Switch: {
                                  handleBg: "white"
                                }
                              }
                            }}>
                            <Box className={`d-flex align-items-center px-3`}>
                              <Box>
                                <Box className={`${style.switchLabel}`}>Debt</Box>
                              </Box>
                              <Switch defaultChecked style={{ background: switchData ? "linear-gradient(180deg, #0a5195 0%, #0a5195 100%)" : "linear-gradient(180deg, #067593 0%, #067593 100%)" }} checked={switchData} onChange={(e) => onChangeSwitch(e)} />
                              <Box>
                                <Box className={`${style.switchLabel}`}>Equity</Box>
                              </Box>
                            </Box>
                          </ConfigProvider>
                        </Box>
                        {!switchData ?
                          <Box>
                            <ReactECharts
                              notMerge={true}
                              option={holdingClassificationChart}
                              style={{ minHeight: 450 }}
                              opts={{ renderer: "svg" }}
                            />
                          </Box> :
                          <Box>
                            <ReactECharts
                              notMerge={true}
                              option={holdingClassificationEquityChart}
                              style={{ minHeight: 450 }}
                              opts={{ renderer: "svg" }}
                            />
                          </Box>
                        }
                        {/* <Tabs.Root defaultValue="debt"> */}
                        {/* <Tabs.Content value="debt">
                            <ReactECharts
                              option={holdingClassificationChart}
                              style={{ minHeight: 450 }}
                              opts={{ renderer: "svg" }}
                            />
                          </Tabs.Content>
                          <Tabs.Content value="equity">
                            <ReactECharts
                              option={holdingClassificationEquityChart}
                              style={{ minHeight: 450 }}
                              opts={{ renderer: "svg" }}
                            />
                          </Tabs.Content> */}
                        {/* </Tabs.Root> */}
                      </Box>
                    </Box>
                  </Box>
                  <Box className={`col col-md-12 col-lg-12 col-xl-12 col-xxl-12 mb-3`}>
                    <Box className={`${style.mycard}`}>
                      <Box className={`${style.cardTitle}`}>Hybrid Fund Returns</Box>
                      <Box className={`${styles.schemeCard}`}>
                        <Box
                          className={`d-md-flex justify-content-between align-items-center p-2`}>
                          <Box className={`px-2 ${styles.performanceSlider}`}>
                            <Box className="d-flex gap-2 px-1">
                              <Box className={`${activeTab == 'oneMonth' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`} onClick={() => {
                                onChangePeriod('oneMonth')
                              }}>
                                <Box className="mx-auto">1M</Box>
                              </Box>
                              <Box className={`${activeTab == 'sixMonth' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`} onClick={() => {
                                onChangePeriod('sixMonth')
                              }}>
                                <Box className="mx-auto">6M</Box>
                              </Box>
                              <Box className={`${activeTab == 'oneYear' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`} onClick={() => {
                                onChangePeriod('oneYear')
                              }}>
                                <Box className="mx-auto">1Y</Box>
                              </Box>
                              <Box
                                className={`${activeTab == 'threeYear' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`} onClick={() => {
                                  onChangePeriod('threeYear')
                                }}>
                                <Box className="mx-auto">3Y</Box>
                              </Box>
                              <Box
                                className={`${activeTab == 'fiveYear' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`} onClick={() => {
                                  onChangePeriod('fiveYear')
                                }}>
                                <Box className="mx-auto">5Y</Box>
                              </Box>
                              <Box
                                className={`${activeTab == 'tenYear' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`} onClick={() => {
                                  onChangePeriod('tenYear')
                                }}>
                                <Box className="mx-auto">10Y</Box>
                              </Box>
                              <Box
                                className={`${activeTab == 'Max' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`} onClick={() => {
                                  onChangePeriod('Max')
                                }}>
                                <Box className="mx-auto">Max</Box>
                              </Box>
                            </Box>
                          </Box>
                          <Box className="d-flex flex-column flex-sm-row gap-2 mt-3 mb-3 mt-sm-0">
                            <Box className="d-flex flex-row align-items-center">
                              <label className={`${style.cardLabel} text-nowrap`}>From Date</label>
                              <input
                                type="date"
                                className={`form-control rounded ${style.inputField}`}
                                name="inputFromDate"
                                id="basic-url"
                                onChange={(e) => {
                                  onChangeFromDate(e)
                                }}
                              />
                            </Box>
                            <Box className="d-flex flex-row align-items-center">
                              <label className={`${style.cardLabel} text-nowrap`}>End Date</label>
                              <input
                                type="date"
                                className={`form-control rounded ${style.inputField}`}
                                name="inputToDate"
                                id="basic-url"
                                onChange={(e) => {
                                  onChangeToDate(e)
                                }}
                              />
                            </Box>
                          </Box>
                        </Box>
                        <Box>
                          <ReactECharts
                            key="static-key"
                            ref={chartRef2}
                            option={option}
                            opts={{ renderer: "svg" }}
                            style={{ height: 450 }}
                          />
                        </Box>
                        <Box className={`px-2 pb-1 ${styles.content} `}>
                          <p className={`d-flex ${styles.noteSmall}`}>
                            <Box className="fw-bold">Note: &nbsp;</Box>{" "}
                            Performance is calculated using closing
                            NAVs. NAVs are adjusted for splits. Absolute
                            returns are shown for period less than 1
                            year and annualized returns are shown for
                            periods more than 1 year.
                          </p>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              ) : <></>}
            </Box>
          </Box>
        </Box>
      </Layout>
    </>
  );
};

export default HybridPortfolioAnalyserModule;
