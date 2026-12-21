import Header from "@App/shared/components/Header/Header";
// import Sidebar from "@App/shared/components/Sidebar/Sidebar";
import Sidebar from "@App/shared/components/Sidebar/SidebarNew";
import { getLS } from "@App/utils/helpers";
import React, { useState, FC, useEffect, useLayoutEffect } from "react";
import useSharedStore from "./store";

type WithChildren<T = {}> = T & {
  children?: React.ReactNode;
};

type ChildrenProps = WithChildren<{}>;

const Layout = ({ children }: ChildrenProps) => {
  const { isOpen, setIsOpen } = useSharedStore();
  const { isAuthenticated } = useSharedStore();

  useEffect(() => {
    localStorage.setItem("sidebarIsOpen", JSON.stringify(isOpen));
  }, [isOpen]);

  return (
    <>
      {/* {isAuthenticated ? (
        <Sidebar isopen={isOpen} setIsOpen={setIsOpen}>
          {children}
        </Sidebar>) : (<>{children}</>)
      } */}
      {/* <script language="JavaScript" type="text/javascript">
        TrustLogo("https://portal.inxits.com/sectigo_trust_seal_sm.png", "SC5", "none");
      </script>
      <a href="https://ssl.comodo.com/ev-ssl-certificates.php" id="comodoTL">EV SSL</a> */}
      <Sidebar isopen={isOpen} setIsOpen={setIsOpen}>
        {children}
      </Sidebar>
    </>
  );
};

export default Layout;
