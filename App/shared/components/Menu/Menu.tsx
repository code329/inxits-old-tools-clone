import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import styles from "./Menu.module.scss";
import { IoMdStar } from "react-icons/io";
import { HiOutlineCheckCircle } from "react-icons/hi";
import Box from "@App/icons/Box";
import style from "./Menu.module.scss";
import { Button } from "@ui/Button/Button";
import { CgFormatLineHeight } from "react-icons/cg";
const Menu = ({ setHeader }: any) => {
  const [isOpen, setIsOpen] = useState(false);
  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const headerArray = [
    {
      header: 'AUM (000 cr.)', visible: true, subHeader: []
    },
    {
      header: 'Short term Return', visible: false, subHeader: [{
        header: '1mth', visible: false, fieldName: 'Return1mth'
      }, {
        header: '3mth', visible: false, fieldName: 'Return3mth'
      }, {
        header: '5mth', visible: false, fieldName: 'Return6mth'
      }]
    },
    {
      header: 'Long term Return', visible: true, subHeader: [{
        header: '1y', visible: true, fieldName: 'Return1yr', calculateFieldName: 'CategoryAvgReturn1yr'
      }, {
        header: '3y', visible: true, fieldName: 'Returns3yr', calculateFieldName: 'CategoryAvgReturns3yr'
      }, {
        header: '5y', visible: true, fieldName: 'Returns5yr', calculateFieldName: 'CategoryAvgReturns5yr'
      },
      {
        header: '10y', visible: false, fieldName: 'Returns10yr', calculateFieldName: 'CategoryAvgReturns10yr'
      }]
    },
    {
      header: 'Volatility', visible: true, subHeader: [{
        header: '1y', visible: true, fieldName: 'StandardDeviation1Yr'
      }, {
        header: '3y', visible: true, fieldName: 'StandardDeviation3Yr'
      }, {
        header: '5y', visible: true, fieldName: 'StandardDeviation5Yr'
      }]
    },
    {
      header: 'Risk', visible: true, subHeader: [{
        header: '1y', visible: true, fieldName: 'SharpeRatio1Yr'
      }, {
        header: '3y', visible: true, fieldName: 'SharpeRatio3Yr'
      }, {
        header: '5y', visible: true, fieldName: 'SharpeRatio5Yr'
      }]
    },

  ]
  let [headerLists, setHeaderLists] = useState(headerArray)

  useEffect(() => {
    setHeader(headerLists)
  }, []);


  const onChangeHeader = (event: any, i: number, j?: any) => {

    if (j > -1) {
      headerLists = headerLists.map((item, index) => {
        return {
          ...item, subHeader: item.subHeader.map((row, rowIndex) =>
            index === i && rowIndex === j ? { ...row, visible: !row.visible } : { ...row, visible: row.visible }
          )
        }
      }

      );

      const getUncheckData = headerLists[i].subHeader.filter(item => !item.visible)
      if (headerLists[i].subHeader.length == getUncheckData.length) {
        headerLists[i].visible = false
      } else {
        headerLists[i].visible = true

      }


    } else {

      headerLists = headerLists.map((item, index) =>
        index === i ? { ...item, visible: !item.visible } : { ...item, visible: item.visible }
      );
      headerLists[i].subHeader.forEach(sub => sub.visible = event?.target?.checked);

    }
    setHeader(headerLists)
    setHeaderLists(headerLists)
  }




  return (
    <div className={styles.menu}>
      <Button
        className={styles.menuButton}
        size={"md"}
        rounded
        type="button"
        onClick={toggleMenu}
      // Validate for third screen question
      >
        Column
        <span className={`${style.btnRightIcon} px-4- py-2-`}>
          <CgFormatLineHeight />
        </span>
      </Button>
      {isOpen && (
        <div className="position-relative">
        <div className={styles.navFilter}>
          <ul className={styles.navListFilter}>
            {

              headerLists.map((item: any, i: number) => {
                return (
                  <>
                    <li className={`${headerLists[i].subHeader.length ? styles.columnMenuTitle : styles.navItemFilter}`}>
                      <div className="form-check">

                        <input className="btn-check" type="checkbox" name={item.header} id={`patrent-checkbox-${i}`} checked={item.visible} onChange={(e) => { onChangeHeader(e, i) }} />
                        {/* <label className={`${style.iconColorGray}`} htmlFor={`${i}`}>
                          {item.header}
                        </label> */}
                        <label htmlFor={`patrent-checkbox-${i}`}>
                          <HiOutlineCheckCircle className={`${item.visible === true ? style.iconColorGreen : style.iconColorGray}`} />
                          &nbsp;{item.header}
                        </label>
                      </div>
                    </li>
                    {item.subHeader.length > 0 && (
                      item.subHeader.map((row: any, j: number) => {
                        return (
                          <li className={`${styles.navItemFilter}`}>

                            < div className="form-check" >

                              <input className="btn-check" name={row.header} type="checkbox" id={`checkbox-${i}${j}`} checked={row?.visible} onChange={(e) => { onChangeHeader(e, i, j) }} />
                              {/* <label className="form-check-label" htmlFor={`${i}${j}`}>
                                {row.header}
                              </label> */}
                              <label htmlFor={`checkbox-${i}${j}`}>
                                <HiOutlineCheckCircle className={`${row.visible === true ? style.iconColorGreen : style.iconColorGray}`} />
                                &nbsp; {row.header}
                              </label>
                            </div >
                          </li>
                        )

                      })

                    )}
                  </>


                )
              })
            }
          </ul >
        </div>
        </div>
      )
      }
    </div >
  );
};

export default Menu;
