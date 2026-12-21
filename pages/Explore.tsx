import ExploreModule from "@App/modules/ExploreModule/Explore";
import type { NextPage } from "next";
import Head from "next/head";

const Explore: NextPage = () => {
  return (
    <>
      <Head>
        <title>Finvest - Fund Picker</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
      </Head>
      <ExploreModule />
    </>
  )
}

export default Explore