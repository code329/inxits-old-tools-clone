"use client";
import * as Tabs from "@radix-ui/react-tabs";
import Box from "@ui/Box/Box";
import { Button } from "@ui/Button/Button";
import ReactECharts from "echarts-for-react";
import Image from "next/image";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { BiCart, BiDownload } from "react-icons/bi";
import styles from "./SchemeDetail.module.scss";
//@ts-ignore
import { getAnalysisDataAll, getFactorProfileData, getGraphRollingAlphaHalfYearlyData, getGraphRollingAlphaMonthlyData, getGraphRollingAlphaQuarterlyData, getGraphRollingAlphaYearlyData, getManagersById, getOverviewDataAll, getPeerComparisonForFundCardList, getPeerComparisonList, getPortfolioDataAll, getPortfolioHoldingEquityData, getRollingComparision, getSIPComparision, getSIPInstanceData, getSWPComparision, getSchemeDetailData, getSchemeGraphData, getSchemeGraphNavData } from "@App/api/scheme";
import { SERVER_FILE_PATH } from "@App/utils/constants";
// import AnalysisModule from "./components/Analysis/Analysis";
import { StarFilled, StarOutlined } from "@ant-design/icons";
import { ConfigProvider, DatePicker, Popover, Rate, Select, Tooltip } from "antd";
import * as echarts from 'echarts';
import { graphic } from "echarts";
import { forEach } from "lodash";
import dynamic from "next/dynamic";
import { BsArrowRepeat, BsGearWideConnected, BsShield } from "react-icons/bs";
import { IoIosArrowDown, IoIosArrowUp, IoIosNotificationsOutline, IoIosSend } from "react-icons/io";
import { IoCalendarClearOutline, IoCaretDownOutline, IoCaretUpOutline, IoCloseCircle } from "react-icons/io5";
import { FaCar, FaHome, FaShoppingCart, FaLightbulb, FaCog, FaLaptop, FaCubes, FaFire, FaMobileAlt, FaMoneyBillAlt, FaPlus, FaEllipsisH } from "react-icons/fa";
import { MdInfoOutline } from "react-icons/md";
import { RiAddBoxFill } from "react-icons/ri";
import AnalysisModule from "./components/Analysis/AnalysisNew";
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import type { DatePickerProps } from 'antd';
import { showToast } from "@App/services/displayErrorService";
import Loader from "@ui/SimpleGrid/components/Loader";
import { MdArrowDropDown, MdArrowDropUp } from "react-icons/md";
import { SortCssClass, tooltipData } from "@App/utils/helpers";
import DialogModal from "@ui/ModalDialog/ModalDialog";

interface CustomSliderProps {
  label: string;
  minLabel: string;
  maxLabel: string;
}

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

function TabTriggerNew(props: TabTriggerProps) {
  return (
    <Tabs.Trigger className={styles.TabTriggerNew} value={props.value}>
      {props.label}
    </Tabs.Trigger>
  );
};
dayjs.extend(customParseFormat);

function SchemeDetailPopUp({ fundDetail }: any) {
  let getMonthDate = addYears(new Date(), 3);
  let ShowSectorAllocation = fundDetail?.categoryid;
  const arr = [20, 21, 51, 52];
  const ShowTrackingError = arr.includes(fundDetail?.scheme_subcategory?.id) || false;
  let fromDate = dateFormat(getMonthDate)
  let getMonthDateNav = addYears(new Date(), 10);
  let pastDate = dateFormat1(new Date())

  const getLastDateOfPreviousMonth = (inputDateStr: any) => {
    const inputDate = new Date(inputDateStr);
    return new Date(inputDate.getFullYear(), inputDate.getMonth(), 0); // day 0 = last day of previous month
  };

  const RollingToDate1 = getLastDateOfPreviousMonth(new Date());

  let fromDateNav = dateFormat(getMonthDateNav)
  let toDate = dateFormat(new Date())
  let swptoDate = dateFormat(new Date())
  let sipToDate = dateFormat2(new Date())
  let swpToDate = dateFormat2(new Date())
  let RollingToDate = dateFormat2(RollingToDate1)

  let RollingFromDate = dateFormatTimeframe(RollingToDate1, 5)


  let date = new Date(fromDate);
  let date1 = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const [showModal, setShowModal] = useState(false);

  const [progress, setProgress] = React.useState(13);
  let [graphData, setGraphData] = useState<any>([]);
  let [navGraphData, setNavGraphData] = useState<any>([]);
  let [details, setSchemeDetails] = useState<any>(fundDetail);
  let [minmaxreturn, setMinMaxReturns] = useState<any>([]);
  let [currentSchemeNav, setCurrentSchemeNav] = useState<any>();
  let [filter, setFilter] = useState<any>({ 'fromDate': fromDateNav, 'toDate': toDate, 'id': fundDetail.id, 'scheme_type': fundDetail.scheme_type, 'name': fundDetail.name });
  let [navFilter, setNavFilter] = useState<any>({ 'fromDate': fromDateNav, 'toDate': toDate, 'id': fundDetail.id, 'scheme_type': fundDetail.scheme_type, 'name': fundDetail.name });
  let [activeTab, setActiveTab] = useState<any>("threeYear");
  let [schemeId, setSchemeId] = useState<any>(fundDetail.id);
  let [schemeType, setSchemeType] = useState<any>(fundDetail.scheme_type);
  let [schemeName, setSchemeName] = useState<any>(fundDetail.ms_fullname);
  let [inputFromDate, setInputFromDate] = useState<any>(null);
  let [inputToDate, setInputToDate] = useState<any>(null);
  let [managers, setManagers] = useState<any>([]);
  let [formattedDate, setFromDate] = useState<any>(date1);
  let [from52Week, setFrom52Week] = useState<any>(0);
  const [top10HoldingData, setTop10HoldingData] = useState([]);
  const [riskReturn, setRiskReturn] = useState<any>({});
  const [chartAssetallocData, setChartAssetallocData] = useState<any>({});
  const [chartSectorAssetallocData, setChartSectorAssetallocData] = useState<any>({});
  const [dividendData, setDividendData] = useState([]);
  const [equityAnalysi, setEquityAnalysi] = useState([]);
  const [fundamentals, setFundamentals] = useState([]);
  const [riskRatios, setRiskRatios] = useState([]);
  const [riskAdjustedReturns, setRiskAdjustedReturns] = useState([]);
  const [portfolioMetrics, setPortfolioMetrics] = useState([]);
  // SIP declaration
  const [loader, setLoader] = useState(false);
  const [loaderPeer, setLoaderPeer] = useState(false);
  let [form, setForm] = useState<any>({ SIPAmount: 1000, sipDateSelect: pastDate, sipToDate: sipToDate });
  let [formSWP, setFormSWP] = useState<any>({ LumsumAmount: 40000, WithdrawalAmount: 1000, swpDateSelect: pastDate, swpToDate: sipToDate });
  let [formRolling, setFormRolling] = useState<any>({ RollingDateSelect: RollingFromDate, RollingToDate: RollingToDate });
  const [Err, setErr] = useState<any>({});
  const [ErrSWP, setErrSWP] = useState<any>({});
  const [ErrRolling, setErrRolling] = useState<any>({});
  const frequencyArrowDownIcon = <IoCaretDownOutline color="#FFF"></IoCaretDownOutline>
  const sipDateFormat = 'YYYY-MM-DD';
  const swpDateFormat = 'YYYY-MM-DD';
  const RollingDateFormat = 'YYYY-MM-DD';
  let [frequencyValue, setFrequencyValue] = useState<any>('Monthly');
  let [frequencyValueSWP, setFrequencyValueSWP] = useState<any>('Monthly');
  let [frequencyValueRolling, setFrequencyValueRolling] = useState<any>('1D');
  let [frequencyValueTimeframe, setFrequencyValueTimeframe] = useState<any>('5Y');
  let [minMaxDate, setMinMaxDate] = useState<any>({ minDate: pastDate, maxDate: sipToDate })
  const [isDisabled, setIsDisabled] = useState(false)
  const [isDisabledRolling, setIsDisabledRolling] = useState(false)
  const [isDisabledSIP, setIsDisabledSIP] = useState(false)
  const [isDisabledSWP, setIsDisabledSWP] = useState(false)
  const [summuryData, setSummuryData] = useState<any>([])
  const [sipGraphData, setSipGraphData] = useState<any>([])
  const [sipInstancesData, setSipInstancesData] = useState<any>([])
  const [swpGraphData, setSwpGraphData] = useState<any>([])

  const [sipData, setSipData] = useState<any>([])
  const [swpData, setSwpData] = useState<any>([])
  let [schemelabel, setSchemeLabel] = useState<any>(null);
  const [sipSeriesDataArray, setSipSeriesDataArray] = useState<any>([])
  const [swpSeriesDataArray, setSwpSeriesDataArray] = useState<any>([])
  const [legendArray, setLegendArray] = useState<any>([])
  const [legendArraySwp, setLegendArraySwp] = useState<any>([])

  const [selectSection, setSelectSection] = useState<any>('')
  const chartRef: any = useRef(null);
  const chartRefSwp: any = useRef(null);
  const columns = ["< 0%", "0%-8%", "8%-15%", "15%-20%", "> 20%"];

  //   const customStyles = `
  //   /* Default styling for Ant Design Rate stars */
  //   .ant-rate-star {
  //     font-size: 15px;
  //   }

  //   /* Set empty stars' color */
  //   .ant-rate-star .ant-rate-star-first,
  //   .ant-rate-star .ant-rate-star-second {
  //     color: rgba(255, 255, 255, 0.2); /* Default empty star color */
  //   }

  //   /* Styling for dynamically rendered filled stars */
  //   .rate-1 .ant-rate-star-full .ant-rate-star-first,
  //   .rate-1 .ant-rate-star-full .ant-rate-star-second {
  //     color:rgba(211, 211, 211, 0.29) !important; /* grey */
  //   }
  //   .rate-2 .ant-rate-star-full .ant-rate-star-first,
  //   .rate-2 .ant-rate-star-full .ant-rate-star-second {
  //     color:rgba(211, 211, 211, 0.29) !important; /* grey */
  //   }
  //   .rate-3 .ant-rate-star-full .ant-rate-star-first,
  //   .rate-3 .ant-rate-star-full .ant-rate-star-second {
  //     color: #cd7f32 !important; /* Bronze */
  //   }
  //   .rate-4 .ant-rate-star-full .ant-rate-star-first,
  //   .rate-4 .ant-rate-star-full .ant-rate-star-second {
  //     color: #DDDDDD !important; /* Silver */
  //   }
  //   .rate-5 .ant-rate-star-full .ant-rate-star-first,
  //   .rate-5 .ant-rate-star-full .ant-rate-star-second {
  //     color: #ffd700 !important; /* Gold */
  //   }
  // `;

  let frequency = [
    {
      value: 'Daily',
      label: 'Daily'
    },
    {
      value: 'Weekly',
      label: 'Weekly'
    },
    {
      value: 'Monthly',
      label: 'Monthly'
    }
  ]

  let frequencySWP = [
    {
      value: 'Monthly',
      label: 'Monthly'
    },
    {
      value: 'Quarterly',
      label: 'Quarterly'
    },
    {
      value: 'Half-Yearly',
      label: 'Half-Yearly'
    },
    {
      value: 'Yearly',
      label: 'Yearly'
    }
  ]

  let frequencyRolling = [
    {
      value: '1D',
      label: '1D'
    },
    {
      value: '1M',
      label: '1M'
    },
    {
      value: '3M',
      label: '3M'
    },
    {
      value: '6M',
      label: '6M'
    },
    {
      value: '1Yr',
      label: '1Yr'
    }
  ]

  let frequencyTimeframe = [
    {
      value: '1',
      label: '1Y'
    },
    {
      value: '3',
      label: '3Y'
    },
    {
      value: '5',
      label: '5Y'
    },
    {
      value: '10',
      label: '10Y'
    }
  ]

  const clearDateIcon = <IoCloseCircle color="#FFF"></IoCloseCircle>;
  function dateFormat2(date: any) {
    var currentDate = new Date(date)
    const day = String(currentDate.getDate()).padStart(2, '0');
    const month = String(currentDate.getMonth() + 1).padStart(2, '0'); // Months are 0-based
    const year = currentDate.getFullYear();
    return year + "-" + month + "-" + day;
  }
  function dateFormat1(date: any) {
    var currentDate = new Date(date)
    const day = String(currentDate.getDate()).padStart(2, '0');
    const month = String(currentDate.getMonth() + 1).padStart(2, '0'); // Months are 0-based
    const year = currentDate.getFullYear() - 3;
    return year + "-" + month + "-" + day;
  }

  function dateFormatTimeframe(date: any, years: any) {
    var currentDate = new Date(date)
    const day = String(currentDate.getDate()).padStart(2, '0');
    const month = String(currentDate.getMonth() + 1).padStart(2, '0'); // Months are 0-based
    const year = currentDate.getFullYear() - years;
    return year + "-" + month + "-" + day;
  }


  const [currentData, setCurrentData] = useState<any>({});

  // currentData.PriorityRiskClass = 'B-III - Relatively High Interest Rate Risk and Moderate Credit Risk';
  let riskClassData = currentData?.PriorityRiskClass?.split('-');
  let creditRisk = riskClassData?.[0]?.trim();
  let creditIntrestRateRisk = riskClassData?.[1]?.trim();

  console.log(riskClassData, 'creditRisk');
  console.log(creditIntrestRateRisk, 'creditIntrestRateRisk');



  let getRollingAlphaDate = addMonths(new Date(RollingToDate), -3);
  let fromDateRollingAlpha = dateFormat(getRollingAlphaDate)

  let indate = new Date(details?.inception_date);
  let inceptionDate = indate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const [isOpen, setIsOpen] = useState(false);
  let [activeTabFactorProfile, setActiveTabFactorProfile] = useState<any>("1");

  let [activeTabRollingAlphaMonthly, setActiveTabRollingAlphaMonthly] = useState<any>("3M");
  let [filterRollingAlphaMonthly, setFilterRollingAlphaMonthly] = useState<any>({ 'fromDate': fromDateRollingAlpha, 'toDate': pastDate, 'id': fundDetail.id, 'name': fundDetail.name, 'schemeISIN': fundDetail.schemeISIN });

  let [activeTabRollingAlphaQuarterly, setActiveTabRollingAlphaQuarterly] = useState<any>("3M");
  let [filterRollingAlphaQuarterly, setFilterRollingAlphaQuarterly] = useState<any>({ 'fromDate': fromDateRollingAlpha, 'toDate': pastDate, 'id': fundDetail.id, 'name': fundDetail.name, 'schemeISIN': fundDetail.schemeISIN });

  let [activeTabRollingAlphaHalfYearly, setActiveTabRollingAlphaHalfYearly] = useState<any>("3M");
  let [filterRollingAlphaHalfYearly, setFilterRollingAlphaHalfYearly] = useState<any>({ 'fromDate': fromDateRollingAlpha, 'toDate': pastDate, 'id': fundDetail.id, 'name': fundDetail.name, 'schemeISIN': fundDetail.schemeISIN });

  let [activeTabRollingAlphaYearly, setActiveTabRollingAlphaYearly] = useState<any>("3M");
  let [filterRollingAlphaYearly, setFilterRollingAlphaYearly] = useState<any>({ 'fromDate': fromDateRollingAlpha, 'toDate': pastDate, 'id': fundDetail.id, 'name': fundDetail.name, 'schemeISIN': fundDetail.schemeISIN });

  const [rollingAlphaMonthlyArr, setRollingAlphaMonthlyArr] = useState<any>({});
  const [rollingAlphaQuarterlyArr, setRollingAlphaQuarterlyArr] = useState<any>({});
  const [rollingAlphaHalfYearlyArr, setRollingAlphaHalfYearlyArr] = useState<any>({});
  const [taxationOthersArr, setTaxationOthersArr] = useState<any>();

  const [rollingAlphaYearlyArr, setRollingAlphaYearlyArr] = useState<any>({});

  const [loaderAlphaMonthly, setLoaderAlphaMonthly] = useState(false);
  const [loaderAlphaQuarterly, setLoaderAlphaQuarterly] = useState(false);
  const [loaderAlphaHalfYearly, setLoaderAlphaHalfYearly] = useState(false);
  const [loaderAlphaYearly, setLoaderAlphaYearly] = useState(false);


  // const chartColor2 = ["#895A34", "#A93C14", "#96C132", "#C4B99E", "#D79225", "#8F2011", "#BB9D6C", "#53903E", "#D4670E", "#F2D100"];
  // const chColorHoldings = ["#D63F38", "#7d2105", "#f89256", "#fe6e73", "#69ae34", "#08aad2", "#8c8c94"];
  const chartColor2 = ["#ceeef4", "#84d4e4", "#53c3d9", "#09a9c8", "#0787a0", "#056578", "#044450", "#03333c",
    "#808f9e", "#334c64", "#4d6277", "#1a3550", "#001f3d", "#001931", "#001325", "#000912",
    "#a9fce0", "#6ffacc", "#59c8a3", "#43967a", "#387d66", "#214b3d", "#163229", "#0b1914",
    "#cce0f5", "#99c2eb", "#3385d6", "#66a3e0", "#0066cc", "#0052a3", "#003d7a", "#002952",
    "#e2f8fa", "#c4f0f5", "#a7e9f1", "#6cdae7", "#56aeb9", "#41838b", "#2b575c", "#162c2e"];
  const chColorHoldings = ["#D63F38", "#7d2105", "#f89256", "#fe6e73", "#69ae34", "#08aad2", "#8c8c94"];
  let exit_load_Arr: any;
  const [peopledata, setPeopledata] = useState<any>([]);
  const [performancePeopledata, setPerformancePeopledata] = useState<any>([]);
  const [trailingReturns, setTrailingReturns] = useState<any>({});
  const [rollingReturnsArr, setRollingReturnsArr] = useState<any>([]);
  const [rollingReturnsMaxMin, setRollingReturnsMaxMin] = useState<any>({});
  const [rollingReturnsSummary, setRollingReturnsSummary] = useState<any>({});
  const [rollingReturnsChartType, setRollingReturnsChartType] = useState<'timeSeries' | 'distribution'>('timeSeries');

  const [calendarReturns, setCalendarReturns] = useState<any>({});
  const [catCalendarReturns, setCatCalendarReturns] = useState<any>({});
  const [topHoldingData, setTopHoldingData] = useState<any>([])
  const [holdingData, setHoldingData] = useState<any>([])
  const [holdingEquityData, setHoldingEquityData] = useState<any>([])
  const [holdingDebtData, setHoldingDebtData] = useState<any>([])
  const [holdingCashData, setHoldingCashData] = useState<any>([])
  const [holdingOthersData, setHoldingOthersData] = useState<any>([])


  const [sectorAllocation, setSectorAllocation] = useState<any>([])
  const [sectorClassification, setSectorClassification] = useState<any>([])
  const [assetAllocation, setAssetAllocation] = useState<any>([])
  const [peerData, setPeerData] = useState<any>([])
  const [factorProfileData, setFactorProfileData] = useState<any>({})
  const [factorProfile3YData, setFactorProfile3YData] = useState<any>({})
  const [schemeRatingData, setSchemeRatingData] = useState<any>({})

  const SECTOR_GROUPS = {
    Cyclical: ['Basic Materials', 'Consumer Cyclical', 'Financial Services', 'Real Estate'],
    Sensitive: ['Communication Services', 'Energy', 'Industrials', 'Technology'],
    Defensive: ['Consumer Defensive', 'Healthcare', 'Utilities']
  };

  const creditRatings = ['SOV', 'AAA', 'AA', 'A', 'UNRATED']; // Ignore "null" row

  // const months1 = ['January 2025', 'February 2025', 'March 2025'];


  // Determine the actual min and max changes for independent scaling
  const { minChange, maxChange } = useMemo(() => {
    if (!peerData.length) {
      return { minChange: 0, maxChange: 0 };
    }
    const changes = peerData.map((fund: any) => fund.scheme_performances[0].NavChangePercentage);
    const min = Math.min(...changes);
    const max = Math.max(...changes);

    return { minChange: min, maxChange: max };
  }, [peerData]);

  // --- Define color variables once ---
  const neutralColor = [255, 255, 255]; // White for 0% change

  // These should be your "darkest" desired colors
  // Adjust these RGB values to your preference for the most saturated/darkest green and red
  const positiveColor = [0, 100, 0];   // Dark Green
  const negativeColor = [178, 34, 34]; // Firebrick red (distinctly red, but not black)

  // Exponent for non-linear color scaling (e.g., 0.5 for square root, 1 for linear)
  // A value < 1 makes smaller changes more prominent (get color faster).
  // A value of 1 is linear. A value > 1 makes larger changes more prominent (gets color slower initially).
  const colorExponent = 0.5; // Adjusted slightly, try 0.4 or 0.6 as well

  const getCardColorClass = (changePercentage: any) => {
    let change = parseFloat(changePercentage);
    // Handle cases where there's no range (all funds have 0 change or only one fund)
    if (maxChange === 0 && minChange === 0) {
      return `rgb(${neutralColor[0]}, ${neutralColor[1]}, ${neutralColor[2]})`;
    }

    const interpolateRGB = (color1: any, color2: any, ratio: any) => {
      const r = Math.round(color1[0] * (1 - ratio) + color2[0] * ratio);
      const g = Math.round(color1[1] * (1 - ratio) + color2[1] * ratio);
      const b = Math.round(color1[2] * (1 - ratio) + color2[2] * ratio);
      return `rgb(${r}, ${g}, ${b})`;
    };

    let effectiveRatio;

    if (change > 0) {
      // Scale positive changes: 0 to maxChange maps to 0 to 1 ratio
      // Ensure maxChange is not 0 for cases where all funds are negative or 0
      const linearRatio = maxChange === 0 ? 0 : change / maxChange;
      effectiveRatio = Math.pow(linearRatio, colorExponent);
      return interpolateRGB(neutralColor, positiveColor, effectiveRatio);
    } else if (change < 0) {
      // Scale negative changes: 0 to minChange (absolute) maps to 0 to 1 ratio
      // Ensure minChange is not 0 for cases where all funds are positive or 0
      const linearRatio = minChange === 0 ? 0 : Math.abs(change) / Math.abs(minChange);
      effectiveRatio = Math.pow(linearRatio, colorExponent);
      return interpolateRGB(neutralColor, negativeColor, effectiveRatio);
    } else {
      // Exactly 0
      return `rgb(${neutralColor[0]}, ${neutralColor[1]}, ${neutralColor[2]})`;
    }
  };


  const months1 = Object.keys(holdingEquityData);

  const monthsHoldingEquityData = holdingEquityData?.[0]
    ? Object.keys(holdingEquityData[0])
      .filter(key => key.includes("Weightage"))
      .map(key => key.replace(" Weightage", ""))
    : [];

  const months = Object.keys(holdingData);
  const monthsAllocation = Object.keys(assetAllocation);

  // Get a unique set of all stock names from all months
  const uniqueStockNames = Array.from(
    new Set(
      months.flatMap(month => holdingData[month as keyof typeof holdingData].map((item: { name: string }) => item.name))
    )
  );



  // Helper to get data for a stock in a given month
  const getStockData = (month: string, name: string) => {
    const stock = holdingData[month as keyof typeof holdingData]?.find((item: { name: string; portfolio_weighting: number; shares: number }) => item.name === name);

    return stock ? { portfolio_weighting: stock.portfolio_weighting, shares: stock.shares } : null;
  };

  const [toggleWeightage1, setToggleWeightage1] = useState('')
  const [toggleWeightage2, setToggleWeightage2] = useState('')
  const [toggleWeightage3, setToggleWeightage3] = useState('')
  const [toggleWeightage4, setToggleWeightage4] = useState('')
  const [toggleShares1, setToggleShares1] = useState('')
  const [toggleShares2, setToggleShares2] = useState('')
  const [toggleShares3, setToggleShares3] = useState('')
  const [toggleShares4, setToggleShares4] = useState('')
  const [activeSort, setActiveSort] = useState('')




  const setToggleBtn = async (order: any, col: any) => {
    let monthsWeightage1 = ''
    let monthsShares1 = ''
    let monthsWeightage2 = ''
    let monthsShares2 = ''
    let monthsWeightage3 = ''
    let monthsShares3 = ''
    let monthsWeightage4 = ''
    let monthsShares4 = ''
    let i = 1
    monthsHoldingEquityData.forEach(month => {
      if (i === 1) {
        monthsWeightage1 = `${month} Weightage`
        monthsShares1 = `${month} Shares`
      } else if (i === 2) {
        monthsWeightage2 = `${month} Weightage`
        monthsShares2 = `${month} Shares`
      } else if (i === 3) {
        monthsWeightage3 = `${month} Weightage`
        monthsShares3 = `${month} Shares`
      } else if (i === 4) {
        monthsWeightage4 = `${month} Weightage`
        monthsShares4 = `${month} Shares`
      }
      i++;
    });



    resetColumns()
    setActiveSort(col)

    let ascOrder = 'asc'
    let descOrder = 'desc'
    if (col == monthsWeightage1) {
      (order == '') ? setToggleWeightage1(ascOrder) : (order == ascOrder) ? setToggleWeightage1(descOrder) : setToggleWeightage1('')
    }
    if (col == monthsShares1) {
      (order == '') ? setToggleShares1(ascOrder) : (order == ascOrder) ? setToggleShares1(descOrder) : setToggleShares1('')
    }
    if (col == monthsWeightage2) {
      (order == '') ? setToggleWeightage2(ascOrder) : (order == ascOrder) ? setToggleWeightage2(descOrder) : setToggleWeightage2('')
    }
    if (col == monthsShares2) {
      (order == '') ? setToggleShares2(ascOrder) : (order == ascOrder) ? setToggleShares2(descOrder) : setToggleShares2('')
    }
    if (col == monthsWeightage3) {
      (order == '') ? setToggleWeightage3(ascOrder) : (order == ascOrder) ? setToggleWeightage3(descOrder) : setToggleWeightage3('')
    }
    if (col == monthsShares3) {
      (order == '') ? setToggleShares3(ascOrder) : (order == ascOrder) ? setToggleShares3(descOrder) : setToggleShares3('')
    }
    if (col == monthsWeightage4) {
      (order == '') ? setToggleWeightage4(ascOrder) : (order == ascOrder) ? setToggleWeightage4(descOrder) : setToggleWeightage4('')
    }
    if (col == monthsShares4) {
      (order == '') ? setToggleShares4(ascOrder) : (order == ascOrder) ? setToggleShares4(descOrder) : setToggleShares4('')
    }
    var key: any = col;
    var obj: any = {
      ISIN: fundDetail.schemeISIN,
      scheme_type: fundDetail.scheme_type,
      DetailHoldingType: 'EQUITY'
    };
    if (order == '') {
      // obj[key] = 'ASC';
      obj.OrderByColumn = key
      obj.SortOrder = 'ASC';

    } else if (order == 'asc') {
      obj.OrderByColumn = key
      obj.SortOrder = 'DESC';

    } else if (order == 'desc') {
      obj.OrderByColumn = ''
      obj.SortOrder = '';
    }

    getPortfolioHoldingEquity(obj)


  }

  const resetColumns = async () => {
    setToggleWeightage1('')
    setToggleWeightage2('')
    setToggleWeightage3('')
    setToggleWeightage4('')
    setToggleShares1('')
    setToggleShares2('')
    setToggleShares3('')
    setToggleShares4('')
    setActiveSort('')
  }

  const monthsHoldingDebtData = holdingDebtData?.[0]
    ? Object.keys(holdingDebtData[0])
      .filter(key => key.includes("Weightage"))
      .map(key => key.replace(" Weightage", ""))
    : [];
  const [toggleWeightage1Debt, setToggleWeightage1Debt] = useState('')
  const [toggleWeightage2Debt, setToggleWeightage2Debt] = useState('')
  const [toggleWeightage3Debt, setToggleWeightage3Debt] = useState('')
  const [toggleWeightage4Debt, setToggleWeightage4Debt] = useState('')
  const [toggleShares1Debt, setToggleShares1Debt] = useState('')
  const [toggleShares2Debt, setToggleShares2Debt] = useState('')
  const [toggleShares3Debt, setToggleShares3Debt] = useState('')
  const [toggleShares4Debt, setToggleShares4Debt] = useState('')
  const [activeSortDebt, setActiveSortDebt] = useState('')

  const setToggleBtnDebt = async (order: any, col: any) => {
    let monthsWeightage1Debt = ''
    let monthsShares1Debt = ''
    let monthsWeightage2Debt = ''
    let monthsShares2Debt = ''
    let monthsWeightage3Debt = ''
    let monthsShares3Debt = ''
    let monthsWeightage4Debt = ''
    let monthsShares4Debt = ''
    let i = 1
    monthsHoldingDebtData.forEach(month => {
      if (i === 1) {
        monthsWeightage1Debt = `${month} Weightage`
        monthsShares1Debt = `${month} Shares`
      } else if (i === 2) {
        monthsWeightage2Debt = `${month} Weightage`
        monthsShares2Debt = `${month} Shares`
      } else if (i === 3) {
        monthsWeightage3Debt = `${month} Weightage`
        monthsShares3Debt = `${month} Shares`
      } else if (i === 4) {
        monthsWeightage4Debt = `${month} Weightage`
        monthsShares4Debt = `${month} Shares`
      }
      i++;
    });



    resetColumnsDebt()
    setActiveSortDebt(col)

    let ascOrder = 'asc'
    let descOrder = 'desc'
    if (col == monthsWeightage1Debt) {
      (order == '') ? setToggleWeightage1Debt(ascOrder) : (order == ascOrder) ? setToggleWeightage1Debt(descOrder) : setToggleWeightage1Debt('')
    }
    if (col == monthsShares1Debt) {
      (order == '') ? setToggleShares1Debt(ascOrder) : (order == ascOrder) ? setToggleShares1Debt(descOrder) : setToggleShares1Debt('')
    }
    if (col == monthsWeightage2Debt) {
      (order == '') ? setToggleWeightage2Debt(ascOrder) : (order == ascOrder) ? setToggleWeightage2Debt(descOrder) : setToggleWeightage2Debt('')
    }
    if (col == monthsShares2Debt) {
      (order == '') ? setToggleShares2Debt(ascOrder) : (order == ascOrder) ? setToggleShares2Debt(descOrder) : setToggleShares2Debt('')
    }
    if (col == monthsWeightage3Debt) {
      (order == '') ? setToggleWeightage3Debt(ascOrder) : (order == ascOrder) ? setToggleWeightage3Debt(descOrder) : setToggleWeightage3Debt('')
    }
    if (col == monthsShares3Debt) {
      (order == '') ? setToggleShares3Debt(ascOrder) : (order == ascOrder) ? setToggleShares3Debt(descOrder) : setToggleShares3Debt('')
    }
    if (col == monthsWeightage4Debt) {
      (order == '') ? setToggleWeightage4Debt(ascOrder) : (order == ascOrder) ? setToggleWeightage4Debt(descOrder) : setToggleWeightage4Debt('')
    }
    if (col == monthsShares4Debt) {
      (order == '') ? setToggleShares4Debt(ascOrder) : (order == ascOrder) ? setToggleShares4Debt(descOrder) : setToggleShares4Debt('')
    }
    var key: any = col;
    var obj: any = {
      ISIN: fundDetail.schemeISIN,
      scheme_type: fundDetail.scheme_type,
      DetailHoldingType: 'DEBT'
    };
    if (order == '') {
      // obj[key] = 'ASC';
      obj.OrderByColumn = key
      obj.SortOrder = 'ASC';

    } else if (order == 'asc') {
      obj.OrderByColumn = key
      obj.SortOrder = 'DESC';

    } else if (order == 'desc') {
      obj.OrderByColumn = ''
      obj.SortOrder = '';
    }

    getPortfolioHoldingDebt(obj)


  }

  const resetColumnsDebt = async () => {
    setToggleWeightage1Debt('')
    setToggleWeightage2Debt('')
    setToggleWeightage3Debt('')
    setToggleWeightage4Debt('')
    setToggleShares1Debt('')
    setToggleShares2Debt('')
    setToggleShares3Debt('')
    setToggleShares4Debt('')
    setActiveSortDebt('')
  }


  const monthsHoldingCashData = holdingCashData?.[0]
    ? Object.keys(holdingCashData[0])
      .filter(key => key.includes("Weightage"))
      .map(key => key.replace(" Weightage", ""))
    : [];

  const [toggleWeightage1Cash, setToggleWeightage1Cash] = useState('')
  const [toggleWeightage2Cash, setToggleWeightage2Cash] = useState('')
  const [toggleWeightage3Cash, setToggleWeightage3Cash] = useState('')
  const [toggleWeightage4Cash, setToggleWeightage4Cash] = useState('')
  const [toggleShares1Cash, setToggleShares1Cash] = useState('')
  const [toggleShares2Cash, setToggleShares2Cash] = useState('')
  const [toggleShares3Cash, setToggleShares3Cash] = useState('')
  const [toggleShares4Cash, setToggleShares4Cash] = useState('')
  const [activeSortCash, setActiveSortCash] = useState('')

  const setToggleBtnCash = async (order: any, col: any) => {
    let monthsWeightage1Cash = ''
    let monthsShares1Cash = ''
    let monthsWeightage2Cash = ''
    let monthsShares2Cash = ''
    let monthsWeightage3Cash = ''
    let monthsShares3Cash = ''
    let monthsWeightage4Cash = ''
    let monthsShares4Cash = ''
    let i = 1
    monthsHoldingCashData.forEach(month => {
      if (i === 1) {
        monthsWeightage1Cash = `${month} Weightage`
        monthsShares1Cash = `${month} Shares`
      } else if (i === 2) {
        monthsWeightage2Cash = `${month} Weightage`
        monthsShares2Cash = `${month} Shares`
      } else if (i === 3) {
        monthsWeightage3Cash = `${month} Weightage`
        monthsShares3Cash = `${month} Shares`
      } else if (i === 4) {
        monthsWeightage4Cash = `${month} Weightage`
        monthsShares4Cash = `${month} Shares`
      }
      i++;
    });



    resetColumnsCash()
    setActiveSortCash(col)

    let ascOrder = 'asc'
    let descOrder = 'desc'
    if (col == monthsWeightage1Cash) {
      (order == '') ? setToggleWeightage1Cash(ascOrder) : (order == ascOrder) ? setToggleWeightage1Cash(descOrder) : setToggleWeightage1Cash('')
    }
    if (col == monthsShares1Cash) {
      (order == '') ? setToggleShares1Cash(ascOrder) : (order == ascOrder) ? setToggleShares1Cash(descOrder) : setToggleShares1Cash('')
    }
    if (col == monthsWeightage2Cash) {
      (order == '') ? setToggleWeightage2Cash(ascOrder) : (order == ascOrder) ? setToggleWeightage2Cash(descOrder) : setToggleWeightage2Cash('')
    }
    if (col == monthsShares2Cash) {
      (order == '') ? setToggleShares2Cash(ascOrder) : (order == ascOrder) ? setToggleShares2Cash(descOrder) : setToggleShares2Cash('')
    }
    if (col == monthsWeightage3Cash) {
      (order == '') ? setToggleWeightage3Cash(ascOrder) : (order == ascOrder) ? setToggleWeightage3Cash(descOrder) : setToggleWeightage3Cash('')
    }
    if (col == monthsShares3Cash) {
      (order == '') ? setToggleShares3Cash(ascOrder) : (order == ascOrder) ? setToggleShares3Cash(descOrder) : setToggleShares3Cash('')
    }
    if (col == monthsWeightage4Cash) {
      (order == '') ? setToggleWeightage4Cash(ascOrder) : (order == ascOrder) ? setToggleWeightage4Cash(descOrder) : setToggleWeightage4Cash('')
    }
    if (col == monthsShares4Cash) {
      (order == '') ? setToggleShares4Cash(ascOrder) : (order == ascOrder) ? setToggleShares4Cash(descOrder) : setToggleShares4Cash('')
    }
    var key: any = col;
    var obj: any = {
      ISIN: fundDetail.schemeISIN,
      scheme_type: fundDetail.scheme_type,
      DetailHoldingType: 'CASH'
    };
    if (order == '') {
      // obj[key] = 'ASC';
      obj.OrderByColumn = key
      obj.SortOrder = 'ASC';

    } else if (order == 'asc') {
      obj.OrderByColumn = key
      obj.SortOrder = 'DESC';

    } else if (order == 'desc') {
      obj.OrderByColumn = ''
      obj.SortOrder = '';
    }

    getPortfolioHoldingCash(obj)


  }

  const resetColumnsCash = async () => {
    setToggleWeightage1Cash('')
    setToggleWeightage2Cash('')
    setToggleWeightage3Cash('')
    setToggleWeightage4Cash('')
    setToggleShares1Cash('')
    setToggleShares2Cash('')
    setToggleShares3Cash('')
    setToggleShares4Cash('')
    setActiveSortCash('')
  }


  const monthsHoldingOthersData = holdingOthersData?.[0]
    ? Object.keys(holdingOthersData[0])
      .filter(key => key.includes("Weightage"))
      .map(key => key.replace(" Weightage", ""))
    : [];

  // Cascading fallback logic for months
  const getAvailableMonths = () => {
    if (monthsHoldingEquityData && monthsHoldingEquityData.length > 0) {
      return monthsHoldingEquityData;
    } else if (monthsHoldingDebtData && monthsHoldingDebtData.length > 0) {
      return monthsHoldingDebtData;
    } else if (monthsHoldingCashData && monthsHoldingCashData.length > 0) {
      return monthsHoldingCashData;
    } else if (monthsHoldingOthersData && monthsHoldingOthersData.length > 0) {
      return monthsHoldingOthersData;
    }
    return [];
  };

  const availableMonths = getAvailableMonths();

  // Function to filter out rows with all empty data
  const filterRowsWithData = (data: any[], months: string[]) => {
    return data.filter((item: any) => {
      // Check if any month has actual data (not null, undefined, or empty)
      return months.some(month =>
        (item[`${month} Weightage`] !== null &&
          item[`${month} Weightage`] !== undefined &&
          item[`${month} Weightage`] !== '') ||
        (item[`${month} Shares`] !== null &&
          item[`${month} Shares`] !== undefined &&
          item[`${month} Shares`] !== '')
      );
    });
  };

  // Filter data to remove rows with all dashes
  const filteredHoldingEquityData = holdingEquityData ? filterRowsWithData(holdingEquityData, availableMonths) : [];
  const filteredHoldingDebtData = holdingDebtData ? filterRowsWithData(holdingDebtData, availableMonths) : [];
  const filteredHoldingCashData = holdingCashData ? filterRowsWithData(holdingCashData, availableMonths) : [];
  const filteredHoldingOthersData = holdingOthersData ? filterRowsWithData(holdingOthersData, availableMonths) : [];
  const [toggleWeightage1Others, setToggleWeightage1Others] = useState('')
  const [toggleWeightage2Others, setToggleWeightage2Others] = useState('')
  const [toggleWeightage3Others, setToggleWeightage3Others] = useState('')
  const [toggleWeightage4Others, setToggleWeightage4Others] = useState('')
  const [toggleShares1Others, setToggleShares1Others] = useState('')
  const [toggleShares2Others, setToggleShares2Others] = useState('')
  const [toggleShares3Others, setToggleShares3Others] = useState('')
  const [toggleShares4Others, setToggleShares4Others] = useState('')
  const [activeSortOthers, setActiveSortOthers] = useState('')

  const setToggleBtnOthers = async (order: any, col: any) => {
    let monthsWeightage1Others = ''
    let monthsShares1Others = ''
    let monthsWeightage2Others = ''
    let monthsShares2Others = ''
    let monthsWeightage3Others = ''
    let monthsShares3Others = ''
    let monthsWeightage4Others = ''
    let monthsShares4Others = ''
    let i = 1
    monthsHoldingOthersData.forEach(month => {
      if (i === 1) {
        monthsWeightage1Others = `${month} Weightage`
        monthsShares1Others = `${month} Shares`
      } else if (i === 2) {
        monthsWeightage2Others = `${month} Weightage`
        monthsShares2Others = `${month} Shares`
      } else if (i === 3) {
        monthsWeightage3Others = `${month} Weightage`
        monthsShares3Others = `${month} Shares`
      } else if (i === 4) {
        monthsWeightage4Others = `${month} Weightage`
        monthsShares4Others = `${month} Shares`
      }
      i++;
    });



    resetColumnsOthers()
    setActiveSortOthers(col)

    let ascOrder = 'asc'
    let descOrder = 'desc'
    if (col == monthsWeightage1Others) {
      (order == '') ? setToggleWeightage1Others(ascOrder) : (order == ascOrder) ? setToggleWeightage1Others(descOrder) : setToggleWeightage1Others('')
    }
    if (col == monthsShares1Others) {
      (order == '') ? setToggleShares1Others(ascOrder) : (order == ascOrder) ? setToggleShares1Others(descOrder) : setToggleShares1Others('')
    }
    if (col == monthsWeightage2Others) {
      (order == '') ? setToggleWeightage2Others(ascOrder) : (order == ascOrder) ? setToggleWeightage2Others(descOrder) : setToggleWeightage2Others('')
    }
    if (col == monthsShares2Others) {
      (order == '') ? setToggleShares2Others(ascOrder) : (order == ascOrder) ? setToggleShares2Others(descOrder) : setToggleShares2Others('')
    }
    if (col == monthsWeightage3Others) {
      (order == '') ? setToggleWeightage3Others(ascOrder) : (order == ascOrder) ? setToggleWeightage3Others(descOrder) : setToggleWeightage3Others('')
    }
    if (col == monthsShares3Others) {
      (order == '') ? setToggleShares3Others(ascOrder) : (order == ascOrder) ? setToggleShares3Others(descOrder) : setToggleShares3Others('')
    }
    if (col == monthsWeightage4Others) {
      (order == '') ? setToggleWeightage4Others(ascOrder) : (order == ascOrder) ? setToggleWeightage4Others(descOrder) : setToggleWeightage4Others('')
    }
    if (col == monthsShares4Others) {
      (order == '') ? setToggleShares4Others(ascOrder) : (order == ascOrder) ? setToggleShares4Others(descOrder) : setToggleShares4Others('')
    }
    var key: any = col;
    var obj: any = {
      ISIN: fundDetail.schemeISIN,
      scheme_type: fundDetail.scheme_type,
      DetailHoldingType: 'OTHERS'
    };
    if (order == '') {
      // obj[key] = 'ASC';
      obj.OrderByColumn = key
      obj.SortOrder = 'ASC';

    } else if (order == 'asc') {
      obj.OrderByColumn = key
      obj.SortOrder = 'DESC';

    } else if (order == 'desc') {
      obj.OrderByColumn = ''
      obj.SortOrder = '';
    }

    getPortfolioHoldingOthers(obj)


  }

  const resetColumnsOthers = async () => {
    setToggleWeightage1Others('')
    setToggleWeightage2Others('')
    setToggleWeightage3Others('')
    setToggleWeightage4Others('')
    setToggleShares1Others('')
    setToggleShares2Others('')
    setToggleShares3Others('')
    setToggleShares4Others('')
    setActiveSortOthers('')
  }
  // Rolling Returns

  const onChangeDateRolling: DatePickerProps['onChange'] = (date, dateString) => {
    if (!date) {
      return
    }
    setFormRolling({
      ...formRolling, RollingDateSelect: dateFormat2(date.toDate())
    })
  };

  const onChangetoDateRolling: DatePickerProps['onChange'] = (date, dateString) => {
    if (!date) {
      return
    }
    setFormRolling({
      ...formRolling, RollingToDate: dateFormat2(date.toDate())
    })
  };

  const onChangeFreqncyRolling = (value: any) => {
    setFrequencyValueRolling(value)
  };

  const onChangeFreqncyTimeframe = (value: any) => {
    setFrequencyValueTimeframe(value)

    let dateval = dateFormatTimeframe(RollingToDate, value)

    let RollingFromDate = dateFormat2(dateval)


    setFormRolling({
      ...formRolling, RollingDateSelect: RollingFromDate, RollingToDate: RollingToDate
    })
  };

  const goSubmitRolling = () => {
    setErrRolling({})
    let errorMsg: any = {}


    if (!formRolling.RollingDateSelect) {
      errorMsg.RollingDateSelect = 'Select start date'
    }
    if (!formRolling.RollingToDate) {
      errorMsg.RollingToDate = 'Select end date'
    }
    if (
      formRolling.RollingDateSelect &&
      formRolling.RollingToDate &&
      new Date(formRolling.RollingDateSelect) > new Date(formRolling.RollingToDate)
    ) {
      errorMsg.dateRange = 'Start Date cannot be greater than End Date';
      showToast("error", "Start Date cannot be greater than End Date");
      return;
    }

    setErrRolling({
      ...errorMsg
    })
    console.log(errorMsg)
    if (Object.keys(errorMsg).length > 0) {
      return
    }



    getDataRolling()

  }




  const getDataRolling = async () => {
    try {
      setLoader(true);
      setIsDisabledRolling(true)
      const schemeObj = {
        id: fundDetail.id,
        schemeISIN: fundDetail.schemeISIN,
        schemeName: fundDetail.name
      }


      const filterObj = {
        frequencyValueRolling: frequencyValueRolling,
        frequencyValueTimeframe: frequencyValueTimeframe,
        dateSelect: formRolling.RollingDateSelect,
        toDate: formRolling.RollingToDate
      }
      let obj = {
        'SchemeArr': schemeObj,
        'filter': filterObj,
      }

      // setSipGraphData([])

      const returnData = await getRollingComparision(obj);

      // Validate the response data - check for any available data structure
      const apiData = returnData?.data?.data || returnData?.data || returnData;

      if (!apiData || (!apiData.frequencyData && !apiData.distributionData && !apiData.RollingReturnsArr)) {
        console.warn('No rolling returns data received');
        setIsDisabledRolling(true);
        setLoader(false);
        return;
      }

      // Extract CAGR values from available data sources
      let cagrValues: number[] = [];
      if (apiData.RollingReturnsArr && apiData.RollingReturnsArr.length > 0) {
        cagrValues = apiData.RollingReturnsArr.map((item: any) => parseFloat(item[1]));
      } else if (apiData.frequencyData && apiData.frequencyData.length > 0) {
        // Create synthetic data from frequency distribution for chart
        cagrValues = [];
        apiData.frequencyData.forEach(([value, count]: [number, number]) => {
          for (let i = 0; i < count; i++) {
            cagrValues.push(value);
          }
        });
      }

      // Use API provided min/max or calculate from data
      let minCAGR, maxCAGR;
      if (apiData?.chartData?.minValue && apiData?.chartData?.maxValue) {
        minCAGR = Math.floor(apiData.chartData.minValue / 10) * 10;
        maxCAGR = Math.ceil(apiData.chartData.maxValue / 10) * 10;
      } else if (cagrValues.length > 0) {
        minCAGR = Math.floor(Math.min(...cagrValues) / 10) * 10;
        maxCAGR = Math.ceil(Math.max(...cagrValues) / 10) * 10;
      } else {
        minCAGR = 0;
        maxCAGR = 100;
      }

      setRollingReturnsMaxMin({ "min": minCAGR, "max": maxCAGR })
      setIsDisabledRolling(false)

      // Set rolling returns array - use existing data or create from frequency data
      if (apiData?.RollingReturnsArr) {
        setRollingReturnsArr(apiData.RollingReturnsArr);
      } else if (apiData?.frequencyData) {
        // Create time series data from frequency data for chart display
        const syntheticData = apiData.frequencyData.map(([value, count]: [number, number], index: number) => [
          `Period ${index + 1}`, value
        ]);
        setRollingReturnsArr(syntheticData);
      }

      // Use API provided statistics or calculate fallbacks
      const enhancedSummary = {
        ...apiData?.summaryData,
        // Use API data if available, otherwise use calculated values
        average: apiData?.summaryStats?.average || (cagrValues.reduce((sum: number, val: number) => sum + val, 0) / cagrValues.length).toFixed(2),
        median: apiData?.summaryStats?.median || 'N/A',
        max: apiData?.summaryStats?.maximum || Math.max(...cagrValues).toFixed(2),
        min: apiData?.summaryStats?.minimum || Math.min(...cagrValues).toFixed(2),
        standardDeviation: apiData?.summaryStats?.standardDeviation || 'N/A',
        totalObservations: apiData?.summaryStats?.totalObservations || cagrValues.length,
        range: apiData?.summaryStats?.range || (Math.max(...cagrValues) - Math.min(...cagrValues)).toFixed(2),
        // Performance stats from API
        bestPeriod: apiData?.performanceStats?.bestPeriod || null,
        worstPeriod: apiData?.performanceStats?.worstPeriod || null,
        positiveReturns: apiData?.performanceStats?.periodsAboveZero?.description || 'N/A',
        returnsAbove5: apiData?.performanceStats?.periodsAbove5Percent?.description || 'N/A',
        returnsAbove10: apiData?.performanceStats?.periodsAbove10Percent?.description || 'N/A',
        // Distribution data
        distributionData: apiData?.distributionData || [],
        frequencyData: apiData?.frequencyData || []
      };

      setRollingReturnsSummary(enhancedSummary)
      setLoader(false);

    } catch (error) {
      console.error('Error fetching rolling returns data:', error);
      setIsDisabledRolling(true)
      setLoader(false);
    }
  }


  // Rolling Returns end
  // SWP

  const onChangeSWPAmount = (e: any) => {

    setFormSWP({
      ...formSWP, [e.target.name]: e.target.value
    })

  }

  const onChangeWithdrawalAmount = (e: any) => {
    setFormSWP({
      ...formSWP, [e.target.name]: e.target.value
    })

  }

  const onChangeDateSWP: DatePickerProps['onChange'] = (date, dateString) => {
    if (!date) {
      return
    }
    setFormSWP({
      ...formSWP, swpDateSelect: dateFormat2(date.toDate())
    })
  };

  // const onChangeDateSWP: DatePickerProps['onChange'] = (date, dateString) => {
  //   if (!date) {
  //     return
  //   }
  //   setFormRolling({
  //     ...formSWP, swpDateSelect: dateFormat2(date.toDate())
  //   })
  // };

  const onChangetoDateSWP: DatePickerProps['onChange'] = (date, dateString) => {

    if (!date) {
      return
    }
    setFormSWP({
      ...formSWP, swpToDate: dateFormat2(date.toDate())
    })
  };

  const onChangeFreqncySWP = (value: any) => {
    setFrequencyValueSWP(value)
  };


  const goSWPSubmit = () => {
    setErrSWP({})
    let errorMsg: any = {}

    if (!formSWP.LumsumAmount) {
      errorMsg.LumsumAmount = 'Enter Lumsum Amount'
    }
    if (!formSWP.WithdrawalAmount) {
      errorMsg.WithdrawalAmount = 'Enter Withdrawal Amount'
    }
    if (!formSWP.swpDateSelect) {
      errorMsg.swpDateSelect = 'Select start date'
    }
    if (!formSWP.swpToDate) {
      errorMsg.swpToDate = 'Select end date'
    }
    if (
      formSWP.swpDateSelect &&
      formSWP.swpToDate &&
      new Date(formSWP.swpDateSelect) > new Date(formSWP.swpToDate)
    ) {
      errorMsg.dateRange = 'Start Date cannot be greater than End Date';
      showToast("error", "Start Date cannot be greater than End Date");
      return;
    }

    if (
      formSWP.LumsumAmount &&
      formSWP.WithdrawalAmount &&
      formSWP.WithdrawalAmount > formSWP.LumsumAmount
    ) {
      errorMsg.amountRange = 'Withdrawal Amount cannot be greater than Lumsum Amount';
      showToast("error", "Withdrawal Amount cannot be greater than Lumsum Amount");
      return;
    }

    setErrSWP({
      ...errorMsg
    })
    console.log(errorMsg)
    if (Object.keys(errorMsg).length > 0) {
      return
    }



    getDataSWP()

  }

  const getDataSWP = async () => {
    try {
      // setLoader(true);
      setIsDisabledSWP(true)

      const schemeObj = {
        id: fundDetail.id,
        schemeISIN: fundDetail.schemeISIN,
        schemeName: fundDetail.name

      }

      setMinMaxDate({ minDate: form?.sipDateSelect, maxDate: form?.sipToDate })

      // ({ LumsumAmount: 1000,WithdrawalAmount : 1000 ,swpDateSelect: pastDate, swpToDate: sipToDate })

      const filterObj = {
        LumsumAmount: formSWP.LumsumAmount,
        WithdrawalAmount: formSWP.WithdrawalAmount,
        dateSelect: formSWP.swpDateSelect,
        frequency: frequencyValueSWP,
        toDate: formSWP.swpToDate
      }
      let obj = {
        'SchemeArr': schemeObj,
        'filter': filterObj,
      }

      // setSipGraphData([])

      const data = await getSWPComparision(obj);



      if (data.data) {
        setIsDisabledSWP(false)
        if (data.data.data.swptperformance[0]?.Message) {
          return showToast(
            "error",
            `${data.data.data.swptperformance[0]?.Message} `
          );
        } else {
          setSwpGraphData(data.data.data.swptperformance)
          setSwpData(data?.data?.data);
        }

      }
    } catch (error) {
      setIsDisabledSWP(false)
      // setLoader(false);
    }
  }


  const PerformanceChartSWP: echarts.EChartsOption =
  {
    tooltip: {
      trigger: "axis",
      formatter: function (params: any) {
        let date = new Date(params?.[0]?.axisValueLabel);
        var formattedDate = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        var output = '<div style="margin-bottom: 5px;">Date: ' + formattedDate + '</div>';
        output += '<table width="100%">';
        for (let i = 0; i < swpSeriesDataArray.length; i++) {

          const value: any = (params[i]?.data) ? parseFloat(params[i].data[1])?.toFixed(2) : 'NaN';
          const value1: any = (params[i]?.data) ? parseFloat(params[i].data[2])?.toFixed(2) : 'NaN';
          if (value !== 'NaN') {
            output += `<tr>
                  <td><span style="display:inline-block;margin-right:4px;border-radius:10px;width:12px;height:12px;border:2px solid ${params[i]?.color};background-color:#FFF;"></span></td>
                  <td>Balance Amount : </td>
                  <td class="text-end text-bold tabular-nums"><strong>${value}</strong></td>
                  </tr>
                  <tr>
                  <td><span style="display:inline-block;margin-right:4px;border-radius:10px;width:12px;height:12px;border:2px solid ${params[i]?.color};background-color:#FFF;"></span></td>
                  <td>Cash Out : </td>
                  <td class="text-end text-bold tabular-nums"><strong>${value1}</strong></td>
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
      // borderRadius: 20,
      textStyle: {
        // color: "white",
        fontSize: 12
      }
    },
    legend: {
      textStyle: {
        color: "rgba(255, 255, 255, 1)"
      },
      itemStyle: {
        borderWidth: 1,
        borderColor: "#FFF"
      },
      data: legendArraySwp
    },
    Animation: true,
    animationDuration: 1000,
    grid: {
      left: "8%",
      right: "4%",
    },
    dataZoom: [
      {
        type: 'slider',
        // start: 0,
        // end: 100
      },
    ],
    xAxis: [
      {
        type: "time",
        boundaryGap: [0, 0],
        min: formSWP.swpDateSelect,
        max: formSWP.swpToDate,
        minInterval: 1,

        axisLabel: {
          formatter: `${activeTab == 'threeYear' || activeTab == 'fiveYear' || activeTab == 'tenYear' || activeTab == 'Max' ? "{MMM}-{yyyy}" : "{dd}-{MMM}"} `,
          rotate: 0,
        },
        splitLine: {
          show: false
        },
      },
    ],
    yAxis: [
      {
        type: "value",
        boundaryGap: [0, '100%'],
        min: swpData.minBalance?.toFixed(0),
        max: swpData.maxBalance?.toFixed(0),
        splitLine: {
          show: true,
          lineStyle: {
            color: "rgba(255, 255, 255, 0.05)"
          }
        }
      },
    ],
    series: [],
    // media: [
    //   {
    //     query: {
    //       maxWidth: 576
    //     },
    //     option: {
    //       grid: {
    //         left: "15%",
    //           bottom: "30%",
    //         //   containLabel: true,
    //       },
    //       yAxis: {
    //         axisLabel: {
    //           width: "100",
    //         },
    //       },
    //       xAxis: {
    //         axisLabel: { rotate: 45 }
    //       },
    //     }
    //   },
    //   {
    //     option: {
    //       yAxis: {
    //         axisLabel: {
    //           width: "100%",
    //         },
    //       },
    //     }
    //   }
    // ]
  }


  const setSeriasData1 = useMemo(() => {
    setSwpSeriesDataArray([])
    let colors = ["#8010E8", "#E753AF", '#A446BB', '#EA7879', '#4ABFD9']

    const seriesDataArraySwp = []
    const legendArraySwp = []
    let investedAmountAarray = []
    for (const [index, item] of swpGraphData.entries()) {
      if (seriesDataArraySwp.length == 0) {
        investedAmountAarray = item.map((item: any) => {
          return [item.TransactionDate, item.RemainingBalance, item.CashOut]
        })
        legendArraySwp.push("Balance Amount")
        seriesDataArraySwp.push({
          name: "Balance Amount",
          type: "line",
          showSymbol: false,
          smooth: true,
          areaStyle: {
            opacity: 0,
          },
          lineStyle: {
            width: 2
          },
          data: investedAmountAarray,
          color: "#0a5195"
        })
      }
      // const schemeData = item.map((item: any) => {
      //   return [item.TransactionDate, item.RemainingBalance]
      // })
      // legendArraySwp.push(fundDetail.name)

      // const obj = {
      //   name: fundDetail.name,
      //   type: "line",
      //   showSymbol: false,
      //   smooth: true,
      //   areaStyle: {
      //     opacity: 0,
      //   },
      //   lineStyle: {
      //     width: 2
      //   },
      //   data: schemeData,
      //   color: colors[index]
      // }
      // seriesDataArraySwp.push(obj)
    }
    setSwpSeriesDataArray(seriesDataArraySwp)
    setLegendArraySwp(legendArraySwp)
  }, [swpGraphData])

  useEffect(() => {
    if (chartRefSwp.current) {
      let instance: any = chartRefSwp.current.getEchartsInstance();
      instance.setOption({
        series: swpSeriesDataArray,
      }, {
        replaceMerge: ['series']
      })
    }

  }, [swpSeriesDataArray])
  // SWP end



  //Sip tab

  const onChangeSipAmount = (e: any) => {
    setForm({
      ...form, [e.target.name]: e.target.value
    })

  }

  const onChangeDate: DatePickerProps['onChange'] = (date, dateString) => {
    if (!date) {
      return
    }
    setForm({
      ...form, sipDateSelect: dateFormat2(date.toDate())
    })
  };
  const onChangetoDate: DatePickerProps['onChange'] = (date, dateString) => {
    if (!date) {
      return
    }
    setForm({
      ...form, sipToDate: dateFormat2(date.toDate())
    })
  };
  const onChangeFreqncy = (value: any) => {
    setFrequencyValue(value)
  };
  const PerformanceChart: echarts.EChartsOption =
  {
    tooltip: {
      trigger: "axis",
      formatter: function (params: any) {
        let date = new Date(params?.[0]?.axisValueLabel);
        var formattedDate = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        var output = '<div style="margin-bottom: 5px;">Date: ' + formattedDate + '</div>';
        output += '<table width="100%">';
        for (let i = 0; i < sipSeriesDataArray.length; i++) {
          const value: any = (params[i]?.data) ? parseFloat(params[i].data[1])?.toFixed(2) : 'NaN';
          if (value !== 'NaN') {
            output += `<tr>
                  <td><span style="display:inline-block;margin-right:4px;border-radius:10px;width:12px;height:12px;border:2px solid ${params[i]?.color};background-color:#FFF;"></span></td>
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
      // borderRadius: 20,
      textStyle: {
        // color: "white",
        fontSize: 12
      }
    },
    legend: {
      textStyle: {
        color: "rgba(255, 255, 255, 1)"
      },
      itemStyle: {
        borderWidth: 1,
        borderColor: "#FFF"
      },
      data: legendArray
    },
    Animation: true,
    animationDuration: 1000,
    grid: {
      left: "8%",
      right: "4%",
    },
    dataZoom: [
      {
        type: 'slider',
        start: 0,
        end: 100
      },
    ],
    xAxis: [
      {
        type: "time",
        boundaryGap: [0, 0],
        min: minMaxDate?.minDate,
        max: minMaxDate?.maxDate,
        minInterval: 1,
        axisLabel: {
          formatter: `${activeTab == 'threeYear' || activeTab == 'fiveYear' || activeTab == 'tenYear' || activeTab == 'Max' ? "{MMM}-{yyyy}" : "{dd}-{MMM}"} `,
          rotate: 0,
        },
        splitLine: {
          show: false
        },
      },
    ],
    yAxis: [
      {
        type: "value",
        boundaryGap: [0, '100%'],
        min: sipData.getMinValue?.toFixed(0),
        max: sipData.getMaxValue?.toFixed(0),
        splitLine: {
          show: true,
          lineStyle: {
            color: "rgba(255, 255, 255, 0.05)"
          }
        }
      },
    ],
    series: [],
    // media: [
    //   {
    //     query: {
    //       maxWidth: 576
    //     },
    //     option: {
    //       grid: {
    //           bottom: "30%",
    //         //   containLabel: true,
    //       },
    //       yAxis: {
    //         axisLabel: {
    //           width: "100",
    //         },
    //       },
    //       xAxis: {
    //         axisLabel: { rotate: 45 }
    //       },
    //     }
    //   },
    //   {
    //     option: {
    //       yAxis: {
    //         axisLabel: {
    //           width: "100%",
    //         },
    //       },
    //     }
    //   }
    // ]
  }
  useEffect(() => {
    if (chartRef.current) {
      let instance: any = chartRef.current.getEchartsInstance();
      instance.setOption({
        series: sipSeriesDataArray,
      }, {
        replaceMerge: ['series']
      })
    }

  }, [sipSeriesDataArray])
  const goSipSubmit = () => {
    setErr({})
    let errorMsg: any = {}
    if (!form.SIPAmount) {
      errorMsg.SIPAmount = 'Enter SIP Amount'

    }
    if (!form.sipDateSelect) {
      errorMsg.sipDateSelect = 'Select start date'
    }
    if (!form.sipToDate) {
      errorMsg.sipToDate = 'Select end date'
    }
    if (
      form.sipDateSelect &&
      form.sipToDate &&
      new Date(form.sipDateSelect) > new Date(form.sipToDate)
    ) {
      errorMsg.dateRange = 'Start Date cannot be greater than End Date';
      showToast("error", "Start Date cannot be greater than End Date");
      return;
    }
    setErr({
      ...errorMsg
    })
    console.log(errorMsg)
    if (Object.keys(errorMsg).length > 0) {
      return
    }

    getData()

  }
  const getData = async () => {
    try {
      // setLoader(true);
      setIsDisabledSIP(true)

      const schemeObj = {
        id: fundDetail.id,
        schemeISIN: fundDetail.schemeISIN,
        schemeName: fundDetail.name

      }

      setMinMaxDate({ minDate: form?.sipDateSelect, maxDate: form?.sipToDate })


      const filterObj = {
        SIPAmount: form.SIPAmount,
        dateSelect: form.sipDateSelect,
        frequency: frequencyValue,
        toDate: form.sipToDate
      }
      let obj = {
        'SchemeArr': [schemeObj],
        'filter': filterObj,
      }
      // setIsDisabled(true)
      setSipGraphData([])
      const dataSIPInstances = await getSIPInstanceData(obj);
      if (dataSIPInstances?.data?.data?.DataArr) {
        setSipInstancesData(dataSIPInstances?.data?.data?.DataArr)
      }
      const data = await getSIPComparision(obj);



      if (data.data) {
        setIsDisabledSIP(false)
        // setIsDisabled(false)
        if (data.data.data.lowestDate) {
          setMinMaxDate({ minDate: data.data.data.lowestDate, maxDate: form?.sipToDate })


        }
        setSummuryData(data.data.data.summary)
        setSipGraphData(data.data.data.performance)
        setSipData(data?.data?.data);
        // setLoader(false);
        setSchemeLabel(null)

      }




    } catch (error) {
      // setIsDisabled(false)
      setIsDisabledSIP(false)
      // setLoader(false);
    }
  }
  const setSeriasData = useMemo(() => {
    setSipSeriesDataArray([])
    let colors = ["#8010E8", "#E753AF", '#A446BB', '#EA7879', '#4ABFD9']

    const seriesDataArray = []
    const legendArray = []
    let investedAmountAarray = []
    for (const [index, item] of sipGraphData.entries()) {
      if (seriesDataArray.length == 0) {
        investedAmountAarray = item.data.map((item: any) => {
          return [item.SchemeNavDate, item.SchemeInvestedAmount]
        })
        legendArray.push("Invested Amount")
        seriesDataArray.push({
          name: "Invested Amount",
          type: "line",
          showSymbol: false,
          smooth: true,
          areaStyle: {
            opacity: 0,
          },
          lineStyle: {
            width: 2
          },
          data: investedAmountAarray,
          color: "#0a5195"
        })
      }
      const schemeData = item.data.map((item: any) => {
        return [item.SchemeNavDate, item.SchemeCurrentValue]
      })
      legendArray.push(item.schemeName)

      const obj = {
        name: item.schemeName,
        type: "line",
        showSymbol: false,
        smooth: true,
        areaStyle: {
          opacity: 0,
        },
        lineStyle: {
          width: 2
        },
        data: schemeData,
        color: colors[index]
      }
      seriesDataArray.push(obj)
    }
    setSipSeriesDataArray(seriesDataArray)
    setLegendArray(legendArray)
  }, [sipGraphData])



  const scrollTo = (ref: React.RefObject<HTMLElement>, align: ScrollLogicalPosition = 'start') => {
    if (ref.current) {
      ref.current.scrollIntoView({
        behavior: 'smooth',
        block: align,
      });
    }
  };

  const customStyles = `
  /* Default styling for Ant Design Rate stars */
  .ant-rate-star {
    font-size: 10px;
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

  const categories = peopledata?.map((d: any) => d.name);
  // const seriesData = Peopledata.map((d, index) => ({
  //   name: d.name,
  //   value: [index, d.start, d.end],
  //   itemStyle: {
  //     color: {
  //       type: "linear",
  //       x: 0,
  //       y: 0,
  //       x2: 1,
  //       y2: 0,
  //       colorStops: [
  //         { offset: 0, color: "#ff7e5f" },
  //         { offset: 1, color: "#ff6ec4" },
  //       ],
  //     },
  //   },
  // }));

  const minStart = Math.min(...peopledata.map((p: any) => p.start)) || 0;
  const maxEnd = Math.max(...peopledata.map((p: any) => p.end)) || 0;

  const onChangeTab = (value: any) => {
    let EQUITY = {
      ISIN: fundDetail.schemeISIN,
      scheme_type: fundDetail.scheme_type,
      DetailHoldingType: 'EQUITY',
      OrderByColumn: '',
      SortOrder: '',

    }
    let DEBT = {
      ISIN: fundDetail.schemeISIN,
      scheme_type: fundDetail.scheme_type,
      DetailHoldingType: 'DEBT',
      OrderByColumn: '',
      SortOrder: '',

    }
    let CASH = {
      ISIN: fundDetail.schemeISIN,
      scheme_type: fundDetail.scheme_type,
      DetailHoldingType: 'CASH',
      OrderByColumn: '',
      SortOrder: '',

    }
    let OTHERS = {
      ISIN: fundDetail.schemeISIN,
      scheme_type: fundDetail.scheme_type,
      DetailHoldingType: 'OTHERS',
      OrderByColumn: '',
      SortOrder: '',

    }
    if (value == 'overview' && selectSection != 'overview') {
      getOverviewData()
      getNavGraphData()
    } else if (value == 'portfolio' && selectSection != 'portfolio') {//
      onChangeFactorProfile(1)
      getPortfolioData()
      getPortfolioHoldingEquity(EQUITY)
      getPortfolioHoldingDebt(DEBT)
      getPortfolioHoldingCash(CASH)
      getPortfolioHoldingOthers(OTHERS)
    } else if (value == 'performance' && selectSection != 'performance') {
      // onChangePeriod('threeYear')
      onChangeRollingAlphaMonthly('3M')
      onChangeRollingAlphaQuarterly('3M')
      onChangeRollingAlphaHalfYearly('3M')
      onChangeRollingAlphaYearly('3M')
      getGraphData()
    } else if (value == 'analysis' && selectSection != 'analysis') {
      getAnalysisData()
    } else if (value == 'peercomparison' && selectSection != 'peercomparison') {
      getPeerComparisonData()
    } else if (value == 'calculators' && selectSection != 'calculators') {
      // 

      // getData()
    }


    setSelectSection(value)

  }

  const exit_load_fun = (val: any) => {
    const slabs = val.split('|'); // splits by '|'
    exit_load_Arr = slabs.join('<br/>');
    if (slabs.length > 1) {

      return 'Multiples';
    }
    return val;
  }

  const taxation_others_fun = (val: any) => {
    const slabs = val.split('|'); // splits by '|'
    // exit_load_Arr = slabs.join('<br/>');
    // if (slabs.length > 1) {

    //   return 'Multiples';
    // }
    setTaxationOthersArr(slabs.join('<br/>'))
    // return slabs.join('<br/>')
  }

  const getinXitsRankdColorClass = (changePercent: any) => {
    const change = parseFloat(changePercent);

    if (!changePercent || isNaN(change) || change === 0) {
      return styles.cardWhite;
    }

    if (change == 1) return styles.poor;
    if (change == 2) return styles.fair;
    if (change == 3) return styles.good;
    if (change == 4) return styles.verygood;
    if (change == 5) return styles.excellent;

    return styles.cardRed1;
  };

  const getPeerComparisonData = async () => {
    try {
      setLoaderPeer(true);
      const data = await getPeerComparisonForFundCardList({ scheme_type: fundDetail.scheme_type, selectSubCategory: [fundDetail.scheme_subcategory.id], "sort": { "scheme_performances.Returns3yr": "ASC" } });
      if (data?.data?.data) {
        let peerDataArray: any = []
        setPeerData(data?.data?.data?.rows)
        // forEach(data?.data?.data?.rows, (value: any, key: any) => {

        //   let Growth  = 0
        //   if (value?.scheme_historical_navs[0]?.Value) {
        //     // Current NAV - Historical NAV) / Historical NAV) × 100
        //     Growth = (value.scheme_performances[0].Nav - value?.scheme_historical_navs[0]?.Value) / value?.scheme_historical_navs[0]?.Value * 100;
        //   } 
        //   let obj = {
        //     ms_fullname: value.ms_fullname,
        //     Returns3yr: value.scheme_performances[0].Returns3yr,
        //     OverallRating: value.scheme_performances[0].OverallRating ? value.scheme_performances[0].OverallRating : '0',
        //     Nav: value.scheme_performances[0].Nav.toFixed(2),
        //     Nav_old: value.scheme_historical_navs[0]?.Value.toFixed(2),
        //     Growth: Growth.toFixed(2),

        //   }
        //   peerDataArray.push(obj)
        // })

        // setPeerData(peerDataArray)
        setLoaderPeer(false);
      }

    } catch (error) {
      setLoaderPeer(false);
    }
  };
  const getAnalysisData = async () => {
    try {
      let obj = {
        id: fundDetail.id,
        ISIN: fundDetail.schemeISIN,
        subcategory_id: fundDetail.scheme_subcategory.id,
        scheme_type: fundDetail.scheme_type
      }
      const returnData = await getAnalysisDataAll(obj);

      setEquityAnalysi(returnData?.data?.data?.equityAnalysi);
      setRiskRatios(returnData?.data?.data?.riskRatios);
      setRiskAdjustedReturns(returnData?.data?.data?.riskAdjustedReturns);
      setPortfolioMetrics(returnData?.data?.data?.portfolioMetrics);
      setCurrentData(returnData?.data?.data?.currentData);
      setFundamentals(returnData?.data?.data?.fundamentals);
    } catch (error) {
    }
  };

  const getPortfolioHoldingEquity = async (obj: any) => {
    try {

      const returnData = await getPortfolioHoldingEquityData(obj);

      setHoldingEquityData(returnData?.data?.data)

    } catch (error) {
    }
  };

  const getPortfolioHoldingDebt = async (obj: any) => {
    try {

      const returnData = await getPortfolioHoldingEquityData(obj);

      setHoldingDebtData(returnData?.data?.data)

    } catch (error) {
    }
  };

  const getPortfolioHoldingCash = async (obj: any) => {
    try {

      const returnData = await getPortfolioHoldingEquityData(obj);

      setHoldingCashData(returnData?.data?.data)

    } catch (error) {
    }
  };

  const getPortfolioHoldingOthers = async (obj: any) => {
    try {

      const returnData = await getPortfolioHoldingEquityData(obj);

      setHoldingOthersData(returnData?.data?.data)

    } catch (error) {
    }
  };

  const getPortfolioData = async () => {
    try {

      let getMonthDate = addYears(new Date(), 1);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())

      let obj = {
        id: fundDetail.id,
        fromDate: fromDate,
        toDate: toDate,
        ISIN: fundDetail.schemeISIN,
        subcategory_id: fundDetail.scheme_subcategory.id,
        scheme_type: fundDetail.scheme_type,
        categoryid: fundDetail.categoryid
      }


      const returnData = await getPortfolioDataAll(obj);
      let topHoldingsData: any = []

      setHoldingData(returnData?.data?.data.topHoldingData)
      // setHoldingDataDEBT(returnData?.data?.data.topHoldingDataDEBT)
      // setHoldingDataCASH(returnData?.data?.data.topHoldingDataCASH)
      // setHoldingDataOthers(returnData?.data?.data.topHoldingDataOthers)



      setSectorAllocation(returnData?.data?.data.sectorAllcationData)
      setSectorClassification(returnData?.data?.data.sectorClassification)
      setAssetAllocation(returnData?.data?.data.AssetAllocation)

      forEach(returnData?.data?.data.topHoldingData, (value: any, key: any) => {

        let topFive = value?.slice(0, 5).reduce((accumulator: number, item: { portfolio_weighting: number }) => accumulator + item.portfolio_weighting, 0)
        let topTen = value?.slice(6, 10).reduce((accumulator: number, item: { portfolio_weighting: number }) => accumulator + item.portfolio_weighting, 0)
        let Others = (100 - (topFive + topTen))?.toFixed(0)


        let data = [
          {
            value: topFive?.toFixed(0),
            name: "Top 5",
          },
          {
            value: topTen?.toFixed(0),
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
          color: chartColor2,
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
                fontSize: 8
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
                length: 10, // Length of the line from the pie slice
                length2: 1, // Length of the horizontal line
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


        topHoldingsData.push({ name: key, chart: topHoldings })


      })
      // topHoldingsData.sort((a: { name: string }, b: { name: string}) => {
      //   const dateA = new Date(a.name);
      //   const dateB = new Date(b.name);
      //   return dateB.getTime() - dateA.getTime();
      // });
      setTopHoldingData(topHoldingsData)



    } catch (error) {
    }
  };

  const getOverviewData = async () => {
    try {

      let getMonthDate = addYears(new Date(), 1);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())

      let obj = {
        id: fundDetail.id,
        fromDate: fromDate,
        toDate: toDate,
        ISIN: fundDetail.schemeISIN,
        subcategory_id: fundDetail.scheme_subcategory.id,
        schemeName: fundDetail.name,
        scheme_type: fundDetail.scheme_type
      }

      const returnData = await getOverviewDataAll(obj);
      setPeopledata(returnData?.data?.data?.Peopledata)
      setPerformancePeopledata(returnData?.data?.data?.PerformancePeopledata)
      // setSchemeRatingData(returnData?.data?.data?.schemeRatingData || {})
      if (returnData?.data?.data?.MinMaxReturns) {
        let maxNav = returnData?.data?.data?.MinMaxReturns?.maxNav || 0
        let nowNav = details?.scheme_performances?.[0]?.Nav || 0
        let Percentage = ((nowNav) / maxNav) * 100
        setFrom52Week(Percentage - 100);

        setMinMaxReturns(returnData?.data?.data?.MinMaxReturns);
      }
      if (returnData?.data?.data?.currentNav) {
        setCurrentSchemeNav(returnData?.data?.data?.currentNav);
      }

      setTop10HoldingData(returnData?.data?.data?.top10Holdings);
      setRiskReturn(returnData?.data?.data?.riskReturnData);
      setDividendData(returnData?.data?.data?.dividendData);

      setTrailingReturns(returnData?.data?.data?.trailingReturnsArr);

      setCatCalendarReturns(returnData?.data?.data?.catCalendarReturns)
      setCalendarReturns(returnData?.data?.data?.calendarReturns)
      // =================================================
      if (returnData?.data?.data) {
        let element = returnData?.data?.data
        // for await (const element of data.data?.data) {

        let Large_cap = (element?.marketcap?.marketcap_giant + element?.marketcap?.marketcap_large)?.toFixed(2)
        let Small_cap = (element?.marketcap?.marketcap_small + element?.marketcap?.marketcap_micro)?.toFixed(2)
        let Mid_cap = element?.marketcap?.marketcap_mid != null ? element?.marketcap?.marketcap_mid?.toFixed(2) : 0
        let Other = element?.marketcap?.assetalloc_others != null ? element?.marketcap?.assetalloc_others?.toFixed(2) : 0
        let OthersAllo = Number(Large_cap) + Number(Mid_cap) + Number(Small_cap) + Number(Other)


        let Cash = (100 - OthersAllo)?.toFixed(2) || 0;


        let assetalloc: any = [];

        let assetallocData = {};

        if (element?.marketcap) {
          if (Number(Large_cap) > 0) {
            assetalloc.push({
              value: Large_cap,
              name: "Large cap",
            })
          }
          if (Number(Mid_cap) > 0) {
            assetalloc.push({
              value: Mid_cap,
              name: "Mid cap",
            })
          }
          if (Number(Small_cap) > 0) {
            assetalloc.push({
              value: Small_cap,
              name: "Small cap",
            })
          }
          if (Number(Other) > 0) {
            assetalloc.push({
              value: Other,
              name: "Other",
            })
          }
          if (Number(Cash) > 0) {
            assetalloc.push({
              value: Cash,
              name: "Cash",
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
              orient: "vertical",
              // left: 'left',
              top: "5%",
              left: "left",
              // bottom: "1%",
              data: ["Large cap", "Mid cap", "Small cap", "Other", "Cash"],
              // data: legendNamesMF,
              textStyle: {
                color: "rgba(255, 255, 255, 1)"
              }
            },
            color: chartColor2,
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
                radius: '80%',
                center: ["50%", "50%"],
                selectedMode: 'single',
                //avoidLabelOverlap: false,
                data: assetalloc,
                itemStyle: {
                  emphasis: {
                    shadowBlur: 10,
                    shadowOffsetX: 0,
                    shadowColor: "rgba(0, 0, 0, 0.5)",
                  },
                },
                label: {
                  formatter: "{d}%",
                  //position: "inside",
                  position: "outside",
                  show: true,
                  color: "#FFFFFF",
                  fontSize: 8
                },
                emphasis: {
                  itemStyle: {
                    shadowBlur: 10,
                    shadowOffsetX: 0,
                    shadowColor: "rgba(255, 255, 255, 1)",
                  },
                },
                labelLine: {
                  show: true, // Enable label lines
                  length: 10, // Length of the line from the pie slice
                  length2: 1, // Length of the horizontal line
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
        setChartAssetallocData(assetallocData)

        let sectorAlloc: any = [];
        let sectorAllocData = {};
        let sectorAllocName: any = [];
        let sector1 = returnData?.data?.data?.sectorAllcationData
        // let sector = Object.fromEntries(sector1).sort(([, a], [, b]) => (b as number) - (a as number));
        const sector = Object.fromEntries(Object.entries(sector1).sort(([, a], [, b]) => (b as number) - (a as number)));
        let i = 0
        let Others: number = 0
        let Others1 = 0
        for (const key in sector) {
          if (Object.prototype.hasOwnProperty.call(sector, key)) {
            const element = sector[key];
            if (Number(element) > 0) {
              if (key != null && key != undefined && key != 'null' && key != 'undefined' && key != '') {
                if (i < 5) {
                  Others1 += Number(element)
                  sectorAllocName.push(key)
                  sectorAlloc.push({
                    value: (element as number)?.toFixed(2),
                    name: key,
                  })

                } else {
                  // Others1 += Number(element)
                  Others += Number(element)
                }

              }

            }
          }
          i++;
        }
        if (Others1 != 100) {

          Others = (100 - Others1)
        } else if (Others1 >= 100) {
          Others = 0
        }
        if (Others > 0) {
          sectorAllocName.push("Others")
          sectorAlloc.push({
            value: Others?.toFixed(2),
            name: "Others",
          })
        }

        sectorAllocData = {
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
            type: 'scroll',
            orient: "vertical",
            // left: 'left',
            top: "5%",
            right: 'right',
            // bottom: "1%",
            data: sectorAllocName,
            // data: legendNamesMF,
            textStyle: {
              color: "rgba(255, 255, 255, 1)"
            }
          },
          color: chartColor2,
          series: [
            {
              name: "Sector Allocation",
              type: "pie",
              animationTypeUpdate: "transition",
              animationDuration: 650,
              animationDurationUpdate: 1500,
              animationEasing: "cubicOut",
              startAngle: 45,
              clockwise: true,
              radius: '80%',
              center: ["50%", "50%"],
              selectedMode: 'single',
              //avoidLabelOverlap: false,
              data: sectorAlloc,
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
                fontSize: 8
              },
              emphasis: {
                itemStyle: {
                  shadowBlur: 10,
                  shadowOffsetX: 0,
                  shadowColor: "rgba(255, 255, 255, 1)",
                },
              },
              labelLine: {
                show: true, // Enable label lines
                length: 10, // Length of the line from the pie slice
                length2: 1, // Length of the horizontal line
                lineStyle: {
                  color: "rgba(255, 255, 255, 1)",
                  width: 1,
                  type: "solid",
                }
              },
              colorBy: "data"
            },
          ],
          // media: [
          //   {
          //     query: {
          //       maxWidth: 576
          //     },
          //     option: {
          //       legend: {
          //         type: "plain",
          //         width: "100%",
          //         orient: "horizontal",
          //         top: "0%",
          //         left: "0%",
          //         textStyle: {
          //           color: "#ffffff"
          //         },
          //       },
          //       series: [
          //         {
          //           height: 200,
          //           top: 80,
          //         },
          //       ],
          //     }
          //   },
          //   {
          //     option: {
          //       yAxis: {
          //         axisLabel: {
          //           width: "100%",
          //         },
          //       },
          //     }
          //   }
          // ]
        };

        setChartSectorAssetallocData(sectorAllocData)
      }
    } catch (error) {
    }
  };




  const PeopleOption = {
    tooltip: {
      formatter: (params: any) => {
        const { name, value } = params;
        return `
        
       ${value[1]} - ${value[2]}`;
      },
    },
    grid: {
      left: 150,
      right: 50,
      top: 20,
      bottom: 40,
    },
    xAxis: {
      type: "value",
      min: minStart, // e.g. 2000
      max: maxEnd,   // e.g. 2025
      axisLine: { lineStyle: { color: "#888" } },
      axisLabel: {
        color: "#ccc",
        formatter: (val: number) => `${val}`, // no commas
        interval: 0
      },
      splitLine: { lineStyle: { color: "#444" } },
      interval: 1
    },
    yAxis: {
      type: "category",
      data: categories,
      axisLine: { lineStyle: { color: "#888" } },
      axisLabel: {
        color: "#ccc",
        overflow: "break"
      },
    },
    series: [
      {
        type: "custom",
        renderItem: (params: any, api: any) => {
          const categoryIndex = api.value(0);
          const start = api.coord([api.value(1), categoryIndex]);
          const end = api.coord([api.value(2), categoryIndex]);
          const barHeight = 22;
          const barWidth = end[0] - start[0];

          const rectShape = {
            x: start[0],
            y: start[1] - barHeight / 2,
            width: barWidth,
            height: barHeight,
            r: 8, // rounded corners
          };

          return {
            type: "group",
            children: [
              {
                type: "rect",
                shape: rectShape,
                style: api.style(),
                styleEmphasis: { opacity: 0.9 },
              },
              {
                type: "text",
                // style: {
                //   text: api.value(3),
                //   x: start[0] + 10,
                //   y: start[1],
                //   fill: "#fff",
                //   verticalAlign: "middle",
                //   font: "12px sans-serif",
                // },
              },
            ],
          };
        },
        encode: {
          x: [1, 2],
          y: 0,
        },
        data: peopledata?.map((d: any, index: number) => ({
          name: d.name,
          value: [index, d.start, d.end, d.name],
          itemStyle: {
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 1,
              y2: 0,
              colorStops: [
                { offset: 0, color: "#09a9c8" },
                { offset: 1, color: "#09a9c8" },
              ],
            },
          },
        })),
      },
    ],
    // media: [
    //   {
    //     query: {
    //       maxWidth: 576
    //     },
    //     option: {
    //       grid: {
    //         left: 70,
    //         right: 20,
    //       },
    //       yAxis: {
    //         axisLabel: {
    //           width: "70",
    //         },
    //       },
    //     }
    //   },
    //   {
    //     option: {
    //       yAxis: {
    //         axisLabel: {
    //           width: "100%",
    //         },
    //       },
    //     }
    //   }
    // ]
  };


  const onChangeFactorProfile = async (value: any) => {
    setActiveTabFactorProfile(value)
    let data = {
      id: fundDetail.id,
      schemeISIN: fundDetail.schemeISIN,
      subcategory_id: fundDetail.scheme_subcategory.id,
      years: value,
      scheme_type: fundDetail.scheme_type
    }

    const returnData = await getFactorProfileData(data);
    let data1Y =
    {
      'Performance': { 'max': 0, 'min': 0, 'val': 0, 'catVal': 0 },
      'Risk/Return': { 'max': 0, 'min': 0, 'val': 0, 'catVal': 0 },
      'Risk': { 'max': 0, 'min': 0, 'val': 0, 'catVal': 0 },
      'Consistency': { 'max': 0, 'min': 0, 'val': 0, 'catVal': 0 },
    }
    let data3Y =
    {
      'Performance': { 'max': 0, 'min': 0, 'val': 0, 'catVal': 0 },
      'Risk/Return': { 'max': 0, 'min': 0, 'val': 0, 'catVal': 0 },
      'Risk': { 'max': 0, 'min': 0, 'val': 0, 'catVal': 0 },
      'Consistency': { 'max': 0, 'min': 0, 'val': 0, 'catVal': 0 },
    }
    if (returnData?.data?.data?.factorProfileVal) {
      let factorProfileVal = returnData?.data?.data?.factorProfileVal
      let factorProfileCat = returnData?.data?.data?.factorProfileCat?.[0]

      data1Y =
      {
        'Performance': { 'max': (factorProfileCat?.highestPerformance1Yr + 1), 'min': (factorProfileCat?.lowestPerformance1Yr - 1), 'val': factorProfileVal?.Performance1Yr, 'catVal': factorProfileCat?.AVGPerformance1Yr },
        'Risk/Return': { 'max': (factorProfileCat?.highestRiskReturn1Yr + 1), 'min': (factorProfileCat?.lowestRiskReturn1Yr - 1), 'val': factorProfileVal?.RiskReturn1Yr, 'catVal': factorProfileCat?.AVGRiskReturn1Yr },
        'Risk': { 'max': (factorProfileCat?.highestRisk1Yr + 1), 'min': (factorProfileCat?.lowestRisk1Yr - 1), 'val': factorProfileVal?.Risk1Yr, 'catVal': factorProfileCat?.AVGRisk1Yr },
        'Consistency': { 'max': (factorProfileCat?.highestConsistency1Yr + 1), 'min': (factorProfileCat?.lowestConsistency1Yr - 1), 'val': factorProfileVal?.Consistency1Yr, 'catVal': factorProfileCat?.AVGConsistency1Yr },

      }
      data3Y =
      {
        'Performance': { 'max': (factorProfileCat?.highestPerformance3Yr + 1), 'min': (factorProfileCat?.lowestPerformance3Yr - 1), 'val': factorProfileVal?.Performance3Yr, 'catVal': factorProfileCat?.AVGPerformance3Yr },
        'Risk/Return': { 'max': (factorProfileCat?.highestRiskReturn3Yr + 1), 'min': (factorProfileCat?.lowestRiskReturn3Yr - 1), 'val': factorProfileVal?.RiskReturn3Yr, 'catVal': factorProfileCat?.AVGRiskReturn3Yr },
        'Risk': { 'max': (factorProfileCat?.highestRisk3Yr + 1), 'min': (factorProfileCat?.lowestRisk3Yr - 1), 'val': factorProfileVal?.Risk3Yr, 'catVal': factorProfileCat?.AVGRisk3Yr },
        'Consistency': { 'max': (factorProfileCat?.highestConsistency3Yr + 1), 'min': (factorProfileCat?.lowestConsistency3Yr - 1), 'val': factorProfileVal?.Consistency3Yr, 'catVal': factorProfileCat?.AVGConsistency3Yr },
      }



      setFactorProfileData(data1Y)
      setFactorProfile3YData(data3Y)
    }



    // if (value == '1Y') {
    //   let getMonthDate = addYears(new Date(), 1);
    //   let fromDate = dateFormat(getMonthDate)
    //   let toDate = dateFormat(new Date())
    //   setFilterRollingAlphaMonthly({ 'fromDate': fromDate, 'toDate': toDate  })
    // }
  }

  const optionRollingAlphaMonthly = {
    tooltip: {
      trigger: "axis",
      // backgroundColor: '#0f4053',
      // borderColor: '#09A9C8',
      // borderWidth: 1,
      // textStyle: {
      //   color: '#ffffff'
      // },
      formatter: function (params: any) {
        let date = new Date(params?.[0]?.axisValueLabel);
        var formattedDate = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        var output = 'Date: ' + formattedDate + '<br/>';
        output += '<table width="100%">';
        let loop = 0;
        if (rollingAlphaMonthlyArr?.findRollingAlpha?.length > 0) {
          loop = loop + 1
        }
        if (rollingAlphaMonthlyArr?.maxFindRollingAlpha.length > 0) {
          loop = loop + 1
        }
        if (rollingAlphaMonthlyArr?.minFindRollingAlpha.length > 0) {
          loop = loop + 1
        }


        for (let i = 0; i < loop; i++) {
          const value: any = (params[i]?.data) ? parseFloat(params[i].data[1])?.toFixed(2) : 'NaN';
          if (value !== 'NaN') {
            output += `<tr>
                <td>${params[i].marker}</td>
                <td>${params[i].seriesName}</td>
                <td class="text-end text-bold tabular-nums"><strong> : ${value}</strong></td>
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
      data: ["Monthly Alpha", "Max (Category)", "Min (Category)"],
    },
    Animation: true,
    animationDuration: 1000,
    grid: {
      left: "6%",
      right: "4%",
      bottom: "15%",
      containLabel: true,
    },
    dataZoom: [
      {
        type: 'slider',
        bottom: '5%',
        height: 30,
        // start: 0,
        // end: 100
      },
    ],
    xAxis: [
      {
        type: "time",
        boundaryGap: false,
        // min: filterRollingAlphaMonthly.fromDate,
        // max: filterRollingAlphaMonthly.toDate,
        hideOverlap: true,
        minInterval: 1,
        maxInterval: `${activeTabRollingAlphaMonthly == '3M' || activeTabRollingAlphaMonthly == '6M' ? 3600 * 1000 * 24 * 20 : activeTabRollingAlphaMonthly == '1Y' || activeTabRollingAlphaMonthly == '2Y' || activeTabRollingAlphaMonthly == '3Y' || activeTabRollingAlphaMonthly == '5Y' ? 'year' : ''}`,
        axisLabel: {
          formatter: `${activeTabRollingAlphaMonthly == '3M' || activeTabRollingAlphaMonthly == '6M' ? "{dd}-{MMM}" : "{MMM}-{yyyy}"} `,
          rotate: 45,
          interval: 'auto',
          hideOverlap: true,
          // color: "rgba(255, 255, 255, 1)",
          fontSize: 11,
          margin: 25,
        },
        nameGap: 35,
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
        min: rollingAlphaMonthlyArr?.getMinValue ? Math.round(rollingAlphaMonthlyArr?.getMinValue) - 10 : 0,
        max: rollingAlphaMonthlyArr?.getMaxValue ? Math.round(rollingAlphaMonthlyArr?.getMaxValue) + 10 : 100,
        // max: Math.round(rollingAlphaMonthlyArr?.findRollingAlpha?.getMaxValue),
        // min: (rollingAlphaMonthlyArr?.findRollingAlpha?.getMinValue) ? getFloorRoundValue(Math.round(rollingAlphaMonthlyArr?.findRollingAlpha?.getMinValue), 500) : 0,
        // max: (rollingAlphaMonthlyArr?.findRollingAlpha?.getMaxValue) ? getRoundValue(Math.round(rollingAlphaMonthlyArr?.findRollingAlpha?.getMaxValue), 500) : 0,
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
        name: "Monthly Alpha",
        type: "line",
        // showSymbol: false,
        smooth: true,
        areaStyle: {
        },
        lineStyle: {
          width: 2
        },
        data: rollingAlphaMonthlyArr?.findRollingAlpha,
        color: "#0a5195"
      },
      {
        name: "Max (Category)",
        type: "line",
        // showSymbol: false,
        smooth: true,
        areaStyle: {
          opacity: 0,
        },
        lineStyle: {
          color: '#067593',
          width: 2,
          type: 'dashed'
        },
        data: rollingAlphaMonthlyArr?.maxFindRollingAlpha,
        color: "#067593"
      }
      ,
      {
        name: "Min (Category)",
        type: "line",
        // showSymbol: false,
        smooth: true,
        areaStyle: {
          opacity: 0,
        },
        lineStyle: {
          color: '#09a9c8',
          width: 2,
          type: 'dashed'
        },
        data: rollingAlphaMonthlyArr?.minFindRollingAlpha,
        color: "#09a9c8"
      }
    ],
  };


  const onChangeRollingAlphaMonthly = (value: any) => {
    setActiveTabRollingAlphaMonthly(value)

    if (value == '3M') {

      let getMonthDate1 = addMonths(new Date(), -3);

      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaMonthly({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == '6M') {
      let getMonthDate1 = addMonths(new Date(), -6);
      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaMonthly({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == '1Y') {
      let getMonthDate1 = addYears(new Date(), 1);
      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month

      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaMonthly({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == '2Y') {
      let getMonthDate1 = addYears(new Date(), 2);
      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month

      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaMonthly({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == '3Y') {
      let getMonthDate1 = addYears(new Date(), 3);
      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaMonthly({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == '5Y') {
      let getMonthDate1 = addYears(new Date(), 5);
      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaMonthly({ 'fromDate': fromDate, 'toDate': toDate })
    }
  }

  const getGraphRollingAlphaMonthly = async (filterData: any) => {
    try {
      setLoaderAlphaMonthly(true);
      filterData.id = fundDetail.id;
      filterData.schemeISIN = fundDetail.schemeISIN;
      filterData.name = fundDetail.name;
      filterData.subcategory_id = fundDetail.scheme_subcategory.id;

      const returnData = await getGraphRollingAlphaMonthlyData(filterData);
      if (returnData?.data?.data) {
        setRollingAlphaMonthlyArr(returnData?.data?.data)
      }
      setLoaderAlphaMonthly(false);


    } catch (error) {
      setLoaderAlphaMonthly(false);
    }
  };


  useMemo(async () => {
    await getGraphRollingAlphaMonthly(filterRollingAlphaMonthly)
  }, [filterRollingAlphaMonthly])



  const optionRollingAlphaQuarterly = {
    tooltip: {
      trigger: "axis",
      // backgroundColor: '#0f4053',
      // borderColor: '#09A9C8',
      // borderWidth: 1,
      // textStyle: {
      //   color: '#ffffff'
      // },
      formatter: function (params: any) {
        let date = new Date(params?.[0]?.axisValueLabel);
        var formattedDate = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        var output = 'Date: ' + formattedDate + '<br/>';
        output += '<table width="100%">';
        let loop = 0;
        if (rollingAlphaQuarterlyArr?.findRollingAlpha?.length > 0) {
          loop = loop + 1
        }
        if (rollingAlphaQuarterlyArr?.maxFindRollingAlpha.length > 0) {
          loop = loop + 1
        }
        if (rollingAlphaQuarterlyArr?.minFindRollingAlpha.length > 0) {
          loop = loop + 1
        }


        for (let i = 0; i < loop; i++) {
          const value: any = (params[i]?.data) ? parseFloat(params[i].data[1])?.toFixed(2) : 'NaN';
          if (value !== 'NaN') {
            output += `<tr>
                <td>${params[i].marker}</td>
                <td>${params[i].seriesName}</td>
                <td class="text-end text-bold tabular-nums"><strong> : ${value}</strong></td>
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
      data: ["Quarterly Alpha", "Max (Category)", "Min (Category)"],
    },
    Animation: true,
    animationDuration: 1000,
    grid: {
      left: "6%",
      right: "4%",
      bottom: "15%",
      containLabel: true,
    },
    dataZoom: [
      {
        type: 'slider',
        bottom: '5%',
        height: 30,
        // start: 0,
        // end: 25
      },
    ],
    xAxis: [
      {
        type: "time",
        boundaryGap: false,
        // min: filterRollingAlphaQuarterly.fromDate,
        // max: filterRollingAlphaQuarterly.toDate,
        hideOverlap: true,
        minInterval: 1,
        maxInterval: `${activeTabRollingAlphaQuarterly == '3M' || activeTabRollingAlphaQuarterly == '6M' ? 3600 * 1000 * 24 * 20 : activeTabRollingAlphaQuarterly == '1Y' || activeTabRollingAlphaQuarterly == '2Y' || activeTabRollingAlphaQuarterly == '3Y' || activeTabRollingAlphaQuarterly == '5Y' ? 'year' : ''}`,
        axisLabel: {
          formatter: `${activeTabRollingAlphaQuarterly == '3M' || activeTabRollingAlphaQuarterly == '6M' ? "{dd}-{MMM}" : "{MMM}-{yyyy}"} `,
          rotate: 45,
          interval: 'auto',
          hideOverlap: true,
          fontSize: 11,
          margin: 25,
        },
        nameGap: 35,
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
        min: rollingAlphaQuarterlyArr?.getMinValue ? Math.round(rollingAlphaQuarterlyArr?.getMinValue) - 10 : 0,
        max: rollingAlphaQuarterlyArr?.getMaxValue ? Math.round(rollingAlphaQuarterlyArr?.getMaxValue) + 10 : 100,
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
        name: "Quarterly Alpha",
        type: "line",
        // showSymbol: false,
        smooth: true,
        areaStyle: {
        },
        lineStyle: {
          width: 2
        },
        data: rollingAlphaQuarterlyArr?.findRollingAlpha,
        color: "#0a5195"
      },
      {
        name: "Max (Category)",
        type: "line",
        // showSymbol: false,
        smooth: true,
        areaStyle: {
          opacity: 0,
        },
        lineStyle: {
          color: '#067593',
          width: 2,
          type: 'dashed'
        },
        data: rollingAlphaQuarterlyArr?.maxFindRollingAlpha,
        color: "#067593"
      },
      {
        name: "Min (Category)",
        type: "line",
        // showSymbol: false,
        smooth: true,
        areaStyle: {
          opacity: 0,
        },
        lineStyle: {
          color: '#09a9c8',
          width: 2,
          type: 'dashed'
        },
        data: rollingAlphaQuarterlyArr?.minFindRollingAlpha,
        color: "#09a9c8"
      }
    ],
  };

  const onChangeRollingAlphaQuarterly = (value: any) => {
    setActiveTabRollingAlphaQuarterly(value)

    if (value == '3M') {
      let getMonthDate1 = addMonths(new Date(), -3);
      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaQuarterly({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == '6M') {
      let getMonthDate1 = addMonths(new Date(), -6);
      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaQuarterly({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == '1Y') {
      let getMonthDate1 = addYears(new Date(), 1);
      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaQuarterly({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == '2Y') {
      let getMonthDate1 = addYears(new Date(), 2);
      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaQuarterly({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == '3Y') {
      let getMonthDate1 = addYears(new Date(), 3);
      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaQuarterly({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == '5Y') {
      let getMonthDate1 = addYears(new Date(), 5);
      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaQuarterly({ 'fromDate': fromDate, 'toDate': toDate })
    }
  }

  const getGraphRollingAlphaQuarterly = async (filterData: any) => {
    try {
      setLoaderAlphaQuarterly(true);

      filterData.id = fundDetail.id;
      filterData.schemeISIN = fundDetail.schemeISIN;
      filterData.name = fundDetail.name;
      filterData.subcategory_id = fundDetail.scheme_subcategory.id;


      const returnData = await getGraphRollingAlphaQuarterlyData(filterData);
      setRollingAlphaQuarterlyArr(returnData?.data?.data)
      setLoaderAlphaQuarterly(false);
    } catch (error) {
      setLoaderAlphaQuarterly(false);
    }
  };


  useMemo(async () => {
    await getGraphRollingAlphaQuarterly(filterRollingAlphaQuarterly)
  }, [filterRollingAlphaQuarterly])



  const optionRollingAlphaHalfYearly = {
    tooltip: {
      trigger: "axis",
      formatter: function (params: any) {
        let date = new Date(params?.[0]?.axisValueLabel);
        var formattedDate = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        var output = 'Date: ' + formattedDate + '<br/>';
        output += '<table width="100%">';
        let loop = 0;
        if (rollingAlphaHalfYearlyArr?.findRollingAlpha.length > 0) {
          loop = loop + 1
        }
        if (rollingAlphaHalfYearlyArr?.maxFindRollingAlpha.length > 0) {
          loop = loop + 1
        }
        if (rollingAlphaHalfYearlyArr?.minFindRollingAlpha.length > 0) {
          loop = loop + 1
        }


        for (let i = 0; i < loop; i++) {
          const value: any = (params[i]?.data) ? parseFloat(params[i].data[1])?.toFixed(2) : 'NaN';
          if (value !== 'NaN') {
            output += `<tr>
                  <td>${params[i].marker}</td>
                  <td>${params[i].seriesName}</td>
                  <td class="text-end text-bold tabular-nums"><strong> : ${value}</strong></td>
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
      data: ["Half Yearly Alpha", "Max (Category)", "Min (Category)"],
    },
    Animation: true,
    animationDuration: 1000,
    grid: {
      left: "6%",
      right: "4%",
      bottom: "15%",
      containLabel: true,
    },
    dataZoom: [
      {
        type: 'slider',
        bottom: '5%',
        height: 30,
        // start: 0,
        // end: 25
      },
    ],
    xAxis: [
      {
        type: "time",
        boundaryGap: false,
        // min: filterRollingAlphaHalfYearly.fromDate,
        // max: filterRollingAlphaHalfYearly.toDate,
        hideOverlap: true,
        minInterval: 1,
        maxInterval: `${activeTabRollingAlphaHalfYearly == '3M' || activeTabRollingAlphaHalfYearly == '6M' ? 3600 * 1000 * 24 * 20 : activeTabRollingAlphaHalfYearly == '1Y' || activeTabRollingAlphaHalfYearly == '2Y' || activeTabRollingAlphaHalfYearly == '3Y' || activeTabRollingAlphaHalfYearly == '5Y' ? 'year' : ''}`,
        axisLabel: {
          formatter: `${activeTabRollingAlphaHalfYearly == '3M' || activeTabRollingAlphaHalfYearly == '6M' ? "{dd}-{MMM}" : "{MMM}-{yyyy}"} `,
          rotate: 45,
          interval: 'auto',
          hideOverlap: true,
          fontSize: 11,
          margin: 25,
        },
        nameGap: 35,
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
        min: rollingAlphaHalfYearlyArr?.getMinValue ? Math.round(rollingAlphaHalfYearlyArr?.getMinValue) - 10 : 0,
        max: rollingAlphaHalfYearlyArr?.getMaxValue ? Math.round(rollingAlphaHalfYearlyArr?.getMaxValue) + 10 : 100,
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
        name: "Half Yearly Alpha",
        type: "line",
        // showSymbol: false,
        smooth: true,
        areaStyle: {
        },
        lineStyle: {
          width: 2
        },
        data: rollingAlphaHalfYearlyArr?.findRollingAlpha,
        color: "#0a5195"
      },
      {
        name: "Max (Category)",
        type: "line",
        // showSymbol: false,
        smooth: true,
        areaStyle: {
          opacity: 0,
        },
        lineStyle: {
          color: '#067593',
          width: 2,
          type: 'dashed'
        },
        data: rollingAlphaHalfYearlyArr?.maxFindRollingAlpha,
        color: "#067593"
      },
      {
        name: "Min (Category)",
        type: "line",
        // showSymbol: false,
        smooth: true,
        areaStyle: {
          opacity: 0,
        },
        lineStyle: {
          color: '#09a9c8',
          width: 2,
          type: 'dashed'
        },
        data: rollingAlphaHalfYearlyArr?.minFindRollingAlpha,
        color: "#09a9c8"
      }
    ],
  };

  const onChangeRollingAlphaHalfYearly = (value: any) => {
    setActiveTabRollingAlphaHalfYearly(value)

    if (value == '3M') {
      let getMonthDate1 = addMonths(new Date(), -3);
      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaHalfYearly({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == '6M') {
      let getMonthDate1 = addMonths(new Date(), -6);
      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaHalfYearly({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == '1Y') {
      let getMonthDate1 = addYears(new Date(), 1);
      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaHalfYearly({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == '2Y') {
      let getMonthDate1 = addYears(new Date(), 2);
      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaHalfYearly({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == '3Y') {
      let getMonthDate1 = addYears(new Date(), 3);
      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaHalfYearly({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == '5Y') {
      let getMonthDate1 = addYears(new Date(), 5);
      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaHalfYearly({ 'fromDate': fromDate, 'toDate': toDate })
    }
  }

  const getGraphRollingAlphaHalfYearly = async (filterData: any) => {
    try {
      setLoaderAlphaHalfYearly(true);
      filterData.id = fundDetail.id;
      filterData.schemeISIN = fundDetail.schemeISIN;
      filterData.name = fundDetail.name;
      filterData.subcategory_id = fundDetail.scheme_subcategory.id;

      const returnData = await getGraphRollingAlphaHalfYearlyData(filterData);

      setRollingAlphaHalfYearlyArr(returnData?.data?.data)
      setLoaderAlphaHalfYearly(false);

    } catch (error) {
      setLoaderAlphaHalfYearly(false);
    }
  };


  useMemo(async () => {
    await getGraphRollingAlphaHalfYearly(filterRollingAlphaHalfYearly)
  }, [filterRollingAlphaHalfYearly])



  const optionRollingAlphaYearly = {
    tooltip: {
      trigger: "axis",
      formatter: function (params: any) {
        let date = new Date(params?.[0]?.axisValueLabel);
        var formattedDate = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        var output = 'Date: ' + formattedDate + '<br/>';
        output += '<table width="100%">';
        let loop = 0;
        if (rollingAlphaYearlyArr?.findRollingAlpha.length > 0) {
          loop = loop + 1
        }
        if (rollingAlphaYearlyArr?.maxFindRollingAlpha.length > 0) {
          loop = loop + 1
        }
        if (rollingAlphaYearlyArr?.minFindRollingAlpha.length > 0) {
          loop = loop + 1
        }


        for (let i = 0; i < loop; i++) {
          const value: any = (params[i]?.data) ? parseFloat(params[i].data[1])?.toFixed(2) : 'NaN';
          if (value !== 'NaN') {
            output += `<tr>
                  <td>${params[i].marker}</td>
                  <td>${params[i].seriesName}</td>
                  <td class="text-end text-bold tabular-nums"><strong> : ${value}</strong></td>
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
      data: ["Yearly Alpha", "Max (Category)", "Min (Category)"],
    },
    Animation: true,
    animationDuration: 1000,
    grid: {
      left: "6%",
      right: "4%",
      bottom: "15%",
      containLabel: true,
    },
    dataZoom: [
      {
        type: 'slider',
        bottom: '5%',
        height: 30,
        // start: 0,
        // end: 25
      },
    ],
    xAxis: [
      {
        type: "time",
        boundaryGap: false,
        // min: filterRollingAlphaYearly.fromDate,
        // max: filterRollingAlphaYearly.toDate,
        hideOverlap: true,
        minInterval: 1,
        maxInterval: `${activeTabRollingAlphaYearly == '3M' || activeTabRollingAlphaYearly == '6M' ? 3600 * 1000 * 24 * 20 : activeTabRollingAlphaYearly == '1Y' || activeTabRollingAlphaYearly == '2Y' || activeTabRollingAlphaYearly == '3Y' || activeTabRollingAlphaYearly == '5Y' ? 'year' : ''}`,
        axisLabel: {
          formatter: `${activeTabRollingAlphaYearly == '3M' || activeTabRollingAlphaYearly == '6M' ? "{dd}-{MMM}" : "{MMM}-{yyyy}"} `,
          rotate: 45,
          interval: 'auto',
          hideOverlap: true,
          fontSize: 11,
          margin: 25,
        },
        nameGap: 35,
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
        min: rollingAlphaYearlyArr?.getMinValue ? Math.round(rollingAlphaYearlyArr?.getMinValue) - 10 : 0,
        max: rollingAlphaYearlyArr?.getMaxValue ? Math.round(rollingAlphaYearlyArr?.getMaxValue) + 10 : 100,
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
        name: "Yearly Alpha",
        type: "line",
        // showSymbol: false,
        smooth: true,
        areaStyle: {
        },
        lineStyle: {
          width: 2
        },
        data: rollingAlphaYearlyArr?.findRollingAlpha,
        color: "#0a5195"
      },
      {
        name: "Max (Category)",
        type: "line",
        // showSymbol: false,
        smooth: true,
        areaStyle: {
          opacity: 0,
        },
        lineStyle: {
          color: '#067593',
          width: 2,
          type: 'dashed'
        },
        data: rollingAlphaYearlyArr?.maxFindRollingAlpha,
        color: "#067593"
      },
      {
        name: "Min (Category)",
        type: "line",
        // showSymbol: false,
        smooth: true,
        areaStyle: {
          opacity: 0,
        },
        lineStyle: {
          color: '#09a9c8',
          width: 2,
          type: 'dashed'
        },
        data: rollingAlphaYearlyArr?.minFindRollingAlpha,
        color: "#09a9c8"
      }
    ],
  };

  const onChangeRollingAlphaYearly = (value: any) => {
    setActiveTabRollingAlphaYearly(value)

    if (value == '3M') {
      let getMonthDate1 = addMonths(new Date(), -3);
      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaYearly({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == '6M') {
      let getMonthDate1 = addMonths(new Date(), -6);
      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaYearly({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == '1Y') {
      let getMonthDate1 = addYears(new Date(), 1);
      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaYearly({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == '2Y') {
      let getMonthDate1 = addYears(new Date(), 2);
      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaYearly({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == '3Y') {
      let getMonthDate1 = addYears(new Date(), 3);
      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaYearly({ 'fromDate': fromDate, 'toDate': toDate })
    }
    if (value == '5Y') {
      let getMonthDate1 = addYears(new Date(), 5);
      let getMonthDate = new Date(getMonthDate1.getFullYear(), getMonthDate1.getMonth() + 1, 0); // day 0 = last day of previous month
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date(RollingToDate))
      setFilterRollingAlphaYearly({ 'fromDate': fromDate, 'toDate': toDate })
    }
  }

  const getGraphRollingAlphaYearly = async (filterData: any) => {
    try {
      setLoaderAlphaYearly(true);
      filterData.id = fundDetail.id;
      filterData.schemeISIN = fundDetail.schemeISIN;
      filterData.name = fundDetail.name;
      filterData.subcategory_id = fundDetail.scheme_subcategory.id;

      const returnData = await getGraphRollingAlphaYearlyData(filterData);
      setRollingAlphaYearlyArr(returnData?.data?.data)
      setLoaderAlphaYearly(false);

    } catch (error) {
      setLoaderAlphaYearly(false);
    }
  };


  useMemo(async () => {
    await getGraphRollingAlphaYearly(filterRollingAlphaYearly)
  }, [filterRollingAlphaYearly])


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
        // barWidth: 30,
        barMaxWidth: 30,
        barGap: "0%",
        barCategoryGap: 0
      }]
    };
    return RiskAdjustedPerformanceChart
  }

  const [openAccordion, setOpenAccordion] = useState(null);



  const toggleAccordion = (index: any) => {
    setOpenAccordion(openAccordion === index ? null : index);
  };

  // Historical Performance 3D Bar Chart Start
  // Dynamically import echarts-for-react
  const ReactEcharts = dynamic(() => import("echarts-for-react"), {
    ssr: false,
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      require('echarts-gl');
    }
  }, []);

  const xAxisData = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  const seriesNames = ["Fund", "Category Avg.", "BenchMark"];
  const zAxisMap = {
    "Fund": 0,
    "Category Avg.": 1,
    "BenchMark": 2,
  };

  const Baroption = {
    tooltip: {},
    visualMap: {
      max: 500,
      inRange: {
        color: ['#3398DB', '#57d2f9']
      }
    },
    xAxis3D: {
      type: 'category',
      data: ['1 Month', '3 Month', '6 Month', '1 Year'],
      axisLabel: {
        color: '#fff'
      }
    },
    yAxis3D: {
      type: 'category',
      data: ['Fund', 'Benchmark'],
      axisLabel: {
        color: '#fff'
      }
    },
    zAxis3D: {
      type: 'value',
      axisLabel: {
        color: '#fff'
      }
    },
    grid3D: {
      boxWidth: 200,
      boxDepth: 80,
      light: {
        main: {
          intensity: 1.2,
          shadow: true
        },
        ambient: {
          intensity: 0.3
        }
      },
      viewControl: {
        autoRotate: false,
        projection: 'perspective'
      }
    },
    series: [
      {
        type: 'bar3D',
        data: [
          [0, 0, 300],
          [0, 1, 200],
          [1, 0, 450],
          [1, 1, 300],
          [2, 0, 250],
          [2, 1, 200],
          [3, 0, 400],
          [3, 1, 300]
        ],
        shading: 'lambert',
        label: {
          show: true,
          formatter: '{c}%',
          textStyle: {
            fontSize: 12,
            color: '#fff',
            fontWeight: 'bold'
          }
        },
        itemStyle: {
          color: (_params: any) => {
            return new graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#00c6ff' },
              { offset: 1, color: '#0072ff' },
            ]);
          }
        }
      }
    ]
  };

  // Historical Performance 3D Bar Chart Ebd

  // Data for each investment type
  const data = [
    {
      label: "Equity",
      percentage: "65.8%",
      progressWidth: "65%",
      breakdown: [
        { type: "Large", percentage: "40%", width: "40%" },
        { type: "Mid", percentage: "25.8%", width: "25.8%" },
        { type: "Small", percentage: "25.8%", width: "25.8%" },
      ],
    },
    {
      label: "Debt",
      percentage: "30.04%",
      progressWidth: "30%",
      breakdown: [
        { type: "SOV", percentage: "20%", width: "20%" },
        { type: "AAA", percentage: "10.04%", width: "10.04%" },
        { type: "AA", percentage: "10.04%", width: "10.04%" },
        { type: "A", percentage: "10.04%", width: "10.04%" },
        { type: "Unrated", percentage: "10.04%", width: "10.04%" },
      ],
    },
    {
      label: "Commodities",
      percentage: "1.4%",
      progressWidth: "1.4%",
      breakdown: [
        { type: "Commodities", percentage: "1.4%", width: "1%" },
      ],
    },
    {
      label: "Other",
      percentage: "00.00%",
      progressWidth: "0%",
      breakdown: [
        { type: "OtherGlobal", percentage: "00.00%", width: "0%" },
      ],
    },
    {
      label: "Cash",
      percentage: "2.4%",
      progressWidth: "2.4%",
      breakdown: [
        { type: "Cash", percentage: "2.4%", width: "1.5%" },
      ],
    },
  ];

  const dataMFRation = [
    {
      label: "Alpha",
      progressWidth: "65%",
    },
    {
      label: "Debt",
      percentage: "30.04%",
      progressWidth: "30%",
      breakdown: [
        { type: "SOV", percentage: "20%", width: "20%" },
        { type: "AAA", percentage: "10.04%", width: "10.04%" },
        { type: "AA", percentage: "10.04%", width: "10.04%" },
        { type: "A", percentage: "10.04%", width: "10.04%" },
        { type: "Unrated", percentage: "10.04%", width: "10.04%" },
      ],
    },
    {
      label: "Mean",
      percentage: "1.4%",
      progressWidth: "1.4%",
      breakdown: [
        { type: "Commodities", percentage: "1.4%", width: "1%" },
      ],
    },
    {
      label: "Other",
      percentage: "00.00%",
      progressWidth: "0%",
      breakdown: [
        { type: "OtherGlobal", percentage: "00.00%", width: "0%" },
      ],
    },
    {
      label: "Cash",
      percentage: "2.4%",
      progressWidth: "2.4%",
      breakdown: [
        { type: "Cash", percentage: "2.4%", width: "1.5%" },
      ],
    },
  ];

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
          const value: any = (params[i]?.data) ? parseFloat(params[i].data[1])?.toFixed(2) : 'NaN';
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
        // start: 0,
        // end: 25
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
        min: (graphData?.data?.getMinValue) ? getFloorRoundValue(Math.round(graphData?.data?.getMinValue), 100) : 0,
        max: (graphData?.data?.getMaxValue) ? getRoundValue(Math.round(graphData?.data?.getMaxValue), 100) : 0,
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
        color: "#0a5195",
        markPoint: performancePeopledata && performancePeopledata.length > 0 ? {
          label: {
            show: false,  // Completely hide the fund manager name on the pointer itself
            formatter: ''  // Ensure no text is displayed even if show becomes true
          },
          data: performancePeopledata,
          tooltip: {
            trigger: 'item',  // Ensure tooltip triggers on item hover, not axis
            formatter: function (param: any) {
              // Show Fund Manager name and coordinates only on hover
              const coord = param.data && param.data.coord
                ? param.data.coord.join(', ')
                : '';
              return `Fund Manager: <b>${param.name}</b>`;
            }
          },
          symbol: "pin",
          symbolSize: 30,
          itemStyle: {
            color: "rgba(255, 0, 0, 1)"
          }
        } : undefined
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
        color: "#37beb0"
      },
      // {
      //   name: "BenchMark",
      //   type: "line",
      //   showSymbol: false,
      //   smooth: true,
      //   areaStyle: {
      //     opacity: 0,
      //   },
      //   lineStyle: {
      //     width: 2
      //   },
      //   data: graphData?.data?.schemebenchmarkArray,
      //   color: "#810f7b"
      // }
    ],
    // media: [
    //   {
    //     query: {
    //       maxWidth: 576
    //     },
    //     option: {
    //       grid: {
    //         left: "15%",
    //           bottom: "30%",
    //         //   containLabel: true,
    //       },
    //       yAxis: {
    //         axisLabel: {
    //           width: "100",
    //         },
    //       },
    //       xAxis: {
    //         axisLabel: { rotate: 45 }
    //       },
    //     }
    //   },
    //   {
    //     option: {
    //       yAxis: {
    //         axisLabel: {
    //           // width: "100%",
    //         },
    //       },
    //     }
    //   }
    // ]
  };
  const exampleData: [string, string][] = [
    ['1Y', '150'],
    ['3Y', '300'],
    ['5Y', '100'],
    ['10Y', '450'],
    ['Since Inception', '200']
  ];

  // Create gradient colors using theme colors
  const gradientColor = new echarts.graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: '#09A9C8' }, // Top (primary theme color)
    { offset: 1, color: '#363b64' }, // Bottom (secondary theme color)
  ]);

  const gradientColor2 = new echarts.graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: '#005cb3' }, // Top (goal blue)
    { offset: 1, color: '#363b64' }, // Bottom (secondary theme color)
  ]);


  const optionRollingReturns = {
    tooltip: {
      trigger: "axis",
      backgroundColor: '#0f4053',
      borderColor: '#09A9C8',
      borderWidth: 1,
      textStyle: {
        color: '#ffffff'
      },
      formatter: function (params: any[]) {
        let date = new Date(params?.[0]?.axisValueLabel);
        let formattedDate = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        let output = `<div style="padding: 8px;">
          <div style="font-weight: bold; margin-bottom: 8px; color: #ffffff;">Date: ${params?.[0]?.axisValueLabel}</div>
          <table width="100%" style="border-collapse: collapse;">`;
        params.forEach(item => {
          const value = item.data ? parseFloat(item.data[1])?.toFixed(2) : 'NaN';
          if (value !== 'NaN') {
            output += `<tr>
                <td style="padding: 2px 4px;">${item.marker}</td>
                <td style="padding: 2px 4px; color: #ffffff;">${item.seriesName}</td>
                <td style="text-align: right; padding: 2px 4px; font-weight: bold; color: #09A9C8;"><strong>${value}%</strong></td>
              </tr>`;
          }
        });
        return output + '</table></div>';
      },
      confine: true,
      axisPointer: {
        type: "none",
      },
    },
    legend: {
      icon: "circle",
      textStyle: { color: "#363b64" },
      data: ["Fund"],
    },
    Animation: true,
    animationDuration: 1000,
    grid: { left: "6%", right: "4%", bottom: 150 },
    dataZoom: [
      {
        type: 'slider', start: 0, end: 100,
        bottom: "2%"
      }
    ],
    xAxis: {
      type: "category",
      data: rollingReturnsArr.map(([date]: [string, number]) => date),
      axisLabel: {
        rotate: 45,
        color: "#363b64"
      },
      axisLine: { lineStyle: { color: "#09A9C8" } },
      axisTick: { lineStyle: { color: "#09A9C8" } }
    },
    yAxis: {
      type: "value",
      min: rollingReturnsMaxMin.min,
      max: rollingReturnsMaxMin.max,
      splitLine: {
        show: true,
        lineStyle: { color: "rgba(9, 169, 200, 0.2)" }
      },
      axisLabel: {
        formatter: '{value}%',
        color: "#363b64"
      },
      axisLine: { lineStyle: { color: "#09A9C8" } },
      axisTick: { lineStyle: { color: "#09A9C8" } }
    },
    series: [
      {
        name: "Fund",
        type: "bar",
        barMaxWidth: 30,
        data: rollingReturnsArr,
        itemStyle: {
          color: gradientColor,
        }
      }
    ]
  };

  // Use API distribution data or create fallback
  const getDistributionData = () => {
    // Use API provided distribution data if available
    if (rollingReturnsSummary?.distributionData && rollingReturnsSummary.distributionData.length > 0) {
      return {
        bins: rollingReturnsSummary.distributionData.map((item: any) => item.count),
        binLabels: rollingReturnsSummary.distributionData.map((item: any) => item.range),
        percentages: rollingReturnsSummary.distributionData.map((item: any) => item.percentage)
      };
    }

    // Use API frequency data if available
    if (rollingReturnsSummary?.frequencyData && rollingReturnsSummary.frequencyData.length > 0) {
      return {
        bins: rollingReturnsSummary.frequencyData.map((item: any) => item[1]),
        binLabels: rollingReturnsSummary.frequencyData.map((item: any) => `${item[0].toFixed(1)}%`),
        percentages: rollingReturnsSummary.frequencyData.map((item: any) =>
          ((item[1] / (rollingReturnsSummary.totalObservations || 1)) * 100).toFixed(1)
        )
      };
    }

    // Fallback: create from rolling returns array
    if (!rollingReturnsArr || rollingReturnsArr.length === 0) return { bins: [], binLabels: [], percentages: [] };

    const values = rollingReturnsArr.map(([date, value]: [string, number]) => value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const binCount = 10;
    const binSize = (max - min) / binCount;

    const bins = Array(binCount).fill(0);
    const binLabels: string[] = [];
    const percentages: string[] = [];

    for (let i = 0; i < binCount; i++) {
      const binStart = min + i * binSize;
      const binEnd = min + (i + 1) * binSize;
      binLabels.push(`${binStart.toFixed(1)}% - ${binEnd.toFixed(1)}%`);
    }

    values.forEach((value: number) => {
      const binIndex = Math.min(Math.floor((value - min) / binSize), binCount - 1);
      bins[binIndex]++;
    });

    bins.forEach(count => {
      percentages.push(((count / values.length) * 100).toFixed(1));
    });

    return { bins, binLabels, percentages };
  };

  const distributionData: any = getDistributionData();

  const optionRollingReturnsDistribution = {
    tooltip: {
      trigger: "axis",
      // backgroundColor: '#0f4053',
      // borderColor: '#09A9C8',
      // borderWidth: 1,
      // textStyle: {
      //   color: '#ffffff'
      // },
      formatter: function (params: any[]) {
        const value = params[0]?.value || 0;
        const label = params[0]?.axisValueLabel || '';
        const dataIndex = params[0]?.dataIndex;
        const percentage = distributionData.percentages && distributionData.percentages[dataIndex]
          ? distributionData.percentages[dataIndex]
          : ((value / (rollingReturnsSummary?.totalObservations || rollingReturnsArr?.length || 1)) * 100).toFixed(1);

        let output = '' + params?.[0]?.axisValueLabel + '<br/><table width="100%">';
        params.forEach(item => {
          if (value !== 'NaN') {
            output += `<tr>
                            <td>${item.marker}</td>

                <td>Number of Days: ${value}</td>
              </tr>`;
          }
        });
        return output + '</table>';

        return `
          <div style="padding: 12px;">
            <div style="font-weight: bold; margin-bottom: 8px; color: #ffffff;">Return Range: ${label}</div>
            <div style="margin-bottom: 4px; color: #ffffff;">Number of Days: <strong style="color: #09A9C8;">${value}</strong></div>
            <div style="margin-bottom: 4px; color: #ffffff;">Percentage: <strong style="color: #09A9C8;">${percentage}%</strong></div>
            <div style="margin-top: 8px; font-size: 12px; color: #aaa; border-top: 1px solid #555; padding-top: 4px;">
              Total observations: ${rollingReturnsSummary?.totalObservations || rollingReturnsArr?.length || 0}
            </div>
          </div>
        `;
      },
      confine: true,
      axisPointer: {
        type: "none",
      },
    },
    legend: {
      show: false
    },
    Animation: true,
    animationDuration: 1000,
    grid: { left: "10%", right: "4%", bottom: "15%", top: "10%" },
    xAxis: {
      type: "category",
      data: distributionData.binLabels,
      show: false,
      axisLabel: {
        rotate: 45,
        fontSize: 10,
        color: "#363b64"
      },
      axisLine: { lineStyle: { color: "#09A9C8" } },
      axisTick: { lineStyle: { color: "#09A9C8" } }
    },
    yAxis: {
      type: "value",
      splitLine: {
        show: true,
        lineStyle: { color: "rgba(9, 169, 200, 0.2)" }
      },
      axisLabel: {
        formatter: '{value}',
        color: "#363b64"
      },
      axisLine: { lineStyle: { color: "#09A9C8" } },
      axisTick: { lineStyle: { color: "#09A9C8" } }
    },
    series: [
      {
        name: "Frequency",
        type: "bar",
        barMaxWidth: 40,
        data: distributionData.bins,
        itemStyle: {
          color: gradientColor,
        }
      }
    ]
  };


  const optionTrailingReturns = {
    tooltip: {
      trigger: "axis",
      formatter: function (params: any[]) {
        let date = new Date(params?.[0]?.axisValueLabel);
        let formattedDate = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        let output = 'Date: ' + params?.[0]?.axisValueLabel + '<br/><table width="100%">';
        params.forEach(item => {
          const value = item.data ? parseFloat(item.data[1])?.toFixed(2) : 'NaN';
          if (value !== 'NaN') {
            output += `<tr>
                <td>${item.marker}</td>
                <td>${item.seriesName}</td>
                <td class="text-end text-bold tabular-nums"><strong>${value}</strong></td>
              </tr>`;
          }
        });
        return output + '</table>';
      },
      confine: true,
      axisPointer: {
        type: "none",
      },
    },
    legend: {
      icon: "circle",
      textStyle: { color: "rgba(255, 255, 255, 1)" },
      data: ["Fund", "Category Avg.", "BenchMark"],
    },
    Animation: true,
    animationDuration: 1000,
    grid: { left: "6%", right: "4%" },
    // dataZoom: [
    //   { type: 'slider', start: 0, end: 100 }
    // ],
    xAxis: {
      type: "category",
      data: trailingReturns?.trailingReturnsArr?.map(([date]: [string, string]) => date),
      axisLabel: { rotate: 45 }

    },
    yAxis: {
      type: "value",
      min: trailingReturns?.minValuetrailingReturnsArr ? Math.round(trailingReturns?.minValuetrailingReturnsArr) : 0,
      max: trailingReturns?.maxValuetrailingReturnsArr ? Math.round(trailingReturns?.maxValuetrailingReturnsArr) : 5,
      splitLine: {
        show: false,
        lineStyle: { color: "rgba(255, 255, 255, 0.05)" }
      }
    },
    series: [

      {
        name: "Fund",
        type: "bar",
        // barWidth: 30,
        barMaxWidth: 30,
        data: trailingReturns?.trailingReturnsArr,
        itemStyle: {
          color: gradientColor,
        }
      },
      {
        name: "Category Avg.",
        type: "bar",
        // barWidth: 30,
        barMaxWidth: 30,
        data: trailingReturns?.trailingReturnsCatAvgArr,
        itemStyle: {
          color: gradientColor2,
        }
      },

    ],
    // media: [
    //   {
    //     query: {
    //       maxWidth: 576
    //     },
    //     option: {
    //       grid: {
    //         left: "10%",
    //           bottom: "30%",
    //         //   containLabel: true,
    //       },
    //       yAxis: {
    //         axisLabel: {
    //           width: "100",
    //         },
    //       },
    //       xAxis: {
    //         axisLabel: { rotate: 45 }
    //       },
    //     }
    //   },
    //   {
    //     option: {
    //       yAxis: {
    //         axisLabel: {
    //           // width: "100%",
    //         },
    //       },
    //     }
    //   }
    // ]
  };


  const optionCalendarYearReturns = {
    tooltip: {
      trigger: "axis",
      formatter: function (params: any[]) {
        let date = new Date(params?.[0]?.axisValueLabel);
        let formattedDate = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        let output = 'Date: ' + params?.[0]?.axisValueLabel + '<br/><table width="100%">';
        params.forEach(item => {
          const value = item.data ? parseFloat(item.data[1])?.toFixed(2) : 'NaN';
          if (value !== 'NaN') {
            output += `<tr>
                <td>${item.marker}</td>
                <td>${item.seriesName}</td>
                <td class="text-end text-bold tabular-nums"><strong>${value}</strong></td>
              </tr>`;
          }
        });
        return output + '</table>';
      },
      confine: true,
      axisPointer: {
        type: "none",
      },
    },
    legend: {
      icon: "circle",
      textStyle: { color: "rgba(255, 255, 255, 1)" },
      data: ["Fund", "Category Avg.", "BenchMark"],
    },
    Animation: true,
    animationDuration: 1000,
    grid: { left: "6%", right: "4%", bottom: 85 },
    dataZoom: [
      { type: 'slider', start: 0, end: 100 }
    ],
    xAxis: {
      type: "category",
      data: calendarReturns?.resultsCatAvg?.map(([date]: [string, string]) => date),
      axisLabel: { rotate: 45 }
    },
    yAxis: {
      type: "value",
      min: calendarReturns?.minCalendarReturns ? Math.round(calendarReturns?.minCalendarReturns) : -10,
      max: calendarReturns?.maxCalendarReturns ? Math.round(calendarReturns?.maxCalendarReturns) : 10,
      splitLine: {
        show: false,
        lineStyle: { color: "rgba(255, 255, 255, 0.05)" }
      }
    },
    series: [

      {
        name: "Fund",
        type: "bar",
        // barWidth: 30,
        barMaxWidth: 30,
        data: calendarReturns?.results,
        itemStyle: {
          color: gradientColor,
        }
      },
      {
        name: "Category Avg.",
        type: "bar",
        // barWidth: 30,
        barMaxWidth: 30,
        data: catCalendarReturns.resultsCatAvg,
        itemStyle: {
          color: gradientColor2,
        }
      },

    ],
  };



  const optionNAVGrowth = {
    tooltip: {
      trigger: "axis",
      formatter: function (params: any) {
        let date = new Date(params?.[0]?.axisValueLabel);
        var formattedDate = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        var output = 'Date: ' + formattedDate + '<br/>';
        output += '<table width="100%">';
        let loop = 0;
        if (navGraphData?.data?.schemeArray.length > 0) {
          loop = loop + 1
        }
        // if (navGraphData?.data?.benchmarkArray.length > 0) {
        //   loop = loop + 1
        // }
        // if (navGraphData?.data?.benchmarkArray.length > 0) {
        //   loop = loop + 1
        // }


        for (let i = 0; i < loop; i++) {
          const value: any = (params[i]?.data) ? parseFloat(params[i].data[1])?.toFixed(2) : 'NaN';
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
        // start: 0,
        // end: 25
      },
    ],
    xAxis: [
      {
        type: "time",
        boundaryGap: false,
        min: navFilter.fromDate,
        max: navFilter.toDate,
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
        // maxInterval: 50,
        // min: 10100,
        // max: 10200,
        // maxInterval: `${activeTab == 'oneMonth' ? 100 : 50}`,
        min: (navGraphData?.data?.getMinSchemeValue) ? getFloorRoundValue(Math.round(navGraphData?.data?.getMinSchemeValue), 20) : 0,
        max: (navGraphData?.data?.getMaxSchemeValue) ? getRoundValue(Math.round(navGraphData?.data?.getMaxSchemeValue), 20) : 0,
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
        data: navGraphData?.data?.schemeArray,
        color: "#0a5195"
      },
      // {
      //   name: "Category Avg.",
      //   type: "line",
      //   showSymbol: false,
      //   smooth: true,
      //   areaStyle: {
      //     opacity: 0,
      //   },
      //   lineStyle: {
      //     width: 2
      //   },
      //   data: navGraphData?.data?.benchmarkArray,
      //   color: "#067593"
      // },
      // {
      //   name: "BenchMark",
      //   type: "line",
      //   showSymbol: false,
      //   smooth: true,
      //   areaStyle: {
      //     opacity: 0,
      //   },
      //   lineStyle: {
      //     width: 2
      //   },
      //   data: navGraphData?.data?.schemebenchmarkArray,
      //   color: "#09a9c8"
      // }
    ],
    // media: [
    //   {
    //     query: {
    //       maxWidth: 576
    //     },
    //     option: {
    //       grid: {
    //           bottom: "30%",
    //         //   containLabel: true,
    //       },
    //       yAxis: {
    //         axisLabel: {
    //           width: "100",
    //         },
    //       },
    //       xAxis: {
    //         axisLabel: { rotate: 45 }
    //       },
    //     }
    //   },
    //   {
    //     option: {
    //       yAxis: {
    //         axisLabel: {
    //           width: "100%",
    //         },
    //       },
    //     }
    //   }
    // ]
  };

  useEffect(() => {
    onChangeTab('overview')
    const timer = setTimeout(() => setProgress(66), 500);
    return () => clearTimeout(timer);
  }, []);


  const getDynamicColor = (index: number) => {
    const colors = [
      '#73C0DE',
      '#EE6666',
      '#FAC858',
      '#91CC75',
      '#5470C6',
      '#EA7CCC',
      '#9A60B4',
      '#FC8452',
      '#3BA272',
    ];
    return colors[index % colors.length]; // Cycle through colors if there are more rows than colors
  };

  const columns2: any = [
    {
      title: 'Statistic',
      dataIndex: 'name',
      filterMode: 'tree',
      filterSearch: true,
      width: '30%',
      // render: (a: any, b: any) => SchemeFormate(a, b),
      sorter: true,

    },
    {
      title: "inXits Rank",
      //dataIndex: `scheme_riskratios.CaptureUpside${activeTabRisk}Yr`,
      // render: (a: any, b: any) => UpsideFormate(a, b),
      sorter: true,
    },
    {
      title: "Fund",
      //dataIndex: `scheme_riskratios.CaptureDownside${activeTabRisk}Yr`,
      //render: (a: any, b: any) => DownsideFormate(a, b),
      sorter: true,
    },
    {
      title: "Category",
      // dataIndex: `scheme_riskratios.Treynor${activeTabRisk}Yr`,
      //render: (a: any, b: any) => TurnoverFormate(a, b),
      sorter: true,
    },
  ];

  const onChangePeriod = (value: any) => {
    setActiveTab(value)
    if (value == 'oneMonth') {
      let getMonthDate = addMonths(new Date(), -1);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilter({ 'fromDate': fromDate, 'toDate': toDate, 'id': schemeId, 'scheme_type': schemeType, 'schemeName': schemeName })
      let date = new Date(fromDate);
      let date1 = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      setFromDate(date1)
    }
    if (value == 'sixMonth') {
      let getMonthDate = addMonths(new Date(), -6);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilter({ 'fromDate': fromDate, 'toDate': toDate, 'id': schemeId, 'scheme_type': schemeType, 'schemeName': schemeName })
      let date = new Date(fromDate);
      let date1 = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      setFromDate(date1)
    }
    if (value == 'oneYear') {
      let getMonthDate = addYears(new Date(), 1);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilter({ 'fromDate': fromDate, 'toDate': toDate, 'id': schemeId, 'scheme_type': schemeType, 'schemeName': schemeName })
      let date = new Date(fromDate);
      let date1 = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      setFromDate(date1)
    }
    if (value == 'threeYear') {
      let getMonthDate = addYears(new Date(), 3);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilter({ 'fromDate': fromDate, 'toDate': toDate, 'id': schemeId, 'scheme_type': schemeType, 'schemeName': schemeName })
      let date = new Date(fromDate);
      let date1 = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      setFromDate(date1)
    }
    if (value == 'fiveYear') {
      let getMonthDate = addYears(new Date(), 5);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilter({ 'fromDate': fromDate, 'toDate': toDate, 'id': schemeId, 'scheme_type': schemeType, 'schemeName': schemeName })
      let date = new Date(fromDate);
      let date1 = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      setFromDate(date1)
    }
    if (value == 'tenYear') {
      let getMonthDate = addYears(new Date(), 10);
      let fromDate = dateFormat(getMonthDate)
      let toDate = dateFormat(new Date())
      setFilter({ 'fromDate': fromDate, 'toDate': toDate, 'id': schemeId, 'scheme_type': schemeType, 'schemeName': schemeName })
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
    setFilter({ 'fromDate': (inputFromDate) ? inputFromDate : null, 'toDate': (inputToDate) ? inputToDate : null, 'id': schemeId, 'scheme_type': schemeType, 'schemeName': schemeName })
    getGraphData()
  }

  const clearDates = () => {
    setInputFromDate('')
    setInputToDate('')
    setFilter({ 'fromDate': fromDate, 'toDate': toDate, 'id': schemeId, 'scheme_type': schemeType, 'schemeName': schemeName })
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


  function dateFormatHoldings(date: any) {
    var currentDate = new Date(date)
    var day = currentDate.getDate().toString().padStart(2, "0");
    var month = (currentDate.getMonth() + 1).toString().padStart(2, "0");
    var year = currentDate.getFullYear();
    return day + "-" + month + "-" + year;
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
      filter.id = fundDetail.id
      filter.scheme_type = fundDetail.scheme_type
      filter.schemeName = fundDetail.name
      filter.tab = 'inception_date'
      const data = await getSchemeGraphData(filter);

      if (data.data) {
        filter.fromDate = data?.data?.data?.inception_date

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
        setGraphData(data?.data);

      }
    } catch (error) {
    }
  };

  const getNavGraphData = async () => {
    try {

      navFilter.id = fundDetail.id
      navFilter.scheme_type = fundDetail.scheme_type
      navFilter.schemeName = fundDetail.name
      navFilter.tab = 'inception_date'


      const data = await getSchemeGraphNavData(navFilter);
      if (data.data) {
        navFilter.fromDate = data?.data?.data?.inception_date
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
        setNavGraphData(data?.data);
      }
    } catch (error) {
    }
  };


  const getSchemeDetail = async () => {
    try {
      let obj = {
        id: fundDetail?.id,
        isin: fundDetail?.schemeISIN
      }
      const schemedata = await getSchemeDetailData(obj);

      if (schemedata?.data?.data) {
        setSchemeDetails(schemedata?.data?.data);
      }
    } catch (error) {
    }
  };


  const showYears = () => {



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
  const getManagers = async () => {
    let obj = {
      schemeISIN: fundDetail?.schemeISIN
    }

    try {
      const managersvar = await getManagersById(obj)
      if (managersvar?.data?.data) {
        setManagers(managersvar?.data?.data);
      }
    } catch (error) {
    }
  }


  const CustomSlider: React.FC<CustomSliderProps> = ({ label, minLabel, maxLabel }) => {
    const [value, setValue] = useState<number>(50);

    return (
      <Box className="flex items-center mx-4 flex-shrink-0">
        <span className="text-white mb-2">{label}</span>
        <Box className="relative h-32 w-8 flex flex-col items-center border">
          <Box className="absolute w-1 h-full bg-gray-700 rounded-lg border"></Box>

          {/* Hidden Slider Input */}
          <input
            type="range"
            min="0"
            max="100"
            value={value}
            className="absolute w-full h-full opacit  y-0 cursor-pointer"
            style={{ writingMode: "vertical-lr", transform: "rotate(180deg)" }}
          />

          {/* Custom Thumb */}
          <Box
            className="absolute w-6 h-6 bg-blue-500 rounded-full border border-white"
            style={{ bottom: `${value}%`, transform: "translateY(50%)" }}
          ></Box>
        </Box>

        {/* Labels */}
        <Box className="flex flex-col items-center mt-2">
          <span className="text-white text-sm">{maxLabel}</span>
          <span className="text-white text-sm mt-16">{minLabel}</span>
        </Box>
      </Box>
    );
  };

  const [activeTabHy, setActiveTabHy] = useState("RollingReturn");

  useEffect(() => {
    if (activeTab) {
      document.getElementById(`${activeTabHy}Id`)?.scrollIntoView({ behavior: "smooth" });
    }
  }, [activeTabHy]); // Runs whenever activeTab changes


  const getSectorsIcons = (sector: string) => {
    if (!sector) return <BsArrowRepeat className="me-2 text-primary" />;

    switch (sector) {
      case "Basic Materials":
        return <FaCubes className="me-2 text-success" />;
      case "Consumer Cyclical":
        return <FaCar className="me-2 text-success" />;
      case "Financial Services":
        return <FaMoneyBillAlt className="me-2 text-success" />;
      case "Real Estate":
        return <FaHome className="me-2 text-success" />;
      case "Consumer Defensive":
        return <FaShoppingCart className="me-2 text-primary" />;
      case "Healthcare":
        return <FaPlus className="me-2 text-primary" />;
      case "Utilities":
        return <FaLightbulb className="me-2 text-primary" />;
      case "Communication Services":
        return <FaMobileAlt className="me-2 text-danger" />;
      case "Energy":
        return <FaFire className="me-2 text-danger" />;
      case "Industrials":
        return <FaCog className="me-2 text-danger" />;
      case "Technology":
        return <FaLaptop className="me-2 text-danger" />;
      default:
        return <BsArrowRepeat className="me-2 text-primary" />;
    }
  }


  return (
    <>
      {/* <PageSubHeaderModule title="Scheme Detail"></PageSubHeaderModule> */}
      <Box className={`${styles.trCard} px-2`}>
        <Box className="row pt-3 pb-3 mt-0 mx-0 align-items-start">
          <Box className="col-12 col-md-9 mb-3 mb-md-0">
            <Box>
              <Box className="d-flex align-items-start align-items-md-center">
                <Box className={`me-2 ${styles.banksLogo}`}>
                  <Image
                    // src="/Kotak_image.png"
                    src={getLogopath(
                      details?.amc_master?.amc_logo
                    )}
                    alt="logo"
                    width={50}
                    height={50}
                    className={`${styles.imgSize} object-fit-contain rounded-full- border-`}
                    objectFit="cover"
                  />
                </Box>
                <Box>
                  <Box className={`${styles.titileText} text-uppercase fw-bold`}>
                    {schemeName}
                    <Tooltip title={"Dummy Text"}>
                      <span className="ps-2"><MdInfoOutline className={`${styles.infoIconNew}`} /></span>
                    </Tooltip>
                  </Box>
                  <Box className={`d-md-flex gap-3 py-2 ${styles.content} `}>
                    <p className={`${styles.note}`}>
                      Category: {details?.scheme_category?.Name}: {details?.scheme_subcategory?.Name}
                    </p>
                    <p className={`${styles.note}`}>
                      Benchmark: {details?.scheme_benchmark_mappings[0]?.scheme_benchmarks_master?.benchmark_name}
                    </p>
                    <p className={`${styles.note}`}>
                      Type: {(details?.iscloseended) ? "Close Ended" : "Open Ended"}
                    </p>

                    {/* <Box className={`my-auto ${styles.userDiv}`}>
                      <IoIosNotificationsOutline size="17px" color="#FFF" />
                    </Box> */}
                    {/* <Box className={`my-auto ${styles.userDiv}`}>
                      <IoIosSend size="17px" color="#FFF" />
                    </Box> */}
                  </Box>
                  <Box
                    className={`${styles.showingBox}`}>
                    {/* <p className={`${styles.morningStarBox}`}><span className="pe-3">Morningstar: {details?.morningstar_rank}</span> | <span className="ps-3">InXits: {details?.overall_rank}</span></p> */}

                    <Box className={`${styles.morningStarBox} d-flex justify-content-center align-items-start gap-2`}>
                      <p><span className="">Morningstar :&nbsp;
                        <Rate
                          value={details?.morningstar_rank}
                          disabled
                          count={5}
                          character={<StarFilled />}
                        />
                        <Box className={`px-md-3`}>
                          <Box className={`row row-cols-1 row-cols-sm-6 align-items-start`}>
                            <style>{customStyles}</style>
                          </Box>
                        </Box>
                      </span> </p>|
                      <p ><span className="">InXits :&nbsp;
                        <style>{customStyles}</style>
                        <Rate
                          value={details?.scheme_performances?.[0]?.OverallRating || 0}
                          disabled
                          className={`custom-rate rate-${details?.scheme_performances?.[0]?.OverallRating}`}
                          count={details?.scheme_performances?.[0]?.OverallRating || 0}
                          character={(details?.scheme_performances?.[0]?.OverallRating == 1 || details?.scheme_performances?.[0]?.OverallRating == 2)
                            ? <StarOutlined /> : <StarFilled />}
                        />
                        <Box className={`px-md-3`}>
                          <Box className={`row row-cols-1 row-cols-sm-6 align-items-start`}>
                            <style>{customStyles}</style>
                          </Box>
                        </Box>
                      </span> </p>
                    </Box>

                  </Box>
                  <Box className={`col-11 pt-2 ${styles.whiteTextSmall}`}>
                    {details?.scheme_objective ? details?.scheme_objective : "-"}
                  </Box>
                </Box>
              </Box>
            </Box>
          </Box>
          <Box className="col-12 col-md-3 d-flex flex-column align-items-start align-items-md-end">
            {/* <Box className={`${styles.liveBadge} d-flex align-items-center`}>
              <span className={`${styles.liveDot}`}></span>
              <span className={`${styles.liveText}`}>LIVE</span>
              <span className={`${styles.betaText}`}>(Beta)</span>
            </Box> */}

            <Box className="d-flex align-items-center justify-content-end pt-1">
              <Box className={`${styles.mainText} fw-bold text-nowrap`}>
                {(details?.scheme_performances) ? (details?.scheme_performances?.[0]?.Nav)?.toFixed(2) : 0}
              </Box>
              <Box className={`${styles.brownBadge} ms-2`}>{(details?.scheme_performances?.[0]?.NavChangePercentage) ? details?.scheme_performances?.[0]?.NavChangePercentage?.toFixed(2) : 0}%</Box>
            </Box>
            {/* <Box className={`pt-1 ${styles.content} `}>
              <p className={`${styles.note}`}>
                Stocks {">"}</p>
            </Box> */}
            <Box className={`${styles.greyTextSmall} text-end`}>
              Current NAV is &nbsp;
              {from52Week > 0 ? <span className={`${styles.greenTextSmall}`}><IoIosArrowUp />
                {from52Week?.toFixed(2)}%</span> :
                <span className={`${styles.redTextSmall}`}><IoIosArrowDown /> {from52Week?.toFixed(2)}%</span>
              }
              {/* <span className={`${styles.redTextSmall}`}><IoIosArrowDown /> {from52Week.toFixed(2)}%</span>  */}
              &nbsp; from 52 Week High
            </Box>
          </Box>
        </Box>

        <Box className={`row mt-0 mx-md-0 align-items-center`}>
          <Box className={`me-2 d-none d-md-block ${styles.leftBlankSpace}`}></Box>
          <Box className="col">
            <Box className="">
              {/* <Box className={`d-flex align-items-center justify-content-between gap-2`}> */}
              <Box className={`d-flex flex-wrap align-items-center justify-content-between gap-2`}>
                <Box
                  className={`ps-0 ${styles.showingBox}`}>
                  <Box
                    className={`${styles.mainText} text-center text-uppercase fw-bold text-nowrap`}>
                    &#8377; {Math.round(details?.scheme_performances?.[0]?.AUM / 10000000).toLocaleString()} Cr
                  </Box>
                  <Box className="text-center">
                    <p>AUM (Cr.)</p>
                  </Box>
                </Box>
                <Box
                  className={`px-1 my-auto px-3 ${styles.showingBox}`}>
                  <Box
                    className={`${styles.mainText} text-center text-uppercase fw-bold text-nowrap`}>
                    {inceptionDate}
                  </Box>
                  <Box className="text-center">
                    <p>Inception Date</p>
                  </Box>
                </Box>
                <Box
                  className={`px-1 my-auto px-3 ${styles.showingBox}`}>
                  <Box
                    className={`${styles.mainText} text-center text-uppercase fw-bold text-nowrap`}>
                    {details?.net_expense_ratio}%
                  </Box>
                  <Box className="text-center">
                    <p>Expense Ratio</p>
                  </Box>
                </Box>
                <Box
                  className={`px-1 my-auto px-3 ${styles.showingBox}`}>
                  <Box
                    className={`${styles.mainText} text-center text-uppercase fw-bold text-nowrap`}>
                    {exit_load_fun(details?.exit_load)}
                    <Tooltip title={<div dangerouslySetInnerHTML={{ __html: exit_load_Arr }} />}>
                      <span className="ps-2"><MdInfoOutline style={{ width: '10px', height: '10px' }} className={`${styles.infoIconNew}`} /></span>
                    </Tooltip>
                  </Box>
                  <Box className="text-center">
                    <p>Load</p>
                  </Box>
                </Box>
                <Box
                  className={`px-1 my-auto px-3 ${styles.showingBox}`}>
                  <Box
                    className={`${styles.mainText} text-center text-center text-uppercase fw-bold text-nowrap`}>
                    {/* ₹ {(details?.bse_lumpsum_params) && (details?.bse_lumpsum_params?.[0]) ? Number(details?.bse_lumpsum_params?.[0]?.minimum_purchase_amount).toLocaleString() : 0} */}
                    ₹ {(details?.minimum_investment) ? Number(details?.minimum_investment).toLocaleString() : 0}
                  </Box>
                  <Box className="text-center">
                    <p>Minimum Investment</p>
                  </Box>
                </Box>
                <Box
                  className={`px-1 my-auto px-3 ${styles.showingBox}`}>
                  <Box
                    className={`${styles.mainText} text-center text-center`}>
                    <img
                      src={`../RiskoMeterImages/${details?.riskLevel}.png`}
                      alt="Fund Picker"
                      className="img-fluid"
                      style={{ maxWidth: '70px', height: 'auto' }}
                    />
                  </Box>
                  <Box className="text-center">
                    <p>Riskometer</p>
                  </Box>
                </Box>
              </Box>
            </Box>
            <Box className={`${styles.borderBottom} mt-3`}></Box>

            <Box className="pt-3">
              <Box className={`d-flex flex-wrap align-items-center justify-content-between gap-2`}>
                <Box
                  className={`ps-0 ${styles.showingBox}`}>
                  <Box
                    className={`${styles.mainText} text-center text-uppercase fw-bold text-nowrap`}>
                    {minmaxreturn?.maxNav ? minmaxreturn?.maxNav.toFixed(2) : '-'}
                  </Box>
                  <Box className="text-center">
                    <p>52 Week High</p>
                  </Box>
                </Box>
                <Box
                  className={`px-1 my-auto px-3 ${styles.showingBox}`}>
                  <Box
                    className={`${styles.mainText} text-center text-uppercase fw-bold text-nowrap`}>
                    {minmaxreturn?.minNav ? minmaxreturn?.minNav.toFixed(2) : '-'}
                  </Box>
                  <Box className="text-center">
                    <p>52 Week Low</p>
                  </Box>
                </Box>
                <Box
                  className={`px-1 my-auto px-3 ${styles.showingBox}`}>
                  {/* <Box
                    className={`${styles.mainText} text-center text-uppercase fw-bold text-nowrap`}>
                    Equity
                  </Box> */}
                  <Box
                    className={`${styles.mainText} text-center text-uppercase fw-bold text-nowrap`}>
                    {details?.taxation_main || '-'}



                    {details?.taxation_others
                      ?
                      <span onClick={() => { setShowModal(true); taxation_others_fun(details?.taxation_others); }} className="ps-2"><MdInfoOutline style={{ width: '10px', height: '10px' }} className={`${styles.infoIconNew}`} /></span>
                      //     <ConfigProvider
                      //       theme={{
                      //         token: {
                      //           /* here is your global tokens */
                      //           colorBgElevated: "#000000",
                      //           colorText: "#ffffff"
                      //         },
                      //       }}
                      //     >
                      //     <Popover content={<div style={{maxWidth: 500}} dangerouslySetInnerHTML={{ __html: taxation_others_fun(details?.taxation_others) }} />} trigger="hover">
                      //   <span className="ps-2"><MdInfoOutline style={{ width: '10px', height: '10px' }} className={`${styles.infoIconNew}`} /></span>
                      // </Popover>
                      // </ConfigProvider>
                      : ''}

                    {/* <Tooltip title={details?.taxation_others || '-'}>
                      <span className="ps-2"><MdInfoOutline style={{ width: '10px', height: '10px' }} className={`${styles.infoIconNew}`} /></span>
                    </Tooltip> */}
                  </Box>
                  <Box className="text-center">
                    <p>Taxation</p>
                  </Box>
                </Box>
                <Box
                  className={`px-1 my-auto px-3 ${styles.showingBox}`}>
                  <Box
                    className={`${styles.mainText} text-center text-uppercase fw-bold text-nowrap`}>
                    {/* {details?.initial_lockup_period +'Y' || '-'} */}
                    {details?.initial_lockup_period == null ? '-' : details?.initial_lockup_period + 'Y'}
                  </Box>
                  <Box className="text-center">
                    <p>Lock in</p>
                  </Box>
                </Box>
                <Box
                  className={`px-1 my-auto px-3 ${styles.showingBox} d-none`}>
                  <Button
                    className={`${styles.menuButton}`}
                    size={"md"}
                    rounded
                    type="button"
                  //onClick={exportToExcel}
                  //loading={isExportLoading}
                  >
                    Download
                    <span className={`${styles.btnRightIcon} px-1 py-2-`}>
                      <BiDownload size={18} />
                    </span>
                  </Button>
                </Box>
                <Box
                  className={`px-1 my-auto px-3 px-sm-0 d-none ${styles.showingBox}`}>
                  <Button
                    className={`${styles.menuButton} d-none`}
                    size={"md"}
                    rounded
                    type="button"
                  //onClick={exportToExcel}
                  //loading={isExportLoading}
                  >
                    Invest Now
                    <span className={`${styles.btnRightIcon} px-1 py-2-`}>
                      <BiCart size={18} />
                    </span>
                  </Button>
                </Box>
              </Box>
            </Box>
          </Box>

        </Box>
        {/* TAB CODE START HERE */}
        <Box className={`row mt-3 mb-3 mx-md-0 align-items-center`}>
          {/* <Box className={`me-2 ${styles.leftBlankSpace}`}></Box> */}
          <Box className="col">
            <Tabs.Root defaultValue="overview">
              <Box className={`d-md-flex justify-content-sm-between align-items-center ${styles.TabListSticky}`}>
                <Box className="w-100">
                  <Box className={`${styles.TabListBg} w-100`}>
                    <Tabs.List
                      className={`${styles.TabList}`}
                      aria-label="Performance Data"
                    // style={{
                    //   display: 'flex',
                    //   alignItems: 'stretch',
                    //   justifyContent: 'flex-start',
                    //   // gap: '1px',
                    //   height: '55px',
                    //   padding: '5px'
                    // }}
                    >
                      <div
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onChangeTab('overview');
                        }}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onChangeTab('overview');
                        }}
                      // style={{
                      //   cursor: 'pointer',
                      //   display: 'flex',
                      //   alignItems: 'center',
                      //   justifyContent: 'center',
                      //   flex: '1',
                      //   height: '45px',
                      //   position: 'relative',
                      //   borderRadius: '6px',
                      //   margin: '0',
                      //   padding: '0'
                      // }}
                      >
                        <TabTrigger value="overview" label="Overview" />
                      </div>
                      <div
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onChangeTab('portfolio');
                        }}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onChangeTab('portfolio');
                        }}
                      // style={{
                      //   cursor: 'pointer',
                      //   display: 'flex',
                      //   alignItems: 'center',
                      //   justifyContent: 'center',
                      //   flex: '1',
                      //   height: '45px',
                      //   position: 'relative',
                      //   borderRadius: '6px',
                      //   margin: '0',
                      //   padding: '0'
                      // }}
                      >
                        <TabTrigger value="portfolio" label="Portfolio" />
                      </div>
                      <div
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onChangeTab('performance');
                        }}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onChangeTab('performance');
                        }}
                      // style={{
                      //   cursor: 'pointer',
                      //   display: 'flex',
                      //   alignItems: 'center',
                      //   justifyContent: 'center',
                      //   flex: '1',
                      //   height: '45px',
                      //   position: 'relative',
                      //   borderRadius: '6px',
                      //   margin: '0',
                      //   padding: '0'
                      // }}
                      >
                        <TabTrigger value="performance" label="Performance" />
                      </div>
                      <div
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onChangeTab('analysis');
                        }}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onChangeTab('analysis');
                        }}
                      // style={{
                      //   cursor: 'pointer',
                      //   display: 'flex',
                      //   alignItems: 'center',
                      //   justifyContent: 'center',
                      //   flex: '1',
                      //   height: '45px',
                      //   position: 'relative',
                      //   borderRadius: '6px',
                      //   margin: '0',
                      //   padding: '0'
                      // }}
                      >
                        <TabTrigger value="analysis" label="Analysis" />
                      </div>
                      <div
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onChangeTab('peercomparison');
                        }}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onChangeTab('peercomparison');
                        }}
                      // style={{
                      //   cursor: 'pointer',
                      //   display: 'flex',
                      //   alignItems: 'center',
                      //   justifyContent: 'center',
                      //   flex: '1',
                      //   height: '45px',
                      //   position: 'relative',
                      //   borderRadius: '6px',
                      //   margin: '0',
                      //   padding: '0'
                      // }}
                      >
                        <TabTrigger value="peercomparison" label="Peer Comparison" />
                      </div>
                      <div
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onChangeTab('calculators');
                        }}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onChangeTab('calculators');
                        }}
                      // style={{
                      //   cursor: 'pointer',
                      //   display: 'flex',
                      //   alignItems: 'center',
                      //   justifyContent: 'center',
                      //   flex: '1',
                      //   height: '45px',
                      //   position: 'relative',
                      //   borderRadius: '6px',
                      //   margin: '0',
                      //   padding: '0'
                      // }}
                      >
                        <TabTrigger value="calculators" label="Calculators" />
                      </div>
                      {/* <TabTrigger value="fundSuitabilityTest" label="Fund&nbsp;Suitability&nbsp;Test" /> */}
                    </Tabs.List>
                  </Box>
                </Box>
              </Box>
              <Box className={`row mt-3 mx-md-0 align-items-center g-0`}>
                <Box className={`col`}>
                  <Box>
                    <Tabs.Content value="overview">

                      <Box>
                        <Box className="d-md-flex p-0">
                          <Box className={`col-12 col-md-5 px-1 pe-3 my-auto mt-0 ${styles.schemeCard}`}>
                            <Box>
                              <Box className={`ps-1 pb-2 ${styles.mainText} text-start fw-bold text-nowrap`}>Risk Return Statistics (3Y)</Box>
                              {/* <>
                                <Table pagination={false} columns={columns2} />
                              </> */}
                              <table className={`table text-end table-bordered table-transparent text-center ${styles.RiskReturnTable}`}>
                                <thead>
                                  <tr>
                                    <th className="text-start">Statistic</th>
                                    <th className="text-end pe-3">inXits Rank</th>
                                    <th className="text-end pe-3">Fund</th>
                                    <th className="text-end">Category</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  <tr>
                                    <td className="text-start">Mean</td>
                                    <td className="text-end pe-3 d-flex justify-content-end align-items-center gap-1">
                                      [<span className={`${styles.pipe} 
                                      ${getinXitsRankdColorClass(details?.scheme_riskratios?.[0]?.Mean3YrRating)}

                                      `}></span> {details?.scheme_riskratios?.[0]?.Mean3YrRating || '-'}/5]
                                    </td>
                                    <td className="text-end pe-3">{details?.scheme_riskratios?.[0]?.Mean3Yr ? details?.scheme_riskratios?.[0]?.Mean3Yr?.toFixed(2) + '%' : '-'}</td>
                                    <td className="text-end">{riskReturn?.AVGMean3Yr ? riskReturn?.AVGMean3Yr?.toFixed(2) + '%' : '-'}</td>
                                  </tr>
                                  <tr>
                                    <td className="text-start">Alpha</td>
                                    <td className="text-end pe-3 d-flex justify-content-end align-items-center gap-1">[<span className={`${styles.pipe} ${getinXitsRankdColorClass(details?.scheme_riskratios?.[0]?.Alpha3YrRating)}`}></span> {details?.scheme_riskratios?.[0]?.Alpha3YrRating || '-'}/5]</td>
                                    <td className="text-end pe-3">{details?.scheme_riskratios?.[0]?.Alpha3Yr ? details?.scheme_riskratios?.[0]?.Alpha3Yr?.toFixed(2) + '%' : '-'}</td>
                                    <td className="text-end">{riskReturn?.AVGAlpha3Yr ? riskReturn?.AVGAlpha3Yr?.toFixed(2) + '%' : '-'}</td>
                                  </tr>

                                  <tr>
                                    <td className="text-start">Beta</td>
                                    <td className="text-end pe-3 d-flex justify-content-end align-items-center gap-1">[<span className={`${styles.pipe} ${getinXitsRankdColorClass(details?.scheme_riskratios?.[0]?.Beta3YrRating)}`}></span> {details?.scheme_riskratios?.[0]?.Beta3YrRating || '-'}/5]</td>
                                    <td className="text-end pe-3">{details?.scheme_riskratios?.[0]?.Beta3Yr ? details?.scheme_riskratios?.[0]?.Beta3Yr?.toFixed(2) + '%' : '-'}</td>
                                    <td className="text-end">{riskReturn?.AVGBeta3Yr ? riskReturn?.AVGBeta3Yr?.toFixed(2) + '%' : '-'}</td>
                                  </tr>

                                  <tr>
                                    <td className="text-start">Std. Deviation</td>
                                    <td className="text-end pe-3 d-flex justify-content-end align-items-center gap-1">[<span className={`${styles.pipe} ${getinXitsRankdColorClass(details?.scheme_riskratios?.[0]?.StandardDeviation3YrRating)}`}></span> {details?.scheme_riskratios?.[0]?.StandardDeviation3YrRating || '-'}/5]</td>
                                    <td className="text-end pe-3">{details?.scheme_riskratios?.[0]?.StandardDeviation3Yr ? details?.scheme_riskratios?.[0]?.StandardDeviation3Yr?.toFixed(2) + '%' : '-'}</td>
                                    <td className="text-end">{riskReturn?.AVGStandardDeviation3Yr ? riskReturn?.AVGStandardDeviation3Yr?.toFixed(2) + '%' : '-'}</td>

                                  </tr>
                                  <tr>
                                    <td className="text-start">Sharpe Ratio</td>
                                    <td className="text-end pe-3 d-flex justify-content-end align-items-center gap-1">[<span className={`${styles.pipe}  ${getinXitsRankdColorClass(details?.scheme_riskratios?.[0]?.Sharpe3YrRating)}`}></span> {details?.scheme_riskratios?.[0]?.Sharpe3YrRating || '-'}/5]</td>
                                    <td className="text-end pe-3">{details?.scheme_riskratios?.[0]?.SharpeRatio3Yr ? details?.scheme_riskratios?.[0]?.SharpeRatio3Yr?.toFixed(2) + '%' : '-'}</td>
                                    <td className="text-end">{riskReturn?.AVGSharpeRatio3Yr ? riskReturn?.AVGSharpeRatio3Yr?.toFixed(2) + '%' : '-'}</td>

                                  </tr>
                                  <tr>
                                    <td className="text-start">Information Ratio</td>
                                    <td className="text-end pe-3 d-flex justify-content-end align-items-center gap-1">[<span className={`${styles.pipe}  ${getinXitsRankdColorClass(details?.scheme_riskratios?.[0]?.Information3YrRating)}`}></span> {details?.scheme_riskratios?.[0]?.Information3YrRating || '-'}/5]</td>
                                    <td className="text-end pe-3">{details?.scheme_riskratios?.[0]?.Information3Yr ? details?.scheme_riskratios?.[0]?.Information3Yr?.toFixed(2) + '%' : '-'}</td>
                                    <td className="text-end">{riskReturn?.AVGInformation3Yr ? riskReturn?.AVGInformation3Yr?.toFixed(2) + '%' : '-'}</td>
                                  </tr>
                                  <tr>
                                    <td className="text-start">Sortino Ratio</td>
                                    <td className="text-end pe-3 d-flex justify-content-end align-items-center gap-1">[<span className={`${styles.pipe}  ${getinXitsRankdColorClass(details?.scheme_riskratios?.[0]?.Sortino3YrRating)}`}></span> {details?.scheme_riskratios?.[0]?.Sortino3YrRating || '-'}/5]</td>
                                    <td className="text-end pe-3">{details?.scheme_riskratios?.[0]?.SortinoRatio3Yr ? details?.scheme_riskratios?.[0]?.SortinoRatio3Yr?.toFixed(2) + '%' : '-'}</td>
                                    <td className="text-end">{riskReturn?.AVGSortinoRatio3Yr ? riskReturn?.AVGSortinoRatio3Yr?.toFixed(2) + '%' : '-'}</td>
                                  </tr>

                                  <tr>
                                    <td className="text-start">Turnover Ratio</td>
                                    <td></td>
                                    {/* <td className="text-end pe-3">[<span className={`${styles.redDot}`}></span> 3/5]</td> */}

                                    <td className="text-end pe-3">{details?.scheme_riskratios?.[0]?.AnnualReportTurnoverRatio ? details?.scheme_riskratios?.[0]?.AnnualReportTurnoverRatio?.toFixed(2) + '%' : '-'}</td>
                                    <td className="text-end">{riskReturn?.AVGAnnualReportTurnoverRatio ? riskReturn?.AVGAnnualReportTurnoverRatio?.toFixed(2) + '%' : '-'}</td>
                                  </tr>


                                  {
                                    ShowTrackingError ? (
                                      <>
                                        <tr>
                                          <td className="text-start">Tracking Error <small>(only for Index Fund)</small></td>
                                          <td></td>
                                          <td className="text-end pe-3">{details?.scheme_riskratios?.[0]?.TrackingError3Yr ? details?.scheme_riskratios?.[0]?.TrackingError3Yr?.toFixed(2) + '%' : '-'}</td>
                                          <td className="text-end">{riskReturn?.AVGTrackingError3Yr ? riskReturn?.AVGTrackingError3Yr?.toFixed(2) + '%' : '-'}</td>
                                        </tr>
                                      </>
                                    ) : null
                                  }
                                  {
                                    ShowSectorAllocation != 1 ? (
                                      <>
                                        <tr>
                                          <td className="text-start">YTM</td>
                                          <td></td>
                                          <td className="text-end pe-3">{details?.scheme_riskratios?.[0]?.YTM ? details?.scheme_riskratios?.[0]?.YTM?.toFixed(2) + '%' : '-'}</td>
                                          <td className="text-end">{riskReturn?.AVGYTM ? riskReturn?.AVGYTM?.toFixed(2) + '%' : '-'}</td>
                                        </tr>
                                        <tr>
                                          <td className="text-start">Modified Duration</td>
                                          <td></td>
                                          <td className="text-end pe-3">{details?.scheme_riskratios?.[0]?.ModifiedDuration ? details?.scheme_riskratios?.[0]?.ModifiedDuration?.toFixed(2) + '%' : '-'}</td>
                                          <td className="text-end">{riskReturn?.AVGModifiedDuration ? riskReturn?.AVGModifiedDuration?.toFixed(2) + '%' : '-'}</td>
                                        </tr>
                                        <tr>
                                          <td className="text-start">Avg Maturity</td>
                                          <td></td>
                                          <td className="text-end pe-3">{details?.scheme_riskratios?.[0]?.AverageMaturity ? details?.scheme_riskratios?.[0]?.AverageMaturity?.toFixed(2) + '%' : '-'}</td>
                                          <td className="text-end">{riskReturn?.AVGAverageMaturity ? riskReturn?.AVGAverageMaturity?.toFixed(2) + '%' : '-'}</td>
                                        </tr>
                                      </>
                                    ) : null
                                  }
                                </tbody>
                              </table>
                            </Box>
                          </Box>
                          <Box className={`col-12 col-md-7 my-auto mt-0 ${styles.schemeCardNew}`}>
                            <Tabs.Root defaultValue="TrailingReturns">
                              <Box className="p-0">
                                <Box className="d-md-flex justify-content-md-between">
                                  <Box className={`ps-3 ${styles.mainText} text-start fw-bold text-nowrap`}>Historical Performance</Box>
                                  <Box className={""}>
                                    <Box className={`${styles.TabListBg}`}>
                                      <Tabs.List className={styles.TabListsmall} aria-label="TrailingReturns">
                                        <TabTriggerNew value="CalendarYearReturns" label="Calendar Year Returns" />
                                        <TabTriggerNew value="TrailingReturns" label="Trailing Returns" />
                                      </Tabs.List>
                                    </Box></Box>
                                </Box>
                                <Tabs.Content value="TrailingReturns">
                                  {/* <ReactEcharts option={Baroption} /> 3D Bar Option*/}
                                  <ReactEcharts option={optionTrailingReturns} />
                                </Tabs.Content>
                                <Tabs.Content value="CalendarYearReturns">
                                  <ReactEcharts option={optionCalendarYearReturns} />
                                </Tabs.Content>
                              </Box>
                            </Tabs.Root>
                          </Box>
                        </Box>

                        <Box className={`px-1 my-auto mt-4 ${styles.schemeCardNew}`}>
                          <Box>
                            <Box className={`ps-3 ${styles.mainText} text-start fw-bold text-nowrap`}>NAV Growth</Box>
                            <ReactEcharts option={optionNAVGrowth} />
                          </Box>
                        </Box>

                        <Box className={`px-1 my-auto mt-4 ${styles.schemeCardNew}`}>
                          <Box>
                            <Box className={`ps-3 ${styles.mainText} text-start fw-bold text-nowrap`}>Risk Return Matrix</Box>
                            <AnalysisModule schemeDetails={details} />
                          </Box>
                        </Box>

                        <Box className={`px-1 my-auto mt-4 ${styles.schemeCardNew}`}>
                          <Box>
                            <Box className={`ps-3 ${styles.mainText} text-start fw-bold text-nowrap`}>People</Box>
                          </Box>
                          <ReactEcharts option={PeopleOption} style={{ height: 500, width: "100%" }} />
                        </Box>
                        {
                          ShowSectorAllocation != 2 ? (
                            <>
                              <Box className={`px-1 my-auto mt-0`}>
                                <Box className="row">
                                  <Box className={`col-12 col-md-6 my-auto mt-4`}>
                                    <Box className={`${styles.schemeCardNew}`}>
                                      {/* Fixed ECharts Component */}
                                      <ReactECharts
                                        option={chartAssetallocData}
                                        style={{ height: 200 }}
                                        opts={{ renderer: "svg" }}
                                      />
                                      {/* <Box className={`${styles.SchemeBulletName} justify-content-center align-items-center`}>
                                <div className={`${styles.SchemeBullet}`} style={{ backgroundColor: "#73c0de" }}></div>
                                Sector Name
                              </Box> */}
                                      <Box className={`ps-3 ${styles.mainText} text-center pb-2 fw-bold text-nowrap`}>Asset Allocation</Box>
                                    </Box>
                                  </Box>
                                  <Box className={`col-12 col-md-6 my-auto mt-4`}>
                                    <Box className={`${styles.schemeCardNew}`}>
                                      <ReactECharts
                                        option={chartSectorAssetallocData}
                                        style={{ height: 200 }}
                                        opts={{ renderer: "svg" }}
                                      />
                                      <Box className={`ps-3 ${styles.mainText} text-center pb-2 fw-bold text-nowrap`}>Sector Allocation</Box>
                                    </Box>
                                  </Box>
                                </Box>
                              </Box>
                            </>
                          ) : null
                        }

                        <Box className={`px-1 my-auto mt-4 ${styles.schemeCardNew}`}>
                          <Box>
                            <Box className={`ps-1 ${styles.mainText} text-start fw-bold text-nowrap`}>Top 10 Securities</Box>
                            <Box className="table-responsive">
                              <table className={`p-5 table text-end table-bordered table-transparent text-center mt-2 ${styles.Top10Table}`}>
                                <thead>
                                  <tr>
                                    <th className="text-start">Security Name</th>
                                    <th className="text-end">First Bought</th>
                                    {/* <th className="text-end">1Y Return</th> */}
                                    <th className="text-end">Weightage (%)</th>
                                    <th className="text-end">No. of Shares</th>
                                  </tr>
                                </thead>
                                <tbody>

                                  {top10HoldingData?.map((item: any, index) => {
                                    return (
                                      <tr>
                                        <td className="text-start">{item?.name} <span className={`${styles.noteGreen} d-none`}>123.87 (4.87%)</span></td>
                                        {/* <td className="text-end">{item?.first_bought_date}</td> */}
                                        <td className="text-end text-nowrap" style={{ width: "20%" }}>{dateFormatHoldings(item?.first_bought_date)}</td>

                                        {/* <td className="text-end">96.33</td> */}
                                        <td className="text-end" style={{ width: "20%" }}>{item?.portfolio_weighting}%</td>
                                        <td className="text-end text-nowrap" style={{ width: "20%" }}>{item?.shares}</td>
                                      </tr>
                                    )
                                  })
                                  }


                                </tbody>
                              </table>
                            </Box>
                            <Box className={`ps-1 ${styles.mainText} text-start fw-bold text-nowrap mt-4`}>Dividend Action</Box>
                            <Box className="table-responsive">
                              <table className={`p-5 table text-end table-bordered table-transparent text-center mt-2 ${styles.Top10Table}`}>
                                <thead>
                                  <tr>
                                    <th className="text-start">Record Date</th>
                                    <th className="text-end text-nowrap" style={{ width: "20%" }}>Dividend (Rs/unit)</th>
                                    <th className="text-end" style={{ width: "20%" }}>NAV</th>
                                    <th className="text-end" style={{ width: "20%" }}>Dividend yield (%)</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {dividendData && dividendData.length > 0 ? (
                                    dividendData?.map((item: any, index) => {
                                      return (
                                        <tr key={index}>
                                          <td className="text-start text-nowrap">{dateFormatHoldings(item?.record_Date)}</td>
                                          <td className="text-end">{item?.dividend ? Number(item?.dividend).toFixed(2) : '-'}</td>
                                          <td className="text-end text-nowrap">{item?.historicalnav ? item?.historicalnav.toFixed(2) : '-'}</td>
                                          <td className="text-end">{item?.dividendPercentage ? item?.dividendPercentage.toFixed(2) : '-'}</td>
                                        </tr>
                                      )
                                    })
                                  ) : (
                                    <tr>
                                      <td colSpan={4} className="text-center" style={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                                        ----
                                      </td>
                                    </tr>
                                  )}
                                </tbody>
                              </table>
                            </Box>
                          </Box>
                        </Box>
                      </Box>
                    </Tabs.Content>
                    <Tabs.Content value="portfolio">
                      <Box>
                        <Box className={`px-0 my-auto mt-0 ${styles.schemeCard}`}>
                          <Box>
                            <Box className={`px-4 ${styles.mainText} text-start fw-bold text-nowrap`}>Factor Profile</Box>
                            <Box className="row row-cols-1 row-cols-md-2">
                              <Box className={`col`}>
                                <Box className={`px-1 my-auto mt-4 ${styles.schemeCardNew}`}>
                                  <Box className={`justify-content-right mt-2 mb-3`}>
                                    <Box className="d-flex flex-column flex-sm-row align-items-center">
                                      <Box className={`d-flex gap-2 my-0 my-sm-0`}>
                                        {/* <Box className={`${activeTabFactorProfile == '1' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                    onClick={() => {
                                      onChangeFactorProfile('1')
                                    }}>
                                    <Box className="mx-auto" >1Y</Box>
                                  </Box>
                                  <Box className={`${activeTabFactorProfile == '3' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                    onClick={() => {
                                      onChangeFactorProfile('3')
                                    }}>
                                    <Box className="mx-auto" >3Y</Box>
                                  </Box> */}
                                      </Box>
                                      <Box className={`ps-3 ${styles.mainText} text-start fw-bold text-nowrap`}>
                                        <small>1 Yr data vs. category %</small>
                                      </Box>
                                    </Box>
                                  </Box>

                                  {/* SLIDER START */}
                                  <Box className={`${styles.slidersGroup} row`}>
                                    {Object.entries(factorProfileData).map(([label, value]) => {
                                      const { min, max, val, catVal } = value as { min: number; max: number; val: number; catVal: number };
                                      return (
                                        <Box className={`${styles.sliderContainer} col`} key={label}>
                                          <Box className={styles.sliderLabel}>{label}</Box>
                                          <Box className={styles.sliderLabel}>High</Box>
                                          <Box className={styles.sliderWrapper}>
                                            {/* Main value slider (user or current value) */}
                                            <input
                                              type="range"
                                              min={min}
                                              max={max}
                                              value={val}
                                              className={styles.slider}
                                              readOnly
                                            />
                                            {/* Category/benchmark slider */}
                                            <input
                                              type="range"
                                              min={min}
                                              max={max}
                                              value={catVal}
                                              className={styles.sliderLine}
                                              readOnly
                                            />
                                          </Box>
                                          <Box className={styles.sliderLabel}>Low</Box>
                                        </Box>
                                      );
                                    })}


                                  </Box>
                                </Box>
                              </Box>
                              <Box className={`col`}>
                                <Box className={`px-1 my-auto mt-4 ${styles.schemeCardNew}`}>
                                  <Box className={`ps-3 ${styles.mainText} text-start fw-bold text-nowrap mt-2 mb-3`}>
                                    <small>3Yr data vs. category %</small>
                                  </Box>
                                  <Box className={`${styles.slidersGroup} row`}>
                                    {Object.entries(factorProfile3YData).map(([label, value]) => {
                                      const { min, max, val, catVal } = value as { min: number; max: number; val: number; catVal: number };
                                      return (
                                        <Box className={`${styles.sliderContainer} col`} key={label}>
                                          <Box className={styles.sliderLabel}>{label}</Box>
                                          <Box className={styles.sliderLabel}>High</Box>
                                          <Box className={styles.sliderWrapper}>
                                            {/* Main value slider (user or current value) */}
                                            <input
                                              type="range"
                                              min={min}
                                              max={max}
                                              value={val}
                                              className={styles.slider}
                                              readOnly
                                            />
                                            {/* Category/benchmark slider */}
                                            <input
                                              type="range"
                                              min={min}
                                              max={max}
                                              value={catVal}
                                              className={styles.sliderLine}
                                              readOnly
                                            />
                                          </Box>
                                          <Box className={styles.sliderLabel}>Low</Box>
                                        </Box>
                                      );
                                    })}


                                  </Box>
                                </Box>
                              </Box>
                            </Box>
                          </Box>
                        </Box>


                        <Box className={`px-2 my-auto mt-4 ${styles.schemeCardNew}`}>
                          <Box className={`ps-3 ${styles.mainText} text-start fw-bold text-nowrap`}>
                            Asset Allocation
                          </Box>

                          {/* Responsive Scroll Container */}
                          <Box className="px-4">
                            <Box
                              className="table-responsive"
                              style={{ overflowX: 'auto' }}
                            >
                              <table
                                className={`table table-bordered border-rounded text-center mt-2 ${styles.Top10Table}`}
                                style={{
                                  minWidth: '1000px',
                                  tableLayout: 'fixed', // Enforces equal column width
                                  borderCollapse: 'separate',
                                  borderSpacing: 0
                                }}
                              >
                                <thead>
                                  <tr>
                                    <th className="stickyCol border-0 bg-dark text-white text-start align-middle" style={{ minWidth: '220px' }}>

                                    </th>
                                    {monthsAllocation.map(month => (
                                      <th key={month} className="border-0" style={{ width: '220px' }}>{month}</th>
                                    ))}
                                    {/* <th className="border-0" style={{ width: '220px' }}>Jan 2025</th>
                                    <th className="border-0" style={{ width: '220px' }}>Dec 2024</th>
                                    <th className="border-0" style={{ width: '220px' }}>Nov 2024</th>
                                    <th className="border-0" style={{ width: '220px' }}>Oct 2024</th> */}
                                  </tr>
                                </thead>
                                <tbody className="border-0">
                                  <tr className="border-0">
                                    <td className="stickyCol border-0 bg-dark text-white text-start align-middle" style={{ minWidth: '220px' }}>
                                      {/* {monthsAllocation.map(month => {
                                        const data = assetAllocation[month] || [];

                                        return ( */}
                                      <>
                                        {assetAllocation?.[monthsAllocation?.[0]]?.map((item: any, index: any) => (

                                          <Box key={index}>
                                            <Box className="d-flex align-items-center justify-content-between">
                                              <Box className="d-flex align-items-center">
                                                <RiAddBoxFill
                                                  className={`${styles.AddIcon}`}
                                                  onClick={() => toggleAccordion(index)} // Toggle common index
                                                  style={{ cursor: "pointer" }}
                                                />
                                                &nbsp;{item.label}
                                              </Box>
                                            </Box>

                                            {openAccordion === index && (
                                              <Box className="col-md-12 p-2 mt-1 mb-1" style={{ background: "#262626", color: "white", borderRadius: "5px", opacity: "0" }}>
                                                {item.breakdown.map((subItem: any, subIndex: any) => (
                                                  <Box key={subIndex} className="d-flex align-items-center justify-content-between">
                                                    <Box className="d-flex align-items-center">
                                                      &nbsp;{subItem.type}
                                                    </Box>
                                                    <Box className="text-left">{subItem.percentage}</Box>
                                                    <Box className={`${styles.progressBar}`} style={{ width: "50%" }}>
                                                      <Box className={`${styles.progress}`} style={{ width: subItem.width }}></Box>
                                                    </Box>
                                                  </Box>
                                                ))}
                                              </Box>
                                            )}
                                          </Box>
                                        ))}
                                      </>

                                      {/* );
                                      }
                                      
                                      )} */}
                                    </td>


                                    {monthsAllocation.map(month => {
                                      const data = assetAllocation[month] || [];

                                      return (
                                        <>
                                          <td className="border-0" style={{ width: '220px' }}>
                                            {data.map((item: any, index: any) => (
                                              <Box key={index}>
                                                <Box className="d-flex align-items-center">


                                                  <Box className="text-start" style={{ width: "25%" }}></Box>
                                                  <Box className="text-start" style={{ width: "25%" }}>{item.percentage}</Box>

                                                  <Box className={`${styles.progressBar}`} style={{ width: "50%" }}>
                                                    <Box className={`${styles.progress}`} style={{ width: item.progressWidth }}></Box>
                                                  </Box>
                                                </Box>

                                                {/* Accordion opens if index matches */}
                                                {openAccordion === index && (
                                                  <Box className="mt-1 mb-1" style={{ background: "#262626", color: "white", borderRadius: "5px" }}>
                                                    {item.breakdown.map((subItem: any, subIndex: any) => (
                                                      <Box key={subIndex} className="d-flex align-items-center">
                                                        <Box className="d-flex align-items-center" style={{ width: "25%" }}>
                                                          &nbsp;{subItem.type}
                                                        </Box>
                                                        <Box className="text-start" style={{ width: "25%" }}>{subItem.percentage}</Box>
                                                        <Box className={`${styles.progressBar}`} style={{ width: "50%" }}>
                                                          <Box className={`${styles.progress}`} style={{ width: subItem.width }}></Box>
                                                        </Box>
                                                      </Box>
                                                    ))}
                                                  </Box>
                                                )}
                                              </Box>
                                            ))}
                                          </td>
                                        </>
                                      );
                                    }

                                    )}

                                  </tr>
                                </tbody>

                              </table>
                            </Box>
                          </Box>
                        </Box>




                        {
                          ShowSectorAllocation != 2 ? (
                            <Box className={`px-4 my-auto mt-4 ${styles.schemeCardNew}`}>
                              <Box className={`ps-0 ${styles.mainText} text-start fw-bold text-nowrap`}>
                                Sector Allocation
                              </Box>

                              <Box className="px-0">
                                {/* Responsive Scroll Container */}
                                <Box
                                  className="table-responsive"
                                  style={{ overflowX: 'auto' }}
                                >
                                  <table
                                    className={`table table-bordered border-rounded text-center mt-2 ${styles.Top10Table}`}
                                    style={{
                                      minWidth: '1000px',
                                      tableLayout: 'fixed', // Enforces equal column width
                                      borderCollapse: 'separate',
                                      borderSpacing: 0
                                    }}
                                  >
                                    <thead className="border-b border-gray-600">
                                      <tr>
                                        <th className="p-2 text-start" style={{ minWidth: '220px' }}>Sector</th>
                                        {months.map(month => (
                                          <th key={month} className="p-2 text-sm" style={{ width: '220px' }}>{month}</th>
                                        ))}
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {Object.entries(SECTOR_GROUPS).map(([groupName, sectors]) => (
                                        <React.Fragment key={groupName}>
                                          <tr className="text-sm text-gray-300">
                                            <td colSpan={months.length + 1} className="bg-danger text-white fw-bold text-start">
                                              <span className={`mr-2 ${groupName === 'Cyclical' ? 'text-green-400' :
                                                groupName === 'Sensitive' ? 'text-red-400' : 'text-blue-400'
                                                }`}>
                                                {groupName === 'Cyclical' ? <BsArrowRepeat className="me-2 text-success" size={24} /> :
                                                  groupName === 'Sensitive' ? <BsGearWideConnected className="me-2 text-danger" size={24} /> : <BsShield className="me-2 text-primary" size={24} />
                                                }
                                              </span>{groupName}
                                            </td>
                                          </tr>
                                          {sectors.map(sector => (
                                            <tr key={sector} className="border-b border-gray-700">
                                              <td className="py-2 pr-4 text-start" style={{ paddingLeft: 20 }}>
                                                {getSectorsIcons(sector)} {sector}</td>
                                              {months.map(month => {
                                                const data = sectorAllocation[month]?.[sector];
                                                const percent: any = data?.allocationPercent || 0;
                                                const cat = data?.categoryAllocation || 0;
                                                return (
                                                  <td key={month} className="py-2 pr-4">
                                                    <Box className="d-flex align-items-center">
                                                      <Box className="flex-grow-1 bg-light rounded-pill position-relative" style={{ height: "14px" }}>
                                                        <Box
                                                          className={`${styles.bgProgress} rounded-pill`}
                                                          style={{ width: `${percent}%`, height: "100%" }}
                                                        />
                                                        <Box
                                                          className="position-absolute top-0 translate-middle-x border"
                                                          style={{ width: "2px", height: "100%", backgroundColor: "black", left: `${cat}%` }}
                                                        />
                                                      </Box>
                                                    </Box>
                                                  </td>
                                                );
                                              })}
                                            </tr>
                                          ))}
                                        </React.Fragment>
                                      ))}
                                    </tbody>
                                  </table>
                                </Box>
                              </Box>
                            </Box>
                          ) : (<></>
                          )}

                        <Box className={`px-4 my-auto mt-4 ${styles.schemeCardNew}`}>
                          <Box>
                            <Box className={`ps-0 ${styles.mainText} text-start fw-bold text-nowrap`}>
                              Holding Analysis
                            </Box>

                            {/* Responsive Scroll Container */}
                            <Box
                              className="table-responsive"
                              style={{ overflowX: 'auto' }}
                            >
                              <table
                                className={`table table-bordered border-rounded text-center mt-2 ${styles.Top10Table}`}
                                style={{
                                  minWidth: '1000px',
                                  tableLayout: 'fixed', // Enforces equal column width
                                  borderCollapse: 'separate',
                                  borderSpacing: 0
                                }}
                              >
                                <tbody className="border-0">
                                  <tr className="border-0">
                                    <td className="stickyCol border-0 bg-dark text-white text-start align-middle" style={{ minWidth: '220px' }}>

                                    </td>






                                    {topHoldingData?.map((item: any, index: number) => {
                                      return (
                                        <td className="border-0" style={{ width: '220px' }}>
                                          <ReactECharts
                                            option={item.chart}
                                            style={{ height: 200 }}
                                            opts={{ renderer: "svg" }}
                                          />
                                          <Box className={`${styles.SchemeBulletName} justify-content-center align-items-center`}>
                                            <div className={`${styles.SchemeBullet}`} style={{ backgroundColor: "#73c0de" }}></div>
                                            {item.name}
                                          </Box>
                                        </td>
                                      )
                                    })
                                    }


                                  </tr>
                                </tbody>

                              </table>
                            </Box>
                          </Box>
                        </Box>

                        {
                          ShowSectorAllocation != 1 ? (
                            <Box className={`px-4 my-auto mt-4 ${styles.schemeCardNew}`}>
                              <Box>
                                <Box className={`ps-1 ${styles.mainText} text-start fw-bold text-nowrap`}>
                                  Credit Quality
                                </Box>

                                {/* Responsive Scroll Container */}
                                <Box
                                  className="table-responsive"
                                  style={{ overflowX: 'auto' }}
                                >
                                  <table className={`table table-bordered border-rounded text-center mt-2 ${styles.Top10Table}`}
                                    style={{
                                      minWidth: '1000px',
                                      tableLayout: 'fixed', // Enforces equal column width
                                      borderCollapse: 'separate',
                                      borderSpacing: 0
                                    }}>
                                    <thead className="border-b border-gray-600">
                                      <tr>
                                        <th className="text-start" style={{ minWidth: '220px' }}><strong>Investment %<br />Category %</strong></th>
                                        {months.map(month => (
                                          <th key={month} className="p-2" style={{ width: '220px' }}>{month}</th>
                                        ))}
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {creditRatings.map(rating => (
                                        <tr key={rating} className="border-b border-gray-700">
                                          <td className="py-2 pr-4 text-start">{rating}</td>
                                          {months.map(month => {
                                            const data = sectorClassification[month]?.[rating];
                                            const percent = data?.classificationPercent || 0;
                                            const cat = data?.categoryClassification || 0;

                                            return (
                                              <td key={month} className="py-2 pr-4">
                                                <Box className="d-flex align-items-center">
                                                  <Box className="flex-grow-1 bg-light rounded-pill position-relative" style={{ height: "14px" }}>
                                                    <Box
                                                      className={`${styles.bgProgress} rounded-pill`}
                                                      style={{ width: `${percent}%`, height: "100%" }}
                                                    />
                                                    <Box
                                                      className="position-absolute top-0 translate-middle-x border"
                                                      style={{ width: "2px", height: "100%", backgroundColor: "black", left: `${cat}%` }}
                                                    />
                                                  </Box>
                                                </Box>
                                              </td>
                                            );
                                          })}
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </Box>
                              </Box>
                            </Box>
                          ) : (<></>
                          )}

                        {
                          ShowSectorAllocation != 2 ? (
                            <Box className={`px-4 my-auto mt-4 ${styles.schemeCardNew}`}>
                              <Box>
                                <Box className={`ps-0 ${styles.mainText} text-start fw-bold text-nowrap`}>Holding</Box>
                                <Box className={`ps-0 ${styles.mainText} text-start fw-bold text-nowrap`}>Equity</Box>

                                {/* Scrollable table container */}
                                <Box className={`${styles.tableBox} mt-2`}>
                                  <Box className={`${styles.tableResponsive}`}>
                                    <table
                                      className={`table table-bordered border-rounded text-center ${styles.Top10Table}`}
                                      style={{
                                        minWidth: '1000px',
                                        tableLayout: 'fixed', // Enforces equal column width
                                        borderCollapse: 'separate',
                                        borderSpacing: 0
                                      }}
                                    >

                                      <thead>
                                        <tr>
                                          <th className="stickyCol bg-dark text-white text-start align-middle" rowSpan={2} style={{ minWidth: '220px' }}>Security Name</th>
                                          {availableMonths.map(month => (
                                            <th key={month} colSpan={2} style={{ width: '220px' }}>{month}</th>
                                          ))}
                                        </tr>
                                        <tr>
                                          {/* <th></th> */}
                                          {availableMonths.map((month: any, index: number) => {
                                            let Weightage = index == 0 ? toggleWeightage1 : index == 1 ? toggleWeightage2 : index == 2 ? toggleWeightage3 : index == 3 ? toggleWeightage4 : '';
                                            let Shares = index == 0 ? toggleShares1 : index == 1 ? toggleShares2 : index == 2 ? toggleShares3 : index == 3 ? toggleShares4 : '';
                                            return (
                                              <>
                                                <th className="text-center" rowSpan={2} onClick={() => setToggleBtn(Weightage, `${month} Weightage`)} >
                                                  <Tooltip title={(activeSort == `${month} Weightage`) ? (Weightage == '') ? tooltipData.ASC : (Weightage == 'asc') ? tooltipData.DESC : tooltipData.CancelSort : tooltipData.ASC}>
                                                    <div className={(Weightage == 'asc') ?
                                                      `${styles.sortingUp} ${SortCssClass}` : (Weightage == 'desc') ? `${styles.sortingDown} ${SortCssClass}` : `${SortCssClass}`}>
                                                      <div></div>
                                                      <div>Weightage (%)</div>
                                                      <div className="d-flex flex-column">
                                                        <MdArrowDropUp className={`${styles.sortingUp}`} /><MdArrowDropDown className={`${styles.sortingDown}`} /></div>
                                                    </div>
                                                  </Tooltip>
                                                </th>

                                                <th className="text-center" rowSpan={2} onClick={() => setToggleBtn(Shares, `${month} Shares`)} >
                                                  <Tooltip title={(activeSort == `${month} Shares`) ? (Shares == '') ? tooltipData.ASC : (Shares == 'asc') ? tooltipData.DESC : tooltipData.CancelSort : tooltipData.ASC}>
                                                    <div className={(Shares == 'asc') ?
                                                      `${styles.sortingUp} ${SortCssClass}` : (Shares == 'desc') ? `${styles.sortingDown} ${SortCssClass}` : `${SortCssClass}`}>
                                                      <div></div>
                                                      <div>No. of Shares</div>
                                                      <div className="d-flex flex-column">
                                                        <MdArrowDropUp className={`${styles.sortingUp}`} /><MdArrowDropDown className={`${styles.sortingDown}`} /></div>
                                                    </div>
                                                  </Tooltip>
                                                </th>
                                                {/* <th key={`${month}-shares`} className="text-end">No. of Shares</th> */}
                                              </>
                                            )
                                          }
                                          )}
                                        </tr>
                                      </thead>

                                      <tbody>
                                        {filteredHoldingEquityData && filteredHoldingEquityData.length > 0 ? (
                                          filteredHoldingEquityData.map((item: any) => (
                                            <tr key={item.name}>
                                              <td className="stickyCol text-start bg-dark text-white" style={{ minWidth: '220px' }}>
                                                <strong>{item.name}</strong><br />
                                              </td>
                                              {availableMonths.map(month => {
                                                return (
                                                  <React.Fragment key={`${month}-${item.name}`}>
                                                    <td className="text-end">
                                                      {`${(!item[`${month} Weightage`] || item[`${month} Weightage`] == null) ? '-' : item[`${month} Weightage`]?.toFixed(2) + '%'}` || '-'}
                                                    </td>
                                                    <td className="text-end">
                                                      {`${(!item[`${month} Shares`] || item[`${month} Shares`] == null) ? '-' : item[`${month} Shares`]?.toLocaleString(2)}` || '-'}
                                                    </td>
                                                  </React.Fragment>
                                                );
                                              })}
                                            </tr>
                                          ))
                                        ) : (
                                          <tr>
                                            <td colSpan={availableMonths.length * 2 + 1} className="text-center" style={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                                              ----
                                            </td>
                                          </tr>
                                        )}
                                      </tbody>
                                    </table>
                                  </Box>
                                </Box>
                              </Box>
                            </Box>
                          ) : (<></>
                          )}
                        {
                          ShowSectorAllocation != 1 ? (
                            <Box className={`px-4 my-auto mt-4 ${styles.schemeCardNew}`}>
                              <Box>
                                <Box className={`ps-0 ${styles.mainText} text-start fw-bold text-nowrap`}>Holding</Box>
                                <Box className={`ps-0 ${styles.mainText} text-start fw-bold text-nowrap`}>Debt</Box>

                                {/* Scrollable table container */}
                                <Box className={`${styles.tableBox} mt-2`}>
                                  <Box className={`${styles.tableResponsive}`}>
                                    <table
                                      className={`table table-bordered border-rounded text-center ${styles.Top10Table}`}
                                      style={{
                                        minWidth: '1000px',
                                        tableLayout: 'fixed', // Enforces equal column width
                                        borderCollapse: 'separate',
                                        borderSpacing: 0
                                      }}
                                    >

                                      <thead>
                                        <tr>
                                          <th className="stickyCol bg-dark text-white text-start align-middle" rowSpan={2} style={{ minWidth: '220px' }}>Security Name</th>
                                          {availableMonths.map(month => (
                                            <th key={month} colSpan={2} style={{ width: '220px' }}>{month}</th>
                                          ))}
                                        </tr>
                                        <tr>
                                          {/* <th></th> */}
                                          {availableMonths.map((month: any, index: number) => {
                                            let Weightage = index == 0 ? toggleWeightage1Debt : index == 1 ? toggleWeightage2Debt : index == 2 ? toggleWeightage3Debt : index == 3 ? toggleWeightage4Debt : '';
                                            let Shares = index == 0 ? toggleShares1Debt : index == 1 ? toggleShares2Debt : index == 2 ? toggleShares3Debt : index == 3 ? toggleShares4Debt : '';
                                            return (
                                              <>
                                                <th className="text-center" rowSpan={2} onClick={() => setToggleBtnDebt(Weightage, `${month} Weightage`)} >
                                                  <Tooltip title={(activeSortDebt == `${month} Weightage`) ? (Weightage == '') ? tooltipData.ASC : (Weightage == 'asc') ? tooltipData.DESC : tooltipData.CancelSort : tooltipData.ASC}>
                                                    <div className={(Weightage == 'asc') ?
                                                      `${styles.sortingUp} ${SortCssClass}` : (Weightage == 'desc') ? `${styles.sortingDown} ${SortCssClass}` : `${SortCssClass}`}>
                                                      <div></div>
                                                      <div>Weightage (%)</div>
                                                      <div className="d-flex flex-column">
                                                        <MdArrowDropUp className={`${styles.sortingUp}`} /><MdArrowDropDown className={`${styles.sortingDown}`} /></div>
                                                    </div>
                                                  </Tooltip>
                                                </th>

                                                <th className="text-center" rowSpan={2} onClick={() => setToggleBtnDebt(Shares, `${month} Shares`)} >
                                                  <Tooltip title={(activeSortDebt == `${month} Shares`) ? (Shares == '') ? tooltipData.ASC : (Shares == 'asc') ? tooltipData.DESC : tooltipData.CancelSort : tooltipData.ASC}>
                                                    <div className={(Shares == 'asc') ?
                                                      `${styles.sortingUp} ${SortCssClass}` : (Shares == 'desc') ? `${styles.sortingDown} ${SortCssClass}` : `${SortCssClass}`}>
                                                      <div></div>
                                                      <div>No. of Shares</div>
                                                      <div className="d-flex flex-column">
                                                        <MdArrowDropUp className={`${styles.sortingUp}`} /><MdArrowDropDown className={`${styles.sortingDown}`} /></div>
                                                    </div>
                                                  </Tooltip>
                                                </th>
                                                {/* <th key={`${month}-shares`} className="text-end">No. of Shares</th> */}
                                              </>
                                            )
                                          }
                                          )}
                                        </tr>
                                      </thead>

                                      <tbody>
                                        {filteredHoldingDebtData && filteredHoldingDebtData.length > 0 ? (
                                          filteredHoldingDebtData.map((item: any) => (
                                            <tr key={item.name}>
                                              <td className="stickyCol text-start bg-dark text-white" style={{ minWidth: '220px' }}>
                                                <strong>{item.name}</strong><br />
                                              </td>
                                              {availableMonths.map(month => {
                                                return (
                                                  <React.Fragment key={`${month}-${item.name}`}>
                                                    <td className="text-end">
                                                      {`${(!item[`${month} Weightage`] || item[`${month} Weightage`] == null) ? '-' : item[`${month} Weightage`]?.toFixed(2) + '%'}` || '-'}
                                                    </td>
                                                    <td className="text-end">
                                                      {`${(!item[`${month} Shares`] || item[`${month} Shares`] == null) ? '-' : item[`${month} Shares`]?.toLocaleString(2)}` || '-'}
                                                    </td>
                                                  </React.Fragment>
                                                );
                                              })}
                                            </tr>
                                          ))
                                        ) : (
                                          <tr>
                                            <td colSpan={availableMonths.length * 2 + 1} className="text-center" style={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                                              ----
                                            </td>
                                          </tr>
                                        )}
                                      </tbody>
                                    </table>
                                  </Box>
                                </Box>
                              </Box>
                            </Box>
                          ) : (<></>
                          )}

                        <Box className={`px-4 my-auto mt-4 ${styles.schemeCardNew}`}>
                          <Box>
                            <Box className={`ps-0 ${styles.mainText} text-start fw-bold text-nowrap`}>Holding</Box>
                            <Box className={`ps-0 ${styles.mainText} text-start fw-bold text-nowrap`}>Cash & Cash Equivalents</Box>

                            {/* Scrollable table container */}
                            <Box className={`${styles.tableBox} mt-2`}>
                              <Box className={`${styles.tableResponsive}`}>
                                <table
                                  className={`table table-bordered border-rounded text-center ${styles.Top10Table}`}
                                  style={{
                                    minWidth: '1000px',
                                    tableLayout: 'fixed', // Enforces equal column width
                                    borderCollapse: 'separate',
                                    borderSpacing: 0
                                  }}
                                >

                                  <thead>
                                    <tr>
                                      <th className="stickyCol bg-dark text-white text-start align-middle" rowSpan={2} style={{ minWidth: '220px' }}>Security Name</th>
                                      {availableMonths.map(month => (
                                        <th key={month} colSpan={2} style={{ width: '220px' }}>{month}</th>
                                      ))}
                                    </tr>
                                    <tr>
                                      {/* <th></th> */}
                                      {availableMonths.map((month: any, index: number) => {
                                        let Weightage = index == 0 ? toggleWeightage1Cash : index == 1 ? toggleWeightage2Cash : index == 2 ? toggleWeightage3Cash : index == 3 ? toggleWeightage4Cash : '';
                                        let Shares = index == 0 ? toggleShares1Cash : index == 1 ? toggleShares2Cash : index == 2 ? toggleShares3Cash : index == 3 ? toggleShares4Cash : '';
                                        return (
                                          <>
                                            <th className="text-center" rowSpan={2} onClick={() => setToggleBtnCash(Weightage, `${month} Weightage`)} >
                                              <Tooltip title={(activeSortCash == `${month} Weightage`) ? (Weightage == '') ? tooltipData.ASC : (Weightage == 'asc') ? tooltipData.DESC : tooltipData.CancelSort : tooltipData.ASC}>
                                                <div className={(Weightage == 'asc') ?
                                                  `${styles.sortingUp} ${SortCssClass}` : (Weightage == 'desc') ? `${styles.sortingDown} ${SortCssClass}` : `${SortCssClass}`}>
                                                  <div></div>
                                                  <div>Weightage (%)</div>
                                                  <div className="d-flex flex-column">
                                                    <MdArrowDropUp className={`${styles.sortingUp}`} /><MdArrowDropDown className={`${styles.sortingDown}`} /></div>
                                                </div>
                                              </Tooltip>
                                            </th>

                                            <th className="text-center" rowSpan={2} onClick={() => setToggleBtnCash(Shares, `${month} Shares`)} >
                                              <Tooltip title={(activeSortCash == `${month} Shares`) ? (Shares == '') ? tooltipData.ASC : (Shares == 'asc') ? tooltipData.DESC : tooltipData.CancelSort : tooltipData.ASC}>
                                                <div className={(Shares == 'asc') ?
                                                  `${styles.sortingUp} ${SortCssClass}` : (Shares == 'desc') ? `${styles.sortingDown} ${SortCssClass}` : `${SortCssClass}`}>
                                                  <div></div>
                                                  <div>No. of Shares</div>
                                                  <div className="d-flex flex-column">
                                                    <MdArrowDropUp className={`${styles.sortingUp}`} /><MdArrowDropDown className={`${styles.sortingDown}`} /></div>
                                                </div>
                                              </Tooltip>
                                            </th>
                                            {/* <th key={`${month}-shares`} className="text-end">No. of Shares</th> */}
                                          </>
                                        )
                                      }
                                      )}
                                    </tr>
                                  </thead>

                                  <tbody>
                                    {filteredHoldingCashData && filteredHoldingCashData.length > 0 ? (
                                      filteredHoldingCashData.map((item: any) => (
                                        <tr key={item.name}>
                                          <td className="stickyCol text-start bg-dark text-white" style={{ minWidth: '220px' }}>
                                            <strong>{item.name}</strong><br />
                                          </td>
                                          {availableMonths.map(month => {
                                            return (
                                              <React.Fragment key={`${month}-${item.name}`}>
                                                <td className="text-end">
                                                  {`${(!item[`${month} Weightage`] || item[`${month} Weightage`] == null) ? '-' : item[`${month} Weightage`]?.toFixed(2) + '%'}` || '-'}
                                                </td>
                                                <td className="text-end">
                                                  {`${(!item[`${month} Shares`] || item[`${month} Shares`] == null) ? '-' : item[`${month} Shares`]?.toLocaleString(2)}` || '-'}
                                                </td>
                                              </React.Fragment>
                                            );
                                          })}
                                        </tr>
                                      ))
                                    ) : (
                                      <tr>
                                        <td colSpan={availableMonths.length * 2 + 1} className="text-center" style={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                                          ----
                                        </td>
                                      </tr>
                                    )}
                                  </tbody>
                                </table>
                              </Box>
                            </Box>
                          </Box>
                        </Box>

                        <Box className={`px-4 my-auto mt-4 ${styles.schemeCardNew}`}>
                          <Box>
                            <Box className={`ps-0 ${styles.mainText} text-start fw-bold text-nowrap`}>Holding</Box>
                            <Box className={`ps-0 ${styles.mainText} text-start fw-bold text-nowrap`}>Others</Box>

                            {/* Scrollable table container */}
                            <Box className={`${styles.tableBox} mt-2`}>
                              <Box className={`${styles.tableResponsive}`}>
                                <table
                                  className={`table table-bordered border-rounded text-center ${styles.Top10Table}`}
                                  style={{
                                    minWidth: '1000px',
                                    tableLayout: 'fixed', // Enforces equal column width
                                    borderCollapse: 'separate',
                                    borderSpacing: 0
                                  }}
                                >

                                  <thead>
                                    <tr>
                                      <th className="stickyCol bg-dark text-white text-start align-middle" rowSpan={2} style={{ minWidth: '220px' }}>Security Name</th>
                                      {availableMonths.map(month => (
                                        <th key={month} colSpan={2} style={{ width: '220px' }}>{month}</th>
                                      ))}
                                    </tr>
                                    <tr>
                                      {/* <th></th> */}
                                      {availableMonths.map((month: any, index: number) => {
                                        let Weightage = index == 0 ? toggleWeightage1Others : index == 1 ? toggleWeightage2Others : index == 2 ? toggleWeightage3Others : index == 3 ? toggleWeightage4Others : '';
                                        let Shares = index == 0 ? toggleShares1Others : index == 1 ? toggleShares2Others : index == 2 ? toggleShares3Others : index == 3 ? toggleShares4Others : '';
                                        return (
                                          <>
                                            <th className="text-center" rowSpan={2} onClick={() => setToggleBtnOthers(Weightage, `${month} Weightage`)} >
                                              <Tooltip title={(activeSortOthers == `${month} Weightage`) ? (Weightage == '') ? tooltipData.ASC : (Weightage == 'asc') ? tooltipData.DESC : tooltipData.CancelSort : tooltipData.ASC}>
                                                <div className={(Weightage == 'asc') ?
                                                  `${styles.sortingUp} ${SortCssClass}` : (Weightage == 'desc') ? `${styles.sortingDown} ${SortCssClass}` : `${SortCssClass}`}>
                                                  <div></div>
                                                  <div>Weightage (%)</div>
                                                  <div className="d-flex flex-column">
                                                    <MdArrowDropUp className={`${styles.sortingUp}`} /><MdArrowDropDown className={`${styles.sortingDown}`} /></div>
                                                </div>
                                              </Tooltip>
                                            </th>

                                            <th className="text-center" rowSpan={2} onClick={() => setToggleBtnOthers(Shares, `${month} Shares`)} >
                                              <Tooltip title={(activeSortOthers == `${month} Shares`) ? (Shares == '') ? tooltipData.ASC : (Shares == 'asc') ? tooltipData.DESC : tooltipData.CancelSort : tooltipData.ASC}>
                                                <div className={(Shares == 'asc') ?
                                                  `${styles.sortingUp} ${SortCssClass}` : (Shares == 'desc') ? `${styles.sortingDown} ${SortCssClass}` : `${SortCssClass}`}>
                                                  <div></div>
                                                  <div>No. of Shares</div>
                                                  <div className="d-flex flex-column">
                                                    <MdArrowDropUp className={`${styles.sortingUp}`} /><MdArrowDropDown className={`${styles.sortingDown}`} /></div>
                                                </div>
                                              </Tooltip>
                                            </th>
                                            {/* <th key={`${month}-shares`} className="text-end">No. of Shares</th> */}
                                          </>
                                        )
                                      }
                                      )}
                                    </tr>
                                  </thead>

                                  <tbody>
                                    {filteredHoldingOthersData && filteredHoldingOthersData.length > 0 ? (
                                      filteredHoldingOthersData.map((item: any) => (
                                        <tr key={item.name}>
                                          <td className="stickyCol text-start bg-dark text-white" style={{ minWidth: '220px' }}>
                                            <strong>{item.name}</strong><br />
                                          </td>
                                          {availableMonths.map(month => {
                                            return (
                                              <React.Fragment key={`${month}-${item.name}`}>
                                                <td className="text-end">
                                                  {`${(!item[`${month} Weightage`] || item[`${month} Weightage`] == null) ? '-' : item[`${month} Weightage`]?.toFixed(2) + '%'}` || '-'}
                                                </td>
                                                <td className="text-end">
                                                  {`${(!item[`${month} Shares`] || item[`${month} Shares`] == null) ? '-' : item[`${month} Shares`]?.toLocaleString(2)}` || '-'}
                                                </td>
                                              </React.Fragment>
                                            );
                                          })}
                                        </tr>
                                      ))
                                    ) : (
                                      <tr>
                                        <td colSpan={availableMonths.length * 2 + 1} className="text-center" style={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                                          ----
                                        </td>
                                      </tr>
                                    )}
                                  </tbody>
                                </table>
                              </Box>
                            </Box>
                          </Box>
                        </Box>





                      </Box>
                    </Tabs.Content>
                    <Tabs.Content value="performance">
                      <Box>
                        <Box className={`px-1 my-auto mt-2 ${styles.schemeCardNew}`}>
                          <Box>
                            <Box className={`ps-3 ${styles.mainText} text-start fw-bold text-nowrap`}>Growth Of 10,000</Box>
                            {/* {
                              loaderAlphaMonthly ? (
                                <div style={{ width: "100%", height: 400, position: "relative" }}>
                                  <Loader></Loader>
                                </div>
                              ) : <ReactEcharts option={option} />
                            } */}
                            <ReactEcharts option={option} />
                          </Box>
                        </Box>
                        <Box className={`px-1 my-auto mt-4 ${styles.schemeCardNew}`}>
                          <Box>
                            {/* <Box className={`ps-3 ${styles.mainText} text-start fw-bold text-nowrap`}>Returns</Box> */}
                            <Box className={`ps-3 ${styles.mainText} text-start fw-bold text-nowrap`}>Trailing Returns </Box>
                            {/* {
                              loaderAlphaMonthly ? (
                                <div style={{ width: "100%", height: 400, position: "relative" }}>
                                  <Loader></Loader>
                                </div>
                              ) : <ReactEcharts option={optionTrailingReturns} />
                            } */}
                            <ReactEcharts option={optionTrailingReturns} />
                          </Box>
                        </Box>
                        <Box className={`px-1 my-auto mt-4 ${styles.schemeCardNew}`}>
                          <Box>
                            <Box className={`ps-3 ${styles.mainText} text-start fw-bold text-nowrap`}>Calendar Returns</Box>
                            {/* {
                              loaderAlphaMonthly ? (
                                <div style={{ width: "100%", height: 400, position: "relative" }}>
                                  <Loader></Loader>
                                </div>
                              ) : <ReactEcharts option={optionCalendarYearReturns} />
                            } */}
                            <ReactEcharts option={optionCalendarYearReturns} />
                          </Box>
                        </Box>

                        <Box className={`px-1 my-auto mt-4 ${styles.schemeCard}`}>
                          <Box>
                            <Box className={`ps-3 mb-2 ${styles.mainText} text-start fw-bold text-nowrap`}>Rolling Alpha</Box>
                            <Box>
                              <Box className="row p-0">
                                <Box className={`col-12 col-md-6 my-auto mt-0`}>
                                  <Box className={`${styles.schemeCardNew}`}>
                                    <Box className={`px-3 justify-content-right mb-3`}>
                                      <Box className="d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-start justify-content-sm-between gap-2 w-100 flex-wrap">
                                        <Box className={`${styles.mainText} text-start fw-bold text-nowrap`}>
                                          <small>Monthly Alpha</small>
                                        </Box>
                                        <Box className="d-flex flex-wrap flex-row gap-2 w-100 justify-content-sm-end">

                                          <Box className={`${activeTabRollingAlphaMonthly == '3M' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaMonthly('3M')
                                            }}>
                                            <Box className="mx-auto" >3M</Box>
                                          </Box>
                                          <Box className={`${activeTabRollingAlphaMonthly == '6M' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaMonthly('6M')
                                            }}>
                                            <Box className="mx-auto" >6M</Box>
                                          </Box>
                                          <Box className={`${activeTabRollingAlphaMonthly == '1Y' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaMonthly('1Y')
                                            }}>
                                            <Box className="mx-auto" >1Y</Box>
                                          </Box>
                                          <Box className={`${activeTabRollingAlphaMonthly == '2Y' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaMonthly('2Y')
                                            }}>
                                            <Box className="mx-auto" >2Y</Box>
                                          </Box>
                                          <Box className={`${activeTabRollingAlphaMonthly == '3Y' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaMonthly('3Y')
                                            }}>
                                            <Box className="mx-auto">3Y</Box>
                                          </Box>
                                          <Box className={`${activeTabRollingAlphaMonthly == '5Y' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaMonthly('5Y')
                                            }}>
                                            <Box className="mx-auto">5Y</Box>
                                          </Box>
                                        </Box>
                                      </Box>
                                    </Box>

                                    {
                                      loaderAlphaMonthly ? (
                                        <div style={{ width: "100%", height: 450, position: "relative" }}>
                                          <Loader></Loader>
                                        </div>
                                      ) : <ReactEcharts option={optionRollingAlphaMonthly}
                                        style={{ height: 450 }} />
                                    }
                                    {/* <ReactEcharts option={optionRollingAlphaMonthly} /> */}
                                  </Box>
                                </Box>
                                <Box className={`col-12 col-md-6 my-auto mt-0 ms-auto`}>
                                  <Box className={`${styles.schemeCardNew}`}>
                                    <Box className={`px-3 justify-content-right mb-3`}>
                                      <Box className="d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-start justify-content-sm-between gap-2 w-100 flex-wrap">
                                        <Box className={`${styles.mainText} text-start fw-bold text-nowrap`}>
                                          <small>Quarterly Alpha</small>
                                        </Box>
                                        <Box className="d-flex flex-wrap flex-row gap-2 w-100 justify-content-sm-end">

                                          <Box className={`${activeTabRollingAlphaQuarterly == '3M' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaQuarterly('3M')
                                            }}>
                                            <Box className="mx-auto" >3M</Box>
                                          </Box>
                                          <Box className={`${activeTabRollingAlphaQuarterly == '6M' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaQuarterly('6M')
                                            }}>
                                            <Box className="mx-auto" >6M</Box>
                                          </Box>
                                          <Box className={`${activeTabRollingAlphaQuarterly == '1Y' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaQuarterly('1Y')
                                            }}>
                                            <Box className="mx-auto" >1Y</Box>
                                          </Box>
                                          <Box className={`${activeTabRollingAlphaQuarterly == '2Y' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaQuarterly('2Y')
                                            }}>
                                            <Box className="mx-auto" >2Y</Box>
                                          </Box>
                                          <Box className={`${activeTabRollingAlphaQuarterly == '3Y' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaQuarterly('3Y')
                                            }}>
                                            <Box className="mx-auto">3Y</Box>
                                          </Box>
                                          <Box className={`${activeTabRollingAlphaQuarterly == '5Y' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaQuarterly('5Y')
                                            }}>
                                            <Box className="mx-auto">5Y</Box>
                                          </Box>
                                        </Box>
                                      </Box>
                                    </Box>
                                    {
                                      loaderAlphaQuarterly ? (
                                        <div style={{ width: "100%", height: 450, position: "relative" }}>
                                          <Loader></Loader>
                                        </div>
                                      ) : <ReactEcharts option={optionRollingAlphaQuarterly} style={{ height: 450 }} />
                                    }
                                    {/* <ReactEcharts option={optionRollingAlphaQuarterly} /> */}
                                  </Box>
                                </Box>
                              </Box>
                            </Box>
                          </Box>
                        </Box>

                        <Box className={`px-1 my-auto mt-4 ${styles.schemeCard}`}>
                          <Box>
                            <Box>
                              <Box className="row p-0">
                                <Box className={`col-12 col-md-6 my-auto mt-0 ${styles.schemeCard}`}>

                                  <Box className={`${styles.schemeCardNew}`}>
                                    <Box className={`px-3 justify-content-right mb-3`}>
                                      <Box className="d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-start justify-content-sm-between gap-2 w-100 flex-wrap">
                                        <Box className={`${styles.mainText} text-start fw-bold text-nowrap`}>
                                          <small>Half Yearly Alpha</small>
                                        </Box>
                                        <Box className="d-flex flex-wrap flex-row gap-2 w-100 justify-content-sm-end">

                                          <Box className={`${activeTabRollingAlphaHalfYearly == '3M' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaHalfYearly('3M')
                                            }}>
                                            <Box className="mx-auto" >3M</Box>
                                          </Box>
                                          <Box className={`${activeTabRollingAlphaHalfYearly == '6M' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaHalfYearly('6M')
                                            }}>
                                            <Box className="mx-auto" >6M</Box>
                                          </Box>
                                          <Box className={`${activeTabRollingAlphaHalfYearly == '1Y' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaHalfYearly('1Y')
                                            }}>
                                            <Box className="mx-auto" >1Y</Box>
                                          </Box>
                                          <Box className={`${activeTabRollingAlphaHalfYearly == '2Y' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaHalfYearly('2Y')
                                            }}>
                                            <Box className="mx-auto" >2Y</Box>
                                          </Box>
                                          <Box className={`${activeTabRollingAlphaHalfYearly == '3Y' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaHalfYearly('3Y')
                                            }}>
                                            <Box className="mx-auto">3Y</Box>
                                          </Box>
                                          <Box className={`${activeTabRollingAlphaHalfYearly == '5Y' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaHalfYearly('5Y')
                                            }}>
                                            <Box className="mx-auto">5Y</Box>
                                          </Box>
                                        </Box>
                                      </Box>
                                    </Box>
                                    {
                                      loaderAlphaHalfYearly ? (
                                        <div style={{ width: "100%", height: 450, position: "relative" }}>
                                          <Loader></Loader>
                                        </div>
                                      ) : <ReactEcharts option={optionRollingAlphaHalfYearly} style={{ height: 450 }} />
                                    }
                                    {/* <ReactEcharts option={optionRollingAlphaHalfYearly} /> */}
                                  </Box>
                                </Box>
                                <Box className={`col-12 col-md-6 my-auto mt-0 ms-auto`}>
                                  <Box className={`${styles.schemeCardNew}`}>
                                    <Box className={`px-3 justify-content-right mb-3`}>
                                      <Box className="d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-start justify-content-sm-between gap-2 w-100 flex-wrap">
                                        <Box className={`${styles.mainText} text-start fw-bold text-nowrap`}>
                                          <small>Yearly Alpha</small>
                                        </Box>
                                        <Box className="d-flex flex-wrap flex-row gap-2 w-100 justify-content-sm-end">

                                          <Box className={`${activeTabRollingAlphaYearly == '3M' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaYearly('3M')
                                            }}>
                                            <Box className="mx-auto" >3M</Box>
                                          </Box>
                                          <Box className={`${activeTabRollingAlphaYearly == '6M' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaYearly('6M')
                                            }}>
                                            <Box className="mx-auto" >6M</Box>
                                          </Box>
                                          <Box className={`${activeTabRollingAlphaYearly == '1Y' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaYearly('1Y')
                                            }}>
                                            <Box className="mx-auto" >1Y</Box>
                                          </Box>
                                          <Box className={`${activeTabRollingAlphaYearly == '2Y' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaYearly('2Y')
                                            }}>
                                            <Box className="mx-auto" >2Y</Box>
                                          </Box>
                                          <Box className={`${activeTabRollingAlphaYearly == '3Y' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaYearly('3Y')
                                            }}>
                                            <Box className="mx-auto">3Y</Box>
                                          </Box>
                                          <Box className={`${activeTabRollingAlphaYearly == '5Y' ? `${styles.chartTabDark}` : `${styles.chartTabLight}`}`}
                                            onClick={() => {
                                              onChangeRollingAlphaYearly('5Y')
                                            }}>
                                            <Box className="mx-auto">5Y</Box>
                                          </Box>
                                        </Box>
                                      </Box>
                                    </Box>
                                    {
                                      loaderAlphaYearly ? (
                                        <div style={{ width: "100%", height: 450, position: "relative" }}>
                                          <Loader></Loader>
                                        </div>
                                      ) : <ReactEcharts option={optionRollingAlphaYearly} style={{ height: 450 }} />
                                    }
                                    {/* <ReactEcharts option={optionRollingAlphaYearly} /> */}
                                  </Box>
                                </Box>
                              </Box>
                            </Box>
                          </Box>
                        </Box>
                      </Box>
                    </Tabs.Content>
                    <Tabs.Content value="analysis">
                      <Box>
                        <Box
                          className={`ps-1 ${styles.mainText} text-start fw-bold text-nowrap mt-4 cursor-pointer`}
                          onClick={() => setIsOpen(!isOpen)} // Toggle state on click
                        >
                          MF Ratios

                          {/* Equity Analysis */}
                          <Box className={`row mt-3`}>  {/* Wrap both sections inside a single row */}
                            <Box className="col-12">
                              {/* Header */}
                              <Box className="row fw-bold pb-2 mb-1">
                                <Box className="col-3">Equity Analysis</Box>
                                <Box className="col text-center d-none d-sm-block">1 Year</Box>
                                <Box className="col text-center d-none d-sm-block">3 Year</Box>
                                <Box className="col text-center d-none d-sm-block">5 Year</Box>
                              </Box>
                              <Box className={`${styles.borderAnayticsTab} ${styles.schemeCardNew} table-responsive`}>
                                <table width={"100%"} className="border-none">
                                  <tr className="d-sm-none">
                                    <td className="opacity-0">Equity Analysis</td>
                                    <td className="text-center" style={{ minWidth: "300px", paddingTop: 20, paddingBottom: 20 }}>1 Year</td>
                                    <td className="text-center" style={{ minWidth: "300px" }}>3 Year</td>
                                    <td className="text-center" style={{ minWidth: "300px" }}>5 Year</td>
                                  </tr>
                                  {/* Row Generator */}
                                  {equityAnalysi.map((item, idx) => {
                                    const label = Object.keys(item)[0];        // "Alpha", "Mean", "R²"
                                    const metrics: any = item[label];               // array of 1Yr, 3Yr, 5Yr

                                    return (
                                      <tr key={idx} className={`${styles.progressBarRow}`}>
                                        {/* Metric Label */}
                                        <td className={`${styles.labelprogressbar} ${styles.stickyLabel} px-4 col-3 fw-medium`}>{label}</td>

                                        {metrics?.map((yearData: any, i: any) => (
                                          <td className="col" key={yearData.name}>

                                            {/* Min-Max Bar with marker */}
                                            <Box className={`${styles.rangeDesign} d-flex align-items-end`}>
                                              <small className="me-1">Min</small>
                                              <Box className="flex-grow-1 d-flex align-items-center bg-backgroundColor position-relative rounded border" style={{ height: "28px" }}>
                                                {/* Min-Max Numbers */}
                                                <Box className={`${styles.yearDataRange} d-flex justify-content-between position-absolute w-100 px-2`} style={{ fontSize: "12px" }}>
                                                  <small>{yearData.lowest}%</small>
                                                  <small>{yearData.highest}%</small>
                                                </Box>
                                                <Box
                                                  className={`${styles.bgProgress} rounded`}
                                                  style={{ width: `${yearData.calculatePer}%`, height: "100%", borderRadius: 20 }}
                                                >
                                                  {/* Center Text */}
                                                  <Box className={`${styles.yearDataCurrent}`}>{yearData.current}%</Box>
                                                </Box>
                                                <Box
                                                  className="position-absolute top-0 translate-middle-x border"
                                                  style={{ width: "2px", height: "100%", backgroundColor: "black", left: `${yearData.cat_avg_percent}%` }}
                                                >
                                                  <small className={`${styles.yearDataAvg}`}>{yearData.cat_avg}%</small>
                                                </Box>
                                                {/* <Box
                                              className="position-absolute top-0 start-50 translate-middle-x border"
                                              style={{ width: "2px", height: "100%", backgroundColor: "black" }}
                                            /> */}
                                              </Box>
                                              <small className="ms-1">Max</small>
                                            </Box>

                                          </td>
                                        ))}
                                      </tr>
                                    );
                                  })}

                                </table>
                              </Box>
                            </Box>
                          </Box>

                          {/* Risk Ratios */}
                          <Box className={`row mt-3`}>  {/* Wrap both sections inside a single row */}
                            <Box className="col-12">
                              {/* Header */}
                              <Box className="row fw-bold pb-2 mb-1">
                                <Box className="col-3">Risk Ratios</Box>
                                <Box className="col text-center d-none d-sm-block">1 Year</Box>
                                <Box className="col text-center d-none d-sm-block">3 Year</Box>
                                <Box className="col text-center d-none d-sm-block">5 Year</Box>
                              </Box>
                              <Box className={`${styles.borderAnayticsTab} ${styles.schemeCardNew} table-responsive`}>
                                <table width={"100%"} className="border-none">
                                  <tr className="d-sm-none">
                                    <td className="opacity-0">Equity Analysis</td>
                                    <td className="text-center" style={{ minWidth: "300px", paddingTop: 20, paddingBottom: 20 }}>1 Year</td>
                                    <td className="text-center" style={{ minWidth: "300px" }}>3 Year</td>
                                    <td className="text-center" style={{ minWidth: "300px" }}>5 Year</td>
                                  </tr>
                                  {/* Row Generator */}
                                  {riskRatios.map((item, idx) => {
                                    const label = Object.keys(item)[0];        // "Alpha", "Mean", "R²"
                                    const metrics: any = item[label];               // array of 1Yr, 3Yr, 5Yr

                                    return (
                                      <tr key={idx} className={`${styles.progressBarRow}`}>
                                        {/* Metric Label */}
                                        <td className={`${styles.labelprogressbar} ${styles.stickyLabel} px-4 col-3 fw-medium`}>{label}</td>

                                        {metrics?.map((yearData: any, i: any) => (
                                          <td className="col" key={yearData.name}>

                                            {/* Min-Max Bar with marker */}
                                            <Box className={`${styles.rangeDesign} d-flex align-items-end`}>
                                              <small className="me-1">Min</small>
                                              <Box className="flex-grow-1 d-flex align-items-center bg-backgroundColor position-relative rounded border" style={{ height: "28px" }}>
                                                {/* Min-Max Numbers */}
                                                <Box className={`${styles.yearDataRange} d-flex justify-content-between position-absolute w-100 px-2`} style={{ fontSize: "12px" }}>
                                                  <small>{yearData.lowest}%</small>
                                                  <small>{yearData.highest}%</small>
                                                </Box>
                                                <Box
                                                  className={`${styles.bgProgress} rounded`}
                                                  style={{ width: `${yearData.calculatePer}%`, height: "100%", borderRadius: 20 }}
                                                >
                                                  {/* Center Text */}
                                                  <Box className={`${styles.yearDataCurrent}`}>{yearData.current}%</Box>
                                                </Box>
                                                <Box
                                                  className="position-absolute top-0 translate-middle-x border"
                                                  style={{ width: "2px", height: "100%", backgroundColor: "black", left: `${yearData.cat_avg_percent}%` }}
                                                >
                                                  <small className={`${styles.yearDataAvg}`}>{yearData.cat_avg}%</small>
                                                </Box>
                                                {/* <Box
                                              className="position-absolute top-0 start-50 translate-middle-x border"
                                              style={{ width: "2px", height: "100%", backgroundColor: "black" }}
                                            /> */}
                                              </Box>
                                              <small className="ms-1">Max</small>
                                            </Box>

                                          </td>
                                        ))}
                                      </tr>
                                    );
                                  })}
                                </table>
                              </Box>
                            </Box>
                          </Box>

                          {/* Risk-Adjusted Returns */}
                          <Box className={`row mt-3`}>  {/* Wrap both sections inside a single row */}
                            <Box className="col-12">
                              {/* Header */}
                              <Box className="row fw-bold pb-2 mb-1">
                                <Box className="col-3">Risk - Adjusted Returns</Box>
                                <Box className="col text-center d-none d-sm-block">1 Year</Box>
                                <Box className="col text-center d-none d-sm-block">3 Year</Box>
                                <Box className="col text-center d-none d-sm-block">5 Year</Box>
                              </Box>
                              <Box className={`${styles.borderAnayticsTab} ${styles.schemeCardNew} table-responsive`}>
                                <table width={"100%"} className="border-none">
                                  <tr className="d-sm-none">
                                    <td className="opacity-0">Equity Analysis</td>
                                    <td className="text-center" style={{ minWidth: "300px", paddingTop: 20, paddingBottom: 20 }}>1 Year</td>
                                    <td className="text-center" style={{ minWidth: "300px" }}>3 Year</td>
                                    <td className="text-center" style={{ minWidth: "300px" }}>5 Year</td>
                                  </tr>
                                  {/* Row Generator */}
                                  {riskAdjustedReturns.map((item, idx) => {
                                    const label = Object.keys(item)[0];        // "Alpha", "Mean", "R²"
                                    const metrics: any = item[label];               // array of 1Yr, 3Yr, 5Yr

                                    return (
                                      <tr key={idx} className={`${styles.progressBarRow}`}>
                                        {/* Metric Label */}
                                        <td className={`${styles.labelprogressbar} ${styles.stickyLabel} px-4 col-3 fw-medium`}>{label}</td>

                                        {metrics?.map((yearData: any, i: any) => (
                                          <td className="col" key={yearData.name}>

                                            {/* Min-Max Bar with marker */}
                                            <Box className={`${styles.rangeDesign} d-flex align-items-end`}>
                                              <small className="me-1">Min</small>
                                              <Box className="flex-grow-1 d-flex align-items-center bg-backgroundColor position-relative rounded border" style={{ height: "28px" }}>
                                                {/* Min-Max Numbers */}
                                                <Box className={`${styles.yearDataRange} d-flex justify-content-between position-absolute w-100 px-2`} style={{ fontSize: "12px" }}>
                                                  <small>{yearData.lowest}%</small>
                                                  <small>{yearData.highest}%</small>
                                                </Box>
                                                <Box
                                                  className={`${styles.bgProgress} rounded`}
                                                  style={{ width: `${yearData.calculatePer}%`, height: "100%", borderRadius: 20 }}
                                                >
                                                  {/* Center Text */}
                                                  <Box className={`${styles.yearDataCurrent}`}>{yearData.current}%</Box>
                                                </Box>
                                                <Box
                                                  className="position-absolute top-0 translate-middle-x border"
                                                  style={{ width: "2px", height: "100%", backgroundColor: "black", left: `${yearData.cat_avg_percent}%` }}
                                                >
                                                  <small className={`${styles.yearDataAvg}`}>{yearData.cat_avg}%</small>
                                                </Box>
                                                {/* <Box
                                              className="position-absolute top-0 start-50 translate-middle-x border"
                                              style={{ width: "2px", height: "100%", backgroundColor: "black" }}
                                            /> */}
                                              </Box>
                                              <small className="ms-1">Max</small>
                                            </Box>

                                          </td>
                                        ))}
                                      </tr>
                                    );
                                  })}
                                </table>
                              </Box>
                            </Box>
                          </Box>

                          {/* Portfolio Metrics AND Fundamentals */}
                          {
                            ShowSectorAllocation != 2 ? (
                              <Box className={`row`}>  {/* Wrap both sections inside a single row */}
                                <Box className="col-12 col-md-6 mt-3">
                                  {/* Header */}
                                  <Box className="row fw-bold pb-2 mb-1">
                                    <Box className="col-3">Portfolio Metrics</Box>
                                    <Box className="col text-center"></Box>
                                  </Box>
                                  <Box className={`${styles.borderAnayticsTab} ${styles.schemeCardNew} table-responsive`}>
                                    <table width={"100%"} className="border-none">
                                      {/* Row Generator */}
                                      {portfolioMetrics.map((item, idx) => {
                                        const label = Object.keys(item)[0];        // "Alpha", "Mean", "R²"
                                        const metrics: any = item[label];               // array of 1Yr, 3Yr, 5Yr

                                        return (
                                          <tr key={idx} className={`${styles.progressBarRow}`}>
                                            {/* Metric Label */}
                                            <td className={`${styles.labelprogressbar} ${styles.stickyLabel} px-4 col-3 fw-medium`}>{label}</td>

                                            {metrics?.map((yearData: any, i: any) => (
                                              <td className="col" key={yearData.name}>

                                                {/* Min-Max Bar with marker */}
                                                <Box className={`${styles.rangeDesign} d-flex align-items-end`}>
                                                  <small className="me-1">Min</small>
                                                  <Box className="flex-grow-1 d-flex align-items-center bg-backgroundColor position-relative rounded border" style={{ height: "28px" }}>
                                                    {/* Min-Max Numbers */}
                                                    <Box className={`${styles.yearDataRange} d-flex justify-content-between position-absolute w-100 px-2`} style={{ fontSize: "12px" }}>
                                                      <small>{yearData.lowest}%</small>
                                                      <small>{yearData.highest}%</small>
                                                    </Box>
                                                    <Box
                                                      className={`${styles.bgProgress} rounded`}
                                                      style={{ width: `${yearData.calculatePer}%`, height: "100%", borderRadius: 20 }}
                                                    >
                                                      {/* Center Text */}
                                                      <Box className={`${styles.yearDataCurrent}`}>{yearData.current}%</Box>
                                                    </Box>
                                                    <Box
                                                      className="position-absolute top-0 translate-middle-x border"
                                                      style={{ width: "2px", height: "100%", backgroundColor: "black", left: `${yearData.cat_avg_percent}%` }}
                                                    >
                                                      <small className={`${styles.yearDataAvg}`}>{yearData.cat_avg}%</small>
                                                    </Box>
                                                    {/* <Box
                                              className="position-absolute top-0 start-50 translate-middle-x border"
                                              style={{ width: "2px", height: "100%", backgroundColor: "black" }}
                                            /> */}
                                                  </Box>
                                                  <small className="ms-1">Max</small>
                                                </Box>

                                              </td>
                                            ))}
                                          </tr>
                                        );
                                      })}
                                    </table>
                                  </Box>
                                </Box>

                                <Box className="col-12 col-md-6 mt-3">
                                  {/* Header */}
                                  <Box className="row fw-bold pb-2 mb-1">
                                    <Box className="col-3">Fundamentals</Box>
                                    <Box className="col text-center"></Box>
                                  </Box>
                                  <Box className={`${styles.borderAnayticsTab} ${styles.schemeCardNew} table-responsive`}>
                                    <table width={"100%"} className="border-none">
                                      {/* Row Generator */}
                                      {fundamentals.map((item, idx) => {
                                        const label = Object.keys(item)[0];        // "Alpha", "Mean", "R²"
                                        const metrics: any = item[label];               // array of 1Yr, 3Yr, 5Yr

                                        return (
                                          <tr key={idx} className={`${styles.progressBarRow}`}>
                                            {/* Metric Label */}
                                            <td className={`${styles.labelprogressbar} ${styles.stickyLabel} px-4 col-3 fw-medium`}>{label}</td>

                                            {metrics?.map((yearData: any, i: any) => (
                                              <td className="col" key={yearData.name}>

                                                {/* Min-Max Bar with marker */}
                                                <Box className={`${styles.rangeDesign} d-flex align-items-end`}>
                                                  <small className="me-1">Min</small>
                                                  <Box className="flex-grow-1 d-flex align-items-center bg-backgroundColor position-relative rounded border" style={{ height: "28px" }}>
                                                    {/* Min-Max Numbers */}
                                                    <Box className={`${styles.yearDataRange} d-flex justify-content-between position-absolute w-100 px-2`} style={{ fontSize: "12px" }}>
                                                      <small>{yearData.lowest}%</small>
                                                      <small>{yearData.highest}%</small>
                                                    </Box>
                                                    <Box
                                                      className={`${styles.bgProgress} rounded`}
                                                      style={{ width: `${yearData.calculatePer}%`, height: "100%", borderRadius: 20 }}
                                                    >
                                                      {/* Center Text */}
                                                      <Box className={`${styles.yearDataCurrent}`}>{yearData.current}%</Box>
                                                    </Box>
                                                    <Box
                                                      className="position-absolute top-0 translate-middle-x border"
                                                      style={{ width: "2px", height: "100%", backgroundColor: "black", left: `${yearData.cat_avg_percent}%` }}
                                                    >
                                                      <small className={`${styles.yearDataAvg}`}>{yearData.cat_avg}%</small>
                                                    </Box>
                                                    {/* <Box
                                              className="position-absolute top-0 start-50 translate-middle-x border"
                                              style={{ width: "2px", height: "100%", backgroundColor: "black" }}
                                            /> */}
                                                  </Box>
                                                  <small className="ms-1">Max</small>
                                                </Box>

                                              </td>
                                            ))}
                                          </tr>
                                        );
                                      })}
                                    </table>
                                  </Box>
                                </Box>
                              </Box>
                            ) : (<></>
                            )}



                          {/*Debt Analysis AND PRC Matrix */}
                          {
                            ShowSectorAllocation != 1 ? (
                              <Box className={`row mt-3 `}>  {/* Wrap both sections inside a single row */}
                                <Box className="col-12 col-md-6">
                                  {/* Header */}
                                  <Box className="row fw-bold pb-2 mb-1">
                                    <Box className="col-3">Debt Analysis</Box>
                                    <Box className="col text-center"></Box>
                                  </Box>
                                  <Box className={`${styles.borderAnayticsTab} ${styles.debtAnalysis} pt-4`}>
                                    {/* Row Generator */}
                                    <Box className="row align-items-center mb-4">
                                      <Box className={`px-4 col-3 fw-medium`}>YTM</Box>
                                      <Box className="col-3 fw-medium"></Box>
                                      <Box className="col-6 px-4 text-end" >
                                        {currentData?.YTM ? currentData?.YTM?.toFixed(2) : '-'}%
                                      </Box>
                                    </Box>
                                    <Box className="row align-items-center mb-4">
                                      <Box className={`px-4 col-3 fw-medium`}>Modified Duration</Box>
                                      <Box className="col-3 fw-medium"></Box>
                                      <Box className="col-6 px-4 text-end" >
                                        {currentData?.ModifiedDuration ? currentData?.ModifiedDuration?.toFixed(2) : '-'}%
                                      </Box>
                                    </Box>
                                    <Box className="row align-items-center mb-4">
                                      <Box className={`px-4 col-3 fw-medium`}>Average Maturity</Box>
                                      <Box className="col-3 fw-medium"></Box>
                                      <Box className="col-6 px-4 text-end" >
                                        {currentData?.AverageMaturity ? currentData?.AverageMaturity?.toFixed(2) : '-'}%
                                      </Box>
                                    </Box>
                                    <Box className="row align-items-center mb-4">
                                      <Box className={`px-4 col-3 fw-medium`}>Credit Quality</Box>
                                      <Box className="col-3 fw-medium"></Box>
                                      <Box className="col-6 px-4 text-end" >
                                        -
                                      </Box>
                                    </Box>
                                  </Box>
                                </Box>

                                <Box className="col-12 col-md-6">
                                  <Box className="row fw-bold pb-2 mb-1">
                                    <Box className="col-3">PRC Matrix</Box>
                                    <Box className="col text-center"></Box>
                                  </Box>
                                  {/* Header */}
                                  <Box className={`${styles.Top10Table}`}>
                                    <div className={`table-responsive`}>
                                      <div className={`${styles.debtAnalysis} rounded-4`}>
                                        <table className={`table table-bordered text-center align-middle text-white rounded-4 ${styles.customTable}`}>
                                          <thead className="text-white">
                                            <tr>
                                              <th rowSpan={2} className="align-middle text-white">Interest Rate risk</th>
                                              <th colSpan={3} className="text-white">Credit Risk</th>
                                            </tr>
                                            <tr>
                                              <th className="text-white">Relatively Low<br />(Class A)</th>
                                              <th className="text-white">Moderate<br />(Class B)</th>
                                              <th className="text-white">Relatively High<br />(Class C)</th>
                                            </tr>
                                          </thead>
                                          <tbody>
                                            <tr>
                                              <td className="text-white">Relatively Low<br />(Class I)</td>
                                              <td className="text-wrap">
                                                {creditRisk === 'A' && creditIntrestRateRisk === "I" ? currentData.PriorityRiskClass : ""}
                                              </td>
                                              <td className="text-wrap">
                                                {creditRisk === 'B' && creditIntrestRateRisk === "I" ? currentData.PriorityRiskClass : ""}
                                              </td>
                                              <td className="text-wrap">
                                                {creditRisk === 'C' && creditIntrestRateRisk === "I" ? currentData.PriorityRiskClass : ""}
                                              </td>
                                            </tr>
                                            <tr>
                                              <td className="text-white">Moderate<br />(Class II)</td>
                                              <td className="text-wrap">
                                                {creditRisk === 'A' && creditIntrestRateRisk === "II" ? currentData.PriorityRiskClass : ""}
                                              </td>
                                              <td className="text-wrap">
                                                {creditRisk === 'B' && creditIntrestRateRisk === "II" ? currentData.PriorityRiskClass : ""}
                                              </td>
                                              <td className="text-wrap">
                                                {creditRisk === 'C' && creditIntrestRateRisk === "II" ? currentData.PriorityRiskClass : ""}
                                              </td>
                                            </tr>
                                            <tr>
                                              <td className="text-white">Relatively High<br />(Class III)</td>
                                              <td className="text-wrap">
                                                {creditRisk === 'A' && creditIntrestRateRisk === "III" ? currentData.PriorityRiskClass : ""}
                                              </td >
                                              <td className="text-wrap">
                                                {creditRisk === 'B' && creditIntrestRateRisk === "III" ? currentData.PriorityRiskClass : ""}
                                              </td>
                                              <td className="text-wrap">
                                                {creditRisk === 'C' && creditIntrestRateRisk === "III" ? currentData.PriorityRiskClass : ""}
                                              </td>

                                            </tr>
                                          </tbody>
                                        </table>
                                      </div>
                                    </div>
                                  </Box>

                                </Box>
                              </Box>
                            ) : (<></>
                            )}

                        </Box>
                      </Box>
                    </Tabs.Content>
                    <Tabs.Content value="peercomparison">
                      <>
                        <Box>
                          <Box className={`px-1 my-auto mt-4 ${styles.schemeCard}`}>
                            <Box className={`${styles.container}`}>
                              {/* Row 1 */}
                              <Box className="row row-cols-2 row-cols-lg-5 g-4 align-items-stretch">
                                {(peerData.length) ? (
                                  peerData?.map((card: any, idx: any) => {
                                    const backgroundColor = getCardColorClass(card?.scheme_performances[0].NavChangePercentage);
                                    return (
                                      <Box className="col " key={idx}>
                                        <Box
                                          className={`p-3 rounded-4 h-100 ${styles.customCard} ${styles[backgroundColor]}`}
                                          style={{ backgroundColor }}
                                        >
                                          <Box dangerouslySetInnerHTML={{ __html: card?.ms_fullname }} />
                                          <Box className={`pt-2 mb-0 ${styles.cardForNumbers}`}>
                                            {card?.scheme_performances[0]?.OverallRating ? (
                                              <Box className="p-1 d-inline" style={{ backgroundColor: "rgba(0,0,0,0.1)", borderRadius: 5, }}>
                                                <Rate
                                                  value={card?.scheme_performances[0]?.OverallRating}
                                                  disabled
                                                  count={5}
                                                  character={<StarFilled />}
                                                />
                                              </Box>
                                            ) : (
                                              <span></span>
                                            )}
                                          </Box>
                                          <Box className={`pt-2 mb-0 ${styles.cardForNumbers}`}>&#8377;{card?.scheme_performances[0].Nav?.toFixed(2)}</Box>
                                          <Box className={`pt-2 mb-0 ${styles.cardForNumbers}`}>Nav Change: Rs {card?.scheme_performances[0].NavChange?.toFixed(2)} ({card?.scheme_performances[0].NavChangePercentage ? card?.scheme_performances[0].NavChangePercentage?.toFixed(2) + '%' : "N/A"})</Box>
                                          {/* <Box>{card?.scheme_performances[0].NavChangePercentage ? card?.scheme_performances[0].NavChangePercentage.toFixed(2) + '%' : "N/A"}</Box> */}
                                        </Box>
                                      </Box>
                                    );
                                  })
                                ) : loaderPeer ? <div style={{ width: "100%", height: 400, position: "relative" }}>
                                  <Loader></Loader>
                                </div> : <></>}
                              </Box>
                              {/* <Box className="row g-4 align-items-stretch pt-4">
                              <Box className="col-6 col-md-4 col-lg-2">
                                <Box className={`p-3 rounded-4 h-100 ${styles.customCard} ${styles.cardPink1}`}>
                                  <Box>Mirae Asset Nifty<br />Midsmallcap400<br />Momentum Quality 100<br />ETF FoF</Box>
                                  <Box className={`pt-2 mb-0 ${styles.cardForNumbers}`}>₹ 16.58</Box>
                                  <Box>-3.74%</Box>
                                </Box>
                              </Box>


                              <Box className="col-6 col-md-4 col-lg-2">
                                <Box className={`p-3 rounded-4 h-100 ${styles.customCard} ${styles.cardPink2}`}>
                                  <Box>Mirae Asset Nifty<br />Midsmallcap400<br />Momentum Quality 100<br />ETF FoF</Box>
                                  <Box className={`pt-2 mb-0 ${styles.cardForNumbers}`}>₹ 16.58</Box>
                                  <Box>-3.74%</Box>
                                </Box>
                              </Box>


                              <Box className="col-6 col-md-4 col-lg-2">
                                <Box className={`p-3 rounded-4 h-100 ${styles.customCard} ${styles.cardPink3}`}>
                                  <Box>Mirae Asset Nifty<br />Midsmallcap400<br />Momentum Quality 100<br />ETF FoF</Box>
                                  <Box className={`pt-2 mb-0 ${styles.cardForNumbers}`}>₹ 16.58</Box>
                                  <Box>-3.74%</Box>
                                </Box>
                              </Box>


                              <Box className="col-6 col-md-4 col-lg-2">
                                <Box className={`p-3 rounded-4 h-100 ${styles.customCard} ${styles.cardPink4}`}>
                                  <Box>Mirae Asset Nifty<br />Midsmallcap400<br />Momentum Quality 100<br />ETF FoF</Box>
                                  <Box className={`pt-2 mb-0 ${styles.cardForNumbers}`}>₹ 16.58</Box>
                                  <Box>-3.74%</Box>
                                </Box>
                              </Box>


                              <Box className="col-6 col-md-4 col-lg-2">
                                <Box className={`p-3 rounded-4 h-100 ${styles.customCard} ${styles.cardPink5}`}>
                                  <Box>Mirae Asset Nifty<br />Midsmallcap400<br />Momentum Quality 100<br />ETF FoF</Box>
                                  <Box className={`pt-2 mb-0 ${styles.cardForNumbers}`}>₹ 16.58</Box>
                                  <Box>-3.74%</Box>
                                </Box>
                              </Box>


                              <Box className="col-6 col-md-4 col-lg-2">
                                <Box className={`p-3 rounded-4 h-100 ${styles.customCard} ${styles.cardPink5}`}>
                                  <Box>Mirae Asset Nifty<br />Midsmallcap400<br />Momentum Quality 100<br />ETF FoF</Box>
                                  <Box className={`pt-2 mb-0 ${styles.cardForNumbers}`}>₹ 16.58</Box>
                                  <Box>-3.74%</Box>
                                </Box>
                              </Box>


                            </Box> */}

                              {/* Row 3 */}
                              {/* <Box className="row g-4 align-items-stretch pt-4">
                              
                              <Box className="col-6 col-md-4 col-lg-2">
                                <Box className={`p-3 rounded-4 h-100 ${styles.customCard} ${styles.cardRed1}`}>
                                  <Box>Mirae Asset Nifty<br />Midsmallcap400<br />Momentum Quality 100<br />ETF FoF</Box>
                                  <Box className={`pt-2 mb-0 ${styles.cardForNumbers}`}>₹ 16.58</Box>
                                  <Box>-3.74%</Box>
                                </Box>
                              </Box>

                              <Box className="col-6 col-md-4 col-lg-2">
                                <Box className={`p-3 rounded-4 h-100 ${styles.customCard} ${styles.cardRed1}`}>
                                  <Box>Mirae Asset Nifty<br />Midsmallcap400<br />Momentum Quality 100<br />ETF FoF</Box>
                                  <Box className={`pt-2 mb-0 ${styles.cardForNumbers}`}>₹ 16.58</Box>
                                  <Box>-3.74%</Box>
                                </Box>
                              </Box>

                              <Box className="col-6 col-md-4 col-lg-2">
                                <Box className={`p-3 rounded-4 h-100 ${styles.customCard} ${styles.cardRed1}`}>
                                  <Box>Mirae Asset Nifty<br />Midsmallcap400<br />Momentum Quality 100<br />ETF FoF</Box>
                                  <Box className={`pt-2 mb-0 ${styles.cardForNumbers}`}>₹ 16.58</Box>
                                  <Box>-3.74%</Box>
                                </Box>
                              </Box>

                              <Box className="col-6 col-md-4 col-lg-2">
                                <Box className={`p-3 rounded-4 h-100 ${styles.customCard} ${styles.cardRed1}`}>
                                  <Box>Mirae Asset Nifty<br />Midsmallcap400<br />Momentum Quality 100<br />ETF FoF</Box>
                                  <Box className={`pt-2 mb-0 ${styles.cardForNumbers}`}>₹ 16.58</Box>
                                  <Box>-3.74%</Box>
                                </Box>
                              </Box>

                              <Box className="col-6 col-md-4 col-lg-2">
                                <Box className={`p-3 rounded-4 h-100 ${styles.customCard} ${styles.cardRed1}`}>
                                  <Box>Mirae Asset Nifty<br />Midsmallcap400<br />Momentum Quality 100<br />ETF FoF</Box>
                                  <Box className={`pt-2 mb-0 ${styles.cardForNumbers}`}>₹ 16.58</Box>
                                  <Box>-3.74%</Box>
                                </Box>
                              </Box>

                              <Box className="col-6 col-md-4 col-lg-2">
                                <Box className={`p-3 rounded-4 h-100 ${styles.customCard} ${styles.cardRed1}`}>
                                  <Box>Mirae Asset Nifty<br />Midsmallcap400<br />Momentum Quality 100<br />ETF FoF</Box>
                                  <Box className={`pt-2 mb-0 ${styles.cardForNumbers}`}>₹ 16.58</Box>
                                  <Box>-3.74%</Box>
                                </Box>
                              </Box>

                            </Box> */}
                            </Box>
                          </Box>
                        </Box>
                      </>
                    </Tabs.Content>
                    <Tabs.Content value="calculators">
                      <Box>
                        <Tabs.Root value={activeTabHy} onValueChange={setActiveTabHy}>
                          <Box className="d-md-flex justify-content-md-between align-items-center">
                            <Box className={""}>
                              <Box className={`${styles.TabListBg}`}>
                                <Tabs.List className={styles.TabListsmall} aria-label="TrailingReturns">
                                  <TabTriggerNew value="RollingReturn" label="Rolling Return" />
                                  <TabTriggerNew value="SIPReturn" label="SIP Return" />
                                  <TabTriggerNew value="SWPCalculator" label="SWP Calculator" />
                                </Tabs.List>
                              </Box>
                            </Box>
                            {/* <Box className={""}>
                              <Box className={`me-0 ${styles.TabListBg}`}>
                                <Tabs.List className={`${styles.TabList}`} aria-label="Performance Data">
                                  <TabTrigger value="direct" label="Direct" />
                                  <TabTrigger value="regular" label="Regular" />
                                </Tabs.List>
                              </Box>
                            </Box> */}
                          </Box>

                          {/* Rolling Return Start Here */}
                          <div id="RollingReturnId">
                            {/* <Tabs.Content value="RollingReturn"> */}
                            <Box className={`pt-3`}>
                              <Box className={`${styles.mainText} fw-bold`}>Rolling Returns</Box>
                              <Box className={`${styles.note}`}>
                                Calculate rolling returns of the scheme during any time period and for any time frame. For schemes before 1st Jan 2013, switch to regular to get larger history.</Box>

                              <Box className={`${styles.formField} mt-3 mb-3`}>
                                <Box className={`row row-cols-auto row-cols-sm-auto align-items-end g-2`}>
                                  <Box className={`col`}>
                                    <Box className="form-group ms-1">
                                      <label className={`${styles.subLabel}`}>Timeframe</label><br></br>
                                      <ConfigProvider
                                        theme={{
                                          token: {
                                            colorBgContainer: "hsla(190, 91%, 41%, 0.3)",
                                            colorText: "white",
                                            colorBorder: "rgba(255, 255, 255, 0)",
                                            colorIcon: "white",
                                            colorBgElevated: "#0f4053",
                                            colorTextPlaceholder: "#aaa"
                                          },
                                          components: {
                                            Select: {
                                              optionActiveBg: "#09A9C8",
                                              optionSelectedBg: "#737373"
                                            },
                                          },
                                        }}
                                      >

                                        <Select
                                          showSearch
                                          value={frequencyValueTimeframe}
                                          placeholder="Select Timeframe"
                                          optionFilterProp="label"
                                          style={{ width: 150, height: 32 }}
                                          options={frequencyTimeframe.map((item: any) => ({
                                            value: item.value,
                                            label: item.label,
                                          }))}
                                          onChange={onChangeFreqncyTimeframe}
                                          suffixIcon={frequencyArrowDownIcon}
                                        />
                                      </ConfigProvider>
                                    </Box>
                                  </Box>

                                  {/* <Box className={`col`}>
                                    <Box className="form-group ms-1">
                                      <label className={`${styles.subLabel}`}>Rolling</label><br></br>
                                      <ConfigProvider
                                        theme={{
                                          token: {
                                            colorBgContainer: "hsla(190, 91%, 41%, 0.3)",
                                            colorText: "white",
                                            colorBorder: "rgba(255, 255, 255, 0)",
                                            colorIcon: "white",
                                            colorBgElevated: "#0f4053",
                                            colorTextPlaceholder: "#aaa"
                                          },
                                          components: {
                                            Select: {
                                              optionActiveBg: "#09A9C8",
                                              optionSelectedBg: "#737373"
                                            },
                                          },
                                        }}
                                      >

                                        <Select
                                          showSearch
                                          value={frequencyValueRolling}
                                          placeholder="Select Rolling"
                                          optionFilterProp="label"
                                          style={{ width: 150, height: 32 }}
                                          options={frequencyRolling.map((item: any) => ({
                                            value: item.value,
                                            label: item.label,
                                          }))}
                                          onChange={onChangeFreqncyRolling}
                                          suffixIcon={frequencyArrowDownIcon}
                                        />
                                      </ConfigProvider>
                                    </Box>
                                  </Box> */}

                                  <Box className={`col`}>
                                    <Box className="form-group ms-1">
                                      <label className={`${styles.subLabel} mb-1`}>Start Date</label><br></br>
                                      <ConfigProvider
                                        theme={{
                                          token: {
                                            colorBgContainer: "hsla(190, 91%, 41%, 0.3)",
                                            colorText: "white",
                                            colorBorder: "rgba(255, 255, 255, 0)",
                                            colorIcon: "white",
                                            colorBgElevated: "#0f4053",
                                            colorTextPlaceholder: "#aaa"
                                          },
                                          components: {
                                            Select: {
                                              optionActiveBg: "#09A9C8",
                                              optionSelectedBg: "#737373"
                                            },
                                          },
                                        }}
                                      >
                                        <DatePicker
                                          allowClear={
                                            {
                                              clearIcon: clearDateIcon
                                            }
                                          }
                                          onChange={onChangeDateRolling}
                                          style={{ width: 130, height: 32 }}
                                          value={dayjs(formRolling.RollingDateSelect, RollingDateFormat)}
                                          // maxDate={dayjs(RollingtoDate, RollingDateFormat)}
                                          name='RollingDateSelect'
                                          format={'DD-MM-YYYY'}
                                          suffixIcon={<IoCalendarClearOutline color={"#ffffff"} />}
                                        />
                                        {ErrRolling?.RollingDateSelect ? (<p className={`text-start  ${styles.Error}`}>{ErrRolling?.RollingDateSelect}</p>) : (<span></span>)}
                                      </ConfigProvider>
                                    </Box>
                                  </Box>
                                  <Box className={`col`}>
                                    <Box className="form-group ms-1">
                                      <label className={`${styles.subLabel} mb-1`}>End Date</label><br></br>
                                      <ConfigProvider
                                        theme={{
                                          token: {
                                            colorBgContainer: "hsla(190, 91%, 41%, 0.3)",
                                            colorText: "white",
                                            colorBorder: "rgba(255, 255, 255, 0)",
                                            colorIcon: "white",
                                            colorBgElevated: "#0f4053",
                                            colorTextPlaceholder: "#aaa"
                                          },
                                          components: {
                                            Select: {
                                              optionActiveBg: "#09A9C8",
                                              optionSelectedBg: "#737373"
                                            },
                                          },
                                        }}
                                      >
                                        <DatePicker
                                          allowClear={
                                            {
                                              clearIcon: clearDateIcon
                                            }
                                          }
                                          onChange={onChangetoDateRolling}
                                          style={{ width: 130, height: 32 }}
                                          value={dayjs(formRolling.RollingToDate, RollingDateFormat)}
                                          maxDate={dayjs(RollingToDate, RollingDateFormat)}
                                          name='endDate'
                                          format={'DD-MM-YYYY'}
                                          suffixIcon={<IoCalendarClearOutline color={"#ffffff"} />}
                                        />
                                        {ErrRolling?.RollingToDate ? (<p className={`text-start  ${styles.Error}`}>{ErrRolling?.RollingToDate}</p>) : (<span></span>)}
                                      </ConfigProvider>
                                    </Box>
                                  </Box>

                                  <Box className={`col`}>
                                    <Box className="d-flex gap-2">
                                      <button className={`${styles.actionButton}`}
                                        onClick={() => {
                                          goSubmitRolling();
                                        }}
                                      >
                                        Go
                                      </button>
                                    </Box>
                                  </Box>
                                </Box>
                              </Box>

                              <Box className={`row`}>
                                {/* <Box className="container-fluid px-0 mt-4"> */}
                                {
                                  !isDisabledRolling ? (
                                    <Box className={`col-12 col-md-4 mt-0`} >
                                      <Box className={`${styles.schemeCardNew}`} style={{ minHeight: "100%" }} >
                                        <Box className="p-3">
                                          <Box className={`${styles.mainText} text-start fw-bold mb-3`} >Rolling Returns Summary</Box>
                                          <Box className="row">
                                            <Box className="col-md-12">
                                              <table className={`p-5 rounded-sm table table-bordered table-transparent mt-2 ${styles.calculatorTable}`}>
                                                <tbody>
                                                  <tr>
                                                    <td className="fw-bold" >Total number of observations</td>
                                                    <td className="text-end">{rollingReturnsSummary?.totalObservations || rollingReturnsArr?.length || '-'}</td>
                                                  </tr>
                                                  <tr>
                                                    <td className="fw-bold" >Average Return</td>
                                                    <td className="text-end">{rollingReturnsSummary?.average ? `${rollingReturnsSummary.average}%` : '-'}</td>
                                                  </tr>
                                                  <tr>
                                                    <td className="fw-bold" >Median Return</td>
                                                    <td className="text-end">{rollingReturnsSummary?.median ? `${rollingReturnsSummary.median}%` : '-'}</td>
                                                  </tr>
                                                  <tr>
                                                    <td className="fw-bold" >Standard Deviation</td>
                                                    <td className="text-end">{rollingReturnsSummary?.standardDeviation ? `${rollingReturnsSummary.standardDeviation}%` : '-'}</td>
                                                  </tr>
                                                  {/* <tr>
                                                  <td className="fw-bold" >Range</td>
                                                  <td className="text-end" >{rollingReturnsSummary?.range ? `${rollingReturnsSummary.range}%` : '-'}</td>
                                                </tr> */}
                                                  {/* </tbody>
                                            </table>
                                          </Box>
                                          <Box className="col-md-6">
                                            <table className={`rounded-sm table text-end table-bordered table-transparent text-center mt-2 ${styles.calculatorTable} ${styles.customSipTable}`} >
                                              <tbody> */}
                                                  <tr>
                                                    <td className="fw-bold" >Best period</td>
                                                    <td className="text-end">
                                                      <span >
                                                        {rollingReturnsSummary?.bestPeriod?.return || (rollingReturnsSummary?.max ? `${rollingReturnsSummary.max}%` : '-')}
                                                      </span>
                                                      {rollingReturnsSummary?.bestPeriod?.endDate && (
                                                        <div className="text-nowrap">1 year(s) ending on ({dateFormatHoldings(rollingReturnsSummary.bestPeriod.endDate)})
                                                        </div>
                                                      )}
                                                    </td>
                                                  </tr>
                                                  <tr>
                                                    <td className="fw-bold" >Worst period</td>
                                                    <td className="text-end">
                                                      <span >
                                                        {rollingReturnsSummary?.worstPeriod?.return || (rollingReturnsSummary?.min ? `${rollingReturnsSummary.min}%` : '-')}
                                                      </span>
                                                      {rollingReturnsSummary?.worstPeriod?.endDate && (
                                                        <div className="text-nowrap">1 year(s) ending on ({dateFormatHoldings(rollingReturnsSummary.worstPeriod.endDate)})
                                                        </div>
                                                      )}
                                                    </td>
                                                  </tr>
                                                  <tr>
                                                    <td className="fw-bold" >Periods with return &gt; 0%</td>
                                                    <td className="text-end" >{rollingReturnsSummary?.positiveReturns || '-'}</td>
                                                  </tr>
                                                  <tr>
                                                    <td className="fw-bold" >Periods with return &gt; 5%</td>
                                                    <td className="text-end" >{rollingReturnsSummary?.returnsAbove5 || '-'}</td>
                                                  </tr>
                                                  <tr>
                                                    <td className="fw-bold" >Periods with return &gt; 10%</td>
                                                    <td className="text-end" >{rollingReturnsSummary.returnsAbove10 || '-'}</td>
                                                  </tr>
                                                </tbody>
                                              </table>
                                            </Box>
                                          </Box>

                                          {rollingReturnsSummary?.percentages && (
                                            <Box className="mt-4">
                                              <Box className={`${styles.subLabel} fw-bold mb-2`}>Return Consistency (% of the time)</Box>
                                              <table className={`table table-bordered table-striped ${styles.calculatorTable}`}>
                                                <thead>
                                                  <tr>
                                                    <th className="text-center">&lt; 0%</th>
                                                    <th className="text-center">0%-8%</th>
                                                    <th className="text-center">8%-15%</th>
                                                    <th className="text-center">15%-20%</th>
                                                    <th className="text-center">&gt; 20%</th>
                                                  </tr>
                                                </thead>
                                                <tbody>
                                                  <tr>
                                                    <td className="text-center">{rollingReturnsSummary?.percentages?.['< 0%'] || '0%'}</td>
                                                    <td className="text-center">{rollingReturnsSummary?.percentages?.['0%-8%'] || '0%'}</td>
                                                    <td className="text-center">{rollingReturnsSummary?.percentages?.['8%-15%'] || '0%'}</td>
                                                    <td className="text-center">{rollingReturnsSummary?.percentages?.['15%-20%'] || '0%'}</td>
                                                    <td className="text-center">{rollingReturnsSummary?.percentages?.['> 20%'] || '0%'}</td>
                                                  </tr>
                                                </tbody>
                                              </table>
                                            </Box>
                                          )}
                                        </Box>
                                      </Box>
                                    </Box>
                                  ) : null
                                }

                                {/* </Box> */}
                                <Box className={`col-12 col-md-8 my-auto mt-0`}>
                                  <Box className={`${styles.schemeCardNew}`}>
                                    <Box className="p-0">
                                      <Box className="">
                                        <Box className="d-flex justify-content-between align-items-center ps-3 pe-3 pt-2">
                                          <Box className={`${styles.mainText} text-start fw-bold text-nowrap`}>Historical Performance</Box>
                                          <Box className="d-flex gap-2">
                                            {/* <button
                                          className={`btn btn-sm ${rollingReturnsChartType === 'timeSeries' ? 'btn-primary' : 'btn-outline-light'}`}
                                          onClick={() => setRollingReturnsChartType('timeSeries')}
                                          style={{
                                            fontSize: '12px',
                                            padding: '4px 8px',
                                            backgroundColor: rollingReturnsChartType === 'timeSeries' ? '#09A9C8' : 'transparent',
                                            borderColor: '#09A9C8',
                                            color: rollingReturnsChartType === 'timeSeries' ? '#ffffff' : '#09A9C8'
                                          }}
                                        >
                                          Time Series
                                        </button> */}
                                            {/* <button
                                          className={`btn btn-sm ${rollingReturnsChartType === 'distribution' ? 'btn-primary' : 'btn-outline-light'}`}
                                          onClick={() => setRollingReturnsChartType('distribution')}
                                          style={{
                                            fontSize: '12px',
                                            padding: '4px 8px',
                                            backgroundColor: rollingReturnsChartType === 'distribution' ? '#09A9C8' : 'transparent',
                                            borderColor: '#09A9C8',
                                            color: rollingReturnsChartType === 'distribution' ? '#ffffff' : '#09A9C8'
                                          }}
                                        >
                                          Distribution
                                        </button> */}
                                          </Box>
                                        </Box>
                                        {
                                          isDisabledRolling ? (
                                            loader ? (
                                              <div style={{ width: "100%", height: 400, position: "relative" }}>
                                                <Loader></Loader>
                                              </div>
                                            ) : (
                                              <div style={{ width: "100%", height: 400, display: "flex", alignItems: "center", justifyContent: "center" }}>
                                                <Box className="text-center">
                                                  <Box className={`${styles.mainText} mb-2`}>No Data Available</Box>
                                                  <Box className={`${styles.subLabel}`}>Please try different date range or check your selection</Box>
                                                </Box>
                                              </div>
                                            )
                                          ) : (
                                            (rollingReturnsArr && rollingReturnsArr.length > 0) ||
                                              (rollingReturnsSummary?.distributionData && rollingReturnsSummary.distributionData.length > 0) ||
                                              (rollingReturnsSummary?.frequencyData && rollingReturnsSummary.frequencyData.length > 0) ? (
                                              <ReactEcharts
                                                option={optionRollingReturnsDistribution}
                                                style={{ height: 400 }}
                                              />
                                            ) : (
                                              <div style={{ width: "100%", height: 400, display: "flex", alignItems: "center", justifyContent: "center" }}>
                                                <Box className="text-center">
                                                  <Box className={`${styles.mainText} mb-2`}>No Rolling Returns Data</Box>
                                                  <Box className={`${styles.subLabel}`}>Click "Go" to load rolling returns data</Box>
                                                </Box>
                                              </div>
                                            )
                                          )
                                        }

                                      </Box>
                                    </Box>
                                  </Box>
                                </Box>
                              </Box>
                            </Box>

                            <hr className="mt-5 mb-5" style={{ backgroundColor: '#adadad', height: '2px', border: 'none', opacity: 0.5 }} />
                            {/* </Tabs.Content> */}
                          </div>
                          {/* SIP Return Start from here */}
                          <div id="SIPReturnId">
                            {/* <Tabs.Content value="SIPReturn"> */}
                            <Box className={`pt-3`}>
                              <Box id="SIPReturnId" className={`${styles.mainText} fw-bold`}>SIP Returns</Box>
                              <Box className={`${styles.note}`}>
                                Calculate SIP performance of the scheme during any time period. For schemes before 1st Jan 2013, switch to regular to get larger history.</Box>

                              <Box className={`${styles.formField} mt-3 mb-3`}>
                                <Box className={`row row-cols-auto row-cols-sm-auto align-items-end g-2`}>
                                  <Box className={`col`}>

                                    <Box className="form-group">
                                      <label className={`${styles.subLabel} mb-1`}>SIP Amount</label>
                                      <input
                                        type="number"
                                        value={form.SIPAmount}
                                        className={`form-control ${styles.formControl}`}
                                        id="title"
                                        aria-describedby="titleHelp"
                                        placeholder="Enter"
                                        onChange={onChangeSipAmount}
                                        name='SIPAmount'
                                      />
                                    </Box>
                                    {Err?.SIPAmount ? (<Box className={`text-start  ${styles.Error}`}>{Err?.SIPAmount}</Box>) : (<Box></Box>)}
                                  </Box>
                                  <Box className={`col`}>
                                    <Box className="form-group ms-1">
                                      <label className={`${styles.subLabel} mb-1`}>Start Date</label><br></br>
                                      <ConfigProvider
                                        theme={{
                                          token: {
                                            colorBgContainer: "hsla(190, 91%, 41%, 0.3)",
                                            colorText: "white",
                                            colorBorder: "rgba(255, 255, 255, 0)",
                                            colorIcon: "white",
                                            colorBgElevated: "#0f4053",
                                            colorTextPlaceholder: "#aaa"
                                          },
                                          components: {
                                            Select: {
                                              optionActiveBg: "#09A9C8",
                                              optionSelectedBg: "#737373"
                                            },
                                          },
                                        }}
                                      >
                                        <DatePicker
                                          allowClear={
                                            {
                                              clearIcon: clearDateIcon
                                            }
                                          }
                                          onChange={onChangeDate}
                                          style={{ width: 130, height: 32 }}
                                          value={dayjs(form.sipDateSelect, sipDateFormat)}
                                          maxDate={dayjs(toDate, sipDateFormat)}
                                          name='sipDateSelect'
                                          format={'DD-MM-YYYY'}
                                          suffixIcon={<IoCalendarClearOutline color={"#ffffff"} />}
                                        />
                                        {Err?.sipDateSelect ? (<p className={`text-start  ${styles.Error}`}>{Err?.sipDateSelect}</p>) : (<span></span>)}
                                      </ConfigProvider>
                                    </Box>
                                  </Box>
                                  <Box className={`col`}>
                                    <Box className="form-group ms-1">
                                      <label className={`${styles.subLabel} mb-1`}>End Date</label><br></br>
                                      <ConfigProvider
                                        theme={{
                                          token: {
                                            colorBgContainer: "hsla(190, 91%, 41%, 0.3)",
                                            colorText: "white",
                                            colorBorder: "rgba(255, 255, 255, 0)",
                                            colorIcon: "white",
                                            colorBgElevated: "#0f4053",
                                            colorTextPlaceholder: "#aaa"
                                          },
                                          components: {
                                            Select: {
                                              optionActiveBg: "#09A9C8",
                                              optionSelectedBg: "#737373"
                                            },
                                          },
                                        }}
                                      >
                                        <DatePicker
                                          allowClear={
                                            {
                                              clearIcon: clearDateIcon
                                            }
                                          }
                                          onChange={onChangetoDate}
                                          style={{ width: 130, height: 32 }}
                                          value={dayjs(form.sipToDate, sipDateFormat)}
                                          maxDate={dayjs(sipToDate, sipDateFormat)}
                                          name='endDate'
                                          format={'DD-MM-YYYY'}
                                          suffixIcon={<IoCalendarClearOutline color={"#ffffff"} />}
                                        />
                                        {Err?.sipToDate ? (<p className={`text-start  ${styles.Error}`}>{Err?.sipToDate}</p>) : (<span></span>)}
                                      </ConfigProvider>
                                    </Box>
                                  </Box>
                                  <Box className={`col`}>
                                    <Box className="form-group ms-1">
                                      <label className={`${styles.subLabel}`}>Frequency</label><br></br>
                                      <ConfigProvider
                                        theme={{
                                          token: {
                                            colorBgContainer: "hsla(190, 91%, 41%, 0.3)",
                                            colorText: "white",
                                            colorBorder: "rgba(255, 255, 255, 0)",
                                            colorIcon: "white",
                                            colorBgElevated: "#0f4053",
                                            colorTextPlaceholder: "#aaa"
                                          },
                                          components: {
                                            Select: {
                                              optionActiveBg: "#09A9C8",
                                              optionSelectedBg: "#737373"
                                            },
                                          },
                                        }}
                                      >
                                        <Select
                                          showSearch
                                          value={frequencyValue}
                                          placeholder="Select Frequency"
                                          optionFilterProp="label"
                                          style={{ width: 150, height: 32 }}
                                          options={frequency.map((item: any) => ({
                                            value: item.value,
                                            label: item.label,
                                          }))}
                                          onChange={onChangeFreqncy}
                                          suffixIcon={frequencyArrowDownIcon}
                                        />
                                      </ConfigProvider>
                                    </Box>
                                  </Box>
                                  <Box className={`col`}>
                                    <Box className="d-flex gap-2">
                                      <button className={`${styles.actionButton}`}
                                        onClick={() => {
                                          goSipSubmit();
                                        }}
                                      >
                                        Go
                                      </button>
                                    </Box>
                                  </Box>
                                </Box>
                              </Box>

                              <Box className={`row mb-3 align-items-stretch`}>
                                {
                                  isDisabledSIP ? (
                                    <div style={{ width: "100%", height: 400, position: "relative" }}>
                                      <Loader></Loader>
                                    </div>
                                  ) : (
                                    <>
                                      <Box className={`col-12 col-md-3`}>
                                        <Box className={`${styles.mainCard} ${styles.uniformCard}`}>
                                          <Box className={`d-flex flex-column justify-content-between h-100`}>
                                            <Box className={`pb-0 ${styles.cardTitle}`}>XIRR (Annualized return)
                                              <Box className={`${styles.chartText} text-white`}>{summuryData[0]?.Xirr} %</Box>
                                            </Box>

                                            <Box className={`pb-0 ${styles.cardTitle}`}>Total Installments
                                              <Box className={`${styles.chartText} text-white`}>{summuryData[0]?.noOfSip}</Box>
                                            </Box>

                                            <Box className={`pb-0 ${styles.cardTitle}`}>Total Investments
                                              <Box className={`${styles.chartText} text-white`}>₹ {summuryData[0]?.investedamount}</Box>
                                            </Box>

                                            <Box className={`pb-3 pb-md-0 ${styles.cardTitle}`}>Final Corpus
                                              <Box className={`${styles.chartText} text-white`}>₹ {summuryData[0]?.sipMTM}</Box>
                                            </Box>
                                          </Box>
                                        </Box>
                                      </Box>
                                      <Box className={`col-12 col-md-9 my-auto mt-0`}>
                                        <Box className={`${styles.schemeCardNew}`}>
                                          <Box className="p-0">
                                            <Box className="justify-content-md-between">
                                              <ReactECharts
                                                ref={chartRef}
                                                option={PerformanceChart}
                                                style={{ height: 400 }}
                                                opts={{ renderer: "svg" }}
                                              />
                                            </Box>
                                          </Box>
                                        </Box>
                                      </Box>
                                    </>
                                  )
                                }



                              </Box>

                              {
                                !isDisabledSIP ? (
                                  <>
                                    <Box className={`mt-4 ${styles.schemeCardNew}`}>
                                      <Box className={`ps-1 ${styles.mainText} text-start fw-bold text-nowrap`}>No. Of Instances</Box>
                                      <table className={`p-0 rounded-sm table text-end table-bordered table-transparent text-center mt-2 ${styles.calculatorTable} ${styles.customSipTable}`}
                                      >
                                        <thead>
                                          <tr>
                                            <th className="text-start">Period Of SIP</th>
                                            <th>{"< 0%"}</th>
                                            <th>{"0% -8%"}</th>
                                            <th>{"8% - 15%"}</th>
                                            <th>{"15% - 20%"}</th>
                                            <th>{"> 20%"}</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {Object.entries(sipInstancesData)?.map(([year, values]) => (
                                            <tr key={year}>
                                              <td className="text-start">{year} Year</td>
                                              {columns.map((col: any) => (
                                                <td key={col} className="text-end">
                                                  {(values as Record<string, any>)[col]}
                                                </td>
                                              ))}
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    </Box>
                                  </>
                                ) : null
                              }

                            </Box>

                            <hr className="mt-4 mb-4" style={{ backgroundColor: '#adadad', height: '2px', border: 'none', opacity: 0.5 }} />
                            {/* </Tabs.Content> */}
                          </div>
                          {/* SWP Calculator Start from here */}
                          <div id="SWPCalculatorId">
                            {/* <Tabs.Content value="SWPCalculator"> */}
                            <Box className={`pt-3`}>
                              <Box id="SWPCalculatorId" className={`${styles.mainText} fw-bold`}>SWP Calculator</Box>
                              <Box className={`${styles.note}`}>
                                Calculate how SWP would have worked on this scheme during any time period. For schemes before 1st Jan 2013, switch to regular to get larger history.</Box>

                              <Box className={`${styles.formField} mt-3 mb-3`}>
                                <Box className={`row row-cols-auto row-cols-sm-auto align-items-end g-2`}>
                                  <Box className={`col`}>

                                    <Box className="form-group">
                                      <label className={`${styles.subLabel} mb-1`}>Lumsum Amount</label>
                                      <input
                                        type="number"
                                        value={formSWP.LumsumAmount}
                                        className={`form-control ${styles.formControl}`}
                                        id="title"
                                        aria-describedby="titleHelp"
                                        placeholder="Enter"
                                        onChange={onChangeSWPAmount}
                                        name='LumsumAmount'
                                      />
                                      {ErrSWP?.LumsumAmount ? (<Box className={`text-start  ${styles.Error}`}>{ErrSWP?.LumsumAmount}</Box>) : (<Box></Box>)}

                                    </Box>
                                  </Box>

                                  <Box className={`col`}>

                                    <Box className="form-group">
                                      <label className={`${styles.subLabel} mb-1`}>Withdrawal Amount</label>
                                      <input
                                        type="number"
                                        value={formSWP.WithdrawalAmount}
                                        className={`form-control ${styles.formControl}`}
                                        id="title"
                                        aria-describedby="titleHelp"
                                        placeholder="Enter"
                                        onChange={onChangeWithdrawalAmount}
                                        name='WithdrawalAmount'
                                      />
                                      {ErrSWP?.WithdrawalAmount ? (<Box className={`text-start  ${styles.Error}`}>{ErrSWP?.WithdrawalAmount}</Box>) : (<Box></Box>)}
                                      {ErrSWP?.amountRange ? (<p className={`text-start  ${styles.Error}`}>{ErrSWP?.amountRange}</p>) : (<span></span>)}

                                    </Box>
                                  </Box>
                                  <Box className={`col`}>
                                    <Box className="form-group ms-1">
                                      <label className={`${styles.subLabel} mb-1`}>Start Date</label><br></br>
                                      <ConfigProvider
                                        theme={{
                                          token: {
                                            colorBgContainer: "hsla(190, 91%, 41%, 0.3)",
                                            colorText: "white",
                                            colorBorder: "rgba(255, 255, 255, 0)",
                                            colorIcon: "white",
                                            colorBgElevated: "#0f4053",
                                            colorTextPlaceholder: "#aaa"
                                          },
                                          components: {
                                            Select: {
                                              optionActiveBg: "#09A9C8",
                                              optionSelectedBg: "#737373"
                                            },
                                          },
                                        }}
                                      >
                                        <DatePicker
                                          allowClear={
                                            {
                                              clearIcon: clearDateIcon
                                            }
                                          }
                                          onChange={onChangeDateSWP}
                                          style={{ width: 130, height: 32 }}
                                          value={dayjs(formSWP.swpDateSelect, swpDateFormat)}
                                          // maxDate={dayjs(swptoDate, swpDateFormat)}
                                          name='swpDateSelect'
                                          format={'DD-MM-YYYY'}
                                          suffixIcon={<IoCalendarClearOutline color={"#ffffff"} />}
                                        />
                                        {ErrSWP?.swpDateSelect ? (<p className={`text-start  ${styles.Error}`}>{ErrSWP?.swpDateSelect}</p>) : (<span></span>)}
                                        {ErrSWP?.dateRange ? (<p className={`text-start  ${styles.Error}`}>{ErrSWP?.dateRange}</p>) : (<span></span>)}

                                      </ConfigProvider>
                                    </Box>
                                  </Box>
                                  <Box className={`col`}>
                                    <Box className="form-group ms-1">
                                      <label className={`${styles.subLabel} mb-1`}>End Date</label><br></br>
                                      <ConfigProvider
                                        theme={{
                                          token: {
                                            colorBgContainer: "hsla(190, 91%, 41%, 0.3)",
                                            colorText: "white",
                                            colorBorder: "rgba(255, 255, 255, 0)",
                                            colorIcon: "white",
                                            colorBgElevated: "#0f4053",
                                            colorTextPlaceholder: "#aaa"
                                          },
                                          components: {
                                            Select: {
                                              optionActiveBg: "#09A9C8",
                                              optionSelectedBg: "#737373"
                                            },
                                          },
                                        }}
                                      >
                                        <DatePicker
                                          allowClear={
                                            {
                                              clearIcon: clearDateIcon
                                            }
                                          }
                                          onChange={onChangetoDateSWP}
                                          style={{ width: 130, height: 32 }}
                                          value={dayjs(formSWP.swpToDate, swpDateFormat)}
                                          maxDate={dayjs(swpToDate, swpDateFormat)}
                                          name='endDate'
                                          format={'DD-MM-YYYY'}
                                          suffixIcon={<IoCalendarClearOutline color={"#ffffff"} />}
                                        />
                                        {ErrSWP?.swpToDate ? (<p className={`text-start  ${styles.Error}`}>{ErrSWP?.swpToDate}</p>) : (<span></span>)}
                                      </ConfigProvider>
                                    </Box>
                                  </Box>
                                  <Box className={`col`}>
                                    <Box className="form-group ms-1">
                                      <label className={`${styles.subLabel}`}>Period</label><br></br>
                                      <ConfigProvider
                                        theme={{
                                          token: {
                                            colorBgContainer: "hsla(190, 91%, 41%, 0.3)",
                                            colorText: "white",
                                            colorBorder: "rgba(255, 255, 255, 0)",
                                            colorIcon: "white",
                                            colorBgElevated: "#0f4053",
                                            colorTextPlaceholder: "#aaa"
                                          },
                                          components: {
                                            Select: {
                                              optionActiveBg: "#09A9C8",
                                              optionSelectedBg: "#737373"
                                            },
                                          },
                                        }}
                                      >
                                        <Select
                                          showSearch
                                          value={frequencyValueSWP}
                                          placeholder="Select Rolling"
                                          optionFilterProp="label"
                                          style={{ width: 150, height: 32 }}
                                          options={frequencySWP.map((item: any) => ({
                                            value: item.value,
                                            label: item.label,
                                          }))}
                                          onChange={onChangeFreqncySWP}
                                          suffixIcon={frequencyArrowDownIcon}
                                        />
                                        {/* <Select
                                          showSearch
                                          placeholder="Select Rolling"
                                          optionFilterProp="label"
                                          style={{ width: 150, height: 32 }}
                                          options={[
                                            { value: "Weekly", label: "Weekly" },
                                            { value: "Monthly", label: "Monthly" },
                                            { value: "Quarterly", label: "Quarterly" },
                                            { value: "Yearly", label: "Yearly" },
                                          ]}
                                          suffixIcon={frequencyArrowDownIcon}
                                        /> */}
                                      </ConfigProvider>
                                    </Box>
                                  </Box>
                                  <Box className={`col`}>
                                    <Box className="d-flex gap-2">
                                      <button className={`${styles.actionButton}`}
                                        onClick={() => {
                                          goSWPSubmit();
                                        }}
                                      >
                                        Go
                                      </button>
                                    </Box>
                                  </Box>
                                </Box>
                              </Box>


                              {
                                isDisabledSWP ? (
                                  <div style={{ width: "100%", height: 400, position: "relative" }}>
                                    <Loader></Loader>
                                  </div>
                                ) : (<>
                                  <Box className={`row mb-3 align-items-stretch`}>
                                    <Box className={`col my-auto mt-0`}>
                                      <Box className={`${styles.schemeCardNew}`}>
                                        <Box className="p-0">

                                          <ReactECharts
                                            ref={chartRefSwp}
                                            option={PerformanceChartSWP}
                                            style={{ height: 400 }}
                                            opts={{ renderer: "svg" }}
                                          />
                                          {/* <ReactEcharts option={option} /> */}
                                        </Box>
                                      </Box>
                                    </Box>
                                  </Box>

                                  <Box className={`ps-1 ${styles.mainText} text-start fw-bold text-nowrap mt-4`}></Box>
                                  <Box className={`mt-4 ${styles.schemeCardNew}`}>
                                    <table className={`p-5 rounded-sm table text-end table-bordered table-transparent text-center mt-2 ${styles.calculatorTable} ${styles.equalColumnTable}`}>
                                      <thead>
                                        <tr>
                                          <th>XIRR (Annualized return)</th>
                                          <th>Absolute Return</th>
                                          <th>Total Withdrawal Amount</th>
                                          <th>Final Corpus</th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        <tr>
                                          <td className="text-end">{swpData.dataSummary?.Xirr} %</td>
                                          <td className="text-end">{swpData.dataSummary?.AbsoluteReturn} %</td>
                                          <td className="text-end">{swpData.dataSummary?.TotalWithdrawalAmount}</td>
                                          <td className="text-end">{swpData.dataSummary?.FinalCorpus}</td>
                                        </tr>
                                      </tbody>
                                    </table>
                                  </Box>

                                  <Box
                                    className={`ps-1 ${styles.mainText} text-start fw-bold text-nowrap mt-4 cursor-pointer`}
                                    onClick={() => setIsOpen(!isOpen)} // Toggle state on click
                                  >
                                    Summary {isOpen ? <IoCaretUpOutline /> : <IoCaretDownOutline />}
                                  </Box>
                                </>)
                              }



                              {isOpen && ( // Show table only when isOpen is true
                                <Box className={`mt-4 ${styles.schemeCardNew}`}>
                                  <Box className={`table-responsive`}>
                                    <table className={`p-5 rounded-sm table text-end table-bordered table-transparent text-center mt-2 ${styles.calculatorTable} ${styles.equalColumnTable}`}>
                                      <thead>
                                        <tr>
                                          <th>Date</th>
                                          <th>Amount</th>
                                          <th>NAV</th>
                                          <th>Unit Sold</th>
                                          <th>Balance Units</th>
                                          <th>Balanced Amounts ( ₹)</th>
                                        </tr>
                                      </thead>
                                      <tbody>


                                        {swpData.swptperformance?.[0]?.map((item: any, index: any) => {
                                          return (
                                            <tr>
                                              <td className="text-nowrap">{dateFormatHoldings(item.TransactionDate)}</td>
                                              <td className="text-end text-nowrap">{item?.CashOut?.toFixed(2)}</td>
                                              <td className="text-end text-nowrap">{item?.NAVValue?.toFixed(2)}</td>
                                              <td className="text-end text-nowrap">{item?.UnitsChange?.toFixed(2)}</td>
                                              <td className="text-end text-nowrap">{item?.RemainingUnits?.toFixed(2)}</td>
                                              <td className="text-end text-nowrap">{item?.RemainingBalance?.toFixed(2)}</td>
                                            </tr>
                                          )
                                        })
                                        }

                                      </tbody>
                                    </table>
                                  </Box>
                                </Box>
                              )}

                            </Box>
                            {/* </Tabs.Content> */}
                          </div>
                          <Tabs.Content value="regular">
                            Regular
                          </Tabs.Content>
                        </Tabs.Root>
                      </Box>
                    </Tabs.Content>
                    <Tabs.Content value="fundSuitabilityTest">
                      <Box>
                        Fund Suitability Test TAb
                      </Box>
                    </Tabs.Content>
                  </Box>
                </Box>
              </Box>
            </Tabs.Root>
          </Box>
        </Box>
        {/* TAB CODE END HERE */}
      </Box>

      <DialogModal
        open={showModal}
        setOpen={setShowModal}
        css={{
          "@bp0": { width: "70%" },
          "@bp1": { width: "500px" },
          "@bp2": { width: "600px" },
          "@bp3": { width: "530px" },
        }}>
        <Box className={`${styles.mainCard}`}>
          <Box className={`${styles.modalHeader}`}>
            Capital Gains Taxation
          </Box>
          <Box className={`${styles.modalContent}`} style={{ padding: '20px', lineHeight: '1.6', color: '#ffffff' }}>
            <div dangerouslySetInnerHTML={{ __html: taxationOthersArr }} />
          </Box>
        </Box>
      </DialogModal>


      {/* OLD CODE START FROM HERE */}

    </>
  );
};

export default SchemeDetailPopUp;
