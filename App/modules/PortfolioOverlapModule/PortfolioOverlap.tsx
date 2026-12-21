import Box from "@ui/Box/Box";
import { Button } from "@ui/Button/Button";
import Loader from "@ui/SimpleGrid/components/Loader";
import { getCategoryList, getPortfolioOverlap, getSchemelist } from "@App/api/scheme";
import { showToast } from "@App/services/displayErrorService";
import Layout from "@App/shared/components/Layout";
import PageSubHeaderModule from "@App/shared/components/PageSubHeader/PageSubHeader";
import { WEB_URL } from "@App/utils/constants";
import Image from "next/image";
import { ConfigProvider, Select, Table, TableColumnsType } from "antd";
import { useRouter } from "next/router";
import React, { useEffect, useRef, useState } from "react";
import { BiFilterAlt } from "react-icons/bi";
import { HiOutlineCheckCircle } from "react-icons/hi";
import { MdList } from "react-icons/md";
import { useReactToPrint } from "react-to-print";
import StepChart from "./Component/StepChart";
import style from "./PortfolioOverlap.module.scss";
import SchemeFilter from "../FundsInFocusModule/schemeFilter";
import { IoCaretDownOutline } from "react-icons/io5";
import PortFolioFilter from "../FundsInFocusModule/portFolioFilter";
import { Rate } from "antd";
import { StarFilled, StarOutlined } from "@ant-design/icons";
import star from "/public/star/star0.png";
import star1 from "/public/star/star1.png";
import star2 from "/public/star/star2.png";
import star3 from "/public/star/star3.png";
import star4 from "/public/star/star4.png";
import star5 from "/public/star/star5.png";
import Badge from "@ui/Badge/Badge";
import { getLS } from "@App/utils/helpers";
import { BYPASS_VALIDATION } from "@App/devBypass";
import { USER_DATA } from "@App/utils/constants";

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

const PortfolioOverlapModule = () => {
  const router: any = useRouter()
  const arrowDownIcon = <IoCaretDownOutline color={"#FFF"}></IoCaretDownOutline>
  const contentRef = useRef<any>(null);
  const reactToPrintFn = useReactToPrint({ contentRef });
  const [allSchemeSelect, setAllSchemeSelect] = useState<any>([]);
  const customStyles = `
  /* Default styling for Ant Design Rate stars */
  .ant-rate-star {
    font-size: 15px;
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


  let [filterHideShow, setfilterHideShow] = useState(false);
  let [categoryData, setCategoryData] = useState<any>([]);
  let [subCategoryData, setSubCategoryData] = useState<any>([]);
  let [selectCategory, setSelectCategory] = useState(null);
  let [selectSubCategory, setSelectSubCategory] = useState<any>([]);
  let [schemeData, setSchemeData] = useState([]);
  const [loader, setLoader] = useState(false);
  let [payload, setPayload] = useState<any>({ "sort": { "name": "ASC" } });
  let [schemeA, setSchemeA] = useState<any>()
  let [schemeScheme_typeA, setSchemeScheme_typeA] = useState<any>()
  let [schemeScheme_typeB, setSchemeScheme_typeB] = useState<any>()

  let [schemeB, setSchemeB] = useState<any>()
  let [selectFilter, seteSlectFilter] = useState<any>({});

  let [schemeAlabel, setSchemeAlabel] = useState<any>()
  let [schemeBlabel, setSchemeBlabel] = useState<any>()
  let [schemeAUncommonWeightage, setschemeAUncommonWeightage] = useState<any>()
  let [schemeBUncommonWeightage, setschemeBUncommonWeightage] = useState<any>()
  let [schemeAoverall, setschemeAoverall] = useState<any>()
  let [schemeBoverall, setschemeBoverall] = useState<any>()


  let [portfolioOverlap, setPortfolioOverlap] = useState<any>()

  const toggelFilter = () => {
    filterHideShow = !filterHideShow;
    setfilterHideShow(filterHideShow);
  };

  const getOverlapStatus = (overlapPercentage: number) => {
    let totalWeightage = Number(overlapPercentage)

    if (totalWeightage >= 0 && totalWeightage <= 20) {
      return <Badge size='md' className={`${style.badgeStyle}`}>{overlapPercentage}% - Low</Badge>
    }
    else if (totalWeightage > 20 && totalWeightage <= 50) {
      return <Badge size='md' className={`${style.badgeStyle}`}>{overlapPercentage}% - Moderate</Badge>
    }
    else if (totalWeightage > 50) {
      return <Badge size='md' className={`${style.badgeStyle}`}>{overlapPercentage}% - High</Badge>
    }
  }

  const getFormattedDateBadge = (formattedDate: string) => {

    if (formattedDate == 'Invalid Date') {
      return '-';
    }

    return <Badge size='md' className={`${style.dateBadgeStyle}`}>As of {formattedDate}</Badge>
  }

  const formatDate = (schemeADate: string, schemeBDate: string) => {
    if (schemeADate == null) {
      return 'Invalid Date';
    }

    const date = new Date(schemeADate);

    if (schemeBDate == null) {
      return 'Invalid Date';
    }

    const dateSchemeB = new Date(schemeBDate);

    if (date.getDate() != dateSchemeB.getDate() || date.getMonth() != dateSchemeB.getMonth()
      || date.getFullYear() != dateSchemeB.getFullYear()) {
      return 'Invalid Date, Please check schemes as on date for both schemes are not same';
    }

    const day = date.getUTCDate();
    const month = date.toLocaleString('en-US', { month: 'long', timeZone: 'UTC' });
    const year = date.getUTCFullYear();

    const getOrdinal = (n: number) => {
      if (n > 3 && n < 21) return 'th';
      switch (n % 10) {
        case 1: return 'st';
        case 2: return 'nd';
        case 3: return 'rd';
        default: return 'th';
      }
    };

    return `${day}${getOrdinal(day)} ${month}, ${year}`;
  };

  useEffect(() => {
    if (router.query?.schemeISIN) {
      let data = JSON.parse(router?.query?.schemeISIN)
      setSchemeAlabel(data[0].ms_fullname)
      setSchemeBlabel(data[1].ms_fullname)
      setSchemeA(data[0].schemeISIN)
      setSchemeB(data[1].schemeISIN)
      setSchemeScheme_typeA(data[0].scheme_type)
      setSchemeScheme_typeB(data[1].scheme_type)
      getPortfolioOverlapData({ schemeISIN: data[0].schemeISIN, scheme_type: data[0].scheme_type }, { schemeISIN: data[1].schemeISIN, scheme_type: data[1].scheme_type })
    }
  }, [router]);

  useEffect(() => {
    getSchemeData();
    seteSlectFilter(payload);
  }, [payload]);
  const getSchemeData = async () => {
    try {
      setLoader(true);
      const user = getLS(USER_DATA);
      // payload.scheme_type = user?.user.userType ||'D'
      payload.scheme_type = user?.user.userType || 'R'//For Direct, Set to 'D' Later...
      const data = await getSchemelist(payload);
      if (data.data) {

        setSchemeData(data?.data?.data?.rows);
        // LOCAL ONLY: preselect so the page works on the first click
        if (BYPASS_VALIDATION && !router.query?.schemeISIN && data?.data?.data?.rows?.length > 1) {
          onChangeSchemeA(JSON.stringify(data.data.data.rows[0]));
          onChangeSchemeB(JSON.stringify(data.data.data.rows[1]));
        }
        setLoader(false);
      }
    } catch (error) {
      setLoader(false);
    }
  };

  const resetSelection = () => {
    setSchemeA(null)
    setSchemeScheme_typeA(null)
    setSchemeScheme_typeB(null)
    setSchemeB(null)
    setSchemeAlabel(null)
    setSchemeBlabel(null)

    setPortfolioOverlap([])
  }


  const getPortfolioOverlapData = async (schemeAData: any, schemeBData: any) => {
    try {

      setLoader(true);
      const data = await getPortfolioOverlap({ "ISIN": schemeAData, "ISIN2": schemeBData });
      if (data?.data) {
        let portfolioOverlapData = data?.data?.data;

        let uncommonWeightageA = portfolioOverlapData?.schemeA_total_weightage_uncommon

        let uncommonTotalWeightage = (100 - Number(portfolioOverlapData?.weightage_common_scheme_total)) || 0

        let uncommonWeightageAPercentage = Math.round(((uncommonWeightageA / Number(portfolioOverlapData?.weightage_uncommon_total)) * 100) || 0).toFixed(0)

        let uncommonWeightageRatioA = ((uncommonTotalWeightage) * (Number(uncommonWeightageAPercentage) / 100)).toFixed(2)

        let uncommonWeightageRatioB = (uncommonTotalWeightage - Number(uncommonWeightageRatioA)).toFixed(2)

        setschemeAUncommonWeightage(uncommonWeightageRatioA)
        setschemeBUncommonWeightage(uncommonWeightageRatioB)

        setschemeAoverall(portfolioOverlapData?.overall_rankSchemeA)
        setschemeBoverall(portfolioOverlapData?.overall_rankSchemeB)

        console.log(data, "overlap data 1");
        console.log(data?.data?.data, "overlap data main");
        setPortfolioOverlap(portfolioOverlapData);
        setLoader(false);
      }
    } catch (error) {
      setLoader(false);
    }
  }

  const goSubmit = async () => {
    if (schemeA && schemeB) {
      if (schemeA == schemeB) {
        showToast("error", "Please Select different schemes for comparison ");
        setPortfolioOverlap([])
        return
      }
      getPortfolioOverlapData({ schemeISIN: schemeA, scheme_type: schemeScheme_typeA }, { schemeISIN: schemeB, scheme_type: schemeScheme_typeB })

    } else {
      if (!schemeA) {
        showToast("error", "Please Select Scheme A");
      } else {
        showToast("error", "Please Select Scheme B");
      }
    }
  }



  const onChangeSchemeA = (value: any) => {
    let data = JSON.parse(value)
    console.log("data", data);

    setSchemeA(data.schemeISIN)
    setSchemeScheme_typeA(data.scheme_type)
    setSchemeAlabel(data.ms_fullname)

    // setSchemeA('INF209K01KI9')

  };
  const onChangeSchemeB = (value: any) => {
    let data = JSON.parse(value)

    setSchemeB(data.schemeISIN)
    setSchemeScheme_typeB(data.scheme_type)
    setSchemeBlabel(data.ms_fullname)

    // setSchemeB('INF846K01164')
  }

  interface DataType {
    key: React.Key;
    stockname: string;
    weightage: number;
    children?: DataType[];
  }

  const columns: TableColumnsType<DataType> = [
    {
      title: 'Stocks',
      dataIndex: 'stockname',
      key: 'stockname',
    },
    {
      title: 'Weightage',
      dataIndex: 'weightage',
      key: 'weightage',
      width: '100px',
      align: 'right',
    },
    Table.EXPAND_COLUMN,
  ];

  const columns1 = [
    {
      title: 'Stocks',
      dataIndex: 'name',
      key: 'name',
      sorter: (a: any, b: any) => NameSorter(a, b),
    },
    {
      title: 'Weightage',
      dataIndex: 'data',
      key: 'data',
      render: ((value: any, record: any) => Weightage_score(value, record)),
      sorter: (value: any, record: any) => ScoreSorter(value, record),
    },
  ];

  const Weightage_score = (value: any, record: any) => {
    if (value) {
      let a = ''
      if (schemeAlabel == value.Scheme) {
        a = 'outerBox'
      } else {
        a = 'outerBox1'
      }

      let Weightage = calculatePercentage(value.Weightage, 0, 12)
      let Weightage2 = calculatePercentage(Number(value.Weightage2), 0, 12)

      return <Box>
        <Box className={`d-flex align-items-center`}>
          <Box className={`text-end pe-2 ${style.score}`}>{value.Weightage + '%'}</Box>
          <Box className="w-100">
            <Box className={style.outerBox}>
              <Box className={schemeAlabel == value.Scheme ? style.innerBox : style.innerBox1} style={{ width: Weightage }}>
              </Box>
            </Box>
          </Box>
        </Box>
        <Box className={`d-flex align-items-center`}>
          <Box className={`text-end pe-2 ${style.score}`}>{value.Weightage2 + '%'}</Box>
          <Box className="w-100">
            <Box className={style.outerBox}>
              <Box className={schemeAlabel == value.Scheme ? style.innerBox1 : style.innerBox} style={{ width: Weightage2 }}>
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>;
    }
    return '-'
  }

  const calculatePercentage = (value: number, min: number, max: number): string => {
    if (value < min) value = min; // Clamp value to the minimum
    if (value > max) value = max; // Clamp value to the maximum

    const percentage = ((value - min) / (max - min)) * 100;
    return percentage.toFixed(2) + '%'; // Format to two decimal places
  };
  const NameSorter = (value: any, record: any) => {
    return value.name.localeCompare(record.name)
  }

  const ScoreSorter = (a: any, b: any) => {


    const weightageA = parseFloat(a.data.Weightage);
    const weightageB = parseFloat(b.data.Weightage);
    const weightage2A = parseFloat(a.data.Weightage2);
    const weightage2B = parseFloat(b.data.Weightage2);

    // Primary sort by Weightage (descending)
    if (weightageB !== weightageA) {
      return weightageB - weightageA;
    }
    // Secondary sort by Weightage2 (descending)
    return weightage2B - weightage2A;

    // let value1

    // if (value.data.Weightage < value.data.Weightage2){

    //   value1 = value.data.Weightage;
    // }  
    // if (value.data.Weightage > value.data.Weightage2){

    //   value1 = value.data.Weightage2;
    // }  // Clamp value to the maximum

    // let value2

    // if (record.data.Weightage < record.data.Weightage2){

    //   value2 = record.data.Weightage;
    // }  
    // if (record.data.Weightage > record.data.Weightage2){

    //   value2 = record.data.Weightage2;
    // }  // Clamp value to the maximum
    // return value1 - value2



  }


  return (
    <>

      <Layout>
        <PageSubHeaderModule title="Portfolio Overlap" backBut={"true"}
          info="Analyze the degree to which your different funds hold the same stocks, helping to optimize diversification."
        // video={"https://www.youtube.com/embed/9HaU8NjH7bI?si=0pSjt3jOhZ3dq60Z"}
        >
        </PageSubHeaderModule>

        <Box className="container-fluid">
          <Box className="row mt-0">
            <Box className={`col-12 mb-2`}>
              <Box className={`${style.toolCard}`}>
                <Box className="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 ">
                  <Box
                    className={`py-2 d-flex gap-2 align-items-center justify-content-end justify-content-sm-start flex-wrap`}
                  >
                    <Box className={`${style.holdingWidth} text-left d-flex align-items-center ps-2`}>

                      <Box>
                        <label className={`${style.label} `}>Scheme A</label>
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
                              },
                            }
                          }}
                        >
                          <Select
                            showSearch
                            value={schemeAlabel}
                            placeholder="Select Scheme A"
                            optionFilterProp="label"
                            style={{ width: 280, height: 32 }}
                            options={schemeData.map((item: any) => ({
                              value: JSON.stringify(item),
                              label: item.name,
                            }))}
                            onChange={onChangeSchemeA}
                            suffixIcon={arrowDownIcon}
                          />
                        </ConfigProvider>
                      </Box>
                    </Box>
                    <Box className={`${style.holdingWidth} text-left d-flex align-items-center ps-2`}>
                      <Box>
                        <label className={`${style.label} `}>Scheme B</label>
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
                              },
                            }
                          }}
                        >
                          <Select
                            showSearch
                            value={schemeBlabel}
                            placeholder="Select Scheme B"
                            optionFilterProp="label"
                            style={{ width: 280, height: 32 }}
                            options={schemeData.map((item: any) => ({
                              value: JSON.stringify(item),
                              label: item.name,
                            }))}
                            onChange={(val) => onChangeSchemeB(val)}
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
                      <button className={`${style.actionButton}`}
                        onClick={() => {
                          goSubmit();
                        }}>
                        Go
                      </button>
                    </Box>
                  </Box>
                </Box>
              </Box>

              {filterHideShow ? (
                <Box>
                  <PortFolioFilter setfilterHideShow={setfilterHideShow} setPayload={setPayload} selectFilter={selectFilter} resetSelection={resetSelection} />
                </Box>
              ) : null}
              {loader ? (
                <Loader />
              ) : (
                <Box className={`row mt-sm-4 ${style.justifySide}`}>
                  <Box className={`col col-12 col-xl-8 mb-3`}>
                    <Box className={`${style.mainCard} p-md-4`}>
                      <Box className={`${style.portfolioChart} row`}>
                        <Box className="col text-center">
                          <Box className={`${style.schemeCommonName} text-center text-sm-start px-4 mt-3 mt-sm-0`}>Scheme A</Box>
                          {/* inXits Ranking and stars in same line */}
                          <Box className="d-flex flex-column flex-sm-row justify-content-start align-items-center px-4 my-2 gap-sm-2">
                            <Box className={`${style.inputLabelStar}`}>inXits&nbsp;Ranking</Box>
                            {schemeAoverall && schemeAoverall != 0 ? (
                              <>
                                <style>{customStyles}</style>
                                <Rate
                                  value={schemeAoverall || 0}
                                  disabled
                                  className={`custom-rate rate-${schemeAoverall}`}
                                  count={schemeAoverall || 0}
                                  character={(schemeAoverall == 1 || schemeAoverall == 2) ? <StarOutlined /> : <StarFilled />}
                                />
                              </>
                            ) : <><span style={{ color: 'white' }}>-</span></>}
                          </Box>
                          <Box className={`px-md-3`}>
                            <Box className={`row row-cols-1 row-cols-sm-6 py-2 align-items-start`}>
                              <style>{customStyles}</style>
                            </Box>
                          </Box>
                          <Box className={`${style.schemeCommonCard}`}></Box>
                          <Box className={`${style.schemeCard} ${style.schemeCardA}`}>
                            <Box className="row">
                              <Box className="col">
                                <StepChart value={portfolioOverlap?.sum_Weightage_SchemeA || 0} max={100} color={'$schemeA'} className={`${style.selectedSchemeA}`} />
                                <Box className={`${style.schemeType}`}>In Scheme A, not in scheme B</Box>
                              </Box>
                              <Box className={`col ${style.schemeCommonA}`}>
                                <StepChart value={portfolioOverlap?.sum_Weightage_SchemeA_common || 0} max={100} color={'$schemeA'} className={`${style.selectedSchemeA}`} />
                              </Box>
                            </Box>
                          </Box>
                        </Box>
                        <Box className="col text-center">
                          <Box className={`${style.schemeCommonName} text-center text-sm-end px-4 mt-3 mt-sm-0`}>Scheme B</Box>

                          {/* inXits Ranking and stars in same line */}
                          <Box className="d-flex flex-column flex-sm-row justify-content-end align-items-center px-4 my-2 gap-sm-2">
                            <Box className={`${style.inputLabelStar}`}>inXits&nbsp;Ranking</Box>
                            {schemeBoverall && schemeBoverall != 0 ? (
                              <>
                                <style>{customStyles}</style>
                                <Rate
                                  value={schemeBoverall || 0}
                                  disabled
                                  className={`custom-rate rate-${schemeBoverall}`}
                                  count={schemeBoverall || 0}
                                  character={(schemeBoverall == 1 || schemeBoverall == 2) ? <StarOutlined /> : <StarFilled />}
                                />
                              </>
                            ) : <><span style={{ color: 'white' }}>-</span></>}
                          </Box>
                          {/* <Box className="d-flex justify-content-end px-4 my-2 gap-2">
                            <Box className={`${style.inputLabelStar} d-flex align-items-center`}>inXits&nbsp;Ranking</Box>
                            <style>{customStyles}</style>
                            <Rate
                              value={schemeBoverall || 0}
                              disabled
                              className={`custom-rate rate-${schemeBoverall}`}
                              count={schemeBoverall || 0}
                              character={(schemeBoverall == 1 || schemeBoverall == 2) ? <StarOutlined /> : <StarFilled />}
                            />
                          </Box> */}

                          <Box className={`px-md-3`}>
                            <Box className={`row row-cols-1 row-cols-sm-6 py-2 align-items-end`}>
                              <style>{customStyles}</style>
                            </Box>
                          </Box>
                          <Box className={`${style.schemeCard} ${style.schemeCardB}`}>
                            <Box className="row">
                              <Box className={`col ${style.schemeCommonB}`}>
                                <StepChart value={portfolioOverlap?.sum_Weightage_SchemeB_common || 0} max={100} color={'$schemeB'} className={`${style.selectedSchemeB}`} />
                                <Box className={`${style.schemeType} ${style.schemeTypeCommon}`}>common stocks</Box>
                              </Box>
                              <Box className="col">
                                <StepChart value={portfolioOverlap?.sum_Weightage_SchemeB || 0} max={100} color={'$schemeB'} className={`${style.selectedSchemeB}`} />
                                <Box className={`${style.schemeType}`}>In Scheme B, not in scheme A</Box>
                              </Box>
                            </Box>
                          </Box>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                  <Box className={`col col-12 col-xl-4 text-center`}>
                    <Box className={`row row-cols-1 row-cols-lg-3 row-cols-xl-1`}>
                      {/* <Box className={`col mb-3`}>
                        <Box className={`${style.mycard}`}>
                          <Box style={{ width: "100%" }}>
                            <Box className={`${style.label}`}>percentage portfolio overlap</Box>
                            <Box className={`${style.overlapCommonBar}`}>
                              <Box className={`${style.overlapProgressBar}`}>
                                <Box className={`${style.overlapStrip} ${style.schemeOverlap}`} style={{ width: `${portfolioOverlap?.weightage_common_scheme_total}%` }}></Box>
                              </Box>
                              <Box className={`${style.overlapTitleBar}`}>
                                <Box className={`${style.overlapTitle} text-center`} style={{ width: `${portfolioOverlap?.weightage_common_scheme_total}%` }}>{portfolioOverlap?.weightage_common_scheme_total || '0'}%</Box>
                              </Box>
                            </Box>
                          </Box>
                        </Box>
                      </Box> */}
                      <Box className={`col mb-3`}>
                        <Box className={`${style.mycard}`}>
                          <Box className={`${style.icon}`}>
                            {/* <MdList /> */}
                            <Image
                              src={`${WEB_URL}/icons/commonstocks.png`}
                              width={500}
                              height={500}
                              alt="Picture of the author"
                              className={`${style.handshackIcon}`}
                            />
                          </Box>
                          <Box>
                            <Box className={`${style.label}`}>Common stocks</Box>
                            <Box className={`${style.value}`}>{portfolioOverlap?.totalcommon_Scheme || '-'}</Box>
                          </Box>
                        </Box>
                      </Box>
                      <Box className={`col mb-3`}>
                        <Box className={`${style.mycard}`}>
                          <Box className={`${style.schemeName} ${style.schemeA}`}>Scheme <span>A</span></Box>
                          <Box>
                            <Box className={`${style.label}`}>Uncommon stocks</Box>
                            <Box className={`${style.value}`}>{(portfolioOverlap?.totalSchemeA - portfolioOverlap?.totalcommon_Scheme) || '-'}</Box>
                            <Box className={`${style.label}`}>Total stocks</Box>
                            <Box className={`${style.value}`}>{portfolioOverlap?.totalSchemeA || '-'}</Box>
                          </Box>
                        </Box>
                      </Box>
                      <Box className={`col mb-2`}>
                        <Box className={`${style.mycard}`}>
                          <Box className={`${style.schemeName} ${style.schemeB}`}>Scheme <span>B</span></Box>
                          <Box>
                            <Box className={`${style.label}`}>Uncommon stocks</Box>
                            <Box className={`${style.value}`}>{(portfolioOverlap?.totalSchemeB - portfolioOverlap?.totalcommon_Scheme) || '-'}</Box>
                            <Box className={`${style.label}`}>Total stocks</Box>
                            <Box className={`${style.value}`}>{portfolioOverlap?.totalSchemeB || '-'}</Box>
                          </Box>
                        </Box>
                      </Box>
                      <Box className={`col mb-3`}>
                        <Box className={`${style.dateBadgeContainer}`}>
                          {getFormattedDateBadge(formatDate(portfolioOverlap?.schemeA_as_on_date, portfolioOverlap?.schemeB_as_on_date))}
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                  <Box className={`col col-12 text-center`}>
                    <div ref={contentRef} className={`${style.printPdf} pb-3`}>
                      <div className={`${style.mainCard} pb-3 mb-3`}>
                        <Box className={`${style.title}`}>
                          Portfolio Overlap&nbsp;&nbsp;{getOverlapStatus(portfolioOverlap?.weightage_common_scheme_total)}
                        </Box>
                        <Box className={`px-3`}>
                          <Box className={`${style.overlapBar} mt-2`}>
                            <Box className={`${style.overlapTitleBar}`}>
                              <Box className={`${style.overlapTitle} text-start`} style={{ width: "40%" }}>{schemeAlabel}</Box>
                              <Box className={`${style.overlapTitle} ${style.overlapTitleAmount} text-center`} style={{ width: "30%" }}></Box>
                              <Box className={`${style.overlapTitle} text-end`} style={{ width: "40%" }}>{schemeBlabel}</Box>
                            </Box>
                            <Box className={`${style.overlapProgressBar}`}>
                              <Box className={`${style.overlapStrip} ${style.schemeA}`} style={{ width: `${schemeAUncommonWeightage}%` }}></Box>
                              <Box className={`${style.overlapStrip} ${style.schemeOverlap} ${style.overlapTitleAmount}`} style={{ width: `${portfolioOverlap?.weightage_common_scheme_total}%`, color: '#FFF' }}></Box>
                              <Box className={`${style.overlapStrip} ${style.schemeB}`} style={{ width: `${schemeBUncommonWeightage}%` }}></Box>
                            </Box>
                          </Box>
                        </Box>
                      </div>
                      <div className={`${style.mainCard} pb-3`}>
                        <Box className={`px-sm-3 pt-2`}>
                          <ConfigProvider
                            theme={{
                              components: {
                                Input: {
                                  colorTextPlaceholder: "rgba(255,255,255,0.6)",
                                  colorIcon: "rgba(255,255,255,0.6)",
                                },
                                Table: {
                                  fontFamily: "IntertightRegular",
                                  headerBg: "rgba(50,50,50,0)",
                                  headerColor: "#ffffff",
                                  borderColor: "rgba(50,50,50,1)",
                                  colorText: "#ffffff",
                                  colorBgContainer: "rgba(20,20,20,0)",
                                  rowExpandedBg: "rgba(20,20,20,1)",
                                  rowHoverBg: "rgba(255,255,255,0.1)",
                                },
                                Pagination: {
                                  itemBg: 'rgba(50,50,50,0)',
                                  colorText: "#ffffff",
                                  itemActiveBg: "#09A9C8",
                                  // itemHoverBg: "rgba(50,50,50,0.5)",
                                  colorPrimaryHover: "rgba(255,255,255,0.5)",
                                  colorPrimary: "rgba(255,255,255,1)",
                                  colorTextDisabled: '#ffffff',
                                  colorBorder: "#09A9C8",
                                }
                              },
                            }}
                          >
                            <Table columns={columns1} dataSource={portfolioOverlap?.calculation_data}
                              pagination={{ defaultPageSize: 30 }}
                            />
                          </ConfigProvider>
                        </Box>
                      </div>
                    </div>
                    <Box className="d-flex justify-content-end mt-3">
                      <button onClick={() => reactToPrintFn()} className={`${style.actionButton}`}>
                        Download
                      </button>
                    </Box>
                  </Box>
                </Box>
              )}

            </Box>
          </Box>
        </Box>

      </Layout>

    </>
  );
};

export default PortfolioOverlapModule;
