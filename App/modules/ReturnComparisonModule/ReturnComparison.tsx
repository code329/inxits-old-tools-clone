
import Box from "@ui/Box/Box";
import Layout from "@App/shared/components/Layout";
import React, { useEffect, useMemo, useState } from "react";
import style from "./ReturnComparison.module.scss";
import styles from "../SchemeDetail/SchemeDetail.module.scss";
import Loader from "@ui/SimpleGrid/components/Loader";
import { getRiskAdjustedPerformanceDataList, getRiskAdjustedPerformanceDataListAnalytics, getSchemeGraphDataReturnComparison, getSchemelist, getSectorAllocation } from "@App/api/scheme";
import { showToast } from "@App/services/displayErrorService";
import PageSubHeaderModule from "@App/shared/components/PageSubHeader/PageSubHeader";
import { ConfigProvider, Select } from "antd";
import ReactECharts from "echarts-for-react";
import { MdAccessTime, MdCheck, MdClose, MdWork } from "react-icons/md";
import { Button } from "@ui/Button/Button";
import { BiFilterAlt } from "react-icons/bi";
import SchemeFilter from "../FundsInFocusModule/schemeFilter";
import { FaBuilding, FaCar, FaHome, FaShoppingCart, FaLightbulb, FaCog, FaLaptop, FaCubes, FaFire, FaMobileAlt, FaMoneyBillAlt, FaPlus, FaEllipsisH } from "react-icons/fa";
import { IoCaretDownOutline } from "react-icons/io5";
import * as Tabs from "@radix-ui/react-tabs";
import { Rate } from "antd";
import { useRouter } from "next/router";

import { StarFilled, StarOutlined } from "@ant-design/icons";
import Image from "next/image";
import star from "/public/star/star0.png";
import star1 from "/public/star/star1.png";
import star2 from "/public/star/star2.png";
import star3 from "/public/star/star3.png";
import star4 from "/public/star/star4.png";
import star5 from "/public/star/star5.png";

import morningstar from "/public/star/morningstar0.png";
import morningstar1 from "/public/star/morningstar1.png";
import morningstar2 from "/public/star/morningstar2.png";
import morningstar3 from "/public/star/morningstar3.png";
import morningstar4 from "/public/star/morningstar4.png";
import morningstar5 from "/public/star/morningstar5.png";
import { getLS } from "@App/utils/helpers";
import { BYPASS_VALIDATION } from "@App/devBypass";
import { GRAPH_COLORS, USER_DATA } from "@App/utils/constants";
import { log } from "node:console";
import { forEach } from "lodash";
interface TabTriggerProps {
  value: string;
  label: string;
}

function TabTrigger(props: TabTriggerProps) {
  return (
    <Tabs.Trigger className={style.TabTrigger} value={props.value}>
      {props.label}
    </Tabs.Trigger>
  );
}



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

const ReturnComparisonModule = () => {
  const router: any = useRouter()
  let getMonthDate = addMonths(new Date(), -6);
  let fromDate = dateFormat(getMonthDate)
  let toDate = dateFormat(new Date())
  const arrowDownIcon = <IoCaretDownOutline color={"#FFF"}></IoCaretDownOutline>

  let [schemeData, setSchemeData] = useState([]);
  const [loader, setLoader] = useState(false);
  const [schemeSelect, setSchemeSelect] = useState<any>({});
  const [allSchemeSelect, setAllSchemeSelect] = useState<any>([]);
  const [allSchemeAllocation, setAllSchemeAllocation] = useState<any>([]);
  const [sectorAllocationData, setSectorAllocationData] = useState<any>([])
  const [assteAllocationData, setAssteAllocationData] = useState<any>([])
  const [topHoldingData, setTopHoldingData] = useState<any>([])
  const [selctorArray, setSelctorArray] = useState<any>([])
  let [filterHideShow, setfilterHideShow] = useState(false);
  let [payload, setPayload] = useState<any>({ "sort": { "name": "ASC" } });
  let [activeTab, setActiveTab] = useState<any>("sixMonth");
  let [filter, setFilter] = useState<any>({ 'fromDate': fromDate, 'toDate': toDate, 'id': 258 });
  let [selectFilter, seteSlectFilter] = useState<any>({});

  let month = new Date().getUTCMonth();
  let year = new Date().getUTCFullYear();

  let lastMonthfirstDay = new Date(year, month - 1, 1); //get first date of the month

  let getMonthDate1 = addYears(new Date(lastMonthfirstDay), 1);
  let fromDate1 = dateFormat(getMonthDate1)
  let toDate1 = dateFormat(new Date(lastMonthfirstDay))
  let [activeTabRisk, setActiveTabRisk] = useState<any>("oneYearRisk");
  let [activeTabRiskAnalytics, setActiveTabRiskAnalytics] = useState<any>("oneYearRisk");

  let [filterRisk, setFilterRisk] = useState<any>({ 'fromDate': fromDate1, 'toDate': toDate1, 'Tab': "oneYearRisk" });
  let [filterRiskAnalytics, setFilterRiskAnalytics] = useState<any>({ 'fromDate': fromDate1, 'toDate': toDate1, 'Tab': "oneYearRisk" });

  let [inputFromDate, setInputFromDate] = useState<any>();
  let [inputToDate, setInputToDate] = useState<any>();
  let [legendData, setLegendData] = useState<any>([]);
  let [seriesData, setSeriesData] = useState<any>([]);
  let [schemeLabel, setSchemeLabel] = useState<any>('');

  let [riskAdjustedPerformanceData, setRiskAdjustedPerformanceData] = useState<any>();
  let [riskAdjustedPerformanceDataAnalytics, setRiskAdjustedPerformanceDataAnalytics] = useState<any>();
  let [riskReturnData, setRiskReturnData] = useState<any>();
  let [riskReturnSD3YrMaxMin, setRiskReturnSD3YrMaxMin] = useState<any>();
  let [riskReturnMean3YrMaxMin, setRiskReturnMean3YrMaxMin] = useState<any>();
  let [riskReturnSchemeArr, setRiskReturnSchemeArr] = useState<any>();

  let [isShowChart, setIsShowChart] = useState(false)
  let date = new Date();
  let formattedDate = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const chartColor = ["#53903E", "#D4670E", "#F2D100", "#895A34", "#A93C14", "#96C132", "#C4B99E", "#D79225", "#8F2011", "#BB9D6C"];
  // const chColorHoldings = ["#D63F38", "#7d2105", "#f89256", "#fe6e73", "#69ae34", "#08aad2", "#8c8c94"];
  const chColorHoldings = ["#09A9C8", "#067593", "#08CFBC", "#fe6e73", "#69ae34", "#08aad2", "#8c8c94"];

  const chartColor2 = ["#895A34", "#A93C14", "#96C132", "#C4B99E", "#D79225", "#8F2011", "#BB9D6C", "#53903E", "#D4670E", "#F2D100"];
  // const chColorAssetAlloc = ["#f89256", "#7d2105", "#dfb52c", "#D63F38", "#cc5f21"];
  const chColorAssetAlloc = ["#09A9C8", "#067593", "#08CFBC", "#07E2B5", "#06FFAC"];
  const customStyles = `
  /* Default styling for Ant Design Rate stars */
  .ant-rate-star {
    font-size: 18px;
  }

  /* Set empty stars' color */
  .ant-rate-star .ant-rate-star-first,
  .ant-rate-star .ant-rate-star-second {
    color: rgba(255, 255, 255, 0.2); /* Default empty star color */
  }

  /* Styling for dynamically rendered filled stars */
  .rate-1 .ant-rate-star-full .ant-rate-star-first,
  .rate-1 .ant-rate-star-full .ant-rate-star-second {
    color:rgba(211, 211, 211, 0.29) !important; /* grey */
  }
  .rate-2 .ant-rate-star-full .ant-rate-star-first,
  .rate-2 .ant-rate-star-full .ant-rate-star-second {
    color:rgba(211, 211, 211, 0.29) !important; /* grey */
  }
  .rate-3 .ant-rate-star-full .ant-rate-star-first,
  .rate-3 .ant-rate-star-full .ant-rate-star-second {
    color: #cd7f32 !important; /* Bronze */
  }
  .rate-4 .ant-rate-star-full .ant-rate-star-first,
  .rate-4 .ant-rate-star-full .ant-rate-star-second {
    color: #DDDDDD !important; /* Silver */
  }
  .rate-5 .ant-rate-star-full .ant-rate-star-first,
  .rate-5 .ant-rate-star-full .ant-rate-star-second {
    color: #ffd700 !important; /* Gold */
  }
`;

  const customStylesMorning = `
  /* Higher specificity targeting Ant Design Rate stars */
  .ant-rate-star .ant-rate-star-first,
  .ant-rate-star .ant-rate-star-second {
    color:rgba(255, 255, 255, 0.2) !important; /* Red for unselected stars */
  }
  .ant-rate-star.ant-rate-star-full .ant-rate-star-first,
  .ant-rate-star.ant-rate-star-full .ant-rate-star-second {
    color: #ffd700 !important; /* Yellow for selected stars */
  }
`;

  const getDynamicColor = (index: number) => {
    const colors = [
      '#38aca0',
      '#38aca0',
      '#38aca0',
      '#38aca0',
      '#38aca0',
      '#38aca0',
      '#38aca0',
      '#38aca0',
      '#38aca0',
    ];
    return colors[index % colors.length]; // Cycle through colors if there are more rows than colors
  };

  const getColorForValueFactors = (index: number) => {
    // const colors = [
    //   '#0a5195',
    //   '#067593',
    //   '#09a9c8',
    //   '#37beb0',
    //   '#0c6170'
    // ];
    const colors = GRAPH_COLORS;
    return colors[index % colors.length]; // Cycle through colors if there are more rows than colors
  };

  const sectorIcons = [
    <FaMoneyBillAlt />,    // Financial Services
    <FaFire />, // Energy
    <FaShoppingCart />,       // Consumer Defensive
    <FaMobileAlt />,        // Communication Services
    <FaLaptop />, // Teachnology
    <FaCar />,      // Consumer Cyclica
    <FaCog />,        // Industrials
    <FaPlus />,    // Healthcare
    <FaCubes />,   // Basic Materials
    <FaLightbulb />, //Utilities
    <FaEllipsisH />,          // Others
    <FaHome />,       // Real Estate

  ];
  const getColorForSector = (sector: number) => {
    const sectorColors = [
      '#6890C0',
      '#88AC2E',
      '#EA7C1D',
      '#6890C0',
      '#6890C0',
      '#88AC2E',
      '#6890C0',
      '#EA7C1D',
      '#88AC2E',
      '#EA7C1D',
      '#3BA272',
      '#88AC2E',

    ];
    return sectorColors[sector] || "#CCCCCC"; // Default color if not found
  };

  const TopHoldingOption = [
    {
      value: 20,
      name: 'Top 5',
      title: {
        offsetCenter: ['0%', '-40%'],
      },
      detail: {
        valueAnimation: true,
        offsetCenter: ['0%', '-25%'],
      }
    },
    {
      value: 40,
      name: 'Top 10',
      title: {
        offsetCenter: ['0%', '-8%']
      },
      detail: {
        valueAnimation: true,
        offsetCenter: ['0%', '10%']
      }
    },
    {
      value: 60,
      name: 'Others',
      title: {
        offsetCenter: ['0%', '25%']
      },
      detail: {
        valueAnimation: true,
        offsetCenter: ['0%', '40%']
      }
    }
  ];
  const [option, setOption] = useState({
    tooltip: {
      trigger: "axis",
      formatter: function (params: any) {
        let date = new Date(params?.[0]?.axisValueLabel);
        var formattedDate = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        var output = 'Date: ' + formattedDate + '<br/>';
        output += '<table width="100%">';
        let loop = params.length;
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
        output += '</table>';

        return output;
      },
      confine: true,
      axisPointer: {
        type: "none",
      },
      borderRadius: "20",
    },
    legend: {
      icon: "circle",
      textStyle: {
        color: "rgba(255, 255, 255, 1)"
      },
      data: legendData,
    },
    Animation: true,
    animationDuration: 1000,
    grid: {
      left: "6%",
      right: "4%"
    },
    dataZoom: [
      {
        type: 'slider',
        // start: 0,
        // end: 50
      },
      {
        type: 'inside',
        start: 0,
        end: 50
      }
    ],
    // color: GRAPH_COLORS,
    xAxis: [
      {
        type: "time",
        boundaryGap: false,
        max: filter.toDate,
        hideOverlap: true,
        // minInterval: 1,
        maxInterval: `${activeTab == 'sixMonth' || activeTab == 'oneYear' || activeTab == 'threeYear' || activeTab == 'fiveYear' || activeTab == 'tenYear' || activeTab == 'Max' ? 'year' : ''}`,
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
        splitLine: {
          show: true,
          lineStyle: {
            color: "rgba(255, 255, 255, 0.05)"
          }
        }
      },
    ],
    series: [],
  })

  const chartOption = useMemo(() => {
    console.log(option)
    return { ...option }

  }, [option])

  const getMinMax = (data: any) => {
    const minEntry = data.reduce((min: any, curr: any) => (curr[1] < min[1] ? curr : min), data[0]);
    const maxEntry = data.reduce((max: any, curr: any) => (curr[1] > max[1] ? curr : max), data[0]);

    return {
      min: minEntry[1],
      max: maxEntry[1],
    };
  };

  let getSeriesData = useMemo(() => {

    if (seriesData.length > 0) {
      let minmax: any = []
      let allDates: any = []
      let allDatesarr: any = []
      seriesData.forEach((element: { [key: string]: any }) => {
        // Extract all dates from this series data
        allDates.push(element.data[0][0])
        element.data.forEach((dataPoint: any) => {
          if (dataPoint && dataPoint[0]) {
            allDatesarr.push(dataPoint[0])
          }
        })

        minmax.push(getMinMax(element.data))
      });
      console.log(activeTab, 'activeTab');

      if (activeTab == 'Max') {
        const maxDate = new Date(Math.max(...allDates.map((d: string | number | Date) => new Date(d).getTime())));


        const minDatearr = new Date(Math.min(...allDatesarr.map((d: string | number | Date) => new Date(d).getTime())));
        const maxDatearr = new Date(Math.max(...allDatesarr.map((d: string | number | Date) => new Date(d).getTime())));


        // Calculate dataZoom start position based on maxDate
        // For Max tab, use actual data range; for other tabs, use filter dates
        const fromDate = filter.fromDate ? new Date(filter.fromDate) : minDatearr;
        const toDate = filter.toDate ? new Date(filter.toDate) : maxDatearr;

        const totalTimeRange = toDate.getTime() - fromDate.getTime();
        const maxDatePosition = maxDate.getTime() - fromDate.getTime();
        const dataZoomStartPercentage = Math.max(0, Math.min(100, (maxDatePosition / totalTimeRange) * 100));

        const validStartPercentage = isNaN(dataZoomStartPercentage) ? 0 : dataZoomStartPercentage;

        let dataZoom1: any = [
          {
            type: 'slider',
            start: validStartPercentage,
            // end: 50
          },
          {
            type: 'inside',
            start: validStartPercentage,
            end: 50
          }
        ];


        option.dataZoom = dataZoom1


      } else {
        let dataZoom1: any = [
          {
            type: 'slider',
            start: 0,
            // end: 50
          },
          {
            type: 'inside',
            start: 0,
            end: 50
          }
        ];


        option.dataZoom = dataZoom1
      }
      const allMins = minmax.map((d: any) => d.min);
      const allMaxs = minmax.map((d: any) => d.max);
      const globalMin = Math.floor(Math.min(...allMins) / 10) * 10; // Rounded down
      const globalMax = Math.ceil(Math.max(...allMaxs) / 10) * 10;  // Rounded up



      option.series = seriesData
      let xAxis1 = [
        {
          type: "time",
          boundaryGap: false,
          nameGap: 25,
          max: filter.toDate,
          hideOverlap: true,
          // minInterval: 1,
          maxInterval: `${activeTab == 'sixMonth' || activeTab == 'oneYear' || activeTab == 'threeYear' || activeTab == 'fiveYear' || activeTab == 'tenYear' || activeTab == 'Max' ? 'year' : ''}`,
          axisLabel: {
            formatter: `${activeTab == 'threeYear' || activeTab == 'fiveYear' || activeTab == 'tenYear' || activeTab == 'Max' ? "{MMM}-{yyyy}" : "{dd}-{MMM}"} `,
            rotate: 0,
          },
          splitLine: {
            show: false
          }
        },
      ];

      let yAxis1 = [
        {
          type: "value",
          show: false,
          boundaryGap: [0, '100%'],
          min: globalMin?.toFixed(0),
          max: globalMax?.toFixed(0),
          splitLine: {
            show: true,
            lineStyle: {
              color: "rgba(255, 255, 255, 0.05)"
            }
          }
        },
      ];
      // Ensure we have a valid percentage, fallback to 0 if invalid


      option.yAxis = yAxis1
      option.xAxis = xAxis1


      setOption((pre) => {
        return { ...pre, ...option }
      })

    }
  }, [seriesData])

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

  const onChangePeriod = (value: any) => {

    if (value == filter.Tab) {
      return
    }

    setActiveTab(value)
    if (value == 'oneMonth') {
      let getMonthDate = addMonths(new Date(), -1);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilter({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == 'sixMonth') {
      let getMonthDate = addMonths(new Date(), -6);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilter({ 'fromDate': fromDate, 'toDate': toDate })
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

  const onChangePeriodRisk = (value: any) => {
    if (value == filterRisk.Tab) {
      return
    }

    setActiveTabRisk(value)
    let month = new Date().getUTCMonth();
    let year = new Date().getUTCFullYear();
    let lastMonthfirstDay = new Date(year, month - 1, 1); //get first date of the month
    if (value == 'sixMonthRisk') {
      let getMonthDate = addYears(new Date(lastMonthfirstDay), 6);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(lastMonthfirstDay))

      setFilterRisk({ 'fromDate': fromDate, 'toDate': toDate, 'Tab': value })
    }

    if (value == 'oneYearRisk') {
      let getMonthDate = addYears(new Date(lastMonthfirstDay), 1);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(lastMonthfirstDay))

      setFilterRisk({ 'fromDate': fromDate, 'toDate': toDate, 'Tab': value })
    }
    if (value == 'threeYearRisk') {
      let getMonthDate = addYears(new Date(lastMonthfirstDay), 3);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(lastMonthfirstDay))
      setFilterRisk({ 'fromDate': fromDate, 'toDate': toDate, 'Tab': value })
    }
    if (value == 'fiveYearRisk') {
      let getMonthDate = addYears(new Date(lastMonthfirstDay), 5);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(lastMonthfirstDay))
      setFilterRisk({ 'fromDate': fromDate, 'toDate': toDate, 'Tab': value })
    }
    if (value == 'tenYearRisk') {
      let getMonthDate = addYears(new Date(lastMonthfirstDay), 10);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(lastMonthfirstDay))
      setFilterRisk({ 'fromDate': fromDate, 'toDate': toDate, 'Tab': value })
    }
    if (value == 'maxYearRisk') {
      let getMonthDate = addYears(new Date(lastMonthfirstDay), 10);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(lastMonthfirstDay))
      setFilterRisk({ 'fromDate': fromDate, 'toDate': toDate, 'Tab': value })
    }
  }

  const onChangePeriodRiskAnalytics = (value: any) => {
    if (value == filterRiskAnalytics.Tab) {
      return
    }

    setActiveTabRiskAnalytics(value)
    let month = new Date().getUTCMonth();
    let year = new Date().getUTCFullYear();
    let lastMonthfirstDay = new Date(year, month - 1, 1); //get first date of the month
    if (value == 'sixMonthRisk') {
      let getMonthDate = addYears(new Date(lastMonthfirstDay), 6);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(lastMonthfirstDay))

      setFilterRiskAnalytics({ 'fromDate': fromDate, 'toDate': toDate, 'Tab': value })
    }

    if (value == 'oneYearRisk') {
      let getMonthDate = addYears(new Date(lastMonthfirstDay), 1);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(lastMonthfirstDay))

      setFilterRiskAnalytics({ 'fromDate': fromDate, 'toDate': toDate, 'Tab': value })
    }
    if (value == 'threeYearRisk') {
      let getMonthDate = addYears(new Date(lastMonthfirstDay), 3);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(lastMonthfirstDay))
      setFilterRiskAnalytics({ 'fromDate': fromDate, 'toDate': toDate, 'Tab': value })
    }
    if (value == 'fiveYearRisk') {
      let getMonthDate = addYears(new Date(lastMonthfirstDay), 5);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(lastMonthfirstDay))
      setFilterRiskAnalytics({ 'fromDate': fromDate, 'toDate': toDate, 'Tab': value })
    }
    if (value == 'tenYearRisk') {
      let getMonthDate = addYears(new Date(lastMonthfirstDay), 10);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(lastMonthfirstDay))
      setFilterRiskAnalytics({ 'fromDate': fromDate, 'toDate': toDate, 'Tab': value })
    }
    if (value == 'maxYearRisk') {
      let getMonthDate = addYears(new Date(lastMonthfirstDay), 10);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(lastMonthfirstDay))
      setFilterRiskAnalytics({ 'fromDate': fromDate, 'toDate': toDate, 'Tab': value })
    }
  }

  const getRiskAdjustedPerformanceData = async (filterRisk: any, SchemeData: any) => {
    try {
      setRiskAdjustedPerformanceData([])
      // setLoader(true);
      let SchemeArr = []
      let SchemeIdArr = []
      for (const element of SchemeData) {
        SchemeArr.push(element.schemeISIN)
        SchemeIdArr.push(element.id)
      }
      let obj = {
        'SchemeIdArr': SchemeIdArr,
        'SchemeArr': SchemeArr,
        'filterRisk': filterRisk
      }

      const data = await getRiskAdjustedPerformanceDataList(obj);
      if (data?.data) {
        setRiskAdjustedPerformanceData(data?.data?.data)
      }
    } catch (error) {
      setLoader(false);
    }
  };

  const getRiskAdjustedPerformanceDataAnalytics = async (filterRisk: any, SchemeData: any) => {
    try {
      setRiskAdjustedPerformanceDataAnalytics([])
      // setLoader(true);
      let SchemeArr = []
      let SchemeIdArr = []
      for (const element of SchemeData) {
        SchemeArr.push(element.schemeISIN)
        SchemeIdArr.push(element.id)
      }
      let obj = {
        'SchemeIdArr': SchemeIdArr,
        'SchemeArr': SchemeArr,
        'filterRisk': filterRisk
      }

      const data = await getRiskAdjustedPerformanceDataListAnalytics(obj);
      if (data?.data) {
        setRiskAdjustedPerformanceDataAnalytics(data?.data?.data)
      }
    } catch (error) {
      setLoader(false);
    }
  };

  useEffect(() => {
    getRiskAdjustedPerformanceDataAnalytics(filterRiskAnalytics, allSchemeSelect)
  }, [filterRiskAnalytics])

  useEffect(() => {
    getRiskAdjustedPerformanceData(filterRisk, allSchemeSelect)
  }, [filterRisk])



  let dd = true

  useEffect(() => {

    if (dd) {
      if (router.query?.schemeObj) {
        let data = JSON.parse(router?.query?.schemeObj)

        for (let i = 0; i < data.length; i++) {
          onChangeScheme(data[i], true, true);
        }
        dd = false
      }
    }
  }, [router]);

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

  const toggelFilter = () => {
    filterHideShow = !filterHideShow;
    setfilterHideShow(filterHideShow);
  };


  const getGraphData = async (filterData: any, data: any) => {
    try {
      let SchemeNames: any[] = []
      let SchemeArr: any = []
      let index = 0
      setIsShowChart(false)
      // let colors = ["#27ABBA", "#1AFC4B", '#a020f0', '#3dbacc', '#ffc0cb']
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
              showSymbol: false,
              smooth: true,
              areaStyle: {
                opacity: 0,
              },
              lineStyle: {
                width: 2
              },
              data: data?.data?.data?.schemeArray || [],
              color: colors[index]
            }
            SchemeArr.push(dd)
            index++
            callapi(index, scheme);
          }
        } else {
          setLegendData(SchemeNames)
          if (SchemeArr.length > 0) {
            setSeriesData(SchemeArr)
          } else {
            setSeriesData([])
          }
          setIsShowChart(true)
        }
      }

      const res = await callapi(index, data)
    } catch (error) {
    }
  };


  useMemo(async () => {
    await getGraphData(filter, allSchemeSelect)
  }, [filter])

  // useEffect(() => {
  //   getGraphData(filter, allSchemeSelect)
  // }, [filter])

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
    getSchemeData();
    seteSlectFilter(payload)

  }, [payload]);

  const getSchemeData = async () => {
    try {
      setLoader(true);
      const user = getLS(USER_DATA);
      // payload.scheme_type = user?.user.userType ||'D'
      payload.scheme_type = user?.user.userType || 'R' //For Direct, Set to 'D' Later...
      const data = await getSchemelist(payload);
      if (data.data) {
        setSchemeData(data?.data?.data?.rows);
        // LOCAL ONLY: preselect so the page works on the first click
        if (BYPASS_VALIDATION && !router.query?.schemeObj && data?.data?.data?.rows?.[0]) onChangeScheme(JSON.stringify(data.data.data.rows[0]));

        setLoader(false);
      }
    } catch (error) {
      setLoader(false);
    }
  };

  const onChangeScheme = (value: any, type = false, param?: boolean) => {
    let data;

    if (param) {
      data = value
    } else {
      data = JSON.parse(value)
    }
    const uniqueManagers = Array.from(
      new Set(data?.scheme_fundmanagers?.map((item: any) => item.fund_managers_master.manager_name))
    );

    let val = {
      schemeISIN: data.schemeISIN,
      schemeName: data.name,
      schemeColor: style[`mycard${allSchemeSelect.length + 1}`],
      schemeColorPerformance: style[`schemecolor${allSchemeSelect.length + 1}`],
      fundManager: uniqueManagers.join(", "),
      exp: data.net_expense_ratio || 0,
      exit: data.exit_load || 0,
      brief: (data?.scheme_performances[0]?.AUM / 10000000).toFixed(2),
      year: data?.inception_age,
      incepation_date: data.inception_date,
      id: data.id,
      scheme_type: data.scheme_type,
      subcategory_id: data.scheme_subcategory.id,
      performance_score: data?.performance_score == null ? 0 : data?.performance_score,
      safety_score: data?.safety_score == null ? 0 : data?.safety_score,
      volatility_score: data?.volatility_score == null ? 0 : data?.volatility_score,
      consistency_score: data?.consistency_score == null ? 0 : data?.consistency_score,
      Return1yr: data?.scheme_performances && data?.scheme_performances[0]?.Return1yr == null ? '-' : data?.scheme_performances[0]?.Return1yr.toFixed(2),
      Returns3yr: data?.scheme_performances && data?.scheme_performances[0]?.Returns3yr == null ? '-' : data?.scheme_performances[0]?.Returns3yr.toFixed(2),
      Returns5yr: data?.scheme_performances && data?.scheme_performances[0]?.Returns5yr == null ? '-' : data?.scheme_performances[0]?.Returns5yr.toFixed(2),
      Returns10yr: data?.scheme_performances && data?.scheme_performances[0]?.Returns10yr == null ? '-' : data?.scheme_performances[0]?.Returns10yr.toFixed(2),
      SharpeRatio1Yr: data?.scheme_riskratios && data?.scheme_riskratios[0]?.SharpeRatio1Yr == null ? '-' : data?.scheme_riskratios[0]?.SharpeRatio1Yr.toFixed(2),
      SharpeRatio3Yr: data?.scheme_riskratios && data?.scheme_riskratios[0]?.SharpeRatio3Yr == null ? '-' : data?.scheme_riskratios[0]?.SharpeRatio3Yr.toFixed(2),
      SharpeRatio5Yr: data?.scheme_riskratios && data?.scheme_riskratios[0]?.SharpeRatio5Yr == null ? '-' : data?.scheme_riskratios[0]?.SharpeRatio5Yr.toFixed(2),
      StandardDeviation3Yr: data?.scheme_riskratios && data?.scheme_riskratios[0]?.StandardDeviation3Yr == null ? 0 : data?.scheme_riskratios[0]?.StandardDeviation3Yr.toFixed(2),
      Mean3Yr: data?.scheme_riskratios && data?.scheme_riskratios[0]?.Mean3Yr == null ? 0 : data?.scheme_riskratios[0]?.Mean3Yr.toFixed(2),
      scheme_category: data?.scheme_category && data?.scheme_category?.Name == null ? '-' : data?.scheme_category?.Name,
      OverallRating: data?.scheme_performances && data?.scheme_performances[0]?.OverallRating == 0 ? "0" : data?.scheme_performances[0]?.OverallRating,
      morningstar_rank: (data?.morningstar_rank == null) ? "-" : data?.morningstar_rank,
    }
    setSchemeSelect(val)
    if (type == true) {
      onChangeAdd(val)
    }
    setSchemeLabel(data.name)
  };


  const onClearAll = async () => {
    setAllSchemeSelect([]);
    getGraphData(filter, [])
    getRiskAdjustedPerformanceData(filterRisk, [])
    getRiskAdjustedPerformanceDataAnalytics(filterRiskAnalytics, [])
    setAllSchemeAllocation([]); // Update state with the new array
  }

  const onChangeAdd = async (val?: any) => {
    let schemeSelectData = schemeSelect
    console.log(riskReturnSD3YrMaxMin, 'riskReturnSD3YrMaxMin');

    if (val) {
      schemeSelectData = val
    }

    if (!Object.keys(schemeSelectData).length) {
      return null;
    }

    if (allSchemeSelect.length == 5) {
      showToast("error", "You can add five funds at a time");
      return
    }

    if (allSchemeSelect.find((allSchemeSelect: { id: any; }) => allSchemeSelect.id === schemeSelectData.id)) {
      showToast("error", "Scheme Already Added");
      return
    }

    setAllSchemeSelect((prevSelected: any) => {
      const catupdated = [...prevSelected, schemeSelectData];
      getGraphData(filter, [...catupdated])
      getRiskAdjustedPerformanceData(filterRisk, [...catupdated])
      getRiskAdjustedPerformanceDataAnalytics(filterRiskAnalytics, [...catupdated])
      return catupdated;
    });


    try {
      const obj = {
        ISIN: schemeSelectData?.schemeISIN,
        schemeName: schemeSelectData?.schemeName,
        scheme_type: schemeSelectData?.scheme_type,
        subcategory_id: schemeSelectData?.subcategory_id
      }

      const data = await getSectorAllocation(obj)

      if (data.data?.data) {
        console.log(data.data?.data,"Sector Allocation data ...");
        setAllSchemeAllocation((prevSelected: any) => [...prevSelected, data.data?.data])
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

    console.log(sectorAllocation, "Sector Allocation ...");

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

    let assetDataAllocation: any = []

    for await (const element of allSchemeAllocation) {

      for (const key of holding_type) {
        if (!element?.assetAllcationData[key]) {
          element.assetAllcationData = { ...element.assetAllcationData, [key]: 0 }
        }
      }
      assetDataAllocation.push(element.assetAllcationData)
    }

    setAssteAllocationData(assetDataAllocation)

    let topHoldingsData: any = []

    for await (const element of allSchemeAllocation) {
      let Others = (100 - (element?.topFive + element?.topTen)).toFixed(0)
      let data = [
        {
          value: element?.topFive.toFixed(0),
          name: "Top 5",
        },
        {
          value: element?.topTen.toFixed(0),
          name: "Top 6 - 10",
        },
        {
          value: Others,
          name: "Other Holdings",
        },
      ]

      let topHoldings = {
        title: {
          x: "left",
        },
        tooltip: {
          trigger: "item",
          formatter: "{a}<br/>{b} : {c}%",
          // backgroundColor: "#737373",
          borderRadius: "20",
          textStyle: {
            // color: "white",
            fontSize: 12
          }
        },
        legend: {
          orient: "horizontal",
          top: '0%',
          left: '0%',
          data: ["Top 5", "Top 6 - 10", "Other Holdings"],
          textStyle: {
            color: "rgba(255, 255, 255, 1)",
            fontSize: 10
          }
        },
        color: chColorHoldings,
        series: [
          {
            name: "Top Holding",
            type: "pie",
            animationTypeUpdate: "transition",
            animationDuration: 650,
            animationDurationUpdate: 1500,
            animationEasing: "cubicOut",
            startAngle: 45,
            clockwise: true,
            radius: '50%',
            center: ["50%", "50%"],
            selectedMode: 'single',
            data: data,
            itemStyle: {
              emphasis: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: "rgba(0, 0, 0, 0.5)",
              },
            },
            label: {
              formatter: "{d}%",
              position: "outside",
              show: true,
              color: "#FFFFFF",
              fontSize: 8,
              width: 50
            },
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(255, 255, 255, 1)',
              },
            },
            labelLine: {
              show: false, // Enable label lines
              length: 5, // Length of the line from the pie slice
              length2: 2, // Length of the horizontal line
              lineStyle: {
                color: "rgba(255, 255, 255, 1)",
                width: 1,
                type: "solid",
              }
            },
            colorBy: "data"
          },
        ],
      };
      let Large_cap = (element?.marketcap?.marketcap_giant + element?.marketcap?.marketcap_large).toFixed(0)
      let Small_cap = (element?.marketcap?.marketcap_small + element?.marketcap?.marketcap_micro).toFixed(0)
      let Mid_cap = element?.marketcap?.marketcap_mid != null ? element?.marketcap?.marketcap_mid.toFixed(0) : 0
      let Other = element?.marketcap?.assetalloc_others != null ? element?.marketcap?.assetalloc_others.toFixed(0) : 0
      let Cash = element?.marketcap?.assetalloc_cash != null ? element?.marketcap?.assetalloc_cash.toFixed(0) : 0
      let assetalloc: any = [];

      let assetallocData = {};

      if (element?.marketcap) {
        if (Number(Large_cap) > 0) {
          assetalloc.push({
            value: Large_cap,
            name: "Large cap",
            itemStyle: {
              color: "#09A9C8"
            }
          })
        }
        if (Number(Mid_cap) > 0) {
          assetalloc.push({
            value: Mid_cap,
            name: "Mid cap",
            itemStyle: {
              color: "#067593"
            }
          })
        }
        if (Number(Small_cap) > 0) {
          assetalloc.push({
            value: Small_cap,
            name: "Small cap",
            itemStyle: {
              color: "#08CFBC"
            }
          })
        }
        if (Number(Other) > 0) {
          assetalloc.push({
            value: Other,
            name: "Other",
            itemStyle: {
              color: "#07E2B5"
            }
          })
        }
        if (Number(Cash) > 0) {
          assetalloc.push({
            value: Cash,
            name: "Cash",
            itemStyle: {
              color: "#06FFAC"
            }
          })
        }

        assetallocData = {
          title: {
            x: "left",
          },
          tooltip: {
            trigger: "item",
            formatter: "{a}<br/>{b} : {c}%",
            // backgroundColor: "#737373",
            borderRadius: "20",
            textStyle: {
              // color: "white",
              fontSize: 12
            }
          },
          legend: {
            orient: "horizontal",
            top: '0%',
            left: '0%',
            data: ["Large cap", "Mid cap", "Small cap", "Other", "Cash"],
            textStyle: {
              color: "rgba(255, 255, 255, 1)",
              fontSize: 9
            }
          },
          color: chColorAssetAlloc,
          series: [
            {
              name: "Top Holding",
              type: "pie",
              animationTypeUpdate: "transition",
              animationDuration: 650,
              animationDurationUpdate: 1500,
              animationEasing: "cubicOut",
              startAngle: 45,
              clockwise: true,
              radius: '50%',
              center: ["50%", "50%"],
              selectedMode: 'single',
              data: assetalloc,
              itemStyle: {
                emphasis: {
                  shadowBlur: 10,
                  shadowOffsetX: 0,
                  shadowColor: "rgba(0, 0, 0, 0.5)",
                },
              },
              label: {
                formatter: "{c}%",
                //position: "inside",
                position: "outside",
                show: true,
                color: "#FFFFFF",
                fontSize: 8,
                width: 50
              },
              emphasis: {
                itemStyle: {
                  shadowBlur: 10,
                  shadowOffsetX: 0,
                  shadowColor: "rgba(255, 255, 255, 1)",
                },
              },
              labelLine: {
                show: false, // Enable label lines
                length: 8, // Length of the line from the pie slice
                length2: 2, // Length of the horizontal line
                lineStyle: {
                  color: "rgba(255, 255, 255, 1)",
                  width: 1,
                  type: "solid",
                }
              },
              colorBy: "data"
            },
          ],
        };
      }

      // topHoldings.series[0].data = data
      topHoldingsData.push({ name: element.schemeName, chart: topHoldings, chartAssetalloc: assetallocData })
    }

    setTopHoldingData(topHoldingsData)

    let RiskReturn: any = []
    let RiskReturnMean3Yr: any = []
    let RiskReturnSD3Yr: any = []
    let RiskReturnScheme: any = []
    let i = 0
    let colors = ["#27ABBA", "#1AFC4B", '#a020f0', '#3dbacc', '#ffc0cb']


    for (const element of allSchemeSelect) {
      console.log(element.Mean3Yr, 'element.Mean3Yr');
      console.log(element.StandardDeviation3Yr, 'element.StandardDeviation3Yr');

      if (element.Mean3Yr != 0 && element.StandardDeviation3Yr != 0) {
        RiskReturnMean3Yr.push(element.Mean3Yr)
        RiskReturnSD3Yr.push(element.StandardDeviation3Yr)
        RiskReturn.push({
          value: [element.StandardDeviation3Yr, element.Mean3Yr, element.schemeName],
          itemStyle: {
            color: colors[i]
          }
        })
        RiskReturnScheme.push([element.schemeName])
      }

      i++
    }

    const numbers = RiskReturnMean3Yr.map(Number);
    let max: any = Math.max(...numbers);
    let min: any = Math.min(...numbers);

    max = max + (max * 0.05);
    min = min - (min * 0.03);

    const numbers1 = RiskReturnSD3Yr.map(Number);
    let max1: any = Math.max(...numbers1);
    let min1: any = Math.min(...numbers1);

    max1 = max1 + (max1 * 0.05)
    min1 = min1 - (min1 * 0.03)

    console.log(RiskReturnMean3Yr, 'RiskReturn1');
    setRiskReturnMean3YrMaxMin({ min, max })
    setRiskReturnSD3YrMaxMin({ min1, max1 })
    setRiskReturnData(RiskReturn)
    setRiskReturnSchemeArr(RiskReturnScheme)

  }, [allSchemeAllocation]);


  const HoldingSector = {
    tooltip: {
      trigger: "item",
      position: 'top',
      borderRadius: 20,
      confine: true,
      formatter: function (params: any) {
        console.log(params, 'params');

        let date = new Date(params?.[0]?.axisValueLabel);
        var output = '';

        output += '<b>' + params?.data?.value[2] + '</b><br/>';
        output += 'Mean [3Yr Mean]: ' + params?.data?.value[1] + '<br/>';
        output += 'Risk [3Yr Standard Deviation]: ' + params?.data?.value[0];
        return output;
      },
      axisPointer: {
        type: "none",
      },
    },
    grid: {
      top: "30px"
    },
    xAxis: {
      type: 'value', // ✅ Required for scatter plot
      name: "Risk [3Yr Standard Deviation]",
      nameLocation: "middle",
      nameGap: 25,
      min: Math.floor(riskReturnSD3YrMaxMin?.min1),
      max: Math.ceil(riskReturnSD3YrMaxMin?.max1),
      splitLine: {
        show: true,
        lineStyle: {
          color: '#444',
          type: 'line',
        }
      }
    },
    yAxis: {
      name: "Mean [3Yr Mean]",
      position: "left",
      min: Math.floor(riskReturnMean3YrMaxMin?.min),
      max: Math.ceil(riskReturnMean3YrMaxMin?.max),
      nameTextStyle: {
        align: "left",
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: '#444',
          type: 'line',
        }
      }
    },
    series: [
      {
        symbolSize: 20,
        type: 'scatter',
        data: riskReturnData?.map((item: any, index: number) => ({
          ...item,
          itemStyle: {
            color: getColorForValueFactors(index),
          },
        })),
      }
    ]
  };

  const resetSelection = () => {
    setAllSchemeSelect([]);
    getGraphData(filter, [])
    getRiskAdjustedPerformanceData(filterRisk, [])
    getRiskAdjustedPerformanceDataAnalytics(filterRiskAnalytics, [])
    setAllSchemeAllocation([]);
  }

  const getMonthlyOutperformance = (val: any, index: number) => {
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
      color: ['#27ABBA', '#1AFC4B', '#a020f0', '#3dbacc', '#ffc0cb'],
      xAxis: {
        type: 'category',
        show: false,
      },
      yAxis: {
        show: false,
        splitLine: {
          show: false
        }
      },
      series: [{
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
    getRiskAdjustedPerformanceDataAnalytics(filterRiskAnalytics, updatedSchemes)

    const newData = [...allSchemeAllocation];
    newData.splice(index, 1); // Remove 1 element at the given index
    setAllSchemeAllocation(newData); // Update state with the new array

    // setAllSchemeSelect()
  }

  const showStarsRating = (rating: any) => {

    const images: any = {
      0: star,
      1: star1,
      2: star2,
      3: star3,
      4: star4,
      5: star5,
    };

    return rating != '-' ? images[rating] : '-';
  };

  const showMorningStarRating = (rating: any) => {

    const images: any = {
      0: morningstar,
      1: morningstar1,
      2: morningstar2,
      3: morningstar3,
      4: morningstar4,
      5: morningstar5,
    };

    return rating != '-' ? images[rating] : '-';
  };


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
      data: [5, {
        value: -20,
        itemStyle: {
          color: '#a90000'
        }
      }, , 36, 10, 10, 20, 4, 5, 20, -36, 10, 10, 20, 4, 5, 20, 36, -10, 10, 20, 4, 5, 20, 36, 10, 10, 20, 4, 5, 20, 36, 10, 10, 20, 4],
      label: {},
      barWidth: 3,
      barGap: "0%",
      barCategoryGap: 0
    }]
  };

  const showAge = (data: any) => {
    const incepation_date: any = new Date(data.incepation_date)
    const age = Math.floor((Date.now() - incepation_date) / (1000 * 60 * 60 * 24 * 365));
    return age

  }



  return (
    <>
      <style>
        {`
          body {
            background-color: #040407; !important
          }
        `}
      </style>
      <Layout>
        <PageSubHeaderModule title="Equity Scheme Compare" backBut={"true"}
          info="Analyze and compare historical returns of multiple mutual funds over various periods."
        // video={"https://www.youtube.com/embed/9HaU8NjH7bI?si=0pSjt3jOhZ3dq60Z"}
        >
        </PageSubHeaderModule>
        <Box className="container-fluid px-4">
          <Box className="row mt-0">
            <Box className={`col-12 mb-2`}>
              <Box className={`${style.toolCard} mb-0`}>
                <Box className="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 px-0 px-md-2">
                  <Box
                    className={`py-2 d-flex align-items-center justify-content-start flex-wrap gap-2`}
                  >
                    <Box className={`${style.holdingWidth} text-left d-md-flex align-items-center`}>
                      <label className={`${style.label}`}>Scheme</label>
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
                            style={{ width: 320, height: 32 }}
                            options={schemeData.map((item: any) => ({
                              value: JSON.stringify(item),
                              label: item.ms_fullname,
                            }))}
                            onChange={(value) => { onChangeScheme(value); onChangePeriod('sixMonth'); }}
                            suffixIcon={arrowDownIcon}
                          />
                        </ConfigProvider>
                      </Box>
                    </Box>
                    <Box className="px-2">
                      <Button
                        className={`${style.filterButton}`}
                        onClick={() => {
                          toggelFilter();
                        }}>
                        <BiFilterAlt size={30} />
                      </Button>
                    </Box>
                    <Box className="text-center">
                      <button className={`${style.actionButton}`} onClick={() => onChangeAdd()}>
                        Add
                      </button>
                    </Box>
                  </Box>

                  {/* <Box className="text-center">
                    <button className={`${style.actionButton} ms-3`} onClick={() => onClearAll()}>
                      Clear All
                    </button>
                  </Box> */}
                </Box>
              </Box>
              <Box>
                {filterHideShow ? (
                  <Box>
                    <SchemeFilter setfilterHideShow={setfilterHideShow} setPayload={setPayload} selectFilter={selectFilter} resetSelection={resetSelection} />
                  </Box>
                ) : null}
              </Box>
              {allSchemeSelect?.length > 0 ? (
                <Box className={`row my-2`}>
                  <Box className={`col col-12 col-sm-12 col-md-12 col-lg-12 col-xl-12 col-xxl-12 px-sm-5`}>
                    <Box className={`row row-cols-1 row-cols-sm-6 g-2 g-sm-3`}>
                      <Box className={`col mb-3 d-none d-md-block`}>
                      </Box>
                      {
                        allSchemeSelect?.length && allSchemeSelect.map((sector: any, i: number) => {
                          return (
                            <Box className={`col col-6 col-md-2 mb-sm-3`}>
                              <Box className={`d-flex flex-column justify-content-between ${style.mycard} ${style[`mycard${i + 1}`]}`}>
                                <button className={`${style.clearScheme}`} onClick={() => onClickRemove(sector.id, i)}>
                                  <MdClose />
                                </button>
                                <Box>
                                  <Box className={`${style.schemeName}`}>{sector.schemeName}</Box>
                                  <Box className="row row-cols-1 mt-2 mb-2">
                                    <Box className={`col ${style.value}`}><MdWork /> ₹ {sector.brief} cr</Box>
                                    <Box className={`col ${style.value}`}><MdAccessTime /> {showAge(sector)} yr</Box>
                                  </Box>
                                </Box>
                                <Box>
                                  <Box className={`${style.fundManager}`}>{sector.fundManager}</Box>
                                  <Box className={`${style.expExitSplit}`}>
                                    Exp&nbsp;:&nbsp;{sector.exp}%&nbsp;
                                    <br></br>Exit&nbsp;:&nbsp;{sector.exit}
                                  </Box>
                                  <Box className={`${style.fundManager}`}>Scheme Category : {sector.scheme_category}</Box>  {/* {scheme_category.Name} */}
                                </Box>
                              </Box>
                            </Box>
                          )
                        })
                      }
                    </Box>
                  </Box>
                  <Box className={`col col-md-12 col-lg-12 col-xl-12 col-xxl-12 mt-3 mt-sm-0`}>
                    <Box className={`${style.mainCard} pb-3`}>
                      {/* <Box className={`${style.cardTitle}`}>Holding Classification</Box> */}
                      <Box>
                        <Tabs.Root defaultValue="debt">
                          <Box className="d-md-flex justify-content-md-between align-items-center">
                            <Box className={"m-2 mx-md-3"}>
                              <Box className={`${style.TabListBg}`}>
                                <Tabs.List className={styles.TabList} aria-label="Performance Data">
                                  <TabTrigger value="debt" label="Quick Overview" />
                                  <TabTrigger value="equity" label="Analytics" />
                                </Tabs.List>
                              </Box>
                            </Box>
                          </Box>
                          <Tabs.Content value="debt" className="TabsContent">
                            {/* THIS IS YOUR STICKY ELEMENT, CHILD OF THE SCROLLABLE BOX */}
                            {/* <Box className="sticky-top d-block bg-warning p-3 shadow-sm border-bottom" style={{ zIndex: 1020 }}>
                              <h5 className="mb-0 text-dark">Axis Blue chip - Sticking to this section!</h5>
                            </Box> */}
                            <Box className={`${style.legendRow} d-none d-md-flex sticky-md-top px-md-3 py-md-2 shadow-sm`} style={{ top: 65 }}>
                              <Box className={`${style.legend} col-sm-2`}>&nbsp;</Box>
                              {
                                allSchemeSelect?.length && allSchemeSelect.map((sector: any, i: number) => {
                                  const color = getColorForValueFactors(i);
                                  return (
                                    <Box className={`${style.legend} col-sm-2 py-2`}>
                                      <div className={`${style.legendBullet}`}
                                        style={{
                                          backgroundColor: color, // Dynamically set the color
                                          border: `1px solid white` // Optional: add border
                                        }}>
                                      </div>
                                      <div className={`${style.stickyLegendName}`}>{sector.schemeName}</div>
                                    </Box>
                                  )
                                })
                              }
                            </Box>
                            <Box className="container-fluid px-0 px-md-4">
                              <Box className={`col col-md-12 col-lg-12 col-xl-12 col-xxl-12 mb-3`}>
                                <Box className={`${style.mycard}`}>
                                  <Box className={`${style.cardTitle}`}>
                                    <Box className="d-flex flex-row">
                                      <Box className="col-2">Ranking</Box>
                                    </Box>
                                  </Box>

                                  {/* For Web Start */}

                                  <Box className={`px-md-3 d-none d-md-block`}>
                                    <Box className={`row row-cols-1 row-cols-sm-6 py-2 align-items-center g-2 g-sm-0`}>
                                      <style>{customStylesMorning}</style>
                                      <Box className={`col ${style.inputLabel}`}>Morningstar Ranking</Box>
                                      {
                                        allSchemeSelect?.length ? allSchemeSelect.map((sector: any, i: number) => (
                                          <Box key={i} className={`${style.ratingContainer} col d-flex justify-content-center align-items-center`}>
                                            {(sector.morningstar_rank === '-' || sector.morningstar_rank == null)
                                              ? '-'
                                              : (
                                                <Rate
                                                  value={sector.morningstar_rank}
                                                  disabled
                                                  allowHalf={true} // Enable half-star ratings if needed
                                                />
                                              )
                                            }
                                          </Box>
                                        )) : null
                                      }
                                    </Box>
                                  </Box>
                                  {/* <Box className={`px-md-3`}>
                                  <Box className={`row row-cols-1 row-cols-sm-6 py-2 align-items-center`}>
                                    <style>{customStyles}</style>
                                    <Box className={`col ${style.inputLabel}`}>Morning Star Ranking</Box>
                                    {
                                      allSchemeSelect?.length ? allSchemeSelect.map((sector: any, i: number) => (
                                        <Box key={i} className={`${style.ratingContainer} col d-flex justify-content-center align-items-center`}>
                                          {(sector.morningstar_rank === '-' || sector.morningstar_rank == null)
                                            ? '-'
                                            : <Rate
                                            value={sector.morningstar_rank}
                                            disabled
                                            allowHalf={true}
                                            className={`ant-rate rate-${sector.morningstar_rank}`} // Ensure class is correctly applied
                                          />
                                          }
                                        </Box>
                                      )) : null
                                    }
                                  </Box></Box> */}

                                  <Box className={`px-md-3 d-none d-md-block`}>
                                    <Box className={`row row-cols-1 row-cols-sm-6 py-2 align-items-center g-2 g-sm-0`}>
                                      <style>{customStyles}</style>
                                      <Box className={`col ${style.inputLabel}`}>inXits Ranking
                                      </Box>
                                      {/* <Box className={`col d-flex justify-content-end align-items-end p-0 mx-1 ${style.ratingCard}`}> */}
                                      {
                                        allSchemeSelect?.length && allSchemeSelect.map((sector: any, i: number) => {
                                          return (
                                            <Box className={`${style.ratingContainer} col d-flex justify-content-center align-items-center`}>
                                              {showStarsRating(sector.OverallRating) == '-'
                                                ? '-'
                                                :
                                                // <Image src={showStarsRating(sector.OverallRating)} alt="logo" width={48} height={48} />
                                                <Rate
                                                  value={sector.OverallRating}
                                                  disabled
                                                  className={`custom-rate rate-${sector.OverallRating}`}
                                                  count={sector.OverallRating} // Set the number of stars to render
                                                  character={() =>
                                                    sector.OverallRating <= 2 ? <StarOutlined /> : <StarFilled />
                                                  }
                                                />
                                              }
                                            </Box>

                                          )
                                        })
                                      }
                                      {/* </Box> */}

                                    </Box></Box>

                                  {/* For Web End */}

                                  {/* For Mobile Start */}


                                  <Box className={`px-0 d-md-none`}>
                                    <Box className={`table-responsive`}>
                                      <style>{customStylesMorning}</style>
                                      <table style={{ width: "100%" }}>
                                        <tr>
                                          <td></td>
                                          {
                                            allSchemeSelect?.length && allSchemeSelect.map((sector: any, i: number) => {
                                              const color = getColorForValueFactors(i);
                                              return (
                                                <td className={`${style.legendRow}`}>
                                                  <Box className={`${style.legend} d-flex py-2`}>
                                                    <div className={`${style.legendBullet}`}
                                                      style={{
                                                        backgroundColor: color, // Dynamically set the color
                                                        border: `1px solid white` // Optional: add border
                                                      }}>
                                                    </div>
                                                    <div className={`${style.stickyLegendName}`}>{sector.schemeName}</div>
                                                  </Box>
                                                </td>
                                              )
                                            })
                                          }
                                        </tr>
                                        <tr>
                                          <td style={{ minWidth: "160px" }} className={`${style.inputLabel} py-2`}>Morningstar Ranking</td>
                                          {
                                            allSchemeSelect?.length ? allSchemeSelect.map((sector: any, i: number) => (
                                              <td key={i} style={{ minWidth: "150px" }} className={`${style.ratingContainer} py-2`}>
                                                {(sector.morningstar_rank === '-' || sector.morningstar_rank == null)
                                                  ? '-'
                                                  : (
                                                    <Rate
                                                      value={sector.morningstar_rank}
                                                      disabled
                                                      allowHalf={true} // Enable half-star ratings if needed
                                                    />
                                                  )
                                                }
                                              </td>
                                            )) : null
                                          }
                                        </tr>
                                        <tr>
                                          <td className={`${style.inputLabel} py-2`}>inXits Ranking</td>
                                          {
                                            allSchemeSelect?.length && allSchemeSelect.map((sector: any, i: number) => {
                                              return (
                                                <td className={`${style.ratingContainer} py-2`}>
                                                  {showStarsRating(sector.OverallRating) == '-'
                                                    ? '-'
                                                    :
                                                    // <Image src={showStarsRating(sector.OverallRating)} alt="logo" width={48} height={48} />
                                                    <Rate
                                                      value={sector.OverallRating}
                                                      disabled
                                                      className={`custom-rate rate-${sector.OverallRating}`}
                                                      count={sector.OverallRating} // Set the number of stars to render
                                                      character={() =>
                                                        sector.OverallRating <= 2 ? <StarOutlined /> : <StarFilled />
                                                      }
                                                    />
                                                  }
                                                </td>

                                              )
                                            })
                                          }
                                        </tr>
                                      </table>
                                    </Box>
                                  </Box>

                                  {/* For Mobile End */}
                                </Box>
                              </Box>

                              {/* Risk Adjusted Performance Start */}
                              <Box className={`col col-md-12 col-lg-12 col-xl-12 col-xxl-12 mb-3`}>
                                <Box className={`${style.mycard} px-0 px-md-3`}>
                                  <Box className={`${style.cardTitle} px-sm-3`}>
                                    <Box className="d-flex flex-column">
                                      <Box>Risk Adjusted Performance</Box>
                                      <Box className="d-md-flex align-items-center justify-content-between">
                                        <Box className="d-flex gap-2 my-sm-0 align-items-center pt-2 pb-2 pb-sm-0">
                                          <Box className={`${activeTabRisk == 'oneYearRisk' ? `${style.chartTabDark}` : `${style.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangePeriodRisk('oneYearRisk')
                                            }}>
                                            <Box className="mx-auto" >1Y</Box>
                                          </Box>
                                          <Box className={`${activeTabRisk == 'threeYearRisk' ? `${style.chartTabDark}` : `${style.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangePeriodRisk('threeYearRisk')
                                            }}>
                                            <Box className="mx-auto" >3Y</Box>
                                          </Box>
                                          <Box className={`${activeTabRisk == 'fiveYearRisk' ? `${style.chartTabDark}` : `${style.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangePeriodRisk('fiveYearRisk')
                                            }}>
                                            <Box className="mx-auto">5Y</Box>
                                          </Box>
                                          <Box className={`${activeTabRisk == 'tenYearRisk' ? `${style.chartTabDark}` : `${style.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangePeriodRisk('tenYearRisk')
                                            }}>
                                            <Box className="mx-auto">10Y</Box>
                                          </Box>
                                          {/* <Box className={`${activeTabRisk == 'maxYearRisk' ? `${style.chartTabDark}` : `${style.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangePeriodRisk('maxYearRisk')
                                            }}>
                                            <Box className="mx-auto">Max</Box>
                                          </Box> */}

                                        </Box>
                                        <Box className={`${style.note} ms-md-auto align-items-center d-flex`}>* Annualized returns are displayed for 1 year and above.</Box>
                                      </Box>
                                    </Box>
                                  </Box>

                                  {/* For Web Start */}

                                  <Box className={`px-md-3 d-none d-md-block`}>
                                    {riskAdjustedPerformanceData?.Quick_Overview?.length > 0 ? (
                                      riskAdjustedPerformanceData?.Quick_Overview?.length && riskAdjustedPerformanceData?.Quick_Overview.map((sector: any, i: number) => {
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
                                            {sector?.schemeReturn?.length && sector.schemeReturn.map((scheme: any) => {
                                              return (
                                                <Box className={`col`}>
                                                  <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`} >
                                                      <Box className={`${style.compareRow2} flex-wrap`}>
                                                        <Box className={`col col-12 text-end`}>{scheme?.currentValue != '-' ? `${Number(scheme?.currentValue)?.toFixed(2)}%` : '-'}</Box>
                                                        <Box className={`col col-12 ${style.progressBar}`}><Box className={`col ${style.progress}`} style={{ width: `${scheme?.calculatePer}%` }}></Box></Box>
                                                        <Box className={`col col-6`}>{scheme?.minValue != '-' ? `${scheme?.minValue}%` : '-'}</Box>
                                                        <Box className={`col col-6 text-end`}>{scheme?.maxValue != '-' ? `${scheme?.maxValue}%` : '-'}</Box>
                                                      </Box>
                                                    </Box>
                                                  </Box>
                                                </Box>
                                              )
                                            })}
                                            {sector?.schemeSIP?.length && sector.schemeSIP.map((scheme: any) => {
                                              return (

                                                <Box className={`col`}>
                                                  <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`} >
                                                      <Box className={`${style.compareRow} flex-wrap`}>
                                                        <Box className={`col col-6 text-end pe-3`}>Invested Value</Box><Box className={`col col-6 text-end`}>{scheme?.investedValue}</Box>
                                                        <Box className={`col col-6 text-end pe-3`}>Current Value</Box><Box className={`col col-6 text-end`}>{Number(scheme?.currentValue)?.toFixed(0)}</Box>
                                                      </Box>
                                                    </Box>
                                                  </Box>
                                                </Box>
                                              )
                                            })}

                                            {sector?.schemeSIPLumpsum?.length && sector.schemeSIPLumpsum.map((scheme: any) => {
                                              return (
                                                <Box className={`col`}>
                                                  <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`} >
                                                      <Box className={`${style.compareRow} flex-wrap`}>
                                                        <Box className={`col col-6 text-end pe-3`}>Invested Value</Box><Box className={`col col-6`}>{scheme?.investedValue}</Box>
                                                        <Box className={`col col-6 text-end pe-3`}>Current Value</Box><Box className={`col col-6`}>{Number(scheme?.currentValue)?.toFixed(0)}</Box>
                                                      </Box>
                                                    </Box>
                                                  </Box>
                                                </Box>
                                              )
                                            })}

                                            {/* NEW Added tart */}
                                            {sector?.lumpsum?.length && sector.lumpsum.map((scheme: any) => {
                                              return (
                                                <Box className={`col`}>
                                                  <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`} >
                                                      <Box className={`${style.compareRow} flex-wrap`}>
                                                        <Box className={`col col-6 text-end pe-3`}>Invested Value</Box><Box className={`col col-6`}>{scheme?.investedValue} </Box>
                                                        <Box className={`col col-6 text-end pe-3`}>Current Value</Box><Box className={`col col-6`}>-</Box>
                                                      </Box>
                                                    </Box>
                                                  </Box>
                                                </Box>
                                              )
                                            })}
                                            {/* NEW Added End */}
                                            {sector?.schemeOutperformance?.length && sector.schemeOutperformance.map((scheme: any) => {
                                              return (
                                                <Box className={`col`}>
                                                  <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`} >
                                                      <Box className={`${style.compareRow} flex-wrap flex-column justify-content-center`}>
                                                        {/* <ReactECharts
                                                          option={getMonthlyOutperformance(scheme?.MonthlyOutperformanceArr, i)}
                                                          style={{ height: 100, width: "100%" }}
                                                          opts={{ renderer: "svg" }}
                                                        /> */}
                                                        <Box className={`text-center ${style.result}`}><span className={``}>{scheme?.value ? `${scheme?.value}%` : '-'}</span> +ve months</Box>
                                                      </Box>
                                                    </Box>
                                                  </Box>
                                                </Box>
                                              )
                                            })}
                                            {sector?.schemeVolatility?.length && sector.schemeVolatility.map((scheme: any) => {
                                              return (

                                                <Box className={`col`}>
                                                  <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`} >
                                                      <Box className={`${style.compareRow}`}>
                                                        <Box className={`col col-12 text-center`}>{scheme?.value != '-' ? `${scheme?.value}%` : '-'}</Box>
                                                      </Box>
                                                      {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                    </Box>
                                                  </Box>
                                                </Box>
                                              )
                                            })}
                                            {sector?.schemeBeta?.length && sector.schemeBeta.map((scheme: any) => {
                                              return (

                                                <Box className={`col`}>
                                                  <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`} >
                                                      <Box className={`${style.compareRow}`}>
                                                        <Box className={`col col-12 text-center`}>{scheme?.value}</Box>
                                                      </Box>
                                                      {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                    </Box>
                                                  </Box>
                                                </Box>
                                              )
                                            })}
                                            {sector?.schemeSharpeRatio?.length && sector.schemeSharpeRatio.map((scheme: any) => {
                                              return (

                                                <Box className={`col`}>
                                                  <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`} >
                                                      <Box className={`${style.compareRow}`}>
                                                        <Box className={`col col-12 text-center`}>{scheme?.value}</Box>
                                                      </Box>
                                                      {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                    </Box>
                                                  </Box>
                                                </Box>
                                              )
                                            })}
                                            {sector?.schemeJensenAlpha?.length && sector.schemeJensenAlpha.map((scheme: any) => {
                                              return (

                                                <Box className={`col`}>
                                                  <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`} >
                                                      <Box className={`${style.compareRow}`}>
                                                        <Box className={`col col-12 text-center`}>{scheme?.value != '-' ? `${scheme?.value}%` : '-'}</Box>
                                                      </Box>
                                                      {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                    </Box>
                                                  </Box>
                                                </Box>
                                              )
                                            })}
                                          </Box>
                                        )
                                      })

                                    ) : <Box style={{ height: "200px" }}><Loader /></Box>}

                                  </Box>

                                  {/* For Web End */}

                                  {/* For Mobile Start */}

                                  <Box className={`px-0 d-md-none`}>
                                    <Box className={`table-responsive`}>
                                      <table className={`${style.schemeTable}`}>
                                        <tr className="d-md-none">
                                          <td className={`${style.tableColWidth}`}></td>
                                          {
                                            allSchemeSelect?.length && allSchemeSelect.map((sector: any, i: number) => {
                                              const color = getColorForValueFactors(i);
                                              return (
                                                <td className={`${style.legendRow} ${style.tableColWidth}`}>
                                                  <Box className={`${style.legend}`}>
                                                    <div className={`${style.legendBullet}`}
                                                      style={{
                                                        backgroundColor: color, // Dynamically set the color
                                                        border: `1px solid white` // Optional: add border
                                                      }}>
                                                    </div>
                                                    <div className={`${style.stickyLegendName}`}>{sector.schemeName}</div>
                                                  </Box>
                                                </td>
                                              )
                                            })
                                          }
                                        </tr>
                                        {riskAdjustedPerformanceData?.Quick_Overview?.length > 0 ? (
                                          riskAdjustedPerformanceData?.Quick_Overview?.length && riskAdjustedPerformanceData?.Quick_Overview.map((sector: any, i: number) => {
                                            return (
                                              <tr>
                                                <td className={`${style.tableColWidth}`}>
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
                                                </td>
                                                {sector?.schemeReturn?.length && sector.schemeReturn.map((scheme: any) => {
                                                  return (
                                                    <td className={`${style.tableColWidth}`}>
                                                      <Box className={`col`}>
                                                        <Box className={`${style.schemeTopSection}`}>
                                                          <Box className={`${style.schemeColumn}`} >
                                                            <Box className={`${style.compareRow2} flex-wrap`}>
                                                              <Box className={`col col-12 text-end`}>{scheme?.currentValue != '-' ? `${Number(scheme?.currentValue)?.toFixed(2)}%` : '-'}</Box>
                                                              <Box className={`col col-12 ${style.progressBar}`}><Box className={`col ${style.progress}`} style={{ width: `${scheme?.calculatePer}%` }}></Box></Box>
                                                              <Box className={`col col-6`}>{scheme?.minValue != '-' ? `${scheme?.minValue}%` : '-'}</Box>
                                                              <Box className={`col col-6 text-end`}>{scheme?.maxValue != '-' ? `${scheme?.maxValue}%` : '-'}</Box>
                                                            </Box>
                                                          </Box>
                                                        </Box>
                                                      </Box>
                                                    </td>
                                                  )
                                                })}
                                                {sector?.schemeSIP?.length && sector.schemeSIP.map((scheme: any) => {
                                                  return (
                                                    <td className={`${style.tableColWidth}`}>
                                                      <Box className={`col`}>
                                                        <Box className={`${style.schemeTopSection}`}>
                                                          <Box className={`${style.schemeColumn}`} >
                                                            <Box className={`${style.compareRow} flex-wrap`}>
                                                              <Box className={`col col-6 text-end pe-3 text-nowrap`}>Invested Value</Box><Box className={`col col-6 text-end`}>{scheme?.investedValue}</Box>
                                                              <Box className={`col col-6 text-end pe-3 text-nowrap`}>Current Value</Box><Box className={`col col-6 text-end`}>{Number(scheme?.currentValue)?.toFixed(0)}</Box>
                                                            </Box>
                                                          </Box>
                                                        </Box>
                                                      </Box>
                                                    </td>
                                                  )
                                                })}

                                                {sector?.schemeSIPLumpsum?.length && sector.schemeSIPLumpsum.map((scheme: any) => {
                                                  return (
                                                    <td className={`${style.tableColWidth}`}>
                                                      <Box className={`col`}>
                                                        <Box className={`${style.schemeTopSection}`}>
                                                          <Box className={`${style.schemeColumn}`} >
                                                            <Box className={`${style.compareRow} flex-wrap`}>
                                                              <Box className={`col col-6 text-end pe-3`}>Invested Value</Box><Box className={`col col-6`}>{scheme?.investedValue}</Box>
                                                              <Box className={`col col-6 text-end pe-3`}>Current Value</Box><Box className={`col col-6`}>{Number(scheme?.currentValue)?.toFixed(0)}</Box>
                                                            </Box>
                                                          </Box>
                                                        </Box>
                                                      </Box>
                                                    </td>
                                                  )
                                                })}

                                                {/* NEW Added tart*/}
                                                {sector?.lumpsum?.length && sector.lumpsum.map((scheme: any) => {
                                                  return (
                                                    <td className={`${style.tableColWidth}`}>
                                                      <Box className={`col`}>
                                                        <Box className={`${style.schemeTopSection}`}>
                                                          <Box className={`${style.schemeColumn}`} >
                                                            <Box className={`${style.compareRow} flex-wrap`}>
                                                              <Box className={`col col-6 text-end pe-3`}>Invested Value</Box><Box className={`col col-6`}>{scheme?.investedValue} </Box>
                                                              <Box className={`col col-6 text-end pe-3`}>Current Value</Box><Box className={`col col-6`}>-</Box>
                                                            </Box>
                                                          </Box>
                                                        </Box>
                                                      </Box>
                                                    </td>
                                                  )
                                                })}
                                                {/* NEW Added End */}
                                                {sector?.schemeOutperformance?.length && sector.schemeOutperformance.map((scheme: any) => {
                                                  return (
                                                    <td className={`${style.tableColWidth}`}>
                                                      <Box className={`col`}>
                                                        <Box className={`${style.schemeTopSection}`}>
                                                          <Box className={`${style.schemeColumn}`} >
                                                            <Box className={`${style.compareRow} flex-wrap flex-column justify-content-center`}>
                                                              {/* <ReactECharts
                                                          option={getMonthlyOutperformance(scheme?.MonthlyOutperformanceArr, i)}
                                                          style={{ height: 100, width: "100%" }}
                                                          opts={{ renderer: "svg" }}
                                                        /> */}
                                                              <Box className={`text-center ${style.result}`}><span className={``}>{scheme?.value ? `${scheme?.value}%` : '-'}</span> +ve months</Box>
                                                            </Box>
                                                          </Box>
                                                        </Box>
                                                      </Box>
                                                    </td>
                                                  )
                                                })}
                                                {sector?.schemeVolatility?.length && sector.schemeVolatility.map((scheme: any) => {
                                                  return (
                                                    <td className={`${style.tableColWidth}`}>
                                                      <Box className={`col`}>
                                                        <Box className={`${style.schemeTopSection}`}>
                                                          <Box className={`${style.schemeColumn}`} >
                                                            <Box className={`${style.compareRow}`}>
                                                              <Box className={`col col-12 text-center`}>{scheme?.value != '-' ? `${scheme?.value}%` : '-'}</Box>
                                                            </Box>
                                                            {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                          </Box>
                                                        </Box>
                                                      </Box>
                                                    </td>
                                                  )
                                                })}
                                                {sector?.schemeBeta?.length && sector.schemeBeta.map((scheme: any) => {
                                                  return (
                                                    <td className={`${style.tableColWidth}`}>
                                                      <Box className={`col`}>
                                                        <Box className={`${style.schemeTopSection}`}>
                                                          <Box className={`${style.schemeColumn}`} >
                                                            <Box className={`${style.compareRow}`}>
                                                              <Box className={`col col-12 text-center`}>{scheme?.value}</Box>
                                                            </Box>
                                                            {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                          </Box>
                                                        </Box>
                                                      </Box>
                                                    </td>
                                                  )
                                                })}
                                                {sector?.schemeSharpeRatio?.length && sector.schemeSharpeRatio.map((scheme: any) => {
                                                  return (
                                                    <td className={`${style.tableColWidth}`}>
                                                      <Box className={`col`}>
                                                        <Box className={`${style.schemeTopSection}`}>
                                                          <Box className={`${style.schemeColumn}`} >
                                                            <Box className={`${style.compareRow}`}>
                                                              <Box className={`col col-12 text-center`}>{scheme?.value}</Box>
                                                            </Box>
                                                            {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                          </Box>
                                                        </Box>
                                                      </Box>
                                                    </td>
                                                  )
                                                })}
                                                {sector?.schemeJensenAlpha?.length && sector.schemeJensenAlpha.map((scheme: any) => {
                                                  return (
                                                    <td className={`${style.tableColWidth}`}>
                                                      <Box className={`col`}>
                                                        <Box className={`${style.schemeTopSection}`}>
                                                          <Box className={`${style.schemeColumn}`} >
                                                            <Box className={`${style.compareRow}`}>
                                                              <Box className={`col col-12 text-center`}>{scheme?.value != '-' ? `${scheme?.value}%` : '-'}</Box>
                                                            </Box>
                                                            {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                          </Box>
                                                        </Box>
                                                      </Box>
                                                    </td>
                                                  )
                                                })}
                                              </tr>
                                            )
                                          })

                                        ) : <Box style={{ height: "200px" }}><Loader /></Box>}
                                      </table>

                                    </Box>
                                  </Box>

                                  {/* For Mobile End */}


                                </Box>
                              </Box>
                              {/* Risk Adjusted Performance End */}

                              <Box className={`col col-md-12 col-lg-12 col-xl-12 col-xxl-12 mb-3`}>
                                <Box className={`${style.mycard}`}>
                                  <Box className={`${style.cardTitle}`}>
                                    <Box className="d-flex flex-column">
                                      <Box>Top Holding</Box>
                                    </Box>
                                  </Box>
                                  {/* <Box className={`pb-0 mb-0 ${style.title}`}>Top Holding</Box> */}
                                  <Box className={`row row-cols-1 row-cols-md-6`}>
                                    <Box className={`col mb-3`}>
                                      {/* topHoldingData */}
                                    </Box>
                                    {
                                      topHoldingData?.length && topHoldingData?.map((sector: any, i: number) => {
                                        const color = getDynamicColor(i);
                                        return (
                                          <Box className={`col mb-5 mb-sm-0`}>
                                            <ReactECharts
                                              option={sector.chart}
                                              style={{ height: 200 }}
                                              opts={{ renderer: "svg" }}
                                            />
                                            <Box className={`${style.SchemeBulletName} justify-content-center align-items-center`}>
                                              {/* <div className={`${style.SchemeBullet} ${style[`schemecolor${i + 1}`]}`}></div> {sector.name} */}
                                              {/* <div className={`${style.SchemeBullet}`}>
                                                // style={{
                                                //   backgroundColor: color // Dynamically set the color
                                                // }}>
                                              </div> */}
                                              {sector.name}
                                            </Box>
                                          </Box>
                                        )
                                      })
                                    }

                                  </Box>
                                  {/* <Box className={`pb-0 mb-0 ${style.title}`}>Asset Allocation</Box> */}
                                  <Box className={`${style.cardTitle}`}>
                                    <Box className="d-flex flex-column">
                                      <Box>Asset Allocation</Box>
                                    </Box>
                                  </Box>
                                  <Box className={`row row-cols-1 row-cols-md-6`}>
                                    <Box className={`col mb-3`}>
                                      {/* topHoldingData */}
                                    </Box>
                                    {
                                      topHoldingData?.length && topHoldingData?.map((sector: any, i: number) => {
                                        const color = getDynamicColor(i);
                                        return (
                                          (sector?.chartAssetalloc ?
                                            <>
                                              <Box className={`col mb-5 mb-sm-0`}>
                                                <ReactECharts
                                                  option={sector.chartAssetalloc}
                                                  style={{ height: 280 }}
                                                  opts={{ renderer: "svg" }}
                                                />
                                                <Box className={`${style.SchemeBulletName} justify-content-center align-items-center`}>
                                                  {sector.name}
                                                </Box>
                                              </Box>
                                            </>
                                            :
                                            <>
                                            </>
                                          )
                                        )
                                      })
                                    }
                                  </Box>
                                  {/* <Box className={`${style.title}`}>Sector Allocation</Box> */}
                                  <Box className={`${style.cardTitle}`}>
                                    <Box className="d-flex flex-column">
                                      <Box>Sector Allocation</Box>
                                    </Box>
                                  </Box>
                                  {/* For Web Start */}
                                  <Box className={`px-md-3 d-none d-md-block`}>
                                    {sectorAllocationData?.length &&
                                      sectorAllocationData.map((sector: any, i: number) => {
                                        // Assuming each sector row will have a unique color
                                        const rowColor = getDynamicColor(i); // Use the row index to assign a color

                                        return (
                                          <Box className={`row row-cols-1 row-cols-sm-6 g-0`} key={`sector-${i}`}>
                                            <Box className={`col`}>
                                              <Box className={`${style.schemeTopSection}`}>
                                                <Box className={`${style.schemeColumn}`}>
                                                  <Box className={`${style.compareRow}`}>{sector.asset}</Box>
                                                </Box>
                                              </Box>
                                            </Box>
                                            {sector?.values?.length &&
                                              sector?.values.map((value: any, j: number) => {
                                                return (
                                                  <Box className={`col`} key={`value-${i}-${j}`}>
                                                    <Box className={`${style.schemeTopSection}`}>
                                                      <Box className={`${style.schemeColumn}`}>
                                                        <Box className={`${style.compareRow}`}>
                                                          <Box className={`col ${style.progressBar}`}>
                                                            <Box
                                                              className={`col ${style.progress}`}
                                                              style={{
                                                                width: `${value}%`,
                                                                backgroundColor: rowColor, // Apply the row color to all progress bars in this row
                                                              }}
                                                            ></Box>
                                                          </Box>
                                                          <Box className={`ps-1 me-1 col col-2 text-end`}>{value}</Box>
                                                        </Box>
                                                      </Box>
                                                    </Box>
                                                  </Box>
                                                );
                                              })}
                                          </Box>
                                        );
                                      })}
                                  </Box>
                                  {/* For Web End */}

                                  {/* For Mobile Start */}
                                  <Box className={`px-0 d-md-none`}>
                                    <Box className={`table-responsive`}>
                                      <table className={`${style.schemeTable}`}>
                                        <tr className="d-md-none">
                                          <td className={`${style.tableColWidth}`}></td>
                                          {
                                            allSchemeSelect?.length && allSchemeSelect.map((sector: any, i: number) => {
                                              const color = getColorForValueFactors(i);
                                              return (
                                                <td className={`${style.legendRow} ${style.tableColWidth}`}>
                                                  <Box className={`${style.legend}`}>
                                                    <div className={`${style.legendBullet}`}
                                                      style={{
                                                        backgroundColor: color, // Dynamically set the color
                                                        border: `1px solid white` // Optional: add border
                                                      }}>
                                                    </div>
                                                    <div className={`${style.stickyLegendName}`}>{sector.schemeName}</div>
                                                  </Box>
                                                </td>
                                              )
                                            })
                                          }
                                        </tr>
                                        {sectorAllocationData?.length &&
                                          sectorAllocationData.map((sector: any, i: number) => {
                                            // Assuming each sector row will have a unique color
                                            const rowColor = getDynamicColor(i); // Use the row index to assign a color

                                            return (
                                              <tr key={`sector-${i}`}>
                                                <td className={`${style.legendRow} ${style.tableColWidth}`}>
                                                  <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`}>
                                                      <Box className={`${style.compareRow}`}>{sector.asset}</Box>
                                                    </Box>
                                                  </Box>
                                                </td>
                                                {sector?.values?.length &&
                                                  sector?.values.map((value: any, j: number) => {
                                                    return (
                                                      <td className={`${style.tableColWidth}`} key={`value-${i}-${j}`}>
                                                        <Box className={`${style.schemeTopSection}`}>
                                                          <Box className={`${style.schemeColumn}`}>
                                                            <Box className={`${style.compareRow}`}>
                                                              <Box className={`col ${style.progressBar}`}>
                                                                <Box
                                                                  className={`col ${style.progress}`}
                                                                  style={{
                                                                    width: `${value}%`,
                                                                    backgroundColor: rowColor, // Apply the row color to all progress bars in this row
                                                                  }}
                                                                ></Box>
                                                              </Box>
                                                              <Box className={`ps-1 me-1 col col-2 text-end`}>{value}</Box>
                                                            </Box>
                                                          </Box>
                                                        </Box>
                                                      </td>
                                                    );
                                                  })}
                                              </tr>
                                            );
                                          })}
                                      </table>
                                    </Box>
                                  </Box>
                                  {/* For Mobile End */}




                                </Box>
                              </Box>
                            </Box>
                          </Tabs.Content>
                          <Tabs.Content value="equity">
                            <Box className="container-fluid px-0 px-md-4">
                              <Box className={`col col-md-12 col-lg-12 col-xl-12 col-xxl-12`}>
                                <Box className={`${style.myCard} pb-3`}>
                                  <Box className={`${style.cardTitle}`}>Value Factors</Box>
                                  <Box className={`${style.legendRow}`}>
                                    {
                                      allSchemeSelect?.length && allSchemeSelect.map((sector: any, i: number) => {
                                        const color = getColorForValueFactors(i);
                                        return (
                                          // <Box className={`${style.legend}`}><div className={`${style.legendBullet} ${style[`schemecolor${i + 1}`]}`}></div>{sector.schemeName}</Box>
                                          <Box className={`${style.legend}`}><div className={`${style.legendBullet}`}
                                            style={{
                                              backgroundColor: color, // Dynamically set the color
                                              // border: `1px solid white` // Optional: add border
                                            }}>
                                          </div>{sector.schemeName}</Box>
                                        )
                                      })
                                    }

                                  </Box>
                                  <Box className="container-fluid px-md-4">
                                    <Box className={`row row-cols-1 row-cols-sm-2 row-cols-md-2 row-cols-lg-2 row-cols-xl-4 row-cols-xxl-4`}>
                                      <Box className={`col mb-3`}>
                                        <Box className={`${style.factor}`}>Performance</Box>

                                        <Box className={`${style.slidersGroup}`}>
                                          {allSchemeAllocation?.length && allSchemeAllocation.map((sector: any, i: number) => {
                                            const color = getColorForValueFactors(i);

                                            return (
                                              <Box key={i} className={`${style.sliderContainer}`}>
                                                <Box className={`${style.sliderWrapper}`}>
                                                  <input
                                                    type="range"
                                                    min={sector?.score?.Performance?.min}
                                                    max={sector?.score?.Performance?.max}
                                                    value={sector?.score?.Performance?.val | 0}
                                                    className={`${style.slider}`}
                                                    style={{ '--thumb-color': color, marginLeft: '-1px' } as React.CSSProperties}
                                                  />

                                                  {/* Category/benchmark slider */}
                                                  <input
                                                    type="range"
                                                    min={sector?.score?.Performance?.min}
                                                    max={sector?.score?.Performance?.max}
                                                    value={sector?.score?.Performance?.avg | 0}
                                                    className={styles.sliderLine}
                                                    style={{ '--thumb-color': color, marginLeft: '0px' } as React.CSSProperties}
                                                    readOnly
                                                  />
                                                </Box>
                                              </Box>
                                            );
                                          })}
                                        </Box>
                                      </Box>
                                      <Box className={`col mb-3`}>
                                        <Box className={`${style.factor}`}>Safety</Box>

                                        <Box className={`${style.slidersGroup}`}>
                                          {allSchemeAllocation?.length && allSchemeAllocation.map((sector: any, i: number) => {
                                            const color = getColorForValueFactors(i);
                                            return (
                                              <Box key={i} className={`${style.sliderContainer}`}>
                                                <Box className={`${style.sliderWrapper}`}>
                                                  <input
                                                    type="range"
                                                    min={sector?.score?.Safety?.min}
                                                    max={sector?.score?.Safety?.max}
                                                    value={sector?.score?.Safety?.val | 0}
                                                    className={`${style.slider}`}
                                                    style={{ '--thumb-color': color, marginLeft: '-1px' } as React.CSSProperties}
                                                  />

                                                  {/* Category/benchmark slider */}
                                                  <input
                                                    type="range"
                                                    min={sector?.score?.Safety?.min}
                                                    max={sector?.score?.Safety?.max}
                                                    value={sector?.score?.Safety?.avg | 0}
                                                    className={styles.sliderLine}
                                                    style={{ '--thumb-color': color, marginLeft: '0px' } as React.CSSProperties}
                                                    readOnly
                                                  />
                                                </Box>
                                              </Box>
                                            );
                                          })}
                                        </Box>
                                      </Box>
                                      <Box className={`col mb-3`}>
                                        <Box className={`${style.factor}`}>Volatility</Box>

                                        <Box className={`${style.slidersGroup}`}>
                                          {allSchemeAllocation?.length && allSchemeAllocation.map((sector: any, i: number) => {
                                            const color = getColorForValueFactors(i);
                                            return (
                                              <Box key={i} className={`${style.sliderContainer}`}>
                                                <Box className={`${style.sliderWrapper}`}>
                                                  <input
                                                    type="range"
                                                    min={sector?.score?.Volatility?.min}
                                                    max={sector?.score?.Volatility?.max}
                                                    value={sector?.score?.Volatility?.val | 0}
                                                    className={`${style.slider}`}
                                                    style={{ '--thumb-color': color, marginLeft: '-1px' } as React.CSSProperties}
                                                  />

                                                  {/* Category/benchmark slider */}
                                                  <input
                                                    type="range"
                                                    min={sector?.score?.Volatility?.min}
                                                    max={sector?.score?.Volatility?.max}
                                                    value={sector?.score?.Volatility?.avg | 0}
                                                    className={styles.sliderLine}
                                                    style={{ '--thumb-color': color, marginLeft: '0px' } as React.CSSProperties}
                                                    readOnly
                                                  />
                                                </Box>
                                              </Box>
                                            );
                                          })}
                                        </Box>
                                      </Box>
                                      <Box className={`col mb-3`}>
                                        <Box className={`${style.factor}`}>Consistency</Box>

                                        <Box className={`${style.slidersGroup}`}>
                                          {allSchemeAllocation?.length && allSchemeAllocation.map((sector: any, i: number) => {
                                            const color = getColorForValueFactors(i);
                                            return (
                                              <Box key={i} className={`${style.sliderContainer}`}>
                                                <Box className={`${style.sliderWrapper}`}>
                                                  <input
                                                    type="range"
                                                    min={sector?.score?.Consistency?.min}
                                                    max={sector?.score?.Consistency?.max}
                                                    value={sector?.score?.Consistency?.val | 0}
                                                    className={`${style.slider}`}
                                                    style={{ '--thumb-color': color, marginLeft: '-1px' } as React.CSSProperties}
                                                  />

                                                  {/* Category/benchmark slider */}
                                                  <input
                                                    type="range"
                                                    min={sector?.score?.Consistency?.min}
                                                    max={sector?.score?.Consistency?.max}
                                                    value={sector?.score?.Consistency?.avg | 0}
                                                    className={styles.sliderLine}
                                                    style={{ '--thumb-color': color, marginLeft: '0px' } as React.CSSProperties}
                                                    readOnly
                                                  />
                                                </Box>
                                              </Box>
                                            );
                                          })}
                                        </Box>
                                      </Box>

                                    </Box>
                                  </Box>
                                </Box>
                              </Box>
                              <Box className={`col col-md-12 col-lg-12 col-xl-12 col-xxl-12 mb-3`}>
                                <Box className={`${style.mycard}`}>
                                  <Box className={`${style.cardTitle}`}>Risk-Return Map</Box>
                                  <Box className={`row`}>
                                    <Box className={`col-12 col-sm-12 col-md-6 col-lg-6 col-xl-5 col-xxl-5`}>
                                      <ReactECharts
                                        option={HoldingSector}
                                        style={{ height: 420 }}
                                        opts={{ renderer: "svg" }}
                                      // theme={"dark"}
                                      />
                                    </Box>
                                    <Box className={`col-12 col-sm-12 col-md-6 col-lg-6 col-xl-6 col-xxl-6`}>
                                      <Box className={`${style.mycard} mt-3`}>
                                        <Box className={`row`}>
                                          <Box className={`col-12 col-sm-12 col-md-6 col-lg-6 col-xl-6 col-xxl-6`}>
                                            <Box className={`${style.innercard}`}>
                                              <Box className={`${style.cardTitle} text-center`}>Return (%)</Box>
                                              <table className={`${style.ratioTable}`}>
                                                <tbody>
                                                  <tr>
                                                    <td></td>
                                                    <td><Box className={`${style.schemeYear}`}>1Yr</Box></td>
                                                    <td><Box className={`${style.schemeYear}`}>3Yr</Box></td>
                                                    <td><Box className={`${style.schemeYear}`}>5Yr</Box></td>
                                                  </tr>
                                                  {
                                                    allSchemeSelect?.length && allSchemeSelect.map((sector: any, i: number) => {
                                                      const color = getColorForValueFactors(i);
                                                      return (
                                                        <tr>
                                                          <td>
                                                            <Box className={`${style.schemeReturn}`}>
                                                              {/* <Box><div className={`${style.bullet} ${style[`schemecolor${i + 1}`]}`}></div></Box> */}
                                                              <Box><div className={`${style.bullet}`}
                                                                style={{
                                                                  backgroundColor: color // Dynamically set the color
                                                                }}
                                                              >
                                                              </div></Box>
                                                            </Box>
                                                          </td>
                                                          <td>{sector.Return1yr}</td>
                                                          <td>{sector.Returns3yr}</td>
                                                          <td>{sector.Returns5yr}</td>
                                                        </tr>
                                                      )
                                                    })
                                                  }
                                                </tbody>
                                              </table>
                                            </Box>
                                          </Box>
                                          <Box className={`col-12 col-sm-12 col-md-6 col-lg-6 col-xl-6 col-xxl-6`}>
                                            <Box className={`${style.innercard}`}>
                                              <Box className={`${style.cardTitle} text-center`}>Sharpe Ratio (%)</Box>
                                              <table className={`${style.ratioTable}`}>
                                                <tbody>
                                                  <tr>
                                                    <td></td>
                                                    <td><Box className={`${style.schemeYear}`}>1Yr</Box></td>
                                                    <td><Box className={`${style.schemeYear}`}>3Yr</Box></td>
                                                    <td><Box className={`${style.schemeYear}`}>5Yr</Box></td>
                                                  </tr>
                                                  {
                                                    allSchemeSelect?.length && allSchemeSelect.map((sector: any, i: number) => {
                                                      const color = getColorForValueFactors(i);
                                                      return (
                                                        <tr>
                                                          <td>
                                                            <Box className={`${style.schemeReturn}`}>
                                                              {/* <Box><div className={`${style.bullet} ${style[`schemecolor${i + 1}`]}`}></div></Box> */}
                                                              <Box><div className={`${style.bullet}`}
                                                                style={{
                                                                  backgroundColor: color // Dynamically set the color
                                                                }}
                                                              >
                                                              </div></Box>
                                                            </Box>
                                                          </td>
                                                          <td>{sector.SharpeRatio1Yr}</td>
                                                          <td>{sector.SharpeRatio3Yr}</td>
                                                          <td>{sector.SharpeRatio5Yr}</td>
                                                        </tr>
                                                      )
                                                    })
                                                  }

                                                </tbody>
                                              </table>
                                            </Box>
                                          </Box>
                                        </Box>
                                      </Box>
                                    </Box>
                                  </Box>
                                </Box>
                              </Box>
                              <Box className={`col col-md-12 col-lg-12 col-xl-12 col-xxl-12 mb-3`}>
                                <Box className={`${style.mycard}`}>
                                  <Box className={`${style.cardTitle}`}>Performance | Growth</Box>
                                  <Box className={`${style.schemeCard}`}>
                                    <Box
                                      className={`d-md-flex justify-content-between align-items-center p-2`}>
                                      <Box className={`px-2 ${styles.performanceSlider}`}>
                                        <Box className="d-flex gap-2 px-1">
                                          {/* <Box className={`${activeTab == 'oneMonth' ? `${style.chartTabDark}` : `${style.chartTabLight}`}`}>
                                              <Box className="mx-auto" onClick={() => {
                                                onChangePeriod('oneMonth')
                                              }}>1M</Box>
                                            </Box> */}
                                          <Box className={`${activeTab == 'sixMonth' ? `${style.chartTabDark}` : `${style.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangePeriod('sixMonth')
                                            }}
                                          >
                                            <Box className="mx-auto" >6M</Box>
                                          </Box>
                                          <Box className={`${activeTab == 'oneYear' ? `${style.chartTabDark}` : `${style.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangePeriod('oneYear')
                                            }}>
                                            <Box className="mx-auto" >1Y</Box>
                                          </Box>
                                          <Box
                                            className={`${activeTab == 'threeYear' ? `${style.chartTabDark}` : `${style.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangePeriod('threeYear')
                                            }}>
                                            <Box className="mx-auto" >3Y</Box>
                                          </Box>
                                          <Box
                                            className={`${activeTab == 'fiveYear' ? `${style.chartTabDark}` : `${style.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangePeriod('fiveYear')
                                            }}>
                                            <Box className="mx-auto" >5Y</Box>
                                          </Box>
                                          <Box
                                            className={`${activeTab == 'tenYear' ? `${style.chartTabDark}` : `${style.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangePeriod('tenYear')
                                            }}>
                                            <Box className="mx-auto" >10Y</Box>
                                          </Box>
                                          <Box
                                            className={`${activeTab == 'Max' ? `${style.chartTabDark}` : `${style.chartTabLight}`}`} onClick={() => {
                                              onChangePeriod('Max')
                                            }}>
                                            <Box className="mx-auto" onClick={() => {
                                              onChangePeriod('Max')
                                            }}>Max</Box>
                                          </Box>
                                        </Box>
                                      </Box>
                                      <Box className="d-flex flex-wrap gap-2 mt-2 mt-md-0">
                                        <Box className="d-flex flex-row align-items-center">
                                          <label className={`${style.cardLabel} text-nowrap`}>From</label>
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
                                          <label className={`${style.cardLabel} text-nowrap`}>To</label>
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
                                    {isShowChart && option && option.series.length > 0 ?
                                      <>
                                        <Box>
                                          <>
                                            <ReactECharts option={chartOption}
                                              opts={{ renderer: "svg" }} />
                                          </>

                                        </Box>
                                        <Box className={`px-2 pb-1 ${style.content}`}>
                                          <p className={`d-flex ${style.noteSmall}`}>
                                            <Box className="fw-bold">Note: &nbsp;</Box>{" "}
                                            Performance is calculated using closing
                                            NAVs. NAVs are adjusted for splits. Absolute
                                            returns are shown for period less than 1
                                            year and annualized returns are shown for
                                            periods more than 1 year.
                                          </p>
                                        </Box>
                                      </> : <></>}
                                  </Box>
                                </Box>
                              </Box>
                              {/* Risk Adjusted Performance from Analytics Tab Start */}
                              <Box className={`col col-md-12 col-lg-12 col-xl-12 col-xxl-12 mb-3`}>
                                <Box className={`${style.mycard} px-0`}>
                                  <Box className={`${style.cardTitle}`}>
                                    <Box className="d-flex flex-column">
                                      <Box>Risk Adjusted Performance</Box>
                                      <Box className="d-md-flex align-items-center justify-content-between">
                                        <Box className="d-flex gap-2 my-sm-0 align-items-center pt-2 pb-2 pb-sm-0">
                                          {/* <Box className={`${activeTabRisk == 'sixMonthRisk' ? `${style.chartTabDark}` : `${style.chartTabLight}`}`}>
                                          <Box className="mx-auto" onClick={() => {
                                            onChangePeriodRisk('sixMonthRisk')
                                          }}>6M</Box>
                                        </Box> */}
                                          <Box className={`${activeTabRiskAnalytics == 'oneYearRisk' ? `${style.chartTabDark}` : `${style.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangePeriodRiskAnalytics('oneYearRisk')
                                            }}>
                                            <Box className="mx-auto">1Y</Box>
                                          </Box>
                                          <Box className={`${activeTabRiskAnalytics == 'threeYearRisk' ? `${style.chartTabDark}` : `${style.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangePeriodRiskAnalytics('threeYearRisk')
                                            }}>
                                            <Box className="mx-auto">3Y</Box>
                                          </Box>
                                          <Box className={`${activeTabRiskAnalytics == 'fiveYearRisk' ? `${style.chartTabDark}` : `${style.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangePeriodRiskAnalytics('fiveYearRisk')
                                            }}>
                                            <Box className="mx-auto">5Y</Box>
                                          </Box>
                                          {/* <Box className={`${activeTabRisk == 'tenYearRisk' ? `${style.chartTabDark}` : `${style.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangePeriodRisk('tenYearRisk')
                                            }}>
                                            <Box className="mx-auto">10Y</Box>
                                          </Box>
                                          <Box className={`${activeTabRisk == 'maxYearRisk' ? `${style.chartTabDark}` : `${style.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangePeriodRisk('maxYearRisk')
                                            }}>
                                            <Box className="mx-auto">Max</Box>
                                          </Box> */}

                                        </Box>
                                        <Box className={`${style.note} ms-md-auto align-items-center d-flex`}>* Annualized returns are displayed for 1 year and above.</Box>
                                      </Box>
                                    </Box>
                                  </Box>

                                  {/* For Web Start */}
                                  <Box className={`mb-3 px-md-3 d-none d-md-block`}>
                                    <Box className={`${style.legendRow} row row-cols-1 row-cols-sm-6 g-0`}>
                                      <Box className={`col`}></Box>
                                      {
                                        allSchemeSelect?.length && allSchemeSelect.map((sector: any, i: number) => {
                                          const color = getColorForValueFactors(i);
                                          return (
                                            // <Box className={`${style.legend}`}><div className={`${style.legendBullet} ${style[`schemecolor${i + 1}`]}`}></div>{sector.schemeName}</Box>
                                            <Box className={`col`}>
                                              <Box className={`${style.legend}`}><div className={`${style.legendBullet}`}
                                                style={{
                                                  backgroundColor: color, // Dynamically set the color
                                                  // border: `1px solid white` // Optional: add border
                                                }}>
                                              </div>{sector.schemeName}</Box>
                                            </Box>
                                          )
                                        })
                                      }

                                    </Box>
                                    {riskAdjustedPerformanceDataAnalytics?.Analytics?.length > 0 ? (
                                      riskAdjustedPerformanceDataAnalytics?.Analytics?.length && riskAdjustedPerformanceDataAnalytics?.Analytics.map((sector: any, i: number) => {
                                        return (
                                          <Box className={`row row-cols-5 row-cols-sm-6 g-0`}>
                                            <Box className={`col col-12 col-md-2`}>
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



                                            {sector?.schemeAlpha?.length && sector.schemeAlpha.map((scheme: any) => {
                                              return (

                                                <Box className={`col`}>
                                                  <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`} >
                                                      <Box className={`${style.compareRow}`}>
                                                        <Box className={`col col-12 text-center`}>{scheme?.value} </Box>
                                                      </Box>
                                                      {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                    </Box>
                                                  </Box>
                                                </Box>
                                              )
                                            })}
                                            {/* New options added from here Start*/}
                                            {/* Alpha */}
                                            {sector?.schemeBeta?.length && sector.schemeBeta.map((scheme: any) => {
                                              return (
                                                <Box className={`col`}>
                                                  <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`}>
                                                      <Box className={`${style.compareRow}`}>
                                                        <Box className={`col col-12 text-center`}>{scheme?.value} </Box>
                                                      </Box>
                                                      {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                    </Box>
                                                  </Box>
                                                </Box>
                                              );
                                            })}
                                            {/* New options added from here End */}
                                            {sector?.schemeVolatility?.length && sector.schemeVolatility.map((scheme: any) => {
                                              return (

                                                <Box className={`col`}>
                                                  <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`} >
                                                      <Box className={`${style.compareRow}`}>
                                                        <Box className={`col col-12 text-center`}>{scheme?.value}</Box>
                                                      </Box>
                                                      {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                    </Box>
                                                  </Box>
                                                </Box>
                                              )
                                            })}
                                            {sector?.schemeSharpeRatio?.length && sector.schemeSharpeRatio.map((scheme: any) => {
                                              return (

                                                <Box className={`col`}>
                                                  <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`} >
                                                      <Box className={`${style.compareRow}`}>
                                                        <Box className={`col col-12 text-center`}>{scheme?.value}</Box>
                                                      </Box>
                                                      {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                    </Box>
                                                  </Box>
                                                </Box>
                                              )
                                            })}
                                            {sector?.schemeInformation?.length && sector.schemeInformation.map((scheme: any) => {
                                              return (
                                                <Box className={`col`}>
                                                  <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`}>
                                                      <Box className={`${style.compareRow}`}>
                                                        <Box className={`col col-12 text-center`}>{scheme?.value} </Box>
                                                      </Box>
                                                      {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                    </Box>
                                                  </Box>
                                                </Box>
                                              );
                                            })}
                                            {/* New options added from here */}
                                            {/* Sortino Ratio */}
                                            {sector?.schemeTreynor?.length && sector.schemeTreynor.map((scheme: any) => {
                                              return (
                                                <Box className={`col`}>
                                                  <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`}>
                                                      <Box className={`${style.compareRow}`}>
                                                        <Box className={`col col-12 text-center`}>{scheme?.value} </Box>
                                                      </Box>
                                                      {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                    </Box>
                                                  </Box>
                                                </Box>
                                              );
                                            })}

                                            {/* Information Ratio */}
                                            {sector?.schemeUpside?.length && sector.schemeUpside.map((scheme: any) => {
                                              return (
                                                <Box className={`col`}>
                                                  <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`}>
                                                      <Box className={`${style.compareRow}`}>
                                                        <Box className={`col col-12 text-center`}>{scheme?.value} </Box>
                                                      </Box>
                                                      {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                    </Box>
                                                  </Box>
                                                </Box>
                                              );
                                            })}

                                            {/* Treynor */}
                                            {sector?.schemeDownside?.length && sector.schemeDownside.map((scheme: any) => {
                                              return (
                                                <Box className={`col`}>
                                                  <Box className={`${style.schemeTopSection}`}>
                                                    <Box className={`${style.schemeColumn}`}>
                                                      <Box className={`${style.compareRow}`}>
                                                        <Box className={`col col-12 text-center`}>{scheme?.value} </Box>
                                                      </Box>
                                                      {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                    </Box>
                                                  </Box>
                                                </Box>
                                              );
                                            })}






                                          </Box>
                                        )
                                      })
                                    ) : <Box style={{ height: "200px" }}><Loader /></Box>}
                                  </Box>
                                  {/* For Web Start */}

                                  {/* For Mobile Start */}
                                  <Box className={`px-0 d-md-none`}>
                                    <Box className={`table-responsive`}>
                                      <table className={`${style.schemeTable}`}>
                                        <tr className="d-md-none">
                                          <td className={`${style.tableColWidth}`}>sadf</td>
                                          {
                                            allSchemeSelect?.length && allSchemeSelect.map((sector: any, i: number) => {
                                              const color = getColorForValueFactors(i);
                                              return (
                                                <td className={`${style.legendRow} ${style.tableColWidth}`}>
                                                  <Box className={`${style.legend}`}><div className={`${style.legendBullet}`}
                                                    style={{
                                                      backgroundColor: color, // Dynamically set the color
                                                      // border: `1px solid white` // Optional: add border
                                                    }}>
                                                  </div>{sector.schemeName}</Box>
                                                </td>
                                              )
                                            })
                                          }
                                        </tr>
                                        <tr>
                                          <td></td>
                                        </tr>
                                        {riskAdjustedPerformanceDataAnalytics?.Analytics?.length > 0 ? (
                                          riskAdjustedPerformanceDataAnalytics?.Analytics?.length && riskAdjustedPerformanceDataAnalytics?.Analytics.map((sector: any, i: number) => {
                                            return (
                                              <tr>
                                                <td className={`${style.tableColWidth}`}>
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
                                                </td>



                                                {sector?.schemeAlpha?.length && sector.schemeAlpha.map((scheme: any) => {
                                                  return (
                                                    <td className={`${style.tableColWidth}`}>
                                                      <Box className={`col`}>
                                                        <Box className={`${style.schemeTopSection}`}>
                                                          <Box className={`${style.schemeColumn}`} >
                                                            <Box className={`${style.compareRow}`}>
                                                              <Box className={`col col-12 text-center`}>{scheme?.value} </Box>
                                                            </Box>
                                                            {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                          </Box>
                                                        </Box>
                                                      </Box>
                                                    </td>
                                                  )
                                                })}
                                                {/* New options added from here Start*/}
                                                {/* Alpha */}
                                                {sector?.schemeBeta?.length && sector.schemeBeta.map((scheme: any) => {
                                                  return (
                                                    <td className={`${style.tableColWidth}`}>
                                                      <Box className={`col`}>
                                                        <Box className={`${style.schemeTopSection}`}>
                                                          <Box className={`${style.schemeColumn}`}>
                                                            <Box className={`${style.compareRow}`}>
                                                              <Box className={`col col-12 text-center`}>{scheme?.value} </Box>
                                                            </Box>
                                                            {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                          </Box>
                                                        </Box>
                                                      </Box>
                                                    </td>
                                                  );
                                                })}
                                                {/* New options added from here End */}
                                                {sector?.schemeVolatility?.length && sector.schemeVolatility.map((scheme: any) => {
                                                  return (
                                                    <td className={`${style.tableColWidth}`}>
                                                      <Box className={`col`}>
                                                        <Box className={`${style.schemeTopSection}`}>
                                                          <Box className={`${style.schemeColumn}`} >
                                                            <Box className={`${style.compareRow}`}>
                                                              <Box className={`col col-12 text-center`}>{scheme?.value}</Box>
                                                            </Box>
                                                            {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                          </Box>
                                                        </Box>
                                                      </Box>
                                                    </td>
                                                  )
                                                })}
                                                {sector?.schemeSharpeRatio?.length && sector.schemeSharpeRatio.map((scheme: any) => {
                                                  return (
                                                    <td className={`${style.tableColWidth}`}>
                                                      <Box className={`col`}>
                                                        <Box className={`${style.schemeTopSection}`}>
                                                          <Box className={`${style.schemeColumn}`} >
                                                            <Box className={`${style.compareRow}`}>
                                                              <Box className={`col col-12 text-center`}>{scheme?.value}</Box>
                                                            </Box>
                                                            {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                          </Box>
                                                        </Box>
                                                      </Box>
                                                    </td>
                                                  )
                                                })}
                                                {sector?.schemeInformation?.length && sector.schemeInformation.map((scheme: any) => {
                                                  return (
                                                    <td className={`${style.tableColWidth}`}>
                                                      <Box className={`col`}>
                                                        <Box className={`${style.schemeTopSection}`}>
                                                          <Box className={`${style.schemeColumn}`}>
                                                            <Box className={`${style.compareRow}`}>
                                                              <Box className={`col col-12 text-center`}>{scheme?.value} </Box>
                                                            </Box>
                                                            {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                          </Box>
                                                        </Box>
                                                      </Box>
                                                    </td>
                                                  );
                                                })}
                                                {/* New options added from here */}
                                                {/* Sortino Ratio */}
                                                {sector?.schemeTreynor?.length && sector.schemeTreynor.map((scheme: any) => {
                                                  return (
                                                    <td className={`${style.tableColWidth}`}>
                                                      <Box className={`col`}>
                                                        <Box className={`${style.schemeTopSection}`}>
                                                          <Box className={`${style.schemeColumn}`}>
                                                            <Box className={`${style.compareRow}`}>
                                                              <Box className={`col col-12 text-center`}>{scheme?.value} </Box>
                                                            </Box>
                                                            {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                          </Box>
                                                        </Box>
                                                      </Box>
                                                    </td>
                                                  );
                                                })}

                                                {/* Information Ratio */}
                                                {sector?.schemeUpside?.length && sector.schemeUpside.map((scheme: any) => {
                                                  return (
                                                    <td className={`${style.tableColWidth}`}>
                                                      <Box className={`col`}>
                                                        <Box className={`${style.schemeTopSection}`}>
                                                          <Box className={`${style.schemeColumn}`}>
                                                            <Box className={`${style.compareRow}`}>
                                                              <Box className={`col col-12 text-center`}>{scheme?.value} </Box>
                                                            </Box>
                                                            {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                          </Box>
                                                        </Box>
                                                      </Box>
                                                    </td>
                                                  );
                                                })}

                                                {/* Treynor */}
                                                {sector?.schemeDownside?.length && sector.schemeDownside.map((scheme: any) => {
                                                  return (
                                                    <td className={`${style.tableColWidth}`}>
                                                      <Box className={`col`}>
                                                        <Box className={`${style.schemeTopSection}`}>
                                                          <Box className={`${style.schemeColumn}`}>
                                                            <Box className={`${style.compareRow}`}>
                                                              <Box className={`col col-12 text-center`}>{scheme?.value} </Box>
                                                            </Box>
                                                            {/* <MdCheck className={`${style.tickMark}`} /> */}
                                                          </Box>
                                                        </Box>
                                                      </Box>
                                                    </td>
                                                  );
                                                })}
                                              </tr>
                                            )
                                          })
                                        ) : <Box style={{ height: "200px" }}><Loader /></Box>}
                                      </table>
                                    </Box>
                                  </Box>
                                  {/* For Mobile Start */}

                                </Box>
                              </Box>
                              {/* Risk Adjusted Performance from Analytics Tab End */}
                            </Box>
                          </Tabs.Content>
                        </Tabs.Root>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              ) : loader ? <Loader /> : <></>}
            </Box>
          </Box>
        </Box>
      </Layout>
    </>
  );
};

export default ReturnComparisonModule;
