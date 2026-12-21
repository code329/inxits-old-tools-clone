import Head from "next/head";
import React from "react";
import { NextPage } from "next";
import FundsInFocusModule from "@App/modules/FundsInFocusModule/FundsInFocus";
const FundsInFocus: NextPage = () => {
  return (
    <>
      <Head>
        <title>Finvest - Funds In Focus</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
      </Head>
      <FundsInFocusModule />
    </>
  );
};

export default FundsInFocus;
