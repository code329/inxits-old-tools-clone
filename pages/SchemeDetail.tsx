import WithAuth from "@App/HOC/withAuth";
import SchemeDetailModule from "@App/modules/SchemeDetail/SchemeDetail";
import type { NextPage } from "next";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { USE_MOCK_DATA } from "@App/devBypass";

const SchemeDetail: NextPage = () => {
  // LOCAL ONLY: open a sample scheme when the URL does not name one
  const router = useRouter();
  const needsSample = USE_MOCK_DATA && router.isReady && !router.query.id;
  useEffect(() => {
    if (needsSample)
      router.replace({
        pathname: "/SchemeDetail",
        query: { id: 1, isin: "INDEMO000001", scheme_type: "R", name: "Demo Aster Large Cap Fund", selectCategory: 1, selectSubCategory: "[1]", benchmark_id: "[1]" },
      });
  }, [needsSample]);

  return (
    <>
     <Head>
        <title>Finvest - Scheme Detail</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
      </Head>
      <SchemeDetailModule/>
    </>
  )
}

export default WithAuth(SchemeDetail);