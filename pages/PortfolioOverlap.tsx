import Head from "next/head";
import React from "react";
import { NextPage } from "next";
import WithAuth from "@App/HOC/withAuth";
import PortfolioOverlapModule from "@App/modules/PortfolioOverlapModule/PortfolioOverlap";

const PortfolioOverlap: NextPage = () => {
  return (
    <>
      <Head>
        <title>Finvest - Portfolio Overlap</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
      </Head>
      <PortfolioOverlapModule />
    </>
  );
};

// export default WithAuth(PortfolioOverlap);
export default PortfolioOverlap;
