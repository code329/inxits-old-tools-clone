import Box from "@ui/Box/Box";
import { getAnalysisChart, getHighRiskChart } from "@App/api/scheme";
import ReactECharts from "echarts-for-react";
import React, { useEffect, useState } from "react";
import style from "./Analysis.module.scss";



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
      }
      const chartData = await getHighRiskChart(payload);

      if (chartData?.data?.data) {
        setHighRiskChartData(chartData?.data?.data);
      }
    } catch (error) {
    }
  };

  let riskArray = []

  if (highRiskChartData) {
    let std = (highRiskChartData.StandardDeviation3Yr) ? highRiskChartData.StandardDeviation3Yr : 0
    let mean = (highRiskChartData.Mean3Yr) ? highRiskChartData.Mean3Yr : 0

    riskArray.push([std, mean])
  }

  let graphArray = []
  for (let i = 0; i < 30; i++) {
    let point1 = randomNumber(0, (highRiskChartData.StandardDeviation3Yr) ? highRiskChartData.StandardDeviation3Yr + 10 : 100)
    let point2 = randomNumber(0, (highRiskChartData.Mean3Yr) ? highRiskChartData.Mean3Yr + 10 : 100)
    graphArray.push([point1, point2])
  }

  useEffect(() => {
    if (Object.keys(schemeDetails).length > 0) {
      analysisChartAPI()
      highRiskChartAPI()
    }

  }, []);

  const chartOptions = {
    grid: {
      containLabel: false,
      left: 80,
      // top: 20,
    },
    tooltip: {
    },
    xAxis: {
      name: 'High Return',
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
        data: riskArray
      },
      {
        type: 'line',
        // prettier-ignore
        data: graphArray
      }
    ]
  };
  const MarketCapitalisation = {
    dataset: {
      source: (analysisChartData.marketCapArray) ? analysisChartData.marketCapArray : []
    },
    // color: ["#fe6bb9", "#a584f3", "#45D0EE", "#8571F4", "#23DBBD"],
    color: ["#09A9C8", "#067593", "#08CFBC", "#07E2B5", "#06FFAC"],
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
    // color: ["#fe6bb9", "#a584f3", "#45D0EE", "#8571F4"],
    color: ["#09A9C8", "#067593", "#08CFBC", "#07E2B5", "#06FFAC"],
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
    // color: ["#fe6bb9", "#a584f3", "#45D0EE", "#8571F4"],
    color: ["#09A9C8", "#067593", "#08CFBC", "#07E2B5", "#06FFAC"],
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
          <Box className={`col-12 mb-2`}>
            {/* <Box className={`row`}> */}
            <ReactECharts option={chartOptions} style={{ height: '500px' }} />
            {/* </Box> */}
          </Box>
          <Box className={`col-12 mb-2`}>
            <Box className={`row`}>
              <Box className={`col col-md-12 col-lg-5 col-xl-5 col-xxl-4 mb-3`}>
                <Box className={`${style.mycard}`}>
                  <Box className={`${style.cardTitle}`}>Market Capitalisation</Box>
                  <Box className={`${style.date}`}>Portfolio Date: 24-09-2024</Box>
                  <ReactECharts
                    option={MarketCapitalisation}
                    style={{ height: 200 }}
                    opts={{ renderer: "svg" }}
                  />
                </Box>
              </Box>
              <Box className={`col col-md-12 col-lg-5 col-xl-5 col-xxl-4 mb-3`}>
                <Box className={`${style.mycard}`}>
                  <Box className={`${style.cardTitle}`}>Asset Allocation</Box>
                  <Box className={`${style.date}`}>Portfolio Date: 24-09-2024</Box>
                  <ReactECharts
                    option={AssetAllocation}
                    style={{ height: 200 }}
                    opts={{ renderer: "svg" }}
                  />
                </Box>
              </Box>
              <Box className={`col col-md-12 col-lg-5 col-xl-5 col-xxl-4 mb-3`}>
                <Box className={`${style.mycard}`}>
                  <Box className={`${style.cardTitle}`}>Equity Style</Box>
                  <Box className={`${style.date}`}>Portfolio Date: 24-09-2024</Box>
                  <ReactECharts
                    option={EquityStyle}
                    style={{ height: 200 }}
                    opts={{ renderer: "svg" }}
                  />
                </Box>
              </Box>
            </Box>


          </Box>
        </Box>
      </Box>
    </>
  );
};

export default AnalysisModule;
