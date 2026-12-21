import Box from "@ui/Box/Box";
import Layout from "@App/shared/components/Layout";
import {
    FaFacebookF,
    FaLinkedinIn,
    FaYoutube,
    FaEnvelope,
    FaInstagram,
    FaXTwitter,
    FaPhone,
} from "react-icons/fa6";
import { FaPlus } from "react-icons/fa6";
import { HiMinus } from "react-icons/hi";
import { FaMapMarkerAlt } from "react-icons/fa";
import { useCallback, useState } from "react";
import * as React from "react";
import style from "./ContactUs.module.scss";
import { GoogleMap, Marker, useJsApiLoader } from '@react-google-maps/api';

const containerStyle = {
    width: '100%',
    height: '50vh'
}

const center = {
    lat: 23.0270241,
    lng: 72.5063417,
}

/* Reusable icon wrapper */
function SocialIcon({ children }: { children: React.ReactNode }) {
  return <div className={`${style.social_icon}`}>{children}</div>;
}

/* Data */
const locations = [
  { city: "Ahmedabad (HO)", phone: "079 4030 4595" },
  { city: "Bhavnagar", phone: "+91 96383 52525" },
  { city: "Mumbai", phone: "+91 97699 96092" },
  { city: "Surendranagar", phone: "+91 97873 60616" },
  { city: "Himmatnagar", phone: "+91 90993 32931" }
];

const ContactUsModule = () => {
    const [openIndex, setOpenIndex] = useState(-1);
    const { isLoaded } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: 'AIzaSyC6DxhTQcerZWJlUnM_dd1jXjM7BzeZStw',
    })

    const [map, setMap] = useState(null)

    const onLoad = useCallback(function callback(map: any) {
        if (window.google && window.google.maps) {
            const bounds = new window.google.maps.LatLngBounds(center)
            map.fitBounds(bounds)
            setMap(map)
        }
    }, [])

    const onUnmount = useCallback(function callback(map: any) {
        setMap(null)
    }, [])

    const toggleAccordion = (index: any) => {
        setOpenIndex(openIndex === index ? -1 : index);
    };

    const faqData = [
        {
            question: "Are you a Registered Investment Advisor (RIA)?",
            answer:
                "Yes, we are a Registered Investment Advisor (RIA) registered with the SEBI. This means we have a fiduciary duty to act in your best interest at all times.",
        },
        {
            question: "What is your client service philosophy?",
            answer: "Our client service philosophy is centered on building long-term relationships based on trust, transparency, and personalized attention. We are dedicated to providing you with exceptional service and support.",
        },
        {
            question: "What services do you offer besides mutual fund advice?",
            answer: "We provide all comprehensive financial planning, including goal targeting, retirement planning, education savings, insurance analysis, and taxation planning, all tailored to your individual needs.",
        },
        {
            question: "What other products besides Mutual funds do you provide?",
            answer: "We offer a diverse range of investment products, including AIFs, PMS, Smallcase portfolios, equity investments, and more.",
        },
        {
            question: "What are the risks associated with investing ?",
            answer: "Investing risks losing money from market swings, inflation, and company issues.",
        },
    ];

    return (
        <Layout>
            <section className={`${style.contact_section} py-5`}>
                <div className="container">
                    <div className="row align-items-center mb-5">
                        {/* LEFT */}
                        <div className="col-lg-6 mb-4 mb-lg-0">
                            <p className={`${style.contact_tag}`}>CONTACT US</p>

                            <h1 className={`${style.contact_title}`}>
                                We’d love to <span>hear from you</span>
                            </h1>

                            <p className={`${style.contact_desc}`}>
                                Have questions or need assistance? Our team is here to help.
                            </p>

                            <div className={`${style.socials} d-flex gap-2 mt-3`}>
                                <SocialIcon><a href="https://www.facebook.com/share/15RZ2BkUBm/?mibextid=wwXIfr" target="_blank"><FaFacebookF /></a></SocialIcon>
                                <SocialIcon><a href="https://www.linkedin.com/company/inxits" target="_blank"><FaLinkedinIn /></a></SocialIcon>
                                <SocialIcon><a href="https://www.youtube.com/@inxits" target="_blank"><FaYoutube /></a></SocialIcon>
                                <SocialIcon><a href="https://www.instagram.com/_inxits_" target="_blank"><FaInstagram /></a></SocialIcon>
                                <SocialIcon><a href="https://x.com/inxits" target="_blank"><FaXTwitter /></a></SocialIcon>
                            </div>
                        </div>

                        {/* RIGHT */}
                        <div className="col-lg-6">
                            <div className={style.email_card}>
                                <h5 className="mb-4">Email Us</h5>
                                <p className={`${style.email_row} mb-2`}>
                                    <a href="mailto:support@inxits.com" target="_blank"><FaEnvelope /> support@inxits.com</a>
                                </p>
                                <p className={`${style.email_row} mb-4`}>
                                    <a href="mailto:services@inxits.com" target="_blank"><FaEnvelope /> services@inxits.com</a>
                                </p>
                                <h5 className="mb-4">Contact Us</h5>
                                <p className={`${style.email_row} mb-4`}>
                                    <a href="tel:+919054840177"><FaPhone /> +91 9054840177</a>
                                </p>
                            </div>
                        </div>

                    </div>

                    {/* MAP SECTION */}
                    <div className={`${style.map_section} mt-5`}>
                        <div className={style.map_card}>
                            <h5 className="mb-3">Our Footprints</h5>
                            <div className="ratio ratio-21x9">
                                <iframe
                                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3671.9093665297983!2d72.50363497510426!3d23.027099779170644!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395e9b1fdace4da3%3A0x1a1ac23176331a3f!2sinXits!5e0!3m2!1sen!2sin!4v1776782397643!5m2!1sen!2sin"
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    style={{ border: 0, width: '100%', height: '100%' }}
                                    allowFullScreen
                                ></iframe>
                            </div>

                        </div>
                    </div>

                    {/* FOOTER BAR */}
                    <div className={`${style.footer_bar} mt-5 d-flex flex-column flex-md-row justify-content-between`}>
                        <div>🕒 Monday - Saturday | 9:30 AM - 6:30 PM</div>
                        <div>🎧 We typically respond within 24 hours</div>
                    </div>
                </div>
            </section>
        </Layout>
    );
};

export default ContactUsModule;