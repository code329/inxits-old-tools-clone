'use client';

import Box from "@ui/Box/Box";
import styles from "../../SchemeDetail.module.scss";

interface DrawdownItemProps {
    startDate: string;
    drawdown: string;
    duration: string;
}

const drawdowns = [
    { startDate: '10 Feb, 2020', drawdown: '-35.97%', duration: '276 Days' },
    { startDate: '10 Feb, 2020', drawdown: '-35.97%', duration: '276 Days' },
    { startDate: '10 Feb, 2020', drawdown: '-35.97%', duration: '276 Days' },
];

function DrawdownItem({ startDate, drawdown, duration }: DrawdownItemProps) {
    return (
        <>
            <Box className='d-flex justify-content-between'>
                <Box className={`d-flex ${styles.drowdownDate}`}>
                    <Box>Started on</Box>
                    <Box style={{ fontWeight: '600' }}>{startDate}</Box>
                </Box>
                <Box className={`d-flex ${styles.drowdownDate}`}>
                    <Box>Drawdown</Box>
                    <Box style={{ fontWeight: '600', color: '#C00808' }}>{drawdown}</Box>
                </Box>
                <Box className={`d-flex ${styles.drowdownDate}`}>
                    <Box>Lasted for</Box>
                    <Box style={{ fontWeight: '600' }}>{duration}</Box>
                </Box>
            </Box>
            <hr className={styles.hr} />
        </>
    );
}

function Drawdowns() {
    return (
        <div id='drawdowns'>
            <Box className={styles.tab2Row}>
                <Box className="col">
                    <Box className={styles.headingDetails}>
                        <Box className={styles.customText}>Worst drawdowns</Box>
                        <Box className={styles.summaryData}>
                            Look at worst drawdowns suffered by the scheme and subsequent recovery period.
                        </Box>
                    </Box>
                    <Box className='d-flex flex-column mt-3' style={{ gap: '0.8rem', color: '#000000' }}>
                        {drawdowns.map((drawdown, index) => (
                            <DrawdownItem
                                key={index}
                                startDate={drawdown.startDate}
                                drawdown={drawdown.drawdown}
                                duration={drawdown.duration}
                            />
                        ))}
                    </Box>
                </Box>
            </Box ></div>
    );
}

export default Drawdowns;
