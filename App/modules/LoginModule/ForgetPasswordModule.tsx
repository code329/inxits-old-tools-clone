import Box from "@ui/Box/Box";
import {
  userForgotOtp,
  userForgotPassword
} from "@App/api/login";
import { showToast } from "@App/services/displayErrorService";
import { WEB_URL } from "@App/utils/constants";
import { Formik } from "formik";
import { useRouter } from "next/router";
import { useState } from "react";
import {
  FaArrowLeft,
  FaMobileAlt
} from "react-icons/fa";
import * as Yup from "yup";
import style from "./Forget.module.scss";
import { BYPASS_VALIDATION } from "@App/devBypass";
const ForgetPasswordModule = () => {
  const [Form, setForm] = useState({
    email: "",
    emailVerified: "",
  });

  const [Formval, setFormval] = useState({
    email: "",
  });

  const Schema = Yup.object().shape({
    email: Yup.string()
      .email("Email must be a valid email")
      .required("Please enter email"),
  });

  const [FormvalOtp, setFormvalOtp] = useState({
    otp: "",
  });

  const SchemaOtp = Yup.object().shape({
    otp: Yup.string()
      .required("Please enter OTP")
      .min(4, "OTP must be at least 4 digits"),
  });

  const [completeV, setCompleteV] = useState(false); //backto login
  const [emailVerify, setEmailVerify] = useState(false); //otp
  const [emailErrVerify, setEmailErrVerify] = useState(false); //otp
  const [emailStore, setEmailStore] = useState<string>(""); //Set the email for otp sending time
  let emailregx =
    /^(([^<>()[\]\.,;:\s@\"]+(\.[^<>()[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i;
  const [emailErr, setEmailErr] = useState(false); //email

  const router = useRouter();
  let ct = 0;
  const onVerify = () => {
    if (!Form.emailVerified || Form.emailVerified.length < 4) {
      setEmailErrVerify(true);
      ct++;
    }
    if (ct === 0) {
      setCompleteV(true);
    }
  };
  const onSubmit = async () => {
    if (!Form.email || Form.email.length < 4 || !emailregx.test(Form.email)) {
      setEmailErr(true);
      ct++;
    }
    if (ct === 0) {
      setEmailVerify(true);
    }
  };
  return (
    <>
      <Box className={`${style.bg} `}
        style={{ backgroundImage: "url(" + WEB_URL + "" + "/" + "bg.jpg" + ")" }}>
        <Box
          className={`row g-0 ${style.parentContainer} `}
        // className="row g-0"
        >
          <Box
            className="col12"
          >
            {/* <Box className={style.logo}> */}
            {/* <img src={`${WEB_URL}/OceanFinvestLogo.png`} alt="logoImage" /> */}
            {/* <img src={`${WEB_URL}/logo.png`} alt="logoImage" />
          </Box> */}
            <Box className={`row gx-0 ${style.mainScreen}`}>
              {/* <Box className="col-md-4  mx-auto gx-0 border border-primary shadow shadow-primary border-opacity-25 rounded-4 p-5"> */}
              <Box className={`col-md-4  mx-auto gx-0 rounded-4 p-5 ${style.authShadow}`}>
                <Box className={`row  gx-0 border-primary-  ${style.NewLoginForm}`}>
                  <Box className={style.logo}>
                    {/* <img src={`${WEB_URL}/OceanFinvestLogo.png`} alt="logoImage" /> */}
                    <img src={`${WEB_URL}/logo.png`} alt="logoImage" />
                  </Box>
                  {/* <Box className={`${style.leftDiv} col-5 d-lg-block d-none`}>
                  <Box className={`${style.svgIconDiv}`}>
                    <img
                      className={`${style.loginSvg}`}
                      src={`${WEB_URL}/LoginImage.gif`}
                    />
                  </Box>
                </Box>
                <Box
                  className={`col-md-1 d-lg-block d-none ${style.loginDesignSvg}`}
                >
                  {""}
                </Box> */}

                  <Box className="col mx-auto  gx-0">
                    <Box className="row px-lg-4 px-2">
                      <Box className="text-center">
                        <Box className={`text-center  ${style.LoginHeadingNew}`}>
                          Forgot Password
                        </Box>

                        {/* Condition start here */}
                        {completeV ? (
                          <>
                            <Box className="row justify-content-center">
                              <Box className="col">
                                <Box className="lh-3 text-center ">
                                  <p
                                    className={`pb-4 mt-4 ${style.registerEmailLable}`}
                                  >
                                    New Temporary Password has been sent to your
                                    verified Email ID
                                  </p>
                                </Box>
                              </Box>
                            </Box>
                            <Box className={`pt-4 pb-2 text-center`}>
                              <button
                                className={`${style.loginButtons} p-0`}
                                onClick={() => router.push("/")}
                              >
                                <Box className="d-flex justify-content-center align-items-center">
                                  <Box
                                    className={`px-2 my-auto ${style.loginButtonHeading}`}
                                  >
                                    {/* {loading ? "Loading....." : "Login"} */}
                                    Back to Login
                                  </Box>

                                  <Box className="gx-0">
                                    <FaArrowLeft className={`${style.loginIcon}`} />
                                    <img
                                      width="55"
                                      src={`${WEB_URL}/buttonShape.svg`}
                                      alt="logoImage"
                                      className=""
                                    />
                                  </Box>
                                </Box>
                              </button>
                            </Box>
                          </>
                        ) : (
                          <>
                            {emailVerify ? (
                              <>
                                <Box>
                                  <Formik
                                    initialValues={FormvalOtp}
                                    validationSchema={BYPASS_VALIDATION ? undefined : SchemaOtp}
                                    enableReinitialize
                                    onSubmit={async (values, { resetForm }) => {
                                      // LOCAL ONLY: skip OTP verification
                                      if (BYPASS_VALIDATION) {
                                        setCompleteV(true);
                                        return;
                                      }
                                      try {
                                        const payload: any = {
                                          email: String(emailStore),
                                          otp: String(values?.otp),
                                        };
                                        const resp = await userForgotOtp(payload);

                                        if (resp?.data?.code === 200) {
                                          showToast("success", resp?.data?.msg);

                                          resetForm();
                                          setCompleteV(true);
                                        }
                                      } catch (error) {
                                        console.log(error, "errorrrrrrrrrrrrrr");
                                      }
                                    }}
                                  >
                                    {({
                                      values,
                                      handleSubmit,
                                      errors,
                                      setFieldValue,
                                      submitCount,
                                    }) => (
                                      <>
                                        <Box
                                          className={`mt-3 mb-4 ${style.inputBox}`}
                                        >
                                          <label
                                            className={`${style.registerEmailLable} pb-2`}
                                          >
                                            Please enter your OTP
                                          </label>
                                          <input
                                            className={`form-control rounded ${style.inputField}`}
                                            placeholder="Enter Your OTP"
                                            maxLength={6}
                                            value={values?.otp}
                                            onChange={(e: any) => {
                                              setFieldValue(
                                                "otp",
                                                e?.target?.value.replace(
                                                  /[^\d,.]+/g,
                                                  ""
                                                )
                                              );
                                            }}
                                          // onChange={(e: any) => {
                                          //   if (e) {
                                          //     setEmailVerify(true);
                                          //   }
                                          //   setForm({
                                          //     ...Form,
                                          //     emailVerified: e.target.value,
                                          //   });
                                          // }}
                                          />
                                          {console.log(errors, "errr")}
                                          {submitCount ? (
                                            <Box
                                              className={`text-start mt-2 ${style.Error}`}
                                            >
                                              {errors?.otp}
                                            </Box>
                                          ) : null}

                                        </Box>

                                        <Box className={`pt-4 pb-2 text-center`}>
                                          <button
                                            className={`${style.loginButtons} p-0`}
                                            type="submit"
                                            // onClick={() => onVerify()}
                                            onClick={() => handleSubmit()}
                                          >
                                            <Box className="d-flex">
                                              <Box
                                                className={`px-5 my-auto ${style.loginButtonHeading}`}
                                              >
                                                {/* {loading ? "Loading....." : "Login"} */}
                                                Verify
                                              </Box>

                                              <Box className="gx-0">
                                                <FaMobileAlt
                                                  className={`${style.loginIcon}`}
                                                />
                                                <img
                                                  width="55"
                                                  src={`${WEB_URL}/buttonShape.svg`}
                                                  alt="logoImage"
                                                  className=""
                                                />
                                              </Box>
                                            </Box>
                                          </button>
                                        </Box>

                                        {/* Back Button */}
                                        <Box className={`pt-4 pb-2 text-center`}>
                                          <button
                                            className={`${style.loginButtons} p-0`}
                                            onClick={() => setEmailVerify(false)}
                                          >
                                            <Box className="d-flex">
                                              <Box
                                                className={`px-5 my-auto ${style.loginButtonHeading}`}
                                              >
                                                {/* {loading ? "Loading....." : "Login"} */}
                                                Back
                                              </Box>

                                              <Box className="gx-0">
                                                <FaArrowLeft
                                                  className={`${style.loginIcon}`}
                                                />
                                                <img
                                                  width="55"
                                                  src={`${WEB_URL}/buttonShape.svg`}
                                                  alt="logoImage"
                                                  className=""
                                                />
                                              </Box>
                                            </Box>
                                          </button>
                                        </Box>
                                      </>
                                    )}
                                  </Formik>
                                </Box>
                              </>
                            ) : (
                              <>
                                <Box>
                                  <Formik
                                    initialValues={Formval}
                                    validationSchema={BYPASS_VALIDATION ? undefined : Schema}
                                    enableReinitialize
                                    onSubmit={async (values, { resetForm }) => {
                                      // LOCAL ONLY: skip the OTP request
                                      if (BYPASS_VALIDATION) {
                                        setEmailVerify(true);
                                        return;
                                      }
                                      // setEmailVerify(true);
                                      try {
                                        const payload: any = {
                                          email: values?.email,
                                        };
                                        const resp = await userForgotPassword(
                                          payload
                                        );

                                        if (resp?.data?.code === 200) {
                                          resetForm();
                                          showToast("success", resp?.data?.msg);
                                          setEmailVerify(true);
                                          setEmailStore(values?.email);
                                        }
                                      } catch (error) {
                                        console.log(error, "errorrrrrrrrrrrrrr");
                                        setEmailStore("");
                                      }
                                    }}
                                  >
                                    {({
                                      values,
                                      handleSubmit,
                                      errors,
                                      setFieldValue,
                                      submitCount,
                                    }) => (
                                      <>
                                        <Box
                                          className={`mt-3 mb-4 ${style.inputBox}`}
                                        >
                                          <label
                                            className={`${style.registerEmailLable} pb-2`}
                                          >
                                            Please enter your registered email
                                          </label>
                                          <input
                                            type="email"
                                            className={`form-control rounded ${style.inputField}`}
                                            id="basic-url"
                                            placeholder="Enter Your Email"
                                            maxLength={225}
                                            value={values?.email}
                                            onChange={(e: any) => {
                                              setFieldValue(
                                                "email",
                                                e?.target?.value
                                              );

                                              if (e) {
                                                setEmailErr(false);
                                              }
                                              setForm({
                                                ...Form,
                                                email: e.target.value,
                                              });
                                            }}
                                          />
                                          {submitCount ? (
                                            <Box
                                              className={`text-start mt-2 ${style.Error}`}
                                            >
                                              {errors?.email}
                                            </Box>
                                          ) : null}
                                          {emailErr === true ? (
                                            Form.email === "" ? (
                                              <Box
                                                className={`text-start mt-2 ${style.Error}`}
                                              >
                                                Please enter your email
                                              </Box>
                                            ) : (
                                              <Box className={style.Error}>
                                                Please enter a valid email
                                              </Box>
                                            )
                                          ) : (
                                            ""
                                          )}
                                        </Box>

                                        <Box className={`pt-4 pb-2 text-center`}>
                                          <button
                                            className={`${style.loginButtons} p-0`}
                                            // onClick={() => onSubmit()}
                                            onClick={() => handleSubmit()}
                                          >
                                            <Box className="d-flex">
                                              <Box
                                                className={`px-5 my-auto ${style.loginButtonHeading}`}
                                              >
                                                {/* {loading ? "Loading....." : "Login"} */}
                                                Next
                                              </Box>

                                            </Box>
                                          </button>
                                        </Box>
                                        <hr className={`${style.hrLine}`} />

                                        <Box className="mb-5">
                                          <Box>
                                            <label
                                              className={`${style.registerLink}`}
                                            >
                                              Back to {""}
                                              <span
                                                className={`fw-bold ${style.regiterButton}`}
                                                onClick={() => router.push("/")}
                                              >
                                                Login
                                              </span>
                                            </label>
                                          </Box>
                                        </Box>
                                      </>
                                    )}
                                  </Formik>
                                </Box>
                              </>
                            )}
                          </>
                        )}

                      </Box>
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>
          </Box>
          {/* <Box
          className="col d-none d-md-flex"
        >
          <img
            className={`${style.loginSvg}`}
            src={`${WEB_URL}/LoginImage.gif`}
            src={`${WEB_URL}/newLoginImage.png`}
          />
        </Box> */}
        </Box>
      </Box>
    </>
  );
};

export default ForgetPasswordModule;
