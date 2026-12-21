import { NextPage } from "next";
import React from "react";
import SignupModule from "@App/modules/SignupModule/signup";
import Head from "next/head";

const SignUp: NextPage = () => {
  return (
    <>
      <Head>
        <title>Finvest - Sign Up</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
      </Head>
      <SignupModule />
    </>
  );
};

export default SignUp;
