'use client';

import Box from "@ui/Box/Box";
import styles from "../../SchemeDetail.module.scss";
import { WEB_URL } from "@App/utils/constants";
import { tooltipData } from "@App/utils/helpers";
import { MdInfo } from "react-icons/md";
import { Tooltip } from 'antd';
interface CardItemProps {
    heading: string;
    details: string;
    imgSrc: string;
    title: string;
}

function CardItem(props: CardItemProps) {
    return (
        <Box className={styles.cardContainer}>
            <Box className={styles.cardHeading}>
                <Box className={styles.cardHeadingData}>{props.heading}
                <Tooltip title={props.title}>
                    <span><MdInfo className={`${styles.infoIcon}`}/></span>
                </Tooltip>
                </Box>
                <Box className={styles.cardHeadingDetails}>{props.details}</Box>
            </Box>
            <Box className={styles.cardImg}>
                <img src={`${WEB_URL}`+props.imgSrc} alt={props.heading} />
            </Box>
        </Box>
    );
}

function Summary({schemeDetails}:any) {



    let a = schemeDetails?.scheme_performances?.[0]?.CategoryAvgReturns3yr - 6;
    let b = schemeDetails?.scheme_riskratios?.[0]?.Beta3Yr  * a;
    let c = 6 + b;
    let d = Number(schemeDetails?.scheme_performances?.[0]?.Returns3yr)  - Number(c);
    let jensonalpha:any = d
    jensonalpha = parseFloat(jensonalpha).toFixed(3)

    let alpha = (schemeDetails?.scheme_riskratios) ? schemeDetails?.scheme_riskratios?.[0]?.Alpha3Yr : 0
    let beta = (schemeDetails?.scheme_riskratios) ? schemeDetails?.scheme_riskratios?.[0]?.Beta3Yr : 0
    let sharpe = (schemeDetails?.scheme_riskratios) ? schemeDetails?.scheme_riskratios?.[0]?.SharpeRatio3Yr : 0
    let Volatility = (schemeDetails?.scheme_riskratios) ? schemeDetails?.scheme_riskratios?.[0]?.StandardDeviation3Yr : 0
    let expense = (schemeDetails) ? schemeDetails?.net_expense_ratio : 0
    let CAGR = (schemeDetails?.scheme_performances) ? (schemeDetails?.scheme_performances?.[0]?.Returns3yr) ? (schemeDetails?.scheme_performances?.[0]?.Returns3yr).toFixed(3) : 0 : 0
    let sortino = (schemeDetails?.scheme_riskratios) ? (schemeDetails?.scheme_riskratios?.[0]?.SortinoRatio3Yr) ? (schemeDetails?.scheme_riskratios?.[0]?.SortinoRatio3Yr).toFixed(3) : 0 : 0
    let info = (schemeDetails?.scheme_riskratios) ? (schemeDetails?.scheme_riskratios?.[0]?.Information3Yr) ? (schemeDetails?.scheme_riskratios?.[0]?.Information3Yr).toFixed(3) : 0 : 0
    let Treynor = (schemeDetails?.scheme_riskratios) ? (schemeDetails?.scheme_riskratios?.[0]?.Treynor3Yr) ? (schemeDetails?.scheme_riskratios?.[0]?.Treynor3Yr).toFixed(3) : 0 : 0
    let maxdrawdown = (schemeDetails?.scheme_riskratios) ? (schemeDetails?.scheme_riskratios?.[0]?.MaxDrawdown3Yr) ? (schemeDetails?.scheme_riskratios?.[0]?.MaxDrawdown3Yr).toFixed(3) : 0 : 0

    const cardData = [
        { heading: "CAGR", details: CAGR+"%", imgSrc: '/Performance/Inception.png', title: tooltipData.CAGR },
        { heading: "Expense Ratio", details: expense+"%", imgSrc: '/Performance/Ratio.png', title: tooltipData.EXPENSE_RATIO },
        { heading: "Alpha", details: alpha+"%", imgSrc: '/Performance/Alpha.png', title: tooltipData.ALPHA },
        { heading: "Beta", details: beta, imgSrc: '/Performance/Beta.png', title: tooltipData.BETA },
        { heading: "Sharpe Ratio", details: sharpe, imgSrc: '/Performance/Sharp.png', title: tooltipData.SHARPE_RATIO },
        { heading: "Annualized Volatility", details: Volatility+"%", imgSrc: '/Performance/Volatility.png', title: tooltipData.VOLATILITY },
        { heading: "Jensen Alpha", details: jensonalpha+"%", imgSrc: '/Performance/Alpha.png', title: tooltipData.JENSEN_ALPHA },
        { heading: "Sortino Ratio", details: sortino+"%", imgSrc: '/Performance/Ratio.png', title: tooltipData.SORTINO_RATIO },
        { heading: "Information Ratio", details: info+"%", imgSrc: '/Performance/Ratio.png', title: tooltipData.INFO_RATIO },
        { heading: "Treynor Ratio", details: Treynor+"%", imgSrc: '/Performance/Ratio.png', title: tooltipData.TREYNOR_RATIO },
        { heading: "Max Drawdown", details: maxdrawdown+"%", imgSrc: '/Performance/Ratio.png', title: tooltipData.MAX_DRAWDOWN },
    ];

   
    return (
        <div id='summary'>
            <Box className={styles.tab2Row}>
                <Box className="col">
                    <Box className={styles.headingDetails}>
                        <Box className={styles.customText}>Summary</Box>
                        <Box className={styles.summaryData}>A quick snapshot of schemes performance</Box>
                    </Box>
                    <Box className={styles.cardWrapper}>
                        {cardData.map((item, index) => (
                            <CardItem key={index} heading={item.heading} details={item.details} imgSrc={item.imgSrc} title={item.title} />
                        ))}
                    </Box>
                </Box>
            </Box>
        </div>
    );
}

export default Summary;
