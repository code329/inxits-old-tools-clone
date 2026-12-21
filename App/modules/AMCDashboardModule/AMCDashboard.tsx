import Box from "@ui/Box/Box";
import Loader from "@ui/SimpleGrid/components/Loader";
import { amcDashboard } from "@App/api/scheme";
import Layout from "@App/shared/components/Layout";
import PageSubHeaderModule from "@App/shared/components/PageSubHeader/PageSubHeader";
import type { RadioChangeEvent, TableColumnsType, TableProps } from 'antd';
import { ConfigProvider, Radio, Table, Tooltip } from "antd";
import React, { useEffect, useRef, useState } from "react";
import { MdFlashOn, MdOutlineArrowDropDown, MdOutlineArrowDropUp } from "react-icons/md";
import style from "./AMCDashboard.module.scss";
import {
    CircularProgressbarWithChildren,
} from "react-circular-progressbar";
import GradientSVG from '../AMCDashboardModule/GradientSVG';
import { Button } from "@ui/Button/Button";
import DialogModal from "@ui/ModalDialog/ModalDialog";
import Image from "next/image";
import { WEB_URL } from "@App/utils/constants";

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

let INRupees = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    currencySign: 'standard',
    maximumFractionDigits: 0
});

const reverseNumberFormat = (formattedString: any) => {
    const formatter = new Intl.NumberFormat("en-IN", { currencySign: "standard", currencyDisplay: "code" });

    // Get formatting details from the locale
    const parts = formatter.formatToParts(12345.67); // Use a sample number

    // Create a map of formatting symbols to their replacements
    const replacements: { [key: string]: string } = {};
    for (const part of parts) {
        if (part.type !== "literal" && part.type !== "decimal") {
            replacements[part.value] = "";
        }
    }

    // Replace formatting symbols with empty strings
    formattedString = formattedString.replace(/[^0-9\.-]+/g, "");

    let cleanedString = formattedString;
    for (const symbol in replacements) {
        cleanedString = cleanedString.replace(new RegExp(symbol, "g"), replacements[symbol]);
    }
    // Convert the cleaned string to a number
    const parsedNumber = parseFloat(cleanedString);

    return isNaN(parsedNumber) ? 0 : parsedNumber;
}

const NameSorter = (value: any, record: any) => {
    return value.name.localeCompare(record.name)
}

const AUMSorter = (value: any, record: any) => {
    // return reverseNumberFormat(value?.aum) - reverseNumberFormat(record?.aum);
    return parseFloat(value?.aum) - parseFloat(record?.aum);
}

interface SchemesMasterType {
    key: React.Key;
    name: string;
    aum: string;
}

const SchemeMasterColumns: TableColumnsType<SchemesMasterType> = [
    {
        title: 'Schemes',
        dataIndex: 'name',
        key: 'name',
        defaultSortOrder: 'ascend',
        sorter: (a: any, b: any) => NameSorter(a, b)
    },
    {
        title: 'AUM (Cr.)',
        dataIndex: 'aum',
        align: 'right',
        key: 'aum',
        width: 100,
        sorter: (a: any, b: any) => AUMSorter(a, b)
    }
];

const AMCDashboardModule = () => {
    const [filter, setFilter] = useState<string>("All")
    const [sorting, setSorting] = useState<string>("AUM")
    const [amcCard, setAmcCard] = useState<any>({})
    const [loading, setLoading] = useState<boolean>(false);
    const [schemesListOpen, setSchemesListOpen] = useState(false);
    const [schemesList, setSchemesList] = useState<any>([]);

    const idCSS = "hello";

    const containerRef = useRef<any>(null);
    const boxRef = useRef<any>([
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        null
    ]);

    const schemesMasterToTableList = async (schemesMasters: any) => {
        if (!schemesMasters)
            return null;

        let schemesMasterList: SchemesMasterType[] = [];
        let index = 1;

        schemesMasters.map((master: any) => {
            let schemeObj: SchemesMasterType = { aum: "0", key: 0, name: "" };
            schemeObj.aum = Number((parseFloat(master?.scheme_performances[0]?.AUM)).toFixed(0)).toString();
            schemeObj.key = master?.id;
            schemeObj.name = master?.name;

            schemesMasterList.push(schemeObj);
        })

        setSchemesList(schemesMasterList);
    }

    const onChange: TableProps<DataType>['onChange'] = (pagination, filters, sorter, extra) => {
    };

    interface DataType {
        key: React.Key;
        scheme: string;
        mtm: number;
        thisFund: number;
        allFunds: number;
    }

    // const columns: TableColumnsType<DataType> = [
    //     {
    //         title: 'Scheme',
    //         dataIndex: 'scheme',
    //         filters: [
    //             {
    //                 text: 'Joe',
    //                 value: 'Joe',
    //             },
    //             {
    //                 text: 'Category 1',
    //                 value: 'Category 1',
    //                 children: [
    //                     {
    //                         text: 'Yellow',
    //                         value: 'Yellow',
    //                     },
    //                     {
    //                         text: 'Pink',
    //                         value: 'Pink',
    //                     },
    //                 ],
    //             },
    //             {
    //                 text: 'Category 2',
    //                 value: 'Category 2',
    //                 children: [
    //                     {
    //                         text: 'Green',
    //                         value: 'Green',
    //                     },
    //                     {
    //                         text: 'Black',
    //                         value: 'Black',
    //                     },
    //                 ],
    //             },
    //         ],
    //         filterMode: 'tree',
    //         filterSearch: true,
    //         onFilter: (value, record: any) => record?.name.includes(value as string),
    //         width: '40%',
    //     },
    //     {
    //         title: 'MTM',
    //         dataIndex: 'mtm',
    //         sorter: (a: any, b: any) => a.age - b.age,
    //     },
    //     {
    //         title: 'In this Fund',
    //         dataIndex: 'thisFund',
    //         filters: [
    //             {
    //                 text: 'London',
    //                 value: 'London',
    //             },
    //             {
    //                 text: 'New York',
    //                 value: 'New York',
    //             },
    //         ],
    //         onFilter: (value, record: any) => record.address.startsWith(value as string),
    //         filterSearch: true,
    //         width: '20%',
    //     },
    //     {
    //         title: 'In all Funds',
    //         dataIndex: 'allFunds',
    //         filters: [
    //             {
    //                 text: 'London',
    //                 value: 'London',
    //             },
    //             {
    //                 text: 'New York',
    //                 value: 'New York',
    //             },
    //         ],
    //         onFilter: (value, record: any) => record.address.startsWith(value as string),
    //         filterSearch: true,
    //         width: '20%',
    //     },
    // ];

    // const data: DataType[] = [
    //     {
    //         key: '1',
    //         scheme: 'SBI Nifty 50 ETF',
    //         mtm: 29282.4,
    //         thisFund: 14.1,
    //         allFunds: 6.66
    //     },
    //     {
    //         key: '2',
    //         scheme: 'SBI BSE Sensex ETF',
    //         mtm: 19198.1,
    //         thisFund: 14.1,
    //         allFunds: 6.66
    //     },
    //     {
    //         key: '3',
    //         scheme: 'ICICI Prudential Technology -G',
    //         mtm: 10503.2,
    //         thisFund: 14.1,
    //         allFunds: 6.66
    //     },
    //     {
    //         key: '4',
    //         scheme: 'Tata Digital India -Reg-G',
    //         mtm: 10229.6,
    //         thisFund: 14.1,
    //         allFunds: 6.66
    //     },
    //     {
    //         key: '5',
    //         scheme: 'UTI Nifty 50 ETF',
    //         mtm: 8493.1,
    //         thisFund: 14.1,
    //         allFunds: 6.66
    //     },
    // ];


    const handleShuffle = () => {
        if (containerRef.current && boxRef?.current) {
            const {
                x,
                y,
                height,
                width
            } = containerRef.current?.getBoundingClientRect();

            const targetX = x + width / 2;
            const targetY = y + height / 2;

            boxRef?.current && boxRef?.current?.forEach((item: HTMLDivElement, index: number) => {
                // const {
                //   x: childX,
                //   y: childY,
                //   height: childHeight,
                //   width: childWidth
                // } = item?.getBoundingClientRect();

                // const distanceX = childX + childWidth / 2;
                // const distanceY = childY + childHeight / 2;

                item?.animate(
                    {
                        // transform: [
                        //   "translate(0px)",
                        //   `translate(${targetX - distanceX}px,${targetY - distanceY}px)`,
                        //   `translate(${targetX - distanceX}px,${targetY - distanceY}px)`,
                        //   "translate(0px)"
                        // ],
                        transform: [
                            "translate(0px)",
                            `translate(${targetX}px,${targetY}px)`,
                            //   `translate(${targetX - distanceX}px,${targetY - distanceY}px)`,
                            "translate(0px)"
                        ],
                        easing: ["cubic-bezier(0.68,0,.265,0.55)"],
                        offset: [0, 0.2, 0.7, 0]
                    },
                    // timing options
                    {
                        delay: (index / 2 * 1500) / 12,
                        duration: 2400
                    }
                );
            });
        }
        return;
    };


    ///This method is used to fetch AMC Dashboard data based on the applied filter and sorting options. 
    // It calls the amcDashboard API with the selected filter and sorting parameters, updates the AMC card data state 
    // with the response, and handles loading state during the API call.
    async function handleFilter(payload: { amcFilter: string, amcsort: string }) {
        try {
            // setLoading(true)
            handleShuffle()
            let amc = await amcDashboard(payload);
            console.log(amc?.data?.data,"AMC Data ...");
            setAmcCard(amc?.data?.data)
            // setLoading(false)
        } catch (err) {
            console.log(err)
            // setLoading(false)
        }
    }

    useEffect(() => {
        handleFilter({ amcFilter: filter, amcsort: sorting })
    }, [filter, sorting])

    return (
        <>
            <Layout>
                <PageSubHeaderModule title="AMC Dashboard" backBut={"true"}
                    info="Overview of Assets under Management, its growth and schemes across the Asset Management Company."
                // video={"https://www.youtube.com/embed/9HaU8NjH7bI?si=0pSjt3jOhZ3dq60Z"}
                >
                </PageSubHeaderModule>
                <Box className="container-fluid">
                    <Box className="row mt-0">
                        <Box className={`col-12 mb-2`}>
                            <Box className={`${style.toolCard}`}>
                                <Box className="d-flex flex-column flex-lg-row align-items-center justify-content-sm-between gap-2 pe-2">
                                    <Box
                                        className={`py-2 d-flex align-items-center justify-content-start flex-wrap w-100`}
                                    >
                                        <Box className={`text-left d-sm-flex align-items-center ps-2 w-100`}>
                                            <label className={`${style.sortByLabel} pe-2`}>Sort By:</label>
                                            <ConfigProvider
                                                theme={{
                                                    token: {
                                                        /* here is your global tokens */
                                                        colorBgContainer: "rgba(255,255,255,0)",
                                                        colorText: "#ffffff",
                                                        colorBorder: "rgba(255,255,255,0.2)",
                                                        colorPrimary: "#09a9c8",
                                                        colorPrimaryBorder: "#FFA500",
                                                        fontSize: 11
                                                    },
                                                    components: {
                                                        Button: {
                                                            /* here is your component tokens */
                                                        },
                                                    },
                                                }}
                                            >
                                                <Radio.Group value={sorting} className={`text-nowrap ${style.labelRadio}`} onChange={(e: RadioChangeEvent) => setSorting(e.target.value)} buttonStyle="solid" >
                                                    <Radio.Button value="Name">Name</Radio.Button>
                                                    <Radio.Button value="AUM">AUM</Radio.Button>
                                                    <Radio.Button value="AUMPrevMonth">AUM Growth (1M)</Radio.Button>
                                                    <Radio.Button value="AUMPrevYear">AUM Growth (1Y)</Radio.Button>
                                                </Radio.Group>
                                            </ConfigProvider>
                                        </Box>
                                    </Box>
                                    <Box
                                        className={`py-2 d-flex align-items-center justify-content-start flex-wrap`}
                                    >
                                        <Box className={`text-left d-sm-flex align-items-center ps-2`}>
                                            <label className={`${style.sortByLabel} pe-2`}>Filter: </label>
                                            <ConfigProvider
                                                theme={{
                                                    token: {
                                                        /* here is your global tokens */
                                                        colorBgContainer: "rgba(255,255,255,0)",
                                                        colorText: "#ffffff",
                                                        colorBorder: "rgba(255,255,255,0.2)",
                                                        colorPrimary: "#09a9c8",
                                                        colorPrimaryBorder: "#FFA500",
                                                        colorPrimaryHover: "rgb(160,32,240)",
                                                        fontSize: 11
                                                    },
                                                    components: {
                                                        Button: {
                                                            /* here is your component tokens */
                                                        },
                                                    },
                                                }}
                                            >
                                                <Radio.Group value={filter} className={`text-nowrap ${style.labelRadio}`} onChange={(e: RadioChangeEvent) => setFilter(e.target.value)} buttonStyle="solid" >
                                                    <Radio.Button value="Equity">Equity</Radio.Button>
                                                    <Radio.Button value="Debt">Debt</Radio.Button>
                                                    <Radio.Button value="Hybrid">Hybrid</Radio.Button>
                                                    <Radio.Button value="Index">Index</Radio.Button>
                                                    <Radio.Button value="All">All</Radio.Button>
                                                </Radio.Group>
                                            </ConfigProvider>
                                        </Box>
                                    </Box>
                                </Box>
                            </Box>
                            <Box className={`row`}>
                                <Box className={`col col-sm-12 col-md-12 col-lg-12 col-xl-12 col-xxl-12`}>
                                    <Box className={`row row-cols-1 row-cols-sm-2 row-cols-md-2 row-cols-lg-2 row-cols-xl-4 row-cols-xxl-4`}>
                                        <Box className={`col mb-3`}>
                                            <Box className={`${style.mycard} ${style.mycard1}`}>
                                                <Box className={`${style.icon}`}>
                                                    {/* <MdOutlineCurrencyRupee /> */}
                                                    <Image
                                                        src={`${WEB_URL}/icons/totalaum.png`}
                                                        width={500}
                                                        height={500}
                                                        alt="totalaum"
                                                        className={`${style.handshackIcon}`}
                                                    />
                                                </Box>
                                                <Box className={`${style.cardContent}`}>
                                                    <Box className={`${style.value}`}>{INRupees.format(Number(parseFloat(amcCard?.s_AUM || 0)?.toFixed(0))) || 0}<Box className={`${style.label} ms-1`}>(Cr.)</Box></Box>
                                                    <Box className={`${style.label}`}>Total AUM</Box>
                                                </Box>
                                            </Box>
                                        </Box>
                                        <Box className={`col mb-3`}>
                                            <Box className={`${style.mycard} ${style.mycard2}`}>
                                                <Box className={`${style.icon}`}>
                                                    {/* <IoLayersOutline /> */}
                                                    <Image
                                                        src={`${WEB_URL}/icons/totalschemesinvested.png`}
                                                        width={500}
                                                        height={500}
                                                        alt="totalschemesinvested"
                                                        className={`${style.handshackIcon}`}
                                                    />
                                                </Box>
                                                <Box className={`${style.cardContent}`}>
                                                    <Box className={`${style.value}`}>{amcCard?.s_amc_total_schemes || 0}</Box>
                                                    <Box className={`${style.label}`}>Total Schemes</Box>
                                                </Box>
                                            </Box>
                                        </Box>
                                        <Box className={`col mb-3`}>
                                            <Box className={`${style.mycard} ${style.mycard3}`}>
                                                <Box className={`${style.icon}`}>
                                                    {/* <IoIosTrendingUp /> */}
                                                    <Image
                                                        src={`${WEB_URL}/icons/aumgrowth.png`}
                                                        width={500}
                                                        height={500}
                                                        alt="aumgrowth"
                                                        className={`${style.handshackIcon}`}
                                                    />
                                                </Box>
                                                <Box className={`${style.cardContent}`}>
                                                    <Box className={`${style.value}`}>{INRupees.format(Number((parseFloat(amcCard?.s_AUM || 0) - parseFloat(amcCard?.s_AUMPrevMonth || 0))?.toFixed(0))) || 0}<Box className={`${style.label} ms-1`}>(Cr.)</Box></Box>
                                                    <Box className={`${style.value}`}>
                                                        <span className="text-nowrap">
                                                            {(amcCard?.s_AUM && amcCard?.s_AUMPrevMonth && amcCard?.s_AUMPrevMonth > 0) ? ((amcCard?.s_AUM > amcCard?.s_AUMPrevMonth) ? (
                                                                <MdOutlineArrowDropUp />
                                                            ) : (
                                                                <MdOutlineArrowDropDown />
                                                            )) : <></>}
                                                            {((amcCard?.s_AUM && amcCard?.s_AUMPrevMonth && amcCard?.s_AUMPrevMonth > 0 && amcCard?.s_AUM > amcCard?.s_AUMPrevMonth) ? <>{(((amcCard?.s_AUM - amcCard?.s_AUMPrevMonth) / amcCard?.s_AUMPrevMonth) * 100).toFixed(0)}%</> : "") || ""}
                                                        </span>
                                                    </Box>
                                                    <Box className={`${style.label}`}>AUM Growth (1M)</Box>
                                                </Box>
                                            </Box>
                                        </Box>
                                        <Box className={`col mb-3`}>
                                            <Box className={`${style.mycard} ${style.mycard4}`}>
                                                <Box className={`${style.icon}`}>
                                                    {/* <IoIosTrendingUp></IoIosTrendingUp> */}
                                                    <Image
                                                        src={`${WEB_URL}/icons/aumgrowth.png`}
                                                        width={500}
                                                        height={500}
                                                        alt="aumgrowth"
                                                        className={`${style.handshackIcon}`}
                                                    />
                                                </Box>
                                                <Box className={`${style.cardContent}`}>
                                                    <Box className={`${style.value}`}>
                                                        {(amcCard?.s_AUM && amcCard?.s_AUMPrevYear && amcCard?.s_AUMPrevYear > 0) ?
                                                            <>
                                                                {(INRupees.format(Number((parseFloat(amcCard?.s_AUM || 0) - parseFloat(amcCard?.s_AUMPrevYear || 0))?.toFixed(0))) || 0)}
                                                                <Box className={`${style.label} ms-1`}>(Cr.)
                                                                </Box>
                                                            </>
                                                            : <><br></br></>}
                                                    </Box>
                                                    <Box className={`${style.value}`}>
                                                        <span className="text-nowrap">
                                                            {(amcCard?.s_AUM && amcCard?.s_AUMPrevYear && amcCard?.s_AUMPrevYear > 0) ?
                                                                ((amcCard?.s_AUM > amcCard?.s_AUMPrevYear) ? (
                                                                    <MdOutlineArrowDropUp />
                                                                ) : (
                                                                    <MdOutlineArrowDropDown />
                                                                )) : <></>}
                                                            {((amcCard?.s_AUM
                                                                && amcCard?.s_AUMPrevYear
                                                                && amcCard?.s_AUMPrevYear > 0
                                                                && amcCard?.s_AUM > amcCard?.s_AUMPrevYear) ? <>
                                                                {(((amcCard?.s_AUM - amcCard?.s_AUMPrevYear) / amcCard?.s_AUMPrevYear) * 100).toFixed(0)}%</> : "") || ""}
                                                        </span>
                                                    </Box>
                                                    <Box className={`${style.label}`}>AUM Growth (1Y)</Box>
                                                </Box>
                                            </Box>
                                        </Box>
                                    </Box>
                                </Box>
                                <Box className={`col col-md-12 col-lg-12 col-xl-12 col-xxl-12 mb-3`}>
                                    <div ref={containerRef} className={`row row-cols-1 row-cols-xs-1 row-cols-sm-1 row-cols-md-2 row-cols-lg-3 row-cols-xl-4 row-cols-xxl-4 ${style.goalTab}`}
                                    >
                                        {!loading ? (amcCard?.s_amc_schemes?.length && amcCard?.s_amc_schemes.map((scheme: any, i: number) => {
                                            let percentage = Number(((scheme?.r_AUM / amcCard?.s_AUM) * 100).toFixed(2));
                                            return (
                                                <div
                                                    className="col"
                                                    ref={(el: any) => (boxRef.current[i] = el)}
                                                >
                                                    <Box
                                                        className={`card mb-4 ${style.innerCard}`}
                                                    >
                                                        <div className="px-3 pb-2">
                                                            <Box
                                                                className={`${style.cardHeader}`}
                                                            >
                                                                <Box className={`${style.cardTitle} text-center`}>
                                                                    {scheme?.Name || ""}
                                                                </Box>
                                                            </Box>
                                                            <Box
                                                                className={`row row-cols-3 ${style.currentItemContainer} 
                                                                    d-flex px-0`}
                                                            >
                                                                <Box className={`${style.currentItem} text-start`}>
                                                                    <Box className={`${style.currentItemValue} text-start`}>
                                                                        {((scheme?.r_AUM != null &&
                                                                            scheme?.r_AUMPrevMonth != null &&
                                                                            scheme?.r_AUMPrevMonth > 0) ? <>
                                                                            {INRupees.format(Number(((parseFloat(scheme?.r_AUM) - parseFloat(scheme?.r_AUMPrevMonth)) / 1000).toFixed(0)))}<Box className={`${style.suffixLabel}`}>('000 Cr.)</Box></> : "N.A.") || ""}
                                                                    </Box>
                                                                    <Box className={`${style.currentItemValue} mt-2`}>
                                                                        <Box className={`text-nowrap`}>
                                                                            {(scheme?.r_AUM != null && scheme?.r_AUMPrevMonth != null && Number(scheme?.r_AUMPrevMonth) > 0) ?
                                                                                (Number(scheme?.r_AUM) > Number(scheme?.r_AUMPrevMonth) ? (
                                                                                    <MdOutlineArrowDropUp size={18} viewBox="0 0 20 20" style={{ marginLeft: "-0.4rem" }} />
                                                                                ) : (
                                                                                    <MdOutlineArrowDropDown size={18} viewBox="0 0 20 20" style={{ marginLeft: "-0.4rem" }} />
                                                                                )) : ""}
                                                                            {((scheme?.r_AUM != null && scheme?.r_AUMPrevMonth != null && Number(scheme?.r_AUMPrevMonth) > 0) ? <>
                                                                                {(((Number(scheme?.r_AUM) - Number(scheme?.r_AUMPrevMonth)) / Number(scheme?.r_AUMPrevMonth)) * 100).toFixed(0)}%</> : "") || ""}
                                                                        </Box>
                                                                    </Box>
                                                                    <Box
                                                                        className={`text-left ${style.innerLabel} text-start`}
                                                                    >
                                                                        1M AUM
                                                                    </Box>
                                                                </Box>
                                                                <Box className={`${style.currentItem} text-center d-flex justify-content-center align-items-start flex-wrap`}>
                                                                    <GradientSVG></GradientSVG>
                                                                    <div
                                                                        style={{
                                                                            width: '6rem',
                                                                            height: '6rem',
                                                                            borderRadius: 100
                                                                        }}
                                                                    >
                                                                        <CircularProgressbarWithChildren
                                                                            value={65}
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
                                                                                    width: "6rem"
                                                                                }
                                                                            }}
                                                                        >
                                                                            <Box>
                                                                                <Box>
                                                                                    <Box>
                                                                                        {INRupees.format(Number((scheme?.r_AUM / 1000))) || ""}
                                                                                        <div className={`${style.achievedLabel}`}>
                                                                                            ('000 Cr.)
                                                                                        </div>
                                                                                    </Box>
                                                                                    <Box className={`${style.achievedLabel}`}>AUM</Box>
                                                                                </Box>
                                                                            </Box>
                                                                        </CircularProgressbarWithChildren>
                                                                    </div>
                                                                </Box>
                                                                <Box className={`${style.currentItem} text-end`}>
                                                                    <Box className={`${style.currentItemValue}`}>
                                                                        {((scheme?.r_AUM != null && scheme?.r_AUMPrevYear != null && scheme?.r_AUMPrevYear > 0)
                                                                            ? <> {INRupees.format(Number(((parseFloat(scheme?.r_AUM) - parseFloat(scheme?.r_AUMPrevYear)) / 1000).toFixed(0)))}<Box className={`${style.suffixLabel}`}>('000 Cr.)</Box></> : "N.A.") || ""}
                                                                    </Box>
                                                                    <Box className={`${style.currentItemValue} mt-2`}>
                                                                        <span className={`text-nowrap`}>
                                                                            {(scheme?.r_AUM != null &&
                                                                                scheme?.r_AUMPrevYear != null
                                                                                && Number(scheme?.r_AUMPrevYear) > 0) ? (Number(scheme?.r_AUM) > Number(scheme?.r_AUMPrevYear) ? (
                                                                                    <MdOutlineArrowDropUp size={18} viewBox="0 0 20 20" style={{ marginLeft: "-0.4rem" }} />
                                                                                ) :
                                                                                    (
                                                                                        <MdOutlineArrowDropDown size={18} viewBox="0 0 20 20" style={{ marginLeft: "-0.4rem" }} />
                                                                                    )) :
                                                                                ""}
                                                                            {((scheme?.r_AUM != null &&
                                                                                scheme?.r_AUMPrevYear != null &&
                                                                                Number(scheme?.r_AUMPrevYear) > 0) ? <>
                                                                                {(((Number(scheme?.r_AUM) - Number(scheme?.r_AUMPrevYear)) / Number(scheme?.r_AUMPrevYear)) * 100).toFixed(0)}%</> : "")
                                                                                || ""}
                                                                        </span>
                                                                    </Box>
                                                                    <Box className={`text-left ${style.innerLabel}`}>
                                                                        1Y AUM
                                                                    </Box>
                                                                </Box>
                                                            </Box>
                                                            <Box
                                                                className={`d-flex justify-content-center align-items-center ${style.footer_container}`}
                                                            >
                                                                <Box className={`${style.cardTarget} row px-1`}>
                                                                    <Box className={`${style.target} col`}>
                                                                        #Schemes{" "}
                                                                        <div>
                                                                            <span
                                                                                className={`${style.cardSubTitlePipe}`}
                                                                            >
                                                                                {scheme?.r_total_schemes || 0}
                                                                            </span>
                                                                        </div>
                                                                    </Box>
                                                                    <Box className={`${style.target} col`}>
                                                                        Total AUM(%)
                                                                        <div>
                                                                            <span
                                                                                className={`${style.cardSubTitlePipe}`}
                                                                            >{percentage}%
                                                                            </span>
                                                                        </div>
                                                                    </Box>
                                                                    <Box className={`col-3 d-flex justify-content-end pe-1`}>
                                                                        <Box className={`${style.targetIcon} ${style.color2}`}>
                                                                            <ConfigProvider
                                                                                theme={{
                                                                                    token: {
                                                                                        /* here is your global tokens */
                                                                                        colorText: "#ffffff",
                                                                                        colorBorder: "#737373",
                                                                                        colorPrimary: "#09a9c8",
                                                                                        colorPrimaryBorder: "#FFA500",
                                                                                        fontSize: 12
                                                                                    }
                                                                                }}
                                                                            >
                                                                                <Tooltip title="Click here to view Schemes" color="#111421">
                                                                                    <Button className="bg-transparent"
                                                                                        onClick={async () => {
                                                                                            await schemesMasterToTableList(scheme?.scheme_masters);
                                                                                            setSchemesListOpen(true);
                                                                                        }}
                                                                                    >
                                                                                        <MdFlashOn style={{ fontSize: "0.9rem" }} />
                                                                                    </Button>
                                                                                </Tooltip>
                                                                            </ConfigProvider>
                                                                        </Box>
                                                                    </Box>
                                                                </Box>
                                                            </Box>
                                                            {/* <Box
                                                                className={`d-flex justify-content-between align-items-center`}
                                                            >
                                                                <Box className={`${style.cardTarget}`}>
                                                                    <Box
                                                                        className={`${style.target}`}
                                                                    >
                                                                        AUM cr.{" "}
                                                                        <div>
                                                                            <span
                                                                                className={`${style.cardSubTitlePipe}`}
                                                                            ></span>{" "}
                                                                            {scheme?.r_AUM || 0}
                                                                        </div>
                                                                    </Box>
                                                                    <Box>
                                                                        <Box className={`${style.targetIcon} ${style.color1}`}>
                                                                            <GrMoney />
                                                                        </Box>
                                                                    </Box>
                                                                </Box>
                                                                <Box className={`${style.cardTarget}`}>
                                                                    <Box
                                                                        className={`${style.target}`}
                                                                    >
                                                                        #schemes{" "}
                                                                        <div>
                                                                            <span
                                                                                className={`${style.cardSubTitlePipe}`}
                                                                            ></span>{" "}
                                                                            {scheme?.r_total_schemes || 0}
                                                                        </div>
                                                                    </Box>
                                                                    <Box>
                                                                        <Box className={`${style.targetIcon} ${style.color2}`}>
                                                                            <MdFlashOn />
                                                                        </Box>
                                                                    </Box>
                                                                </Box>
                                                            </Box> */}
                                                        </div>
                                                    </Box>
                                                </div>
                                            )
                                        })) : (
                                            <Box className={`text-center`}>
                                                <Loader />
                                            </Box>
                                        )}

                                    </div>
                                </Box>
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Layout>
            {/* Modal for Schemes List */}
            <DialogModal
                open={schemesListOpen}
                setOpen={setSchemesListOpen}
                css={{
                    "@bp0": { width: "96%" },
                    "@bp1": { width: "60%" },
                    "@bp2": { width: "80%" },
                    "@bp3": { width: "40%" },
                    "backgroundColor": "transparent",
                    "borderRadius": "20px"
                }}
            >
                <Box className={`px-sm-3 pt-2 ${style.schemesListModal}`}>
                    <Box className={`${style.modalContainer}`}>
                        <ConfigProvider
                            theme={{
                                token: {
                                    fontFamily: 'IntertightRegular',
                                },
                                components: {
                                    Input: {
                                        colorTextPlaceholder: "rgba(255,255,255,0.6)",
                                        colorIcon: "rgba(255,255,255,0.6)",
                                    },
                                    Table: {
                                        headerBg: "rgba(255, 255, 255, 0)",
                                        headerColor: "#fff",
                                        borderColor: "rgba(50,50,50,1)",
                                        colorText: "#fff",
                                        colorBgContainer: "rgba(20,20,20,0)",
                                        rowExpandedBg: "rgba(20,20,20,1)",
                                        rowHoverBg: "rgba(255,255,255,0.1)",
                                        padding: 10,
                                        fontSize: 14,
                                        fontFamily: 'IntertightRegular',
                                        fontWeightStrong: 400
                                    },
                                    Pagination: {
                                        itemBg: 'rgba(50,50,50,0)',
                                        colorText: "#ffffff",
                                        itemActiveBg: "#09A9C8",
                                        colorPrimaryHover: "rgba(255,255,255,0.5)",
                                        colorPrimary: "rgba(255,255,255,1)",
                                        colorTextDisabled: '#ffffff',
                                        colorBorder: "#09A9C8",
                                    },
                                },
                            }}
                        >
                            <Table<SchemesMasterType>
                                columns={SchemeMasterColumns}
                                dataSource={schemesList}
                                className={style.schemesListTable}
                                scroll={{ y: 90 * 5 }}
                                pagination={{ defaultPageSize: 10, showPrevNextJumpers: true, showSizeChanger: false, position: ['none', 'bottomCenter'] }}
                            />
                        </ConfigProvider>
                    </Box>
                </Box>
            </DialogModal>
        </>
    );
};

export default AMCDashboardModule;