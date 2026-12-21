import * as Tabs from "@radix-ui/react-tabs";
import DialogModal from "@ui/AlertDialog/ModalDialog";
import Box from "@ui/Box/Box";
import { Button } from "@ui/Button/Button";
import Group from "@ui/Group/Group";
import Loader from "@ui/SimpleGrid/components/Loader";
import { getAMCList, getCategoryList, getFundPickerList, getFundManagerslist, getFundPickerSchemesExport, 
  getNatureList, getTotalCountSchemes } from "@App/api/scheme";
import Layout from "@App/shared/components/Layout";
import PageSubHeaderModule from "@App/shared/components/PageSubHeader/PageSubHeader";
import { EXPLOREFILTERS, SERVER_FILE_PATH, TransactionType, USER_DATA } from "@App/utils/constants";
import ReactECharts from "echarts-for-react";
import type { NextPage } from "next";
import { useRouter } from 'next/router';
import { useContext, useEffect, useMemo, useState } from "react";
import { BiDownload, BiReset } from "react-icons/bi";
import { CgFormatLineHeight, CgShoppingCart } from "react-icons/cg";
import { HiOutlineCheckCircle } from "react-icons/hi";
import Pagination from "../../ui/DataGrid/components/Pagination";
import style from "./Explore.module.scss";
import star from "/public/star/star0.png";
import star1 from "/public/star/star1.png";
import star2 from "/public/star/star2.png";
import star3 from "/public/star/star3.png";
import star4 from "/public/star/star4.png";
import star5 from "/public/star/star5.png";
//@ts-ignore
import { StarFilled, StarOutlined } from "@ant-design/icons";
import AccountContext from "@App/contexts/AccountContext.tsx/Account.context";
import Person from "@App/icons/Person";
import { showToast } from "@App/services/displayErrorService";
import { SortCssClass, SortCssClassRight, formatDate, getLS, setLS, tooltipData } from "@App/utils/helpers";
import { Rate, Tooltip } from 'antd';
import { saveAs } from "file-saver";
import Router from 'next/router';
import { MdArrowDropDown, MdArrowDropUp } from "react-icons/md";
//@ts-ignore
import "react-range-slider-input/dist/style.css";
import * as XLSX from 'xlsx';
import styles from "../SchemeDetail/SchemeDetail.module.scss";
// import Transaction from "../TransactionModule/TransactionModule";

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

interface TabTriggerProps {
  value: string; // Define the type of value
  label: string; // Define the type of label
  onClick: () => void; // Define the type for the click handler
  isActive: boolean;
}

const ExploreModule: NextPage = () => {


  const [value, setValue] = useState(50); // Initial value
  const [header, setHeader] = useState([]);
  const handleChange = (event: any) => {
    setValue(event.target.value);
  };
  const [progress, setProgress] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [isExportLoading, setExportLoading] = useState<boolean>(false);
  const [showOneTimeModal, setOneTimeShowModal] = useState(false);
  const [showTransModal, setTransModal] = useState(false);
  let [equitySubCategoryArray, setEquitySubCategoryArray] = useState<any>([])
  let [equityCategoryId, setEquityCategoryId] = useState<any>()
  let [showSIPModal, setSIPModal] = useState(false)
  let [schemData, setSchemData] = useState({})
  const [activeSort, setActiveSort] = useState('overall_score')
  const [toggleScheme, setToggleScheme] = useState('')
  const [toggleScore, setToggleScore] = useState('desc')
  const [toggleRating, setToggleRating] = useState('')
  const [togglePerformance, setTogglePerRating] = useState('')
  const [toggleSafety, setToggleSafeRating] = useState('')
  const [toggleVolatility, setToggleVolRating] = useState('')
  const [toggle1Day, setToggle1Day] = useState('')
  const [toggle1Week, setToggle1Week] = useState('')
  const [toggleShort1mth, setToggleShort1mth] = useState('')
  const [toggleShort3mth, setToggleShort3mth] = useState('')
  const [toggleShort6mth, settoggleShort6mth] = useState('')

  const [toggleLong1yr, setToggleLong1yr] = useState('')
  const [toggleLong2yr, setToggleLong2yr] = useState('')
  const [toggleLong3yr, setToggleLong3yr] = useState('')
  const [toggleLong5yr, setToggleLong5yr] = useState('')
  const [toggleLong10yr, setToggleLong10yr] = useState('')
  const [toggleLong15yr, setToggleLong15yr] = useState('')
  const [toggleLongMax, setToggleLongMax] = useState('')

  const [toggleStd1yr, setToggleStd1yr] = useState('')
  const [toggleStd3yr, setToggleStd3yr] = useState('')
  const [toggleStd5yr, setToggleStd5yr] = useState('')

  const [toggleSharpe1yr, setToggleSharpe1yr] = useState('')
  const [toggleSharpe3yr, setToggleSharpe3yr] = useState('')
  const [toggleSharpe5yr, setToggleSharpe5yr] = useState('')

  const [toggleAlpha1yr, setToggleAlpha1yr] = useState('')
  const [toggleAlpha3yr, setToggleAlpha3yr] = useState('')
  const [toggleAlpha5yr, setToggleAlpha5yr] = useState('')

  const [toggleYTM, setToggleYTM] = useState('')
  const [toggleAvgMaturity, setToggleAvgMaturity] = useState('')
  const [toggleModifiedDuration, setToggleModifiedDuration] = useState('')
  const [toggleAvgCreditQuality, setToggleAvgCreditQuality] = useState('')

  const [toggleBeta1yr, setToggleBeta1yr] = useState('')
  const [toggleBeta3yr, setToggleBeta3yr] = useState('')
  const [toggleBeta5yr, setToggleBeta5yr] = useState('')

  const [toggleSortino1yr, setToggleSortino1yr] = useState('')
  const [toggleSortino3yr, setToggleSortino3yr] = useState('')
  const [toggleSortino5yr, setToggleSortino5yr] = useState('')

  const [toggleAum, setToggleAum] = useState('')
  const [toggleCategory, setToggleCategory] = useState('')
  const [toggleFundType, setToggleFundType] = useState('')
  const [toggleExpRatio, setToggleExpRatio] = useState('')
  const [toggleExitLoad, setToggleExitLoad] = useState('')
  const [toggleInceptionDate, setToggleInceptionDate] = useState('')

  const [toggleTurnOverRatio, setToggleTurnOverRatio] = useState('')
  const [toggleStocks, setToggleStocks] = useState('')
  const [toggleLargeCap, setToggleLargeCap] = useState('')
  const [toggleMidCap, setToggleMidCap] = useState('')
  const [toggleSmallCap, setToggleSmallCap] = useState('')
  const [toggleAvgMarketCap, setToggleAvgMarketCap] = useState('')


  const [showAUM, setShowAUM] = useState(true);
  const [showExpRatio, setShowExpRatio] = useState(false);
  const [showInceptionDate, setShowInceptionDate] = useState(false);
  const [showExitLoad, setShowExitLoad] = useState(false);
  const [showFundType, setShowFundType] = useState(false);
  const [showRtn1Day, setShowRtn1Day] = useState(false);
  const [showRtn1Week, setShowRtn1Week] = useState(false);
  const [showRtn1mth, setShowRtn1mth] = useState(false);
  const [showRtn3mth, setShowRtn3mth] = useState(false);
  const [showRtn6mth, setShowRtn6mth] = useState(false);
  const [showRtn1yr, setShowRtn1yr] = useState(true);
  const [showRtn2yr, setShowRtn2yr] = useState(true);
  const [showRtn3yr, setShowRtn3yr] = useState(true);
  const [showRtn5yr, setShowRtn5yr] = useState(true);
  const [showRtn10yr, setShowRtn10yr] = useState(true);
  const [showRtn15yr, setShowRtn15yr] = useState(false);
  const [showRtnMax, setShowRtnMax] = useState(true);
  const [showTurnRatio, setShowTurnRatio] = useState(false);
  const [showStocks, setShowStocks] = useState(false);
  const [showMarketCap, setShowMarketCap] = useState(false);
  const [showLargeCap, setShowLargeCap] = useState(false);
  const [showMidCap, setShowMidCap] = useState(false);
  const [showSmallCap, setShowSmallCap] = useState(false);
  const [showAlpha1yr, setShowAlpha1yr] = useState(false);
  const [showAlpha3yr, setShowAlpha3yr] = useState(true);
  const [showAlpha5yr, setShowAlpha5yr] = useState(false);
  const [showYTM, setShowYTM] = useState(false);
  const [showAvgMaturity, setShowAvgMaturity] = useState(false);
  const [showModifiedDuration, setShowModifiedDuration] = useState(false);
  const [showAvgCreditQuality, setShowAvgCreditQuality] = useState(false);
  const [showBeta1yr, setShowBeta1yr] = useState(false);
  const [showBeta3yr, setShowBeta3yr] = useState(false);
  const [showBeta5yr, setShowBeta5yr] = useState(false);
  const [showSharpe1yr, setShowSharpe1yr] = useState(false);
  const [showSharpe3yr, setShowSharpe3yr] = useState(false);
  const [showSharpe5yr, setShowSharpe5yr] = useState(false);
  const [showSortino1yr, setShowSortino1yr] = useState(false);
  const [showSortino3yr, setShowSortino3yr] = useState(false);
  const [showSortino5yr, setShowSortino5yr] = useState(false);
  const [showStd1yr, setShowStd1yr] = useState(false);
  const [showStd3yr, setShowStd3yr] = useState(false);
  const [showStd5yr, setShowStd5yr] = useState(false);
  const [showPointToPointReturn, setShowPointToPointReturn] = useState(false);
  const [selectCompareCheckbox, setSelectCompareCheckbox] = useState<any>([]);

  const [selectedColumns, setSelectedColumns] = useState(['Scheme', 'OverallRating', 'AUM', 'Rtn1yr', 'Rtn2yr', 'Rtn3yr', 'Rtn5yr', 'Rtn10yr', 'RtnMax', 'Alpha1Y']);

  // const [selectedColumns, setSelectedColumns] = useState(['Scheme', 'OverallRating', 'AUM', 'Rtn1yr', 'Rtn2yr', 'Rtn3yr', 'Rtn5yr', 'Rtn10yr', 'RtnMax', 'Alpha1Y', 'Alpha3Y', 'Alpha5Y', 'Sharpe1Y', 'Sharpe3Y', 'Sharpe5Y', 'Sortino1Y', 'Sortino3Y', 'Sortino5Y', 'Beta1Y', 'Beta3Y', 'Beta5Y', 'Std1Y', 'Std3Y', 'Std5Y', 'YTM', 'AverageMaturity', 'ModifiedDuration', 'AverageCreditQuality']);
  const isSmallScreen = typeof window !== 'undefined' && window.innerWidth <= 430;

  const ratingArray = [
    { value: 5, label: "5 Star" },
    { value: 4, label: "4 Star" },
    { value: 3, label: "3 Star" },
    { value: 2, label: "2 Star" },
    { value: 1, label: "1 Star" }

  ];
  let [filterHideShow, setfilterHideShow] = useState(false);
  let [rangeValue, setRangeValue] = useState({ min: 2, max: 10 });
  let [page, setPage] = useState(1);
  let [limit, setLimit] = useState(50);
  let [totalCount, setTotalCount] = useState(0);
  let [totalFundCount, setTotalFundCount] = useState(0);

  let [schemeData, setSchemeData] = useState([]);
  let [exportData, setexportData] = useState<any>([]);
  const [minValue, setMinValue] = useState(-5);
  const [catAvg, setCatAvg] = useState(16);
  const [maxValue, setMaxValue] = useState(32);

  let [categoryData, setCategoryData] = useState<any>([]);

  let [subCategoryData, setSubCategoryData] = useState<any>([]);
  let [selectCategory, setSelectCategory] = useState<any>([]);
  let [selectSubCategory, setSelectSubCategory] = useState<any>(equitySubCategoryArray);

  const [categories, setCategories] = useState<any>([]);
  const [selectedCategories, setSelectedCategories] = useState<any>({});

  const [selectedCategoryCheckAll, setSelectedCategoryCheckAll] = useState<any>({ [equityCategoryId]: true });

  const [selectedFundHouse, setSelectedFundHouse] = useState<any>({});
  const [selectedFundManager, setSelectedFundManager] = useState<any>({});

  let [inputFromDate, setInputFromDate] = useState<any>();
  let [inputToDate, setInputToDate] = useState<any>();
  let [natureData, setNatureData] = useState<any>([]);
  let [selectNature, setSelectNature] = useState<any>(1);
  let [selectFundType, setSelectFundType] = useState<any>(false);
  const user = getLS(USER_DATA);
  let [selectPlan, setSelectPlan] = useState<any>(user?.user?.userType || 'R');//For Direct, Set to 'D' Later...

  let [fundManagerData, setFundManagerData] = useState<any>([]);
  let [selectFundManagers, setSelectFundManagers] = useState<any>([]);

  let [AMCData, setAMCData] = useState<any>([]);
  let [selectAmc, setSelectAmc] = useState<any>([]);

  let [overallRating, setOverallRating] = useState(ratingArray);
  let [selectOverallRating, setSelectOverallRating] = useState<any>([]);
  let [payload, setPayload] = useState<any>({ page, limit, selectNature, selectPlan })
  let [FundId, setFundId] = useState()
  let [selectedFundHouseAll, setSelectedFundHouseAll] = useState(false)
  let [selectedRatingsAll, setSelectedRatingsAll] = useState(false)

  let [selectedFundManagerAll, setSelectedFundManagerAll] = useState(false)
  let [popUpChart, setPopUpChart] = useState<any>({})
  let [popUpChartAssets, setPopUpChartAssets] = useState<any>({})
  let [analysisChartData, setAnalysisChartData] = useState<any>([]);

  let [activeTab, setActiveTab] = useState<any>("threeYear");
  let [pointToPointReturn, setPointToPointReturn] = useState<any>({ 'fromDate': null, 'toDate': null });
  const [activeTabTop, setActiveTabTop] = useState<string | null>("Category");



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
  console.log(page, 'page')
  const categoryAvgChart = useMemo(() => {
    return {
      series: [
        {
          type: 'gauge',
          startAngle: 180,
          endAngle: 0,
          center: ['49%', '47%'],
          radius: '74%',
          min: minValue,
          max: maxValue,
          splitNumber: 8,
          axisLine: {
            lineStyle: {
              width: 13,
              color: [
                [0.15625, '#E90404'], // Red
                [0.75, '#7BD70B'], // Green
                [1, '#7BD70B'] // Green
              ]
            },
            roundCap: true
          },
          pointer: {
            show: false
          },
          axisTick: {
            show: false
          },
          splitLine: {
            show: false
          },
          axisLabel: {
            distance: -50,
            color: '#FFFFFF',
            fontSize: 8,
            rich: {
              leftPad: {
                padding: [0, 8, 0, 0] // top, right, bottom, left
              },
              rightPad: {
                padding: [0, 0, 0, 6]
              }
            },
            formatter: function (value: any) {
              // Show only minValue, catAvg, and maxValue
              if (value === minValue || value === maxValue) {

                return value;
              }
              return ' '; // Hide all other labels
            },
          },
          detail: {
            fontSize: 8,
            fontWeight: 'normal',
            offsetCenter: [0, '-110%'],
            valueAnimation: true,
            formatter: '{value}%',
            color: '#FFFFFF'
          },
          title: {
            show: false
          },
          data: [
            // {
            //   value: minValue
            // },
            {
              value: catAvg
            },
            // {
            //   value: maxValue
            // }
          ]
        }
      ],
      graphic: [
        {
          type: 'polygon',
          shape: {
            points: [
              [0, -6], // Tip of the triangle (upward)
              [-3, 0],  // Bottom left of the triangle
              [3, 0]    // Bottom right of the triangle
            ]
          },
          style: {
            fill: '#FFFFFF'
          },
          left: '49%',
          top: '18%',
          rotation: Math.PI, // Rotate the triangle to point down
          z: 100
        },
        {
          type: 'text',
          left: '32%',
          top: '32%',
          style: {
            text: '3Yr Avg Returns',
            fill: '#FFFFFF',
            font: '11px Arial',
            textAlign: 'center'
          },
          z: 100
        }
      ]
    };
  }, [catAvg])




  // Toggle column visibility
  const handleCheckboxChange = (column: any, event: any) => {

    console.log(column);

    setSelectedColumns((prevSelected: any) => {
      if (event.target.checked) {
        // If the column is already selected, remove it.
        if (prevSelected.includes(column)) {
          return prevSelected.filter((item: any) => item !== column);
        }
        if (prevSelected.length < 12) {
          return [...prevSelected, column];
        }
        return prevSelected
      } else {
        let indexToRemove = prevSelected.indexOf(column);
        if (indexToRemove >= -1) {
          prevSelected.splice(indexToRemove, 1)
          return prevSelected;
        }
      }
    });
console.log(selectedColumns, 'selectedColumns');

    // Display validation message if more than 12 columns are selected
    if (selectedColumns.length === 12) {
      showToast("warn", "Maximum 12 columns can be chosen.");
    } else {
      switch (column) {
        case 'AUM':
          setShowAUM(!showAUM);
          break;
        case 'ExpRatio':
          setShowExpRatio(!showExpRatio);
          break;
        case 'ExitLoad':
          setShowExitLoad(!showExitLoad);
          break;
        case 'InceptionDate':
          setShowInceptionDate(!showInceptionDate);
          break;
        case 'FundType':
          setShowFundType(!showFundType);
          break;
        case 'Rtn1Day':
          setShowRtn1Day(!showRtn1Day);
          break;
        case 'Rtn1Week':
          setShowRtn1Week(!showRtn1Week);
          break;
        case 'Rtn1mth':
          setShowRtn1mth(!showRtn1mth);
          break;
        case 'Rtn3mth':
          setShowRtn3mth(!showRtn3mth);
          break;
        case 'Rtn6mth':
          setShowRtn6mth(!showRtn6mth);
          break;
        case 'Rtn1yr':
          setShowRtn1yr(!showRtn1yr);
          break;
        case 'Rtn2yr':
          setShowRtn2yr(!showRtn2yr);
          break;
        case 'Rtn3yr':
          setShowRtn3yr(!showRtn3yr);
          break;
        case 'Rtn5yr':
          setShowRtn5yr(!showRtn5yr);
          break;
        case 'Rtn10yr':
          setShowRtn10yr(!showRtn10yr);
          break;
        case 'Rtn15yr':
          setShowRtn15yr(!showRtn15yr);
          break;
        case 'RtnMax':
          setShowRtnMax(!showRtnMax);
          break;
        case 'TurnRatio':
          setShowTurnRatio(!showTurnRatio);
          break;
        case 'Stocks':
          setShowStocks(!showStocks);
          break;
        case 'AvgMarketCap':
          setShowMarketCap(!showMarketCap);
          break;
        case 'LargeCap':
          setShowLargeCap(!showLargeCap);
          break;
        case 'MidCap':
          setShowMidCap(!showMidCap);
          break;
        case 'SmallCap':
          setShowSmallCap(!showSmallCap);
          break;
        case 'Alpha1Y':
          setShowAlpha1yr(!showAlpha1yr);
          break;
        case 'Alpha3Y':
          setShowAlpha3yr(!showAlpha3yr);
          break;
        case 'Alpha5Y':
          setShowAlpha5yr(!showAlpha5yr);
          break;
        case 'Sharpe1Y':
          setShowSharpe1yr(!showSharpe1yr);
          break;
        case 'Sharpe3Y':
          setShowSharpe3yr(!showSharpe3yr);
          break;
        case 'Sharpe5Y':
          setShowSharpe5yr(!showSharpe5yr);
          break;
        case 'Sortino1Y':
          setShowSortino1yr(!showSortino1yr);
          break;
        case 'Sortino3Y':
          setShowSortino3yr(!showSortino3yr);
          break;
        case 'Sortino5Y':
          setShowSortino5yr(!showSortino5yr);
          break;
        case 'Beta1Y':
          setShowBeta1yr(!showBeta1yr);
          break;
        case 'Beta3Y':
          setShowBeta3yr(!showBeta3yr);
          break;
        case 'Beta5Y':
          setShowBeta5yr(!showBeta5yr);
          break;
        case 'Std1Y':
          setShowStd1yr(!showStd1yr);
          break;
        case 'Std3Y':
          setShowStd3yr(!showStd3yr);
          break;
        case 'Std5Y':
          setShowStd5yr(!showStd5yr);
          break;
        case 'YTM':
          setShowYTM(!showYTM);
          break;
        case 'AverageMaturity':
          setShowAvgMaturity(!showAvgMaturity);
          break;
        case 'ModifiedDuration':
          setShowModifiedDuration(!showModifiedDuration);
          break;
        case 'AverageCreditQuality':
          setShowAvgCreditQuality(!showAvgCreditQuality);
          break;
        default:
          break;
      }
    }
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

  function TabTrigger({ value, label, isActive, onClick }: TabTriggerProps) {
    const activeStyle = {
      backgroundColor: "#09a9c8", // Color for active tabs
      // backgroundImage: "linear-gradient(224.12deg, #FF974B -7.18%, #E54BBA 103.01%)",
      color: "white",
    };

    const inactiveStyle = {
      backgroundColor: "#000000", // Color for inactive tabs
      color: "white",
    };

    return (
      <button
        className={`${styles.TabTrigger}`}
        onClick={onClick}
        value={value}
        style={isActive ? activeStyle : inactiveStyle} // Apply styles dynamically
      >
        {label}
      </button>
    );
  }


  const handleTabClick = (value: string) => {
    setActiveTabTop((prev) => (prev === value ? null : value));
  }


  const onChangePeriod = (value: any) => {
    setActiveTab(value)
    if (value == 'oneYear') {
      (showAlpha1yr || showAlpha3yr || showAlpha5yr) ? setShowAlpha1yr(true) : setShowAlpha1yr(false);
      (showSharpe1yr || showSharpe3yr || showSharpe5yr) ? setShowSharpe1yr(true) : setShowSharpe1yr(false);
      (showSortino1yr || showSortino3yr || showSortino5yr) ? setShowSortino1yr(true) : setShowSortino1yr(false);
      (showBeta1yr || showBeta3yr || showBeta5yr) ? setShowBeta1yr(true) : setShowBeta1yr(false);
      (showStd1yr || showStd3yr || showStd5yr) ? setShowStd1yr(true) : setShowStd1yr(false);
      setShowAlpha3yr(false)
      setShowSharpe3yr(false)
      setShowSortino3yr(false)
      setShowBeta3yr(false)
      setShowStd3yr(false)
      setShowAlpha5yr(false)
      setShowSharpe5yr(false)
      setShowSortino5yr(false)
      setShowBeta5yr(false)
      setShowStd5yr(false)
    }
    else if (value == 'threeYear') {
      (showAlpha1yr || showAlpha3yr || showAlpha5yr) ? setShowAlpha3yr(true) : setShowAlpha3yr(false);
      (showSharpe1yr || showSharpe3yr || showSharpe5yr) ? setShowSharpe3yr(true) : setShowSharpe3yr(false);
      (showSortino1yr || showSortino3yr || showSortino5yr) ? setShowSortino3yr(true) : setShowSortino3yr(false);
      (showBeta1yr || showBeta3yr || showBeta5yr) ? setShowBeta3yr(true) : setShowBeta3yr(false);
      (showStd1yr || showStd3yr || showStd5yr) ? setShowStd3yr(true) : setShowStd3yr(false);
      setShowAlpha1yr(false)
      setShowSharpe1yr(false)
      setShowSortino1yr(false)
      setShowBeta1yr(false)
      setShowStd1yr(false)
      setShowAlpha5yr(false)
      setShowSharpe5yr(false)
      setShowSortino5yr(false)
      setShowBeta5yr(false)
      setShowStd5yr(false)
    }
    else if (value == 'fiveYear') {
      (showAlpha1yr || showAlpha3yr || showAlpha5yr) ? setShowAlpha5yr(true) : setShowAlpha5yr(false);
      (showSharpe1yr || showSharpe3yr || showSharpe5yr) ? setShowSharpe5yr(true) : setShowSharpe5yr(false);
      (showSortino1yr || showSortino3yr || showSortino5yr) ? setShowSortino5yr(true) : setShowSortino5yr(false);
      (showBeta1yr || showBeta3yr || showBeta5yr) ? setShowBeta5yr(true) : setShowBeta5yr(false);
      (showStd1yr || showStd3yr || showStd5yr) ? setShowStd5yr(true) : setShowStd5yr(false);
      setShowAlpha1yr(false)
      setShowSharpe1yr(false)
      setShowSortino1yr(false)
      setShowBeta1yr(false)
      setShowStd1yr(false)
      setShowAlpha3yr(false)
      setShowSharpe3yr(false)
      setShowSortino3yr(false)
      setShowBeta3yr(false)
      setShowStd3yr(false)
    }
  }

  const resetPointReturn = () => {
    setInputFromDate(null)
    setInputToDate(null)
    setShowPointToPointReturn(false)
    let getfilters = getLS(EXPLOREFILTERS)
    if (getfilters?.pointToPointReturn) {
      delete getfilters?.pointToPointReturn
    }
    setLS('ExploreFilters', getfilters)


    setPage(1)
    setPayload(getfilters)
    let indexToRemove = selectedColumns.indexOf('PointToPointReturn');
    if (indexToRemove >= -1) {
      selectedColumns.splice(indexToRemove, 1)
    }
  }

  const resetQuantitativeFactors = () => {
    setShowAUM(true);
    setShowExpRatio(false);
    setShowInceptionDate(false);
    setShowExitLoad(false);
    setShowFundType(false);
    setShowRtn1Day(false);
    setShowRtn1Week(false);
    setShowRtn1mth(false);
    setShowRtn3mth(false);
    setShowRtn6mth(false);
    setShowRtn1yr(true);
    setShowRtn2yr(true);
    setShowRtn3yr(true);
    setShowRtn5yr(true);
    setShowRtn10yr(true);
    setShowRtn15yr(false);
    setShowRtnMax(true);
    setShowTurnRatio(false);
    setShowStocks(false);
    setShowMarketCap(false);
    setShowLargeCap(false);
    setShowMidCap(false);
    setShowSmallCap(false);
    setShowAlpha1yr(false);
    setShowAlpha3yr(true);
    setShowAlpha5yr(false);
    setShowYTM(false);
    setShowAvgMaturity(false);
    setShowModifiedDuration(false);
    setShowAvgCreditQuality(false);
    setShowBeta1yr(false);
    setShowBeta3yr(false);
    setShowBeta5yr(false);
    setShowSharpe1yr(false);
    setShowSharpe3yr(false);
    setShowSharpe5yr(false);
    setShowSortino1yr(false);
    setShowSortino3yr(false);
    setShowSortino5yr(false);
    setShowStd1yr(false);
    setShowStd3yr(false);
    setShowStd5yr(false);
    setPointToPointReturn(false);
    setSelectedColumns([]);
    setInputFromDate(null)
    setInputToDate(null)
    setSelectAmc([])
    setSelectFundManagers([])
    setSelectOverallRating([])
    setSelectFundType(false)
    setPointToPointReturn({ 'fromDate': null, 'toDate': null })
    setInputFromDate(null)
    setInputToDate(null)
    setShowPointToPointReturn(false)

    const payloadObj = {
      page,
      limit,
      selectSubCategory: equitySubCategoryArray,
      selectNature: 1,
      selectedCategoryCheckAll: { [equityCategoryId]: true },
      selectPlan: user?.user.userType || 'R'//For Direct, Set to 'D' Later...
    }
    setPage(1)
    setPayload(payloadObj)
    localStorage.removeItem('ExploreFilters')
    setLS('ExploreFilters', payloadObj)
    // getSchemeData(payloadObj)

  }

  const router = useRouter();


  const navigateToFundManager = (event: any, item: any) => {
    let name = item?.scheme_fundmanagers[0]?.manager_name.split(';')[0]
    event.preventDefault();
    Router.push({ pathname: '/FundManager', query: { fundManagerName: name } });
  };

  const handleNavigation = (params: any, event: any, payload: any) => {

    const benchmarkids = params?.scheme_benchmark_mappings?.map((item: any) => item.benchmark_id_FK);
    console.log(benchmarkids);

    event.preventDefault();
    Router.push({ pathname: '/FundCardDetail', query: { id: params.id, isin: params.schemeISIN, selectCategory: params?.categoryid, selectSubCategory: JSON.stringify([params?.subcategory_id]), benchmark_id: JSON.stringify([benchmarkids]), scheme_type: params?.scheme_type, name: params?.name } });
  };

  const [loader, setLoader] = useState(false);


  var index = subCategoryData.findIndex(function (subCategory: any) {
    return subCategory.Name == "Large Cap"
  });




  // const resetFilter = () => {
  //   setSelectCategory([categoryData[0]?.ID])
  //   setSubCategoryData(categoryData[0]?.scheme_subcategories)
  //   setSelectSubCategory([subCategoryData[index]?.id])
  //   setSelectNature(null)
  //   setSelectPlan(null)
  //   setSelectFundType(0)
  //   setSelectAmc([])
  //   setSelectFundManagers([])
  //   setAssetSize([1, 15000])
  //   setAgeSize([0, 30])
  //   setPerfomanceRating([0, 5])
  //   setSafetyRating([0, 5])
  //   setVolatilityRating([0, 5])
  //   setSelectOverallRating([])
  //   setfilterHideShow(false)
  //   const payloadObj = {
  //     page,
  //     limit,
  //     // selectCategory: [categoryData[0]?.ID],
  //     selectSubCategory: [subCategoryData[index]?.id]
  //   }
  //   setPayload(payloadObj)
  //   localStorage.removeItem('ExploreFilters')
  //   // setLS('ExploreFilters',payloadObj)

  //   // getSchemeData(payloadObj)

  // }

  const applyFilterForPagination = (data: any) => {
    const obj = {
      page,
      limit,
      ...data
    };
    const payloadObj = { ...payload, ...obj }

    setLS('ExploreFilters', payloadObj)
    setPayload(payloadObj)
    setfilterHideShow(false)

  }
  const applyFilter = (data: any) => {
    setPage(1)

    const obj = {
      page : 1,
      limit,
      ...data
    };
    const payloadObj = { ...payload, ...obj }

    setLS('ExploreFilters', payloadObj)
    setPayload(payloadObj)
    setfilterHideShow(false)

  }

  const showFundManagerName = (item: any) => {

    return item?.scheme_fundmanagers[0]?.fund_managers_master?.manager_name

  }

  useEffect(() => {
    let debounceTimer: NodeJS.Timeout;
    debounceTimer = setTimeout(async () => {
      // console.log(equitySubCategoryArray);

      // handleCategoryChange(1,true)
      setSelectSubCategory(equitySubCategoryArray)
      setSelectedCategoryCheckAll({ [equityCategoryId]: true })
      setSelectNature(1)
      getSchemeData();
    }, 1000);
    return () => clearTimeout(debounceTimer);
  }, [payload]);

  useEffect(() => {
    getCategoryLists();
    getNatureLists();
    getAMCLists();
    getFundManagerLists();
    getTotalFund();
  }, []);

  useEffect(() => {
    const filters = getLS(EXPLOREFILTERS)

    if (filters) {

      if (filters.selectSubCategory) {
        const numberArray = filters.selectSubCategory.map((str: any) => Number(str));

        setSelectSubCategory(numberArray)
      } else {
        setSelectSubCategory(equitySubCategoryArray)
      }

      if (filters.selectedCategoryCheckAll) {
        setSelectedCategoryCheckAll(filters.selectedCategoryCheckAll)
      } else {
        setSelectedCategoryCheckAll({ [equityCategoryId]: true })
      }

      if (filters.selectedFundHouseAll) {
        setSelectedFundHouseAll(filters.selectedFundHouseAll)
      } else {
        setSelectedFundHouseAll(false)
      }
      if (filters.selectedFundManagerAll) {
        setSelectedFundManagerAll(filters.selectedFundManagerAll)
      } else {
        setSelectedFundManagerAll(false)
      }

      if (filters.selectCategory) {
        setSelectCategory(filters.selectCategory)
      } else {
        setSelectCategory([1])
      }

      if (filters.selectOverallRating) {
        // const ratingArray = filters.selectOverallRating.map((str:any) => Number(str));
        setSelectOverallRating(filters.selectOverallRating)
      } else {
        setSelectOverallRating([])

      }

      if (filters.selectAmc && filters.selectAmc.length > 0) {
        const amcArray = filters.selectAmc.map((str: any) => Number(str));
        setSelectAmc(amcArray)
      } else {
        setSelectAmc([])
      }
      if (filters.selectFundManagers && filters.selectFundManagers.length > 0) {
        const managerArray = filters.selectFundManagers.map((str: any) => Number(str));
        setSelectFundManagers(managerArray)
      } else {
        setSelectFundManagers([])
      }

      if (filters.selectNature) {
        setSelectNature(filters.selectNature)
      } else {
        setSelectNature(1)

      }
      if (filters.pointToPointReturn) {
        setPointToPointReturn(filters.pointToPointReturn)
        setInputFromDate(filters.pointToPointReturn.fromDate)
        setInputToDate(filters.pointToPointReturn.toDate)
        setShowPointToPointReturn(true)
      }
      // if (filters.selectPlan) {
      //   setSelectPlan(filters.selectPlan)
      // } else {
      //   setSelectPlan('Regular')

      // }
      if (filters.selectFundType) {
        setSelectFundType(filters.selectFundType)
      } else {
        setSelectFundType(null)

      }
    } else {
      setSelectCategory([1])
      setSelectSubCategory(equitySubCategoryArray)
      setSelectedCategoryCheckAll({ [equityCategoryId]: true })
      setSelectedFundHouseAll(false)
      setSelectedFundManagerAll(false)
      setSelectNature(1)
      setSelectFundType(0)
      setSelectAmc([])
      setSelectFundManagers([])
      setSelectOverallRating([])
    }

  }, [filterHideShow])

  const getTotalFund = async () => {
    try {
      const data = await getTotalCountSchemes();

      if (data?.data) {

        setTotalFundCount(data?.data?.data)

      }
    } catch (err) {
      console.log(err);
    }
  }

  const getSchemeData = async () => {
    try {
      
      if (payload.selectSubCategory.length == 0) {
        payload.selectSubCategory = equitySubCategoryArray
      }
      setLoader(true);
      const filters = getLS(EXPLOREFILTERS)

      if (filters) {
        if (filters.selectSubCategory) {
          const numberArray = filters.selectSubCategory.map((str: any) => Number(str));
          setSelectSubCategory(numberArray)
        }
        if (filters.selectedCategoryCheckAll) {
          setSelectedCategoryCheckAll(filters.selectedCategoryCheckAll)
        }
        if (filters.selectedFundHouseAll) {
          setSelectedFundHouseAll(filters.selectedFundHouseAll)
        }
        if (filters.selectedFundManagerAll) {
          setSelectedFundManagerAll(filters.selectedFundManagerAll)
        }
        if (filters.selectOverallRating) {
          setSelectOverallRating(filters.selectOverallRating)
        }
        if (filters.selectCategory) {
          setSelectCategory(filters.selectCategory)
        }
        if (filters.selectAmc) {
          const amcArray = filters.selectAmc.map((str: any) => Number(str));
          setSelectAmc(amcArray)
        }
        if (filters.selectFundManagers) {
          const managerArray = filters.selectFundManagers.map((str: any) => Number(str));
          setSelectFundManagers(managerArray)
        }
        if (filters.selectNature) {
          setSelectNature(filters.selectNature)
        }
        if (filters.pointToPointReturn) {
          setPointToPointReturn(filters.pointToPointReturn)
          setInputFromDate(filters.pointToPointReturn.fromDate)
          setInputToDate(filters.pointToPointReturn.toDate)
          setShowPointToPointReturn(true)
        }
        if (filters.selectFundType) {
          setSelectFundType(filters.selectFundType)
        }
        if (payload.sort) {
          filters.sort = payload.sort
        }

        const user = getLS(USER_DATA);
        if (user)
          filters.selectPlan = user?.user?.userType || 'R';//For Direct, Set to 'D' Later...
        else
          filters.selectPlan = 'R'; // Default to Regular if user data is not available, Change it to Direct.
      }

      const obj = (filters) ? filters : payload
      console.log(obj, 'Object ...');
      const data = await getFundPickerList(obj)
      if (data.data) {

        // setexportData(data?.data?.data?.forExport[0]?.exportData);
        setMaxValue(data?.data?.data?.guageValues[0]?.maxValue)
        setMinValue(data?.data?.data?.guageValues[0]?.minValue)
        setCatAvg(data?.data?.data?.guageValues[0]?.catAvg)
        console.log(data?.data?.data?.fundData?.rows,'data?.data?.data?.fundData?.rows');
        
        setSchemeData(data?.data?.data?.fundData?.rows);
        setTotalCount(data?.data?.data?.fundData?.count);
        setLoader(false);
      }
    } catch (error) {
      setLoader(false);
    }
  };

  const ExportSchemeData = async () => {
    try {
      // console.log(payload,'called');
      if (payload.selectSubCategory.length > 0) {
      } else {
        payload.selectSubCategory = equitySubCategoryArray
      }

      setExportLoading(true);
      const filters = getLS(EXPLOREFILTERS)

      if (filters) {
        if (filters.selectSubCategory) {
          const numberArray = filters.selectSubCategory.map((str: any) => Number(str));
          setSelectSubCategory(numberArray)
        }
        if (filters.selectedCategoryCheckAll) {
          setSelectedCategoryCheckAll(filters.selectedCategoryCheckAll)
        }
        if (filters.selectedFundHouseAll) {
          setSelectedFundHouseAll(filters.selectedFundHouseAll)
        }
        if (filters.selectedFundManagerAll) {
          setSelectedFundManagerAll(filters.selectedFundManagerAll)
        }
        if (filters.selectOverallRating) {

          setSelectOverallRating(filters.selectOverallRating)
        }
        if (filters.selectCategory) {

          setSelectCategory(filters.selectCategory)
        }
        if (filters.selectAmc) {
          const amcArray = filters.selectAmc.map((str: any) => Number(str));
          setSelectAmc(amcArray)
        }
        if (filters.selectFundManagers) {
          const managerArray = filters.selectFundManagers.map((str: any) => Number(str));
          setSelectFundManagers(managerArray)
        }
        if (filters.selectNature) {
          setSelectNature(filters.selectNature)
        }
        if (filters.pointToPointReturn) {
          setPointToPointReturn(filters.pointToPointReturn)
          setInputFromDate(filters.pointToPointReturn.fromDate)
          setInputToDate(filters.pointToPointReturn.toDate)
          setShowPointToPointReturn(true)
        }
        if (filters.selectFundType) {
          setSelectFundType(filters.selectFundType)
        }
        // if (filters.selectPlan) {
        //   setSelectPlan(filters.selectPlan)
        // }
        if (payload.sort) {
          filters.sort = payload.sort
        }
      }
      const obj = (filters) ? filters : payload

      const data = await getFundPickerSchemesExport(obj)
      if (data.data) {

        setexportData(data?.data?.data?.forExport[0]?.exportData);

        // setMaxValue(data?.data?.data?.guageValues[0]?.maxValue)
        // setMinValue(data?.data?.data?.guageValues[0]?.minValue)
        // setCatAvg(data?.data?.data?.guageValues[0]?.catAvg)
        // setSchemeData(data?.data?.data?.fundData?.rows);
        // setTotalCount(data?.data?.data?.fundData?.count);
        setExportLoading(false);
      }
    } catch (error) {
      setExportLoading(false);
    }
  };

  useEffect(() => {
    if (exportData.length > 0) {

      exportToExcel()
    }

  }, [exportData])

  const getCategoryLists = async () => {
    try {
      const data = await getCategoryList();
      if (data.data) {
        setCategoryData(data?.data?.data)
        setCategories(data?.data?.data);
        setSelectCategory([data?.data?.data[0].ID])
        setSubCategoryData(data?.data?.data[0].scheme_subcategories)
        // console.log(data?.data?.data);
        const filterCategory = data?.data?.data.filter((item: any) => item.Name == 'Equity');
        // console.log(filterCategory);
        setEquityCategoryId(filterCategory[0]?.ID)
        const subCatid = filterCategory[0].scheme_subcategories.map((item: any) => item.id);
        // const subCatids = subCatid.map(String);
        // console.log(subCatid);
        setEquitySubCategoryArray(subCatid)
        let equityID = filterCategory[0]?.ID

        const payloadObj = {
          page,
          limit,
          selectSubCategory: subCatid,
          selectedCategoryCheckAll: { [equityID]: true },
          selectNature: 1,
          selectPlan: user?.user?.userType || 'R'//For Direct, Set to 'D' Later...
        }
        setPage(1)
        setPayload(payloadObj)
      }
    } catch (error) {
    }
  };

  const handleCategoryChangeVal = (categoryId: any, isChecked: any) => {
    let CatArray: any = [];
    let subCatArray: any = [];
    let catObj = {}

    let obj: any = {
      selectNature,
      selectPlan,
      selectFundType,
      selectAmc,
      selectFundManagers,
      selectOverallRating
    }
    setSelectedCategoryCheckAll((prevSelected: any) => {

      let objDefualt
      if (!prevSelected) {
        objDefualt = prevSelected
      } else {
        const defobj = { [equityCategoryId]: true }
        objDefualt = { ...defobj, ...prevSelected }
      }
      const catupdated = { ...objDefualt, [categoryId]: isChecked };

      for (const [key, value] of Object.entries(catupdated)) {
        if (value === true) {
          const foundValue = CatArray.find((num: string) => num === key);
          if (!foundValue) {
            CatArray.push(key);
          }

        }
      }
      setSelectCategory(CatArray)
      catObj = catupdated;
      obj.selectedCategoryCheckAll = catObj



      return catupdated;
    });
    const findCategory: any = categoryData.find((item: any) => { return item.ID == categoryId })
    if (findCategory) {
      const array = findCategory.scheme_subcategories.map((item: any) => { return item.id })

      setSelectSubCategory((prevSelected: any) => {
        let updated: any;
        if (isChecked) {
          const merge = [...prevSelected, ...array];
          updated = Array.from(new Set(merge));
          // console.log(updated, 'updated')


        } else {
          updated = prevSelected.filter((item: any) => { return !array.includes(item) });


        }
        const foundValue = subCatArray.find((num: string) => { return updated.includes(num) });
        if (!foundValue) {

          subCatArray.push(...updated);
        }
        return updated
      })
    }


    obj.selectCategory = CatArray;
    obj.selectSubCategory = subCatArray;
    return obj
  };


  const handleCategoryChange = async (categoryId: any, isChecked: any) => {
    let obj = await handleCategoryChangeVal(categoryId, isChecked)

    applyFilter(obj)

  };

  const handleSubcategoryChangeval = (subcategoryId: any, isChecked: any, categoryID: any) => {
    let catobj = {}
    let subCatArray: any = [];
    let obj: any = {
      selectCategory,
      selectNature,
      selectPlan,
      selectFundType,
      selectAmc,
      selectFundManagers,
      selectOverallRating
    }
    setSelectSubCategory((prevSelected: any) => {
      let updated: any;
      if (isChecked) {
        const merge = [...prevSelected, subcategoryId];
        updated = Array.from(new Set(merge));


      } else {
        updated = prevSelected.filter((item: any) => { return item != subcategoryId });


      }
      const foundValue = subCatArray.find((num: string) => { return updated.includes(num) });
      if (!foundValue) {

        subCatArray.push(...updated);
      }

      const subcategoryIds = categories.find((cat: any) => cat.ID === categoryID)?.scheme_subcategories.map((sub: any) => sub.id);
      const commonValues = subCatArray.filter((value: any) => { return subcategoryIds.includes(Number(value)) });
      setSelectedCategoryCheckAll((prevSelected: any) => {
        let catupdated = { ...prevSelected, [categoryID]: false };
        if (subcategoryIds.length == commonValues.length) {
          catupdated = { ...prevSelected, [categoryID]: true };
        }
        catobj = catupdated
        obj.selectedCategoryCheckAll = catupdated
        return catupdated;
      });
      return updated
    })


    obj.selectSubCategory = subCatArray

    return obj
  };

  const handleSubcategoryChange = async (subcategoryId: any, isChecked: any, categoryID: any) => {
    let obj = await handleSubcategoryChangeval(subcategoryId, isChecked, categoryID)
    applyFilter(obj)

  };

  const handleFundHouseChangeVal = (AmcId: any, isChecked: any) => {
    let amcArray: any = [];
    setSelectAmc((prevSelected: any) => {
      let updated: any = [];

      if (isChecked) {

        const merge = [...prevSelected, AmcId];

        updated = Array.from(new Set(merge));
      } else {
        updated = prevSelected.filter((item: any) => { return item != AmcId });

      }
      const foundValue = amcArray.find((num: string) => { return updated.includes(num) });
      if (!foundValue) {

        amcArray.push(...updated);
      }
      return updated;
    })
    let catupdated = false
    if (AMCData.length == amcArray.length) {
      catupdated = true;
    }
    setSelectedFundHouseAll(catupdated)

    let obj = {
      selectCategory,
      selectSubCategory,
      selectedCategoryCheckAll,
      selectedFundHouseAll: catupdated,
      selectedFundManagerAll,
      selectNature,
      selectPlan,
      selectFundType,
      selectAmc: amcArray,
      selectFundManagers,
      selectOverallRating
    }
    return obj
  };


  const handleFundHouseChange = async (AmcId: any, isChecked: any) => {
    let obj = await handleFundHouseChangeVal(AmcId, isChecked)
    applyFilter(obj)

  };

  const handleCheckAllFundHouseVal = (isChecked: any) => {
    let amcArray: any = [];
    const amc = AMCData.map((item: any) => { return item.value })

    setSelectAmc((prevSelected: any) => {
      let updated: any;
      if (isChecked) {

        updated = Array.from(new Set(amc));
        amcArray.push(...updated)

      } else {
        updated = []
      }
      return updated
    })

    let obj = {
      selectCategory,
      selectSubCategory,
      selectedCategoryCheckAll,
      selectedFundHouseAll: isChecked,
      selectedFundManagerAll,
      selectNature,
      selectPlan,
      selectFundType,
      selectAmc: amcArray,
      selectFundManagers,
      selectOverallRating
    }
    return obj
  };

  // const onChangeFromDate = (e: any) => {
  //   setInputFromDate(e.target.value)
  //   if (inputToDate < e.target.value) {
  //     setInputFromDate(null)
  //     showToast("warn", "Please Select From Date Less than to To Date.");
  //     return
  //   } else {
  //     if (inputToDate) {
  //       setSelectedColumns((prevSelected: any) => {
  //         if (prevSelected.includes('PointToPointReturn')) {
  //           return prevSelected.filter((item: any) => item !== 'PointToPointReturn');
  //         }
  //         if (prevSelected.length < 12) {
  //           return [...prevSelected, 'PointToPointReturn'];
  //         }
  //         return prevSelected
  //       });

  //       if (selectedColumns.length === 12) {
  //         showToast("warn", "Maximum 12 columns can be chosen.");
  //       } else {
  //         setPointToPointReturn({ 'fromDate': e.target.value, 'toDate': (inputToDate) ? inputToDate : null })
  //         setShowPointToPointReturn(true)
  //         let obj = {
  //           selectCategory,
  //           selectSubCategory,
  //           selectedCategoryCheckAll,
  //           selectedFundHouseAll,
  //           selectedFundManagerAll,
  //           selectNature,
  //           selectPlan,
  //           selectFundType,
  //           selectAmc,
  //           selectFundManagers,
  //           selectOverallRating,
  //           pointToPointReturn: { 'fromDate': e.target.value, 'toDate': (inputToDate) ? inputToDate : null }
  //         }
  //         applyFilter(obj)
  //       }
  //     }
  //   }
  // }

  const onChangeFromDate = (e: any) => {
    const fromDate = e.target.value;

    // Set it first
    setInputFromDate(fromDate);

    // Check if both dates are selected
    if (!fromDate || !inputToDate) {
      return;
    }

    // Validate that FromDate is earlier than ToDate
    if (new Date(fromDate) >= new Date(inputToDate)) {
      setInputFromDate(null);
      showToast("warn", "Please select a From Date earlier than the To Date.");
      return;
    }

    // Prevent more than 12 selected columns
    setSelectedColumns((prevSelected: any) => {
      if (prevSelected.includes('PointToPointReturn')) {
        return prevSelected.filter((item: any) => item !== 'PointToPointReturn');
      }
      if (prevSelected.length >= 12) {
        showToast("warn", "Maximum 12 columns can be chosen.");
        return prevSelected;
      }
      return [...prevSelected, 'PointToPointReturn'];
    });

    // Set return and apply filter
    const dateRange = { fromDate, toDate: inputToDate };
    setPointToPointReturn(dateRange);
    setShowPointToPointReturn(true);

    const filterObject = {
      selectCategory,
      selectSubCategory,
      selectedCategoryCheckAll,
      selectedFundHouseAll,
      selectedFundManagerAll,
      selectNature,
      selectPlan,
      selectFundType,
      selectAmc,
      selectFundManagers,
      selectOverallRating,
      pointToPointReturn: dateRange,
    };

    applyFilter(filterObject);
  };


  const onChangeToDate = (e: any) => {
    const toDate = e.target.value;
    setInputToDate(toDate);

    // Check if both dates are selected
    if (!inputFromDate || !toDate) {
      // showToast("warn", "Both From Date and To Date are required.");
      return;
    }

    // Validate that FromDate is before ToDate
    if (new Date(inputFromDate) >= new Date(toDate)) {
      setInputToDate(null);
      showToast("warn", "Please select a To Date later than the From Date.");
      return;
    }

    // Update selected columns
    setSelectedColumns((prevSelected: any) => {
      if (prevSelected.includes('PointToPointReturn')) {
        return prevSelected.filter((item: any) => item !== 'PointToPointReturn');
      }
      if (prevSelected.length >= 12) {
        showToast("warn", "Maximum 12 columns can be chosen.");
        return prevSelected;
      }
      return [...prevSelected, 'PointToPointReturn'];
    });

    // Set return and apply filter
    const dateRange = { fromDate: inputFromDate, toDate };
    setPointToPointReturn(dateRange);
    setShowPointToPointReturn(true);

    const filterObject = {
      selectCategory,
      selectSubCategory,
      selectedCategoryCheckAll,
      selectedFundHouseAll,
      selectedFundManagerAll,
      selectNature,
      selectPlan,
      selectFundType,
      selectAmc,
      selectFundManagers,
      selectOverallRating,
      pointToPointReturn: dateRange,
    };

    applyFilter(filterObject);
  };

  // const onChangeToDate = (e: any) => {
  //   setInputToDate(e.target.value)
  //   if (inputFromDate > e.target.value) {
  //     setInputToDate(null)
  //     showToast("warn", "Please Select From Date Less than to To Date.");
  //     return
  //   } else {
  //     setSelectedColumns((prevSelected: any) => {
  //       if (prevSelected.includes('PointToPointReturn')) {
  //         return prevSelected.filter((item: any) => item !== 'PointToPointReturn');
  //       }
  //       if (prevSelected.length < 12) {
  //         return [...prevSelected, 'PointToPointReturn'];
  //       }
  //       return prevSelected
  //     });

  //     if (selectedColumns.length === 12) {
  //       showToast("warn", "Maximum 12 columns can be chosen.");
  //     } else {
  //       setPointToPointReturn({ 'fromDate': (inputFromDate) ? inputFromDate : null, 'toDate': e.target.value })
  //       setShowPointToPointReturn(true)
  //       let obj = {
  //         selectCategory,
  //         selectSubCategory,
  //         selectedCategoryCheckAll,
  //         selectedFundHouseAll,
  //         selectedFundManagerAll,
  //         selectNature,
  //         selectPlan,
  //         selectFundType,
  //         selectAmc,
  //         selectFundManagers,
  //         selectOverallRating,
  //         pointToPointReturn: { 'fromDate': (inputFromDate) ? inputFromDate : null, 'toDate': e.target.value }
  //       }
  //       applyFilter(obj)
  //     }
  //   }
  // }

  const handleCheckAllFundHouse = async (isChecked: any) => {
    setSelectedFundHouseAll(isChecked)

    let obj = await handleCheckAllFundHouseVal(isChecked)
    applyFilter(obj)
  };

  const handleFundManagerChangeVal = (managerId: any, isChecked: any) => {

    let fundManagerArray: any = [];

    setSelectFundManagers((prevSelected: any) => {
      let updated: any = [];

      if (isChecked) {

        const merge = [...prevSelected, managerId];

        updated = Array.from(new Set(merge));
      } else {
        updated = prevSelected.filter((item: any) => { return item != managerId });

      }
      const foundValue = fundManagerArray.find((num: string) => { return updated.includes(num) });
      if (!foundValue) {

        fundManagerArray.push(...updated);
      }
      return updated;
    })
    let catupdated = false
    if (fundManagerData.length == fundManagerArray.length) {
      catupdated = true;
    }

    setSelectedFundManagerAll(catupdated)


    let obj = {
      selectCategory,
      selectSubCategory,
      selectedCategoryCheckAll,
      selectedFundHouseAll,
      selectedFundManagerAll,
      selectNature,
      selectPlan,
      selectFundType,
      selectAmc,
      selectFundManagers: fundManagerArray,
      selectOverallRating
    }
    return obj
  };

  const handleFundManagerChange = async (managerId: any, isChecked: any) => {

    let obj = await handleFundManagerChangeVal(managerId, isChecked)
    applyFilter(obj)
  };

  const handleCheckAllFundManagerVal = (isChecked: any) => {
    let fundManagerArray: any = [];
    const fundManagerIds = fundManagerData.map((item: any) => { return item.manager_id })

    setSelectFundManagers((prevSelected: any) => {
      let updated: any;
      if (isChecked) {

        updated = Array.from(new Set(fundManagerIds));
        fundManagerArray.push(...updated)

      } else {
        updated = []
      }
      return updated
    })

    let obj = {
      selectCategory,
      selectSubCategory,
      selectedCategoryCheckAll,
      selectedFundHouseAll,
      selectedFundManagerAll: isChecked,
      selectNature,
      selectPlan,
      selectFundType,
      selectAmc,
      selectFundManagers: fundManagerArray,
      selectOverallRating
    }
    return obj
  };

  const handleCheckAllFundManager = async (isChecked: any) => {
    setSelectedFundManagerAll(isChecked)

    let obj = await handleCheckAllFundManagerVal(isChecked)
    applyFilter(obj)
  };

  const resetColumns = async () => {
    setToggleScheme('')
    setToggleScore('')
    setToggleRating('')
    setTogglePerRating('')
    setToggleSafeRating('')
    setToggleVolRating('')
    setToggleAum('')
    setToggleCategory('')
    setToggleFundType('')
    setToggleExpRatio('')
    setToggleExitLoad('')
    setToggleInceptionDate('')
    setToggleMidCap('')
    setToggleSmallCap('')
    setToggleAvgMarketCap('')
    setToggleLargeCap('')
    setToggleTurnOverRatio('')
    setToggleStocks('')
    setToggleLong1yr('')
    setToggleLong2yr('')
    setToggleLong3yr('')
    setToggleLong5yr('')
    setToggleLong10yr('')
    setToggleLong15yr('')
    setToggleLongMax('')
    setToggle1Day('')
    setToggle1Week('')
    setToggleShort1mth('')
    setToggleShort3mth('')
    settoggleShort6mth('')
    setToggleStd1yr('')
    setToggleStd3yr('')
    setToggleStd5yr('')
    setToggleSharpe1yr('')
    setToggleSharpe3yr('')
    setToggleSharpe5yr('')
    setToggleSortino1yr('')
    setToggleSortino3yr('')
    setToggleSortino5yr('')
    setToggleAlpha1yr('')
    setToggleAlpha3yr('')
    setToggleAlpha5yr('')
    setToggleYTM('')
    setToggleAvgMaturity('')
    setToggleModifiedDuration('')
    setToggleAvgCreditQuality('')
    setToggleBeta1yr('')
    setToggleBeta3yr('')
    setToggleBeta5yr('')
  }

  const setToggleBtn = async (order: any, col: any) => {

    resetColumns()
    setActiveSort(col)

    let ascOrder = 'asc'
    let descOrder = 'desc'
    if (col == 'name') {
      (order == '') ? setToggleScheme(ascOrder) : (order == ascOrder) ? setToggleScheme(descOrder) : setToggleScheme('')
    } else if (col == 'OverallRating') {
      (order == '') ? setToggleRating(ascOrder) : (order == ascOrder) ? setToggleRating(descOrder) : setToggleRating('')
    }
    // else if (col == 'Performance') {
    //   col = 'performanceRating';
    //   (order == '') ? setTogglePerRating(ascOrder) : (order == ascOrder) ? setTogglePerRating(descOrder) : setTogglePerRating('')
    // } else if (col == 'Safety') {
    //   col = 'safetyRating';
    //   (order == '') ? setToggleSafeRating(ascOrder) : (order == ascOrder) ? setToggleSafeRating(descOrder) : setToggleSafeRating('')
    // } else if (col == 'Volatility') {
    //   col = 'volatilityRating';
    //   (order == '') ? setToggleVolRating(ascOrder) : (order == ascOrder) ? setToggleVolRating(descOrder) : setToggleVolRating('')
    // } else if (col == 'overall_score') {
    //   (order == '') ? setToggleScore(ascOrder) : (order == ascOrder) ? setToggleScore(descOrder) : setToggleScore('')
    // }
    // else if (col == 'Category') {
    //   col = 'short_name';
    //   (order == '') ? setToggleCategory(ascOrder) : (order == ascOrder) ? setToggleCategory(descOrder) : setToggleCategory('')
    // } 
    else if (col == 'FundType') {
      col = 'iscloseended';
      (order == '') ? setToggleFundType(ascOrder) : (order == ascOrder) ? setToggleFundType(descOrder) : setToggleFundType('')
    } else if (col == 'ExpRatio') {
      col = 'net_expense_ratio';
      (order == '') ? setToggleExpRatio(ascOrder) : (order == ascOrder) ? setToggleExpRatio(descOrder) : setToggleExpRatio('')
    } else if (col == 'ExitLoad') {
      col = 'exit_load';
      (order == '') ? setToggleExitLoad(ascOrder) : (order == ascOrder) ? setToggleExitLoad(descOrder) : setToggleExitLoad('')
    } else if (col == 'InceptionDate') {
      col = 'inception_date';
      (order == '') ? setToggleInceptionDate(ascOrder) : (order == ascOrder) ? setToggleInceptionDate(descOrder) : setToggleInceptionDate('')
    } else if (col == 'TurnOverRatio') {
      col = 'AnnualReportTurnoverRatio';
      (order == '') ? setToggleTurnOverRatio(ascOrder) : (order == ascOrder) ? setToggleTurnOverRatio(descOrder) : setToggleTurnOverRatio('')
    } else if (col == 'Stocks') {
      console.log(order, ascOrder)

      col = 'noOfStocks';
      (order == '') ? setToggleStocks(ascOrder) : (order == ascOrder) ? setToggleStocks(descOrder) : setToggleStocks('')
    } else if (col == 'MidCap') {
      col = 'marketcap_mid';
      (order == '') ? setToggleMidCap(ascOrder) : (order == ascOrder) ? setToggleMidCap(descOrder) : setToggleMidCap('')
    } else if (col == 'SmallCap') {
      col = 'marketcap_small';
      (order == '') ? setToggleSmallCap(ascOrder) : (order == ascOrder) ? setToggleSmallCap(descOrder) : setToggleSmallCap('')
    } else if (col == 'AvgMarketCap') {
      col = 'avgMarketCap';
      (order == '') ? setToggleAvgMarketCap(ascOrder) : (order == ascOrder) ? setToggleAvgMarketCap(descOrder) : setToggleAvgMarketCap('')
    } else if (col == 'LargeCap') {
      col = 'marketcap_large';
      (order == '') ? setToggleLargeCap(ascOrder) : (order == ascOrder) ? setToggleLargeCap(descOrder) : setToggleLargeCap('')
    } else if (col == 'Return1yr') {
      (order == '') ? setToggleLong1yr(ascOrder) : (order == ascOrder) ? setToggleLong1yr(descOrder) : setToggleLong1yr('')
    } else if (col == 'Returns2yr') {
      (order == '') ? setToggleLong2yr(ascOrder) : (order == ascOrder) ? setToggleLong2yr(descOrder) : setToggleLong2yr('')
    } else if (col == 'Returns3yr') {
      (order == '') ? setToggleLong3yr(ascOrder) : (order == ascOrder) ? setToggleLong3yr(descOrder) : setToggleLong3yr('')
    } else if (col == 'Returns5yr') {
      (order == '') ? setToggleLong5yr(ascOrder) : (order == ascOrder) ? setToggleLong5yr(descOrder) : setToggleLong5yr('')
    } else if (col == 'Returns10yr') {
      (order == '') ? setToggleLong10yr(ascOrder) : (order == ascOrder) ? setToggleLong10yr(descOrder) : setToggleLong10yr('')
    } else if (col == 'Returns15yr') {
      (order == '') ? setToggleLong15yr(ascOrder) : (order == ascOrder) ? setToggleLong15yr(descOrder) : setToggleLong15yr('')
    } else if (col == 'ReturnSinceIncep') {
      (order == '') ? setToggleLongMax(ascOrder) : (order == ascOrder) ? setToggleLongMax(descOrder) : setToggleLongMax('')
    } else if (col == 'Return1Day') {
      col = 'Return1d';
      (order == '') ? setToggle1Day(ascOrder) : (order == ascOrder) ? setToggle1Day(descOrder) : setToggle1Day('')
    } else if (col == 'Return1Week') {
      col = 'Return1w';
      (order == '') ? setToggle1Week(ascOrder) : (order == ascOrder) ? setToggle1Week(descOrder) : setToggle1Week('')
    } else if (col == 'Return1mth') {
      (order == '') ? setToggleShort1mth(ascOrder) : (order == ascOrder) ? setToggleShort1mth(descOrder) : setToggleShort1mth('')
    } else if (col == 'Return3mth') {
      (order == '') ? setToggleShort3mth(ascOrder) : (order == ascOrder) ? setToggleShort3mth(descOrder) : setToggleShort3mth('')
    } else if (col == 'Return6mth') {
      (order == '') ? settoggleShort6mth(ascOrder) : (order == ascOrder) ? settoggleShort6mth(descOrder) : settoggleShort6mth('')
    } else if (col == 'Std1yr') {
      col = 'StandardDeviation1Yr';
      (order == '') ? setToggleStd1yr(ascOrder) : (order == ascOrder) ? setToggleStd1yr(descOrder) : setToggleStd1yr('')
    } else if (col == 'Std3yr') {
      col = 'StandardDeviation3Yr';
      (order == '') ? setToggleStd3yr(ascOrder) : (order == ascOrder) ? setToggleStd3yr(descOrder) : setToggleStd3yr('')
    } else if (col == 'Std5yr') {
      col = 'StandardDeviation5Yr';
      (order == '') ? setToggleStd5yr(ascOrder) : (order == ascOrder) ? setToggleStd5yr(descOrder) : setToggleStd5yr('')
    } else if (col == 'SharpeRatio1Yr') {
      (order == '') ? setToggleSharpe1yr(ascOrder) : (order == ascOrder) ? setToggleSharpe1yr(descOrder) : setToggleSharpe1yr('')
    } else if (col == 'SharpeRatio3Yr') {
      (order == '') ? setToggleSharpe3yr(ascOrder) : (order == ascOrder) ? setToggleSharpe3yr(descOrder) : setToggleSharpe3yr('')
    } else if (col == 'SharpeRatio5Yr') {
      (order == '') ? setToggleSharpe5yr(ascOrder) : (order == ascOrder) ? setToggleSharpe5yr(descOrder) : setToggleSharpe5yr('')
    } else if (col == 'SortinoRatio1Yr') {
      (order == '') ? setToggleSortino1yr(ascOrder) : (order == ascOrder) ? setToggleSortino1yr(descOrder) : setToggleSortino1yr('')
    } else if (col == 'SortinoRatio3Yr') {
      (order == '') ? setToggleSortino3yr(ascOrder) : (order == ascOrder) ? setToggleSortino3yr(descOrder) : setToggleSortino3yr('')
    } else if (col == 'SortinoRatio5Yr') {
      (order == '') ? setToggleSortino5yr(ascOrder) : (order == ascOrder) ? setToggleSortino5yr(descOrder) : setToggleSortino5yr('')
    } else if (col == 'Alpha1Yr') {
      (order == '') ? setToggleAlpha1yr(ascOrder) : (order == ascOrder) ? setToggleAlpha1yr(descOrder) : setToggleAlpha1yr('')
    } else if (col == 'Alpha3Yr') {
      (order == '') ? setToggleAlpha3yr(ascOrder) : (order == ascOrder) ? setToggleAlpha3yr(descOrder) : setToggleAlpha3yr('')
    } else if (col == 'Alpha5Yr') {
      (order == '') ? setToggleAlpha5yr(ascOrder) : (order == ascOrder) ? setToggleAlpha5yr(descOrder) : setToggleAlpha5yr('')
    } else if (col == 'YTM') {
      (order == '') ? setToggleYTM(ascOrder) : (order == ascOrder) ? setToggleYTM(descOrder) : setToggleYTM('')
    } else if (col == 'AverageMaturity') {
      (order == '') ? setToggleAvgMaturity(ascOrder) : (order == ascOrder) ? setToggleAvgMaturity(descOrder) : setToggleAvgMaturity('')
    } else if (col == 'ModifiedDuration') {
      (order == '') ? setToggleModifiedDuration(ascOrder) : (order == ascOrder) ? setToggleModifiedDuration(descOrder) : setToggleModifiedDuration('')
    } else if (col == 'AverageCreditQuality') {
      (order == '') ? setToggleAvgCreditQuality(ascOrder) : (order == ascOrder) ? setToggleAvgCreditQuality(descOrder) : setToggleAvgCreditQuality('')
    } else if (col == 'Beta1Yr') {
      (order == '') ? setToggleBeta1yr(ascOrder) : (order == ascOrder) ? setToggleBeta1yr(descOrder) : setToggleBeta1yr('')
    } else if (col == 'Beta3Yr') {
      (order == '') ? setToggleBeta3yr(ascOrder) : (order == ascOrder) ? setToggleBeta3yr(descOrder) : setToggleBeta3yr('')
    } else if (col == 'Beta5Yr') {
      (order == '') ? setToggleBeta5yr(ascOrder) : (order == ascOrder) ? setToggleBeta5yr(descOrder) : setToggleBeta5yr('')
    }
    var key: any = col;
    var obj: any = {};
    if (order == '') {
      obj[key] = 'ASC';
      const payloadObj = { ...payload, ...{ sort: obj } }
      setPayload(payloadObj)
    } else if (order == 'asc') {
      obj[key] = 'DESC';
      const payloadObj = { ...payload, ...{ sort: obj } }
      setPayload(payloadObj)
    } else if (order == 'desc') {
      const payloadObj = { ...payload, ...{ sort: false } }
      setPayload(payloadObj)
    }

  }

  const getNatureLists = async () => {
    try {

      const data = await getNatureList();
      if (data.data) {
        setNatureData(data?.data?.data);
      }
    } catch (error) {
    }
  };

  const getFundManagerLists = async () => {
    try {

      const data = await getFundManagerslist();

      if (data?.data) {
        setFundManagerData(data?.data?.data);
      }
    } catch (error) {
    }
  };

  const handleCompareChange = async (e: any, fund: any) => {

    setSelectCompareCheckbox((prevSelected: any) => {
      if (e.target.checked) {
        // If the column is already selected, remove it.
        if (prevSelected.includes(fund.id)) {
          return prevSelected.filter((item: any) => item.id !== fund.id);
        }
        if (prevSelected.length < 5) {
          return [...prevSelected, fund.id];
        }
        return prevSelected
      } else {
        let indexToRemove = prevSelected.indexOf(fund.id);
        if (indexToRemove >= -1) {
          prevSelected.splice(indexToRemove, 1)
          return prevSelected;
        }
      }
    });
  }

  const CompareSubmit = () => {
    if (selectCompareCheckbox.length > 5) {
      showToast("error", "You can choose five funds at a time");
      return
    } if (selectCompareCheckbox.length == 0) {
      showToast("error", "Please select atleast one fund");
      return
    } else {
      const filteredItems = schemeData.filter((item: any) =>
        selectCompareCheckbox.includes(item?.id));
      // const filteredData = filteredItems.map(({ name, schemeISIN }) => ({ name, schemeISIN }))
      // console.log(filteredData);
      console.log(filteredItems, 'filteredItems')

      Router.push({ pathname: '/ReturnComparison', query: { schemeObj: JSON.stringify(filteredItems) } });
    }
  }

  const getAMCLists = async () => {
    try {

      const data = await getAMCList();
      if (data.data && data?.data?.data.length > 0) {
        const convertedData = data?.data?.data.map((item: any) => {
          return { value: item.id, label: item.Name }
        })
        setAMCData(convertedData);
      }
    } catch (error) {
    }
  };


  const toggelFilter = () => {
    filterHideShow = !filterHideShow;
    setfilterHideShow(filterHideShow);
  };

  const handlePageChange = ({ selected }: { selected: number }) => {

    setPage(selected + 1);
    // setPayload({ ...payload, page: selected + 1 })
    let obj = {
      page: selected + 1,
      selectCategory,
      selectSubCategory,
      selectedCategoryCheckAll,
      selectedFundHouseAll,
      selectedFundManagerAll,
      selectNature,
      selectPlan,
      selectFundType,
      selectAmc,
      selectFundManagers,
      selectOverallRating
    }
    applyFilterForPagination(obj)
  };
  const getLogopath = (logo: any) => {
    return `${SERVER_FILE_PATH}/amc_logo/${logo}`;
  };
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

  const convertToCrores = (number: number) => {
    const crore = 10000000; // 1 crore is 10 million
    const crores = number / crore;
    return crores?.toFixed(2); // Returns the number in crores rounded to 2 decimal places
  };

  const toFixedData = (number: number) => {
    // console.log(number, 'number');

    return number ? number?.toFixed(2) : '-';
  };
  const toFixedDataForReturn = (number: number) => {
    // console.log(number, 'number');

    return number ? `${number?.toFixed(2)}%` : '-';
  };


  const showArraow = (returnNumber: number, categoryNumber: number) => {
    let ratio: any = categoryNumber && categoryNumber > 0 ? ((returnNumber - categoryNumber) / categoryNumber) * 100 : returnNumber;
    ratio = ratio?.toFixed(2)
    if (ratio >= 10) {
      return style.greenDot;
    } else if ((5 <= ratio) || (ratio >= 9.99)) {
      return style.limeDot;
    } else if ((0 <= ratio) || (ratio >= 4.99)) {
      return style.yelllowDot;
    } else if ((-5 <= ratio) || (ratio >= -0.99)) {
      return style.orengeDot;
    } else if (ratio < -5) {
      return style.redDot;
    }
  }

  const {
    setCartCounter,
    cartCounter,
  } = useContext<any>(AccountContext);

  const addToCart = async (schemeId: number) => {
    const investor_id = getLS(USER_DATA);
    if (!investor_id) {
      showToast("info", "Please login to add funds to your cart.");
      router.push('/')
      return;
    }
    else{
      //add code here to add the scheme to cart
      showToast("success", "Added To Cart");
      setCartCounter?.(cartCounter + 1);
    }
    // let CartObj = {
    //   user_id: Number(investor_id?.user?.id),
    //   investor_id: Number(investor_id?.user?.user_basic_details?.id),
    //   account_holding_id: 0,
    //   cart_type: 1,
    //   scheme_id: schemeId,
    //   trans_type: 1
    // }
    // let addCartData = await addCart(CartObj)
    // if (addCartData) {
    //   showToast("success", "Added To Cart");
    //   setCartCounter(cartCounter + 1);
    // } else {
    //   showToast("info", "Unable to add in cart, please try again later!");
    // }
  }

  //create headers for excel
  const createHeader = () => {

    // let headers = ['Scheme', 'InXits Rating']
    let headers = ['Scheme', 'MorningStar Rating']
    let totalColumns = ['AUM', 'ExpRatio', 'ExitLoad', 'FundType', 'InceptionDate', 'Rtn1Day', 'Rtn1Week', 'Rtn1mth', 'Rtn3mth', 'Rtn6mth', 'Rtn1yr', 'Rtn2yr', 'Rtn3yr', 'Rtn5yr', 'Rtn10yr', 'Rtn15yr', 'RtnMax', 'TurnOverRatio', 'NoOfStocks', 'AvgMarketCap', 'LargeCap', 'MidCap', 'SmallCap', 'Alpha1Y', 'Alpha3Y', 'Alpha5Y', 'Sharpe1Y', 'Sharpe3Y', 'Sharpe5Y', 'Sortino1Y', 'Sortino3Y', 'Sortino5Y', 'Beta1Y', 'Beta3Y', 'Beta5Y', 'Std1Y', 'Std3Y', 'Std5Y', 'YTM', 'AverageMaturity', 'ModifiedDuration', 'AverageCreditQuality', 'PointToPointReturn']

    for (let i = 0; i < totalColumns.length; i++) {
      for (let j = 0; j < selectedColumns.length; j++) {
        if (totalColumns[i] == selectedColumns[j]) {

          if (totalColumns[i] == 'Alpha1Y' || totalColumns[i] == 'Alpha3Y' || totalColumns[i] == 'Alpha5Y' || totalColumns[i] == 'Sharpe1Y' || totalColumns[i] == 'Sharpe3Y' || totalColumns[i] == 'Sharpe5Y' || totalColumns[i] == 'Sortino1Y' || totalColumns[i] == 'Sortino3Y' || totalColumns[i] == 'Sortino5Y' || totalColumns[i] == 'Beta1Y' || totalColumns[i] == 'Beta3Y' || totalColumns[i] == 'Beta5Y' || totalColumns[i] == 'Std1Y' || totalColumns[i] == 'Std3Y' || totalColumns[i] == 'Std5Y') {
            if (totalColumns[i] == 'Alpha1Y') {
              headers.push('Alpha1Yr')
            } else if (totalColumns[i] == 'Alpha3Y') {
              headers.push('Alpha3Yr')
            } else if (totalColumns[i] == 'Alpha5Y') {
              headers.push('Alpha5Yr')
            } else if (totalColumns[i] == 'Sharpe1Y') {
              headers.push('SharpeRatio1Yr')
            } else if (totalColumns[i] == 'Sharpe3Y') {
              headers.push('SharpeRatio3Yr')
            } else if (totalColumns[i] == 'Sharpe5Y') {
              headers.push('SharpeRatio5Yr')
            } else if (totalColumns[i] == 'Sortino1Y') {
              headers.push('SortinoRatio1Yr')
            } else if (totalColumns[i] == 'Sortino3Y') {
              headers.push('SortinoRatio3Yr')
            } else if (totalColumns[i] == 'Sortino5Y') {
              headers.push('SortinoRatio5Yr')
            } else if (totalColumns[i] == 'Beta1Y') {
              headers.push('Beta1Yr')
            } else if (totalColumns[i] == 'Beta3Y') {
              headers.push('Beta3Yr')
            } else if (totalColumns[i] == 'Beta5Y') {
              headers.push('Beta5Yr')
            } else if (totalColumns[i] == 'Std1Y') {
              headers.push('StandardDeviation1Yr')
            } else if (totalColumns[i] == 'Std3Y') {
              headers.push('StandardDeviation3Yr')
            } else if (totalColumns[i] == 'Std5Y') {
              headers.push('StandardDeviation5Yr')
            }
          } else if (totalColumns[i] == 'YTM') {
            headers.push('YTM')
          } else if (totalColumns[i] == 'AverageMaturity') {
            headers.push('AverageMaturity')
          } else if (totalColumns[i] == 'ModifiedDuration') {
            headers.push('ModifiedDuration')
          } else if (totalColumns[i] == 'AverageCreditQuality') {
            headers.push('AverageCreditQuality')
          } else {
            headers.push(totalColumns[i])
          }
        }
      }
    }

    return headers
  }
  const s2ab = (s: string) => {
    const buf = new ArrayBuffer(s.length);
    const view = new Uint8Array(buf);
    for (let i = 0; i < s.length; i++) view[i] = s.charCodeAt(i) & 0xff;
    return buf;
  }
  // Export to Excel
  const exportToExcel = async () => {

    // return false
    try {
      if (exportData.length <= 0) {
        showToast("error", "No Data Found");
        return
      } else {
        setExportLoading(true);
        let list: any = exportData;
        if (list.length > 0) {
          for (let i = 0; i < list.length; i++) {
            let obj: any = {};
            obj.Scheme = list[i].name
            // obj.category = list[i].scheme_subcategory?.name
            // obj['InXits Rating'] = (list[i].scheme_performances[0]?.OverallRating == null) ? '-' : list[i].scheme_performances[0]?.OverallRating
            obj['MorningStar Rating'] = (list[i].scheme_performances[0]?.Rating3Year == null) ? '-' : list[i].scheme_performances[0]?.Rating3Year

            if (showAUM)
              obj['AUM'] = convertToCrores(list[i]?.scheme_performances[0]?.AUM)
            if (showExpRatio)
              obj.ExpRatio = toFixedData(list[i]?.net_expense_ratio)
            if (showExitLoad)
              obj.ExitLoad = list[i]?.exit_load
            if (showFundType)
              obj.FundType = (list[i]?.iscloseended) ? 'Close Ended' : 'Open Ended'
            if (showInceptionDate)
              obj.InceptionDate = formatDate(list[i]?.inception_date, 'd-m-y')
            if (showRtn1Day)
              obj.Rtn1Day = toFixedDataForReturn(list[i]?.scheme_performances[0]?.Return1d)
            if (showRtn1Week)
              obj.Rtn1Week = toFixedDataForReturn(list[i]?.scheme_performances[0]?.Return1w)
            if (showRtn1mth)
              obj.Rtn1mth = toFixedDataForReturn(list[i]?.scheme_performances[0]?.Return1mth)
            if (showRtn3mth)
              obj.Rtn3mth = toFixedDataForReturn(list[i]?.scheme_performances[0]?.Return3mth)
            if (showRtn6mth)
              obj.Rtn6mth = toFixedDataForReturn(list[i]?.scheme_performances[0]?.Return6mth)
            if (showRtn1yr)
              obj.Rtn1yr = toFixedDataForReturn(list[i]?.scheme_performances[0]?.Return1yr)
            if (showRtn2yr)
              obj.Rtn2yr = toFixedDataForReturn(list[i]?.scheme_performances[0]?.Returns2yr)
            if (showRtn3yr)
              obj.Rtn3yr = toFixedDataForReturn(list[i]?.scheme_performances[0]?.Returns3yr)
            if (showRtn5yr)
              obj.Rtn5yr = toFixedDataForReturn(list[i]?.scheme_performances[0]?.Returns5yr)
            if (showRtn10yr)
              obj.Rtn10yr = toFixedDataForReturn(list[i]?.scheme_performances[0]?.Returns10yr)
            if (showRtn15yr)
              obj.Rtn15yr = toFixedDataForReturn(list[i]?.scheme_performances[0]?.Returns15yr)
            if (showRtnMax)
              obj.RtnMax = toFixedDataForReturn(list[i]?.scheme_performances[0]?.ReturnSinceIncep)
            if (showTurnRatio)
              obj.TurnOverRatio = toFixedData(list[i]?.scheme_riskratios[0]?.AnnualReportTurnoverRatio)
            if (showStocks)
              obj.NoOfStocks = list[i]?.scheme_holdings.length
            if (showMarketCap)
              obj.AvgMarketCap = toFixedData(list[i]?.avgMarketCap)
            if (showLargeCap)
              obj.LargeCap = toFixedDataForReturn(list[i]?.scheme_marketcapallocs[0]?.marketcap_large)
            if (showMidCap)
              obj.MidCap = toFixedDataForReturn(list[i]?.scheme_marketcapallocs[0]?.marketcap_mid)
            if (showSmallCap)
              obj.SmallCap = toFixedDataForReturn(list[i]?.scheme_marketcapallocs[0]?.marketcap_small)
            if (showAlpha1yr)
              obj.Alpha1Yr = toFixedDataForReturn(list[i]?.scheme_riskratios[0]?.Alpha1Yr)
            if (showAlpha3yr)
              obj.Alpha3Yr = toFixedDataForReturn(list[i]?.scheme_riskratios[0]?.Alpha3Yr)
            if (showAlpha5yr)
              obj.Alpha5Yr = toFixedDataForReturn(list[i]?.scheme_riskratios[0]?.Alpha5Yr)
            if (showYTM)
              obj.YTM = toFixedData(list[i]?.scheme_riskratios[0]?.YTM)
            if (showAvgMaturity)
              obj.AverageMaturity = toFixedData(list[i]?.scheme_riskratios[0]?.AverageMaturity)
            if (showModifiedDuration)
              obj.ModifiedDuration = toFixedData(list[i]?.scheme_riskratios[0]?.ModifiedDuration)
            if (showAvgCreditQuality)
              obj.AverageCreditQuality = list[i]?.scheme_riskratios[0]?.AverageCreditQuality || '-'
            if (showSharpe1yr)
              obj.SharpeRatio1Yr = toFixedDataForReturn(list[i]?.scheme_riskratios[0]?.SharpeRatio1Yr)
            if (showSharpe3yr)
              obj.SharpeRatio3Yr = toFixedDataForReturn(list[i]?.scheme_riskratios[0]?.SharpeRatio3Yr)
            if (showSharpe5yr)
              obj.SharpeRatio5Yr = toFixedDataForReturn(list[i]?.scheme_riskratios[0]?.SharpeRatio5Yr)
            if (showSortino1yr)
              obj.SortinoRatio1Yr = toFixedDataForReturn(list[i]?.scheme_riskratios[0]?.SortinoRatio1Yr)
            if (showSortino3yr)
              obj.SortinoRatio3Yr = toFixedDataForReturn(list[i]?.scheme_riskratios[0]?.SortinoRatio3Yr)
            if (showSortino5yr)
              obj.SortinoRatio5Yr = toFixedDataForReturn(list[i]?.scheme_riskratios[0]?.SortinoRatio5Yr)
            if (showBeta1yr)
              obj.Beta1Yr = toFixedDataForReturn(list[i]?.scheme_riskratios[0]?.Beta1Yr)
            if (showBeta3yr)
              obj.Beta3Yr = toFixedDataForReturn(list[i]?.scheme_riskratios[0]?.Beta3Yr)
            if (showBeta5yr)
              obj.Beta5Yr = toFixedDataForReturn(list[i]?.scheme_riskratios[0]?.Beta5Yr)
            if (showStd1yr)
              obj.StandardDeviation1Yr = toFixedDataForReturn(list[i]?.scheme_riskratios[0]?.StandardDeviation1Yr)
            if (showStd3yr)
              obj.StandardDeviation3Yr = toFixedDataForReturn(list[i]?.scheme_riskratios[0]?.StandardDeviation3Yr)
            if (showStd5yr)
              obj.StandardDeviation5Yr = toFixedDataForReturn(list[i]?.scheme_riskratios[0]?.StandardDeviation5Yr)
            if (showPointToPointReturn)
              obj.PointToPointReturn = toFixedDataForReturn(list[i]?.PointToPointReturn)

            list[i] = obj;
          }
        }
        console.log(list, 'list')
        let Heading: any = []
        let headerNames = await createHeader();
        Heading.push(headerNames)
        console.log(Heading, 'heading')

        const wb = XLSX.utils.book_new();
        const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet([]);
        XLSX.utils.sheet_add_aoa(ws, Heading);

        //Starting in the second row to avoid overriding and skipping headers
        XLSX.utils.sheet_add_json(ws, list, { origin: "A2", skipHeader: true });

        XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
        const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });

        const blob = new Blob([wbout], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        });
        saveAs(blob, "Funds.xlsx");

      }
    } catch (error) {
      console.log("export", error);
    } finally {
      setExportLoading(false);
    }
  };


  const onChangeNature = (nature: any) => {
    setSelectNature(nature.id)
    let obj = {
      selectCategory,
      selectSubCategory,
      selectedCategoryCheckAll,
      selectedFundHouseAll,
      selectedFundManagerAll,
      selectNature: nature.id,
      selectPlan,
      selectFundType,
      selectAmc,
      selectFundManagers,
      selectOverallRating
    }

    applyFilter(obj)
  }

  const onChangeFundType = (e: any, type: any) => {

    console.log(e, 'e');

    console.log(type, 'type');

    setSelectFundType(type)

    let obj = {
      selectCategory,
      selectSubCategory,
      selectedCategoryCheckAll,
      selectedFundHouseAll,
      selectedFundManagerAll,
      selectNature,
      selectPlan,
      selectFundType: type,
      selectAmc,
      selectFundManagers,
      selectOverallRating
    }

    applyFilter(obj)
  }

  const onChangePlans = (plan: any) => {
    setSelectPlan(plan)

    let obj = {
      selectCategory,
      selectSubCategory,
      selectedCategoryCheckAll,
      selectedFundHouseAll,
      selectedFundManagerAll,
      selectNature,
      selectPlan: plan,
      selectFundType,
      selectAmc,
      selectFundManagers,
      selectOverallRating
    }

    applyFilter(obj)

  }

  const onChangeOverallRating = (event: any, rating: any) => {

    if (event.target.checked) {
      if (rating == 'all') {
        setSelectedRatingsAll(true)
        selectOverallRating = ['all', 5, 4, 3, 2, 1, 'null']
      } else {
        setSelectedRatingsAll(false)
        const commonValues = selectOverallRating.includes(rating);
        if (!commonValues) {
          selectOverallRating.push(rating)
        }
        if (selectOverallRating.length == 6) {
          selectOverallRating.push('all')
        }
      }
    } else {
      setSelectedRatingsAll(false)
      if (rating == 'all') {
        selectOverallRating = []
      } else {
        let indexToRemove = selectOverallRating.indexOf(rating);
        if (indexToRemove >= -1) {

          selectOverallRating.splice(indexToRemove, 1)
        }
        if (selectOverallRating.length == 6) {
          let indexToRemove = selectOverallRating.indexOf('all');

          selectOverallRating.splice(indexToRemove, 1)
        }
      }

    }
    setSelectOverallRating([...selectOverallRating])

    let obj = {
      selectCategory,
      selectSubCategory,
      selectedCategoryCheckAll,
      selectedFundHouseAll,
      selectedFundManagerAll,
      selectNature,
      selectPlan,
      selectFundType,
      selectAmc,
      selectFundManagers,
      selectOverallRating: selectOverallRating
    }

    applyFilter(obj)
  }

  // console.log((selectOverallRating));

  const getPaginatedData = (total: number, pageSize: number, page: number) => {
    if (total == 0) {
      return 0
    }

    const startIndex = (page - 1) * pageSize;
    const endIndex = Math.min(page * pageSize, total);

    return `${startIndex + 1} - ${endIndex}`
  }

  return (
    <>
      <Layout>
        <PageSubHeaderModule title="Fund Picker" backBut={"true"}
          info="Discover and compare mutual funds based on performance, risk, ratings and investment objectives.">
        </PageSubHeaderModule>
        <Box className="container-fluid">
          <Box className="row mt-0">
            <Box className="d-flex flex-column flex-md-row justify-content-between mb-0 mb-md-3">
              {/* Left Section */}
              <Box className="d-flex flex-column align-items-center align-items-md-start justify-content-start mb-0">
                <img
                  src="../FundPickerImg.svg"
                  alt="Fund Picker"
                  width="110"
                  height="110"
                />
                <Box className={`${style.noteText}`} style={{ textAlign: "start" }}>
                  Funds are bucketed on various parameters with respect to other funds in their category.
                  <br />
                  * Annualized returns are displayed for 1 year and above.
                </Box>
              </Box>


              {/* Center Section */}
              <Box
                className={`center-section d-flex align-items-center justify-content-center position-relative py-3 py-md-0 mb-0`}
              >
                <span className={`${style.worstBestBox} d-flex align-items-center`}>
                  {/* <p className="mb-0">
                    {getPaginatedData(totalCount, limit, page)}/{totalFundCount}
                  </p> */}
                  <p className="mb-0">
                    {totalCount}/{totalFundCount}
                  </p>
                </span>
                <span className={`${style.fundText} ms-2`}>Funds</span>
              </Box>
              {/* Right Section */}
              <Box
                className="w-auto right-section d-flex flex-column align-items-center justify-content-center mb-0"
                style={{
                  position: "relative",
                  marginTop: "0", // Ensure no top margin
                  marginBottom: "0", // Ensure no bottom margin
                }}
              >
                <div
                  style={{
                    width: isSmallScreen ? '12rem' : '15rem',
                    // height: isSmallScreen ? '12rem' : '15rem',
                    height: isSmallScreen ? '6rem' : '7.5rem', // Half of the height
                    overflow: 'hidden', // Hide the bottom part
                    position: 'relative',
                    margin: "0 auto", // Center horizontally
                  }}
                >
                  <ReactECharts
                    option={categoryAvgChart}
                    opts={{ renderer: "svg" }}
                    style={{
                      width: '100%',
                      height: '15rem',
                    }}
                  />
                </div>
              </Box>
            </Box>





            <Box className={`col-12 mb-3`}>
              <Tabs.Root value={activeTabTop || undefined}>
                <Box className={`${style.mainCard}`}>
                  <Box className={`px-3`}>
                    <Box className="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-3 ">
                      <Box className="w-100 d-flex align-items-center justify-content-start pb-2">
                        <Box className={`${style.TabListBg} w-100`}>
                          <Tabs.List className={`${styles.TabList} d-flex flex-column flex-sm-row flex-wrap justify-content-between`} aria-label="Performance Data">
                            <TabTrigger isActive={activeTabTop === "Category"} onClick={() => handleTabClick("Category")} value="Category" label="Category Selection" />
                            <TabTrigger isActive={activeTabTop === "Qualitative"} onClick={() => handleTabClick("Qualitative")} value="Qualitative" label="Qualitative Factors" />
                            <TabTrigger isActive={activeTabTop === "Quantitative"} onClick={() => handleTabClick("Quantitative")} value="Quantitative" label="Quantitative Factors" />
                            <TabTrigger isActive={activeTabTop === "Point"} onClick={() => handleTabClick("Point")} value="Point" label="Point To Point Return" />
                          </Tabs.List>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                </Box>


                <Box className={`${style.mainCardContainer}`}>
                  <Tabs.Content value="Category">
                    <Box className={`justify-content-center align-items-center pt-3 pt-lg-0 pb-2 ${style.mainCardFilter}`}>
                      <Box className="d-flex row-cols-7 flex-wrap gap-2" style={{ justifyContent: "start" }}>

                        {categories.map(
                          (category: any, i: number) => {

                            return (
                              <Box className={`col mt-sm-2`}>
                                <Box className={`${style.insideCardSection} d-flex flex-column`}>
                                  <Box className={`justify-content-start text-start ${style.filterText}`} key={category.ID}>
                                    <p className="d-flex align-items-center justify-content-between py-1">
                                      <span> {category?.Name} </span>
                                      <span className="d-flex align-items-center">
                                        <input
                                          type="checkbox"
                                          id={`btn-check-${category.ID}`}
                                          checked={selectedCategoryCheckAll[category.ID] || false}
                                          onChange={(e) => handleCategoryChange(category.ID, e.target.checked)}
                                        />
                                        <label htmlFor={`btn-check-${category.ID}`} className="ms-1">All</label>
                                      </span>
                                    </p>
                                    <Box className={`${style.displayOptionsinScroll}`}>
                                      {category?.scheme_subcategories.map(
                                        (subcategory: any, j: number) => {
                                          // console.log(selectSubCategory,'array');

                                          return (
                                            <div className="p-0 form-check text-light" key={subcategory.id}>
                                              <input
                                                className="btn-check"
                                                type="checkbox"
                                                id={`btn-check-${i}-${j}`}
                                                // checked={selectedCategories[subcategory.id]}
                                                checked={
                                                  selectSubCategory.includes(Number(subcategory.id))
                                                    ? true
                                                    : false
                                                }
                                                onChange={(e) => handleSubcategoryChange(subcategory.id, e.target.checked, category.ID)}
                                              />
                                              <label htmlFor={`btn-check-${i}-${j}`}>
                                                <HiOutlineCheckCircle
                                                  className={`${selectSubCategory.includes(
                                                    Number(subcategory.id)
                                                  )
                                                    ? style.iconColorGreen
                                                    : style.iconColorGray
                                                    }`}
                                                />
                                                {subcategory?.Name}
                                              </label>
                                            </div>
                                          );
                                        }
                                      )}

                                    </Box>
                                  </Box>
                                </Box>
                              </Box>
                            );
                          }
                        )}
                      </Box>
                      <Box className="d-flex justify-content-end align-items-center gap-2 mt-2">
                        {/* <Box>
                          <Button
                            className={style.menuButton}
                            size={"md"}
                            rounded
                            type="button"
                            onClick={applyFilter}
                          >
                            Apply
                            <span className={`${style.btnRightIcon} px-1 py-2-`}>
                              <CgAdd />
                            </span>
                          </Button>
                        </Box>*/}
                        {/* <Box>
                          <Button
                            className={style.menuButton}
                            size={"md"}
                            rounded
                            type="button"
                           // onClick={resetFilter}
                          >
                            Reset
                            <span className={`${style.btnRightIcon} px-1 py-2-`}>
                              <BiReset />
                            </span>
                          </Button>
                        </Box>  */}
                        {/* <Box>
                          <Button
                            className={style.menuButton}
                            size={"md"}
                            rounded
                            type="button"
                            onClick={() => handleTabClick("Category")}
                          >
                            Close
                            <span className={`${style.btnRightIcon} px-1 py-2-`}>
                              <CgClose />
                            </span>
                          </Button>
                        </Box> */}
                      </Box>
                    </Box>
                  </Tabs.Content>
                  <Tabs.Content value="Qualitative">
                    <Box className={`justify-content-center align-items-center pb-2 ${style.mainCardFilter}`}>
                      <Box className="d-flex row-cols-7 flex-wrap gap-2" style={{ justifyContent: "start" }}>
                        <Box className={`col mt-sm-2`}>
                          <Box className={`${style.insideCardSection} d-flex flex-column`}>
                            <Box className={`justify-content-start text-start ${style.filterText}`}>
                              <p className="d-flex align-items-center justify-content-between py-1">
                                <span>MorningStar Rating</span>
                              </p>
                              <Box className={`${style.displayOptionsinScroll}`}>

                                <div className="p-0 form-check text-light">
                                  <input className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-allRate`}
                                    checked={selectedRatingsAll}
                                    onChange={(e) => onChangeOverallRating(e, 'all')} />
                                  <label htmlFor={`btn-check-allRate`}>
                                    <HiOutlineCheckCircle
                                      className={`${selectOverallRating.includes(
                                        'all'
                                      ) ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    All
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light d-flex align-items-center">

                                  <input
                                    className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-5`}
                                    checked={
                                      selectOverallRating.includes(
                                        5
                                      )
                                        ? true
                                        : false
                                    }
                                    onChange={(e) => onChangeOverallRating(e, 5)}

                                  />
                                  <label htmlFor={`btn-check-5`} className="d-flex align-items-center">
                                    <style>{customStyles}</style>
                                    <HiOutlineCheckCircle
                                      className={`${selectOverallRating.includes(
                                        5
                                      ) ? style.iconColorGreen : style.iconColorGray}`}
                                    />

                                    <Rate
                                      value={5}
                                      disabled
                                      className={`custom-rate rate-5`}
                                      count={5} // Set the number of stars to render
                                    />
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light d-flex align-items-center">
                                  <input
                                    className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-4`}
                                    checked={
                                      selectOverallRating.includes(
                                        4
                                      )
                                        ? true
                                        : false
                                    }
                                    onChange={(e) => onChangeOverallRating(e, 4)}
                                  />
                                  <label htmlFor={`btn-check-4`} className="d-flex align-items-center">
                                    <style>{customStyles}</style>
                                    <HiOutlineCheckCircle
                                      className={`${selectOverallRating.includes(
                                        4
                                      ) ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    {/* <Image src={showStarsRating(2)} /> */}

                                    <Rate
                                      value={4}
                                      disabled
                                      className={`custom-rate rate-4`}
                                      count={4} // Set the number of stars to render
                                    />
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light d-flex align-items-center">
                                  <input
                                    className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-3`}
                                    checked={
                                      selectOverallRating.includes(
                                        3
                                      )
                                        ? true
                                        : false
                                    }
                                    onChange={(e) => onChangeOverallRating(e, 3)}
                                  />
                                  <label htmlFor={`btn-check-3`} className="d-flex align-items-center">
                                    <style>{customStyles}</style>
                                    <HiOutlineCheckCircle
                                      className={`${selectOverallRating.includes(
                                        3
                                      ) ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    <Rate
                                      value={3}
                                      disabled
                                      className={`custom-rate rate-3`}
                                      count={3} // Set the number of stars to render
                                    />
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light d-flex align-items-center">
                                  <input
                                    className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-2`}
                                    checked={
                                      selectOverallRating.includes(
                                        2
                                      )
                                        ? true
                                        : false
                                    }
                                    onChange={(e) => onChangeOverallRating(e, 2)}
                                  />
                                  <label htmlFor={`btn-check-2`} className="d-flex align-items-center">
                                    <HiOutlineCheckCircle
                                      className={`${selectOverallRating.includes(
                                        2
                                      ) ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    <Rate
                                      value={2}
                                      disabled
                                      className={`custom-rate rate-2`}
                                      count={2} // Set the number of stars to render
                                      character={<StarOutlined />}
                                    />
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light d-flex align-items-center">
                                  <input
                                    className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-1`}
                                    checked={
                                      selectOverallRating.includes(
                                        1
                                      )
                                        ? true
                                        : false
                                    }
                                    onChange={(e) => onChangeOverallRating(e, 1)}
                                  />
                                  <label htmlFor={`btn-check-1`} className="d-flex align-items-center">
                                    <HiOutlineCheckCircle
                                      className={`${selectOverallRating.includes(
                                        1
                                      ) ? style.iconColorGreen : style.iconColorGray}`}
                                    />

                                    <Rate
                                      value={1}
                                      disabled
                                      className={`custom-rate rate-1`}
                                      count={1} // Set the number of stars to render
                                      character={<StarOutlined />}
                                    />
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light">
                                  <input className="btn-check" type="checkbox"
                                    id={`btn-check-unrated`}
                                    checked={
                                      selectOverallRating.includes(
                                        'null'
                                      )
                                        ? true
                                        : false
                                    }
                                    onChange={(e) => onChangeOverallRating(e, 'null')} />
                                  <label htmlFor={`btn-check-unrated`}>
                                    <HiOutlineCheckCircle
                                      className={`${selectOverallRating.includes(
                                        'null'
                                      ) ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Unrated
                                  </label>
                                </div>
                              </Box>
                            </Box>
                          </Box>
                        </Box>
                        <Box className={`col mt-sm-2`}>
                          <Box className={`${style.insideCardSection}`}>
                            <Box className={`justify-content-start text-start ${style.filterText}`}>
                              <p className="d-flex align-items-center justify-content-between py-1">
                                <span>Fund House</span>
                                <span className="d-flex align-items-center">
                                  <input
                                    type="checkbox"
                                    id={`btn-check-amc`}
                                    checked={selectedFundHouseAll}
                                    onChange={(e) => handleCheckAllFundHouse(e.target.checked)}
                                  />
                                  <label htmlFor="btn-check-amc" className="ms-1">All</label>
                                </span>
                              </p>
                              <Box className={`${style.displayOptionsinScroll}`}>
                                {AMCData.map(
                                  (fund: any, i: number) => {
                                    return (
                                      <div className="p-0 form-check text-light" >
                                        <input
                                          className="btn-check"
                                          type="checkbox"
                                          id={`btn-check-1-${i}`}
                                          // checked={selectedFundHouse[fund.value]}
                                          checked={
                                            selectAmc?.includes(fund.value)
                                              ? true
                                              : false
                                          }
                                          onChange={(e) => {
                                            handleFundHouseChange(fund.value, e.target.checked)
                                          }
                                          }
                                        />
                                        <label className="form-check-label" htmlFor={`btn-check-1-${i}`}>
                                          <HiOutlineCheckCircle
                                            className={`${selectAmc?.includes(fund.value) ? style.iconColorGreen : style.iconColorGray}`}
                                          />
                                          {fund.label}
                                        </label>
                                      </div>
                                    );
                                  }
                                )}
                              </Box>
                            </Box>
                          </Box>
                        </Box>
                        <Box className={`col mt-sm-2`}>
                          <Box className={`${style.insideCardSection}`}>
                            <Box className={`justify-content-start text-start ${style.filterText}`}>
                              <p className="d-flex align-items-center justify-content-between py-1">
                                <span>Fund Manager</span>
                                <span className="d-flex align-items-center">
                                  <input
                                    type="checkbox"
                                    id={`btn-check-manager`}
                                    checked={selectedFundManagerAll}
                                    onChange={(e) => handleCheckAllFundManager(e.target.checked)}
                                  />
                                  <label htmlFor="btn-check-manager" className="ms-1">All</label>
                                </span>
                              </p>
                              <Box className={`${style.displayOptionsinScroll}`}>
                                {fundManagerData.map(
                                  (manager: any) => {
                                    return (
                                      <div className="p-0 form-check text-light">
                                        <input className="btn-check" type="checkbox"
                                          id={`btn-check-manager-${manager.manager_id}`}
                                          // checked={selectedFundManager[manager.manager_id]}
                                          checked={
                                            selectFundManagers.includes(manager.manager_id)
                                              ? true
                                              : false
                                          }
                                          onChange={(e) => handleFundManagerChange(manager.manager_id, e.target.checked)}
                                        />
                                        <label className="form-check-label" htmlFor={`btn-check-manager-${manager.manager_id}`}>
                                          <HiOutlineCheckCircle
                                            className={`${selectFundManagers.includes(manager.manager_id) ? style.iconColorGreen : style.iconColorGray}`}
                                          />
                                          {manager.manager_name}
                                        </label>
                                      </div>
                                    );
                                  }
                                )}
                              </Box>
                            </Box>
                          </Box>
                        </Box>
                        {/* <Box className={`col mt-sm-2`}>
                          <Box className={`${style.insideCardSection}`}>
                            <Box className={`justify-content-start text-start ${style.filterText}`}>

                              <Box className={`${style.displayOptionsinScroll}`}>

                                <p className="d-flex align-items-center justify-content-between py-1">
                                  <span>Options</span>
                                </p>

                                {natureData.map((nature: any, i: any) => {
                                  return (
                                    <>
                                      {
                                        nature?.option == 'Growth' && (
                                          <Box className="d-flex align-items-center">
                                            <div className="p-0 text-light">
                                              <input type="radio" id={`option-${i}`}
                                                checked={
                                                  selectNature === nature.id
                                                }
                                                onChange={(e) => {
                                                  onChangeNature(nature);
                                                }} />

                                              <label htmlFor={`option-${i}`} className="ms-1"> {nature?.option}</label>
                                            </div>
                                          </Box>
                                        )
                                      }


                                    </>

                                  );
                                })}
                              </Box>
                            </Box>
                          </Box>
                        </Box> */}
                        <Box className={`col mt-sm-2`}>
                          <Box className={`${style.insideCardSection}`}>
                            <Box className={`justify-content-start text-start ${style.filterText}`}>
                              <p className="d-flex align-items-center justify-content-between py-1">
                                <span>Fund Type</span>
                              </p>
                              <Box className={`${style.displayOptionsinScroll}`}>
                                <Box className="d-flex align-items-center">
                                  {/* Add radio buttons */}
                                  <div className="p-0 text-light">
                                    <input type="radio" id="radio-type-1" name="typeGroup" value="false"
                                      checked={
                                        selectFundType === 'false'
                                      }
                                      onChange={(e) => {
                                        onChangeFundType(e, 'false');
                                      }} />
                                    <label htmlFor="radio-type-1" className="ms-1">Open Ended</label>
                                  </div>
                                </Box>
                                <Box className="d-flex align-items-center">
                                  {/* Add radio buttons */}
                                  <div className="p-0 text-light">
                                    <input type="radio" id="radio-type-2" name="typeGroup" value="true"
                                      checked={
                                        selectFundType === 'true'
                                      }
                                      onChange={(e) => {
                                        onChangeFundType(e, 'true');
                                      }}
                                    />
                                    <label htmlFor="radio-type-2" className="ms-1">Close Ended</label>
                                  </div>
                                </Box>
                              </Box>

                            </Box>
                          </Box>

                          <Box className="d-flex justify-content-end align-items-center gap-2 mt-2">

                          </Box>
                        </Box>
                      </Box></Box>
                  </Tabs.Content>
                  <Tabs.Content value="Quantitative">
                    <Box className={`justify-content-center align-items-center pb-2 ${style.mainCardFilter}`}>
                      <Box className="d-flex row-cols-7 flex-wrap gap-2" style={{ justifyContent: "start" }}>
                        <Box className={`col mt-sm-2`}>
                          <Box className={`${style.insideCardSection} d-flex flex-column`}>
                            <Box className={`justify-content-start text-start ${style.filterText}`}>
                              <p className="d-flex align-items-center justify-content-between py-1">
                                <span>Basic Details</span>
                              </p>
                              <Box className={`${style.displayOptionsinScroll}`}>
                                <div className="p-0 form-check text-light">
                                  <input className="btn-check" type="checkbox"
                                    checked={showAUM}
                                    onChange={(e) => handleCheckboxChange('AUM', e)}
                                    id={`btn-check-AUM`} />
                                  <label htmlFor={`btn-check-AUM`}>
                                    <HiOutlineCheckCircle
                                      className={`${showAUM ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    AUM (in ₹ cr)
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light d-flex align-items-center">
                                  <input
                                    className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-ExpRatio`}
                                    checked={showExpRatio}
                                    onChange={(e) => handleCheckboxChange('ExpRatio', e)}
                                  />
                                  <label htmlFor={`btn-check-ExpRatio`} className="d-flex align-items-center">
                                    <HiOutlineCheckCircle
                                      className={`${showExpRatio ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Expense Ratio (%)
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light d-flex align-items-center">
                                  <input
                                    className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-ExitLoad`}
                                    checked={showExitLoad}
                                    onChange={(e) => handleCheckboxChange('ExitLoad', e)}
                                  />
                                  <label htmlFor={`btn-check-ExitLoad`} className="d-flex align-items-center">
                                    <HiOutlineCheckCircle
                                      className={`${showExitLoad ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Exit Load (%)
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light d-flex align-items-center">
                                  <input
                                    className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-FundType`}
                                    checked={showFundType}
                                    onChange={(e) => handleCheckboxChange('FundType', e)}
                                  />
                                  <label htmlFor={`btn-check-FundType`} className="d-flex align-items-center">
                                    <HiOutlineCheckCircle
                                      className={`${showFundType ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Fund Type
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light">
                                  <input className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-InceptionDate`}
                                    checked={showInceptionDate}
                                    onChange={(e) => handleCheckboxChange('InceptionDate', e)}
                                  />
                                  <label htmlFor={`btn-check-InceptionDate`}>
                                    <HiOutlineCheckCircle
                                      className={`${showInceptionDate ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Inception Date
                                  </label>
                                </div>
                              </Box>
                            </Box>
                          </Box>
                        </Box>
                        <Box className={`col mt-sm-2`}>
                          <Box className={`${style.insideCardSection} d-flex flex-column`}>
                            <Box className={`justify-content-start text-start ${style.filterText}`}>
                              <p className="d-flex align-items-center justify-content-between py-1">
                                <span>Return (%)</span>
                              </p>
                              <Box className={`${style.displayOptionsinScroll}`}>
                                <p className={`${style.subHeading}`}>Short Term Return</p>
                                <div className="p-0 form-check text-light">
                                  <input className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-Rtn1Day`}
                                    checked={showRtn1Day}
                                    onChange={(e) => handleCheckboxChange('Rtn1Day', e)}
                                  />
                                  <label htmlFor={`btn-check-Rtn1Day`}>
                                    <HiOutlineCheckCircle
                                      className={`${showRtn1Day ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Return (1D)
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light">
                                  <input className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-Rtn1Week`}
                                    checked={showRtn1Week}
                                    onChange={(e) => handleCheckboxChange('Rtn1Week', e)}
                                  />
                                  <label htmlFor={`btn-check-Rtn1Week`}>
                                    <HiOutlineCheckCircle
                                      className={`${showRtn1Week ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Return (1W)
                                  </label>
                                </div>

                                <div className="p-0 form-check text-light">
                                  <input className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-Rtn1mth`}
                                    checked={showRtn1mth}
                                    onChange={(e) => handleCheckboxChange('Rtn1mth', e)}
                                  />
                                  <label htmlFor={`btn-check-Rtn1mth`}>
                                    <HiOutlineCheckCircle
                                      className={`${showRtn1mth ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Return (1M)
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light d-flex align-items-center">
                                  <input
                                    className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-Rtn3mth`}
                                    checked={showRtn3mth}
                                    onChange={(e) => handleCheckboxChange('Rtn3mth', e)}
                                  />
                                  <label htmlFor={`btn-check-Rtn3mth`} className="d-flex align-items-center">
                                    <HiOutlineCheckCircle
                                      className={`${showRtn3mth ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Return (3M)
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light d-flex align-items-center">
                                  <input
                                    className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-Rtn6mth`}
                                    checked={showRtn6mth}
                                    onChange={(e) => handleCheckboxChange('Rtn6mth', e)}
                                  />
                                  <label htmlFor={`btn-check-Rtn6mth`} className="d-flex align-items-center">
                                    <HiOutlineCheckCircle
                                      className={`${showRtn6mth ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Return (6M)
                                  </label>
                                </div>
                                <p className={`${style.subHeading}`}>Long Term Return</p>
                                <div className="p-0 form-check text-light d-flex align-items-center">
                                  <input
                                    className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-Rtn1yr`}
                                    checked={showRtn1yr}
                                    onChange={(e) => handleCheckboxChange('Rtn1yr', e)}
                                  />
                                  <label htmlFor={`btn-check-Rtn1yr`} className="d-flex align-items-center">
                                    <HiOutlineCheckCircle
                                      className={`${showRtn1yr ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Return (1Y)
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light d-flex align-items-center">
                                  <input
                                    className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-Rtn2yr`}
                                    checked={showRtn2yr}
                                    onChange={(e) => handleCheckboxChange('Rtn2yr', e)}
                                  />
                                  <label htmlFor={`btn-check-Rtn2yr`} className="d-flex align-items-center">
                                    <HiOutlineCheckCircle
                                      className={`${showRtn2yr ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Return (2Y)
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light">
                                  <input className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-Rtn3yr`}
                                    checked={showRtn3yr}
                                    onChange={(e) => handleCheckboxChange('Rtn3yr', e)}
                                  />
                                  <label htmlFor={`btn-check-Rtn3yr`}>
                                    <HiOutlineCheckCircle
                                      className={`${showRtn3yr ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Return (3Y)
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light">
                                  <input className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-Rtn5yr`}
                                    checked={showRtn5yr}
                                    onChange={(e) => handleCheckboxChange('Rtn5yr', e)}
                                  />
                                  <label htmlFor={`btn-check-Rtn5yr`}>
                                    <HiOutlineCheckCircle
                                      className={`${showRtn5yr ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Return (5Y)
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light">
                                  <input className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-Rtn10yr`}
                                    checked={showRtn10yr}
                                    onChange={(e) => handleCheckboxChange('Rtn10yr', e)}
                                  />
                                  <label htmlFor={`btn-check-Rtn10yr`}>
                                    <HiOutlineCheckCircle
                                      className={`${showRtn10yr ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Return (10Y)
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light">
                                  <input className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-Rtn15yr`}
                                    checked={showRtn15yr}
                                    onChange={(e) => handleCheckboxChange('Rtn15yr', e)}
                                  />
                                  <label htmlFor={`btn-check-Rtn15yr`}>
                                    <HiOutlineCheckCircle
                                      className={`${showRtn15yr ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Return (15Y)
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light">
                                  <input className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-RtnMax`}
                                    checked={showRtnMax}
                                    onChange={(e) => handleCheckboxChange('RtnMax', e)}
                                  />
                                  <label htmlFor={`btn-check-RtnMax`}>
                                    <HiOutlineCheckCircle
                                      className={`${showRtnMax ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Returns Since Inception
                                  </label>
                                </div>
                              </Box>
                            </Box>
                          </Box>
                        </Box>
                        <Box className={`col mt-sm-2`}>
                          <Box className={`${style.insideCardSection} d-flex flex-column`}>
                            <Box className={`justify-content-start text-start ${style.filterText}`}>
                              <p className="d-flex align-items-center justify-content-between py-1">
                                <span>Portfolio Attributes</span>
                              </p>
                              <Box className={`${style.displayOptionsinScroll}`}>
                                <div className="p-0 form-check text-light">
                                  <input className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-TurnRatio`}
                                    checked={showTurnRatio}
                                    onChange={(e) => handleCheckboxChange('TurnRatio', e)}
                                  />
                                  <label htmlFor={`btn-check-TurnRatio`}>
                                    <HiOutlineCheckCircle
                                      className={`${showTurnRatio ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Turnover Ratio (%)
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light d-flex align-items-center">
                                  <input
                                    className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-Stocks`}
                                    checked={showStocks}
                                    onChange={(e) => handleCheckboxChange('Stocks', e)}
                                  />
                                  <label htmlFor={`btn-check-Stocks`} className="d-flex align-items-center">
                                    <HiOutlineCheckCircle
                                      className={`${showStocks ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    No. of Stocks
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light d-flex align-items-center">
                                  <input
                                    className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-MarketCap`}
                                    checked={showMarketCap}
                                    onChange={(e) => handleCheckboxChange('AvgMarketCap', e)}
                                  />
                                  <label htmlFor={`btn-check-MarketCap`} className="d-flex align-items-center">
                                    <HiOutlineCheckCircle
                                      className={`${showMarketCap ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Avg. Market Cap (in ₹ cr)
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light d-flex align-items-center">
                                  <input
                                    className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-LargeCap`}
                                    checked={showLargeCap}
                                    onChange={(e) => handleCheckboxChange('LargeCap', e)}
                                  />
                                  <label htmlFor={`btn-check-LargeCap`} className="d-flex align-items-center">
                                    <HiOutlineCheckCircle
                                      className={`${showLargeCap ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Large Cap (%)
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light">
                                  <input className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-MidCap`}
                                    checked={showMidCap}
                                    onChange={(e) => handleCheckboxChange('MidCap', e)}
                                  />
                                  <label htmlFor={`btn-check-MidCap`}>
                                    <HiOutlineCheckCircle
                                      className={`${showMidCap ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Mid Cap (%)
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light">
                                  <input className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-SmallCap`}
                                    checked={showSmallCap}
                                    onChange={(e) => handleCheckboxChange('SmallCap', e)}
                                  />
                                  <label htmlFor={`btn-check-SmallCap`}>
                                    <HiOutlineCheckCircle
                                      className={`${showSmallCap ? style.iconColorGreen : style.iconColorGray}`}
                                      />
                                    Small Cap (%)
                                  </label>
                                </div>
                              </Box>
                            </Box>
                          </Box>
                        </Box>
                        <Box className={`col mt-sm-2`}>
                          <Box className={`${style.insideCardSection} d-flex flex-column`}>
                            <Box className={`justify-content-start text-start ${style.filterText}`}>
                              <p className="d-flex align-items-center justify-content-between">
                                <span>MF Ratios</span>
                              </p>
                              <Box className={`${style.displayOptionsinScroll}`}>
                                <div className="text-light mb-2">
                                  <div className="fw-bold">Alpha</div>
                                  <div className="d-flex gap-3 mt-1">
                                    <div className="p-0 form-check">
                                      <input className="btn-check"
                                        type="checkbox"
                                        id={`btn-check-Alpha1Y`}
                                        checked={showAlpha1yr}
                                        onChange={(e) => handleCheckboxChange('Alpha1Y', e)}
                                      />
                                      <label htmlFor={`btn-check-Alpha1Y`}>
                                        <HiOutlineCheckCircle
                                          className={`${showAlpha1yr ? style.iconColorGreen : style.iconColorGray}`}
                                        />
                                        1Y
                                      </label>
                                    </div>
                                    <div className="p-0 form-check">
                                      <input className="btn-check"
                                        type="checkbox"
                                        id={`btn-check-Alpha3Y`}
                                        checked={showAlpha3yr}
                                        onChange={(e) => handleCheckboxChange('Alpha3Y', e)}
                                      />
                                      <label htmlFor={`btn-check-Alpha3Y`}>
                                        <HiOutlineCheckCircle
                                          className={`${showAlpha3yr ? style.iconColorGreen : style.iconColorGray}`}
                                        />
                                        3Y
                                      </label>
                                    </div>
                                    <div className="p-0 form-check">
                                      <input className="btn-check"
                                        type="checkbox"
                                        id={`btn-check-Alpha5Y`}
                                        checked={showAlpha5yr}
                                        onChange={(e) => handleCheckboxChange('Alpha5Y', e)}
                                      />
                                      <label htmlFor={`btn-check-Alpha5Y`}>
                                        <HiOutlineCheckCircle
                                          className={`${showAlpha5yr ? style.iconColorGreen : style.iconColorGray}`}
                                        />
                                        5Y
                                      </label>
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="text-light mb-2">
                                  <div className="fw-bold">Sharpe</div>
                                  <div className="d-flex gap-3 mt-1">
                                    <div className="p-0 form-check">
                                      <input className="btn-check"
                                        type="checkbox"
                                        id={`btn-check-Sharpe1Y`}
                                        checked={showSharpe1yr}
                                        onChange={(e) => handleCheckboxChange('Sharpe1Y', e)}
                                      />
                                      <label htmlFor={`btn-check-Sharpe1Y`}>
                                        <HiOutlineCheckCircle
                                          className={`${showSharpe1yr ? style.iconColorGreen : style.iconColorGray}`}
                                        />
                                        1Y
                                      </label>
                                    </div>
                                    <div className="p-0 form-check">
                                      <input className="btn-check"
                                        type="checkbox"
                                        id={`btn-check-Sharpe3Y`}
                                        checked={showSharpe3yr}
                                        onChange={(e) => handleCheckboxChange('Sharpe3Y', e)}
                                      />
                                      <label htmlFor={`btn-check-Sharpe3Y`}>
                                        <HiOutlineCheckCircle
                                          className={`${showSharpe3yr ? style.iconColorGreen : style.iconColorGray}`}
                                        />
                                        3Y
                                      </label>
                                    </div>
                                    <div className="p-0 form-check">
                                      <input className="btn-check"
                                        type="checkbox"
                                        id={`btn-check-Sharpe5Y`}
                                        checked={showSharpe5yr}
                                        onChange={(e) => handleCheckboxChange('Sharpe5Y', e)}
                                      />
                                      <label htmlFor={`btn-check-Sharpe5Y`}>
                                        <HiOutlineCheckCircle
                                          className={`${showSharpe5yr ? style.iconColorGreen : style.iconColorGray}`}
                                        />
                                        5Y
                                      </label>
                                    </div>
                                  </div>
                                </div>
                                <div className="text-light mb-2">
                                  <div className="fw-bold">Sortino</div>
                                  <div className="d-flex gap-3 mt-1">
                                    <div className="p-0 form-check">
                                      <input className="btn-check"
                                        type="checkbox"
                                        id={`btn-check-Sortino1Y`}
                                        checked={showSortino1yr}
                                        onChange={(e) => handleCheckboxChange('Sortino1Y', e)}
                                      />
                                      <label htmlFor={`btn-check-Sortino1Y`}>
                                        <HiOutlineCheckCircle
                                          className={`${showSortino1yr ? style.iconColorGreen : style.iconColorGray}`}
                                        />
                                        1Y
                                      </label>
                                    </div>
                                    <div className="p-0 form-check">
                                      <input className="btn-check"
                                        type="checkbox"
                                        id={`btn-check-Sortino3Y`}
                                        checked={showSortino3yr}
                                        onChange={(e) => handleCheckboxChange('Sortino3Y', e)}
                                      />
                                      <label htmlFor={`btn-check-Sortino3Y`}>
                                        <HiOutlineCheckCircle
                                          className={`${showSortino3yr ? style.iconColorGreen : style.iconColorGray}`}
                                        />
                                        3Y
                                      </label>
                                    </div>
                                    <div className="p-0 form-check">
                                      <input className="btn-check"
                                        type="checkbox"
                                        id={`btn-check-Sortino5Y`}
                                        checked={showSortino5yr}
                                        onChange={(e) => handleCheckboxChange('Sortino5Y', e)}
                                      />
                                      <label htmlFor={`btn-check-Sortino5Y`}>
                                        <HiOutlineCheckCircle
                                          className={`${showSortino5yr ? style.iconColorGreen : style.iconColorGray}`}
                                        />
                                        5Y
                                      </label>
                                    </div>
                                  </div>
                                </div>
                                <div className="text-light mb-2">
                                  <div className="fw-bold">Beta</div>
                                  <div className="d-flex gap-3 mt-1">
                                    <div className="p-0 form-check">
                                      <input className="btn-check"
                                        type="checkbox"
                                        id={`btn-check-Beta1Y`}
                                        checked={showBeta1yr}
                                        onChange={(e) => handleCheckboxChange('Beta1Y', e)}
                                      />
                                      <label htmlFor={`btn-check-Beta1Y`}>
                                        <HiOutlineCheckCircle
                                          className={`${showBeta1yr ? style.iconColorGreen : style.iconColorGray}`}
                                        />
                                        1Y
                                      </label>
                                    </div>
                                    <div className="p-0 form-check">
                                      <input className="btn-check"
                                        type="checkbox"
                                        id={`btn-check-Beta3Y`}
                                        checked={showBeta3yr}
                                        onChange={(e) => handleCheckboxChange('Beta3Y', e)}
                                      />
                                      <label htmlFor={`btn-check-Beta3Y`}>
                                        <HiOutlineCheckCircle
                                          className={`${showBeta3yr ? style.iconColorGreen : style.iconColorGray}`}
                                        />
                                        3Y
                                      </label>
                                    </div>
                                    <div className="p-0 form-check">
                                      <input className="btn-check"
                                        type="checkbox"
                                        id={`btn-check-Beta5Y`}
                                        checked={showBeta5yr}
                                        onChange={(e) => handleCheckboxChange('Beta5Y', e)}
                                      />
                                      <label htmlFor={`btn-check-Beta5Y`}>
                                        <HiOutlineCheckCircle
                                          className={`${showBeta5yr ? style.iconColorGreen : style.iconColorGray}`}
                                        />
                                        5Y
                                      </label>
                                    </div>
                                  </div>
                                </div>
                                <div className="text-light mb-2">
                                  <div className="fw-bold">Standard Deviation</div>
                                  <div className="d-flex gap-3 mt-1">
                                    <div className="p-0 form-check">
                                      <input className="btn-check"
                                        type="checkbox"
                                        id={`btn-check-Std1Y`}
                                        checked={showStd1yr}
                                        onChange={(e) => handleCheckboxChange('Std1Y', e)}
                                      />
                                      <label htmlFor={`btn-check-Std1Y`}>
                                        <HiOutlineCheckCircle
                                          className={`${showStd1yr ? style.iconColorGreen : style.iconColorGray}`}
                                        />
                                        1Y
                                      </label>
                                    </div>
                                    <div className="p-0 form-check">
                                      <input className="btn-check"
                                        type="checkbox"
                                        id={`btn-check-Std3Y`}
                                        checked={showStd3yr}
                                        onChange={(e) => handleCheckboxChange('Std3Y', e)}
                                      />
                                      <label htmlFor={`btn-check-Std3Y`}>
                                        <HiOutlineCheckCircle
                                          className={`${showStd3yr ? style.iconColorGreen : style.iconColorGray}`}
                                        />
                                        3Y
                                      </label>
                                    </div>
                                    <div className="p-0 form-check">
                                      <input className="btn-check"
                                        type="checkbox"
                                        id={`btn-check-Std5Y`}
                                        checked={showStd5yr}
                                        onChange={(e) => handleCheckboxChange('Std5Y', e)}
                                      />
                                      <label htmlFor={`btn-check-Std5Y`}>
                                        <HiOutlineCheckCircle
                                          className={`${showStd5yr ? style.iconColorGreen : style.iconColorGray}`}
                                        />
                                        5Y
                                      </label>
                                    </div>
                                  </div>
                                </div>

                                <div className="p-0 form-check text-light">
                                  <input className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-YTM`}
                                    checked={showYTM}
                                    onChange={(e) => handleCheckboxChange('YTM', e)}
                                  />
                                  <label htmlFor={`btn-check-YTM`}>
                                    <HiOutlineCheckCircle
                                      className={`${showYTM ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    YTM
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light">
                                  <input className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-AverageMaturity`}
                                    checked={showAvgMaturity}
                                    onChange={(e) => handleCheckboxChange('AverageMaturity', e)}
                                  />
                                  <label htmlFor={`btn-check-AverageMaturity`}>
                                    <HiOutlineCheckCircle
                                      className={`${showAvgMaturity ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Avg Maturity
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light">
                                  <input className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-ModifiedDuration`}
                                    checked={showModifiedDuration}
                                    onChange={(e) => handleCheckboxChange('ModifiedDuration', e)}
                                  />
                                  <label htmlFor={`btn-check-ModifiedDuration`}>
                                    <HiOutlineCheckCircle
                                      className={`${showModifiedDuration ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Modified Duration
                                  </label>
                                </div>
                                <div className="p-0 form-check text-light">
                                  <input className="btn-check"
                                    type="checkbox"
                                    id={`btn-check-AverageCreditQuality`}
                                    checked={showAvgCreditQuality}
                                    onChange={(e) => handleCheckboxChange('AverageCreditQuality', e)}
                                  />
                                  <label htmlFor={`btn-check-AverageCreditQuality`}>
                                    <HiOutlineCheckCircle
                                      className={`${showAvgCreditQuality ? style.iconColorGreen : style.iconColorGray}`}
                                    />
                                    Avg. Credit Quality
                                  </label>
                                </div>
                              </Box>
                            </Box>
                          </Box>

                        </Box>
                      </Box></Box>
                  </Tabs.Content>
                  <Tabs.Content value="Point">
                    <Box className={`justify-content-center align-items-center pt-3 pt-lg-0 pb-2 ${style.mainCardFilter}`}>
                      <Box className="d-flex flex-wrap gap-2" style={{ justifyContent: "center" }}>
                        <Box className={`col-12 col-md-10 col-lg-6 mt-sm-2`}>
                          {/* <Box className={`p-3 d-flex justify-content-center align-items-center ${style.insideCardSection}`}> */}
                          <Box className={`${style.insideCardSection} d-flex flex-column p-3 justify-content-center align-items-center`} style={{ backgroundColor: 'transparent' }}>
                            <Box className="d-flex flex-column flex-sm-row gap-3 gap-2">
                              <Box className="d-flex flex-column flex-sm-row align-items-center">
                                <label className={`${style.cardLabel} text-nowrap`}>Start Date</label>
                                <input
                                  type="date"
                                  className={`form-control rounded ${style.inputField}`}
                                  name="inputFromDate"
                                  value={inputFromDate || ''}
                                  id="basic-url"

                                  onChange={(e) => {
                                    onChangeFromDate(e)
                                  }}
                                />
                              </Box>
                              <Box className="d-flex flex-column flex-sm-row align-items-center">
                                <label className={`${style.cardLabel} text-nowrap`}>End Date</label>
                                <input
                                  type="date"
                                  className={`form-control rounded ${style.inputField}`}
                                  name="inputToDate"
                                  value={inputToDate || ''}
                                  id="basic-url"
                                  onChange={(e) => {
                                    onChangeToDate(e)
                                  }}
                                />
                              </Box>
                            </Box>
                          </Box>

                        </Box>
                      </Box>
                      <Box className="d-flex justify-content-end align-items-end gap-2 mt-2">

                        <Box>
                          <Button
                            className={style.menuButton}
                            size={"md"}
                            rounded
                            type="button"
                            onClick={resetPointReturn}
                          >
                            Reset
                            <span className={`${style.btnRightIcon} px-1 py-2-`}>
                              <BiReset />
                            </span>
                          </Button>
                        </Box>

                      </Box>
                    </Box>
                  </Tabs.Content>
                </Box>
                <Box className="d-flex justify-content-end align-items-center gap-2 mt-2">
                  <Box>
                    <Button
                      className={style.menuButton}
                      size={"md"}
                      rounded
                      type="button"
                      onClick={resetQuantitativeFactors}
                    >
                      Reset All
                      <span className={`${style.btnRightIcon} px-1 py-2-`}>
                        <BiReset />
                      </span>
                    </Button>
                  </Box>
                  <Box>
                    <Button
                      className={style.menuButton}
                      size={"md"}
                      rounded
                      type="button"
                      onClick={ExportSchemeData}
                      loading={isExportLoading}
                    >
                      Download
                      <span className={`${style.btnRightIcon} px-1 py-2-`}>
                        <BiDownload />
                      </span>
                    </Button>
                  </Box>
                  <Box>
                    <Button
                      className={style.menuButton}
                      size={"md"}
                      rounded
                      type="button"
                      onClick={CompareSubmit}
                    >
                      Compare
                      <span className={`${style.btnRightIcon} px-1 py-2-`}>
                        <CgFormatLineHeight />
                      </span>
                    </Button>
                  </Box>
                </Box>
              </Tabs.Root>
            </Box>
            {/* New Table Start*/}
            <Box className={`col-12`}>
              <Box className={`${style.mainCard}`}>
                <Box className="">
                  <Box>
                    <Box className={`${style.exploreBox}`}>
                      <Box className={`${style.tableResponsive}`}>
                        <table className={`${style["border-none"]} `}>
                          <thead>
                            <tr>
                              {/* <th></th> */}
                              <th className={`text-start ${style.stickyHeader}`} onClick={() => setToggleBtn(toggleScheme, 'name')}>
                                {/* <Tooltip title= {setToolTipText(activeSort)}> */}
                                <Tooltip title={(activeSort == 'name') ? (toggleScheme == '') ? tooltipData.ASC : (toggleScheme == 'asc') ? tooltipData.DESC : tooltipData.CancelSort : tooltipData.ASC}>
                                  {/* <button  > */}
                                  <div className={(toggleScheme == 'asc') ?
                                    `${style.sortingUp} ${SortCssClass}` : (toggleScheme == 'desc') ? `${style.sortingDown} ${SortCssClass}` : `${SortCssClass}`}>
                                    {/* <div></div> */}
                                    <div style={{
                                      textAlign: "left",
                                      // width: "30%",
                                    }}>Scheme</div>

                                    <div className="d-flex flex-column">
                                      <MdArrowDropUp className={`${style.sortingUp}`} />
                                      <MdArrowDropDown className={`${style.sortingDown}`} /></div>
                                  </div>
                                  {/* </button> */}
                                </Tooltip>
                              </th>
                              <th>Add</th>
                              <th className="text-center" rowSpan={2} onClick={() => setToggleBtn(toggleRating, 'Rating3Year')} >
                                <Tooltip title={(activeSort == 'Rating3Year') ? (toggleRating == '') ? tooltipData.ASC : (toggleRating == 'asc') ? tooltipData.DESC : tooltipData.CancelSort : tooltipData.ASC}>
                                  <div className={(toggleRating == 'asc') ?
                                    `${style.sortingUp} ${SortCssClass}` : (toggleRating == 'desc') ? `${style.sortingDown} ${SortCssClass}` : `${SortCssClass}`}>
                                    <div></div>
                                    <div>MorningStar Rating</div>
                                    <div className="d-flex flex-column">
                                      <MdArrowDropUp className={`${style.sortingUp}`} /><MdArrowDropDown className={`${style.sortingDown}`} /></div>
                                  </div>
                                </Tooltip>
                              </th>
                              {showAUM &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleAum, "AUM")}>
                                  <Tooltip
                                    title={
                                      activeSort == "AUM"
                                        ? toggleAum == ""
                                          ? tooltipData.ASC
                                          : toggleAum == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleAum == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleAum == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>AUM(Cr.)</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showExpRatio &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleExpRatio, "ExpRatio")}>
                                  <Tooltip
                                    title={
                                      activeSort == "ExpRatio"
                                        ? toggleExpRatio == ""
                                          ? tooltipData.ASC
                                          : toggleExpRatio == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleExpRatio == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleExpRatio == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Expense Ratio(%)</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showExitLoad &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleExitLoad, "ExitLoad")}>
                                  <Tooltip
                                    title={
                                      activeSort == "ExitLoad"
                                        ? toggleExitLoad == ""
                                          ? tooltipData.ASC
                                          : toggleExitLoad == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleExitLoad == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleExitLoad == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Exit Load</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showFundType &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleFundType, "FundType")}>
                                  <Tooltip
                                    title={
                                      activeSort == "FundType"
                                        ? toggleFundType == ""
                                          ? tooltipData.ASC
                                          : toggleFundType == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleFundType == "asc"
                                          ? `${style.sortingUp} ${SortCssClass}`
                                          : toggleFundType == "desc"
                                            ? `${style.sortingDown} ${SortCssClass}`
                                            : `${SortCssClass}`
                                      }
                                    >
                                      <div>Fund Type</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showInceptionDate &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleInceptionDate, "InceptionDate")}>
                                  <Tooltip
                                    title={
                                      activeSort == "InceptionDate"
                                        ? toggleInceptionDate == ""
                                          ? tooltipData.ASC
                                          : toggleInceptionDate == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleInceptionDate == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleInceptionDate == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Inception Date</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showRtn1Day &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggle1Day, "Return1Day")}>
                                  <Tooltip
                                    title={
                                      activeSort == "Return1Day"
                                        ? toggle1Day == ""
                                          ? tooltipData.ASC
                                          : toggle1Day == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggle1Day == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggle1Day == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Return(%)<br />1D</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showRtn1Week &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggle1Week, "Return1Week")}>
                                  <Tooltip
                                    title={
                                      activeSort == "Return1Week"
                                        ? toggle1Week == ""
                                          ? tooltipData.ASC
                                          : toggle1Week == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggle1Week == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggle1Week == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Return(%)<br />1W</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showRtn1mth &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleShort1mth, "Return1mth")}>
                                  <Tooltip
                                    title={
                                      activeSort == "Return1mth"
                                        ? toggleShort1mth == ""
                                          ? tooltipData.ASC
                                          : toggleShort1mth == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleShort1mth == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleShort1mth == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Return(%)<br />1M</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showRtn3mth &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleShort3mth, "Return3mth")}>
                                  <Tooltip
                                    title={
                                      activeSort == "Return3mth"
                                        ? toggleShort3mth == ""
                                          ? tooltipData.ASC
                                          : toggleShort3mth == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleShort3mth == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleShort3mth == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Return(%)<br />3M</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showRtn6mth &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleShort6mth, "Return6mth")}>
                                  <Tooltip
                                    title={
                                      activeSort == "Return6mth"
                                        ? toggleShort6mth == ""
                                          ? tooltipData.ASC
                                          : toggleShort6mth == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleShort6mth == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleShort6mth == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Return(%)<br />
                                        6M</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showRtn1yr &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleLong1yr, "Return1yr")}>
                                  <Tooltip
                                    title={
                                      activeSort == "Return1yr"
                                        ? toggleLong1yr == ""
                                          ? tooltipData.ASC
                                          : toggleLong1yr == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleLong1yr == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleLong1yr == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Return(%)<br />1Y</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showRtn2yr &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleLong2yr, "Returns2yr")}>
                                  <Tooltip
                                    title={
                                      activeSort == "Returns2yr"
                                        ? toggleLong2yr == ""
                                          ? tooltipData.ASC
                                          : toggleLong2yr == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleLong2yr == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleLong2yr == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Return(%)<br />2Y</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showRtn3yr &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleLong3yr, "Returns3yr")}>
                                  <Tooltip
                                    title={
                                      activeSort == "Returns3yr"
                                        ? toggleLong3yr == ""
                                          ? tooltipData.ASC
                                          : toggleLong3yr == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleLong3yr == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleLong3yr == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Return(%)<br />3Y</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showRtn5yr &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleLong5yr, "Returns5yr")}>
                                  <Tooltip
                                    title={
                                      activeSort == "Returns5yr"
                                        ? toggleLong5yr == ""
                                          ? tooltipData.ASC
                                          : toggleLong5yr == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleLong5yr == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleLong5yr == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Return(%)<br />5Y</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showRtn10yr &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleLong10yr, "Returns10yr")}>
                                  <Tooltip
                                    title={
                                      activeSort == "Returns10yr"
                                        ? toggleLong10yr == ""
                                          ? tooltipData.ASC
                                          : toggleLong10yr == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleLong10yr == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleLong10yr == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Return(%)<br />10Y</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showRtn15yr &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleLong15yr, "Returns15yr")}>
                                  <Tooltip
                                    title={
                                      activeSort == "Returns15yr"
                                        ? toggleLong15yr == ""
                                          ? tooltipData.ASC
                                          : toggleLong15yr == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleLong15yr == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleLong15yr == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Return(%)<br />15Y</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showRtnMax &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleLongMax, "ReturnSinceIncep")}>
                                  <Tooltip
                                    title={
                                      activeSort == "ReturnSinceIncep"
                                        ? toggleLongMax == ""
                                          ? tooltipData.ASC
                                          : toggleLongMax == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleLongMax == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleLongMax == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Return(%)<br />Since Inception</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showTurnRatio &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleTurnOverRatio, "TurnOverRatio")}>
                                  <Tooltip
                                    title={
                                      activeSort == "TurnOverRatio"
                                        ? toggleTurnOverRatio == ""
                                          ? tooltipData.ASC
                                          : toggleTurnOverRatio == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleTurnOverRatio == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleTurnOverRatio == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Turnover Ratio(%)</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showStocks &&
                                <th rowSpan={2} onClick={() => setToggleBtn(toggleStocks, "Stocks")}>
                                  <Tooltip
                                    title={
                                      activeSort == "Stocks"
                                        ? toggleStocks == ""
                                          ? tooltipData.ASC
                                          : toggleStocks == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleStocks == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleStocks == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>No. of Stocks</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showMarketCap && <th rowSpan={2}
                                onClick={() => setToggleBtn(toggleAvgMarketCap, "AvgMarketCap")}>
                                <Tooltip
                                  title={
                                    activeSort == "AvgMarketCap"
                                      ? toggleAvgMarketCap == ""
                                        ? tooltipData.ASC
                                        : toggleAvgMarketCap == "asc"
                                          ? tooltipData.DESC
                                          : tooltipData.CancelSort
                                      : tooltipData.ASC
                                  }
                                >
                                  <div
                                    className={
                                      toggleAvgMarketCap == "asc"
                                        ? `${style.sortingUp} ${SortCssClassRight}`
                                        : toggleAvgMarketCap == "desc"
                                          ? `${style.sortingDown} ${SortCssClassRight}`
                                          : `${SortCssClassRight}`
                                    }
                                  >
                                    <div>Avg. Market Cap</div>
                                    <div className="d-flex flex-column">
                                      <MdArrowDropUp
                                        className={`${style.sortingUp}`}
                                      />
                                      <MdArrowDropDown
                                        className={`${style.sortingDown}`}
                                      />
                                    </div>
                                  </div>
                                </Tooltip>
                              </th>}
                              {showLargeCap &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleLargeCap, "LargeCap")}>
                                  <Tooltip
                                    title={
                                      activeSort == "LargeCap"
                                        ? toggleLargeCap == ""
                                          ? tooltipData.ASC
                                          : toggleLargeCap == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleLargeCap == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleLargeCap == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Large Cap(%)</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showMidCap &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleMidCap, "MidCap")}>
                                  <Tooltip
                                    title={
                                      activeSort == "MidCap"
                                        ? toggleMidCap == ""
                                          ? tooltipData.ASC
                                          : toggleMidCap == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleMidCap == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleMidCap == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Mid Cap(%)</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                                {showSmallCap &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleSmallCap, "SmallCap")}>
                                  <Tooltip
                                    title={
                                      activeSort == "SmallCap"
                                        ? toggleSmallCap == ""
                                          ? tooltipData.ASC
                                          : toggleSmallCap == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleSmallCap == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleSmallCap == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Small Cap(%)</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}  


                              
                              {showAlpha1yr &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleAlpha1yr, "Alpha1Yr")}>
                                  <Tooltip
                                    title={
                                      activeSort == "Alpha1Yr"
                                        ? toggleAlpha1yr == ""
                                          ? tooltipData.ASC
                                          : toggleAlpha1yr == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleAlpha1yr == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleAlpha1yr == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Alpha<br />1Y</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showAlpha3yr &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleAlpha3yr, "Alpha3Yr")}>
                                  <Tooltip
                                    title={
                                      activeSort == "Alpha3Yr"
                                        ? toggleAlpha3yr == ""
                                          ? tooltipData.ASC
                                          : toggleAlpha3yr == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleAlpha3yr == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleAlpha3yr == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Alpha<br />3Y</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showAlpha5yr &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleAlpha5yr, "Alpha5Yr")}>
                                  <Tooltip
                                    title={
                                      activeSort == "Alpha5Yr"
                                        ? toggleAlpha5yr == ""
                                          ? tooltipData.ASC
                                          : toggleAlpha5yr == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleAlpha5yr == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleAlpha5yr == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Alpha<br />5Y</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showYTM &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleYTM, "YTM")}>
                                  <Tooltip
                                    title={
                                      activeSort == "YTM"
                                        ? toggleYTM == ""
                                          ? tooltipData.ASC
                                          : toggleYTM == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleYTM == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleYTM == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>YTM</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showAvgMaturity &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleAvgMaturity, "AverageMaturity")}>
                                  <Tooltip
                                    title={
                                      activeSort == "AverageMaturity"
                                        ? toggleAvgMaturity == ""
                                          ? tooltipData.ASC
                                          : toggleAvgMaturity == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleAvgMaturity == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleAvgMaturity == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Avg Maturity</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showModifiedDuration &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleModifiedDuration, "ModifiedDuration")}>
                                  <Tooltip
                                    title={
                                      activeSort == "ModifiedDuration"
                                        ? toggleModifiedDuration == ""
                                          ? tooltipData.ASC
                                          : toggleModifiedDuration == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleModifiedDuration == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleModifiedDuration == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Modified Duration</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showAvgCreditQuality &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleAvgCreditQuality, "AverageCreditQuality")}>
                                  <Tooltip
                                    title={
                                      activeSort == "AverageCreditQuality"
                                        ? toggleAvgCreditQuality == ""
                                          ? tooltipData.ASC
                                          : toggleAvgCreditQuality == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleAvgCreditQuality == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleAvgCreditQuality == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Avg. Credit Quality</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showSharpe1yr &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleSharpe1yr, "SharpeRatio1Yr")}>
                                  <Tooltip
                                    title={
                                      activeSort == "SharpeRatio1Yr"
                                        ? toggleSharpe1yr == ""
                                          ? tooltipData.ASC
                                          : toggleSharpe1yr == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleSharpe1yr == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleSharpe1yr == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Sharpe<br />1Y</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showSharpe3yr &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleSharpe3yr, "SharpeRatio3yr")}>
                                  <Tooltip
                                    title={
                                      activeSort == "SharpeRatio3Yr"
                                        ? toggleSharpe3yr == ""
                                          ? tooltipData.ASC
                                          : toggleSharpe3yr == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleSharpe3yr == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleSharpe3yr == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Sharpe<br />3Y</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showSharpe5yr &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleSharpe5yr, "SharpeRatio5Yr")}>
                                  <Tooltip
                                    title={
                                      activeSort == "SharpeRatio5Yr"
                                        ? toggleSharpe5yr == ""
                                          ? tooltipData.ASC
                                          : toggleSharpe5yr == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleSharpe5yr == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleSharpe5yr == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Sharpe<br />5Y</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showSortino1yr &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleSortino1yr, "SortinoRatio1Yr")}>
                                  <Tooltip
                                    title={
                                      activeSort == "SortinoRatio1Yr"
                                        ? toggleSortino1yr == ""
                                          ? tooltipData.ASC
                                          : toggleSortino1yr == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleSortino1yr == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleSortino1yr == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Sortino<br />1Y</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showSortino3yr &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleSortino3yr, "SortinoRatio3Yr")}>
                                  <Tooltip
                                    title={
                                      activeSort == "SortinoRatio3Yr"
                                        ? toggleSortino3yr == ""
                                          ? tooltipData.ASC
                                          : toggleSortino3yr == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleSortino3yr == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleSortino3yr == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Sortino<br />3Y</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showSortino5yr &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleSortino5yr, "SortinoRatio5Yr")}>
                                  <Tooltip
                                    title={
                                      activeSort == "SortinoRatio5Yr"
                                        ? toggleSortino5yr == ""
                                          ? tooltipData.ASC
                                          : toggleSortino5yr == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleSortino5yr == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleSortino5yr == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Sortino<br />5Y</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showBeta1yr &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleBeta1yr, "Beta1Yr")}>
                                  <Tooltip
                                    title={
                                      activeSort == "Beta1Yr"
                                        ? toggleBeta1yr == ""
                                          ? tooltipData.ASC
                                          : toggleBeta1yr == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleBeta1yr == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleBeta1yr == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Beta<br />1Y</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showBeta3yr &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleBeta3yr, "Beta3Yr")}>
                                  <Tooltip
                                    title={
                                      activeSort == "Beta3Yr"
                                        ? toggleBeta3yr == ""
                                          ? tooltipData.ASC
                                          : toggleBeta3yr == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleBeta3yr == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleBeta3yr == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Beta<br />3Y</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showBeta5yr &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleBeta5yr, "Beta5Yr")}>
                                  <Tooltip
                                    title={
                                      activeSort == "Beta5Yr"
                                        ? toggleBeta5yr == ""
                                          ? tooltipData.ASC
                                          : toggleBeta5yr == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleBeta5yr == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleBeta5yr == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Beta<br />5Y</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showStd1yr &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleStd1yr, "Std1yr")}>
                                  <Tooltip
                                    title={
                                      activeSort == "Std1yr"
                                        ? toggleStd1yr == ""
                                          ? tooltipData.ASC
                                          : toggleStd1yr == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleStd1yr == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleStd1yr == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Standard Deviation<br />1Y</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showStd3yr &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleStd3yr, "Std3yr")}>
                                  <Tooltip
                                    title={
                                      activeSort == "Std3yr"
                                        ? toggleStd3yr == ""
                                          ? tooltipData.ASC
                                          : toggleStd3yr == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleStd3yr == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleStd3yr == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Standard Deviation<br />3Y</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showStd5yr &&
                                <th rowSpan={2}
                                  onClick={() => setToggleBtn(toggleStd5yr, "Std5yr")}>
                                  <Tooltip
                                    title={
                                      activeSort == "Std5yr"
                                        ? toggleStd5yr == ""
                                          ? tooltipData.ASC
                                          : toggleStd5yr == "asc"
                                            ? tooltipData.DESC
                                            : tooltipData.CancelSort
                                        : tooltipData.ASC
                                    }
                                  >
                                    <div
                                      className={
                                        toggleStd5yr == "asc"
                                          ? `${style.sortingUp} ${SortCssClassRight}`
                                          : toggleStd5yr == "desc"
                                            ? `${style.sortingDown} ${SortCssClassRight}`
                                            : `${SortCssClassRight}`
                                      }
                                    >
                                      <div>Standard Deviation<br />5Y</div>
                                      <div className="d-flex flex-column">
                                        <MdArrowDropUp
                                          className={`${style.sortingUp}`}
                                        />
                                        <MdArrowDropDown
                                          className={`${style.sortingDown}`}
                                        />
                                      </div>
                                    </div>
                                  </Tooltip>
                                </th>}
                              {showPointToPointReturn &&
                                <th rowSpan={2}>Point To Point Return</th>}
                            </tr>
                          </thead>
                          {/* {(schemeData.length > 0) ? */}
                          <tbody>
                            {loader ? (
                              <Loader />
                            ) : (
                              <>
                                {(schemeData.length > 0) ?
                                  schemeData.map((item: any, i: number) => {
                                    // console.log(item,'item');
                                    return (
                                      <>
                                        <tr className={`${style.tableTextBlue}`}>
                                          {/* <td>
                                            <input
                                              type="checkbox"
                                              id={`btn-check-${i}`}
                                              onChange={(e) => {
                                                handleCompareChange(e, item)
                                              }}
                                            />
                                          </td> */}
                                          {/* <td className="text-start">
                                            <Box className="text-nowrap cursor-pointer" style={{ cursor: 'pointer' }}
                                              onClick={(event: any) => { handleNavigation(item, event, payload) }}>
                                              {item?.name}
                                            </Box>
                                            <Box className="d-flex align-items-center gap-1">
                                              <Box className="d-flex align-items-center py-0">

                                                <Person size="15" className={`${style.broker}`} />
                                              </Box>
                                              <Box
                                                className={`${style.smallTextTable} text-nowrap cursor-pointer`} style={{ cursor: 'pointer' }} onClick={(event: any) => { navigateToFundManager(event, item) }}>
                                                {showFundManagerName(item)}
                                              </Box>
                                            </Box>
                                          </td> */}
                                          <td className={`text-start ${style.stickyCell}`}>
                                            <Box className="d-flex flex-column"> {/* Set the parent container as flex-column */}
                                              {/* First row: checkbox and name */}
                                              <Box className="d-flex align-items-center gap-2"> {/* Align checkbox and name on the same line */}
                                                <input
                                                  type="checkbox"
                                                  id={`btn-check-${i}`}
                                                  onChange={(e) => {
                                                    handleCompareChange(e, item);
                                                  }}
                                                />
                                                <Box
                                                  className="text-md-nowrap cursor-pointer"
                                                  style={{ cursor: 'pointer' }}
                                                  onClick={(event: any) => { handleNavigation(item, event, payload); }}
                                                >
                                                  {item?.ms_fullname}
                                                </Box>
                                              </Box>

                                              {/* Second row: Person icon and Fund Manager Name */}
                                              <Box className="d-flex flex-wrap align-items-center gap-1 mt-2 ms-3"> {/* This will appear below the first row */}
                                                <Box className="d-flex align-items-center py-0">
                                                  <Person size="15" className={`${style.broker}`} />
                                                </Box>
                                                <Box
                                                  className={`${style.smallTextTable} text-md-nowrap cursor-pointer`}
                                                  style={{ cursor: 'pointer' }}
                                                  onClick={(event: any) => { navigateToFundManager(event, item); }}
                                                >
                                                  {showFundManagerName(item)}
                                                </Box> |
                                                {/* <Box className="ms-auto">
                                                <span className={`${style.badge} ${style.lumpsum}`}>{(item?.scheme_subcategory?.Name) ? item?.scheme_subcategory?.Name : '-'}</span>
                                                </Box> */}
                                                <Box>
                                                  <span className={`${style.smallTextTable}`}>{(item?.scheme_subcategory?.Name) ? item?.scheme_subcategory?.Name : '-'}</span>
                                                </Box>
                                              </Box>
                                            </Box>
                                          </td>
                                          <td>
                                            <Box onClick={(event: any) => { addToCart(item?.id); }} style={{ cursor: "pointer" }}><CgShoppingCart size={20} /></Box>
                                          </td>
                                          {/* <td>{(item?.scheme_subcategory?.short_name) ? item?.scheme_subcategory?.short_name : '-'}</td> */}
                                          <td className="p-0 text-nowrap cursor-pointer z-0">
                                            <style>{customStyles}</style>
                                            {showStarsRating(item?.scheme_performances[0]?.Rating3Year) == null
                                              ? '-'
                                              : <Rate
                                                value={item?.scheme_performances[0]?.Rating3Year}
                                                disabled
                                                className={`custom-rate rate-${item?.scheme_performances[0]?.Rating3Year}`}
                                                count={item?.scheme_performances[0]?.Rating3Year}
                                                character={(item?.scheme_performances[0]?.Rating3Year == 1 || item?.scheme_performances[0]?.Rating3Year == 2) ? <StarOutlined /> : <StarFilled />}
                                              />
                                            }
                                          </td>
                                          {showAUM && <td className="text-end">{convertToCrores(item?.scheme_performances[0]?.AUM)}</td>}
                                          {showExpRatio && <td>
                                            {toFixedData(item?.net_expense_ratio)}
                                          </td>}
                                          {showExitLoad &&
                                            <td className="text-end">
                                              {item?.exit_load}
                                            </td>}
                                          {showFundType &&
                                            <td className="text-end">
                                              {(item?.iscloseended) ? 'Close Ended' : 'Open Ended'}
                                            </td>}
                                          {showInceptionDate && <td className="text-end">
                                            {formatDate(item?.inception_date, 'd-m-y')}
                                          </td>}
                                          {showRtn1Day && <td className={`${style.returnValue}`}>
                                            {toFixedDataForReturn(item?.scheme_performances[0]?.Return1d)}
                                          </td>}
                                          {showRtn1Week && <td className={`${style.returnValue}`}>
                                            {toFixedDataForReturn(item?.scheme_performances[0]?.Return1w)}
                                          </td>}
                                          {showRtn1mth && <td className={`${style.returnValue}`}>
                                            {toFixedDataForReturn(item?.scheme_performances[0]?.Return1mth)}
                                          </td>}
                                          {showRtn3mth && <td className={`${style.returnValue}`}>{toFixedDataForReturn(item?.scheme_performances[0]?.Return3mth)}</td>}
                                          {showRtn6mth && <td className={`${style.returnValue}`}>{toFixedDataForReturn(item?.scheme_performances[0]?.Return6mth)}</td>}
                                          {showRtn1yr && <td className={`${style.returnValue}  ${toFixedDataForReturn(item?.scheme_performances[0]?.Return1yr) != '-' ? showArraow(
                                            item?.scheme_performances[0]?.Return1yr,
                                            item?.scheme_performances[0]?.CategoryAvgReturn1yr
                                          ) : null}`}>{toFixedDataForReturn(item?.scheme_performances[0]?.Return1yr)}</td>}
                                          {showRtn2yr && <td className={`${style.returnValue}  ${toFixedDataForReturn(item?.scheme_performances[0]?.Returns2yr) != '-' ? showArraow(
                                            item?.scheme_performances[0]?.Returns2yr,
                                            item?.scheme_performances[0]?.CategoryAvgReturns2yr
                                          ) : null}`}>{toFixedDataForReturn(item?.scheme_performances[0]?.Returns2yr)}</td>}
                                          {showRtn3yr && <td className={`${style.returnValue} ${toFixedDataForReturn(item?.scheme_performances[0]?.Returns3yr) != '-' ? showArraow(
                                            item?.scheme_performances[0]?.Returns3yr,
                                            item?.scheme_performances[0]?.CategoryAvgReturns3yr
                                          ) : null}`}>{toFixedDataForReturn(item?.scheme_performances[0]?.Returns3yr)}</td>}
                                          {showRtn5yr && <td className={`${style.returnValue} ${toFixedDataForReturn(item?.scheme_performances[0]?.Returns5yr) != '-' ? showArraow(
                                            item?.scheme_performances[0]?.Returns5yr,
                                            item?.scheme_performances[0]?.CategoryAvgReturns5yr
                                          ) : null}`}>{toFixedDataForReturn(item?.scheme_performances[0]?.Returns5yr)}</td>}
                                          {showRtn10yr && <td className={`${style.returnValue} ${toFixedDataForReturn(item?.scheme_performances[0]?.Returns10yr) != '-' ? showArraow(
                                            item?.scheme_performances[0]?.Returns10yr,
                                            item?.scheme_performances[0]?.CategoryAvgReturns10yr
                                          ) : null}`}>{toFixedDataForReturn(item?.scheme_performances[0]?.Returns10yr)}</td>}
                                          {showRtn15yr && <td className={`${style.returnValue} ${toFixedDataForReturn(item?.scheme_performances[0]?.Returns15yr) != '-' ? showArraow(
                                            item?.scheme_performances[0]?.Returns15yr,
                                            item?.scheme_performances[0]?.CategoryAvgReturns15yr
                                          ) : null}`}>{toFixedDataForReturn(item?.scheme_performances[0]?.Returns15yr)}</td>}
                                          {showRtnMax && <td className={`${style.returnValue} `}>{toFixedDataForReturn(item?.scheme_performances[0]?.ReturnSinceIncep)}</td>}
                                          {showTurnRatio && <td>{toFixedData(item?.scheme_riskratios[0]?.AnnualReportTurnoverRatio)}
                                          </td>}
                                          {showStocks && <td className="text-end">{(item?.scheme_holdings.length)}</td>}
                                          {showMarketCap && <td className="text-end">{toFixedData(item?.avgMarketCap)}</td>}

                                          {showLargeCap && <td className="text-end">{toFixedDataForReturn(item?.scheme_marketcapallocs[0]?.marketcap_large)}</td>}
                                          {showMidCap && <td className="text-end">{toFixedDataForReturn(item?.scheme_marketcapallocs[0]?.marketcap_mid)}</td>}
                                          {showSmallCap && <td className="text-end">{toFixedDataForReturn(item?.scheme_marketcapallocs[0]?.marketcap_small)}</td>}

                                          {showAlpha1yr && <td className="text-end">{toFixedDataForReturn(item?.scheme_riskratios[0]?.Alpha1Yr)}</td>}
                                          {showAlpha3yr && <td className="text-end">{toFixedDataForReturn(item?.scheme_riskratios[0]?.Alpha3Yr)}</td>}
                                          {showAlpha5yr && <td className="text-end">{toFixedDataForReturn(item?.scheme_riskratios[0]?.Alpha5Yr)}</td>}

                                          {showYTM && <td className="text-end">{toFixedData(item?.scheme_riskratios[0]?.YTM)}</td>}

                                          {showAvgMaturity && <td className="text-end">{toFixedData(item?.scheme_riskratios[0]?.AverageMaturity)}</td>}
                                          {showModifiedDuration && <td className="text-end">{toFixedData(item?.scheme_riskratios[0]?.ModifiedDuration)}</td>}
                                          {showAvgCreditQuality && <td className="text-end">{item?.scheme_riskratios[0]?.AverageCreditQuality || '-'}</td>}

                                          {showSharpe1yr && <td className="text-end">{toFixedDataForReturn(item?.scheme_riskratios[0]?.SharpeRatio1Yr)}</td>}
                                          {showSharpe3yr && <td className="text-end">{toFixedDataForReturn(item?.scheme_riskratios[0]?.SharpeRatio3Yr)}</td>}
                                          {showSharpe5yr && <td className="text-end">{toFixedDataForReturn(item?.scheme_riskratios[0]?.SharpeRatio5Yr)}</td>}

                                          {showSortino1yr && <td className="text-end">{toFixedDataForReturn(item?.scheme_riskratios[0]?.SortinoRatio1Yr)}</td>}
                                          {showSortino3yr && <td className="text-end">{toFixedDataForReturn(item?.scheme_riskratios[0]?.SortinoRatio3Yr)}</td>}
                                          {showSortino5yr && <td className="text-end">{toFixedDataForReturn(item?.scheme_riskratios[0]?.SortinoRatio5Yr)}</td>}

                                          {showBeta1yr && <td className="text-end">{toFixedData(item?.scheme_riskratios[0]?.Beta1Yr)}</td>}
                                          {showBeta3yr && <td className="text-end">{toFixedData(item?.scheme_riskratios[0]?.Beta3Yr)}</td>}
                                          {showBeta5yr && <td className="text-end">{toFixedData(item?.scheme_riskratios[0]?.Beta5Yr)}</td>}

                                          {showStd1yr && <td className="text-end">{toFixedDataForReturn(item?.scheme_riskratios[0]?.StandardDeviation1Yr)}</td>}
                                          {showStd3yr && <td className="text-end">{toFixedDataForReturn(item?.scheme_riskratios[0]?.StandardDeviation3Yr)}</td>}
                                          {showStd5yr && <td className="text-end">{toFixedDataForReturn(item?.scheme_riskratios[0]?.StandardDeviation5Yr)}</td>}

                                          {showPointToPointReturn && <td className="text-end">{toFixedDataForReturn(item?.PointToPointReturn)}</td>}
                                        </tr>
                                      </>
                                    );
                                  })
                                  : <>
                                    <tr>
                                      <td colSpan={13} className="text-center border-0" style={{ borderBottom: 'none' }}>
                                        <Box
                                          className={`text-center  ${style.noData}`}
                                          style={{ paddingTop: '60px', border: 'none' }}>
                                          No Data Found
                                        </Box>
                                      </td>
                                    </tr>
                                  </>
                                }
                              </>
                            )}
                          </tbody>

                          {/* : (<>
                              <tbody className={`${style["border-noneForNoData"]}`}>
                                <tr>
                                  <td colSpan={13} className="text-center border-0" style={{ borderBottom: 'none' }}>
                                    <Box
                                      className={`text-center  ${style.noData}`}
                                      style={{ paddingTop: '60px', border: 'none' }}>
                                      No Data Found
                                    </Box>
                                  </td>
                                </tr>
                              </tbody>
                            </>) */}
                          {/* } */}
                        </table>
                      </Box >
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>
            <Box className="py-2">
              <Group position="right">
                {/* <div className={`${style.customPagination}`}> */}
                <Pagination
                  page={page}
                  totalCount={totalCount}
                  limit={limit}
                  onPageChange={(e) => {
                    handlePageChange(e);
                  }}
                />
                {/* </div> */}
              </Group>
            </Box>
            {/* New Table End*/}
          </Box>
        </Box>
      </Layout>
    </>
  );
};

export default ExploreModule;
