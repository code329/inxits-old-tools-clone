import React, { useState } from "react";
import style from "./signup.module.scss";
// import { MdPerson } from "react-icons/md";
// import { AiOutlineEye } from "react-icons/ai";
import { IoIosEyeOff, IoMdKey } from "react-icons/io";
import { FaMobileAlt } from "react-icons/fa";
// import { MdLogin } from "react-icons/md";
// import { MdEmail } from "react-icons/md";
import { WEB_URL } from "@App/utils/constants";
// import { AiOutlineEyeInvisible } from "react-icons/ai";
// import Input from "@ui/Input";
import Box from "@ui/Box/Box";
import Text from "@ui/Text/Text";
import { useRouter } from "next/router";
import { Formik } from "formik";
import * as Yup from "yup";
// import Ripples from "react-ripples";
import { Signup, SignupVerify } from "@App/api/login";
import { GoEye } from "react-icons/go";
import { IoMdPerson } from "react-icons/io";
import { showToast } from "@App/services/displayErrorService";
import { BYPASS_VALIDATION } from "@App/devBypass";

const SignUpSchema = Yup.object().shape({
  email: Yup.string().required("Email is required").email("Invalid Email"),
  username: Yup.string().required("Name is required"),
  phone: Yup.number()
    .required("Mobile is required")
    .min(6000000000, "Invalid mobile number")
    .max(9999999999, "Invalid mobile number"),
  password: Yup.string()
    .required("Password is required")
    .min(6, "Password is too short - should be 6 chars minimum.")
    .max(15, "Password is too long - should be 15 chars maximum."),
});

const OTPSchema = Yup.object().shape({
  otpM: Yup.string()
    .required("Mobile OTP is required")
    .min(6, "Mobile OTP is short - should be 6 chars."),
  otpE: Yup.string()
    .required("Email OTP is required")
    .min(6, "Email OTP is short - should be 6 chars."),
});

const SignupModule = () => {
  const [Form, setForm] = useState({
    email: "",
    phone: "",
    username: "",
    password: "",
  });

  const [FormOtp, setFormOtp] = useState({
    otpM: "",
    otpE: "",
  });
  const [loading, setLoading] = useState(false);
  let emailregx =
    /^(([^<>()[\]\.,;:\s@\"]+(\.[^<>()[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i;

  const regx: any = /^[a-zA-Z0-9]{6,}$/;

  const [emailVerify, setEmailVerify] = useState(false);

  const [showpass, setshowpass] = useState(true);
  const showpasword = () => {
    setshowpass(!showpass);
  };
  const router = useRouter();

  const signupApi = async (val: any) => {
    // LOCAL ONLY: skip the signup API and go to the OTP step
    if (BYPASS_VALIDATION) {
      setForm(val);
      setEmailVerify(true);
      return;
    }
    try {
      setLoading(true);
      setForm(val);
      const obj: any = {
        email: val?.email,
        password: val?.password,
        mobile: Number(val?.phone),
        name: val?.username,
        userType: 'R'//change to 'D' for direct user type
        //Added 'R' Temporarily - For GoLive on 18062025
      };

      const result: any = await Signup(obj);
      if (result.data.code === 200) {
        setLoading(false);
        showToast("success", result?.data?.msg);
        setEmailVerify(true);
      } else {
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      console.log(error);
    }
  };

  const signupVerifyApi = async (val: any) => {
    // LOCAL ONLY: skip OTP verification
    if (BYPASS_VALIDATION) {
      router.push("/");
      return;
    }
    try {
      setLoading(true);
      const obj: any = {
        email: Form?.email,
        password: Form?.password,
        mobile: Number(Form?.phone),
        name: Form?.username,
        otpemail: String(val?.otpE),
        otpmobile: String(val?.otpM),
        userType: 'R'////Added 'R' Temporarily - For GoLive on 18062025
      };

      const result: any = await SignupVerify(obj);

      if (result.data.code === 200) {
        showToast("success", result?.data?.msg);
        setLoading(false);
        router.push("/");
      } else {
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      console.log(error);
    }
  };

  return (
    <>
      {/* New Sign Up Page */}
      <Box className={`${style.bg} `}
        style={{ backgroundImage: "url(" + WEB_URL + "" + "/" + "bg.jpg" + ")" }}>
        <Box className={`row g-0 ${style.parentContainer} `}>
          <Box className="col">
            <Box>
              {/* <Box className={style.logo}> */}
              {/* <img src={`${WEB_URL}/OceanFinvestLogo.png`} alt="logoImage" /> */}
              {/* <img src={`${WEB_URL}/logo.png`} alt="logoImage" />
            </Box> */}

              <Box className={`row gx-0 pb-5 ${style.mainScreen}`}>
                {/* <Box className="col-md-8  mx-auto gx-0"> */}
                <Box className={`row  gx-0 border-primary`}>
                  {!emailVerify ? (
                    <Formik
                      initialValues={Form}
                      validationSchema={BYPASS_VALIDATION ? undefined : SignUpSchema}
                      enableReinitialize
                      onSubmit={(values) => {
                        signupApi(values);
                      }}
                    >
                      {({
                        values,
                        handleChange,
                        handleBlur,
                        handleSubmit,
                        isSubmitting,
                        errors,
                        touched,
                        setFieldValue,
                        submitCount,
                      }) => (
                        // <Box className="col-lg-4 col-10 mx-auto  gx-0 border border-primary shadow border-opacity-25 rounded-4 p-5">
                        <Box className={`${style.authShadow} col-lg-4 col-10 mx-auto  gx-0 rounded-4 p-5`}>
                          <Box className="row px-lg-4 px-2">
                            <Box className={style.logo}>
                              {/* <img src={`${WEB_URL}/OceanFinvestLogo.png`} alt="logoImage" /> */}
                              <img src={`${WEB_URL}/logo.png`} alt="logoImage" />
                            </Box>
                            <Box className="text-center">
                              <Box className={`text-center ${style.loginTabRow}`}>
                                <Box className={`${style.loginTab}`}>
                                  <span
                                    className={`${style.regiterButton}`}
                                    onClick={() => router.push("/")}
                                  >
                                    Login
                                  </span>
                                </Box>
                                <Box className={`${style.loginActiveTab}`}>
                                  <span
                                    className={`${style.regiterButton}`}
                                    onClick={() => router.push("/Signup")}
                                  >
                                    Register
                                  </span>
                                </Box>
                              </Box>

                              <Box className={` ${style.inputBox}`}>
                                <label>Name</label>

                                <input
                                  type="text"
                                  className={`form-control  rounded ${style.inputField}`}
                                  placeholder="Enter your Name"
                                  aria-label="Username"
                                  aria-describedby="basic-addon1"
                                  name="username"
                                  maxLength={50}
                                  value={values?.username}
                                  onChange={handleChange}
                                  id="basic-url"
                                />
                                <Box>
                                  {submitCount ? (
                                    <Box
                                      className={`text-start mt-2 ${style.Error}`}
                                    >
                                      {errors?.username}
                                    </Box>
                                  ) : null}
                                </Box>
                              </Box>

                              <Box className={` ${style.inputBox}`}>
                                <label>Email</label>

                                <input
                                  type="text"
                                  name="email"
                                  className={`form-control  rounded ${style.inputField}`}
                                  placeholder="Enter your Email"
                                  aria-label="Username"
                                  aria-describedby="basic-addon1"
                                  maxLength={225}
                                  value={values?.email}
                                  onChange={handleChange}
                                  id="basic-url"
                                />
                                <Box>
                                  {submitCount ? (
                                    <Box
                                      className={`text-start mt-2 ${style.Error}`}
                                    >
                                      {errors?.email}
                                    </Box>
                                  ) : null}
                                </Box>
                              </Box>
                              <Box className={` ${style.inputBox}`}>
                                <label>Mobile</label>
                                <input
                                  name="phone"
                                  className={`form-control  rounded ${style.inputField}`}
                                  placeholder="Enter your Mobile Number"
                                  maxLength={10}
                                  value={values.phone}
                                  onChange={(e: any) => {
                                    setFieldValue(
                                      "phone",
                                      e?.target?.value.length > 10
                                        ? e?.target?.value.slice(0, 10)
                                        : e?.target?.value.replace(/\D/g, "")
                                    );
                                  }}
                                />
                                <Box>
                                  {submitCount ? (
                                    <Box
                                      className={`text-start mt-2 ${style.Error}`}
                                    >
                                      {errors?.phone}
                                    </Box>
                                  ) : null}
                                </Box>
                              </Box>
                              <Box className={` ${style.inputBox}`}>
                                <label>Password</label>
                                <Box className={`${style.passIcon}`}>
                                  {showpass ? (
                                    <GoEye
                                      className={`${style.goEye}`}
                                      onClick={() => showpasword()}
                                    />
                                  ) : (
                                    <IoIosEyeOff
                                      className={`${style.goEye}`}
                                      onClick={() => showpasword()}
                                    />
                                  )}

                                  <input
                                    name="password"
                                    value={values.password}
                                    className={`form-control mb-2 rounded ${style.inputField}`}
                                    placeholder="Enter your Password"
                                    aria-label="Username"
                                    aria-describedby="basic-addon1"
                                    type={showpass ? "password" : "text"}
                                    onChange={handleChange}
                                    maxLength={20}
                                  />
                                  <Box className="mt-2 text-start">
                                    {submitCount ? (
                                      <Box
                                        className={`text-start mt-2 ${style.Error}`}
                                      >
                                        {errors?.password}
                                      </Box>
                                    ) : null}
                                  </Box>
                                </Box>
                              </Box>
                              {/* <Box className={`${style.remebeLabel}`}>
                              <input
                                className="m-2"
                                type="checkbox"
                                // checked={firstPurchase ? true : false}
                                // onChange={() => setFirstPurchase((prev) => !prev)}
                                name="Remember Me"
                                value="Remember Me"
                              />
                              <label>Remember Me</label>
                            </Box> */}
                              {/* <Box className={`pt-4 pb-2 text-center`}>
                            <button
                              className={`${style.loginButtons} p-0`}
                              disabled={loading}
                              onClick={() => {
                                if (!loading) {
                                  handleSubmit();
                                }
                              }}
                            >
                              <Box className="d-flex">
                                <Box
                                  className={`px-5 my-auto ${style.loginButtonHeading}`}
                                >
                                  {loading ? "Loading....." : "Register"}
                                </Box>

                                <Box className="gx-0">
                                  <IoMdPerson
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
                          </Box> */}

                              <Box className={`pt-4 pb-2 text-center`}>
                                <button
                                  className={`${style.loginButtons} p-0`}
                                  onClick={() => {
                                    if (!loading) {
                                      handleSubmit();
                                    }
                                  }}
                                >
                                  <Box className="d-flex">
                                    <Box
                                      className={`px-5 my-auto ${style.loginButtonHeading}`}
                                    >
                                      {/* {loading ? "Loading....." : "Login"} */}
                                      {loading ? (
                                        <span
                                          className="spinner-border spinner-border-sm"
                                          role="status"
                                          aria-hidden="true"
                                        ></span>
                                      ) : (
                                        "Register"
                                      )}
                                    </Box>
                                    {/* <MdOutlineFileDownload
                              className={`${style.loginIcon}`}
                            /> */}
                                    {/* <Box className="gx-0">
                                <MdLogin className={`${style.loginIcon}`} />
                                <img
                                  width="55"
                                  src={`${WEB_URL}/buttonShape.svg`}
                                  alt="logoImage"
                                  className=""
                                />
                              </Box> */}
                                  </Box>
                                </button>
                              </Box>
                              {/* <hr className={`${style.hrLine}`} />

                          <Box className="mb-5">
                            <Box>
                              <label className={`${style.registerLink}`}>
                                Already have an account?{" "}
                                <span
                                  className={`fw-bold ${style.regiterButton}`}
                                  onClick={() => router.push("/")}
                                >
                                  Login
                                </span>
                              </label>
                            </Box>
                          </Box> */}
                              {/* <Box className="row justify-content-center">
                          <Box className="col-10">
                            <span className={style.ErrorVali}>
                              {Errors
                                ? "Please Enter Valid Username and Password"
                                : null}
                            </span>
                          </Box>
                        </Box> */}
                            </Box>
                          </Box>
                        </Box>
                      )}
                    </Formik>
                  ) : (
                    <>
                      <Formik
                        initialValues={FormOtp}
                        validationSchema={BYPASS_VALIDATION ? undefined : OTPSchema}
                        enableReinitialize
                        onSubmit={(values) => {
                          signupVerifyApi(values);
                        }}
                      >
                        {({
                          values,
                          handleChange,
                          handleBlur,
                          handleSubmit,
                          isSubmitting,
                          errors,
                          touched,
                          setFieldValue,
                          submitCount,
                        }) => (
                          <>
                            <Box className={`${style.authShadow} col-lg-3 col-10 mx-auto gx-0 rounded-4 p-5`}>
                              <Box className="row px-lg-4 px-2">
                                <Box className="text-center">
                                    <Box className={`mt-3 ${style.text}`}>
                                      <Text size={"h3"} className="text-white" >OTP</Text>
                                    </Box>
                                  <Box className={`mt-3 mb-4 ${style.inputBox}`}>
                                    <input
                                      type="text"
                                      className={`form-control  rounded ${style.inputField}`}
                                      maxLength={6}
                                      id="basic-url"
                                      name="otpE"
                                      placeholder="Enter Email OTP"
                                      value={values.otpE}
                                      onChange={(e: any) => {
                                        setFieldValue(
                                          "otpE",
                                          e?.target?.value.length > 6
                                            ? e?.target?.value.slice(0, 6)
                                            : e?.target?.value.replace(/\D/g, "")
                                        );
                                      }}
                                    />
                                    <Box>
                                      {submitCount ? (
                                        <Box
                                          className={`text-start mt-2 ${style.Error}`}
                                        >
                                          {errors?.otpE}
                                        </Box>
                                      ) : null}
                                    </Box>
                                  </Box>

                                  <Box className={`mt-3 mb-4 ${style.inputBox}`}>
                                    <input
                                      type="text"
                                      className={`form-control  rounded ${style.inputField}`}
                                      id="basic-url"
                                      name="otpM"
                                      placeholder="Enter Mobile OTP"
                                      maxLength={6}
                                      value={values?.otpM}
                                      onChange={(e: any) => {
                                        setFieldValue(
                                          "otpM",
                                          e?.target?.value.length > 10
                                            ? e?.target?.value.slice(0, 10)
                                            : e?.target?.value.replace(/\D/g, "")
                                        );
                                      }}
                                    />
                                    <Box>
                                      {submitCount ? (
                                        <Box
                                          className={`text-start mt-2 ${style.Error}`}
                                        >
                                          {errors?.otpM}
                                        </Box>
                                      ) : null}
                                    </Box>
                                  </Box>

                                  <Box className={`pt-4 pb-2 text-center`}>
                                    <button
                                      className={`${style.loginButtons} p-0`}
                                      disabled={loading}
                                      onClick={() => {
                                        if (!loading) {
                                          handleSubmit();
                                        }
                                      }}
                                    >
                                      <Box className="d-flex">
                                        <Box
                                          className={`px-5 my-auto ${style.loginButtonHeading}`}
                                        >
                                          {loading
                                            ? "Loading....."
                                            : "Verify OTP"}
                                        </Box>

                                        {/* <Box className="gx-0">
                                        <FaMobileAlt
                                          className={`${style.loginIcon}`}
                                        />
                                        <img
                                          width="55"
                                          src={`${WEB_URL}/buttonShape.svg`}
                                          alt="logoImage"
                                          className=""
                                        />
                                      </Box> */}
                                      </Box>
                                    </button>
                                  </Box>
                                </Box>
                              </Box>
                            </Box>
                          </>
                        )}
                      </Formik>
                    </>
                  )}
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
        {/* <Box className="col d-none d-md-flex"> */}
        {/* <Box className={`${style.leftDiv} col-5 d-lg-block d-none`}> */}
        {/* <Box className={`${style.svgIconDiv}`}> */}
        {/* <img
            className={`${style.loginSvg}`}
            src={`${WEB_URL}/LoginImage.gif`}
            src={`${WEB_URL}/newLoginImage.png`}
          /> */}
        {/* </Box> */}
        {/* </Box> */}
      </Box>
      {/* </Box > */}
      {/* </Box> */}

      {/* Old Sign UP Page */}
      {/* <Box className={`${style.parentSignContainer}`}>
        <Box className={style.Signlogo}>
          <img src={`${WEB_URL}/OceanFinvestLogo.png`} alt="logoImage" />
        </Box>
        <Box className={`row ${style.SigncornerImage}`}>
          <Box className="col-12">
            <Box className="row justify-content-center">
              <Box className={`col-9 ${style.SigncenterImage}`}>
                <Box className="row justify-content-center">
                  <Box
                    className={`col-auto justify-content-center align-items-center ${style.SignForm}`}
                  >
                    <span className={`text-center ${style.SignHeading}`}>
                      {!emailVerify ? "Sign Up" : "Sign Up OTP"}
                    </span>
                    <Box className="row justify-content-center">
                      {emailVerify ? (
                        <>
                          <Formik
                            initialValues={Form}
                            validationSchema={BYPASS_VALIDATION ? undefined : SignUpSchema}
                            enableReinitialize
                            onSubmit={(values) => {
                              signupApi(values);
                            }}
                          >
                            {({
                              values,
                              handleChange,
                              handleBlur,
                              handleSubmit,
                              isSubmitting,
                              errors,
                              touched,
                              setFieldValue,
                              submitCount,
                            }) => (
                              <>
                                <Box className="col-auto">
                                  <Box className={`mt-3 ${style.SigntextIcon}`}>
                                    <Box className={`ms-1 ${style.SignIcon}`}>
                                      <MdEmail className={style.Icon} />
                                    </Box>
                                    <Input
                                      name="email"
                                      value={values.email}
                                      // type="email"
                                      placeholder="Enter your Email address"
                                      onChange={handleChange}
                                      maxLength={255}
                                    />
                                  </Box>
                                  {submitCount ? (
                                    <span className={style.ErrorValidation}>
                                      {errors.email}
                                    </span>
                                  ) : null}
                                  <Box className={`mt-4 ${style.SigntextIcon}`}>
                                    <Box className={`ms-1 ${style.SignIcon}`}>
                                      <FaMobileAlt
                                        className={`mx-1 ${style.MobIcon}`}
                                      />
                                    </Box>
                                    <Input
                                      // type="text"
                                      name="phone"
                                      placeholder="Enter your Mobile Number"
                                      maxLength={10}
                                      value={values.phone}
                                      onChange={(e: any) => {
                                        setFieldValue(
                                          "phone",
                                          e?.target?.value.length > 10
                                            ? e?.target?.value.slice(0, 10)
                                            : e?.target?.value.replace(
                                                /\D/g,
                                                ""
                                              )
                                        );
                                      }}
                                    />
                                  </Box>
                                  {submitCount ? (
                                    <span className={style.ErrorValidation}>
                                      {errors.phone}
                                    </span>
                                  ) : null}
                                  <Box className={`mt-4 ${style.SigntextIcon}`}>
                                    <Box className={`ms-1 ${style.SignIcon}`}>
                                      <MdPerson className={style.Icon} />
                                    </Box>
                                    <Input
                                      name="username"
                                      value={values.username}
                                      placeholder="Enter your Username"
                                      maxLength={225}
                                      onChange={handleChange}
                                    />
                                  </Box>
                                  {submitCount ? (
                                    <span className={style.ErrorValidation}>
                                      {errors.username}
                                    </span>
                                  ) : null}
                                  <Box className={`mt-4 ${style.SigntextIcon}`}>
                                    <Box className={`ms-1 ${style.SignIcon}`}>
                                      <IoMdKey className={style.Icon} />
                                    </Box>
                                    <Input
                                      name="password"
                                      value={values.password}
                                      type={showpass ? "password" : "text"}
                                      placeholder="Enter your Password"
                                      onChange={handleChange}
                                      maxLength={20}
                                    />

                                    <Box className={style.SigneyeIcon}>
                                      {showpass === true ? (
                                        <AiOutlineEye
                                          onClick={() => showpasword()}
                                          className={style.signEyeOpen}
                                        />
                                      ) : (
                                        <AiOutlineEyeInvisible
                                          onClick={() => showpasword()}
                                          className={style.signEyeClosed}
                                        />
                                      )}
                                    </Box>
                                  </Box>
                                  {submitCount ? (
                                    <span className={style.ErrorValidation}>
                                      {errors.password}
                                    </span>
                                  ) : null}

                                  <Box className="row mt-5 justify-content-center">
                                    <Ripples
                                      className={`${style.SignButton} ${style.mybtnclass32}`}
                                      onClick={() => {
                                        handleSubmit();
                                      }}
                                      aria-disabled={loading}
                                    >
                                      {loading ? "Loading..." : "Sign Up"}
                                    </Ripples>
                                  </Box>

                                  <Box className=" row justify-content-center mt-3 mt-md-0">
                                    <Ripples
                                      className={`col-auto ${style.mybtnclass32}`}
                                    >
                                      <button
                                        className={`row justify-content-between  p-0 ${style.SignForgetbutton} `}
                                        onClick={() => router.push("/Login")}
                                      >
                                        <Box
                                          className={`col-auto ${style.SigncircleIcon}`}
                                        >
                                          <MdLogin
                                            className={`${style.size}`}
                                          />
                                        </Box>
                                        <Box className="col-auto pt-1">
                                          <span className={style.Signquestion}>
                                            Already have an account?{" "}
                                          </span>
                                          <span className={style.Signfptxt}>
                                            Log In
                                          </span>
                                        </Box>
                                      </button>
                                    </Ripples>
                                  </Box>
                                </Box>
                              </>
                            )}
                          </Formik>
                        </>
                      ) : (
                        <>
                          <Formik
                            initialValues={FormOtp}
                            validationSchema={BYPASS_VALIDATION ? undefined : OTPSchema}
                            enableReinitialize
                            onSubmit={(values) => {
                              signupVerifyApi(values);
                            }}
                          >
                            {({
                              values,
                              handleChange,
                              handleBlur,
                              handleSubmit,
                              isSubmitting,
                              errors,
                              touched,
                              setFieldValue,
                              submitCount,
                            }) => (
                              <>
                                <Box className="col-auto">
                                  <Box className={`mt-3 ${style.SigntextIcon}`}>
                                    <Box className={`ms-1 ${style.SignIcon}`}>
                                      <MdEmail className={style.Icon} />
                                    </Box>
                                    <Input
                                      name="otpE"
                                      placeholder="Enter Email OTP"
                                      maxLength={6}
                                      value={values.otpE}
                                      onChange={(e: any) => {
                                        setFieldValue(
                                          "otpE",
                                          e?.target?.value.length > 6
                                            ? e?.target?.value.slice(0, 6)
                                            : e?.target?.value.replace(
                                                /\D/g,
                                                ""
                                              )
                                        );
                                      }}
                                    />
                                  </Box>
                                  {submitCount ? (
                                    <span className={style.ErrorValidation}>
                                      {errors.otpE}
                                    </span>
                                  ) : null}
                                  <Box className={`mt-4 ${style.SigntextIcon}`}>
                                    <Box className={`ms-1 ${style.SignIcon}`}>
                                      <FaMobileAlt
                                        className={`mx-1 ${style.MobIcon}`}
                                      />
                                    </Box>
                                    <Input
                                      name="otpM"
                                      placeholder="Enter Mobile OTP"
                                      maxLength={6}
                                      value={values.otpM}
                                      onChange={(e: any) => {
                                        setFieldValue(
                                          "otpM",
                                          e?.target?.value.length > 10
                                            ? e?.target?.value.slice(0, 10)
                                            : e?.target?.value.replace(
                                                /\D/g,
                                                ""
                                              )
                                        );
                                      }}
                                    />
                                  </Box>
                                  {submitCount ? (
                                    <span className={style.ErrorValidation}>
                                      {errors.otpM}
                                    </span>
                                  ) : null}
                                  <Box className="row mt-5 justify-content-center">
                                    <button
                                      className={style.SignButton}
                                      onClick={() => handleSubmit()}
                                      disabled={loading}
                                    >
                                      {loading ? "Loading..." : "Verify OTP"}
                                    </button>
                                  </Box>
                                </Box>
                              </>
                            )}
                          </Formik>
                        </>
                      )}
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </Box> */}
    </>
  );
};

export default SignupModule;
