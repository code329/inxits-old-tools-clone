import Box from "@ui/Box/Box";
import { getFundManagerDatalist, getFundManagerslist, getSchemeCapitalInflow, getSchemesManagedByFundManagerAPI } from "@App/api/scheme";
import Layout from "@App/shared/components/Layout";
import PageSubHeaderModule from "@App/shared/components/PageSubHeader/PageSubHeader";
import type { TableProps } from 'antd';
import { ConfigProvider, Empty, Select, Table, Tooltip } from "antd";
import styles from "../SchemeDetail/SchemeDetail.module.scss";
import ReactECharts from "echarts-for-react";
import { useEffect, useMemo, useState, useRef } from "react";
import { MdAttachMoney, MdCurrencyRupee, MdInsertChart, MdList, MdShowChart } from "react-icons/md";
import style from "./FundManager.module.scss";
import * as Tabs from "@radix-ui/react-tabs";
import { GRAPH_COLORS, NODE_API_URL, WEB_URL } from "@App/utils/constants";
import { BYPASS_VALIDATION } from "@App/devBypass";
import Loader from "@ui/SimpleGrid/components/Loader";
import { CircularProgressbarWithChildren } from "react-circular-progressbar";
import GradientSVG from "../AMCDashboardModule/GradientSVG";
import { FaInfoCircle } from "react-icons/fa";
import { IoCaretDownOutline, IoInformationCircleOutline, IoSearchOutline } from "react-icons/io5";
import { POSITION } from "react-toastify/dist/utils";
const { differenceInYears, differenceInMonths, differenceInDays, addYears, addMonths } = require('date-fns');
import { useRouter } from "next/router";
import { Value } from "sass";
import Image from "next/image";

export const SERVER_FILE_PATH = NODE_API_URL + "/static";

interface TabTriggerProps {
  className?: string;
  value: string;
  label: string;
}

function TabTriggerSecondary(props: TabTriggerProps) {
  return (
    <Tabs.Trigger className={style.TabTriggerNew} value={props.value}>
      {props.label}
    </Tabs.Trigger>
  );
};


function TabTrigger(props: TabTriggerProps) {

  return (
    <Tabs.Trigger className={styles.TabTrigger} value={props.value}>
      {props.label}
    </Tabs.Trigger>
  );
}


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

// const options = [
//   {
//     label: <Title title="Libraries" />,
//     options: [renderItem('AntDesign', 10000), renderItem('AntDesign UI', 10600)],
//   },
//   {
//     label: <Title title="Solutions" />,
//     options: [renderItem('AntDesign UI FAQ', 60100), renderItem('AntDesign FAQ', 30010)],
//   },
//   {
//     label: <Title title="Articles" />,
//     options: [renderItem('AntDesign design language', 100000)],
//   },
// ];


// var COLOR_ALL = [
//   '#37A2DA',
//   '#e06343',
//   '#37a354',
//   '#b55dba',
//   '#b5bd48',
//   '#8378EA',
//   '#96BFFF'
// ];
// var COLOR_ALL = ["#0a5195", "#067593", "#09a9c8", "#37beb0", "#0c6170", "#08aad2", "#8c8c94"];
var COLOR_ALL = GRAPH_COLORS;



const SchemesManaged = {
  grid: {
    top: "20",
    bottom: "20",
  },
  tooltip: {
    // trigger: 'axis',
    showDelay: 0,
    formatter: function (params: any) {
      if (params.value.length > 1) {
        return (
          params.seriesName +
          ' <br/>' +
          'Risk ' + params.value[0] +
          '% ' +
          ' <br/>' +
          'Return ' +
          params.value[1] +
          '% '
        );
      } else {
        return (
          params.seriesName +
          ' :<br/>' +
          params.name +
          ' : ' +
          params.value +
          'kg '
        );
      }
    },
    //   axisPointer: {
    //     show: false,
    //     type: 'cross',
    //     lineStyle: {
    //       type: 'dashed',
    //       width: 1
    //     }
    //   }
  },
  xAxis: {
    // name: 'High Return/High Risk',
    // nameLocation: "start",
    show: false,
    splitLine: {
      show: false,
      lineStyle: {
        color: "rgba(255, 255, 255, 0.05)"
      }
    },
  },
  yAxis: {
    // name: 'Low Return/Low Risk',
    // nameLocation: "start",
    show: false,
    splitLine: {
      show: false,
      lineStyle: {
        color: "rgba(255, 255, 255, 0.05)"
      }
    },
  },
  color: ["rgba(255,255,255,0.5)"],
  series: [
    {
      name: "SBI",
      symbolSize: 20,
      data: [
        [10.0, 8.04],
        [8.07, 6.95],
      ],
      type: 'scatter'
    },
    {
      name: "HDFC",
      symbolSize: 20,
      data: [
        [13.0, 7.58],
        [9.05, 8.81],
      ],
      type: 'scatter'
    }
  ]
};
const FundManagerModule = () => {
  const router: any = useRouter()
  const [isSearchEnabled, setIsSearchEnabled] = useState(false);
  let getMonthDate = addMonths(new Date(), -6);
  let fromDate = dateFormat(getMonthDate)
  let toDate = dateFormat(new Date())
  let [seriesData, setSeriesData] = useState<any>([]);
  let [legendData, setLegendData] = useState<any>([]);
  let [filter, setFilter] = useState<any>({ 'fromDate': fromDate, 'toDate': toDate, 'id': 258 });
  let [fundManagerData, setFundManagerData] = useState([]);
  let [scatterPlotArrData, setScatterPlotArrData] = useState([]);
  let [scatterPlotCatAvgData, setScatterPlotCatAvgData] = useState([]);
  let [categoryData, setCategoryData] = useState([]);
  let [scatterPlotNonCatAvgData, setScatterPlotNonCatAvgData] = useState([]);
  let [fundManagerName, setFundManagerName] = useState<any>()
  let [fundManagerId, setFundManagerId] = useState<any>()

  let [fundManagerNameVal, setFundManagerNameVal] = useState<any>()
  let [allData, setAllData] = useState<any>()
  let [fundManagersISINArr, setFundManagersISINArr] = useState([]);
  let [fundManagersIdArr, setFundManagersIdArr] = useState([]);
  let [universeChat, setUniverseChat] = useState<any>();
  let [activeTabEquity, setActiveTabEquity] = useState<any>("oneYear");
  let month = new Date().getUTCMonth();
  let year = new Date().getUTCFullYear();
  let lastMonthfirstDay = new Date(year, month - 1, 1); //get first date of the month
  let getMonthDate1 = addYears(new Date(lastMonthfirstDay), 1);
  let fromDate1 = dateFormat(getMonthDate1)
  let toDate1 = dateFormat(new Date(lastMonthfirstDay))
  let [filterEquity, setFilterEquity] = useState<any>({ 'fromDate': fromDate1, 'toDate': toDate1, 'Tab': "oneYearRisk" });
  let [activeTabRisk, setActiveTabRisk] = useState<any>("1");
  let [filterRisk, setFilterRisk] = useState<any>({ 'fromDate': fromDate1, 'toDate': toDate1, 'Tab': "oneYearRisk" });
  let [isShowChart, setIsShowChart] = useState(false)
  let [currentYears, setCurrentYears] = useState('-')
  const idCSS = "hello";
  const [schemesByFundManager, setSchemesByFundManager] = useState([]);
  const [schemesByFundManagerHistory, setSchemesByFundManagerHistory] = useState([]);
  const arrowDownIcon = isSearchEnabled ? <IoSearchOutline color={"#FFF"}></IoSearchOutline> : <IoCaretDownOutline color={"#FFF"}></IoCaretDownOutline>

  function dateFormat(date: any) {
    var currentDate = new Date(date)
    // var day = currentDate.getDate()
    var day = 1
    var month = currentDate.getMonth() + 1
    var year = currentDate.getFullYear();
    return year + "-" + month + "-" + day;
  }

  function getFirstDayOfPreviousMonth() {
    let today = new Date(); // Gets the current date and time

    // Step 1: Get the current year and month (0-indexed)
    let currentYear = today.getFullYear();
    let currentMonth = today.getMonth(); // 0 for Jan, 1 for Feb, ..., 11 for Dec

    // Step 2: Calculate the previous month and handle year rollover
    let previousMonth = currentMonth - 1;
    let targetYear = currentYear;

    if (previousMonth < 0) {
      // If currentMonth is January (0), previousMonth becomes -1.
      // This means we need to go to December of the previous year.
      previousMonth = 11; // December is month 11
      targetYear--;      // Decrement the year
    }

    // Step 3: Create a new Date object for the first day of the calculated month/year
    // We set the day to '1' to ensure it's the first day.
    // The time components (hours, minutes, seconds, milliseconds) will be 00:00:00.000
    // in the local timezone due to the way Date constructor works with day=1.
    let firstDayOfPreviousMonth = new Date(targetYear, previousMonth, 1);

    return firstDayOfPreviousMonth;
  }


  function addMonths(date: any, months: any) {
    date.setMonth(date.getMonth() + months);
    return date;
  }

  function addYears(date: any, years: any) {
    date.setFullYear(date.getFullYear() - years);
    return date;
  }

  const onChangeEquity = (value: any) => {
    setActiveTabEquity(value)
    let currentDate = new Date();
    if (value == 'threeMonth') {
      let getMonthDate = addMonths(currentDate, -3);
      let fromDate = dateFormat(getMonthDate);
      let toDate = dateFormat(getFirstDayOfPreviousMonth())

      console.log(fromDate, toDate, '3M');
      setFilterEquity({ 'fromDate': fromDate, 'toDate': toDate });
    }
    else if (value == 'sixMonth') {
      let getMonthDate = addMonths(currentDate, -6);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(getFirstDayOfPreviousMonth())

      console.log(fromDate, toDate, '6M');
      setFilterEquity({ 'fromDate': fromDate, 'toDate': toDate })
    }
    else if (value == 'oneYear') {
      let getMonthDate = addYears(currentDate, 1);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(getFirstDayOfPreviousMonth())

      console.log(fromDate, toDate, '1Y');
      setFilterEquity({ 'fromDate': fromDate, 'toDate': toDate })
    }
    else if (value == 'twoYear') {
      let getMonthDate = addYears(currentDate, 2);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(getFirstDayOfPreviousMonth())

      console.log(fromDate, toDate, '2Y');
      setFilterEquity({ 'fromDate': fromDate, 'toDate': toDate })
    }
    else if (value == 'threeYear') {
      let getMonthDate = addYears(currentDate, 3);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(getFirstDayOfPreviousMonth())

      console.log(fromDate, toDate, '3Y');
      setFilterEquity({ 'fromDate': fromDate, 'toDate': toDate })
    }
    else if (value == 'Max') {
      setFilterEquity({ 'tab': 'Max' })
    }
  }

  const [loader, setLoader] = useState(false);
  const [selectTab, setSelectTab] = useState();
  const [selectTabMain, setSelectTabMain] = useState('debt');

  const [tableParams, setTableParams] = useState<any>({
  });

  let dd = true
  useEffect(() => {
    if (dd == false) {
      if (router.query) {
        onChangeFundManager(router?.query?.fundManagerName)
        getDataFromFundPicker(router?.query?.fundManagerName)
      }
    }
    dd = false

  }, [router]);

  const getDataFromFundPicker = async (name: any) => {
    try {
      setLoader(true);
      setIsSearchEnabled(false);
      if (name) {
        const data = await getFundManagerDatalist({ 'fundManager': name });
        // console.log(data, "Checkkkkkkkkkk Allll Dataaaaaaaaaa");
        if (data?.data) {
          setFundManagerNameVal(name)
          if (data?.data?.data?.fundManagersVal?.manager_pic == '') {
            setFundManagerImage('')
          } else {
            setFundManagerImage(getLogopath(data?.data?.data?.fundManagersVal?.manager_pic))
          }

          setCurrentYears('-')
          if (data?.data?.data?.fundManagersVal?.manager_startdate != '') {
            const startDate = new Date(data?.data?.data?.fundManagersVal?.manager_startdate);
            const endDate = new Date();

            let years = endDate.getFullYear() - startDate.getFullYear();
            let months = endDate.getMonth() - startDate.getMonth();
            let days = endDate.getDate() - startDate.getDate();

            // Adjust for negative days
            if (days < 0) {
              months--;
              days += new Date(endDate.getFullYear(), endDate.getMonth(), 0).getDate();
            }

            // Adjust for negative months
            if (months < 0) {
              years--;
              months += 12;
            }
            setCurrentYears(`${years} Years, ${months} Months`);
          }

          setAllData(data?.data?.data);
          let scatterPlotArr: any = []
          for await (const element of data?.data?.data.scatterPlot) {
            scatterPlotArr.push(
              {
                name: element.category_id,
                symbolSize: 20,
                data: element.data,
                type: 'scatter'
              }
            )
          }

          let UniverseChatArr: any = []
          for await (const element of data?.data?.data.finalArr) {
            let obj: any = {
              name: element.categoryName,
              manageCount: element.data[1].data.length,
              scatterPlotArr: []
            }
            for await (const val of element.data) {

              obj.scatterPlotArr.push(
                {
                  name: val.category_id,
                  symbolSize: 20,
                  data: val.data,
                  type: 'scatter'
                }
              )
            }
            UniverseChatArr.push(obj)
          }

          setUniverseChat(UniverseChatArr)

          setFundManagersISINArr(data?.data?.data.fundManagersISINArr)
          setFundManagersIdArr(data?.data?.data.fundManagersIdEstimatedArr)

          getGraphData({ 'fromDate': fromDate1, 'toDate': toDate1, 'Tab': "oneYearRisk" }, data?.data?.data.fundManagersIdEstimatedArr)//this is on click of "GO"

          setScatterPlotArrData(scatterPlotArr)

          let filteredResults = data?.data?.data.scatterPlot?.filter((item: any) => item?.categoryid === 0);
          console.log(filteredResults[0]?.data[0][0], "Filtered Results ...");

          setScatterPlotCatAvgData(filteredResults[0]?.data);
          console.log(data?.data?.data, 'data?.data?.datadata?.data?.datadata?.data?.datadata?.data?.datadata?.data?.data');
          setCategoryData(data?.data?.data?.resultsCategory)
          if (data?.data?.data?.resultsCategory.length > 0) {
            setSelectTab(data?.data?.data?.resultsCategory[0]?.categoryName)
            setSelectTabMain('debt')

            getSchemesManagedByFundManager({ filters: { 'fundManagersISINArr': data?.data?.data.fundManagersISINArr } }, data?.data?.data?.resultsCategory[0]?.categoryName);
          }

          setLoader(false);
        }
      } else {
        setLoader(false);
      }

    } catch (error) {
      setLoader(false);
    }
  }

  const onChangePeriodRisk = (value: any) => {
    if (value == filterRisk.Tab) {
      return
    }

    setActiveTabRisk(value)
    // let month = new Date().getUTCMonth();
    // let year = new Date().getUTCFullYear();
    // let lastMonthfirstDay = new Date(year, month - 1, 1); //get first date of the month
    // if (value == 'sixMonthRisk') {
    //   let getMonthDate = addYears(new Date(lastMonthfirstDay), 6);
    //   let fromDate = dateFormat(getMonthDate)
    //   let toDate = dateFormat(new Date(lastMonthfirstDay))

    //   setFilterRisk({ 'fromDate': fromDate, 'toDate': toDate, 'Tab': value })
    // }

    // if (value == 'oneYearRisk') {
    //   let getMonthDate = addYears(new Date(lastMonthfirstDay), 1);
    //   let fromDate = dateFormat(getMonthDate)
    //   let toDate = dateFormat(new Date(lastMonthfirstDay))

    //   setFilterRisk({ 'fromDate': fromDate, 'toDate': toDate, 'Tab': value })
    // }
    // if (value == 'threeYearRisk') {
    //   let getMonthDate = addYears(new Date(lastMonthfirstDay), 3);
    //   let fromDate = dateFormat(getMonthDate)
    //   let toDate = dateFormat(new Date(lastMonthfirstDay))
    //   setFilterRisk({ 'fromDate': fromDate, 'toDate': toDate, 'Tab': value })
    // }
    // if (value == 'fiveYearRisk') {
    //   let getMonthDate = addYears(new Date(lastMonthfirstDay), 5);
    //   let fromDate = dateFormat(getMonthDate)
    //   let toDate = dateFormat(new Date(lastMonthfirstDay))
    //   setFilterRisk({ 'fromDate': fromDate, 'toDate': toDate, 'Tab': value })
    // }
    // if (value == 'tenYearRisk') {
    //   let getMonthDate = addYears(new Date(lastMonthfirstDay), 10);
    //   let fromDate = dateFormat(getMonthDate)
    //   let toDate = dateFormat(new Date(lastMonthfirstDay))
    //   setFilterRisk({ 'fromDate': fromDate, 'toDate': toDate, 'Tab': value })
    // }
    // if (value == 'maxYearRisk') {
    //   let getMonthDate = addYears(new Date(lastMonthfirstDay), 10);
    //   let fromDate = dateFormat(getMonthDate)
    //   let toDate = dateFormat(new Date(lastMonthfirstDay))
    //   setFilterRisk({ 'fromDate': fromDate, 'toDate': toDate, 'Tab': value })
    // }
  }

  let val = 3
  const columns: any = [
    {
      title: 'Scheme',
      dataIndex: 'name',
      filterMode: 'tree',
      filterSearch: true,
      width: '40%',
      render: (a: any, b: any) => SchemeFormate(a, b),
      sorter: true,
    },
    {
      title: 'Joining Date',
      dataIndex: 'scheme_fundmanagers.manager_startdate',
      filterMode: 'tree',
      filterSearch: true,
      render: (value: any, record: any) => ManagerJoiningDateFormate(value, record),
      sorter: true,
      align: 'center',
      className: 'text-nowrap',
    },
    {
      title: "Fund Manager",
      dataIndex: 'scheme_fundmanagers.lead_manager',
      render: (a: any, b: any) => FundManagerFormate(a, b),
      sorter: true,
      align: 'center',
      className: 'text-nowrap',
    },
    {
      title: "AUM(Cr.)",
      dataIndex: 'scheme_performances.AUM',
      // render: (a: any, b: any) => AUMFormate(a, b),
      render: (a: any, b: any) => (
        <div style={{ textAlign: 'right', paddingRight: 8 }}>
          {AUMFormate(a, b)}
        </div>
      ),
      sorter: true,
      align: 'right',
      className: 'text-nowrap',
    },
    {
      title: "Return %",
      dataIndex: `scheme_performances.Return${activeTabRisk}yr`,
      // render: (a: any, b: any) => ReturnFormate(a, b),
      render: (a: any, b: any) => (
        <div style={{ textAlign: 'right', paddingRight: 8 }}>
          {ReturnFormate(a, b)}
        </div>
      ),
      sorter: true,
      align: 'right',
      className: 'text-nowrap',
    },
    {
      title: "Category Avg",
      dataIndex: `scheme_performances.CategoryAvgReturn${activeTabRisk}yr`,
      // render: (a: any, b: any) => CategoryFormate(a, b),
      render: (a: any, b: any) => (
        <div style={{ textAlign: 'right', paddingRight: 8 }}>
          {CategoryFormate(a, b)}
        </div>
      ),
      sorter: true,
      align: 'right',
      className: 'text-nowrap',
    },
    {
      title: "Alpha",
      dataIndex: `scheme_riskratios.Alpha${activeTabRisk}Yr`,
      // render: (a: any, b: any) => AlphaFormate(a, b),
      render: (a: any, b: any) => (
        <div style={{ textAlign: 'right', paddingRight: 8 }}>
          {AlphaFormate(a, b)}
        </div>
      ),
      sorter: true,
      align: 'right',
      className: 'text-nowrap',
    },
  ];

  const columns2: any = [
    {
      title: 'Scheme',
      dataIndex: 'name',
      filterMode: 'tree',
      filterSearch: true,
      width: '40%',
      render: (a: any, b: any) => SchemeFormate(a, b),
      sorter: true,

    },
    {
      title: "Upside Capture Ratio",
      dataIndex: `scheme_riskratios.CaptureUpside${activeTabRisk}Yr`,
      // render: (a: any, b: any) => UpsideFormate(a, b),
      render: (a: any, b: any) => (
        <div style={{ textAlign: 'right', paddingRight: 8 }}>
          {UpsideFormate(a, b)}
        </div>
      ),
      sorter: true,
      align: 'right',
      className: 'text-nowrap',
    },
    {
      title: "Downside Capture Ratio",
      dataIndex: `scheme_riskratios.CaptureDownside${activeTabRisk}Yr`,
      // render: (a: any, b: any) => DownsideFormate(a, b),
      render: (a: any, b: any) => (
        <div style={{ textAlign: 'right', paddingRight: 8 }}>
          {DownsideFormate(a, b)}
        </div>
      ),
      sorter: true,
      align: 'right',
      className: 'text-nowrap',
    },
    {
      title: "Turnover Ratio",
      dataIndex: `scheme_riskratios.AnnualReportTurnoverRatio`,//AnnualReportTurnoverRatio
      // render: (a: any, b: any) => TurnoverFormate(a, b),
      render: (a: any, b: any) => (
        <div style={{ textAlign: 'right', paddingRight: 8 }}>
          {TurnoverFormate(a, b)}
        </div>
      ),
      sorter: true,
      align: 'right',
      className: 'text-nowrap',
    },
    {
      title: "Sharpe Ratio",
      dataIndex: `scheme_riskratios.SharpeRatio${activeTabRisk}Yr`,
      // render: (a: any, b: any) => SharpeFormate(a, b),
      render: (a: any, b: any) => (
        <div style={{ textAlign: 'right', paddingRight: 8 }}>
          {SharpeFormate(a, b)}
        </div>
      ),
      sorter: true,
      align: 'right',
      className: 'text-nowrap',
    },
    {
      title: "Information Ratio",
      dataIndex: `scheme_riskratios.Information${activeTabRisk}Yr`,
      // render: (a: any, b: any) => InformationFormate(a, b),
      render: (a: any, b: any) => (
        <div style={{ textAlign: 'right', paddingRight: 8 }}>
          {InformationFormate(a, b)}
        </div>
      ),
      sorter: true,
      align: 'right',
      className: 'text-nowrap',
    },
  ];

  const columnsPreviousTab: any = [
    {
      title: 'Scheme',
      dataIndex: 'scheme_master',
      filterMode: 'tree',
      filterSearch: true,
      width: '30%',
      render: (a: any, b: any) => SchemeFormatePrevious(a, b),
      sorter: (a: any, b: any) => SchemekPreviousSorter(a, b)
    },
    {
      title: 'Benchmark Index',
      dataIndex: 'scheme_benchmark', // Static value
      render: (a: any, b: any) => BenchmarkFormatePrevious(a, b),
      sorter: (a: any, b: any) => BenchmarkPreviousSorter(a, b),
    },
    {
      title: 'Tenure(Yrs)',
      dataIndex: 'tenure', // Static value
      // render: (a: any, b: any) => TenureFormatePrevious(a, b),
      render: (a: any, b: any) => (
        <div style={{ textAlign: 'right', paddingRight: 8 }}>
          {TenureFormatePrevious(a, b)}
        </div>
      ),
      sorter: (a: any, b: any) => TenurePreviousSorter(a, b),
      align: 'right',

    },
    {
      title: 'Scheme Returns',
      dataIndex: 'schemeTenureAbs', // Static value
      // render: (a: any, b: any) => SchemeReturnsFormatePrevious(a, b),
      render: (a: any, b: any) => (
        <div style={{ textAlign: 'right', paddingRight: 8 }}>
          {SchemeReturnsFormatePrevious(a, b)}
        </div>
      ),
      sorter: (a: any, b: any) => SchemeReturnsPreviousSorter(a, b),
      align: 'right',
    },
    {
      title: 'Category Avg',
      dataIndex: 'subCatTenureReturnsAbs', // Static value
      // render: (a: any, b: any) => SchemeCategoryReturnsFormatePrevious(a, b),
      render: (a: any, b: any) => (
        <div style={{ textAlign: 'right', paddingRight: 8 }}>
          {SchemeCategoryReturnsFormatePrevious(a, b)}
        </div>
      ),
      sorter: (a: any, b: any) => SchemeCategoryReturnsPreviousSorter(a, b),
      align: 'right',
    },
  ];

  const SchemeCategoryReturnsFormatePrevious = (value: any, record: any) => {
    return value ? (value + '%') : '-';
  }

  const SchemeCategoryReturnsPreviousSorter = (value: any, record: any) => {
    return value?.subCatTenureReturnsAbs - record?.subCatTenureReturnsAbs
  }

  const SchemeReturnsFormatePrevious = (value: any, record: any) => {
    return value ? (value + '%') : '-'
  }

  const SchemeReturnsPreviousSorter = (value: any, record: any) => {
    return value?.schemeTenureAbs - record?.schemeTenureAbs
  }

  const BenchmarkFormatePrevious = (value: any, record: any) => {
    if (value.name === 'Multiple') {
      let infoArray = [];

      for (const element of value.scheme_benchmark) {
        infoArray.push(`${element?.scheme_benchmarks_master?.benchmark_name} (${element?.index_weighting})`);
      }

      return (
        <div>
          {value.name}
          <span>
            <Tooltip
              title={
                <div style={{ color: "white" }}>
                  {infoArray.map((line, index) => (
                    <div key={index}>{line}</div> // Ensures line breaks
                  ))}
                </div>
              }
              color="#040407"
              style={{ borderRadius: "20px" }}
            >
              <IoInformationCircleOutline size={14} color="#ffffff" className="mx-2" />
            </Tooltip>
          </span>
        </div>
      );
    }
    return value.name || '-';
  };
  const BenchmarkPreviousSorter = (value: any, record: any) => {
    // console.log(value, "BenchmarkPreviousSorter");
    // console.log(record, "BenchmarkPreviousSorter11");
    return value?.scheme_benchmark?.name.localeCompare(record?.scheme_benchmark?.name)
  }

  const SchemeFormatePrevious = (value: any, record: any) => {
    return value?.name || '-'
  }
  const SchemekPreviousSorter = (value: any, record: any) => {
    return value?.scheme_master?.name.localeCompare(record?.scheme_master?.name)
  }
  const TenurePreviousSorter = (value: any, record: any) => {
    return value?.tenure - record?.tenure
  }
  const TenureFormatePrevious = (value: any, record: any) => {
    return value ? ((value / 365).toFixed(2)) : '-';
  }

  const SchemeFormate = (value: any, record: any) => {
    return value || '-'
  }

  const FundManagerFormate = (value: any, record: any) => {
    return value || '-'
  }

  const ManagerJoiningDateFormate = (value: any, record: any) => {
    if (value) {
      var currentDate = new Date(value)
      var day = currentDate.getDate().toString().padStart(2, "0");
      var month = (currentDate.getMonth() + 1).toString().padStart(2, "0");
      var year = currentDate.getFullYear();
      return day + "-" + month + "-" + year;
      // console.log(value, "ManagerJoiningDateFormate");
      // return value;
    }
    return '-';
  }

  //   const FundManagerSorter = (value: any, record: any) => {
  //     console.log(value['scheme_fundmanagers.lead_manager']);
  //     console.log(record['scheme_fundmanagers.lead_manager']);
  //     return value['scheme_fundmanagers.lead_manager'].localeCompare(record['scheme_fundmanagers.lead_manager'])

  //     // return value.localeCompare(record)

  // }
  const ReturnFormate = (value: any, record: any) => {
    return value == null ? '-' : value.toFixed(2)
  }
  const CategoryFormate = (value: any, record: any) => {
    return value == null ? '-' : value.toFixed(2)
  }
  const AlphaFormate = (value: any, record: any) => {
    return value == null ? '-' : value.toFixed(2)
  }
  const DownsideFormate = (value: any, record: any) => {
    return value == null ? '-' : value.toFixed(2)
  }
  const UpsideFormate = (value: any, record: any) => {
    return value == null ? '-' : value.toFixed(2)
  }
  const InformationFormate = (value: any, record: any) => {
    return value == null ? '-' : value.toFixed(2)
  }
  const SharpeFormate = (value: any, record: any) => {
    return value == null ? '-' : value.toFixed(2)
  }
  const TurnoverFormate = (value: any, record: any) => {
    return value == null ? '-' : value.toFixed(2)
  }
  const AUMFormate = (value: any, record: any) => {
    if (value) {
      const crore = 10000000; // 1 crore is 10 million
      const crores = value / crore;
      return crores?.toFixed(2) + " Cr.";
    }
    return '-'
    // return value.name || '-'
  }


  const onChange: TableProps<any>['onChange'] = (pagination, filters, sorter, extra) => {
    let pagination1 = {
      // pagination: pagination,
      sortOrder: Array.isArray(sorter) ? undefined : sorter.order,
      sortField: Array.isArray(sorter) ? undefined : sorter.field,
      filters: { 'fundManagersISINArr': fundManagersISINArr }
    }
    setTableParams({
      // pagination,
      sortOrder: Array.isArray(sorter) ? undefined : sorter.order,
      sortField: Array.isArray(sorter) ? undefined : sorter.field,
      filters: { 'fundManagersISINArr': fundManagersISINArr }
    });

    getSchemesManagedByFundManager(pagination1, null);
  };

  const onChangeTab = (value: any) => {
    setSelectTab(value)
    getSchemesManagedByFundManager({ filters: { 'fundManagersISINArr': fundManagersISINArr } }, value);
  }

  const onChangeTabMain = (value: any) => {
    setSelectTabMain(value)
  }

  const getSchemesManagedByFundManager = async (pagination1: any, tab: any = null) => {
    try {
      // setTableParams({
      //   ...tableParams,
      //   filters: { 'fundManagersISINArr': fundManagersISINArr }
      // });
      setSchemesByFundManager([])
      // setLoader(true);
      pagination1.selectTab = tab == null ? selectTab : tab
      pagination1.fundManagerNameVal = fundManagerNameVal
      pagination1.fundManagerId = fundManagerId
      const data = await getSchemesManagedByFundManagerAPI(pagination1);
      if (data?.data) {
        console.log(data?.data?.data?.rows, "Fund Managers Data ...");

        setSchemesByFundManager(data?.data?.data?.rows)
        // setLoader(false);
      }
    } catch (error) {
      // setLoader(false);
    }
  };
  const tableData = useMemo(() => {
    return schemesByFundManager
  }, [schemesByFundManager])

  const Scatterplot = useMemo(() => {
    const Scatterplot1 = {
      grid: {
        top: "20",
        bottom: "20",
      },
      tooltip: {
        // trigger: 'axis',
        showDelay: 0,
        formatter: function (params: any) {

          if (params.value.length > 1) {
            return (
              params.value[2] +

              ' <br/>' +
              'Return ' +
              params.value[1] +
              '% ' +
              ' <br/>' +
              'Risk ' + params.value[0] +
              '% '
            );
          } else {
            return (
              params.seriesName +
              ' :<br/>' +
              params.name +
              ' : ' +
              params.value +
              ' '
            );
          }
        },
      },
      xAxis: {
        name: "Risk (Standard Deviation)",
        nameLocation: "center",
        nameGap: 25,
        splitNumber: 2,
        show: true,
        min: (Math.round(Number(scatterPlotCatAvgData?.[0]?.[0])) - 10 || 0), // Set range as per your data
        max: (Math.round(Number(scatterPlotCatAvgData?.[0]?.[0])) + 10 || 0),
        origin: scatterPlotCatAvgData,
        splitLine: {
          show: false,
          lineStyle: {
            color: "rgba(0, 0, 0, 0.1)", // Light grid lines
          },
        },
        axisLine: {
          onZero: false, // Ensures the X-axis intersects the Y-axis at 0
        },
      },

      // xAxis: {
      //   show: true,
      //   splitLine: {
      //     show: true,
      //     lineStyle: {
      //       color: "rgba(255, 255, 255, 0.05)"
      //     }
      //   },
      // },
      // yAxis: {
      //   show: true,
      //   splitLine: {
      //     show: true,
      //     lineStyle: {
      //       color: "rgba(255, 255, 255, 0.05)"
      //     }
      //   },
      // },
      // color: ["#fe6bb9", "#a584f3", "#45D0EE", "#8571F4", "#23DBBD"],
      yAxis: {
        name: "Return (%)",
        nameLocation: "center",
        nameRotate: 90,
        nameGap: 40,
        show: true,
        min: (Math.round(Number(scatterPlotCatAvgData?.[0]?.[1])) - 10 || 0), // Set range as per your data
        max: (Math.round(Number(scatterPlotCatAvgData?.[0]?.[1])) + 10 || 0),
        splitNumber: 2,
        splitLine: {
          show: false,
          lineStyle: {
            color: "rgba(0, 0, 0, 0.1)", // Light grid lines
          },
        },
        axisLine: {
          onZero: false, // Ensures the Y-axis intersects the X-axis at 0
        },
      },
      // color: ["#fe6bb9", "#a584f3", "#45D0EE", "#8571F4", "#23DBBD"],
      // color: ["#0a5195", "#067593", "#09a9c8", "#37beb0", "#0c6170", "#08aad2", "#8c8c94"],
      color: GRAPH_COLORS,
      series:
        [
          ...(scatterPlotArrData || []),
          {
            type: 'scatter',
            name: 'Center Point',
            data: scatterPlotCatAvgData, // Center point at (0, 0)
            symbol: 'circle', // Shape of the symbol
            symbolSize: 1, // Size of the square
            itemStyle: {
              color: '#43B2CA', // Fill color of the square
            },
            z: 999, // Ensures it is above other data points,
            labelLine: {
              show: true
            },
            markLine: {
              label: {
                show: false
              },
              data: [{
                type: "average",
              },
              {
                name: 'Category Average with value at ' + scatterPlotCatAvgData?.[0]?.[1],
                //yAxis: 1.304
                yAxis: scatterPlotCatAvgData?.[0]?.[1] || 0
              },
              {
                name: 'Category Average with value at ' + scatterPlotCatAvgData?.[0]?.[0],
                //xAxis: 9
                xAxis: scatterPlotCatAvgData?.[0]?.[0] || 0
              }],
              symbol: "none",
              lineStyle: {
                //color: "rgba(255, 255, 255, 1)",
                color: "rgb(110, 112, 121)",
                width: 1,
                type: "solid"
              },
              animation: true
            },
          },

        ],
      // series: scatterPlotArrData || [],
    };
    return Scatterplot1
  }, [scatterPlotArrData]);
  useEffect(() => {
    getFundManagerData();
  }, []);

  const chartRef1: any = useRef(null);
  let option = {

    // title: {
    //   text: 'Scheme v/s Benchmark'
    // },

    tooltip: {
      trigger: "axis",
      formatter: function (params: any) {

        let date = new Date(params?.[0]?.axisValueLabel);
        var formattedDate = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        var output = 'Date: ' + formattedDate + '<br/>';
        output += '<table width="100%">';
        let loop = seriesData.length;
        // if(graphData?.data?.schemeArray.length > 0 && graphData?.data?.benchmarkArray.length > 0){
        //   loop = 2
        // }else{
        //   loop = 1
        // }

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
        maxInterval: `year`,
        axisLabel: {
          formatter: `{MMM}-{yyyy}`,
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
    // color: ["#0a5195", "#067593", "#09a9c8", "#37beb0", "#0c6170", "#08aad2", "#8c8c94"],
    color: GRAPH_COLORS,
    series: [],
    media: [
    {
        query: {
          maxWidth: 576
        },
        option: {
          legend: {
            top: '0%',
            type: 'scroll',
            pageIconColor: "#08aad2",
            pageIconInactiveColor: "rgba(255, 255, 255, 1)",
            pageIconSize: 10,
            pageButtonItemGap: 5,
            pageButtonGap: 10,
            pageButtonPosition: 'end',
            pageTextStyle: {
              color: "rgba(255, 255, 255, 1)"
            }
          },
          grid: {
            top: "15%",
              bottom: "35%",
            //   containLabel: true,
          },
          yAxis: {
            axisLabel: {
              width: "100",
            },
          },
          xAxis: {
            axisLabel: { rotate: 45 }
          },
          dataZoom: {
            bottom: "0%"
          },
        }
      },
    {
      option: {
        legend: {
          top: '0%'
        }
      }
    }
  ]
  };

  const getMinMax = (data: any) => {
    if (!data || data.length === 0) {
      return { min: 0, max: 0 }
    }

    const minEntry = data?.reduce((min: any, curr: any) => (curr[1] < min[1] ? curr : min), data[0]);
    const maxEntry = data?.reduce((max: any, curr: any) => (curr[1] > max[1] ? curr : max), data[0]);

    console.log(minEntry, maxEntry, 'Min Max Data ...');

    return {
      min: minEntry[1],
      max: maxEntry[1],
    };
  };

  let getSeriesData = useMemo(() => {
    let minmax: any = []

    seriesData.forEach((element: { [key: string]: any }) => {
      minmax.push(getMinMax(element.data))
    });

    const allMins = minmax.map((d: any) => d.min);
    const allMaxs = minmax.map((d: any) => d.max);

    const globalMin = Math.floor(Math.min(...allMins) / 10) * 10; // Rounded down
    const globalMax = Math.ceil(Math.max(...allMaxs) / 10) * 10;  // Rounded up

    console.log(globalMin, globalMax, "Global Min Max ...");

    let yAxis1 = [
      {
        type: "value",
        boundaryGap: [0, '100%'],
        min: globalMin?.toFixed(0),
        max: globalMax?.toFixed(0),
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
    ];
    option.yAxis = yAxis1
    option.series = seriesData
  }, [seriesData]);

  const getSchemesManaged = (val: any, index: number) => {

    // let color = ["#fe6bb9", "#a584f3", "#45D0EE", "#8571F4", "#23DBBD"]
    // let color = ["#0a5195", "#067593", "#09a9c8", "#37beb0", "#0c6170", "#08aad2", "#8c8c94"]
    let color = GRAPH_COLORS

    const SchemesManaged = {
      grid: {
        top: "20",
        bottom: "20",
      },
      tooltip: {
        // trigger: 'axis',
        showDelay: 0,
        formatter: function (params: any) {

          if (params.value.length > 1) {
            return (
              params.value[2] +
              ' <br/>' +
              'Risk ' + params.value[0] +
              '% ' +
              ' <br/>' +
              'Return ' +
              params.value[1] +
              '% '
            );
          } else {
            return (
              params.seriesName +
              ' :<br/>' +
              params.name +
              ' : ' +
              params.value +
              'kg '
            );
          }
        },
        //   axisPointer: {
        //     show: false,
        //     type: 'cross',
        //     lineStyle: {
        //       type: 'dashed',
        //       width: 1
        //     }
        //   }
      },
      xAxis: {
        // name: 'High Return/High Risk',
        // nameLocation: "start",
        show: false,
        splitLine: {
          show: false,
          lineStyle: {
            color: "rgba(255, 255, 255, 0.05)"
          }
        },
      },
      yAxis: {
        // name: 'Low Return/Low Risk',
        // nameLocation: "start",
        show: false,
        splitLine: {
          show: false,
          lineStyle: {
            color: "rgba(255, 255, 255, 0.05)"
          }
        },
      },
      color: ["rgba(255,255,255,0.5)", color[index]],
      series: val
    };
    return SchemesManaged
  }


  const getGraphData = async (filterData: any, data: any) => {
    try {
      let SchemeNames: any[] = []
      let SchemeArr: any = []
      let index = 0
      setIsShowChart(false)

      const callapi = async (index: number, scheme: any) => {
        const rec = scheme[index]
        if (rec) {
          SchemeNames.push(rec?.schemeName)
          filterData.scheme_isin = rec.scheme_isin
          const data = await getSchemeCapitalInflow(filterData);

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
              // color: colors[index]
            }
            SchemeArr.push(dd)
            index++
            callapi(index, scheme);
          }

        } else {
          setLegendData(SchemeNames)
          console.log(SchemeArr, 'SchemeArr');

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
    await getGraphData(filterEquity, fundManagersIdArr)
  }, [filterEquity])

  const getFundManagerData = async () => {
    try {
      setLoader(true);
      const data = await getFundManagerslist();
      if (data.data) {


        setFundManagerData(data?.data?.data);
        // LOCAL ONLY: preselect so the page works on the first click
        if (BYPASS_VALIDATION && data?.data?.data?.[0]) onChangeFundManager(JSON.stringify(data.data.data[0]));
        setLoader(false);
      }
    } catch (error) {
      setLoader(false);
    }
  };

  //const [fundManagerName, setFundManagerName] = useState<string | undefined>();
  const [fundManagerImage, setFundManagerImage] = useState<string | undefined>();





  // List of fund managers with image paths
  const fundManagersData = fundManagerData.map((item: any) => ({
    value: item.manager_name,
    label: item.manager_name,
    // imagePath: `${WEB_URL}/FundManager/${item.manager_name.replace(/\s+/g, '')}.jpg` 
  }));

  const onChangeFundManager = (value: any) => {
    setIsSearchEnabled(false);
    console.log(value, 'value');
    if (value) {
      let data = JSON.parse(value)
      setFundManagerName(data?.manager_name);
      setFundManagerId(data?.manager_id);
    }
  };

  const getLogopath = (logo: any) => {
    return `${SERVER_FILE_PATH}/FundManager/${logo}`;
  };

  const goSubmit = async () => {
    try {
      setLoader(true);
      setActiveTabEquity("oneYear")
      setFilterEquity({ 'fromDate': fromDate1, 'toDate': toDate1, 'Tab': "oneYearRisk" })
      setActiveTabRisk('1')
      setIsSearchEnabled(false);
      console.log(fundManagerId, 'fundManagerId');

      if (fundManagerName) {
        const data = await getFundManagerDatalist({ 'fundManager': fundManagerName, 'managerId': fundManagerId });
        if (data?.data) {
          setFundManagerNameVal(fundManagerName)
          if (data?.data?.data?.fundManagersVal?.manager_pic == '') {
            setFundManagerImage('')

          } else {
            setFundManagerImage(getLogopath(data?.data?.data?.fundManagersVal?.manager_pic))
          }

          setCurrentYears('-')
          if (data?.data?.data?.fundManagersVal?.manager_startdate != '') {
            const startDate = new Date(data?.data?.data?.fundManagersVal?.manager_startdate);
            const endDate = new Date();

            let years = endDate.getFullYear() - startDate.getFullYear();
            let months = endDate.getMonth() - startDate.getMonth();
            let days = endDate.getDate() - startDate.getDate();

            // Adjust for negative days
            if (days < 0) {
              months--;
              days += new Date(endDate.getFullYear(), endDate.getMonth(), 0).getDate();
            }

            // Adjust for negative months
            if (months < 0) {
              years--;
              months += 12;
            }
            setCurrentYears(`${years} Years, ${months} Months`)
            // console.log(`Difference: ${years} years, ${months} months, and ${days} days`);;

          }
          console.log(data?.data?.data, "Data ...");
          setSchemesByFundManagerHistory(data?.data?.data?.fundManagersHistory)

          setAllData(data?.data?.data);
          let scatterPlotArr: any = []
          for await (const element of data?.data?.data.scatterPlot) {
            if (element.categoryid == 0) {
              scatterPlotArr.push(
                {
                  type: 'scatter',
                  name: 'Center Point',
                  data: element.data, // Center point at (0, 0)
                  symbol: 'rect', // Shape of the symbol
                  symbolSize: 12, // Size of the square
                  itemStyle: {
                    color: '#43B2CA', // Fill color of the square
                  },
                  z: 999, // Ensures it is above other data points
                }
              )
            } else {
              scatterPlotArr.push(
                {
                  name: element.categoryid,
                  symbolSize: 12,
                  data: element.data,
                  type: 'scatter'
                }
              )
            }
          }

          let UniverseChatArr: any = []
          for await (const element of data?.data?.data.finalArr) {
            let obj: any = {
              name: element.categoryName,
              manageCount: element.data[1].data.length,
              scatterPlotArr: []
            }
            for await (const val of element.data) {
              if (val.category_id != 0) {
                obj.scatterPlotArr.push(
                  {
                    name: val.category_id,
                    symbolSize: 20,
                    data: val.data,
                    type: 'scatter'
                  }
                )
              } else {
                obj.scatterPlotArr.push({
                  type: 'scatter',
                  name: 'Center Point',
                  data: [[0, 0, 5.0]], // Center point at (0, 0)
                  symbol: 'rect', // Shape of the symbol
                  symbolSize: 20, // Size of the square
                  itemStyle: {
                    color: '#43B2CA', // Fill color of the square
                  },
                  z: 999, // Ensures it is above other data points
                })
              }
            }
            UniverseChatArr.push(obj)
          }

          setUniverseChat(UniverseChatArr)

          setFundManagersISINArr(data?.data?.data.fundManagersISINArr)
          setFundManagersIdArr(data?.data?.data.fundManagersIdEstimatedArr)

          getGraphData({ 'fromDate': fromDate1, 'toDate': toDate1, 'Tab': "oneYearRisk" }, data?.data?.data.fundManagersIdEstimatedArr)//this is on click of "GO"

          setScatterPlotArrData(scatterPlotArr)

          let filteredResults = data?.data?.data.scatterPlot?.filter((item: any) => item?.categoryid === 0);

          setScatterPlotCatAvgData(filteredResults[0]?.data);
          setCategoryData(data?.data?.data?.resultsCategory)
          if (data?.data?.data?.resultsCategory.length > 0) {
            setSelectTab(data?.data?.data?.resultsCategory[0]?.categoryName)
            setSelectTabMain('debt')
            getSchemesManagedByFundManager({ filters: { 'fundManagersISINArr': data?.data?.data.fundManagersISINArr } }, data?.data?.data?.resultsCategory[0]?.categoryName);
          }

          setLoader(false);
        }
      } else {
        setLoader(false);
      }
    } catch (error) {
      setLoader(false);
    }
  }

  return (
    <>
      <Layout>
        <PageSubHeaderModule title="Fund Manager" backBut={"true"}
          info="Learn about the fund managers' experience, track record, and other funds they manage."
        // video={"https://www.youtube.com/embed/9HaU8NjH7bI?si=0pSjt3jOhZ3dq60Z"}
        >
        </PageSubHeaderModule>
        <Box className="container-fluid">
          <Box className="row mt-0">
            <Box className={`col-12 mb-2`}>
              <Tabs.Root value={selectTabMain}>
                <Box className={`${style.toolCard}`}>
                  <label className={`${style.label} d-block d-sm-none text-start ps-2`}>Fund Manager</label>

                  <Box className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 ">
                    <Box
                      className={`py-2 d-flex align-items-center justify-content-start flex-wrap`}
                    >
                      <Box className={`${style.holdingWidth} text-left d-flex align-items-center ps-md-2`}>
                        <label className={`${style.label} d-none d-sm-block`}>Fund Manager</label>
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
                            value={fundManagerName}
                            placeholder="Select Fund Manager"
                            optionFilterProp="label"
                            style={{ width: 250, height: 32 }}
                            options={fundManagerData.map((item: any) => ({
                              // value: item.manager_name,
                              value: JSON.stringify(item),
                              label: item.manager_name,
                            }))}
                            onChange={(val) => onChangeFundManager(val)}
                            onClick={(eve) => { setIsSearchEnabled(true) }}
                            suffixIcon={arrowDownIcon}
                          />
                        </ConfigProvider>
                      </Box>
                      <Box className="text-center">
                        <button className={`${style.actionButton} ms-3`}
                          onClick={() => {
                            goSubmit();
                          }}
                        >
                          Go
                        </button>
                      </Box>
                    </Box>
                    <Box className={`d-flex align-items-center justify-content-start flex-wrap`}>
                      <Box>
                        <Box className="d-md-flex justify-content-md-between align-items-center">
                          <Box className="d-flex justify-content-between align-items-center">
                            {/* Tab Buttons on the Right */}
                            <Box className={`${style.TabListBg}`}>
                              <Tabs.List className={styles.TabList} aria-label="Performance Data">
                                <div onClick={() => onChangeTabMain('debt')}>
                                  <TabTrigger value="debt" label="Current" />
                                </div>
                                <div onClick={() => onChangeTabMain('equity')}>
                                  <TabTrigger value="equity" label="Previous" />
                                </div>
                                {/* <TabTrigger value="equity" label="Previous" /> */}
                              </Tabs.List>
                            </Box>
                          </Box>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                </Box>
                {loader ? (
                  <Loader />
                ) : (
                  <Box className={`row`}>
                    {/* Tab Content Below */}
                    <Tabs.Content value="debt">
                      <Box className={`row pb-0`}>
                        <Box className={`col col-12 col-md-12 col-lg-12 col-xl-3 col-xxl-3`}>
                          <Box className={`p-3 ${style.mainCard} d-flex justify-content-center`}>
                            <Box className={`${style.profileSection}`}>
                              <img
                                src={fundManagerImage || `${WEB_URL}/FundManager/default.jpeg`}
                                alt="FundManagerNames"
                                onError={(e) => {
                                  e.currentTarget.src = `${WEB_URL}/FundManager/default.jpeg`;
                                }}
                              />
                              <Box className={`pt-2 ${style.schemeTitle}`}>
                                {fundManagerNameVal || '-'}
                              </Box>
                              <Box className={`${style.schemeAge}`}><span className={`${style.schemeAgeTitle}`}>Age&nbsp;:</span>&nbsp;{allData?.fundManagersVal?.manager_age}</Box>
                            </Box>
                          </Box>
                        </Box>
                        <Box className={`col col-12 col-md-12 col-lg-12 col-xl-9 col-xxl-9 d-flex flex-column justify-content-between`}>
                          <div className={`${style.descriptionSection}`}>
                            <p>
                              {allData?.fundManagersVal?.manager_biography}
                            </p>
                          </div>
                          <Box className={`row row-cols-1 row-cols-sm-2 row-cols-md-2 row-cols-lg-2 row-cols-xl-3 row-cols-xxl-3`}>
                            <Box className={`col mb-4`}>
                              <Box className={`${style.mycard} ${style.mycard1}`}>
                                <Box className={`${style.icon}`}>
                                  {/* <MdList /> */}
                                  <Image
                                    src={`${WEB_URL}/icons/industryexperience.png`}
                                    width={500}
                                    height={500}
                                    alt="industryexperience"
                                    className={`${style.handshackIcon}`}
                                  />
                                </Box>
                                <Box className={`${style.cardContent}`}>
                                  <Box className={`${style.value}`}>{(allData?.fundManagersVal?.manager_exp ? allData?.fundManagersVal?.manager_exp + ' Yr.' : '')}</Box>
                                  <Box className={`${style.label}`}>Industry Experience</Box>
                                </Box>
                              </Box>
                            </Box>
                            <Box className={`col mb-4`}>
                              <Box className={`${style.mycard} ${style.mycard2}`}>
                                <Box className={`${style.icon}`}>
                                  {/* <MdList /> */}
                                  <Image
                                    src={`${WEB_URL}/icons/schemesmanaged.png`}
                                    width={500}
                                    height={500}
                                    alt="schemesmanaged"
                                    className={`${style.handshackIcon}`}
                                  />
                                </Box>
                                <Box className={`${style.cardContent}`}>
                                  <Box className={`${style.value}`}>{allData?.schemes_managed}</Box>
                                  <Box className={`${style.label}`}>Schemes Managed</Box>
                                </Box>
                              </Box>
                            </Box>
                            <Box className={`col mb-4`}>
                              <Box className={`${style.mycard} ${style.mycard3}`}>
                                <Box className={`${style.icon}`}>
                                  {/* <MdCurrencyRupee /> */}
                                  <Image
                                    src={`${WEB_URL}/icons/totalamountinvested.png`}
                                    width={500}
                                    height={500}
                                    alt="totalamountinvested"
                                    className={`${style.handshackIcon}`}
                                  />
                                </Box>
                                <Box className={`${style.cardContent}`}>
                                  <Box className={`${style.value}`}>{allData?.totalAUM}</Box>
                                  <Box className={`${style.label}`}>Total AUM (Cr.)</Box>
                                </Box>
                              </Box>
                            </Box>
                          </Box>
                        </Box>
                      </Box>

                      <Box className={`row mb-3 align-items-stretch`}>
                        {/* Column 1 */}
                        <Box className={`col col-12 col-md-12 col-lg-12 col-xl-3 col-xxl-3`}>
                          <Box className={`${style.mainCard} ${style.uniformCard}`}>
                            {/* Current Years in Strategy */}
                            <Box className={`d-flex flex-column justify-content-between h-100`}>
                              <Box className={`pb-0 ${style.cardTitle}`}>Current Organization
                                <Box className={`${style.chartText} text-white`}>{allData?.fundManagersVal?.amc_name}</Box>
                              </Box>

                              <Box className={`pb-0 ${style.cardTitle}`}>Tenure
                                <Box className={`${style.chartText} text-white`}>{currentYears}</Box>
                              </Box>

                              <Box className={`pb-0 ${style.cardTitle}`}>Tenure Performance
                                <Tooltip title="Average performance of fund manager across all funds." color="#000000">&nbsp;<IoInformationCircleOutline /></Tooltip>
                                <Box className={`${style.chartText} text-white`}>{allData?.fundManagersVal?.tenurePerformance == 'NaN' ? '-' : allData?.fundManagersVal?.tenurePerformance}%</Box>
                              </Box>

                              <Box className={`pb-0 ${style.cardTitle}`}>Category Performance
                                <Tooltip title="Category's average performance during fund manager's tenure." color="#000000">&nbsp;<IoInformationCircleOutline /></Tooltip>
                                <Box className={`${style.chartText} text-white`}>{allData?.CategoryPerformancedmanagers == 'NaN' ? '-' : allData?.CategoryPerformancedmanagers}%</Box>
                              </Box>

                            </Box>

                          </Box>
                        </Box>




                        <Box className={`col col-12 col-md-12 col-lg-12 col-xl-3 col-xxl-3 mt-3 mt-md-0`}>
                          <Box className={`${style.mainCard} ${style.uniformCard} text-center justify-content-center`}>
                            <Box className={`text-center ${style.cardTitle}`}>InXits Score</Box>
                            <Box
                              className={`text-center justify-content-center d-flex flex-column`}
                              style={{
                                //height: "100%", // Ensure it takes up the full height of the container
                                //display: "flex",
                                justifyContent: "center", // Horizontally center
                                alignItems: "center", // Vertically center
                              }}
                            >
                              <GradientSVG></GradientSVG>
                              <div
                                style={{
                                  width: '14rem',
                                  height: '14rem',
                                  borderRadius: "100%",
                                  //display: "flex", // Make the div a flex container
                                  justifyContent: "center", // Horizontally center children
                                  alignItems: "center", // Vertically center children
                                }}
                              >

                                {allData?.fundManagersVal?.inxits_score == null || allData?.fundManagersVal?.inxits_score == 0 ?
                                  <Box style={{
                                    textAlign: 'center',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    height: '100%',
                                    minHeight: '150px'
                                  }}>
                                    <span
                                      style={{
                                        color: '#FFFFFF', // Change this to your desired font color
                                        fontSize: '1.8rem', // Adjust font size if needed
                                        fontWeight: 'bold' // Optional for styling
                                      }}
                                    >
                                      -
                                    </span>

                                  </Box> :
                                  <CircularProgressbarWithChildren
                                    value={allData?.fundManagersVal?.inxits_score}
                                    minValue={0}
                                    maxValue={100}
                                    strokeWidth={6}
                                    background
                                    backgroundPadding={4}
                                    counterClockwise
                                    styles={{
                                      path: {
                                        stroke: `url(#${idCSS})`,
                                        height: "100%",
                                        strokeLinecap: 'round',
                                        transform: 'rotate(0.2turn)',
                                        transformOrigin: 'center center'
                                      },
                                      trail: {
                                        stroke: "#fff3",//#5e5d5d
                                        strokeLinecap: 'round',
                                        strokeWidth: "0",
                                        transform: 'rotate(0.9turn)',
                                        transformOrigin: 'center center'
                                      },
                                      background: {
                                        fill: "transparent"
                                      },
                                      root: {
                                        width: "14rem"
                                      }
                                    }}
                                  >
                                    <Box>
                                      <Box>
                                        <Box>
                                          <span
                                            style={{
                                              color: '#FFFFFF', // Change this to your desired font color
                                              fontSize: '1.8rem', // Adjust font size if needed
                                              fontWeight: 'bold' // Optional for styling
                                            }}
                                          >
                                            {allData?.fundManagersVal?.inxits_score || ""}
                                          </span>
                                          {/* <div className={`${style.achievedLabel}`}>
                                  ('000 Cr.)
                                </div> */}
                                        </Box>
                                        {/* <Box className={`${style.achievedLabel}`}>AUM</Box> */}
                                      </Box>
                                    </Box>
                                  </CircularProgressbarWithChildren>}

                              </div>
                            </Box>
                          </Box>
                        </Box>
                        <Box className={`col col-12 col-md-12 col-lg-12 col-xl-6 col-xxl-6 mt-3 mt-md-0`}>
                          <Box className={`${style.mainCard} ${style.uniformCard} d-flex flex-column`}>

                            <Box className={`d-flex justify-content-between align-items-center`}>
                              <Box className={`${style.cardTitle}`}>Risk/Return Analysis</Box>
                            </Box>
                            <Box className={`${style.chartText} text-end text-white px-4`}>High Return/High Risk</Box>
                            <ReactECharts
                              key={JSON.stringify(Scatterplot)}
                              option={Scatterplot}
                              style={{ height: 150 }}
                              opts={{ renderer: "svg" }}
                            />
                            <Box className="mt-auto">
                              <Box className={`${style.chartText} text-white px-4`}>Low Return/Low Risk</Box>
                              <Box className={`${style.chartText} text-white px-4`}>Note : Schemes with Age &gt;= 3 years will be visible</Box>
                            </Box>
                          </Box>
                        </Box>

                      </Box>
                      {/* Table 1st Start */}

                      <Box className={`row`}>
                        <Box className={`col col-12 col-md-12 col-lg-12 col-xl-12 col-xxl-12`}>
                          <Box className={`${style.mainCard}`}>
                            <Box className={`d-flex justify-content-between align-items-center`}>
                              <Box className={`pt-3 pb-3 pb-sm-0 ${style.cardTitle}`}>Schemes Managed</Box>
                            </Box>
                            <Tabs.Root value={selectTab}>
                              <Box className={`px-3 justify-content-right`}>
                                <Box className="d-flex flex-column flex-sm-row align-ites-start align-items-sm-center justify-content-sm-between gap-3">
                                  <Box className={`d-flex gap-2 my-0 my-sm-0`}>
                                    <Box className={`${activeTabRisk == '1' ? `${style.chartTabDark}` : `${style.chartTabLight}`}`}
                                      onClick={() => {
                                        onChangePeriodRisk('1')
                                      }}>
                                      <Box className="mx-auto" >1Y</Box>
                                    </Box>
                                    <Box className={`${activeTabRisk == '3' ? `${style.chartTabDark}` : `${style.chartTabLight}`}`}
                                      onClick={() => {
                                        onChangePeriodRisk('3')
                                      }}>
                                      <Box className="mx-auto" >3Y</Box>
                                    </Box>
                                    <Box className={`${activeTabRisk == '5' ? `${style.chartTabDark}` : `${style.chartTabLight}`}`}
                                      onClick={() => {
                                        onChangePeriodRisk('5')
                                      }}>
                                      <Box className="mx-auto">5Y</Box>
                                    </Box>
                                    <Box className={`${activeTabRisk == '10' ? `${style.chartTabDark}` : `${style.chartTabLight}`}`}
                                      onClick={() => {
                                        onChangePeriodRisk('10')
                                      }}>
                                      <Box className="mx-auto">10Y</Box>
                                    </Box>

                                  </Box>
                                  <Box
                                    className="pb-2 d-flex align-items-center justify-content-end w-sm-100"
                                  >
                                    <Box className={`${style.TabListBg}`}>
                                      <Tabs.List className={style.TabList} aria-label="Performance Data">
                                        {categoryData?.map((item: any, index: number) => {
                                          return (
                                            <>
                                              <div onClick={() => onChangeTab(item?.categoryName)}>
                                                <TabTriggerSecondary value={item?.categoryName} label={item?.categoryName} />
                                              </div>
                                            </>
                                          )
                                        })}
                                        {/* <div onClick={() => onChangeTab('Equity')}>
                                          <TabTriggerSecondary value="Equity" label="Equity" />
                                        </div>
                                        <div onClick={() => onChangeTab('Debt')}>
                                          <TabTriggerSecondary value="Debt" label="Debt" />
                                        </div>
                                        <div onClick={() => onChangeTab('Hybrid')}>
                                          <TabTriggerSecondary value="Hybrid" label="Hybrid" />
                                        </div>
                                        <div onClick={() => onChangeTab('Others')}>
                                          <TabTriggerSecondary value="Others" label="Others" />
                                        </div> */}
                                      </Tabs.List>
                                    </Box>
                                  </Box>
                                </Box>
                                <Tabs.Content value="Equity">

                                  <>
                                    {/* Table 1st Start */}
                                    <Box className="container-fluid px-0">
                                      <Box className={`${style.tableBox}`}>
                                        <ConfigProvider
                                          theme={{
                                            components: {
                                              Input: {
                                                colorTextPlaceholder: "rgba(255,255,255,0.6)",
                                                colorIcon: "rgba(255,255,255,0.6)",
                                              },
                                              Table: {
                                                headerBg: "rgba(50,50,50,0)",
                                                headerColor: "#ffffff",
                                                borderColor: "none",
                                                colorText: "#ffffff",
                                                colorBgContainer: "rgba(20,20,20,0)",
                                                rowExpandedBg: "rgba(20,20,20,1)",
                                                rowHoverBg: "rgba(255,255,255,0.1)",
                                                cellPaddingBlock: 12,
                                                cellPaddingInline: 12
                                              },
                                              // Pagination: {
                                              //   itemBg: 'rgba(50,50,50,0)',
                                              //   colorText: "#ffffff",
                                              //   itemActiveBg: "#464646",
                                              //   colorPrimaryHover: "rgba(255,255,255,0.5)",
                                              //   colorPrimary: "rgba(255,255,255,1)",
                                              //   colorTextDisabled: '#ffffff',
                                              //   colorBorder: "#ffffff",
                                              //   lineType: "solid",
                                              //   lineWidth: 1
                                              // }
                                            },
                                          }}
                                        >

                                          <>
                                            <Table dataSource={tableData} pagination={false} onChange={onChange} columns={columns} scroll={{ x: 'max-content' }} />
                                          </>
                                        </ConfigProvider>

                                      </Box>
                                      {/* Table 1st End */}
                                      <hr style={{ backgroundColor: '#adadad', height: '1px', border: 'none', opacity: 0.5 }} />
                                      {/* Table 2st Start */}
                                      <Box className={`${style.tableBox}`}>
                                        <ConfigProvider
                                          theme={{
                                            components: {
                                              Input: {
                                                colorTextPlaceholder: "rgba(255,255,255,0.6)",
                                                colorIcon: "rgba(255,255,255,0.6)",
                                              },
                                              Table: {
                                                headerBg: "rgba(50,50,50,0)",
                                                headerColor: "#ffffff",
                                                borderColor: "none",
                                                colorText: "#ffffff",
                                                colorBgContainer: "rgba(20,20,20,0)",
                                                rowExpandedBg: "rgba(20,20,20,1)",
                                                rowHoverBg: "rgba(255,255,255,0.1)",
                                                cellPaddingBlock: 12,
                                                cellPaddingInline: 12
                                              },
                                              // Pagination: {
                                              //   itemBg: 'rgba(50,50,50,0)',
                                              //   colorText: "#ffffff",
                                              //   itemActiveBg: "#464646",
                                              //   colorPrimaryHover: "rgba(255,255,255,0.5)",
                                              //   colorPrimary: "rgba(255,255,255,1)",
                                              //   colorTextDisabled: '#ffffff',
                                              //   colorBorder: "#ffffff",
                                              //   lineType: "solid",
                                              //   lineWidth: 1
                                              // }
                                            },
                                          }}
                                        >
                                          <>

                                            <Table dataSource={tableData} pagination={false} onChange={onChange} columns={columns2} scroll={{ x: 'max-content' }} />
                                          </>
                                        </ConfigProvider>
                                      </Box>
                                    </Box>
                                    {/* Table 2st End */}
                                  </>
                                </Tabs.Content>
                                <Tabs.Content value="Debt">
                                  {/* Table 1st Start */}
                                  <>

                                    <Box className="container-fluid px-0">
                                      <Box className={`${style.tableBox}`}>
                                        <ConfigProvider
                                          theme={{
                                            components: {
                                              Input: {
                                                colorTextPlaceholder: "rgba(255,255,255,0.6)",
                                                colorIcon: "rgba(255,255,255,0.6)",
                                              },
                                              Table: {
                                                headerBg: "rgba(50,50,50,0)",
                                                headerColor: "#ffffff",
                                                borderColor: "none",
                                                colorText: "#ffffff",
                                                colorBgContainer: "rgba(20,20,20,0)",
                                                rowExpandedBg: "rgba(20,20,20,1)",
                                                rowHoverBg: "rgba(255,255,255,0.1)",
                                                cellPaddingBlock: 12,
                                                cellPaddingInline: 12
                                              },
                                              // Pagination: {
                                              //   itemBg: 'rgba(50,50,50,0)',
                                              //   colorText: "#ffffff",
                                              //   itemActiveBg: "#464646",
                                              //   colorPrimaryHover: "rgba(255,255,255,0.5)",
                                              //   colorPrimary: "rgba(255,255,255,1)",
                                              //   colorTextDisabled: '#ffffff',
                                              //   colorBorder: "#ffffff",
                                              //   lineType: "solid",
                                              //   lineWidth: 1
                                              // }
                                            },
                                          }}
                                        >
                                          <>
                                            <Table dataSource={tableData} pagination={false} onChange={onChange} columns={columns} scroll={{ x: 'max-content' }} />
                                          </>
                                          {/* <Table dataSource={tableData} pagination={false} onChange={onChange} columns={columns} /> */}
                                        </ConfigProvider>
                                      </Box>
                                      <hr style={{ color: 'white', backgroundColor: 'white', height: '1px', border: 'none', opacity: 1 }} />
                                      <Box className={`${style.tableBox}`}>
                                        <ConfigProvider
                                          theme={{
                                            components: {
                                              Input: {
                                                colorTextPlaceholder: "rgba(255,255,255,0.6)",
                                                colorIcon: "rgba(255,255,255,0.6)",
                                              },
                                              Table: {
                                                headerBg: "rgba(50,50,50,0)",
                                                headerColor: "#ffffff",
                                                borderColor: "none",
                                                colorText: "#ffffff",
                                                colorBgContainer: "rgba(20,20,20,0)",
                                                rowExpandedBg: "rgba(20,20,20,1)",
                                                rowHoverBg: "rgba(255,255,255,0.1)",
                                                cellPaddingBlock: 12,
                                                cellPaddingInline: 12
                                              },
                                              // Pagination: {
                                              //   itemBg: 'rgba(50,50,50,0)',
                                              //   colorText: "#ffffff",
                                              //   itemActiveBg: "#464646",
                                              //   colorPrimaryHover: "rgba(255,255,255,0.5)",
                                              //   colorPrimary: "rgba(255,255,255,1)",
                                              //   colorTextDisabled: '#ffffff',
                                              //   colorBorder: "#ffffff",
                                              //   lineType: "solid",
                                              //   lineWidth: 1
                                              // }
                                            },
                                          }}
                                        >
                                          <>
                                            <Table dataSource={tableData} pagination={false} onChange={onChange} columns={columns2} scroll={{ x: 'max-content' }} />
                                          </>
                                        </ConfigProvider>
                                      </Box>
                                    </Box>
                                  </>
                                  {/* Table 2st End */}
                                </Tabs.Content>
                                <Tabs.Content value="Hybrid">
                                  {/* Table 1st Start */}
                                  <>
                                    <Box className="container-fluid px-0">
                                      <Box className={`${style.tableBox}`}>
                                        <ConfigProvider
                                          theme={{
                                            components: {
                                              Input: {
                                                colorTextPlaceholder: "rgba(255,255,255,0.6)",
                                                colorIcon: "rgba(255,255,255,0.6)",
                                              },
                                              Table: {
                                                headerBg: "rgba(50,50,50,0)",
                                                headerColor: "#ffffff",
                                                borderColor: "none",
                                                colorText: "#ffffff",
                                                colorBgContainer: "rgba(20,20,20,0)",
                                                rowExpandedBg: "rgba(20,20,20,1)",
                                                rowHoverBg: "rgba(255,255,255,0.1)",
                                                cellPaddingBlock: 12,
                                                cellPaddingInline: 12
                                              },
                                              // Pagination: {
                                              //   itemBg: 'rgba(50,50,50,0)',
                                              //   colorText: "#ffffff",
                                              //   itemActiveBg: "#464646",
                                              //   colorPrimaryHover: "rgba(255,255,255,0.5)",
                                              //   colorPrimary: "rgba(255,255,255,1)",
                                              //   colorTextDisabled: '#ffffff',
                                              //   colorBorder: "#ffffff",
                                              //   lineType: "solid",
                                              //   lineWidth: 1
                                              // }
                                            },
                                          }}
                                        >
                                          <>
                                            <Table dataSource={tableData} pagination={false} onChange={onChange} columns={columns} scroll={{ x: 'max-content' }} />
                                          </>
                                        </ConfigProvider>
                                      </Box>
                                      <hr style={{ color: 'white', backgroundColor: 'white', height: '1px', border: 'none', opacity: 1 }} />
                                      <Box className={`${style.tableBox}`}>
                                        <ConfigProvider
                                          theme={{
                                            components: {
                                              Input: {
                                                colorTextPlaceholder: "rgba(255,255,255,0.6)",
                                                colorIcon: "rgba(255,255,255,0.6)",
                                              },
                                              Table: {
                                                headerBg: "rgba(50,50,50,0)",
                                                headerColor: "#ffffff",
                                                borderColor: "none",
                                                colorText: "#ffffff",
                                                colorBgContainer: "rgba(20,20,20,0)",
                                                rowExpandedBg: "rgba(20,20,20,1)",
                                                rowHoverBg: "rgba(255,255,255,0.1)",
                                                cellPaddingBlock: 12,
                                                cellPaddingInline: 12
                                              },
                                              // Pagination: {
                                              //   itemBg: 'rgba(50,50,50,0)',
                                              //   colorText: "#ffffff",
                                              //   itemActiveBg: "#464646",
                                              //   colorPrimaryHover: "rgba(255,255,255,0.5)",
                                              //   colorPrimary: "rgba(255,255,255,1)",
                                              //   colorTextDisabled: '#ffffff',
                                              //   colorBorder: "#ffffff",
                                              //   lineType: "solid",
                                              //   lineWidth: 1
                                              // }
                                            },
                                          }}
                                        >
                                          <>
                                            <Table dataSource={tableData} pagination={false} onChange={onChange} columns={columns2} scroll={{ x: 'max-content' }} />
                                          </>
                                        </ConfigProvider>
                                      </Box>
                                    </Box>
                                  </>
                                  {/* Table 2st End */}
                                </Tabs.Content>
                                <Tabs.Content value="Others">
                                  {/* Table 1st Start */}
                                  <>

                                    <Box className="container-fluid px-0">
                                      <Box className={`${style.tableBox}`}>
                                        <ConfigProvider
                                          theme={{
                                            components: {
                                              Input: {
                                                colorTextPlaceholder: "rgba(255,255,255,0.6)",
                                                colorIcon: "rgba(255,255,255,0.6)",
                                              },
                                              Table: {
                                                headerBg: "rgba(50,50,50,0)",
                                                headerColor: "#ffffff",
                                                borderColor: "none",
                                                colorText: "#ffffff",
                                                colorBgContainer: "rgba(20,20,20,0)",
                                                rowExpandedBg: "rgba(20,20,20,1)",
                                                rowHoverBg: "rgba(255,255,255,0.1)",
                                                cellPaddingBlock: 12,
                                                cellPaddingInline: 12
                                              },
                                              // Pagination: {
                                              //   itemBg: 'rgba(50,50,50,0)',
                                              //   colorText: "#ffffff",
                                              //   itemActiveBg: "#464646",
                                              //   colorPrimaryHover: "rgba(255,255,255,0.5)",
                                              //   colorPrimary: "rgba(255,255,255,1)",
                                              //   colorTextDisabled: '#ffffff',
                                              //   colorBorder: "#ffffff",
                                              //   lineType: "solid",
                                              //   lineWidth: 1
                                              // }
                                            },
                                          }}
                                        >

                                          <Table dataSource={tableData} pagination={false} onChange={onChange} columns={columns} scroll={{ x: 'max-content' }} />
                                        </ConfigProvider>
                                      </Box>
                                      <hr style={{ color: 'white', backgroundColor: 'white', height: '1px', border: 'none', opacity: 1 }} />
                                      <Box className={`${style.tableBox}`}>
                                        <ConfigProvider
                                          theme={{
                                            components: {
                                              Input: {
                                                colorTextPlaceholder: "rgba(255,255,255,0.6)",
                                                colorIcon: "rgba(255,255,255,0.6)",
                                              },
                                              Table: {
                                                headerBg: "rgba(50,50,50,0)",
                                                headerColor: "#ffffff",
                                                borderColor: "none",
                                                colorText: "#ffffff",
                                                colorBgContainer: "rgba(20,20,20,0)",
                                                rowExpandedBg: "rgba(20,20,20,1)",
                                                rowHoverBg: "rgba(255,255,255,0.1)",
                                                cellPaddingBlock: 12,
                                                cellPaddingInline: 12
                                              },
                                              // Pagination: {
                                              //   itemBg: 'rgba(50,50,50,0)',
                                              //   colorText: "#ffffff",
                                              //   itemActiveBg: "#464646",
                                              //   colorPrimaryHover: "rgba(255,255,255,0.5)",
                                              //   colorPrimary: "rgba(255,255,255,1)",
                                              //   colorTextDisabled: '#ffffff',
                                              //   colorBorder: "#ffffff",
                                              //   lineType: "solid",
                                              //   lineWidth: 1
                                              // }
                                            },
                                          }}
                                        >

                                          <Table dataSource={tableData} pagination={false} onChange={onChange} columns={columns2} scroll={{ x: 'max-content' }} />
                                        </ConfigProvider>
                                      </Box>
                                    </Box>
                                  </>
                                  {/* Table 2st End */}
                                </Tabs.Content>


                              </Box>
                            </Tabs.Root>
                          </Box>
                        </Box>
                      </Box>
                      {/* Table End */}
                      <Box className={`row`}>
                        <Box className={`col col-12 col-md-12 col-lg-12 col-xl-12 col-xxl-12 mb-3`}>
                          <Box className={`${style.mainCard}`}>
                            {/* <Box className={`${style.cardTitle}`}>Equity</Box> */}
                            <Box>
                              <Box className={`${styles.schemeCard}`}>
                                <Box className={`d-flex justify-content-between align-items-center`}>
                                  <Box className={`${style.cardTitle}`}>Estimated Inflows</Box>
                                </Box>
                                <Box
                                  className={`d-md-flex justify-content-between align-items-start p-2`}>
                                  <Box
                                    className={`px-2 my-auto ${styles.performanceSlider}`}>
                                    <Box className="d-flex gap-2 px-1">
                                      <Box className={`${activeTabEquity == 'threeMonth' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`} onClick={() => {
                                        onChangeEquity('threeMonth')
                                      }}>
                                        <Box className="mx-auto" >3M</Box>
                                      </Box>
                                      <Box className={`${activeTabEquity == 'sixMonth' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`} onClick={() => {
                                        onChangeEquity('sixMonth')
                                      }}>
                                        <Box className="mx-auto" >6M</Box>
                                      </Box>
                                      <Box className={`${activeTabEquity == 'oneYear' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`} onClick={() => {
                                        onChangeEquity('oneYear')
                                      }}>
                                        <Box className="mx-auto" >1Y</Box>
                                      </Box>
                                      <Box
                                        className={`${activeTabEquity == 'twoYear' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`} onClick={() => {
                                          onChangeEquity('twoYear')
                                        }}>
                                        <Box className="mx-auto" >2Y</Box>
                                      </Box>
                                      <Box
                                        className={`${activeTabEquity == 'threeYear' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`} onClick={() => {
                                          onChangeEquity('threeYear')
                                        }}>
                                        <Box className="mx-auto" >3Y</Box>
                                      </Box>
                                    </Box>
                                  </Box>
                                </Box>
                                <Box>
                                  {isShowChart ? (
                                    <ReactECharts option={option}
                                      opts={{ renderer: "svg" }} />
                                  ) : <Box style={{ height: "200px", position: "relative" }}><Loader /></Box>}
                                </Box>
                              </Box>
                            </Box>
                          </Box>
                        </Box>
                      </Box>
                    </Tabs.Content>
                    {/* Previous Tab Content Start */}
                    <Tabs.Content value="equity">
                      {/* <Box className={`${style.schemeTitle}`}>Previous Tab</Box> */}
                      {/* Table 1st Start */}
                      <Box className={`row`}>
                        <Box className={`col col-12 col-md-12 col-lg-12 col-xl-12 col-xxl-12`}>
                          <Box className={`${style.mainCard}`}>
                            <Box className={`d-flex justify-content-between align-items-center`}>
                              <Box className={`pt-3 pb-0 ${style.cardTitle}`}>Schemes Managed</Box>
                            </Box>
                            {/* <Tabs.Root value={selectTab}> */}
                            <Box className={`px-3 justify-content-right`}>
                              {/* <Tabs.Content value="Equity">
                                  <> */}
                              {/* Table 1st Start */}
                              <Box className="container-fluid px-0">
                                <Box className={`${style.tableBox}`}>
                                  <ConfigProvider
                                    theme={{
                                      components: {
                                        Input: {
                                          colorTextPlaceholder: "rgba(255,255,255,0.6)",
                                          colorIcon: "rgba(255,255,255,0.6)"
                                        },
                                        Table: {
                                          headerBg: "rgba(50,50,50,0)",
                                          headerColor: "#ffffff",
                                          borderColor: "none",
                                          colorText: "#ffffff",
                                          colorBgContainer: "rgba(20,20,20,0)",
                                          rowExpandedBg: "rgba(20,20,20,1)",
                                          rowHoverBg: "rgba(255,255,255,0.1)",
                                          cellPaddingBlock: 12,
                                          cellPaddingInline: 12
                                        },
                                      },
                                    }}
                                  >
                                    {/* <> */}
                                    <Table dataSource={schemesByFundManagerHistory} pagination={false} columns={columnsPreviousTab} scroll={{ x: 'max-content' }}
                                      locale={{
                                        emptyText: <Empty description=
                                          {
                                            <span style={{ color: "#ffffff" }}>No Data</span>
                                          }
                                          image={Empty.PRESENTED_IMAGE_SIMPLE} style={{ color: '#ffffff' }} />
                                      }}
                                    />
                                    {/* </> */}
                                  </ConfigProvider>
                                </Box>
                                {/* Table 1st End */}
                              </Box>
                              {/* </>
                                </Tabs.Content> */}
                            </Box>
                            {/* </Tabs.Root> */}
                          </Box>
                        </Box>
                      </Box>
                      {/* Table End */}
                      <Box className={`${style.chartText} text-white px-1`}>Note: Schemes Returns and Category Average both are absolute returns in the table.</Box>
                    </Tabs.Content>
                    {/* Previous Tab Content End */}
                  </Box>
                )}
              </Tabs.Root>
            </Box>
          </Box>
        </Box>
      </Layout>
    </>
  );
};

export default FundManagerModule;
