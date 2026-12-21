import Head from "next/head";
import React from "react";
import { NextPage } from "next";
import WithAuth from "@App/HOC/withAuth";
import StocksInFundModule from "@App/modules/StocksInFundModule/StocksInFund";


const StocksInFund: NextPage = () => {
  return (
    <>
      <Head>
        <title>Finvest - Stocks in Fund</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
      </Head>
      <StocksInFundModule />
    </>
  );
};

// export default WithAuth(StocksInFund);
export default StocksInFund;
