import { NextPage } from "next";
import React from "react";
import Head from "next/head";
import ForgetPasswordModule from "@App/modules/LoginModule/ForgetPasswordModule";
const ForgetPassword: NextPage = () => {
    return (
        <>
            <Head>
                <title>Finvest - KYC Verification</title>
                <meta name="viewport" content="initial-scale=1.0, width=device-width" />
            </Head>
            <ForgetPasswordModule />
        </>
    );
};

export default ForgetPassword;