"use client";
import * as Progress from "@radix-ui/react-progress";
import * as Tabs from "@radix-ui/react-tabs";
import Box from "@ui/Box/Box";
import Layout from "@App/shared/components/Layout";
import PageSubHeaderModule from "@App/shared/components/PageSubHeader/PageSubHeader";
import { tooltipData } from "@App/utils/helpers";
import { Tooltip } from 'antd';
import type { NextPage } from "next";
import Image from "next/image";
import React, { useEffect, useMemo, useState } from "react";
import { BiSolidPlusCircle } from "react-icons/bi";
import styles from "./SchemeDetail.module.scss";
import Performance from "./components/Performance/Performance";
//@ts-ignore
import ReactEcharts from "echarts-for-react";

import DialogModal from "@ui/AlertDialog/ModalDialog";
import { getCurrentSchemeNav, getManagersById, getMinMaxReturnData, getSchemeDetailData, getSchemeGraphData } from "@App/api/scheme";
import { SERVER_FILE_PATH, TransactionType } from "@App/utils/constants";
import { useRouter } from "next/router";
import { MdCheck, MdClear, MdInfo } from "react-icons/md";
import AnalysisModule from "./components/Analysis/Analysis";
import Holdings from "./components/Holdings/Holdings";
import DetailTab from "./components/Overview/components/DetailTab/DetailTab";
import Peers from "./components/Peers/Peers";
import { color } from "echarts";

const SchemeDetailModule: NextPage = () => {
  const router = useRouter()
  let getMonthDate = addMonths(new Date(), -1);
  let fromDate = dateFormat(getMonthDate)
  let toDate = dateFormat(new Date())

  let date = new Date(fromDate);
  let date1 = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  const [progress, setProgress] = React.useState(13);
  let [graphData, setGraphData] = useState<any>([]);
  let [details, setSchemeDetails] = useState<any>({});
  let [minmaxreturn, setMinMaxReturns] = useState<any>([]);
  let [currentSchemeNav, setCurrentSchemeNav] = useState<any>();
  let [filter, setFilter] = useState<any>({ 'fromDate': fromDate, 'toDate': toDate, 'id': router.query.id,'scheme_type': router.query.scheme_type, 'name': router.query.name });
  let [activeTab, setActiveTab] = useState<any>("oneMonth");
  let [schemeId, setSchemeId] = useState<any>(router.query.id);
  let [schemeType, setSchemeType] = useState<any>(router.query.scheme_type);
  let [schemeName, setSchemeName] = useState<any>(router.query.name);
  let [inputFromDate, setInputFromDate] = useState<any>(null);
  let [inputToDate, setInputToDate] = useState<any>(null);
  let [managers, setManagers] = useState<any>([]);
  let [benchmarkName, setBenchmarkName] = useState<any>();
  let [formattedDate, setFromDate] = useState<any>(date1);
  const [showOneTimeModal, setOneTimeShowModal] = useState(false);
  const [showTransModal, setTransModal] = useState(false);
  let [trans_type, setTransactionType] = useState('')


  const [showSIPModal, setSIPModal] = useState(false)
  let indate = new Date(details?.inception_date);
  let inceptionDate = indate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });


  const option = {
    tooltip: {
      trigger: "axis",
      formatter: function (params: any) {
        let date = new Date(params?.[0]?.axisValueLabel);
        var formattedDate = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        var output = 'Date: ' + formattedDate + '<br/>';
        output += '<table width="100%">';
        let loop = 0;
        if (graphData?.data?.schemeArray.length > 0) {
          loop = loop + 1
        }
        if (graphData?.data?.benchmarkArray.length > 0) {
          loop = loop + 1
        }
        if (graphData?.data?.schemebenchmarkArray.length > 0) {
          loop = loop + 1
        }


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
      textStyle: {
        color: "rgba(255, 255, 255, 1)"
      },
      data: ["Fund", "Category Avg.", "BenchMark"],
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
        start: 0,
        end: 25
      },
    ],
    xAxis: [
      {
        type: "time",
        boundaryGap: false,
        min: filter.fromDate,
        max: filter.toDate,
        hideOverlap: true,
        minInterval: 1,
        maxInterval: `${activeTab == 'oneMonth' ? 3600 * 1000 * 24 : activeTab == 'sixMonth' || activeTab == 'oneYear' ? 3600 * 1000 * 24 * 8 : activeTab == 'threeYear' || activeTab == 'fiveYear' || activeTab == 'tenYear' || activeTab == 'Max' ? 'year' : ''}`,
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
        // min: 10100,
        // max: 10200,
        // maxInterval: `${activeTab == 'oneMonth' ? 100 : 50}`,
        min: (graphData?.data?.getMinValue) ? getFloorRoundValue(Math.round(graphData?.data?.getMinValue), 500) : 0,
        max: (graphData?.data?.getMaxValue) ? getRoundValue(Math.round(graphData?.data?.getMaxValue), 500) : 0,
        splitLine: {
          show: true,
          lineStyle: {
            color: "rgba(255, 255, 255, 0.05)"
          }
        }
      },
    ],
    series: [
      {
        name: "Fund",
        type: "line",
        showSymbol: false,
        smooth: true,
        areaStyle: {
          opacity: 0,
        },
        lineStyle: {
          width: 2
        },
        data: graphData?.data?.schemeArray,
        // color: "#fe6bb9"
        color: "#0a5195"
      },
      {
        name: "Category Avg.",
        type: "line",
        showSymbol: false,
        smooth: true,
        areaStyle: {
          opacity: 0,
        },
        lineStyle: {
          width: 2
        },
        data: graphData?.data?.benchmarkArray,
        // color: "#a584f3"
        color: "#067593"
      },
      {
        name: "BenchMark",
        type: "line",
        showSymbol: false,
        smooth: true,
        areaStyle: {
          opacity: 0,
        },
        lineStyle: {
          width: 2
        },
        data: graphData?.data?.schemebenchmarkArray,
        // color: "#810f7b"
        color: "#37beb0"
      }
    ],
  };

  useEffect(() => {
    const timer = setTimeout(() => setProgress(66), 500);
    return () => clearTimeout(timer);
  }, []);


  const onChangePeriod = (value: any) => {
    setActiveTab(value)
    if (value == 'oneMonth') {
      let getMonthDate = addMonths(new Date(), -1);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilter({ 'fromDate': fromDate, 'toDate': toDate, 'id': schemeId, 'scheme_type': schemeType, 'schemeName' : schemeName })
      let date = new Date(fromDate);
      let date1 = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      setFromDate(date1)
    }
    if (value == 'sixMonth') {
      let getMonthDate = addMonths(new Date(), -6);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilter({ 'fromDate': fromDate, 'toDate': toDate, 'id': schemeId , 'scheme_type': schemeType,'schemeName' : schemeName })
      let date = new Date(fromDate);
      let date1 = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      setFromDate(date1)
    }
    if (value == 'oneYear') {
      let getMonthDate = addYears(new Date(), 1);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilter({ 'fromDate': fromDate, 'toDate': toDate, 'id': schemeId, 'scheme_type': schemeType, 'schemeName' : schemeName })
      let date = new Date(fromDate);
      let date1 = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      setFromDate(date1)
    }
    if (value == 'threeYear') {
      let getMonthDate = addYears(new Date(), 3);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilter({ 'fromDate': fromDate, 'toDate': toDate, 'id': schemeId, 'scheme_type': schemeType, 'schemeName' : schemeName })
      let date = new Date(fromDate);
      let date1 = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      setFromDate(date1)
    }
    if (value == 'fiveYear') {
      let getMonthDate = addYears(new Date(), 5);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilter({ 'fromDate': fromDate, 'toDate': toDate, 'id': schemeId, 'scheme_type': schemeType,'schemeName' : schemeName })
      let date = new Date(fromDate);
      let date1 = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      setFromDate(date1)
    }
    if (value == 'tenYear') {
      let getMonthDate = addYears(new Date(), 10);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilter({ 'fromDate': fromDate, 'toDate': toDate, 'id': schemeId, 'scheme_type': schemeType,'schemeName' : schemeName })
      let date = new Date(fromDate);
      let date1 = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      setFromDate(date1)
    }
    if (value == 'Max') {
      // let getMonthDate = addYears(new Date(), 10);
      // let fromDate = dateFormat(getMonthDate)
      // let toDate = dateFormat(new Date())
      setFilter({ 'id': schemeId, 'tab': 'Max' })

    }
  }

  const onChangeFromDate = (e: any) => {
    setInputFromDate(e.target.value)
    if (inputToDate) {
      if (inputToDate < e.target.value) {
        alert('Please Select From Date Less than to To Date')
        setInputFromDate(null)
      }
    }
  }

  const onChangeToDate = (e: any) => {
    setInputToDate(e.target.value)
    if (inputFromDate) {
      if (inputFromDate > e.target.value) {
        alert('Please Select From Date Less than to To Date')
        setInputToDate(null)
      }
    }
  }

  const showYears = () => {

    const current_date = new Date()


    const today = new Date();

    let years = today.getFullYear() - indate.getFullYear();
    let months = today.getMonth() - indate.getMonth();

    if (months < 0) {
      years--;
      months += 12;
    }
    const milestones = [];

    if (years === 0 && months < 6) {
      if (months >= 1) milestones.push({ name: '1M', activeTab: 'oneMonth' });
    } else if (years === 0) {
      milestones.push({ name: '1M', activeTab: 'oneMonth' }, { name: '6M', activeTab: 'sixMonth' });
    } else if (years < 3) {
      milestones.push({ name: '1M', activeTab: 'oneMonth' }, { name: '6M', activeTab: 'sixMonth' }, { name: '1Y', activeTab: 'oneYear' });
    } else if (years < 5) {
      milestones.push({ name: '1M', activeTab: 'oneMonth' }, { name: '6M', activeTab: 'sixMonth' }, { name: '1Y', activeTab: 'oneYear' }, { name: '3Y', activeTab: 'threeYear' });
    } else if (years < 10) {
      milestones.push({ name: '1M', activeTab: 'oneMonth' }, { name: '6M', activeTab: 'sixMonth' }, { name: '1Y', activeTab: 'oneYear' }, { name: '3Y', activeTab: 'threeYear' }, { name: '5Y', activeTab: 'fiveYear' });

    } else {
      milestones.push({ name: '1M', activeTab: 'oneMonth' }, { name: '6M', activeTab: 'sixMonth' }, { name: '1Y', activeTab: 'oneYear' }, { name: '3Y', activeTab: 'threeYear' }, { name: '5Y', activeTab: 'fiveYear' }, { name: '10Y', activeTab: 'tenYear' });

    }

    return milestones;
  }

  const submitDates = () => {

    const date1: Date = new Date(inputFromDate);
    const date2: Date = new Date(inputToDate);
    const differenceInMs: number =
      Math.abs(date2.getTime() - date1.getTime());
    const millisecondsInDay: number = 1000 * 60 * 60 * 24;
    const differenceInDays: number = Math.floor(differenceInMs / millisecondsInDay);

    if (differenceInDays <= 31) {
      setActiveTab('oneMonth')
    } else if (differenceInDays <= 180) {
      setActiveTab('sixMonth')
    } else if (differenceInDays <= 366) {
      setActiveTab('oneYear')
    } else if (differenceInDays <= 1098) {
      setActiveTab('threeYear')
    } else if (differenceInDays <= 1830) {
      setActiveTab('fiveYear')
    } else {
      setActiveTab('tenYear')
    }
    setFilter({ 'fromDate': (inputFromDate) ? inputFromDate : null, 'toDate': (inputToDate) ? inputToDate : null, 'id': schemeId, 'scheme_type': schemeType, 'schemeName' : schemeName })
    getGraphData()
  }

  const clearDates = () => {
    setInputFromDate('')
    setInputToDate('')
    setFilter({ 'fromDate': fromDate, 'toDate': toDate, 'id': schemeId, 'scheme_type': schemeType, 'schemeName' : schemeName })
  }

  const getLogopath = (logo: any) => {
    return `${SERVER_FILE_PATH}/amc_logo/${logo}`;
  };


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

  const getGraphData = async () => {
    try {
      filter.id = router.query.id
      filter.scheme_type = router.query.scheme_type
      filter.schemeName = router.query.name
      const data = await getSchemeGraphData(filter);
      if (data.data) {
        if (activeTab == 'Max') {
          if (data?.data?.data?.schemeArray.length > 0) {
            let firstDate = data?.data?.data?.schemeArray[0][0]
            let date = new Date(firstDate);
            let date1 = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
            setFromDate(date1)
          } else if (data?.data?.data?.benchmarkArray.length > 0) {
            let firstDate = data?.data?.data?.benchmarkArray[0][0]
            let date = new Date(firstDate);
            let date1 = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
            setFromDate(date1)
          }
        }
        console.log(data.data, 'asdfgfj')
        setGraphData(data?.data);
      }
    } catch (error) {
    }
  };

  const getLatestNav = async () => {
    try {

      const navvalue = await getCurrentSchemeNav(router.query)
      if (navvalue?.data?.data) {

        setCurrentSchemeNav(navvalue?.data?.data);
      }
    } catch (error) {
    }
  }

  const getSchemeDetail = async () => {
    try {

      const schemedata = await getSchemeDetailData(router.query);
      if (schemedata?.data?.data) {
        let names = schemedata?.data?.data?.scheme_benchmark_mappings?.
        map((item:any) => item?.scheme_benchmarks_master?.benchmark_name).join(', ')        
        setBenchmarkName(names);
        setSchemeDetails(schemedata?.data?.data);
      }
    } catch (error) {
    }
  };

  const getMinMaxReturns = async () => {
    try {

      let getMonthDate = addYears(new Date(), 1);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())

      let obj = {
        id: router.query.id,
        fromDate: fromDate,
        toDate: toDate
      }
      const returnData = await getMinMaxReturnData(obj);

      if (returnData?.data?.data) {

        setMinMaxReturns(returnData?.data?.data);
      }
    } catch (error) {
    }
  };

  const getManagers = async () => {
    let obj = {
      schemeISIN: router.query.isin
    }

    try {
      const managersvar = await getManagersById(obj)
      if (managersvar?.data?.data) {
        console.log(managersvar?.data?.data,'..........');
        
        setManagers(managersvar?.data?.data);
      }
    } catch (error) {
    }
  }

  useEffect(() => {
    if (Object.keys(router.query).length) {
      getSchemeDetail()
      getManagers()
      getGraphData()
      getMinMaxReturns()
      getLatestNav()
    }


  }, [filter, router.query]);


  return (
    <>
      <Layout>
        {/* <Box className="container-fluid">
          <Box className="row">
            <Box className={`col-12 ${styles.Title} `}> */}
        <PageSubHeaderModule title="Scheme Detail" backBut={"true"}></PageSubHeaderModule>
        <Box className="container-fluid">
          <Box
            className={`row mt-0 mx-md-3 align-items-center  ${styles.trCard}`}>
            <Box className={`col`}>
              <Box>
                <Box className="d-flex align-items-center">
                  <Box className={`me-2 ${styles.banksLogo}`}>
                    <Image
                      src={getLogopath(
                        details?.amc_master?.amc_logo
                      )}
                      alt="logo"
                      width={50}
                      height={50}
                      className={`${styles.imgSize} object-fit-contain rounded-full- border-`}

                      objectFit="cover"
                    // blurDataURL="data:..." automatically provided
                    // placeholder="blur" // Optional blur-up while loading
                    />
                  </Box>
                  <Box
                    className={`${styles.titileText} text-uppercase fw-bold`}>
                    <Box>
                      {/* <Text weight={'bold'}>Kotak -  Emerging equity (G)</Text> */}
                      {details?.name}
                    </Box>
                    <Box className="fw-normal">Mf</Box>
                  </Box>
                </Box>
              </Box>
            </Box>
            <Box className="col">
              <Box>
                <Box className="d-flex align-items-center justify-content-end gap-2">
                  <Box className="d-flex align-items-center d-none">
                    &nbsp;
                    {/* <button className={`${styles.expTblButtons}`} onClick={() => { setOneTimeShowModal(true); setTransactionType(TransactionType.Purchase); setTransModal(true) }}>
                      <Box
                        className="d-flex align-items-center"
                        onClick={() => { }}>
                        <Box className={`${styles.schemeIconBox}`}>
                          <BiSolidPlusCircle
                            className={`${styles.dialogIcon}`}
                          />
                        </Box>
                        <Box
                          className={`px-1 my-auto ${styles.schemeButtonHeading}`}
                        >
                          BUY
                        </Box>
                      </Box>
                    </button> */}
                  </Box>
                  <Box className="d-flex align-items-center">
                    {/* <button className={`${styles.expTblButtons}`} onClick={() => { setSIPModal(true); setTransactionType(TransactionType.SIP); setTransModal(true) }}>
                      <Box
                        className="d-flex align-items-center"
                        onClick={() => { }}>
                        <Box className={`${styles.schemeIconBox}`}>
                          <BiSolidPlusCircle
                            className={`${styles.dialogIcon}`}
                          />
                        </Box>
                        <Box
                          className={`px-1 my-auto ${styles.schemeButtonHeading}`}
                        >
                          SIP
                        </Box>
                      </Box>
                    </button> */}
                    &nbsp;
                  </Box>
                  <Box
                    className={`px-1 my-auto px-3 ${styles.leftSideBorder}  ${styles.showingBox}`}>
                    <Box>
                      <p>AUM (000 cr.)</p>
                    </Box>
                    <Box
                      className={`${styles.mainText} text-uppercase fw-bold text-nowrap`}>
                      &#8377; {Math.round(details?.scheme_performances?.[0]?.AUM / 10000000).toLocaleString()}
                    </Box>
                  </Box>
                  <Box
                    className={`px-1 my-auto px-3 ${styles.leftSideBorder}  ${styles.showingBox}`}>
                    <Box>
                      <p>Expense Ratio</p>
                    </Box>
                    <Box
                      className={`${styles.mainText} text-uppercase fw-bold text-nowrap`}>
                      {details?.net_expense_ratio}%
                    </Box>
                  </Box>
                  <Box
                    className={`px-1 my-auto px-3 ${styles.leftSideBorder}  ${styles.showingBox}`}>
                    <Box>
                      <p>Inception</p>
                    </Box>
                    <Box
                      className={`${styles.mainText} text-uppercase fw-bold text-nowrap`}>
                      {inceptionDate}
                    </Box>
                  </Box>
                  <Box
                    className={`d-flex align-items-center px-1 my-auto px-3 ${styles.leftSideBorder}  ${styles.showingBox}`}>
                    <Box className="px-2">
                      <p className={`${styles.textGreenSmall}`}>{(currentSchemeNav) ? currentSchemeNav : 0}%</p>
                    </Box>
                    <Box
                      className={`${styles.mainText} text-uppercase fw-bold text-nowrap`}>
                      {(details?.scheme_performances) ? (details?.scheme_performances?.[0]?.Nav).toFixed(2) : 0}
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>
            <Box className={`${styles.borderBottom} `}></Box>
            <Box className={`d-flex gap-3 py-2 ${styles.content} `}>
              <p className={`${styles.note}`}>
                Category: {details?.scheme_category?.Name}: {details?.scheme_subcategory?.Name}
              </p>
              <p className={`${styles.note}`}>
                Benchmark: {benchmarkName}
              </p>
            </Box>
          </Box>
          <Tabs.Root defaultValue="overview">
            <Box
              className={`row mt-0 mx-md-3 align-items-center`}>
              <Box className={`col ${styles.TabsRoot}`}>
                <Box flex>
                  <Tabs.List
                    className={`${styles.TabsList}`}
                    aria-label="Manage your account">
                    <Tabs.Trigger
                      className={`${styles.TabsTrigger}`}
                      value="overview">
                      Overview
                    </Tabs.Trigger>
                    <Tabs.Trigger
                      className={`${styles.TabsTrigger}`}
                      value="analysis">
                      Analysis
                    </Tabs.Trigger>
                    <Tabs.Trigger
                      className={`${styles.TabsTrigger}`}
                      value="performance">
                      Performance
                    </Tabs.Trigger>
                    <Tabs.Trigger
                      className={`${styles.TabsTrigger}`}
                      value="holdings">
                      Holdings
                    </Tabs.Trigger>
                    <Tabs.Trigger
                      className={`${styles.TabsTrigger}`}
                      value="peer">
                      Peers
                    </Tabs.Trigger>
                    {/* <Tabs.Trigger
                            className={`${styles.TabsTrigger}`}
                            value="calculators">
                            Calculators
                          </Tabs.Trigger> */}
                  </Tabs.List>
                </Box>
              </Box>
            </Box>
            <Box className={`row mt-0 mx-md-3 align-items-center g-0`}>
              <Box className={`col`}>
                <Box>
                  <Tabs.Content value="overview">
                    <Box className={`row`}>
                      <Box
                        className={`col col-sm-12 col-lg-9`}>
                        <Box className={`${styles.schemeCard}`}>
                          <Box
                            className={`d-flex justify-content-between align-items-start p-2`}>
                            <Box
                              className={`px-1 my-auto ${styles.performanceSlider}`}>
                              <Box
                                className={`${styles.mainText} text-uppercase fw-bold text-nowrap`}>
                                Mutual Fund performance
                              </Box>
                              <Box className="py-2">
                                <p>
                                  Value of 10,000 if invested on {formattedDate}
                                </p>
                              </Box>
                              <Box className="d-flex gap-2">
                                {
                                  showYears().map((item: any, index: any) => {
                                    return (

                                      <>
                                        <Box className={`${activeTab == item.activeTab ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`} onClick={() => {
                                          onChangePeriod(item.activeTab)
                                        }}>
                                          <Box className="mx-auto" >{item.name}</Box>
                                        </Box>
                                      </>
                                    )
                                  })
                                }


                                <Box
                                  className={`${activeTab == 'Max' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}>
                                  <Box className="mx-auto" onClick={() => {
                                    onChangePeriod('Max')
                                  }}>Max</Box>
                                </Box>
                              </Box>
                            </Box>
                            <Box>
                              <Box
                                className={`${styles.performanceSlider}`}>
                                <Box>
                                  <p>Return</p>
                                </Box>
                              </Box>
                              <Box
                                className={`d-flex align-items-center justify-content-start ${styles.showingBox}`}>
                                <Box>
                                  <p className="pe-2">
                                    &#8377; {(graphData?.data?.nav) ? (graphData?.data?.nav).toFixed(2).toLocaleString() : 0}
                                  </p>
                                </Box>
                                <Box>
                                  <p
                                    className={`${styles.textGreenSmallChart}`}>
                                    {(graphData?.data?.navpercentage) ? (graphData?.data?.navpercentage).toFixed(2) : 0}%
                                  </p>
                                </Box>
                              </Box>
                            </Box>
                            <Box className="d-flex gap-2 align-items-end">
                              <Box className={` ${styles.inputBox}`}>
                              <label className={`${styles.cardLabel} text-nowrap`}>From Date </label>
                                <input
                                  type="date"
                                  className={`form-control rounded ${styles.inputField}`}
                                  name="inputFromDate"
                                  value={inputFromDate}
                                  id="basic-url"
                                  onChange={(e) => {
                                    onChangeFromDate(e)
                                  }}
                                />
                              </Box>
                              <Box className={` ${styles.inputBox}`}>
                              <label className={`${styles.cardLabel} text-nowrap`}>End Date </label>
                                <input
                                  type="date"
                                  className={`form-control rounded ${styles.inputField}`}
                                  name="inputToDate"
                                  value={inputToDate}
                                  id="basic-url"
                                  onChange={(e) => {
                                    onChangeToDate(e)
                                  }}
                                />
                              </Box>
                              <Box>
                                <button
                                  className={` ${styles.dateButtons}`}
                                  aria-label="Submit Dates"
                                  onClick={() => {
                                    submitDates()
                                  }}
                                >
                                  <MdCheck />
                                </button>
                                <button className={` ${styles.dateButtons}`}>
                                  <MdClear onClick={() => {
                                    clearDates()
                                  }} />
                                </button>
                              </Box>
                              {/* <DatePicker selected={startDate} onChange={(date) => setStartDate(date)} /> */}
                            </Box>
                          </Box>
                          <Box>
                            <ReactEcharts option={option} />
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
                      <Box className="col col-lg-3">
                        <Box className={`${styles.schemeCard}`}>
                          <Box
                            className={`${styles.content} text-center`}>
                            <p
                              className={`${styles.dark} m-0 pt-2 fw-bold`}>
                              52 week low/high
                            </p>
                          </Box>
                          <Box className="d-flex justify-content-center align-items-center py-2">
                            <Box
                              className={`${styles.content} text-center`}>
                              <p
                                className={`${styles.dark} m-0 px-1 fw-bold`}>
                                &#8377; {(minmaxreturn.minNav) ? (minmaxreturn.minNav).toFixed(2) : 0}
                              </p>
                            </Box>
                            <Box>
                              <Progress.Root
                                className={`${styles.ProgressRoot}`}
                                value={progress}>
                                <Progress.Indicator
                                  className={`${styles.ProgressIndicator}`} />
                              </Progress.Root>
                            </Box>
                            <Box
                              className={`${styles.content} text-center`}>
                              <p
                                className={`${styles.dark} m-0 px-1 fw-bold`}>
                                &#8377; {(minmaxreturn.maxNav) ? (minmaxreturn.maxNav).toFixed(2) : 0}
                              </p>
                            </Box>
                          </Box>
                          <Box
                            className={`${styles.bb} d-flex justify-content-between`}>
                            <Box className={`${styles.highLowSection} d-flex align-items-center`}>
                              <p>AUM (000 cr.)</p>
                              <Tooltip title={tooltipData.AUM}>
                                <span><MdInfo className={`${styles.infoIcon}`} /></span>
                                {/* <span><MdInfo className={`${styles.infoIcon}`}/></span> */}
                              </Tooltip>
                            </Box>
                            <Box
                              className={`${styles.highLowSectionSecond} `}>
                              <p>&#8377;{Math.round(details?.scheme_performances?.[0]?.AUM / 10000000).toLocaleString()}</p>
                            </Box>
                          </Box>
                          <Box
                            className={`${styles.bb} d-flex justify-content-between`}>
                            <Box className={`${styles.highLowSection} d-flex`}>
                              <p>Expense ratio</p>
                              <Tooltip title={tooltipData.EXPENSE_RATIO}>
                                <span><MdInfo className={`${styles.infoIcon}`} /></span>
                              </Tooltip>
                            </Box>
                            <Box
                              className={`${styles.highLowSectionSecond} `}>
                              <p>{details?.net_expense_ratio}</p>
                            </Box>
                          </Box>
                          <Box
                            className={`${styles.bb} d-flex justify-content-between`}>
                            <Box className={`${styles.highLowSection}`}>
                              <p>Inception</p>
                            </Box>
                            <Box
                              className={`${styles.highLowSectionSecond} `}>
                              <p>{inceptionDate}</p>
                            </Box>
                          </Box>
                          <Box
                            className={`${styles.bb} d-flex justify-content-between`}>
                            <Box className={`${styles.highLowSection} d-flex `}>
                              <p>P/E</p>
                              <Tooltip title={tooltipData.PE}>
                                <span><MdInfo className={`${styles.infoIcon}`} /></span>
                              </Tooltip>
                            </Box>
                            <Box
                              className={`${styles.highLowSectionSecond} `}>
                              <p>{(details?.pe_ratio) ? (details?.pe_ratio).toFixed(3) : '-'}</p>
                            </Box>
                          </Box>
                          <Box
                            className={`${styles.bb} d-flex justify-content-between`}>
                            <Box className={`${styles.highLowSection} d-flex`}>
                              <p>P/B</p>
                              <Tooltip title={tooltipData.PB}>
                                <span><MdInfo className={`${styles.infoIcon}`} /></span>
                              </Tooltip>
                            </Box>
                            <Box
                              className={`${styles.highLowSectionSecond} `}>
                              <p>{(details?.pb_ratio) ? (details?.pb_ratio).toFixed(3) : '-'}</p>
                            </Box>
                          </Box>
                          <Box
                            className={`${styles.bb} d-flex justify-content-between`}>
                            <Box className={`${styles.highLowSection} d-flex`}>
                              <p>Max Drawdown</p>
                              <Tooltip title={tooltipData.MAX_DRAWDOWN}>
                                <span><MdInfo className={`${styles.infoIcon}`} /></span>
                              </Tooltip>
                            </Box>
                            <Box
                              className={`${styles.highLowSectionSecond} `}>
                              <p>{(details?.scheme_riskratios?.[0]) ? (details?.scheme_riskratios?.[0]?.MaxDrawdown1Yr) : 0} %</p>
                            </Box>
                          </Box>
                          <Box
                            className={`${styles.bb} d-flex justify-content-between`}>
                            <Box className={`${styles.highLowSection}`}>
                              <p>Return (1M)</p>
                            </Box>
                            <Box
                              className={`${styles.highLowSectionSecond} `}>
                              <p>{(details?.scheme_performances?.[0]) ? (details?.scheme_performances?.[0]?.Return1mth) ? (details?.scheme_performances?.[0]?.Return1mth).toFixed(3) : 0 : 0} %</p>
                            </Box>
                          </Box>
                          <Box
                            className={`${styles.bb} d-flex justify-content-between`}>
                            <Box className={`${styles.highLowSection}`}>
                              <p>Return (1Y)</p>
                            </Box>
                            <Box
                              className={`${styles.highLowSectionSecond} `}>
                              <p>{(details?.scheme_performances?.[0]) ? (details?.scheme_performances?.[0]?.Return1yr) ? (details?.scheme_performances?.[0]?.Return1yr).toFixed(3) : 0 : 0}%</p>
                            </Box>
                          </Box>
                          <Box
                            className={`${styles.bb} d-flex justify-content-between`}>
                            <Box className={`${styles.highLowSection} d-flex `}>
                              <p>CAGR (3Y)</p>
                              <Tooltip title={tooltipData.CAGR}>
                                <span><MdInfo className={`${styles.infoIcon}`} /></span>
                              </Tooltip>
                            </Box>
                            <Box
                              className={`${styles.highLowSectionSecond} `}>
                              <p>{(details?.scheme_performances?.[0]) ? (details?.scheme_performances?.[0]?.Returns3yr) ? (details?.scheme_performances?.[0]?.Returns3yr).toFixed(3) : 0 : 0}%</p>
                            </Box>
                          </Box>
                          <Box
                            className={`${styles.bb} d-flex justify-content-between`}>
                            <Box className={`${styles.highLowSection} d-flex `}>
                              <p>CAGR (5Y)</p>
                              <Tooltip title={tooltipData.CAGR}>
                                <span><MdInfo className={`${styles.infoIcon}`} /></span>
                              </Tooltip>
                            </Box>
                            <Box
                              className={`${styles.highLowSectionSecond} `}>
                              <p>{(details?.scheme_performances?.[0]) ? (details?.scheme_performances?.[0]?.Returns5yr) ? (details?.scheme_performances?.[0]?.Returns5yr).toFixed(3) : 0 : 0}%</p>
                            </Box>
                          </Box>
                          <Box
                            className={`${styles.bb} d-flex justify-content-between`}>
                            <Box className={`${styles.highLowSection} d-flex `}>
                              <p>Alpha (3Y)</p>
                              <Tooltip title={tooltipData.ALPHA}>
                                <span><MdInfo className={`${styles.infoIcon}`} /></span>
                              </Tooltip>
                            </Box>
                            <Box
                              className={`${styles.highLowSectionSecond} `}>
                              <p>{(details?.scheme_riskratios?.[0]) ? (details?.scheme_riskratios?.[0]?.Alpha3Yr) ? (details?.scheme_riskratios?.[0]?.Alpha3Yr).toFixed(3) : 0 : 0}%</p>
                            </Box>
                          </Box>
                          <Box
                            className={`${styles.bb} d-flex justify-content-between pb-4`}>
                            <Box className={`${styles.highLowSection} d-flex `}>
                              <p>Sharpe ratio (3Y)</p>
                              <Tooltip title={tooltipData.SHARPE_RATIO}>
                                <span><MdInfo className={`${styles.infoIcon}`} /></span>
                              </Tooltip>
                            </Box>
                            <Box
                              className={`${styles.highLowSectionSecond} `}>
                              <p>{(details?.scheme_riskratios?.[0]) ? (details?.scheme_riskratios?.[0]?.SharpeRatio3Yr) ? (details?.scheme_riskratios?.[0]?.SharpeRatio3Yr).toFixed(3) : 0 : 0}</p>
                            </Box>
                          </Box>
                        </Box>
                      </Box>
                      <Box className="col mt-2">
                        <DetailTab schemeDetails={details} managers={managers} />
                      </Box>
                    </Box>
                  </Tabs.Content>
                  <Tabs.Content
                    className={`${styles.TabsContent}`}
                    value="analysis">
                    <Box className={`row ${styles.goalTab}`}>
                      <Box className="col">
                        <AnalysisModule schemeDetails={details} />
                      </Box>
                    </Box>
                  </Tabs.Content>
                  <Tabs.Content value="performance">
                    <Box className={`row`}>
                      <Box className="col">
                        <Performance schemeDetails={details} />
                      </Box>
                    </Box>
                  </Tabs.Content>
                  <Tabs.Content
                    value="peer">
                    <Box className={`row`}>
                      <Box className="col">
                        <Peers schemeDetails={details} />
                      </Box>
                    </Box>
                  </Tabs.Content>
                  <Tabs.Content
                    value="holdings">
                    <Box className={`row`}>
                      <Box className="col">
                        <Holdings schemeDetails={details} />
                      </Box>
                    </Box>
                  </Tabs.Content>
                </Box>
              </Box>
            </Box>
          </Tabs.Root>
        </Box>
        {/* </PageSubHeaderModule> */}
        {/* </Box>
          </Box>
        </Box> */}
        <DialogModal
          open={showOneTimeModal}
          setOpen={setOneTimeShowModal}
          css={{
            "@bp0": { width: "70%" },
            "@bp1": { width: "30%" },
            "@bp2": { width: "80%" },
            "@bp3": { width: "30%" },
          }}>
          <Box className={`${styles.mainCard} p-0`}>
            &nbsp;
          </Box>
        </DialogModal>
        <DialogModal
          open={showSIPModal}
          setOpen={setSIPModal}
          css={{
            "@bp0": { width: "70%" },
            "@bp1": { width: "30%" },
            "@bp2": { width: "80%" },
            "@bp3": { width: "30%" },
          }}>
          <Box className={`${styles.mainCard} p-0`}>
            {/* <Transaction page_name={'explore'} trans_type={TransactionType.SIP} setTransModal={setTransModal} schemData={details}></Transaction> */}
            &nbsp;
          </Box>
        </DialogModal>
      </Layout>
    </>
  );
};

export default SchemeDetailModule;
