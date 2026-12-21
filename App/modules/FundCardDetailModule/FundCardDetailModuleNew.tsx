import Box from "@ui/Box/Box";
import { getSchemeDetailData, getSchemelist } from "@App/api/scheme";
import { showToast } from "@App/services/displayErrorService";
import Layout from "@App/shared/components/Layout";
import PageSubHeaderModule from "@App/shared/components/PageSubHeader/PageSubHeader";
import { ConfigProvider, Select } from "antd";
import { useEffect, useState } from "react";
import SchemeDetailPopUp from "../SchemeDetail/SchemeDetailPopUpNew";
import style from "./FundCardDetail.module.scss";
import { Button } from "@ui/Button/Button";
import { BiFilterAlt } from "react-icons/bi";
import SchemeFilter from "../FundsInFocusModule/schemeFilter";
import Loader from "@ui/SimpleGrid/components/Loader";
import { IoCaretDownOutline, IoSearchOutline } from "react-icons/io5";
import { USER_DATA } from "@App/utils/constants";
import { getLS } from "@App/utils/helpers";
import { BYPASS_VALIDATION } from "@App/devBypass";
import { useRouter } from "next/router";

const FundCardDetailModule = () => {
  const router = useRouter()
  console.log(router.query, "router.query");

  const [loader, setLoader] = useState(false);
  const [fundDeatilShow, setFundDetailShow] = useState(false);
  let [fundData, setFundData] = useState([]);
  let [fundDetail, setFundDetail] = useState([]);
  let [fundId, setFundId] = useState<any>({ id: router.query?.id, isin: router.query?.isin });
  let [filterHideShow, setfilterHideShow] = useState(false);
  let [payload, setPayload] = useState<any>({ "sort": { "name": "ASC" } });
  let [selectFilter, seteSlectFilter] = useState<any>({});
  let [schemelabel, setSchemelabel] = useState<any>()

  const [isSearchEnabled, setIsSearchEnabled] = useState(false);
  const [arrowDownIcon, setArrowDownIcon] = useState<any>(<IoCaretDownOutline color={"#FFF"}></IoCaretDownOutline>);

  useEffect(() => {
    if (isSearchEnabled)
      setArrowDownIcon(<IoSearchOutline color={"#FFF"}></IoSearchOutline>);
    else
      setArrowDownIcon(<IoCaretDownOutline color={"#FFF"}></IoCaretDownOutline>);
  }, [isSearchEnabled])



  const goSubmit = async () => {
    try {
      setLoader(true);
      console.log(fundId, 'jaydeep');

      if (fundId?.id) {
        setFundDetailShow(false)
        const schemedata = await getSchemeDetailData(fundId);
        setLoader(false);
        if (schemedata?.data?.data) {
          setFundDetailShow(true)
          console.log("schemedata", schemedata?.data?.data);

          setFundDetail(schemedata?.data?.data);
        }
      } else {
        showToast("warn", "Please Select Fund");
        setLoader(false);
      }

    } catch (error) {
      setLoader(false);
    }
  }

  const toggelFilter = () => {

    filterHideShow = !filterHideShow;
    setfilterHideShow(filterHideShow);
  };



  const onChangeFund = async (value: any) => {
    if (value) {
      let data = JSON.parse(value)
      console.log(data, "data");
      setSchemelabel(data.ms_fullname)
      setFundId({ id: data.id, isin: data.schemeISIN })
    }

  };

  useEffect(() => {
    getFundData();
    seteSlectFilter(payload)
    if (router.query?.id) {
      setFundId({ id: router.query?.id, isin: router.query?.isin })
      setSchemelabel(router.query?.name)
      goSubmit()
    }
  }, [payload]);

  const getFundData = async () => {
    try {
      console.log("getFundData");

      setLoader(true);
      const user = getLS(USER_DATA);

      payload.scheme_type = user?.user.userType || 'R';//For Direct, Set to 'D' Later...
      const data = await getSchemelist(payload);
      if (data.data) {
        // setFundData(data?.data?.data);
        setFundData(data?.data?.data?.rows);
        // LOCAL ONLY: preselect so the page works on the first click
        if (BYPASS_VALIDATION && !router.query?.id && data?.data?.data?.rows?.[0]) onChangeFund(JSON.stringify(data.data.data.rows[0]));

        setLoader(false);
      }
    } catch (error) {
      setLoader(false);
    }
  };
  
  const resetSelection = () => {
    setfilterHideShow(false);
    setFundDetailShow(false);
    setFundId({});
    seteSlectFilter({});
    setSchemelabel({})
  }

  return (
    <>
      <Layout>
        <PageSubHeaderModule title="Fund Card" backBut={"true"}
          info="Quick overview of a mutual fund's key details, performance, and risk profile.">
        </PageSubHeaderModule>
        <Box className="container-fluid px-4-">
          {/* <Box className="row mt-0">
            <Box className={`col-12 mb-2`}> */}
          <Box className={`${style.mainCard}`}>
            <Box className="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 ">
              <Box
                className={`py-2 d-flex align-items-center justify-content-start flex-wrap`}
              >
                <Box className={`${style.holdingWidth} text-left d-md-flex align-items-center ps-2 ps-md-4`}>
                  <label className={`${style.label}`}>Fund</label>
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
                      value={schemelabel}
                      placeholder="Select Fund"
                      optionFilterProp="label"
                      style={{ width: 320, height: 32 }}
                      options={fundData.map((item: any) => ({
                        value: JSON.stringify(item),
                        label: item.ms_fullname,
                      }))}
                      onChange={(val) => onChangeFund(val)}
                      onClick={(eve) => { setIsSearchEnabled(true) }}
                      suffixIcon={arrowDownIcon}
                    />
                  </ConfigProvider>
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
          <Box>
            {filterHideShow ? (
              <Box>

                <SchemeFilter setfilterHideShow={setfilterHideShow} setPayload={setPayload} selectFilter={selectFilter} resetSelection={resetSelection} />

              </Box>
            ) : null}
          </Box>

          {(fundDeatilShow) ? (
            <Box>
              <SchemeDetailPopUp fundDetail={fundDetail}></SchemeDetailPopUp>
            </Box>
          ) : loader ? <Loader /> : <></>}
          {/* </Box>
          </Box> */}
        </Box>
      </Layout>
    </>
  );
};

export default FundCardDetailModule;
