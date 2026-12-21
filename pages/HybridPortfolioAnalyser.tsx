import Head from "next/head";
import React from "react";
import { NextPage } from "next";
import WithAuth from "@App/HOC/withAuth";
import HybridPortfolioAnalyserModule from "@App/modules/HybridPortfolioAnalyserModule/HybridPortfolioAnalyser";


const ReturnComparison: NextPage = () => {
  return (
    <>
      <Head>
        <title>Finvest - Hybrid Portfolio Analyser</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
      </Head>
      <HybridPortfolioAnalyserModule />
    </>
  );
};

export default ReturnComparison;
