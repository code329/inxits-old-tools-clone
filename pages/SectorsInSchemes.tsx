import Head from "next/head";
import React from "react";
import { NextPage } from "next";
import WithAuth from "@App/HOC/withAuth";
import SectorsInSchemesModule from "@App/modules/SectorsInSchemesModule/SectorsInSchemes";


const SectorsInSchemes: NextPage = () => {
  return (
    <>
      <Head>
        <title>Finvest - Search in Schemes</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
      </Head>
      <SectorsInSchemesModule />
    </>
  );
};

// export default WithAuth(SectorsInSchemes);
export default SectorsInSchemes;
