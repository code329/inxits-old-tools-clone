import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDownIcon } from "@radix-ui/react-icons";
import Box from "@ui/Box/Box";
import { Button } from "@ui/Button/Button";
import { SERVER_FILE_PATH } from "@App/utils/constants";
import Image from "next/image";
import styles from "./Accordian.module.scss";
import emplogo from "/public/tableimage/employee.png";

export default function Accordian({ finalObj }: any) {

  console.log(finalObj,'obj');
  
  const getLogopath = (logo: any) => {
    return `${SERVER_FILE_PATH}/amc_logo/${logo}`;
  };
  
  const startDateFormat = (date: any) => {
    let indate = new Date(date);
    let startDate = indate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    return startDate
  }

  return (
    <>
      <Accordion.Root
        type="single"
        collapsible
        defaultValue="item-1"
      >

        {/* for (var i=0; i<finalobj.managersNameArray.length; i++) {   */}
        {finalObj?.map((item: any, index: number) => (
          <Accordion.Item value={`item-${index}`} className={`${styles.AccordionItem} mb-2`}>
            <Accordion.Header>
              <Accordion.Trigger className={`${styles.AccordionTrigger}`}>
                <Box className="d-flex gap-2 align-items-center justify-content-center">
                  <Box>
                    <Image
                      src={emplogo}
                      alt="logo"
                      width={25}
                      height={25}
                      className={`${styles.imgSize} object-fit-contain`}
                      objectFit="cover"
                    />
                  </Box>
                  <Box className={`${styles.content} `}>
                    <p className={`${styles.note} ${styles.dark} pb-2`}>
                      {item?.manager_name}
                    </p>
                    <p className={`${styles.note}`}>{startDateFormat(item?.startdate)} - Present</p>
                  </Box>
                </Box>
                <Box
                  className={`${styles.accordianSlider} ${styles.AccordionChevron}`}>
                  <Button className={`${styles.sliderButton} m-0 p-0`} onClick={() => { }}>
                    <ChevronDownIcon />
                  </Button>
                </Box>
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content className={`${styles.AccordionContent}`}>
              <Box className="row">
                <Box className="col pb-3">
                  <Box className={`${styles.content} px-3 mt-3`}>
                    <p className={`${styles.note} ${styles.dark} pb-2 fw-bold`}>
                      Education
                    </p>
                    <Box>
                      <p className={`${styles.note}`}>
                        {item?.manager_education}
                      </p>
                    </Box>
                  </Box>
                  <Box className={`${styles.content} px-3 mt-3`}>
                    {
                      (item?.manager_biography) ? (
                        <>
                          <p className={`${styles.note} ${styles.dark} pb-2 fw-bold`}>
                            Past Experience
                          </p>
                          <Box>
                            <p className={`${styles.note}`}>
                              {item?.manager_biography}
                            </p>
                          </Box>
                        </>) : <>
                      </>
                    }

                  </Box>
                </Box>
              
              </Box>
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    </>
  );
};

