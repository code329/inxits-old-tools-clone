'use client';

import Box from "@ui/Box/Box";
import styles from "../../SchemeDetail.module.scss";
import { Tooltip } from "antd";
import { MdInfo } from "react-icons/md";
import { tooltipData } from "@App/utils/helpers";
import { title } from "process";
import { WEB_URL } from "@App/utils/constants";

interface CardItemProps {
    heading: string;
    details: number;
    imgSrc: string;
    title?: string;
}

let cardData = [
    { heading: "Number of securities", details: "70", imgSrc: '/Performance/Sequrity.png' },
    { heading: "P/E Ratio", details: "32.59", imgSrc: '/Performance/Ratio.png', title: tooltipData.PE },
    { heading: "P/B Ratio", details: "4.87", imgSrc: '/Performance/Ratio.png', title:tooltipData.PB },
    { heading: "Top 5 holding percentage", details: "20.90%", imgSrc: '/Performance/5holding.png' },
    { heading: "Top 10 holding percentage", details: "34.76%", imgSrc: '/Performance/10holding.png' },
];

function CardItem(props: CardItemProps) {
    return (
        <Box className={styles.cardContainer}>
            <Box className={styles.cardHeading}>
                <Box className={styles.cardHeadingData}>{props.heading}
                {(props.title) ? (
                <Tooltip title={props.title}>
                    <span><MdInfo className={`${styles.infoIcon}`}/></span>
                </Tooltip>
                 ) : null}
                </Box>
                <Box className={styles.cardHeadingDetails}>{props.details}</Box>
            </Box>
            <Box className={styles.cardImg}>
            <img src={`${WEB_URL}${props.imgSrc}`} alt={props.heading} />
            </Box>
        </Box>
    );
}

function Snapshots(props: any) {
    const details = props?.schemeDetails
    const holdingData = props?.holdingData

    const showCartData = (heading: string) => {
        let data 
        switch (heading) {
            case 'P/E Ratio':
                data = details?.pe_ratio ? details?.pe_ratio.toFixed(2) : 0
                break;
            case 'P/B Ratio':
                data = details?.pb_ratio ? details?.pb_ratio.toFixed(2) : 0
                break;
            case 'Number of securities':
                data = holdingData?.totalSecurity ? holdingData?.totalSecurity : 0
                break;
            case 'Top 5 holding percentage':
                data = holdingData?.topFive ? holdingData?.topFive.toFixed(2)+'%' : '0%'
                break;
            case 'Top 10 holding percentage':
                data = holdingData?.topTen ? holdingData?.topTen.toFixed(2)+'%' : '0%'
                break;

            default:
                break;
        }
        return data ? data : 0



    }

    return (
        <div id='snapshots'>
            <Box className={styles.tab2Row}>
                <Box className="col">
                    <Box className={styles.headingDetails}>
                        <Box className={styles.customText}>Holding snapshot</Box>
                        <Box className={styles.summaryData}>A quick snapshot of schemes holdings. Data points shown here will depend on scheme’s category</Box>
                    </Box>
                    <Box className={styles.cardWrapper}>
                        {cardData.map((item, index) => (
                            <CardItem key={index} heading={item.heading} details={showCartData(item.heading)} imgSrc={item.imgSrc} title={item.title} />
                        ))}
                    </Box>
                </Box>
            </Box>
        </div>
    );
}

export default Snapshots;
