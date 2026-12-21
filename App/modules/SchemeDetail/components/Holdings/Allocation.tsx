'use client';

import Box from "@ui/Box/Box";
import styles from "./Holdings.module.scss";

let allocationData: any = [
    {
        asset: 'Equity',
        values: []
    },
    {
        asset: 'Others (including cash)',
        values: []
    }
];

function Allocation(prop: any) {
    const holdingData = prop?.holdingData
    let monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];


    let monthArray = Object.keys(holdingData.assetAllcationData).sort((a, b) => {
        const [monthA, yearA] = a.split(' ');
        const [monthB, yearB] = b.split(' ');

        // First, compare by year (convert to numbers for proper comparison)
        if (Number(yearA) !== Number(yearB)) {
            return Number(yearA) - Number(yearB);
        }

        // If years are the same, compare by month using monthOrder
        return monthNames.indexOf(monthA) - monthNames.indexOf(monthB);
    });
    monthArray = monthArray.slice(-3);
    allocationData = allocationData.map((item: any) => {
        return {
            asset: item?.asset,
            values: monthArray.map((key: any) => {
                return item?.asset == 'Equity' ? holdingData.assetAllcationData[key]['Equity']?.toFixed(2) : holdingData.assetAllcationData[key]['other']?.toFixed(2)
            })
        }
    })


    return (
        <div id='allocation'>
            <Box className={styles.tab2Row}>
                <Box className="col">
                    <Box className={styles.headingDetails}>
                        <Box className={styles.customText}>Asset allocation</Box>
                        <Box className={styles.summaryData}>
                            Scheme’s asset allocation (equity, debt) including historical data
                        </Box>
                    </Box>
                    <Box className={`${styles.exploreBox}`}>
                        <Box className="table-responsive">
                            <table className={`${styles["border-none"]}`}>
                                <thead>
                                    <tr className={styles.tablerow}>
                                        <th className="text-start" rowSpan={2}>
                                            Asset
                                        </th>
                                        {monthArray.length > 0 ? monthArray.map((key, i) => {
                                            return (
                                                <>

                                                    <th key={i} rowSpan={2}>{key}</th>
                                                </>
                                            )
                                        }

                                        ) : <></>}

                                    </tr>
                                </thead>
                                <tbody className={styles.tabledata}>
                                    {allocationData.map((item: any, index: number) => (
                                        <tr
                                            key={index}
                                            className={`${styles.tableTextBlue} ${index === allocationData.length - 1 ? styles.lastRow : ""
                                                }`}
                                        >
                                            <td>{item.asset}</td>
                                            {item.values.map((value: any, idx: number) => (
                                                <td key={idx}>
                                                    <Box className={`${styles.overlapCommonBar}`}>
                                                        <Box className={`${styles.overlapProgressBar}`}>
                                                            <Box className={`${styles.overlapStrip} ${styles.schemeOverlap}`} style={{ width: `${value}%` }}></Box>
                                                        </Box>
                                                        <Box className={`${styles.overlapTitleBar}`}>
                                                            <Box className={`${styles.overlapTitle} text-center`} style={{ width: `100%` }}>{value || 0}%</Box>
                                                        </Box>
                                                    </Box>
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </Box>
                    </Box>
                </Box>
            </Box>
        </div>
    );
}

export default Allocation;
