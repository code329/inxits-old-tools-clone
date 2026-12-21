import Head from "next/head";
import React from "react";
import { NextPage } from "next";
import WithAuth from "@App/HOC/withAuth";
import SIPComparisonModule from "@App/modules/SIPComparisonModule/SIPComparison";


const SIPComparison: NextPage = () => {
  return (
    <>
      <Head>
        <title>Finvest - SIP Comparison</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
      </Head>
      <SIPComparisonModule />
    </>
  );
};

export default SIPComparison;
