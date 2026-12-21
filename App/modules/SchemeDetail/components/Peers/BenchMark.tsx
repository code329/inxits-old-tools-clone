'use client';

import React, { useState } from 'react';
import Box from "@ui/Box/Box";
import { Table } from "antd";
import type { Key, TableRowSelection } from "antd/es/table/interface";
import styles from './Peers.module.scss';
import star from "/public/star/star0.png";
import star1 from "/public/star/star1.png";
import star2 from "/public/star/star2.png";
import star3 from "/public/star/star3.png";
import star4 from "/public/star/star4.png";
import star5 from "/public/star/star5.png";
import Image from "next/image";

const dataSource = [
    {
        key: '1',
        name: 'HDFC Mid-Cap Opportunities Fund',
        asset: 1000000,
        expense: '0.5%',
        pe: 15,
        pb: 2,
        return1year: '10%',
        cagr3year: '8%',
        cagr5year: '7%',
    },
    {
        key: '2',
        name: 'Kotak Emerging Equity Fund',
        asset: 2000000,
        expense: '0.4%',
        pe: 20,
        pb: 2.5,
        return1year: '12%',
        cagr3year: '9%',
        cagr5year: '8%',
    },
    {
        key: '3',
        name: 'Nippon India Growth Fund',
        asset: 1500000,
        expense: '0.6%',
        pe: 18,
        pb: 3,
        return1year: '11%',
        cagr3year: '7%',
        cagr5year: '6%',
    },
    {
        key: '4',
        name: 'Axis Midcap Fund',
        asset: 2500000,
        expense: '0.3%',
        pe: 22,
        pb: 3.2,
        return1year: '13%',
        cagr3year: '10%',
        cagr5year: '9%',
    },
    {
        key: '5',
        name: 'SBI Magnum Midcap Fund',
        asset: 1800000,
        expense: '0.55%',
        pe: 17,
        pb: 2.8,
        return1year: '10.5%',
        cagr3year: '8.5%',
        cagr5year: '7.5%',
    },
    {
        key: '6',
        name: 'DSP Midcap Fund',
        asset: 2200000,
        expense: '0.45%',
        pe: 19,
        pb: 3.1,
        return1year: '11.2%',
        cagr3year: '9.2%',
        cagr5year: '8.2%',
    },
    {
        key: '7',
        name: 'Mirae Asset Midcap Fund',
        asset: 1700000,
        expense: '0.52%',
        pe: 16,
        pb: 2.7,
        return1year: '9.8%',
        cagr3year: '7.8%',
        cagr5year: '6.8%',
    },
    {
        key: '8',
        name: 'UTI Mid Cap Fund',
        asset: 2300000,
        expense: '0.35%',
        pe: 21,
        pb: 3.3,
        return1year: '12.5%',
        cagr3year: '9.5%',
        cagr5year: '8.5%',
    },
    {
        key: '9',
        name: 'Sundaram Mid Cap Fund',
        asset: 1600000,
        expense: '0.6%',
        pe: 14,
        pb: 2.5,
        return1year: '9%',
        cagr3year: '7%',
        cagr5year: '6%',
    },
    {
        key: '10',
        name: 'Franklin India Prime Fund',
        asset: 2400000,
        expense: '0.4%',
        pe: 23,
        pb: 3.4,
        return1year: '13.2%',
        cagr3year: '10.2%',
        cagr5year: '9.2%',
    }
];


 

const columns = [
    {
        title: 'Name',
        dataIndex: 'name',
        key: 'name',
        sorter: (a:any, b:any) => NameSorter(a, b),
    },
    {
        title: 'Overall Score',
        dataIndex: 'overall_score',
        key: 'overall_score',
        render: ((value: any, record: any) => scheme_score(value, record)),
        sorter: (a:any, b:any) => ScoreSorter(a, b),
    },
    {
        title: 'Overall Rating',
        dataIndex: 'scheme_performances',
        key: 'OverallRating',
        render: (a:any, b:any) => showStarsRatingFormate(a, b),
        sorter: (a:any, b:any) => StarsRatinSorter(a, b),

    },
    {
        title: 'Category',
        dataIndex: 'scheme_subcategory',
        key: 'scheme_subcategory',
        render: ((value: any, record: any) => scheme_subcategoryFormate(value, record)),
        sorter: (a:any, b:any) => CategorySorter(a, b),


    },
    {
        title: 'Asset under management',
        dataIndex: 'scheme_performances',
        key: 'AUM',
        sorter: (a:any, b:any) => AUMSorter(a, b),
        render: ((value: any, record: any) => AUMFormate(value, record))

    },
    {
        title: 'Expense ratio',
        dataIndex: 'net_expense_ratio',
        key: 'net_expense_ratio',
        sorter: (a:any, b:any) => a.net_expense_ratio - b.net_expense_ratio,

    },
    {
        title: 'P/E',
        dataIndex: 'pe_ratio',
        key: 'pe_ratio',
        sorter: (a:any, b:any) => a.pe_ratio - b.pe_ratio,
        render: ((value: any, record: any) => pe_ratioFormate(value, record))
    },
    {
        title: 'P/B',
        dataIndex: 'pb_ratio',
        key: 'pb_ratio',
        sorter: (a:any, b:any) => a.pb_ratio - b.pb_ratio,

        render: ((value: any, record: any) => pb_ratioFormate(value, record))

    },
    {
        title: 'Return (1Y)',
        dataIndex: 'scheme_performances',
        key: 'Return1yr',
        sorter: (a:any, b:any) => Return1yrSorter(a, b),
        render: ((value: any, record: any) => Return1yrFormate(value, record))

    },
    {
        title: 'CAGR (3Y)',
        dataIndex: 'scheme_performances',
        key: 'Returns3yr',
        sorter: (a:any, b:any) => Return3yrSorter(a, b),
        render: ((value: any, record: any) => Returns3yrFormate(value, record))

    },
    {
        title: 'CAGR (5Y)',
        dataIndex: 'scheme_performances',
        key: 'Returns5yr',
        sorter: (a:any, b:any) => Return5yrSorter(a, b),

        render: ((value: any, record: any) => Returns5yrFormate(value, record))

    },
];

const columns1 = [
    {
        title: 'Name',
        dataIndex: 'name',
        key: 'name',
        sorter: (a:any, b:any) => NameSorter(a, b),

    },
    {
        title: 'Overall Score',
        dataIndex: 'overall_score',
        key: 'overall_score',
        render: ((value: any, record: any) => scheme_score(value, record)),
        sorter: (a:any, b:any) => ScoreSorter(a, b),
    },
    {
        title: 'Overall Rating',
        dataIndex: 'scheme_performances',
        key: 'OverallRating',
        render: (a:any, b:any) => showStarsRatingFormate(a, b),
        sorter: (a:any, b:any) => StarsRatinSorter(a, b),

    },
    {
        title: 'Benchmark Name ',
        dataIndex: 'scheme_benchmark',
        key: 'scheme_benchmark',
        render: ((value: any, record: any) => scheme_benchmarkFormate(value, record)),
        sorter: (a:any, b:any) => BenchmarkNameSorter(a, b),


    },
   
    {
        title: 'Asset under management',
        dataIndex: 'scheme_performances',
        key: 'AUM',
        sorter: (a:any, b:any) => AUMSorter(a, b),
        render: ((value: any, record: any) => AUMFormate(value, record))

    },
    {
        title: 'Expense ratio',
        dataIndex: 'net_expense_ratio',
        key: 'net_expense_ratio',
        sorter: (a:any, b:any) => a.net_expense_ratio - b.net_expense_ratio,

    },
    {
        title: 'P/E',
        dataIndex: 'pe_ratio',
        key: 'pe_ratio',
        sorter: (a:any, b:any) => a.pe_ratio - b.pe_ratio,
        render: ((value: any, record: any) => pe_ratioFormate(value, record))
    },
    {
        title: 'P/B',
        dataIndex: 'pb_ratio',
        key: 'pb_ratio',
        sorter: (a:any, b:any) => a.pb_ratio - b.pb_ratio,

        render: ((value: any, record: any) => pb_ratioFormate(value, record))

    },
    {
        title: 'Return (1Y)',
        dataIndex: 'scheme_performances',
        key: 'Return1yr',
        sorter: (a:any, b:any) => Return1yrSorter(a, b),
        render: ((value: any, record: any) => Return1yrFormate(value, record))

    },
    {
        title: 'CAGR (3Y)',
        dataIndex: 'scheme_performances',
        key: 'Returns3yr',
        sorter: (a:any, b:any) => Return3yrSorter(a, b),
        render: ((value: any, record: any) => Returns3yrFormate(value, record))

    },
    {
        title: 'CAGR (5Y)',
        dataIndex: 'scheme_performances',
        key: 'Returns5yr',
        sorter: (a:any, b:any) => Return5yrSorter(a, b),

        render: ((value: any, record: any) => Returns5yrFormate(value, record))

    },
];
    
const showStarsRating = (rating: number) => {
    const images: any = {
      0: star,
      1: star1,
      2: star2,
      3: star3,
      4: star4,
      5: star5,
    };

    return rating ? images[rating] : images[0];
  };

const showStarsRatingFormate = (value: any, record: any) => {    
    if(value.length){
        return <Image src={showStarsRating(value[0]?.OverallRating)} alt="logo" width={35} height={35} />

        return value[0]?.OverallRating
        }
        return '-'
    // return value?.scheme_performances[0]?.OverallRating
    // return value?.scheme_benchmark?.benchmark_name.localeCompare(record?.scheme_benchmark?.benchmark_name)
}

    const BenchmarkNameSorter = (value: any, record: any) => {        
        return value?.scheme_benchmark?.benchmark_name.localeCompare(record?.scheme_benchmark?.benchmark_name)
    }

    const CategorySorter = (value: any, record: any) => {
        return value?.scheme_subcategory?.msname.localeCompare(record?.scheme_subcategory?.msname)
    }
    
    const NameSorter = (value: any, record: any) => {
        return value.name.localeCompare(record.name)
    }
    const ScoreSorter = (value: any, record: any) => {
        return value.overall_score - record.overall_score
    }
    const AUMFormate = (value: any, record: any) => {
        if(value){
            const crore = 10000000; // 1 crore is 10 million
            const crores = value[0]?.AUM / crore;
            return crores?.toFixed(2)+" Cr";
        }
        return '-'
        
    }
    const pe_ratioFormate = (value: any, record: any) => {
        return value != null ? value.toFixed(2) :'-' || '-'
    }
    const pb_ratioFormate = (value: any, record: any) => {
        return value != null ? value.toFixed(2) :'-' || '-'
    }
    const Returns5yrFormate = (value: any, record: any) => {
        if(value.length){
        return value[0]?.Returns5yr != null ? value[0]?.Returns5yr.toFixed(2)+'%' :'-' || '-'
        }
        return '-'
    }

    const Returns3yrFormate = (value: any, record: any) => {
        if(value.length){

        return value[0]?.Returns3yr  != null ? value[0]?.Returns3yr.toFixed(2)+'%' :'-'|| '-'
        }
        return '-'
    }
    const Return1yrFormate = (value: any, record: any) => {

    if(value.length){
        return value[0]?.Return1yr  != null ? value[0]?.Return1yr.toFixed(2)+'%' :'-'|| '-'
    }
    return '-'
    }
    const Return1yrSorter = (value: any, record: any) => {
        return value.scheme_performances[0]?.Return1yr - record.scheme_performances[0]?.Return1yr
 
    }
    const Return3yrSorter = (value: any, record: any) => {
        return value.scheme_performances[0]?.Returns3yr - record.scheme_performances[0]?.Returns3yr
    }
    const Return5yrSorter = (value: any, record: any) => {
        return value.scheme_performances[0]?.Returns5yr - record.scheme_performances[0]?.Returns5yr
    }
    const AUMSorter = (value: any, record: any) => {
        return value.scheme_performances[0]?.AUM - record.scheme_performances[0]?.AUM
    }
    const StarsRatinSorter = (value: any, record: any) => {
        return value.scheme_performances[0]?.OverallRating - record.scheme_performances[0]?.OverallRating
    }
    const scheme_benchmarkFormate = (value: any, record: any) => {        
        return value?.benchmark_name ||'-'
    }

    const scheme_score = (value: any, record: any) => { 
        if(value){
            const t = (value) ? Math.round(value) : 0
            return <Box className={`${styles.score}`}>{t}</Box> ;
        }
        return '-'
    }
    
    const scheme_subcategoryFormate = (value: any, record: any) => {        
        return value?.msname ||'-'
    }

    
export default function BenchMark({schemeData,setschemeISIN,checkbox} :any) {
    
    const [selectedRowKeys, setSelectedRowKeys] = useState<Key[]>([]);
    const [loading, setLoading] = useState(false);
    schemeData.map((item: any) => {
        item.key = item.id
        });

    

   let column =  React.useMemo(() => {
        if(checkbox == 'Category'){
            return columns1
        }
        return columns    
        
      }, [checkbox]);



    const onSelectChange = (newSelectedRowKeys: Key[], selectedRows: typeof dataSource, info: { type: string }) => {

        let dataSchemeISIN :any= []
        selectedRows.map((item: any) => {
            dataSchemeISIN.push({'schemeISIN':item.schemeISIN,'ms_fullname':item.ms_fullname})
        })
        
        setschemeISIN(dataSchemeISIN)
        setSelectedRowKeys(newSelectedRowKeys)
        
    };

    const rowSelection: TableRowSelection<typeof dataSource[0]> = {
        selectedRowKeys,
        onChange: onSelectChange,
    };
    return (
        <Box className={styles.box}>
            <Table dataSource={schemeData} columns={column} pagination={false} rowSelection={rowSelection} />
        </Box>
    );
}
