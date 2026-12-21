import React, { useState, useEffect } from "react";
import { USER_DATA, WEB_URL } from "@App/utils/constants";
import Box from "@ui/Box/Box";
import style from "./SidebarNew.module.scss";
import { useRouter } from "next/router";
import useSharedStore from "../store";
import Header from "../Header/Header";
import HeaderWL from "../Header/HeaderWL";
import { GiBullseye, GiHamburgerMenu, GiStairsGoal } from "react-icons/gi";
import {
  MdContactPage,
  MdDashboard,
  MdOutlineArrowDropDown,
  MdOutlineArrowDropUp,
} from "react-icons/md";
import { getLS } from "@App/utils/helpers";
import {
  FaBlog,
  FaCircleDollarToSlot,
  FaPersonCircleQuestion,
} from "react-icons/fa6";
import { BsFillFolderFill, BsFillQuestionSquareFill } from "react-icons/bs";
import { BiSolidUserDetail } from "react-icons/bi";
type WithChildren<T = {}> = T & { children?: React.ReactNode };

type ChildrenProps = WithChildren<{
  isopen: Boolean;
  setIsOpen: (payload: boolean) => void;
}>;

const Sidebar = ({ isopen, setIsOpen, children }: ChildrenProps) => {
  const { submenuOpen, setSubMenuOpen, setSubMenuId, submenuId, isAuthenticated, setIsAuthenticated } =
    useSharedStore();
  const [userObj, setUserObj] = useState<any>({});
  const router = useRouter();
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  useEffect(() => {
    const user_data = getLS(USER_DATA);
    if (user_data != undefined) {
      setUserObj(user_data?.user);
      setIsAuthenticated(true);
    }
  }, []);

  //Add  Sidebar routes here with images and text
  const sidebarLinks = [
    {
      text: "Funds in Focus",
      path: "/FundsInFocus",
      image: "fund.png",
      icon: "FundsInFocus",
    },
    {
      text: "Fund Picker",
      path: "/Explore",
      image: "invest2.png",
      icon: "Invest"
    },
    {
      text: "Contact Us",
      path: "/ContactUs",
      image: "telephone.png",
      icon: "ContactUs",
    },
  ];

  const handleSidebarItemClick = (path: any) => {
    router.push(path); // Navigate to the clicked route
  };

  const handleSidebarSubMenuItemClick = (path: any) => {
    router.push(path);
  };

  //used to get icon for current menu
  const getIconForMenu = (icon: any) => {
    try {
      if (!icon) return <MdDashboard></MdDashboard>;

      let response;

      switch (icon) {
        case "Dashboard":
          response = <MdDashboard></MdDashboard>;
          break;
        case "FundsInFocus":
          response = <GiBullseye></GiBullseye>;
          break;
        case "GoalPlanning":
          response = <GiStairsGoal></GiStairsGoal>;
          break;
        case "Invest":
          response = <FaCircleDollarToSlot></FaCircleDollarToSlot>;
          break;
        case "AskMe":
          response = <FaPersonCircleQuestion></FaPersonCircleQuestion>;
          break;
        case "Portfolio":
          response = <BsFillFolderFill></BsFillFolderFill>;
          break;
        case "Profile":
          response = <BiSolidUserDetail></BiSolidUserDetail>;
          break;
        case "Blogs":
          response = <FaBlog></FaBlog>;
          break;
        case "FAQ":
          response = <BsFillQuestionSquareFill></BsFillQuestionSquareFill>;
          break;
        case "ContactUs":
          response = <MdContactPage></MdContactPage>;
          break;
      }

      return response;
    } catch { }
  };

  useEffect(() => {
    const currentSubmenu: any = sidebarLinks.find((item) => {
      // if (item?.subroutes) {
      //   return item?.subroutes.some((subitem: any) => {
      //     return router.pathname.includes(subitem.path);
      //   });
      // }//Commented Temporarily - For GoLive on 18062025
      return false;
    });

    if (currentSubmenu) {
      setSubMenuId(currentSubmenu?.text);
      setSubMenuOpen(currentSubmenu);
    } else {
      setSubMenuOpen(false);
    }
  }, [router.pathname]);

  const OpenDrawer = () => {
    if (!isopen) {
      // @ts-ignore
      setIsOpen(true);
    } else {
      // @ts-ignore
      setIsOpen(false);
    }
  };

  const toggleSubMenu = (item: any) => {
    setSubMenuOpen(item);
    if (submenuOpen?.text === item?.text) {
      setSubMenuOpen(false);
    } else {
      setSubMenuOpen(submenuOpen === item ? null : item);
    }
  };

  useEffect(() => {
    const user_data = getLS(USER_DATA);

    if (user_data != undefined) {
      setUserObj(user_data?.user);
    }
  }, []);

  const customStyles = `
  /* Essential: Make html and body fill the viewport */
body{
  min-height: 100vh; /* Ensures the body takes up at least the full viewport height */
}
`;

  return (
    <>
      <style>{customStyles}</style>
      {isAuthenticated ?
        (<>
          {isopen ? (
            <Box className={`${style.mainSidebarBox} container-fluid px-0`}>
              {/* 1st small*/}
              <Box className={`row g-0`}>
                <Box className={`col col-auto px-0 ${style.closeSidebar}`}>
                  <Box className={`d-md-block ${style.sidebarCloseMenu}`}>
                    <span
                      className={`${style.hamburgerIcon} d-lg-none`}
                      onClick={OpenDrawer}
                    >
                      <GiHamburgerMenu
                        className={`d-md-inline-block ${style.ToggleMenu}`}
                      />
                    </span>
                    <Box className={`text-center `}>
                      <Box className={`pt-3 ${style.LogoFrame}`}>
                        <img
                          className={`${style.LogoSmall}`}
                          // src={`${WEB_URL}/OceanFinvestLogoSmall.png`}
                          src={`${WEB_URL}/logo.png`}
                          alt="logo"
                          // onClick={() => router.push("/DashboardPage")}
                          onClick={() => router.push("/FundsInFocus")}
                        />
                      </Box>
                    </Box>
                    <Box className={`col-12  ${style.sidebarDivSmall}`}>
                      {sidebarLinks.map((item: any) => {
                        return (
                          <>
                            <Box
                              // onClick={() => handleSidebarItemClick(item?.path)}
                              onClick={() => {
                                setSubMenuId(item?.text);
                                item?.subroutes
                                  ? toggleSubMenu(item)
                                  : handleSidebarSubMenuItemClick(item?.path);
                              }}
                              // style={
                              //   router.pathname.includes(item?.path)
                              //     ? { color: "#c00808" }
                              //     : { color: "#202020" }
                              // }
                              className={`row align-items-center justify-content-center pt-2 ${style.sidebarBox} ${router.pathname.includes(item?.path) ? style.active : style.inactive}`}
                            >
                              <Box className="mx-auto text-center">
                                <Box className={`${style.sidebarMenuIconSmall}`} onMouseEnter={() => setHoveredItem(item.text)} onMouseLeave={() => setHoveredItem(null)}>
                                  {/* <img
                                src={`${WEB_URL}/${item?.image}`}
                                alt="Dashboard"
                              /> */}
                                  {getIconForMenu(item?.icon)}
                                  {hoveredItem === item.text && (
                                    <Box className={`${style.tooltip}`}>{item?.text}</Box>
                                  )}
                                  <Box className={`mx-auto text-center ${style.arrowholder}`}>
                                    {item?.subroutes &&
                                      submenuOpen &&
                                      submenuId === item.text ? (
                                      <>
                                        <Box className={`my-auto mt-3 ps-2 `}>
                                          <MdOutlineArrowDropUp
                                            size="20px"
                                            className={`${style.arrowDropdownCloseSidebar}`}
                                          />
                                        </Box>
                                      </>
                                    ) : (
                                      item?.subroutes && (
                                        <Box className={` my-auto mt-3 ps-2`}>
                                          <MdOutlineArrowDropDown
                                            size="20px"
                                            className={`${style.arrowDropdownCloseSidebar}`}
                                          />
                                        </Box>
                                      )
                                    )}
                                  </Box>{" "}
                                </Box>
                              </Box>
                              <Box
                                className={`${style.sidebarMenuOptionSmall} mt-1 justify-content-center mx-auto   text-center`}
                              >
                                {/* {item?.text} */}
                                {/* {getIconForMenu(item?.icon)} */}
                                {/* {hoveredItem === item.text && (
                            <Box className={`${style.tooltip}`}>{item?.text}</Box>
                            )} */}

                              </Box>
                            </Box>
                            <Box
                              className={`${style.sidebarMenuOptionSmall} my-0 pb-2 gx-0 justify-content-center mx-auto text-center`}
                            >
                              {item.subroutes &&
                                submenuOpen &&
                                submenuId === item.text && (
                                  // <Box className={`${style.sidebarCloseSub} `}>
                                  <Box className={`${style.submenuClose} pb-2`}>
                                    {item?.subroutes?.map((list: any) => {
                                      return (
                                        <Box
                                          className={` ${!submenuOpen
                                            ? style.sidebarSubMenuOpen
                                            : style.sidebarSubMenuClosed
                                            } py-1  ${router.pathname.includes(item?.path) ? style.active : style.inactive}`}
                                          onClick={() =>
                                            handleSidebarSubMenuItemClick(
                                              list?.path
                                            )
                                          }
                                        // style={
                                        //   router.pathname.includes(list?.path)
                                        //     ? { color: "#c00808" }
                                        //     : { color: "#202020" }
                                        // }
                                        >
                                          <Box
                                            className={`${style.sidebarMenuOptionClose} my-auto mt-1`}
                                          >
                                            {list?.text}
                                          </Box>
                                        </Box>
                                      );
                                    })}
                                  </Box>
                                  // </Box>
                                )}
                            </Box>
                          </>
                        );
                      })}
                    </Box>
                  </Box>
                </Box>
                <Box className={`col px-0 ${style.closeSidebarContainer}`}>
                  <Box className={`container-fluid px-0 ${style.children}`}>
                    <Box className={`gx-0 ${style.headerBox}`}>
                      <Header isopen={isopen} setIsOpen={setIsOpen} />
                    </Box>
                    <Box className={`${style.mainFrame}`}>
                      {children}
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>
          ) : (
            // ---------------------------------------------------------------------------New Sidebar--------------------
            <Box className={`${style.mainSidebarBox} container-fluid px-0`}>
              <Box className={`row g-0`}>
                <Box className={`col-0 col-sm-auto px-0 ${style.openSidebar}`}>
                  <Box className={`${style.sidebarMenu} d-none d-sm-block`}>
                    <Box className="col-12">
                      <Box className={`row justify-content-center mx-0`}>
                        <Box className={` ${style.LogoFrame}`}>
                          <img
                            className={` ${style.Logo} mx-auto`}
                            // src={`${WEB_URL}/OceanFinvestLogo.png`}
                            src={`${WEB_URL}/logo.png`}
                            alt="logo"
                            onClick={() => router.push("/DashboardPage")}
                          />
                        </Box>
                      </Box>
                      <Box className={`${style.profileDiv} mt-1`}>
                        <Box className={`${style.userBox}`}>
                          {/* <HiUser
                        size="50px"
                        color="#c09335"
                        className={`${style.userIcon}`}
                      /> */}
                          <img
                            className={` ${style.userIcon} mx-auto`}
                            src={`${WEB_URL}/user.png`}
                            alt="user"
                          />
                        </Box>
                        {/* <Box className={`${style.userPercentage} px-3 card `}>80%</Box> */}
                        <Box>
                          <Box className={`${style.userName} mx-auto mt-3 text-start`}>
                            {userObj?.username}
                          </Box>
                          <Box className={`mx-auto text-start ${style.userMember}`}>
                            Member
                          </Box>
                        </Box>
                      </Box>
                      {/*--------------------------Sidebar Menu Start here------------------------------- */}
                      <Box className={`${style.sidebarDiv} mt-3`}>
                        {sidebarLinks.map((item: any, i: number) => {
                          return (
                            <Box key={i}>
                              <Box className={`${style.sidebarBox}  ps-4-- `}>
                                <Box
                                  className={`d-flex justify-content-start gap-3 ${item?.subroutes ? "py-2" : "py-2"
                                    } ${style.sidebarContent} ${style.sidebarBox} ${router.pathname.includes(item?.path) ? style.active : style.inactive}`}
                                  onClick={() => {
                                    setSubMenuId(item?.text);
                                    item?.subroutes
                                      ? toggleSubMenu(item)
                                      : handleSidebarItemClick(item?.path);
                                  }}
                                // style={
                                //   router.pathname.includes(item?.path)
                                //     ? { color: "#c00808" }
                                //     : { color: "#202020" }
                                // }
                                >
                                  <Box>
                                    <Box className={`${style.sidebarMenuIcon}`}>
                                      {/* <img
                                    src={`${WEB_URL}/${item?.image}`}
                                    alt="Dashboard"
                                  /> */}
                                      {getIconForMenu(item?.icon)}
                                    </Box>
                                  </Box>
                                  <Box
                                    className={`${style.sidebarMenuOption} my-auto mt-1`}
                                  >
                                    {item?.text}
                                  </Box>
                                  {item?.subroutes &&
                                    submenuOpen &&
                                    submenuId === item.text ? (
                                    <>
                                      <Box className={` my-auto mt-1 `}>
                                        <MdOutlineArrowDropUp
                                          size="20px"
                                          className={`${style.arrowDropdown}`}
                                        />
                                      </Box>
                                    </>
                                  ) : (
                                    item?.subroutes && (
                                      <Box className={` my-auto mt-1 `}>
                                        <MdOutlineArrowDropDown
                                          size="20px"
                                          className={`${style.arrowDropdown}`}
                                        />
                                      </Box>
                                    )
                                  )}
                                </Box>
                                {item.subroutes &&
                                  submenuOpen &&
                                  submenuId === item.text && (
                                    <Box>
                                      {item?.subroutes?.map((list: any) => {
                                        return (
                                          <Box
                                            className={`${!submenuOpen
                                              ? style.sidebarSubMenuOpen
                                              : style.sidebarSubMenuClosed
                                              } d-flex justify-content-arouund gap-5 ${style.sidebarBox
                                              }
                                          ${router.pathname.includes(item?.path) ? style.active : style.inactive}`}
                                            onClick={() =>
                                              handleSidebarSubMenuItemClick(
                                                list?.path
                                              )
                                            }
                                          // style={
                                          //   router.pathname.includes(list?.path)
                                          //     ? { color: "#c00808" }
                                          //     : { color: "#202020" }
                                          // }
                                          >
                                            <Box />
                                            <Box
                                              className={`${style.sidebarMenuOption} my-auto mt-1`}
                                            >
                                              {" - "}
                                              {list?.text}
                                            </Box>
                                          </Box>
                                        );
                                      })}
                                    </Box>
                                  )}
                              </Box>
                            </Box>
                          );
                        })}
                      </Box>
                      {/*--------------------------Sidebar Menu End here------------------------------- */}
                    </Box>
                  </Box>
                </Box>
                <Box className={`col px-0 ${style.openSidebarContainer}`}>
                  <Box
                    className={`container-fluid px-0 ${!isopen ? style.children1 : style.children
                      } `}
                  >
                    <Box className={`gx-0 ${style.headerBox}`}>
                      <Header isopen={isopen} setIsOpen={setIsOpen} />
                    </Box>
                    <Box className={`${style.mainFrame}`}>
                      {children}
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>
          )}</>)
        :
        <>
          <Box className={`col px-0 ${style.NotLoggedInSidebarContainer}`}>
            <Box className={`container-fluid px-0 ${style.children}`}>
              <Box className={`gx-0 ${style.headerBox}`}>
                <HeaderWL isopen={isopen} setIsOpen={setIsOpen} />
              </Box>
              <Box className={`${style.mainFrame}`}>
                {children}
              </Box>
            </Box>
          </Box>
        </>}
    </>
  );
};

export default Sidebar;
