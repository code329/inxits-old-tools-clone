import Head from "next/head";
import React from "react";
import { NextPage } from "next";
import WithAuth from "@App/HOC/withAuth";
import ReturnComparisonModule from "@App/modules/ReturnComparisonModule/ReturnComparison";


const ReturnComparison: NextPage = () => {
  return (
    <>
      <Head>
        <title>Finvest - Return Comparison</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
      </Head>
      <ReturnComparisonModule />
    </>
  );
};

export default ReturnComparison;
