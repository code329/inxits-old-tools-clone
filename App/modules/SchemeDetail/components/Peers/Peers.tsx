'use client';

import * as Tabs from "@radix-ui/react-tabs";
import DialogModal from '@ui/AlertDialog/ModalDialog';
import Box from "@ui/Box/Box";
import Text from "@ui/Text/Text";
import { getSchemelist } from '@App/api/scheme';
import { ConfigProvider, Segmented } from 'antd';
import Router, { useRouter } from 'next/router';
import React, { useState } from 'react';
import BenchMark from './BenchMark';
import styles from './Peers.module.scss';


export default function Peers({schemeDetails}:any) {
    
    const router = useRouter()
    // let [selectCategory, setSelectCategory] = useState<any>(router.query.selectCategory ||1);
    // let [selectSubCategory, setSelectSubCategory] = useState<any>(router.query.selectSubCategory || []);
    let selectCategory = router?.query?.selectCategory || schemeDetails?.categoryid
    let isin = router?.query?.isin || schemeDetails?.schemeISIN
    let benchmark_id = router?.query?.benchmark_id || schemeDetails?.benchmark_id
    let selectSubCategory: any = router?.query?.selectSubCategory || [schemeDetails?.subcategory_id]
    let [payload, setPayload] = useState<any>({selectCategory:selectCategory,selectSubCategory:JSON.parse(selectSubCategory)})
    let [schemeData, setSchemeData] = useState([]);
    let [schemeISIN, setschemeISIN] = useState<any>([]);
    let [checkbox, setCheckbox] = useState<any>('Category');

    const [selectedTab, setSelectedTab] = useState('category');
    const [showModal, setShowModal] = useState(false);

    

    const handleCompare = (schemeISIN:any) => {
        
        if(schemeISIN.length !== 2){
            setShowModal(true)
        }else{
            Router.push({ pathname: '/PortfolioOverlap', query:  {schemeISIN:JSON.stringify(schemeISIN)}});
        }
      };

      const handleCategory = (value:any) => {
        let f = {}
        setCheckbox(value)
        if(value == 'Category'){
           f =  {selectCategory:selectCategory,selectSubCategory:JSON.parse(selectSubCategory)}
        }else{
            f =  {benchmark_id:benchmark_id}
        }

        getSchemeData(f)
        
      };

      
    const getSchemeData = async (value:any) => {
        try {
          const data = await getSchemelist(value);
          if (data.data) {
            const updatedSchemes = data?.data?.data?.rows.filter((SchemeSelect: { schemeISIN: any; }) => SchemeSelect.schemeISIN == isin);
            const updatedSchemes1 = data?.data?.data?.rows.filter((SchemeSelect: { schemeISIN: any; }) => SchemeSelect.schemeISIN !== isin);
            updatedSchemes1[0] = updatedSchemes[0]
            setSchemeData(updatedSchemes1);
            
          }
        } catch (error) {
        }
      };
    React.useEffect(() => {
        getSchemeData(payload)
      }, []);


    return (
        <Box className={styles.peer}>
            <Box className={`d-flex flex-column ${styles.brCard}`}>
                <Box className={styles.headingDetails}>
                    <Box className={styles.customText}>Peer Analysis</Box>
                    {/* <Box className={styles.summaryData}>Compare how this scheme fares with other schemes in the category</Box> */}
                    <Box className={styles.summaryData}>Compare how this scheme fares with other schemes in the category or with other schemes tracking the same benchmark (switch tabs)</Box>
                </Box>
            </Box>
            <Box>
                <Box className='d-flex justify-content-between mt-3'>
                    <Box className={styles.peerText}>
                        {checkbox =='Category'? `Funds in ${schemeDetails?.scheme_category?.Name}: ${schemeDetails?.scheme_subcategory?.Name}` : `Benchmark : ${schemeDetails?.scheme_benchmark?.benchmark_name}`}
                        </Box>
                    
                    
                <Box className='d-flex justify-content-between'>
                <Box>
                <ConfigProvider
                    theme={{
                        components: {
                        Segmented: {
                            /* here is your component tokens */
                            trackBg: "rgba(0,0,0,0.2)",
                            itemColor: "rgba(255,255,255,0.7)",
                            itemHoverColor: "rgba(255,255,255,1)",
                            itemSelectedBg: "#067593",
                            itemSelectedColor: "#ffffff"
                        },
                        },
                    }}
                    >
                    <Segmented<string>
                        options={['Category', 'Benchmark']}
                        // onClick={(value)=>handleCategory(value)}
                        onChange={(value) => {
                            handleCategory(value)
                        }}
                    />
                    </ConfigProvider>
                    </Box>
                    <Box className="ms-3">
                    <Tabs.Root value={selectedTab} onValueChange={setSelectedTab}>
                        <Tabs.List className={styles.TabsList} aria-label='Peer'>
                         
                            <Tabs.Trigger className={styles.TabsTrigger} value="compare"
                            onClick={()=>handleCompare(schemeISIN)}>
                                Compare
                            </Tabs.Trigger>
                        </Tabs.List>
                    </Tabs.Root>
                    </Box>
                    </Box>
                </Box>
                <Box className='mt-3'>
                    <BenchMark schemeData={schemeData} setschemeISIN={setschemeISIN} checkbox={checkbox}/>
                </Box>
            </Box>

            <DialogModal
                open={showModal}
                setOpen={setShowModal}
                css={{
                    "@bp0": { width: "70%" },
                    "@bp1": { width: "30%" },
                    "@bp2": { width: "80%" },
                    "@bp3": { width: "30%" },
                }}>
                <Box className={`${styles.mainCard} p-3`}>
                    <Text size={"h4"} color={"white"} transform={"uppercase"} weight={"semibold"}>
                    You must select 2 schemes 
                    </Text>
                    <Box className={`${styles.bb} py-2`}></Box>
                    
                </Box>
            </DialogModal>
        </Box >
    );
}
