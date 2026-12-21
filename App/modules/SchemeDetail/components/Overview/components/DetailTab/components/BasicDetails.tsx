'use client';

import Box from "@ui/Box/Box";
import styles from "../DetailTab.module.scss";

function BasicDetails({schemeDetails}:any) {
    //format inception date
    // --start--
    let date = new Date(schemeDetails?.inception_date);
    let formattedDate = date.toLocaleDateString('en-GB', { day: 'numeric' ,month: 'short', year: 'numeric'});

    let adate = schemeDetails?.scheme_performances?.[0]?.AUMDate;
    let AUMDate = (adate) ? adate.split(' ') : null
    let AUMformattedDate;
    if(AUMDate){
        AUMformattedDate = AUMDate[1]+' '+AUMDate[0]+' '+AUMDate[2]
    }
    
    

    var taxation = 'DEBT';
    if(schemeDetails?.scheme_category){
        if(schemeDetails?.scheme_category?.Name == 'Equity' || schemeDetails?.scheme_category?.Name == 'ELSS'){
            taxation = 'Equity'
        }else if(schemeDetails?.scheme_category?.Name == 'Hybrid'){
            if(schemeDetails?.scheme_subcategory?.Name == 'Aggressive Hybrid' || schemeDetails?.scheme_subcategory?.Name == 'Balanced Hybrid' || schemeDetails?.scheme_subcategory?.Name == 'Equity Savings' || schemeDetails?.scheme_subcategory?.Name == 'Arbitrage'){
                taxation = 'Equity'
            }
        }
    }

    var benchmarkName = '-';
    if(schemeDetails?.scheme_benchmark_mappings){
        let names = schemeDetails?.scheme_benchmark_mappings?.
        map((item:any) => item?.scheme_benchmarks_master?.benchmark_name).join(', ')     
        benchmarkName = names
    }


    return (
        <div id='basicDetails'>
            <Box
                className={`d-flex justify-content-between align-items-start`}>
                <Box className={`px-1 my-auto ${styles.performanceSlider}`}>
                    <Box
                        className={`${styles.mainText} text-uppercase fw-bold text-nowrap`}>
                        Basic Details
                    </Box>
                    <Box className="py-2">
                        <p>
                            A snapshot of important details of the scheme including
                            lock in, exit load and subscription details.
                        </p>
                    </Box>
                    <Box>
                        <div className="row row-cols-auto">
                            <div className="col mb-4">
                                <Box className={`${styles.mainCard} p-3`}>
                                    <Box className={`${styles.content} `}>
                                        <p className={`${styles.note}`}>Fund house</p>
                                        <p className={`${styles.note} ${styles.dark}`}>
                                            {schemeDetails?.amc_master?.Name}
                                        </p>
                                    </Box>
                                </Box>
                            </div>
                            <div className="col mb-4">
                                <Box className={`${styles.mainCard} p-3`}>
                                    <Box className={`${styles.content} `}>
                                        <p className={`${styles.note}`}>Inception</p>
                                        <p className={`${styles.note} ${styles.dark}`}>
                                        {formattedDate}
                                        </p>
                                    </Box>
                                </Box>
                            </div>
                            <div className="col mb-4">
                                <Box className={`${styles.mainCard} p-3`}>
                                    <Box className={`${styles.content} `}>
                                        <p className={`${styles.note}`}>Benchmark</p>
                                        <p className={`${styles.note} ${styles.dark}`}>
                                        {benchmarkName}
                                        </p>
                                    </Box>
                                </Box>
                            </div>
                            <div className="col mb-4">
                                <Box className={`${styles.mainCard} p-3`}>
                                    <Box className={`${styles.content} `}>
                                        <p className={`${styles.note}`}>AUM (000 cr.) as per {AUMformattedDate}</p>
                                        <p className={`${styles.note} ${styles.dark}`}>
                                            ₹ {Math.round(schemeDetails?.scheme_performances?.[0]?.AUM / 10000000).toLocaleString() } Cr
                                        </p>
                                    </Box>
                                </Box>
                            </div>
                            <div className="col mb-4">
                                <Box className={`${styles.mainCard} p-3`}>
                                    <Box className={`${styles.content} `}>
                                        <p className={`${styles.note}`}>Expense ratio</p>
                                        <p className={`${styles.note} ${styles.dark}`}>
                                            {schemeDetails?.net_expense_ratio}%
                                        </p>
                                    </Box>
                                </Box>
                            </div>
                            <div className="col mb-4">
                                <Box className={`${styles.mainCard} p-3`}>
                                    <Box className={`${styles.content} `}>
                                        <p className={`${styles.note}`}>Max Drawdown</p>
                                        <p className={`${styles.note} ${styles.dark}`}>
                                        {(schemeDetails?.scheme_riskratios?.[0]) ? (schemeDetails?.scheme_riskratios?.[0]?.MaxDrawdown1Yr) : 0}%
                                        </p>
                                    </Box>
                                </Box>
                            </div>
                            <div className="col mb-4">
                                <Box className={`${styles.mainCard} p-3`}>
                                    <Box className={`${styles.content} `}>
                                        <p className={`${styles.note}`}>Lock in</p>
                                        <p className={`${styles.note} ${styles.dark}`}>
                                        {(schemeDetails?.exit_load) ? schemeDetails?.exit_load : 'Not Lock in'} 
                                        </p>
                                    </Box>
                                </Box>
                            </div>
                            <div className="col mb-4">
                                <Box className={`${styles.mainCard} p-3`}>
                                    <Box className={`${styles.content} `}>
                                        <p className={`${styles.note}`}>Taxation</p>
                                        <p className={`${styles.note} ${styles.dark}`}>
                                        {taxation}
                                        </p>
                                    </Box>
                                </Box>
                            </div>
                            <div className="col mb-4">
                                <Box className={`${styles.mainCard} p-3`}>
                                    <Box className={`${styles.content} `}>
                                        <p className={`${styles.note}`}>Exit Load</p>
                                        <p className={`${styles.note} ${styles.dark}`}>
                                           {(schemeDetails?.exit_load) ? schemeDetails?.exit_load : '-'}
                                        </p>
                                    </Box>
                                </Box>
                            </div>
                            <div className="col mb-4">
                                <Box className={`${styles.mainCard} p-3`}>
                                    <Box className={`${styles.content} `}>
                                        <p className={`${styles.note}`}>Min. Investment</p>
                                        <p className={`${styles.note} ${styles.dark}`}>
                                        ₹ {(schemeDetails?.bse_lumpsum_params) ? Number(schemeDetails?.bse_lumpsum_params?.[0]?.minimum_purchase_amount).toLocaleString() : 0}
                                        </p>
                                    </Box>
                                </Box>
                            </div>
                            <div className="col mb-4">
                                <Box className={`${styles.mainCard} p-3`}>
                                    <Box className={`${styles.content} `}>
                                        <p className={`${styles.note}`}>Min. Addl Investment
                                        </p>
                                        <p className={`${styles.note} ${styles.dark}`}>
                                        ₹ {(schemeDetails?.bse_lumpsum_params) ? Number(schemeDetails?.bse_lumpsum_params?.[0]?.additional_purchase_amount).toLocaleString() : 0}
                                        </p>
                                    </Box>
                                </Box>
                            </div>
                            <div className="col mb-4">
                                <Box className={`${styles.mainCard} p-3`}>
                                    <Box className={`${styles.content} `}>
                                        <p className={`${styles.note}`}>
                                            Min. SIP Investment
                                        </p>
                                        <p className={`${styles.note} ${styles.dark}`}>
                                            ₹ {(schemeDetails?.bse_lumpsum_params) ? Number(schemeDetails?.bse_sip_params?.[0]?.min_installment_amount).toLocaleString() : 0}
                                        </p>
                                    </Box>
                                </Box>
                            </div>
                            <div className="col mb-4">
                                <Box className={`${styles.mainCard} p-3`}>
                                    <Box className={`${styles.content} `}>
                                        <p className={`${styles.note}`}>
                                        Min. Withdrawal
                                        </p>
                                        <p className={`${styles.note} ${styles.dark}`}>
                                        ₹ {(schemeDetails?.bse_lumpsum_params) ? schemeDetails?.bse_lumpsum_params?.[0]?.minimum_redemption_amount / schemeDetails?.bse_lumpsum_params?.[0]?.minimum_redemption_qty : 0}
                                        </p>
                                    </Box>
                                </Box>
                            </div>
                        </div>
                    </Box>
                </Box>
            </Box>
        </div>
    );
}

export default BasicDetails;
