import Head from "next/head";
import React from "react";
import { NextPage } from "next";
import WithAuth from "@App/HOC/withAuth";
import FundCardDetailModuleNew from "@App/modules/FundCardDetailModule/FundCardDetailModuleNew";

const FundCardDetail: NextPage = () => {
  return (
    <>
      <Head>
        <title>Finvest - Fund Card</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
      </Head>
      <FundCardDetailModuleNew/>
    </>
  );
};

export default FundCardDetail;
