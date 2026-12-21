import Head from "next/head";
import React from "react";
import { NextPage } from "next";
import WithAuth from "@App/HOC/withAuth";
import AMCDashboardModule from "@App/modules/AMCDashboardModule/AMCDashboard";

const AMCDashboard: NextPage = () => {
  return (
    <>
      <Head>
        <title>Finvest - AMC Dashboard</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
      </Head>
      <AMCDashboardModule />
    </>
  );
};

export default AMCDashboard;
