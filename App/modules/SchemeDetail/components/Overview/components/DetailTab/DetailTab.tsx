'use client';

import * as Tabs from "@radix-ui/react-tabs";
import Box from "@ui/Box/Box";
// import styles from "../../../../SchemeDetail.module.scss";
import { useState } from 'react';
import styles from "./DetailTab.module.scss";
import BasicDetails from "./components/BasicDetails";
import Manager from "./components/Manager";

export default function DetailTab({schemeDetails,managers}:any) {

  
  const [selectedTab, setSelectedTab] = useState('basicDetails');


  const scrollToSection = (sectionId: string) => {
    const section = document.getElementById(sectionId);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  
  
  return (
    <Tabs.Root defaultValue="basicDetails">
      <Box className={`d-flex flex-column${styles.brCard}`}>
        <Box className={`${styles.TabsRoot}`} style={{ width: '116px', marginTop: '22px' }}>
          <Box className={`${styles.Navigation}`}>
            <Box
              className={`${styles.Tab} ${selectedTab === 'basicDetails' ? styles.TabActive : ''}`}
              onClick={() => {
                setSelectedTab('basicDetails');
                scrollToSection('basicDetails');
              }}
            >
              Basic Details
            </Box>
            <Box
              className={`${styles.Tab} ${selectedTab === 'manager' ? styles.TabActive : ''}`}
              onClick={() => {
                setSelectedTab('manager');
                scrollToSection('manager');
              }}
            >
              Managers
            </Box>
       
          </Box>
        </Box>
        <Box className={`${styles.schemeTabContent} col align-items-start bg-white- border- border-white rounded-3 py-3 px-3`}>
          <Box className="col">
            <BasicDetails schemeDetails={schemeDetails}/>
            {/* <Manager managers={managers}/> */}
            {/* <Objective /> */}
          </Box>
        </Box>
      </Box>
    </Tabs.Root>
  );
}
