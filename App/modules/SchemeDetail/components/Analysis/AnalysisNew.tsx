import Box from "@ui/Box/Box";
import { getAnalysisChart, getHighRiskChart, getHighRiskChartWithCat } from "@App/api/scheme";
import ReactECharts from "echarts-for-react";
import React, { useEffect, useState } from "react";
import style from "./Analysis.module.scss";
import { Empty } from "antd";

const Title: React.FC<Readonly<{ title?: string }>> = (props) => (
  <Box align="center" justify="space-between">
    {props.title}
    <a href="https://www.google.com/search?q=antd" target="_blank" rel="noopener noreferrer">
      more
    </a>
  </Box>
);

// Function to generate random number
function randomNumber(min: any, max: any) {
  return Math.floor(Math.random() * (max - min) + min);
}

const AnalysisModule = ({ schemeDetails }: any) => {
  let [analysisChartData, setAnalysisChartData] = useState<any>([]);
  let [highRiskChartData, setHighRiskChartData] = useState<any>([]);
  let [highRiskChartCatData, setHighRiskChartCatData] = useState<any>([]);

  const analysisChartAPI = async () => {
    try {
      let payload = {
        scheme_isin: schemeDetails.schemeISIN,
      }
      const chartData = await getAnalysisChart(payload);

      if (chartData?.data?.data) {
        setAnalysisChartData(chartData?.data?.data);
      }
    } catch (error) {
    }
  };

  const highRiskChartAPI = async () => {
    try {
      let payload = {
        id: schemeDetails.id,
        subcategory_id: schemeDetails.scheme_subcategory.id,
        scheme_type : schemeDetails.scheme_type
      }
      const chartData = await getHighRiskChartWithCat(payload);
      
      if (chartData?.data?.data) {
        setHighRiskChartData(chartData?.data?.data?.nav);
        setHighRiskChartCatData(chartData?.data?.data?.navCatArray);
      }
    } catch (error) {
    }
  };

  let riskArray = []

  if (highRiskChartData) {
    if (highRiskChartData.StandardDeviation3Yr
      && highRiskChartData.Mean3Yr) {
      let std = (highRiskChartData.StandardDeviation3Yr) ? highRiskChartData.StandardDeviation3Yr : 0
      let mean = (highRiskChartData.Mean3Yr) ? highRiskChartData.Mean3Yr : 0

      riskArray.push([std, mean, schemeDetails.ms_fullname]);
    }
  }

  useEffect(() => {
    if (Object.keys(schemeDetails).length > 0) {
      analysisChartAPI()
      highRiskChartAPI()
    }
  }, [schemeDetails]);

  const chartOptions = {
    tooltip: {
      trigger: 'item',
      formatter: function (params: any) {
        console.log(params, "params");
        
        let name = params?.data[2] || params?.data[2] || 'N/A';
        var output = name + '<br/>';
        output += '<table width="100%">';
        let loop = 0;
        // if (highRiskChartCatData?.length > 0) {
        //   loop = loop + 1
        // }
        // // if (navGraphData?.data?.benchmarkArray.length > 0) {
        // //   loop = loop + 1
        // // }
        // if (riskArray?.length > 0) {
        //   loop = loop + 1
        // }


        // for (let i = 0; i < loop; i++) {
          const value: any = (params?.data) ? parseFloat(params.data[0]).toFixed(2) : 'NaN';
          const value1: any = (params?.data) ? parseFloat(params.data[1]).toFixed(2) : 'NaN';
          if (value !== 'NaN') {
            output += `<tr>
                <td>${params.marker}</td>
                <td>Standard Deviation</td>
                <td class="text-end text-bold tabular-nums"><strong>${value}</strong></td>
                </tr>
                <tr>
                <td>${params.marker}</td>
                <td>Mean</td>
                <td class="text-end text-bold tabular-nums"><strong>${value1}</strong></td>
              </tr>`;
          }
        // }
        return output + '</table>';
      },
      confine: true,
      // axisPointer: {
      //   type: "cross",
      //   label: {
      //     backgroundColor: "#6a7985",
      //   },
      // },
    },
    grid: {
      containLabel: false,
      left: 80,
      // top: 20,
    },
    // tooltip: {
    // },
    xAxis: {
      name: 'High Risk ',
      scale: true,
      splitLine: false,
      show: true
    },
    yAxis: {
      name: 'High Return',
      scale: true,
      splitLine: false,
      show: true
    },
    series: [
      {
        type: 'effectScatter',
        symbolSize: 20,
        data: riskArray.length > 0 ? riskArray : []
      },
      {
        type: 'line',
        // symbolSize: 20,
        data: highRiskChartCatData.length > 0 ? highRiskChartCatData : []
      }
    ],
    media: [
      {
        query: {
          maxWidth: 576
        },
        option: {
          grid: {
              left: 30
          },
          yAxis: {
            axisLabel: {
              width: "100",
            },
          },
        }
      },
      {
        option: {
          yAxis: {
            axisLabel: {
              width: "100%",
            },
          },
        }
      }
    ]
  };

  const MarketCapitalisation = {
    dataset: {
      source: (analysisChartData.marketCapArray) ? analysisChartData.marketCapArray : []
    },
    color: ["#fe6bb9", "#a584f3", "#45D0EE", "#8571F4", "#23DBBD"],
    tooltip: {},
    // grid: { 
    //   containLabel: false, 
    //   left: 110,
    //   top: 20,
    // },
    grid: {
      containLabel: false,
      left: 80,
      top: 20,
    },
    xAxis: {
      // name: 'amount',
      axisLabel: {
        show: false,
        color: "rgba(255, 255, 255, 0.7)"
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: "rgba(255, 255, 255, 0.05)"
        }
      },
    },
    yAxis: {
      type: 'category',
      axisLabel: {
        show: true,
        fontSize: 11,
        color: "rgba(255, 255, 255, 0.7)",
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
    series: [
      {
        colorBy: "data",
        type: 'bar',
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
        }
      }
    ]
  };
  const AssetAllocation = {
    dataset: {
      source: (analysisChartData.assestAllocArray) ? analysisChartData.assestAllocArray : []
    },
    color: ["#fe6bb9", "#a584f3", "#45D0EE", "#8571F4"],
    tooltip: {},
    grid: {
      containLabel: false,
      left: 80,
      top: 20,
    },
    xAxis: {
      // name: 'amount',
      axisLabel: {
        show: false,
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
      axisLabel: {
        show: true,
        fontSize: 11,
        color: "rgba(255, 255, 255, 0.7)",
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
    series: [
      {
        colorBy: "data",
        type: 'bar',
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
          // x: 'amount',
          // Map the "product" column to Y axis
          y: 'product'
        }
      }
    ]
  };
  const EquityStyle = {
    dataset: {
      source: (analysisChartData.equityStyleArray) ? analysisChartData.equityStyleArray : []
    },
    color: ["#fe6bb9", "#a584f3", "#45D0EE", "#8571F4"],
    tooltip: {},
    grid: {
      containLabel: false,
      left: 80,
      top: 20,
    },
    xAxis: {
      // name: 'amount',
      axisLabel: {
        show: false,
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
      axisLabel: {
        show: true,
        fontSize: 11,
        color: "rgba(255, 255, 255, 0.7)",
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
    series: [
      {
        colorBy: "data",
        type: 'bar',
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
          // x: 'amount',
          // Map the "product" column to Y axis
          y: 'product'
        }
      }
    ]
  };

  return (
    <>
      <Box className="container-fluid p-4">
        <Box className="row mt-0">
          <Box className={`col-12`}>
            <ReactECharts option={chartOptions} />
            {/* {riskArray.length > 0 ? (
              <>
                
              </>
            ) : (<><Empty description=
              {
                <span style={{ color: "#ffffff" }}>No Data</span>
              }
              image={Empty.PRESENTED_IMAGE_SIMPLE} style={{ color: '#ffffff' }} />
            </>)} */}
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default AnalysisModule;
