import React, { FC, useEffect, useReducer, useState } from "react";
import style from "./login.module.scss";
import { useRouter } from "next/router";
import { initialState, LoginReducer } from "./loginReducer";
import { ActiveTypes, LoginFormData, LOGIN_ACTION_TYPES } from "./loginTypes";
import { MdPerson } from 'react-icons/md';
import { AiOutlineEye } from 'react-icons/ai';
import { BiKey } from 'react-icons/bi';
import { MdPersonAddAlt } from 'react-icons/md';


// var localStorage: Storage;
const headerText: any = {
  login: "Please login using your account",
  fp: "Forgot Password?",
  otp: "Verify OTP",
};

const LoginModuleOld: FC = () => {
  const [state, dispatch] = useReducer(LoginReducer, initialState);
  const setLoginForm = (formValues: LoginFormData) => {
    dispatch({ type: LOGIN_ACTION_TYPES.DO_LOGIN, payload: formValues });
  };

  const setMessage = (payload: string) => {
    dispatch({
      type: LOGIN_ACTION_TYPES.ERROR,
      payload,
    });
  };

  const router = useRouter();
  const [active, setactive] = useState<ActiveTypes>("login");
  const [passwordType, setpasswordType] = useState<"password" | "text">(
    "password"
  );
  const [loading, setloading] = useState<boolean>(false);

  useEffect(() => {
    router.prefetch("/");
    return () => { };
  }, []);

  const changeActive = () => {
    setMessage("");
    setactive((prev) => (prev == "login" ? "fp" : "login"));
  };

  const togglePasswordType = () => {
    setpasswordType((prev) => (prev == "password" ? "text" : "password"));
  };

  return (
    <div >
      {/* <header className={style.header}>
        <div className={style.headerContainer}>
          <div
            style={{
              paddingBottom: "0.5rem",
              paddingTop: "0.5rem",
            }}
          >
            <div className="container">
              <div className="row row-cols-2 align-items-center justify-content-between">
                <div className="col d-flex align-items-center">
                  <div className={`${style.logoSection}`}>
                    <img
                      // width={100}
                      // height={30}
                      src={`${WEB_URL}/logo.png`}
                      alt="logo"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header> */}
      {/* <div className="container"> */}
        {/* <div className="row">
          <div className="col-12 col-sm-8 mt-3 my-sm-auto">
            <div className="ms-auto">
              <div className="row">
                <div className="col-12">
                  <h2 className="text-white text-center">
                    MEET YOUR FUTURE<br></br>
                    GOALS WITH FINCART
                  </h2>
                </div>
              </div>
              <div className="row">
                <div className="col-12">&nbsp;</div>
              </div>
              <div className="row">
                <div className="col-12">
                  <div className="text-center" style={{ color: "#B3DAFF" }}>
                    At Fincart, our endeavor is not to sell you yet another
                    financial product but help you with a completely customized
                    solution and guide you in your financial journey.
                  </div>
                </div>
              </div>
              <div className="row">
                <div className="col-12">&nbsp;</div>
              </div>
              <div style={{ borderBottom: "solid 1px #FAAC05" }}></div>
              <div className="row">
                <div className="col-12">&nbsp;</div>
              </div>
              
              <div className="row">
                <div className="col-12">
                  <div className="text-center">
                    <img
                      src={`${WEB_URL}/investment_icon.png`}
                      alt="logo"
                      className="img-fluid"
                    ></img>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-12 col-sm-4">
            <div className="mt-3 mt-sm-auto align-items-start align-items-center">
              <div className={style.loginContainer}>
                <div className={style.loginBox}>
                  <div className="text-center pt-4">
                    {/* @ts-ignore */}
                    {/* <Text
                      className={style.pleaselogin}
                      color="default"
                      size="h6"
                    >
                      {headerText[active]}
                    </Text>
                    {state?.alertMessage ? (
                      <Text
                        css={{ fontSize: "0.7rem" }}
                        className="text-danger"
                      >
                        {state?.alertMessage}
                      </Text>
                    ) : null}
                  </div>
                  <LoginForm
                    setMessage={setMessage}
                    initValues={state.loginData}
                    setLoginForm={setLoginForm}
                    handleData={() => { }}
                    togglePasswordType={togglePasswordType}
                    passwordType={passwordType}
                    active={active}
                    changeActive={changeActive}
                    loading={loading}
                  />
                </div>
              </div>
            </div>
          </div>
        </div> */} 
        <div className={style.loginMainPage}>
                <div className={style.LoginPageTitle}>
                    <h2>Build and Expand your investment with Ocean Finvest</h2>
                    <img src="MaskGroup6.png" alt="maskgroup" />
                </div>
                <div className={style.FormMain}>
                    <div className={style.div} style={{ borderRadius: "50% 50% 0% 0% / 100% 100% 0% 0%", background: "#05447A", height: "3rem" }}></div>
                    <div className={style.LoginForm}>
                        <span className={style.LoginHeading}>Login</span>
                        <div className={style.textIcon}>
                            <div className={style.Icon}>
                                <MdPerson style={{ background: "white", paddingRight: "5px", color: " #05447A", fontSize: "1.7rem" }} />
                            </div>
                            <input type="text" />
                        </div>
                        <div className={style.textIcon}>
                            <div className={style.Icon}>
                                <BiKey style={{ background: "white", paddingRight: "5px", color: " #05447A", fontSize: "1.7rem" }} />
                            </div>
                            <input type="password" />
                            <div className={style.eyeIcon}>
                                <AiOutlineEye style={{ background: "white", paddingRight: "5px", color: " #05447A", fontSize: "1.7rem" }} />
                            </div>
                        </div><br />
                        <button className={style.loginButton}>Login</button><br />
                        <button className={style.Forgetbutton}>
                            <div className={style.circleIcon}>
                                <MdPersonAddAlt style={{ color: "black" }} />
                            </div>
                            <div className={style.fptxt}>Forgot Your password?</div></button><br />
                        <span className={style.question}>Don't have an account?</span><br />
                        <button className={style.Forgetbutton}>
                            <div className={style.circleIcon}>gjk</div>
                            <div className={style.fptxt}>Create an account</div></button><br />
                    </div>
                </div>
            </div>
      </div>
       
    // </div>
  );
};

export default LoginModuleOld;
