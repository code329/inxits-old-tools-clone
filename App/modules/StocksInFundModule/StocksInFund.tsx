import Box from "@ui/Box/Box";
import { getSchemesHoldingInStocksAPI, getStocksInFundlist, getStockslist } from "@App/api/scheme";
import Layout from "@App/shared/components/Layout";
import PageSubHeaderModule from "@App/shared/components/PageSubHeader/PageSubHeader";
import type { TableProps } from 'antd';
import { ConfigProvider, Select, Switch, Table, Input } from "antd";
import ReactECharts from "echarts-for-react";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { MdOutlineArrowDropDown, MdOutlineArrowDropUp, MdOutlineCurrencyRupee } from "react-icons/md";
import style from "./StocksInFund.module.scss";
import { IoCaretDownOutline, IoLayersOutline, IoSearchOutline } from "react-icons/io5";
import { IoIosTrendingUp } from "react-icons/io";
import { WEB_URL } from "@App/utils/constants";
import { BYPASS_VALIDATION } from "@App/devBypass";
import Image from "next/image";
// const chartColor = ["#f89256", "#df834d", "#ae663c", "#7c492b", "#633a22", "#f99d67", "#fab389", "#fcc9ab", "#f89256", "#df834d"];
const chartColor = ["#ceeef4", "#84d4e4", "#53c3d9", "#09a9c8", "#0787a0", "#056578", "#044450", "#d4fef0",
    "#1e77bb", "#64e1b8", "#334c64", "#59c8a3", "#0e5c6c", "#bae1e9", "#74c2D2", "#a3d7e1",
    "#a9fce0", "#6ffacc", "#59c8a3", "#43967a", "#387d66", "#214b3d", "#163229", "#0b1914",
    "#cce0f5", "#99c2eb", "#3385d6", "#66a3e0", "#0066cc", "#0052a3", "#003d7a", "#002952",
    "#e2f8fa", "#c4f0f5", "#a7e9f1", "#6cdae7", "#56aeb9", "#41838b", "#2b575c", "#162c2e"];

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

const options = [
  {
    label: <Title title="Libraries" />,
    options: [renderItem('AntDesign', 10000), renderItem('AntDesign UI', 10600)],
  },
  {
    label: <Title title="Solutions" />,
    options: [renderItem('AntDesign UI FAQ', 60100), renderItem('AntDesign FAQ', 30010)],
  },
  {
    label: <Title title="Articles" />,
    options: [renderItem('AntDesign design language', 100000)],
  },
];

const StocksInFundModule = () => {
  const [isSearchEnabled, setIsSearchEnabled] = useState(false);
  let [sectorsData, setSectorsData] = useState([]);
  let [allData, setAllData] = useState<any>({});
  const [loader, setLoader] = useState(false);
  const [schemeTitle, setSchemeTitle] = useState('');
  const [schemeTitleVal, setschemeTitleVal] = useState('');

  const [amcId, setAmcId] = useState(null);
  const [searchVal, setSearchVal] = useState('');
  const [ChatDataArr, setChatDataArr] = useState<any>([]);
  const [ChatDataArrPie, setChatDataArrPie] = useState<any>([]);
  const [ChatDataArrName, setChatDataArrName] = useState<any>([]);
  
  const [switchData, setSwitchData] = useState<any>(false);
  const [schemesHolding, setSchemesHolding] = useState([]);
  const [investedPercentage, setInvestedPercentage] = useState<any>();
  const PAGE_SIZE = 8;

  const arrowDownIcon = isSearchEnabled ? <IoSearchOutline color={"#FFF"}></IoSearchOutline> : <IoCaretDownOutline color={"#FFF"}></IoCaretDownOutline>

  const chartRef: any = useRef(null);
  const [tableParams, setTableParams] = useState<any>({
    pagination: {
      current: 1,
      pageSize: PAGE_SIZE,
    },
  });

  const onChange: TableProps<any>['onChange'] = (pagination, filters, sorter, extra) => {
    let pagination1 = {
      pagination: pagination,
      sortOrder: Array.isArray(sorter) ? undefined : sorter.order,
      sortField: Array.isArray(sorter) ? undefined : sorter.field,
      filters: { 'stock': schemeTitle, amcId: amcId, searchVal: searchVal }
    }
    setTableParams({
      pagination,
      sortOrder: Array.isArray(sorter) ? undefined : sorter.order,
      sortField: Array.isArray(sorter) ? undefined : sorter.field,
      filters: { 'stock': schemeTitle, amcId: amcId, searchVal: searchVal }
    });

    getSchemesHoldingInSector(pagination1);
  };

  const getSchemesHoldingInSector = async (pagination1: any) => {
    try {
      setLoader(true);
      const data = await getSchemesHoldingInStocksAPI(pagination1);
      if (data.data) {
        setSchemesHolding(data?.data?.data?.rows)

        setTableParams({
          pagination: {
            ...pagination1.pagination,
            total: data?.data?.data?.count,
            // 200 is mock data, you should read it from server
            // total: data.totalCount,
          },
        })
        // setSectorsData(data?.data?.data);
        setLoader(false);
      }
    } catch (error) {
      setLoader(false);
    }
  };

  useEffect(() => {
    getSectorsData();
  }, []);

  const getSectorsData = async () => {
    try {
      setLoader(true);
      const data = await getStockslist();
      if (data.data) {
        setSectorsData(data?.data?.data);
        // LOCAL ONLY: preselect so the page works on the first click
        if (BYPASS_VALIDATION && data?.data?.data?.[0]) onChangeSector(data.data.data[0].name);
        setLoader(false);
      }
    } catch (error) {
      setLoader(false);
    }
  };
  const onChangeSector = async (value: any) => {
    setSchemeTitle(value);
  };
  const amcIdRef = useRef(amcId);
  const ChatDataArrPieRef = useRef(ChatDataArrPie);
  const ChatDataArrRef = useRef(ChatDataArr);
  const chartReset = useRef(false)

  const resetFunction: any = () => {
    let instance: any = chartRef.current.getEchartsInstance();
    const option = {
      title: {
        x: "left",
      },
      tooltip: {
        // trigger: "item",
        // formatter: "{a} <br/>{b} : {c} ({d}%)",
        backgroundColor: "#fff",
        borderColor: "#1e243b",
        borderRadius: "20",
        textStyle: {
          color: "#1e243b",
          fontSize: 12
        }
      },
      legend: {
        show: false,
        orient: "horizontal",
        // left: 'left',
        top: 0,
        // bottom: "1%",
        data: ["EQUITY", "DEBT", "OTHERS"],
        // data: legendNamesMF,
        textStyle: {
          color: "rgba(255, 255, 255, 1)"
        }
      },
      color: chartColor,
      series: [
        {
          name: "AMC Holding",
          type: "pie",
          animationTypeUpdate: "transition",
          animationDuration: 650,
          animationDurationUpdate: 1500,
          animationEasing: "cubicOut",
          startAngle: 45,
          clockwise: true,
          radius: '65%',
          center: ["50%", "50%"],
          selectedMode: 'single',
          data: ChatDataArrPie || [],
          itemStyle: {
            emphasis: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: "rgba(0, 0, 0, 0.5)",
            },
          },
          label: {
            show: false,
            // formatter: "{c}%",
            // position: "outline",
            color: "rgba(255, 255, 255, 1)",
            fontSize: 10
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
          labelLine: {
            show: false,
            length: 20,
            length2: 20,
            lineStyle: {
              color: "rgba(255, 255, 255, 1)",
              width: 1,
              type: "solid",
            }
          },
          colorBy: "data"
        },
        {
          name: "AMC Holding",
          type: "pie",
          startAngle: 45,
          clockwise: true,
          radius: ['65%', '65%'],
          center: ["50%", "50%"],
          // selectedMode: 'single',
          selectedMode: 'false',
          selectedOffset: 0,
          data: ChatDataArrPie || [],
          itemStyle: {
            emphasis: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: "rgba(0, 0, 0, 0.5)",
            },
          },
          label: {
            // formatter: "{c}%",
            // position: "outline",
            color: "rgba(255, 255, 255, 1)",
            fontSize: 10
          },
          emphasis: {
            scaleSize: 0,
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
          labelLine: {
            show: true,
            length: 20,
            length2: 20,
            lineStyle: {
              color: "rgba(255, 255, 255, 1)",
              width: 1,
              type: "solid",
            }
          },
          colorBy: "data"
        },
      ],
    }

    instance.setOption(option, true)
  }

  const resetFunction1: any = () => {

    let instance: any = chartRef.current.getEchartsInstance();

    const option = {
      // dataset: {
      //   source: ChatDataArr || []
      // },
      tooltip: {},
      grid: {
        containLabel: false,
        left: 110,
        top: 20,
      },
      xAxis: {
        name: 'Amount',
        nameLocation: 'center',
        nameGap: '40',
        axisLabel: {
          show: true,
          color: "rgba(255, 255, 255, 0.7)"
        },
        splitLine: {
          show: true,
          lineStyle: {
            color: "rgba(255, 255, 255, 0.05)"
          }
        }
      },
      yAxis: {
        type: 'category',
        data: ChatDataArrName,
        axisLabel: {
          show: true,
          interval: 0,
          fontSize: 9,
          color: "rgba(255, 255, 255, 0.7)",
          overflow: 'breakAll'
        },
        axisLine: {
          show: true,
        },
        splitLine: {
          show: false,
          lineStyle: {
            color: "rgba(255, 255, 255, 0.05)"
          }
        }
      },
      color: chartColor,
      series: [
        {
          colorBy: "data",
          name: "AMC Holding",
          type: 'bar',
          animationTypeUpdate: "transition",
          animationDuration: 1000,
          animationDurationUpdate: 2000,
          animationEasing: "quarticIn",
          dataset: {
            source: ChatDataArr || []
          },
          label: {
            show: true,
            fontSize: 10,
            position: 'right',
            valueAnimation: true,
            color: "rgba(255,255,255,0.7)",
            shadowColor: "transparent",
          },
          itemStyle: {
            borderRadius: [0, 10, 10, 0],
          },
          barWidth: 5,
          encode: {
            // Map the "amount" column to X axis.
            x: 'amount',
            // Map the "product" column to Y axis
            y: 'product'
          },
          tooltip: {
            backgroundColor: "#fff",
            borderColor: "#1e243b",
            borderRadius: "20",
            textStyle: {
              color: "#1e243b",
              fontSize: 12
            }
          }
        }
      ]
    }
    instance.setOption(option, true)
    // instance.setOption({}, true)


  }

  const onChange1 = (e: any) => {
    setSearchVal(e.target.value)
    if (schemeTitle) {
      getSchemesHoldingInSector({
        pagination: {
          current: 1,
          pageSize: PAGE_SIZE,
        }, filters: { 'stock': schemeTitle, amcId: amcId, searchVal: e.target.value }
      });
    }
  };
  // useEffect(() => {
  //   let instance: any = chartRef.current.getEchartsInstance();
  //   // instance.setOption({}, true)

  //   instance.on('click',  (params: any) => {      
  //     if (amcIdRef.current === params.data.id) {
  //       setAmcId(null)
  //     } 
  //     else {
  //       setAmcId(params.data.id)
  //     }
  //   } )  ;
  // }, [chartReset]);
  const onChartClick = (params: any) => {
    let clickId = []
    if(params.data.id){
      clickId = params.data.id
    }else{
        clickId = params.data[2]

    }
    const isEqual = JSON.stringify(amcIdRef.current) === JSON.stringify(clickId);
    const updatedData = ChatDataArrPieRef.current.map((item: any, index: any) => ({
      ...item,
      label: {
        color: (index === params.dataIndex && JSON.stringify(amcIdRef.current) !== JSON.stringify(clickId)) ? params.color : '#fff',

        // fontWeight: (index === params.dataIndex && amcIdRef.current !== params.data.id) ? 'bold' : 'normal', // Bold the clicked slice
        // fontSize: (index === params.dataIndex && amcIdRef.current !== params.data.id) ? 20 : 10, // Optional: slightly increase font size
      },
      labelLine: {
        // length: (index === params.dataIndex && amcIdRef.current !== params.data.id) ? 30 : 10,
        // length2: (index === params.dataIndex && amcIdRef.current !== params.data.id) ? 30 : 10,

      },
    }));




    const updatedData1 = ChatDataArrRef.current.map((item: any, index: any) => ({
      ...item,
      label: {
        color: (index === params.dataIndex && JSON.stringify(amcIdRef.current) !== JSON.stringify(clickId)) ? params.color : '#fff',

        // fontWeight: (index === params.dataIndex && amcIdRef.current !== params.data.id) ? 'bold' : 'normal', // Bold the clicked slice
        // fontSize: (index === params.dataIndex && amcIdRef.current !== params.data.id) ? 20 : 10, // Optional: slightly increase font size
      },
      labelLine: {
        // length: (index === params.dataIndex && amcIdRef.current !== params.data.id) ? 30 : 10,
        // length2: (index === params.dataIndex && amcIdRef.current !== params.data.id) ? 30 : 10,

      },
    }));
    setChatDataArrPie(updatedData)
    setChatDataArr(updatedData1)
    

    if (isEqual) {
      setAmcId(null)
    }
    else {
      setAmcId(clickId)
    }
  };

  useEffect(() => {
    ChatDataArrPieRef.current = ChatDataArrPie;

  }, [ChatDataArrPie])

  useEffect(() => {
    ChatDataArrRef.current = ChatDataArr;

  }, [ChatDataArr])

  const onEvents = useMemo(
    () => ({
      'click': onChartClick,
    }),
    []
  );

  useEffect(() => {
    getSchemesHoldingInSector({
      pagination: {
        current: 1,
        pageSize: PAGE_SIZE,
      }, filters: { 'stock': schemeTitle, amcId: amcId, searchVal: searchVal }
    });
    amcIdRef.current = amcId;
  }, [amcId])

  const goSubmit = async () => {
    try {
      setLoader(true);
      setIsSearchEnabled(false);
      if (schemeTitle) {
        setschemeTitleVal(schemeTitle)
        setAmcId(null)
        setSearchVal('')
        const data = await getStocksInFundlist({ 'stock': schemeTitle });
        if (data.data) {
          setAllData(data?.data?.data);
          let invested_by_all_funds = data?.data?.data?.invested_by_all_funds
          let invested_by_all_funds_old = data?.data?.data?.invested_by_all_funds_old

          let Percentage: any = ((invested_by_all_funds - invested_by_all_funds_old) / invested_by_all_funds_old) * 100


          setInvestedPercentage(Percentage == 'Infinity' ? '-' : Percentage?.toFixed(2) || 0)
          let chatArr: any = [[]]
          let chatArrPie: any = []
          let chatArrName: any = []
          let Others: number = 0;
          let id: number[] = [];
          for (let row of data?.data?.data?.amcWiseInvestment) {
            let name = row.name.replace("Mutual Fund", "")
            name = name.replace("mutual fund", "")
            if (row.investment != 0) {
              if (row.investment < 1) {

                Others += Number(row.investment)
                id.push(row.id)
              } else {
                chatArrName.push(name)
                chatArr.push([row.investment, name,[row.id]])
                chatArrPie.push({
                  id: [row.id],
                  value: row.investment,
                  name: name,
                  label: {
                    fontWeight: 'normal', // Bold the clicked slice
                    fontSize: 10, // Optional: slightly increase font size
                  },
                  labelLine: {
                    length: 20,
                    length2: 20,

                  },
                })
              }
            }

            

          }

          if (Others > 0) {
            chatArrName.push("Others")

            chatArr.push([Others.toFixed(2), "Others",id])
            chatArrPie.push({
              id: id,
              value: Others.toFixed(2),
              name: "Others",
              label: {
                fontWeight: 'normal', // Bold the clicked slice
                fontSize: 10, // Optional: slightly increase font size
              },
              labelLine: {
                length: 20,
                length2: 20
              }
            })
          }
          setChatDataArrName(chatArrName)
          setChatDataArrPie(chatArrPie)
          setChatDataArr(chatArrPie)
          setLoader(false);
          onChangeSwitch(false, false)
        }

        getSchemesHoldingInSector({ pagination: tableParams.pagination, filters: { 'stock': schemeTitle } });

      } else {
        setLoader(false);
      }

    } catch (error) {
      setLoader(false);
    }

  }

  const columns: any = [
    {
      title: 'Scheme',
      dataIndex: 'scheme_master.name',
      filterMode: 'tree',
      filterSearch: true,
      width: '40%',
      render: (a: any, b: any) => SchemeFormate(a, b),
      sorter: true,

    },
    {
      title: 'Scheme Allocation (cr.)',
      width: '20%',
      dataIndex: 'total_position_market_value',
      align: 'right',
      render: (a: any, b: any) => MTMFormate(a, b),
      sorter: true,
    },
    {
      title: 'Scheme Allocation (%)',
      dataIndex: 'total_portfolio_weighting',
      filterSearch: true,
      width: '20%',
      sorter: true,
      align: 'right',
      render: (a: any, b: any) => InThisFundFormate(a, b),
    },
    {
      title: 'Overall Allocation (%)',
      dataIndex: 'total_position_market_value1',
      sorter: true,
      filterSearch: true,
      width: '20%',
      align: 'right',
      render: (a: any, b: any) => InAllFundFormate(a, b),
    },
  ];

  const SchemeFormate = (value: any, record: any) => {
    return value || '-'
  }
  const MTMFormate = (value: any, record: any) => {
    if (value) {
      const crore = 10000000; // 1 crore is 10 million
      const crores = value / crore;
      return crores?.toFixed(2);
    }
    return '-'
    // return value.name || '-'
  }

  const InAllFundFormate = (value: any, record: any) => {
    if (value) {
      const crore = 10000000; // 1 crore is 10 million
      const crores = value / crore;
      const InAllFund = (crores / allData?.invested_by_all_funds) * 100
      return InAllFund?.toFixed(2) + "%";
    }
    return '-'
    // return value.name || '-'
  }
  const InThisFundFormate = (value: any, record: any) => {
    if (value) {
      return value?.toFixed(2) + "%" || '-'
    }
    return '-'
  }


  const AUMFormate = (value: any) => {

    if (value) {
      const crore = 10000000; // 1 crore is 10 million
      const crores = value / crore;
      return crores?.toFixed(2);
    }
    return '0'

  }

  const HoldingSectorPie = useMemo(() => ({
    dataset: {
      source: ChatDataArrPie || []
    },
    title: {
      x: "left",
    },
    tooltip: {
      // trigger: "item",
      // formatter: "{a} <br/>{b} : {c}",
      backgroundColor: "#fff",
      borderColor: "#1e243b",
      borderRadius: "20",
      textStyle: {
        color: "#1e243b",
        fontSize: 12
      }
    },
    legend: {
      show: false,
      orient: "horizontal",
      // left: 'left',
      top: 0,
      // bottom: "1%",
      data: ["EQUITY", "DEBT", "OTHERS"],
      // data: legendNamesMF,
      textStyle: {
        color: "rgba(255, 255, 255, 1)"
      }
    },
    color: chartColor,
    series: [
      {
        name: "AMC Holding",
        type: "pie",
        animationTypeUpdate: "transition",
        animationDuration: 650,
        animationDurationUpdate: 1500,
        animationEasing: "cubicOut",
        startAngle: 45,
        clockwise: true,
        radius: '65%',
        center: ["50%", "50%"],
        selectedMode: 'single',
        data: ChatDataArrPie || [],
        itemStyle: {
          emphasis: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: "rgba(0, 0, 0, 0.5)",
          },
        },
        label: {
          show: false,
          // formatter: "{c}%",
          // position: "outline",
          color: "rgba(255, 255, 255, 1)",
          fontSize: 10
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)',
          },
        },
        labelLine: {
          show: false,
          length: 20,
          length2: 20,
          lineStyle: {
            color: "rgba(255, 255, 255, 1)",
            width: 1,
            type: "solid",
          }
        },
        colorBy: "data"
      },
      {
        name: "AMC Holding",
        type: "pie",
        startAngle: 45,
        clockwise: true,
        radius: ['65%', '65%'],
        center: ["50%", "50%"],
        selectedMode: 'false',
        selectedOffset: 0,
        data: ChatDataArrPie || [],
        itemStyle: {
          emphasis: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: "rgba(0, 0, 0, 0.5)",
          },
        },
        label: {
          // formatter: "{c}%",
          // position: "outline",
          color: "rgba(255, 255, 255, 1)",
          fontSize: 10
        },
        emphasis: {
          scaleSize: 0,
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)',
          },
        },
        labelLine: {
          show: true,
          length: 20,
          length2: 20,
          lineStyle: {
            color: "rgba(255, 255, 255, 1)",
            width: 1,
            type: "solid",
          }
        },
        color: chartColor,
      },
    ],
  }), [ChatDataArrPie]);

  const HoldingSector = useMemo(() => ({
    // dataset: {
    //   source: ChatDataArr || []
    // },
    title: {
      x: "left",
    },
    tooltip: {
      trigger: "item",
      // formatter: "{a}<br/>{b} : {c}",
      backgroundColor: "#fff",
      borderColor: "#1e243b",
      borderRadius: "20",
      textStyle: {
        color: "#1e243b",
        fontSize: 12
      }
    },
    grid: {
      containLabel: false,
      left: 110,
      top: 20,
    },
    xAxis: {
      name: 'Amount',
      nameLocation: 'center',
      nameGap: '40',
      axisLabel: {
        show: true,
        color: "rgba(255, 255, 255, 0.7)"
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: "rgba(255, 255, 255, 0.05)"
        }
      }
    },
    yAxis: {
      type: 'category',
          data: ChatDataArrName,

      axisLabel: {
        show: true,
        interval: 0,
        fontSize: 9,
        color: "rgba(255, 255, 255, 0.7)",
        overflow: 'breakAll'
      },
      axisLine: {
        show: true,
      },
      splitLine: {
        show: false,
        lineStyle: {
          color: "rgba(255, 255, 255, 0.05)"
        }
      }
    },
    color: chartColor,
    series: [
      {
        colorBy: "data",
        name: "AMC Holding",
        type: 'bar',
        animationTypeUpdate: "transition",
        animationDuration: 1000,
        animationDurationUpdate: 2000,
        animationEasing: "quarticIn",
        data: ChatDataArr || [],
        label: {
          show: true,
          fontSize: 10,
          position: 'right',
          valueAnimation: true,
          color: "rgba(255,255,255,0.7)",
          shadowColor: "transparent",
        },
        itemStyle: {
          borderRadius: [0, 10, 10, 0],
        },
        barWidth: 5,
        encode: {
          // Map the "amount" column to X axis.
          x: 'amount',
          // Map the "product" column to Y axis
          y: 'product'
        },
        tooltip: {
          backgroundColor: "#fff",
          borderColor: "#1e243b",
          borderRadius: "20",
          textStyle: {
            color: "#1e243b",
            fontSize: 12
          }
        }
      }
    ]
  }), [ChatDataArr]);

  const onChangeSwitch = (checked: any, type1 = true) => {
    setSwitchData(checked)
    if (!checked) {
      if (type1) {
        const updatedData = ChatDataArrPie.map((item: any, index: any) => ({
          ...item,
          label: {
            fontWeight: 'normal', // Bold the clicked slice
            fontSize: 10, // Optional: slightly increase font size
          },
          labelLine: {
            length: 20,
            length2: 20,

          },
        }));
        setChatDataArrPie(updatedData)
      }
      resetFunction();
    } else {
      setAmcId(null)
      setSearchVal('')
const updatedData = ChatDataArr.map((item: any, index: any) => ({
          ...item,
          label: {
            fontWeight: 'normal', // Bold the clicked slice
            fontSize: 10, // Optional: slightly increase font size
          },
          labelLine: {
            length: 20,
            length2: 20,

          },
        }));
        setChatDataArr(updatedData)

      resetFunction1();
      getSchemesHoldingInSector({
        pagination: {
          current: 1,
          pageSize: PAGE_SIZE,
        }, filters: { 'stock': schemeTitle }
      });
    }
  };

  return (
    <>
      <style>{`
            /* Target Ant Design table header cells */
            .ant-table-thead > tr > th {
              background-color: transparent !important; /* Dark background */
              font-size: 0.71rem !important;
            }
    
            .ant-table-wrapper .ant-table-thead >tr>th:not(:last-child):not(.ant-table-selection-column):not(.ant-table-row-expand-icon-cell):not([colspan])::before, :where(.css-dev-only-do-not-override-2salix).ant-table-wrapper .ant-table-thead >tr>td:not(:last-child):not(.ant-table-selection-column):not(.ant-table-row-expand-icon-cell):not([colspan])::before{
              background-color: transparent !important; /* Dark background */
            }
    
            .ant-spin-container.ant-spin-blur::before {
              /* Your custom styles here */
              background-color: transparent !important; /* Dark background */
            }
    
            /* Optional: Target the spinner color itself */
            /*
            .ant-spin-dot-item {
                background-color: #ff6347 !important; /* Match spinner color to overlay */
                color: red !important;
            }
            */
          `}</style>
      <Layout>
        <PageSubHeaderModule title="Stock Exposure" backBut={"true"}
          info="View the stock allocation of your funds, understanding industry exposure and diversification."
          // video={"https://www.youtube.com/embed/9HaU8NjH7bI?si=0pSjt3jOhZ3dq60Z"}
          >
        </PageSubHeaderModule>
        <Box className="container-fluid">
          <Box className="row mt-0">
            <Box className={`col-12 mb-2`}>
              <Box className={`${style.toolCard}`}>
                <Box className="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 ">
                  <Box
                    className={`py-2 d-flex align-items-center justify-content-start flex-wrap`}
                  >
                    <Box className={`${style.holdingWidth} text-left d-flex align-items-center ps-2`}>
                      <label className={`${style.label}`}>Stock</label>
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
                          value={schemeTitle || undefined}
                          placeholder="Select Stock"
                          optionFilterProp="label"
                          style={{ width: 250, height: 32 }}
                          options={sectorsData.map((item: any) => ({
                            value: item.name,
                            label: item.name,
                          }))}
                          onChange={(val) => onChangeSector(val)}
                          onClick={(eve) => { setIsSearchEnabled(true) }}
                          suffixIcon={arrowDownIcon}
                        />
                      </ConfigProvider>
                    </Box>
                    <Box className="text-center">
                      <button className={`${style.actionButton} ms-sm-3`}
                        onClick={() => {
                          goSubmit();
                        }}>
                        Go
                      </button>
                    </Box>
                  </Box>
                </Box>
              </Box>
              <Box className={`row`}>
                <Box className={`col col-12 col-sm-12 col-md-12 col-lg-12 col-xl-12 col-xxl-12`}>
                  <Box className={`${style.schemeTitle}`}>{schemeTitleVal || '-'} </Box>
                </Box>
                <Box className={`col col-12 col-sm-12 col-md-12 col-lg-12 col-xl-12 col-xxl-12`}>
                  <Box className={`row row-cols-1 row-cols-sm-2 row-cols-md-2 row-cols-lg-2 row-cols-xl-4 row-cols-xxl-4`}>
                    <Box className={`col mb-3`}>
                      <Box className={`${style.mycard} ${style.mycard1}`}>
                        <Box className={`${style.icon}`}>
                          {/* <MdAttachMoney /> */}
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
                          <Box className={`${style.value}`}>{allData?.invested_security || '-'}</Box>
                          <Box className={`${style.label}`}>Total Schemes Invested</Box>
                        </Box>
                      </Box>
                    </Box>
                    <Box className={`col mb-3`}>
                      <Box className={`${style.mycard} ${style.mycard2}`}>
                        <Box className={`${style.icon}`}>
                          {/* <MdList /> */}
                          {/* <MdOutlineCurrencyRupee /> */}
                          <Image
                            src={`${WEB_URL}/icons/totalamountinvested.png`}
                            width={500}
                            height={500}
                            alt="totalamountinvested"
                            className={`${style.handshackIcon}`}
                          />
                        </Box>
                        <Box className={`${style.cardContent}`}>
                          <Box className={`${style.value}`}>{allData?.invested_by_all_funds || '0'}<span>(cr.)</span></Box>
                          <Box>
                            <Box className={`${style.changeValue}`}>{allData?.invested_by_all_funds_old || '0'}<span>(cr.)</span>
                              {allData?.invested_by_all_funds > allData?.invested_by_all_funds_old ? (
                                <MdOutlineArrowDropUp size={20} />
                              ) : (
                                <MdOutlineArrowDropDown />
                              )}
                              {investedPercentage != '-' ? (

                                <span>{investedPercentage}%</span>
                              ) : null}
                            </Box>
                            <Box className={`${style.smallLabel}`}>Monthly Change</Box>
                            <Box className={`${style.label}`}>Total Amount Invested</Box>
                          </Box>
                        </Box>
                      </Box>
                    </Box>
                    <Box className={`col mb-3`}>
                      <Box className={`${style.mycard} ${style.mycard3}`}>
                        <Box className={`${style.icon}`}>
                          {/* <IoIosTrendingUp /> */}
                          <Image
                            src={`${WEB_URL}/icons/maximuminvestment.png`}
                            width={500}
                            height={500}
                            alt="maximuminvestment"
                            className={`${style.handshackIcon}`}
                          />
                        </Box>
                        <Box className={`${style.cardContent}`}>
                          <Box>
                            <Box className={`${style.value}`}>
                              {AUMFormate(allData?.maxPositionMarketValueObj?.total_position_market_value)}<span>(cr.)</span>
                            </Box>
                            <Box className={`${style.fundLabel}`}>{allData?.maxPositionMarketValueObj?.scheme_master?.name}</Box>
                          </Box>
                          <Box>
                            <Box className={`${style.label}`}>Maximum Investment</Box>
                          </Box>
                        </Box>
                      </Box>
                    </Box>
                    <Box className={`col mb-3`}>
                      <Box className={`${style.mycard} ${style.mycard4}`}>
                        <Box className={`${style.icon}`}>
                          {/* <MdInsertChart /> */}
                          {/* <img src={`${WEB_URL}/balanced.png`} alt="Image" /> */}
                          <Image
                            src={`${WEB_URL}/icons/maximumWeight.png`}
                            width={500}
                            height={500}
                            alt="maximumWeight"
                            className={`${style.handshackIcon}`}
                          />
                        </Box>
                        <Box className={`${style.cardContent}`}>
                          <Box>
                            <Box className={`${style.value}`}>{allData?.maxPortfolioWeightingObj?.total_portfolio_weighting ? allData?.maxPortfolioWeightingObj?.total_portfolio_weighting?.toFixed(2) || 0 : 0}%</Box>
                            <Box className={`${style.fundLabel}`}>{allData?.maxPortfolioWeightingObj?.scheme_master?.name}</Box>
                          </Box>
                          <Box>
                            <Box className={`${style.label}`}>Maximum Weightage</Box>
                          </Box>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                </Box>


                <Box className={`col col-12 col-md-12 col-lg-12 col-xl-6 col-xxl-6 mb-3`}>
                  <Box className={`${style.mainCard}`}>
                    <Box className={`d-md-flex justify-content-between align-items-center mt-2`}>
                      <Box className={`${style.cardTitle}`}>AMCs Holding In Stocks</Box>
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
                            <Box className={`${style.switchLabel}`}>Pie Chart</Box>
                          </Box>
                          <Switch defaultChecked style={{ background: switchData ? "#09A9C8" : "#067593" }} checked={switchData} onChange={(e) => onChangeSwitch(e, true)} />
                          <Box>
                            <Box className={`${style.switchLabel}`}>Bar Chart</Box>
                          </Box>
                        </Box>
                      </ConfigProvider>
                    </Box>


                    <Box >

                      <ReactECharts
                        key="static-key"
                        option={!switchData ? HoldingSectorPie : HoldingSector}
                        style={{ height: 550 }}
                        opts={{ renderer: "svg" }}
                        ref={chartRef}
                        onEvents={onEvents}

                      />
                    </Box>
                  </Box>
                </Box>

                <Box className={`col col-12 col-md-12 col-lg-12 col-xl-6 col-xxl-6 mb-3`}>
                  <Box className={`${style.mainCard} pb-3`}>
                    {/* <Box className={`${style.cardTitle}`}>Schemes holding in securities</Box> */}
                    <Box className="container-fluid px-sm-4">
                      <Box className={`${style.tableBox}`}>
                        <ConfigProvider
                          theme={{
                            cssVar: true,
                            token: {
                              fontFamily: 'IntertightRegular',
                              fontWeightStrong: 400
                            },
                            components: {
                              Input: {
                                colorTextPlaceholder: "rgba(255,255,255,0.6)",
                                colorIcon: "rgba(255,255,255,0.6)",
                                fontFamily: 'IntertightRegular',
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
                              },
                              Pagination: {
                                itemBg: 'rgba(50,50,50,0)',
                                colorText: "#ffffff",
                                itemActiveBg: "#09A9C8",
                                colorPrimaryHover: "rgba(255,255,255,0.5)",
                                colorPrimary: "rgba(255,255,255,1)",
                                colorTextDisabled: '#ffffff'
                              }
                            },
                          }}
                        >
                          <div className="d-md-flex justify-content-between align-items-center">
                            <Box className={`${style.cardTitle} ps-0`}>Schemes Holding In Stocks</Box>
                            <div className="my-md-3">
                              <Input placeholder="Search Scheme.." value={searchVal} allowClear onChange={onChange1} className={`${style.input}`} />
                            </div>
                          </div>
                          <Table
                            dataSource={schemesHolding}
                            onChange={onChange}
                            //pagination={tableParams.pagination}
                            pagination={{
                              ...tableParams.pagination,
                              showSizeChanger: false
                            }}
                            size="small"
                            columns={columns}
                            bordered={false}
                            scroll={{ y: 'max-content' }}
                            loading={loader}
                          />
                        </ConfigProvider>
                      </Box>
                    </Box>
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

export default StocksInFundModule;
