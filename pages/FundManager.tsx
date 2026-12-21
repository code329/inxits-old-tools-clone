import Head from "next/head";
import React from "react";
import { NextPage } from "next";
import WithAuth from "@App/HOC/withAuth";
import FundManagerModule from "@App/modules/FundManagerModule/FundManager";


const FundManager: NextPage = () => {
  return (
    <>
      <Head>
        <title>Finvest - Fund Manager</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
      </Head>
      <FundManagerModule />
    </>
  );
};

export default FundManager;
