import { NextPage } from "next";
import React from "react";
import Head from "next/head";
import withAuth from "@App/HOC/withAuth";
import ContactUsModule from "@App/modules/ContactUs/ContactUs";

const ContactUsPage: NextPage = () => {
    return (
        <>
            <Head>
                <title>ContactUs</title>
                <meta name="viewport" content="initial-scale=1.0, width=device-width" />
            </Head>
            <ContactUsModule />
        </>
    );
};

export default withAuth(ContactUsPage);
