import React, { useContext, useEffect, useState } from "react";
import { USER_DATA, WEB_URL } from "@App/utils/constants";
import { MdArrowDropUp } from "react-icons/md";
import Box from "@ui/Box/Box";
import { GiHamburgerMenu } from "react-icons/gi";
import style from "./Header.module.scss";
import Link from "next/link";
import { useRouter } from "next/router";
import { HiUser } from "react-icons/hi";
import { getLS } from "@App/utils/helpers";
//import Link from "https://unpkg.com/open-props@1.6.17/easings.min.css";

import { IoIosNotificationsOutline, IoMdArrowDropdown } from "react-icons/io";
import { FaUser, FaUserTie } from "react-icons/fa";
import { BsCart2 } from "react-icons/bs";
// import AccountContext from "@App/contexts/AccountContext.tsx/Account.context";
import Person from "@App/icons/Person";
import useSharedStore from "../store";



const Header = ({ isopen, setIsOpen }: any) => {
  const [isselect, setIsSelect] = useState(false);
  const [cartCounter, setCartCounter] = useState(0);
  // const { cartCounter, setCartCounter } = useContext<any>(AccountContext);
  const [userObj, setUserObj] = useState<any>({});
  const { setIsAuthenticated } = useSharedStore();


  const router = useRouter();
  const DropDownSelect = () => {
    if (!isselect) {
      setIsSelect(true);
    } else {
      setIsSelect(false);
    }
  };
  const OpenDrawer = () => {
    if (!isopen) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.clear();
    router.push("/");
  };

  const changePassword = () => {
    router.push("/ChangePassword");
  }


  const callCartCount = async () => {
    setCartCounter(1)//call cart count api and set the count in context
  }

  useEffect(() => {
    const user_data = getLS(USER_DATA);
    if (user_data && Object.keys(user_data).length) {
      setUserObj(user_data?.user);
    }

    callCartCount()
  }, []);

  return (
    <>
      <Box
        className={`container-fluid mx-0 px-0 mb-0 navbar navbar-expand-lg ${style.mainHeaderBox} py-0`}
      >
        <Box className={`row ms-0  ${style.HeaderStyle}`}>
          <div className="col-12  py-2--">
            <div className="row justify-content-between align-items-center ">
              {isopen ? (
                <div
                  className={`col d-flex justify-content-lg-start justify-content-start gap-2`}
                >
                  <span className="d-md-none d-lg-block" onClick={OpenDrawer}>
                    <GiHamburgerMenu
                      className={`d-md-inline-block ${style.ToggleMenu}`}
                    />
                  </span>
                  {/* <img
                    className={`${style.logoSmall}`}
                    src={`${WEB_URL}/OceanFinvestLogoSmall.png`}
                    alt="logo"
                  /> */}
                  <span className={`${style.userName} d-flex  gap-2`}>
                    <Box className={`${style.userProfileBox}`}>
                      {/* <FaUser
                        color="#c09335"
                        // color="#9dcffb"
                        className={`${style.userIconBox}`}
                      /> */}
                      <img
                        className={` ${style.userIconBox} mx-auto`}
                        src={`${WEB_URL}/user.png`}
                        alt="user"
                      />
                    </Box>
                    <Box>
                      <span>{userObj?.name}</span>
                      <Box className={`${style.userMember} text-start`}>
                        Member
                      </Box>
                    </Box>
                  </span>
                </div>
              ) : (
                <div
                  className={`col justify-content-lg-start justify-content-start  d-flex gap-2 order-1`}
                >
                  <span className="" onClick={OpenDrawer}>
                    <GiHamburgerMenu className={`${style.ToggleMenu}`} />
                  </span>
                  <span
                    className={`${style.userName} d-lg-none d-block d-flex gap-2`}
                  >
                    <Box className={`${style.userProfileBox}`}>
                      {/* <FaUser
                        color="#c09335"
                        className={`${style.userIconBox}`}
                      /> */}
                      <img
                        className={` ${style.userIcon} mx-auto`}
                        src={`${WEB_URL}/user.png`}
                        alt="user"
                      />
                    </Box>
                    <Box>
                      <span>{userObj?.name}</span>
                      <Box className={`${style.userMember} text-start`}>
                        Member
                      </Box>
                    </Box>
                  </span>
                </div>
              )}

              <Box className="col-12 col-sm-auto col-lg-auto justify-content-lg-end justify-content-start d-flex  gap-2 order-3 order-sm-2 py-2" style={{ backgroundColor: "rgba(255,255,255,0)" }}>
                <Box className={`card ${style.userProfil}`}>
                  <Box className=" d-flex  gap-2">
                    <Box className="my-auto me-2">
                      {/* <FaUserTie size="30px" color="#9dcffb" /> */}
                      <Person size="30" />
                    </Box>
                    <Box>
                      <Box className={`${style.userDetail}  py-0 `}>
                        {/* {Object.keys(userObj).length ? userObj?.name : ""} */}
                        inXits Team
                      </Box>
                      <Box className={`${style.userDetail}  py-0 pe-2`}>
                        {/* {Object.keys(userObj).length ? userObj?.mobile : ""}{" "} */}
                        +919624161777
                        <span className={`${style.borderLine}`}>|</span>{" "}
                        {/* {Object.keys(userObj).length ? userObj?.email : ""} */}
                        branding.inxits@gmail.com
                      </Box>
                    </Box>
                  </Box>
                </Box>
              </Box>
              <Box className="col-6 col-sm-auto col-lg-auto justify-content-lg-end justify-content-end d-flex  gap-2 order-2 order-sm-3 py-3">
                <Link href="/MyCart">
                  <Box className={`my-auto ${style.userDiv}`} anim="glow">
                    <BsCart2 size="24px" color="#FFF" />
                    <span className={`badge ${style.cartCount} `}>
                      <span>{cartCounter ? cartCounter : 0}</span>
                    </span>
                  </Box>
                </Link>
                {/* <Box className={`my-auto ${style.userDiv}`}>
                  <IoIosNotificationsOutline size="24px" color="#FFF" />
                  <span className={`badge ${style.notificationCount} `}>
                    <span></span>
                  </span>
                </Box> */}
                <Box
                  className={`my-auto pe-2 ${style.userDiv}`}
                  onClick={DropDownSelect}
                >
                  <HiUser
                    size="24px"
                    color="#FFF"
                    className={`${style.userIcon} mb-1`}
                  />
                  {!isselect ? (
                    <IoMdArrowDropdown
                      className={`${style.userDropdownIcon} `}
                    />
                  ) : (
                    <MdArrowDropUp className={`${style.userDropdownIcon} `} />
                  )}
                  {!isselect ? (
                    ""
                  ) : (
                    <Box className={`mt-2 ${style.DropDownStyle}`}>
                      <li onClick={changePassword} className={`${style.ListStyle} p-2--`}>
                        <button className={style.DDBtn}>Change&nbsp;Password</button>
                      </li>
                      <li onClick={logout} className={`${style.ListStyle} p-2--`}>
                        <button className={style.DDBtn}>
                          Logout
                        </button>
                      </li>
                    </Box>
                  )}
                </Box>
              </Box>
            </div>
          </div>
        </Box>
      </Box>
    </>
  );
};

export default Header;
