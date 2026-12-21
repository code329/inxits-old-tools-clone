import Box from "@ui/Box/Box";
import { getSIPComparision, getSchemelist } from "@App/api/scheme";
import { showToast } from "@App/services/displayErrorService";
import Layout from "@App/shared/components/Layout";
import PageSubHeaderModule from "@App/shared/components/PageSubHeader/PageSubHeader";
import type { DatePickerProps } from 'antd';
import { ConfigProvider, DatePicker, Popconfirm, Select, Table, Tooltip } from "antd";
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import ReactECharts from "echarts-for-react";
import { JSXElementConstructor, ReactElement, ReactNode, ReactPortal, useEffect, useMemo, useRef, useState } from "react";
import style from "./SIPComparison.module.scss";
import { EChartsOption, color } from "echarts";
import DeleteIcon from "@App/icons/DeleteIcon";
import { Button } from "@ui/Button/Button";
import { BiFilterAlt } from "react-icons/bi";
import SchemeFilter from "../FundsInFocusModule/schemeFilter";
import Loader from "@ui/SimpleGrid/components/Loader";
import { IoCalendarClearOutline, IoCaretDownOutline, IoCloseCircle, IoSearchOutline } from "react-icons/io5";
import { ColumnsType } from "antd/es/table";
import { GRAPH_COLORS, USER_DATA } from "@App/utils/constants";
import { getLS } from "@App/utils/helpers";
import { BYPASS_VALIDATION } from "@App/devBypass";

dayjs.extend(customParseFormat);

const SIPComparisionModule = () => {
    let pastDate = dateFormat1(new Date())
    const dateFormat = 'YYYY-MM-DD';
    let toDate = dateFormat2(new Date())
    const [isSearchEnabled, setIsSearchEnabled] = useState(false);
    const [arrowDownIcon, setArrowDownIcon] = useState<any>(<IoCaretDownOutline color={"#FFF"}></IoCaretDownOutline>);
    const [isDisabled, setIsDisabled] = useState(false)
    let [schemeData, setSchemeData] = useState([]);
    const [loader, setLoader] = useState(false);
    const [schemeSelect, setSchemeSelect] = useState<any>({});
    const [summuryData, setSummuryData] = useState([])
    const [allSchemeSelect, setAllSchemeSelect] = useState<any>([]);
    let [form, setForm] = useState<any>({ SIPAmount: 1000, dateSelect: pastDate, toDate: toDate });
    const [Err, setErr] = useState<any>({});
    let [schemelabel, setSchemeLabel] = useState<any>(null);
    let [frequencyValue, setFrequencyValue] = useState<any>('Monthly');
    let [activeTab, setActiveTab] = useState<any>("");
    let [minMaxDate, setMinMaxDate] = useState<any>({ minDate: pastDate, maxDate: toDate })
    let [lowastDate, setLowastDate] = useState(null)
    let [filterHideShow, setfilterHideShow] = useState(false);
    // let [payload, setPayload] = useState({ "sort": { "name": "ASC" }, selectCategory: 1, selectSubCategory: [1] });
    let [payload, setPayload] = useState<any>({ "sort": { "name": "ASC" } });
    let [selectFilter, setSelectFilter] = useState<any>({});

    const frequencyArrowDownIcon = <IoCaretDownOutline color="#FFF"></IoCaretDownOutline>

    const clearDateIcon = <IoCloseCircle color="#FFF"></IoCloseCircle>;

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
    const [graphData, setGraphData] = useState<any>([])
    const [seriesDataArray, setSeriesDataArray] = useState<any>([])
    const [legendArray, setLegendArray] = useState<any>([])
    const [sipData, setSipData] = useState<any>([])
    const chartRef: any = useRef(null);
    const columns: ColumnsType<any> = [
        {
            title: 'Scheme',
            dataIndex: 'schemeName',
            key: 'schemeName',
            width: 300,
            align: 'left',
        },
        {
            title: 'No.of SIPs',
            dataIndex: 'noOfSip',
            key: 'noOfSip',
            width: 100,
            align: 'center',
            render: (text: string) => <div style={{ textAlign: 'right' }}>{text}</div>,
        },
        {
            title: 'Investment Amt.',
            dataIndex: 'investedamount',
            key: 'investedamount',
            width: 150,
            align: 'center',
            render: (text: string) => <div style={{ textAlign: 'right' }}>{text}</div>,
        },
        {
            title: 'Current Value',
            dataIndex: 'sipMTM',
            key: 'sipMTM',
            width: 150,
            align: 'center',
            render: (text: string) => <div style={{ textAlign: 'right' }}>{text}</div>,
        },
        {
            title: 'XIRR(%)',
            dataIndex: 'Xirr',
            key: 'Xirr',
            width: 100,
            align: 'center',
            render: (text: string) => <div style={{ textAlign: 'right' }}>{text}</div>,
        },
        {
            title: '',
            dataIndex: 'operation',
            render: (_: any, record: any) =>
                summuryData.length >= 1 ? (
                    <Popconfirm title="Sure to delete?" onConfirm={() => handleDelete(record.id)}>
                        <Tooltip title="Click here to remove Scheme" placement="bottom" color="#000000" style={{ fontSize: "0.645rem" }}>
                            <Box className={`${style.actionTableButton} mx-auto`}>
                                <DeleteIcon color={'white'} backgroundColor={'transparent'} size={24}></DeleteIcon>
                            </Box>
                        </Tooltip>
                    </Popconfirm>
                ) : null,
            width: 80,
        },

    ];
    const handleDelete = (key: React.Key) => {
        const newData = summuryData.filter((item: any) => item.id !== key);
        const newSelectedscheme = allSchemeSelect.filter((item: any) => item.id !== key)
        const neGraphData = graphData.filter((item: any) => item.id !== key)

        setAllSchemeSelect(newSelectedscheme)
        setGraphData(neGraphData)

        setSummuryData(newData);
    };

    const Reset = () => {
        setIsDisabled(false)
        setActiveTab('')
        setSummuryData([])
        setGraphData([])
        setAllSchemeSelect([])
        setFrequencyValue('Monthly')
        pastDate = dateFormat1(new Date())
        toDate = dateFormat2(new Date())
        setMinMaxDate({ minDate: pastDate, maxDate: toDate })
        setForm({
            ...form, dateSelect: pastDate, SIPAmount: 1000, toDate: toDate
        })
    }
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
        const year = currentDate.getFullYear() - 2;
        return year + "-" + month + "-" + day;
    }
    const goSubmit = () => {
        setErr({})
        setActiveTab('')
        let errorMsg: any = {}
        if (!form.SIPAmount) {
            errorMsg.SIPAmount = 'Enter SIP Amount'

        }
        if (!form.dateSelect) {
            errorMsg.dateSelect = 'Select date'
        }
        setErr({
            ...errorMsg
        })

        if (Object.keys(errorMsg).length > 0) {
            return
        }

        getData(allSchemeSelect)

    }

    const toggelFilter = () => {
        filterHideShow = !filterHideShow;
        setfilterHideShow(filterHideShow);
    };

    const onChange = (e: any) => {
        setForm({
            ...form, [e.target.name]: e.target.value
        })

    }

    const onChangeDate: DatePickerProps['onChange'] = (date, dateString) => {
        if (!date) {
            return
        }
        setForm({
            ...form, dateSelect: dateFormat2(date.toDate())
        })
    };
    const onChangetoDate: DatePickerProps['onChange'] = (date, dateString) => {
        if (!date) {
            return
        }
        setForm({
            ...form, toDate: dateFormat2(date.toDate())
        })
    };
    // const onChangeDate: DatePickerProps['onChange'] = (date, dateString) => {
    //     if (!dateString) {
    //         return
    //     }
    //     setForm({
    //         ...form, dateSelect: dateString
    //     })
    // };
    // const onChangetoDate: DatePickerProps['onChange'] = (date, dateString) => {
    //     if (!dateString) {
    //         return
    //     }
    //     setForm({
    //         ...form, toDate: dateString
    //     })
    // };



    useEffect(() => {
        getSchemeData();
        setSelectFilter(payload);
    }, [payload]);

    useEffect(() => {
        if (isSearchEnabled)
            setArrowDownIcon(<IoSearchOutline color={"#FFF"}></IoSearchOutline>);
        else
            setArrowDownIcon(<IoCaretDownOutline color={"#FFF"}></IoCaretDownOutline>);
    }, [isSearchEnabled])

    const getSchemeData = async () => {
        try {
            setLoader(true);
            const user = getLS(USER_DATA);
            payload.scheme_type = user?.user.userType || 'R';//For Direct, Set to 'D' Later...
            const data = await getSchemelist(payload);
            if (data.data) {

                setSchemeData(data?.data?.data?.rows);
                // LOCAL ONLY: preselect so the page works on the first click
                if (BYPASS_VALIDATION && data?.data?.data?.rows?.[0]) onChangeScheme(JSON.stringify(data.data.data.rows[0]));
                setLoader(false);
            }
        } catch (error) {
            setLoader(false);
        }
    };


    const onChangeScheme = (value: any) => {
        setIsSearchEnabled(false);
        let data = JSON.parse(value)
        let val = {
            schemeISIN: data.schemeISIN,
            schemeName: data.name,
            id: data.id,
        }
        setSchemeLabel(data.name)
        setSchemeSelect(val)
    };

    const onChangeFreqncy = (value: any) => {
        setFrequencyValue(value)
    };

    const onChangeAdd = async () => {
        setIsSearchEnabled(false);
        if (allSchemeSelect.length == 5) {
            showToast("error", "You can add five funds at a time");
            return
        }
        if (Object.keys(schemeSelect).length == 0) {
            showToast("error", "Please add Scheme first");
            return
        }
        if (allSchemeSelect.find((allSchemeSelect: { id: any; }) => allSchemeSelect.id === schemeSelect.id)) {
            showToast("error", "Scheme Already Added");
            return
        }
        setAllSchemeSelect([...allSchemeSelect, schemeSelect])
        getData([...allSchemeSelect, schemeSelect])
    };

    const getData = async (SchemeArr: any, dateObj: any = null) => {
        try {
            setLoader(true);
            if (SchemeArr.length == 0) {
                showToast("error", "Please add Scheme first");
                return
            }
            if (dateObj) {
                form = { ...form, ...dateObj }
                setMinMaxDate({ minDate: dateObj?.dateSelect, maxDate: dateObj?.toDate })
            } else {
                setMinMaxDate({ minDate: form?.dateSelect, maxDate: form?.toDate })
            }

            form.frequency = frequencyValue
            let obj = {
                'SchemeArr': SchemeArr,
                'filter': form,
            }
            setIsDisabled(true)
            setGraphData([])

            const data = await getSIPComparision(obj);

            if (data.data) {
                setSchemeSelect({})
                setIsDisabled(false)
                if (data.data.data.lowestDate) {
                    setMinMaxDate({ minDate: data.data.data.lowestDate, maxDate: form?.toDate })
                }
                setLowastDate(data.data.data.lowestDate)
                setSummuryData(data.data.data.summary)
                setGraphData(data.data.data.performance)
                setSipData(data?.data?.data);
                setLoader(false);
                setSchemeLabel(null)

            }
        } catch (error) {
            setIsDisabled(false)

            setLoader(false);
        }
    }


    const setSeriasData = useMemo(() => {
        setSeriesDataArray([])
        // let colors = ["#8010E8", "#E753AF", '#A446BB', '#EA7879', '#4ABFD9']
        // let colors = ["#0a5195", "#067593", "#09a9c8", "#37beb0", "#0c6170", "#08aad2", "#8c8c94"]
        let colors = GRAPH_COLORS

        const seriesDataArray = []
        setSeriesDataArray([])
        const legendArray = []
        let investedAmountAarray = []
        for (const [index, item] of graphData.entries()) {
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
                    // color: "#fe6bb9"
                    color: "#37beb0"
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
        setSeriesDataArray(seriesDataArray)
        setLegendArray(legendArray)
    }, [graphData])

    const PerformanceChart: EChartsOption =
    {
        tooltip: {
            trigger: "axis",
            formatter: function (params: any) {
                let date = new Date(params?.[0]?.axisValueLabel);
                var formattedDate = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
                var output = '<div style="margin-bottom: 5px;">Date: ' + formattedDate + '</div>';
                output += '<table width="100%">';
                for (let i = 0; i < seriesDataArray.length; i++) {
                    const value: any = (params[i]?.data) ? parseFloat(params[i].data[1]).toFixed(2) : 'NaN';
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
            borderRadius: 20,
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
                max: () => {
                    let maxDate = new Date(minMaxDate?.maxDate);
                    if (maxDate)
                        maxDate.setDate(maxDate.getDate() + 1);
                    return maxDate;
                },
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
        //     media: [
        //     {
        //         query: {
        //           maxWidth: 576
        //         },
        //         option: {
        //           legend: {
        //             top: '0%',
        //             type: 'scroll',
        //             pageIconColor: "#08aad2",
        //             pageIconInactiveColor: "rgba(255, 255, 255, 1)",
        //             pageIconSize: 10,
        //             pageButtonItemGap: 5,
        //             pageButtonGap: 10,
        //             pageButtonPosition: 'end',
        //             pageTextStyle: {
        //               color: "rgba(255, 255, 255, 1)"
        //             }
        //           },
        //           grid: {
        //             top: "25%",
        //               bottom: "25%",
        //             //   containLabel: true,
        //           },
        //           yAxis: {
        //             axisLabel: {
        //               width: "100",
        //             },
        //           },
        //           xAxis: {
        //             axisLabel: { rotate: 45 }
        //           },
        //           dataZoom: {
        //             bottom: "0%"
        //           },
        //         }
        //       },
        //     {
        //       option: {
        //         legend: {
        //           top: '0%'
        //         }
        //       }
        //     }
        //   ]
    }

    function formatDate(date: any) {
        var currentDate = new Date(date)
        var day = currentDate.getDate()
        var month = currentDate.getMonth() + 1
        var year = currentDate.getFullYear();
        return year + "-" + month + "-" + day;
    }

    function addYears(date: any, years: any) {
        date.setFullYear(date.getFullYear() - years);
        return date;
    }
    const onChangePeriod = (value: any) => {
        setActiveTab(value)
        let obj = {
            dateSelect: form.dateSelect,
            toDate: form.toDate,
            tab: value
        }

        let toDate = new Date()
        obj.toDate = dateFormat2(toDate)

        if (value == 'oneYear') {
            let getMonthDate = addYears(toDate, 1);
            let fromateDate = dateFormat2(getMonthDate)
            obj.dateSelect = fromateDate
        }
        if (value == 'threeYear') {
            let getMonthDate = addYears(toDate, 3);
            let fromateDate = dateFormat2(getMonthDate)
            obj.dateSelect = fromateDate
        }
        if (value == 'fiveYear') {
            let getMonthDate = addYears(toDate, 5);
            let fromateDate = dateFormat2(getMonthDate)
            obj.dateSelect = fromateDate
        }
        if (value == 'tenYear') {
            let getMonthDate = addYears(toDate, 10);
            let fromateDate = dateFormat2(getMonthDate)
            obj.dateSelect = fromateDate
        }
        setForm({
            ...form, toDate: obj.toDate, dateSelect: obj.dateSelect
        })

        getData(allSchemeSelect, obj)

    }

    const showYears = () => {


        const milestones = [{ name: '1Y', activeTab: 'oneYear' }, { name: '3Y', activeTab: 'threeYear' }, { name: '5Y', activeTab: 'fiveYear' }, { name: '10Y', activeTab: 'tenYear' }];



        return milestones;
    }

    useEffect(() => {
        let instance: any = chartRef.current.getEchartsInstance();
        instance.setOption({
            series: seriesDataArray,
        }, {
            replaceMerge: ['series']
        })
    }, [seriesDataArray])

    const resetSelection = () => {
        setSchemeLabel(null)
        setSummuryData([])
        setGraphData([])
        setAllSchemeSelect([])
    }



    return (
        <>
            <Layout>
                <PageSubHeaderModule title="SIP Comparison" backBut={"true"}
                    info="Compare Systematic Investment Plans side-by-side to find the best fit for your goals."
                // video={"https://www.youtube.com/embed/9HaU8NjH7bI?si=0pSjt3jOhZ3dq60Z"}
                >
                </PageSubHeaderModule>
                <Box className="container-fluid">
                    <Box className="row mt-0">
                        <Box className={`col-12 mb-2`}>
                            <Box className={`${style.toolCard}`}>
                                <label className={`${style.label} d-block d-md-none`}>Scheme</label>
                                <Box className="d-flex flex-column flex-sm-row align-items-end justify-content-between gap-2 ">
                                    <Box
                                        className={`pt-2 d-flex align-items-end justify-content-start flex-wrap gap-2`}
                                    >
                                        <Box className={`${style.holdingWidth} text-left d-md-flex align-items-center`}>
                                            <label className={`${style.label} d-none d-md-block`}>Scheme</label>
                                            <ConfigProvider
                                                theme={{
                                                    token: {
                                                        /* here is your global tokens */
                                                        colorBgContainer: "hsla(190, 91%, 41%, 0.3) !important",
                                                        colorText: "white",
                                                        colorBorder: "rgba(255, 255, 255, 0)",
                                                        colorIcon: "white",
                                                        colorBgElevated: "#0f4053",
                                                        colorTextPlaceholder: "#ffffff94"
                                                    },
                                                    components: {
                                                        Select: {
                                                            /* here is your component tokens */
                                                            optionActiveBg: "#09A9C8",
                                                            optionSelectedBg: "#09A9C8"
                                                        }
                                                    },
                                                }}
                                            >
                                                <Select
                                                    showSearch
                                                    value={schemelabel}
                                                    placeholder="Select Scheme"
                                                    optionFilterProp="label"
                                                    style={{ width: 230, height: 32 }}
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
                                        <Box className="">
                                            <Button
                                                className={`${style.filterButton}`}
                                                onClick={() => {
                                                    toggelFilter();
                                                }}>

                                                <BiFilterAlt size={30} />
                                            </Button>
                                        </Box>
                                        <Box className="text-center">
                                            <button className={`${style.actionButton}`} onClick={onChangeAdd}>
                                                Add
                                            </button>
                                        </Box>
                                    </Box>

                                </Box>
                            </Box>
                            {filterHideShow ? (
                                <Box>
                                    <SchemeFilter setfilterHideShow={setfilterHideShow} setPayload={setPayload} selectFilter={selectFilter} resetSelection={resetSelection} />
                                </Box>
                            ) : null}


                            <Box className={`${style.formField} mb-3`}>
                                <Box className={`row row-cols-auto row-cols-sm-auto align-items-end g-2`}>
                                    <Box className={`col`}>
                                        <Box className="form-group">
                                            <label className={`${style.subLabel} mb-1`}>SIP Amount</label>
                                            <input
                                                type="number"
                                                value={form.SIPAmount}
                                                className={`form-control ${style.formControl}`}
                                                id="title"
                                                aria-describedby="titleHelp"
                                                placeholder="Enter"
                                                onChange={(e) => {
                                                    const value = e.target.value;
                                                    if (value === '' || (Number(value) > 0 && /^\d*$/.test(value))) {
                                                        onChange(e);
                                                    }
                                                }}
                                                name="SIPAmount"
                                                min="1"
                                            />
                                            {Err?.SIPAmount ? (<Box className={`text-start  ${style.Error}`}>{Err?.SIPAmount}</Box>) : (<Box></Box>)}
                                        </Box>
                                    </Box>
                                    <Box className={`col`}>
                                        <Box className="form-group ms-1">
                                            <label className={`${style.subLabel} mb-1`}>Start Date</label><br></br>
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
                                                            optionSelectedBg: "#09A9C8"
                                                        }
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
                                                    value={dayjs(form.dateSelect, dateFormat)}
                                                    maxDate={dayjs(toDate, dateFormat)}
                                                    name='dateSelect'
                                                    format={'DD-MM-YYYY'}

                                                    suffixIcon={<IoCalendarClearOutline color={"#ffffff"} />}
                                                />
                                                {Err?.dateSelect ? (<p className={`text-start  ${style.Error}`}>{Err?.dateSelect}</p>) : (<span></span>)}
                                            </ConfigProvider>
                                        </Box>
                                    </Box>
                                    <Box className={`col`}>
                                        <Box className="form-group ms-1">
                                            <label className={`${style.subLabel} mb-1`}>End Date</label><br></br>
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
                                                            optionSelectedBg: "#09A9C8"
                                                        }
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
                                                    value={dayjs(form.toDate, dateFormat)}
                                                    maxDate={dayjs(toDate, dateFormat)}
                                                    name='endDate'
                                                    format={'DD-MM-YYYY'}

                                                    suffixIcon={<IoCalendarClearOutline color={"#ffffff"} />}
                                                />
                                                {Err?.toDate ? (<p className={`text-start  ${style.Error}`}>{Err?.toDate}</p>) : (<span></span>)}
                                            </ConfigProvider>
                                        </Box>
                                    </Box>
                                    <Box className={`col`}>
                                        <Box className="form-group ms-1">
                                            <label className={`${style.subLabel}`}>Frequency</label><br></br>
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
                                                            optionSelectedBg: "#09A9C8"
                                                        }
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
                                            <button disabled={isDisabled} className={`${style.actionButton}`}
                                                onClick={() => {
                                                    goSubmit();
                                                }}
                                            >
                                                Go
                                            </button>
                                            <button onClick={() => {
                                                Reset();
                                            }} className={`${style.actionButton}`}>
                                                Reset
                                            </button>
                                        </Box>
                                    </Box>
                                </Box>
                            </Box>

                            <Box className={`row`}>
                                <Box className={`col col-md-12 col-lg-12 col-xl-12 col-xxl-12 mb-3`}>
                                    <Box className={`${style.mainCard} pb-3`}>
                                        <Box className={`${style.cardTitle}`}>Summary</Box>
                                        <Box className="container-fluid px-4">
                                            <Box className={`${style.tableBox}`}>
                                                <ConfigProvider
                                                    theme={{
                                                        token: {
                                                            fontFamily: 'IntertightRegular',
                                                            fontWeightStrong: 600
                                                        },
                                                        components: {
                                                            Input: {
                                                                colorTextPlaceholder: "rgba(255,255,255,0.6)",
                                                                colorIcon: "rgba(255,255,255,0.6)",
                                                                fontFamily: 'IntertightRegular'
                                                            },
                                                            Table: {
                                                                headerBg: "rgba(255, 255, 255, 0)",
                                                                headerColor: "#ffffff",
                                                                borderColor: "rgba(50,50,50,1)",
                                                                colorText: "#ffffff",
                                                                colorBgContainer: "rgba(20,20,20,0)",
                                                                rowExpandedBg: "rgba(20,20,20,1)",
                                                                rowHoverBg: "rgba(255,255,255,0.1)",
                                                                cellPaddingBlock: 12,
                                                                cellPaddingInline: 12,
                                                                fontFamily: 'IntertightRegular',
                                                                fontWeightStrong: 400
                                                            },
                                                            Pagination: {
                                                                itemBg: 'rgba(50,50,50,0)',
                                                                colorText: "#ffffff",
                                                                itemActiveBg: "#09A9C8",
                                                                // itemHoverBg: "rgba(50,50,50,0.5)",
                                                                colorPrimaryHover: "rgba(255,255,255,0.5)",
                                                                colorPrimary: "rgba(255,255,255,1)",
                                                                colorTextDisabled: '#ffffff',
                                                                // colorBorder: "#ffffff",
                                                                // lineType: "solid",
                                                                // lineWidth: 1
                                                            },
                                                            Tooltip: {
                                                                fontSize: 11,
                                                                padding: 8,
                                                            }
                                                        },
                                                    }}
                                                >
                                                    <Table dataSource={summuryData} columns={columns} scroll={{ y: 600 }} pagination={false} />
                                                </ConfigProvider>
                                            </Box>
                                        </Box>
                                    </Box>

                                    <Box className={`${style.mainCard}`}>
                                        <Box className={`d-flex justify-content-between align-items-center`}>
                                            <Box className={`${style.cardTitle}`}>Performance</Box>
                                        </Box>
                                        {
                                            graphData.length > 0 ? (
                                                <Box className="d-flex gap-2 px-3">
                                                    {
                                                        showYears().map((item: any, index: any) => {
                                                            return (
                                                                <>
                                                                    <Box className={`${activeTab == item.activeTab ? `${style.chartTabDark}` : `${style.chartTabLight}`}`} onClick={() => {
                                                                        onChangePeriod(item.activeTab)
                                                                    }}>
                                                                        <Box className="mx-auto" >{item.name}</Box>
                                                                    </Box>
                                                                </>
                                                            )
                                                        })
                                                    }
                                                    <Box
                                                        className={`${activeTab == 'Max' ? `${style.chartTabDark}` : `${style.chartTabLight}`}`}>
                                                        <Box className="mx-auto" onClick={() => {
                                                            onChangePeriod('Max')
                                                        }}>Max</Box>
                                                    </Box>
                                                </Box>
                                            ) : null
                                        }
                                        <div style={{ width: "100%", height: 400, }}>
                                            {
                                                isDisabled ? (
                                                    <div style={{ width: "100%", height: 400, position: "relative" }}>
                                                        <Loader></Loader>
                                                    </div>
                                                ) : null
                                            }
                                            <ReactECharts
                                                ref={chartRef}
                                                option={PerformanceChart}
                                                style={{ height: 400 }}
                                                opts={{ renderer: "svg" }}
                                            />
                                        </div>

                                    </Box>
                                </Box>
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Layout>
        </>
    );
};

export default SIPComparisionModule;