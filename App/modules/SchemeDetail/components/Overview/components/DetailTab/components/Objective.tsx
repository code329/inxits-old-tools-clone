'use client';

import Box from "@ui/Box/Box";
import styles from "../DetailTab.module.scss";

function Objective() {
    return (
        <div id='objective'>
            <Box className={`${styles.objective} mt-5`}>
                <Box
                    className={`${styles.mainText} fw-bold text-nowrap`}>
                    Objective & Overview
                </Box>
                <Box className={`${styles.objectiveData} py-2`}>
                        We discuss this scheme's objective and provide a
                        detailed overview of the category
                </Box>
                <Box>
                    <Box
                        className={`${styles.subText} fw-bold text-nowrap`}>
                        Scheme overview
                    </Box>
                    <Box className={`${styles.objectiveData} py-2`}>
                            The scheme seeks to generate long-term capital appreciation from a portfolio of equity and equity related securities, by investing predominantly in mid companies.
                    </Box>
                </Box>
                <Box>
                    <Box
                        className={`${styles.subText} fw-bold text-nowrap`}>
                        Category - Equity: Mid Cap
                    </Box>
                </Box>
                <Box>
                    <Box
                        className={`${styles.smallText} fw-bold text-nowrap py-2`}>
                        What is it?
                    </Box>
                    <Box className={`${styles.objectiveData}`}>
                            Mid-cap equity funds invest in mid-cap stocks. The SEBI guidelines require mid-cap funds to invest 65% of total funds in mid-cap companies. According to the SEBI, companies in the 101st to 250th position in terms of market capitalization are mid-cap companies.
                    </Box>
                </Box>
                <Box>
                    <Box
                        className={`${styles.smallText} fw-bold text-nowrap py-2`}>
                        Objective
                    </Box>
                    <Box className={`${styles.objectiveData}`}>
                            The objective of the mid-cap fund is to generate maximum returns by investing in mid-cap stocks.
                    </Box>
                </Box>
                <Box>
                    <Box
                        className={`${styles.smallText} fw-bold text-nowrap py-2`}>
                        Suitability and opinion
                    </Box>
                    <Box className={`${styles.objectiveData}`}>
                            The fund manager has less freedom in the stock selection as at least 65% of the pooled funds are invested in mid-cap stocks. The stock universe for these funds is small. These stocks also contain higher risks and are suitable for aggressive investors. These funds have high volatility and can seriously underperform during a market downturn. Even then exposure should not be more than 10% of the portfolio. We believe that flexicap is a better category compared to mid-cap funds.
                    </Box>
                </Box>
            </Box>
        </div >
    );
}

export default Objective;











