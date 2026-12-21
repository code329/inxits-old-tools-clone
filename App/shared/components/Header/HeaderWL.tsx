import React, {  } from "react";
import { WEB_URL } from "@App/utils/constants";
import Box from "@ui/Box/Box";
import style from "./HeaderWL.module.scss";
import { useRouter } from "next/router";

import { FaRightToBracket } from "react-icons/fa6";

const Header = ({ isopen, setIsOpen }: any) => {
  const router = useRouter();

  return (
    <>
      <Box
        className={`container-fluid mx-0 px-0 mb-0 navbar navbar-expand-lg ${style.mainHeaderBox} py-0`}
      >
        <Box className={`row ms-0  ${style.HeaderStyle}`}>
          <div className="col-12  py-2--">
            <div className="row justify-content-between align-items-center ">
              <div
                className={`col justify-content-lg-start justify-content-start  d-flex gap-2 order-1`}
              >
                <Box className={`text-center`}>
                  <Box className={`${style.LogoFrame}`}>
                    <img
                      className={`${style.Logo}`}
                      src={`${WEB_URL}/logo.png`}
                      alt="logo"
                    />
                  </Box>
                </Box>
              </div>
              {/* <Box className="col-12 col-sm-auto col-lg-auto justify-content-lg-end justify-content-start d-flex 
              gap-2 order-3 order-sm-2 py-2" style={{ backgroundColor: "rgba(255,255,255,0)" }}>
                <Box className={`card ${style.userProfil}`}>
                  <Box className="d-flex gap-2">
                    &nbsp;
                  </Box>
                </Box>
              </Box> */}
              <Box className="col-6 col-sm-auto col-lg-auto justify-content-lg-end justify-content-end d-flex  gap-2 order-2 order-sm-3 py-3">
                <Box className={`my-auto`}>
                  <button onClick={() => router.push("/")} className={`${style.actionButton}`}>
                    Login<FaRightToBracket className="ms-2"></FaRightToBracket>
                  </button>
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
