'use client';

import Box from "@ui/Box/Box";
import styles from "../../SchemeDetail.module.scss";



function Ratio({ heading, description, value, low, high, percentage }: { heading: string; description: string; value: string; low: string, high: string, percentage: string }) {
    return (
        <Box className={`col ${styles.alphaContainer}`}>
            <Box className='d-flex flex-column gap-2'>
                <Box className={styles.alphaHeading}>{heading}</Box>
                <Box className={styles.description}>{description}</Box>
            </Box>
            {/* <Box className="d-flex flex-column justify-content-center align-items-center gap-1 mt-3"> */}
            <Box className="mt-3">
                {/* <Box className={styles.alphaHeading}>Fund</Box> */}
                <Box className={"d-flex justify-content-end"} style={{ width: percentage }}>
                    <Box className={styles.alphaHeading} style={{ color: "#09a9c8", transform: "translateX(50%)" }}>{value}</Box>
                </Box>
            </Box>
            <Box className="mt-2">
                <Box className={styles.outerBox}>
                    <Box className={styles.innerBox} style={{ width: percentage }}>
                    </Box>
                </Box>
                <Box className='d-flex justify-content-between mt-2'>
                    <Box>
                        <Box className={styles.progressHeading}>
                            {low}%
                        </Box>
                        <Box className={styles.progressData}>Category lowest</Box>
                    </Box>
                    <Box>
                        <Box className={styles.progressRightHeading}>
                            {high}%
                        </Box>
                        <Box className={styles.progressData}>Category Highest</Box>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}


function RatioSection({ ratioDataArray }: any) {

    const ratioData = [
        { heading: "Alpha", description: "Alpha is the excess returns relative to market benchmark for a given amount of risk taken by the scheme", value: ratioDataArray.currentAlpha + "%", low: ratioDataArray.lowestAlpha, high: ratioDataArray.highestAlpha, percentage: ratioDataArray.calculatePerAlpha + "%" },
        { heading: "Beta", description: "Beta is a measure of the volatility or risk of a scheme relative to the market", value: ratioDataArray.currentBeta + "%", low: ratioDataArray.lowestBeta, high: ratioDataArray.highestBeta, percentage: ratioDataArray.calculatePerBeta + "%" },
        { heading: "Sharpe", description: "Sharpe ratio measures the performance of the scheme relative to its risk", value: ratioDataArray.currentSharpe + "%", low: ratioDataArray.lowestSharpe, high: ratioDataArray.highestSharpe, percentage: ratioDataArray.calculatePerSharpe + "%" },
    ];

    return (
        <div id='ratio'>
            <Box className={styles.tab2Row}>
                <Box className="col">
                    <Box className={styles.headingDetails}>
                        <Box className={styles.customText}>Alpha, beta and sharpe ratios</Box>
                        <Box className={styles.summaryData}>A comparison of scheme’s alpha, beta and sharpe w.r.t other schemes in the category</Box>
                    </Box>
                    <Box className='row mt-3 mx-1' style={{ gap: '20px 40px' }}>
                        {ratioData.map((ratio, index) => (
                            <Ratio
                                key={index}
                                heading={ratio.heading}
                                description={ratio.description}
                                value={ratio.value}
                                low={ratio.low}
                                high={ratio.high}
                                percentage={ratio.percentage}
                            />
                        ))}
                    </Box>

                </Box>
            </Box>
        </div>
    );
}

export default RatioSection;
