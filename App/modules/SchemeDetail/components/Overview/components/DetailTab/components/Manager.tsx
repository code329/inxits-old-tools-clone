'use client';

import Box from "@ui/Box/Box";
import styles from "../DetailTab.module.scss";
import Accordian from "./Accordian";

function Manager({managers}:any) {
    // let managersNameArray:any = []
    // let managersDateArray:any = []
    // let managersEduArray:any = []
    // let managersBioArray:any = []
    // let finalEdu:any = []

    // if(managers.length > 0){
    //     // let managerArr = managers[0]

        
    //     let mNames = (managers[0]) ? (managers[0].manager_name).split(';') : null
    //     if(mNames && mNames.length > 0){
          
    //         let managerNames = mNames.filter(function (el:any) {
    //             if(el && el != null){
    //                 managersNameArray.push(el)
    //             }
    //         });
    //     }

      
    //     let mDates = (managers[0].manager_startdate) ? (managers[0].manager_startdate).split(';') : null        
    //     if(mDates && mDates.length > 0){
    //         let managerDates = mDates.filter(function (el:any) {
    //             if(el && el != null){
       
    //                 managersDateArray.push(el)
    //             }
    //         });
    //     }

    //     let mbio = (managers[0].manager_biography) ? (managers[0].manager_biography).split(';') : null        
    //     if(mbio && mbio.length > 0){
    //         let managerDates = mbio.filter(function (el:any) {
    //             if(el && el != null){
    //                 managersBioArray.push(el)
    //             }
    //         });
    //     }

    //     let medu = (managers[0].manager_education) ? (managers[0].manager_education).split(';') : null        
    //     if(medu && medu.length > 0){
    //         let x = medu.filter(function (el:any) {
    //             if(el && el != null){
    //                 managersEduArray.push(el)
    //             }
    //         });
    //     }

    //     let educationArr:any = []
    //     for(let i=0; i<managersEduArray.length; i++){
    //         for(let j=0; j<managersNameArray.length; j++){
    //             let str = managersEduArray[i];
    //             if(str.includes(managersNameArray[j])){
    //                 let edu = managersEduArray[i].split('--')
    //                 educationArr.push(edu)
    //             }
    //         }
    //     }

    //     let removeduplicate:any= []
    //     let stringConcate:any
    //     if(educationArr.length > 0){
    //         for(let i =0; i<educationArr.length; i++){
    //             if(removeduplicate.includes(educationArr[i][0])){
    //                 let str = ','+educationArr[i][1]
    //                 let s = stringConcate.concat(str)
    //                 finalEdu.pop()
    //                 finalEdu.push(s)
    //             }else{
    //                 removeduplicate.push(educationArr[i][0])
    //                 stringConcate = educationArr[i][1]
    //                 finalEdu.push(stringConcate)
    //             }
    //         }
    //     }
                
    // }

    // let finalObj = {
    //     managersNameArray : managersNameArray,
    //     managersDateArray : managersDateArray,
    //     managersEduArray : finalEdu,
    //     managersBioArray : managersBioArray
    // }

    return (
        <div id='manager'>
            {/* <Box className={`d-flex justify-content-between align-items-start mt-5`}> */}
                <Box className={`px-1 my-auto ${styles.accordianTabs}`}>
                    <Box
                        className={`${styles.mainText} fw-bold text-nowrap`}>
                        Managers
                    </Box>
                    <Box className="py-2">
                        <p>
                            Check out the details of the fund managers along with
                            other schemes managed by these managers
                        </p>
                    </Box>
                    <Accordian finalObj={managers}/>
                </Box>
            {/* </Box> */}
        </div>
    );
}

export default Manager;
