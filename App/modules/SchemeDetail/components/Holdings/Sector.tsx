'use client';

import Box from "@ui/Box/Box";
import styles from "./Holdings.module.scss";

// const allocationData = [
//     {
//         asset: 'Capital Goods',
//         values: ['21.5%', '21.5%', '21.5%']
//     },
//     {
//         asset: 'Financial',
//         values: ['21.5%', '21.5%', '21.5%']
//     },
//     {
//         asset: 'Materials',
//         values: ['21.5%', '21.5%', '21.5%']
//     },
//     {
//         asset: 'Healthcare',
//         values: ['21.5%', '21.5%', '21.5%']
//     },
//     {
//         asset: 'Chemicals',
//         values: ['21.5%', '21.5%', '21.5%']
//     },
//     {
//         asset: 'Automobile',
//         values: ['21.5%', '21.5%', '21.5%']
//     },
// ];

function Sector(prop: any) {
    const holdingData = prop?.holdingData
    let monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];


    let monthArray = Object.keys(holdingData.sectorAllcationData).sort((a, b) => {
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
    let sectorAllocationData: any = []
    for (let month of monthArray) {
        const monthWiseData = holdingData.sectorAllcationData[month]
        for (let key in monthWiseData) {
            const find = sectorAllocationData.find((item: any) => {
                return item?.asset == key
            })
            if (find) {
                find?.values.push(monthWiseData[key].toFixed(2))

            } else {

                sectorAllocationData.push({
                    asset: key,
                    values: [monthWiseData[key].toFixed(2)]
                })
            }
        }


    }

    return (
        <div id='sector'>
            <Box className={styles.tab2Row}>
                <Box className="col">
                    <Box className={styles.headingDetails}>
                        <Box className={styles.customText}>Sector allocation</Box>
                        <Box className={styles.summaryData}>
                            Sectoral breakup of scheme’s holdings as a percentage of total portfolio.                        </Box>
                    </Box>
                    <Box className={`${styles.exploreBox}`}>
                        <Box className="table-responsive">
                            <table className={`${styles["border-none"]}`}>
                                <thead>
                                    <tr className={styles.tablerow}>
                                        <th className="text-start" rowSpan={2}>Sector</th>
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
                                    {sectorAllocationData.map((item: any, index: number) => (
                                        <tr
                                            key={index}
                                            className={`${styles.tableTextBlue} ${index === sectorAllocationData.length - 1 ? styles.lastRow : ""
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

export default Sector;
