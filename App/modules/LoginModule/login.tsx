import Box from "@ui/Box/Box";
import Text from "@ui/Text/Text";
import { login } from "@App/api/login";
import { API_CONSTANT, WEB_URL } from "@App/utils/constants";
import { useRouter } from "next/router";
import { useContext, useState } from "react";
import style from "./login.module.scss";

import { getApiConstant } from "@App/api/common";
import { AuthContext } from "@App/contexts/AuthContext";
import { showToast } from "@App/services/displayErrorService";
import { setLS, setUser } from "@App/utils/helpers";
import { Formik } from "formik";
import { GoEye } from "react-icons/go";
import { IoIosEyeOff } from "react-icons/io";
import * as Yup from "yup";
import useSharedStore from "@App/shared/components/store";
import { BYPASS_VALIDATION, DEV_USER } from "@App/devBypass";

const regx: any = /^[a-zA-Z0-9]{6,}$/;
const LoginSchema = Yup.object().shape({
  email: Yup.string()
    .trim()
    .required("Username is required")
    .email("Invalid Username"),
  password: Yup.string().trim().required("Password is required"),
  // .matches(regx, "Invalid Password"),
});

const LoginModule = () => {
  const { authState, signIn }: any = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const { setIsAuthenticated } = useSharedStore();

  const [Form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showpass, setshowpass] = useState(true);
  const showpasword = () => {
    setshowpass(!showpass);
  };
  const router = useRouter();

  const handleApiConstant = async () => {
    try {
      const result = await getApiConstant();
      setLS(API_CONSTANT, result?.data?.data);
    } catch (error) {
      console.log("handleApiConstant: ", error);
    }
  };

  const loginApi = async (val: any) => {
    // LOCAL ONLY: skip the login API
    if (BYPASS_VALIDATION) {
      setUser(DEV_USER);
      signIn(DEV_USER);
      setIsAuthenticated(true);
      router.push("/FundsInFocus");
      return;
    }
    try {
      setLoading(true);
      const obj: any = {
        email: val?.email,
        password: val?.password,
      };
      const result: any = await login(obj);
      if (result?.data?.code === 200) {
        const user = result?.data?.data;

        setUser(user);
        signIn(user);
        setIsAuthenticated(true);

        handleApiConstant();
        setTimeout(() => {
          setLoading(false);
          showToast("success", result?.data?.msg);
          // router.push("/DashboardPage");
          router.push("/FundsInFocus");
        }, 600);
      }
    } catch (error) {
      setLoading(false);
    }
  };

  const handleKeyPress = (event: any, handleSubmit: any) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSubmit();
    }
  };

  return (
    <>
      {/* New Login Page */}
      <Box className={`${style.bg} `}
        style={{ backgroundImage: "url("+ WEB_URL+""+ "/" +"bg.jpg" + ")" }}>
      <Box
        className={`row g-0 ${style.parentContainer} `}
        // className="row g-0"
      >
        <Box
          className="col" 
        >
          {/* <Box className={style.logo}> */}
          {/* <img src={`${WEB_URL}/OceanFinvestLogo.png`} alt="logoImage" /> */}
          {/* <img src={`${WEB_URL}/logo.png`} alt="logoImage" />
          </Box> */}

          <Formik
            initialValues={Form}
            validationSchema={BYPASS_VALIDATION ? undefined : LoginSchema}
            enableReinitialize
            onSubmit={(values) => {
              loginApi(values);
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
              <Box className="row g-0">
                {/* <Box className="col-lg-4 col-10 mx-auto border border-primary authShadow border-opacity-25 rounded-4 p-5"> */}
                <Box className={`${style.authShadow} col-lg-4 col-10 mx-auto rounded-4 p-5`}>
                  <Box className="row  px-lg-4 px-2">
                  <Box className={style.logo}>
          {/* <img src={`${WEB_URL}/OceanFinvestLogo.png`} alt="logoImage" /> */}
          <img src={`${WEB_URL}/logo.png`} alt="logoImage" />
          </Box>
                    <Box className="text-center">
                      <Box className={`text-center ${style.loginTabRow}`}>
                        <Box className={`${style.loginActiveTab}`}>
                          <span
                            className={`${style.regiterButton}`}
                            onClick={() => router.push("/")}
                          >
                            Login
                          </span>
                        </Box>
                        <Box className={`${style.loginTab}`}>
                          <span
                            className={`${style.regiterButton}`}
                            onClick={() => router.push("/Signup")}
                          >
                            Register
                          </span>
                        </Box>
                      </Box>
                      <Box className={`mt-3 ${style.text}`}>
                        <Text size={"h3"} className="text-white" >Welcome !!</Text>
                      </Box>

                      <Box className={`${style.inputBox}`}>
                        <label>User name </label>
                        <input
                          type="text"
                          className={`form-control rounded ${style.inputField}`}
                          placeholder="Enter Username"
                          aria-label="Username"
                          aria-describedby="basic-addon1"
                          name="email"
                          maxLength={50}
                          value={values?.email}
                          onChange={handleChange}
                          id="basic-url"
                          onKeyDown={(event) =>
                            handleKeyPress(event, handleSubmit)
                          }
                        />
                        {submitCount ? (
                          <Box className={`text-start mt-2 ${style.Error}`}>
                            {errors?.email}
                          </Box>
                        ) : null}
                      </Box>

                      <Box className={`${style.inputBox}`}>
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
                            // type="text"
                            name="password"
                            value={values.password}
                            className={`form-control  mb-2 rounded ${style.inputField}`}
                            placeholder="Enter Password"
                            aria-label="Username"
                            aria-describedby="basic-addon1"
                            // value={values?.password}
                            type={showpass ? "password" : "text"}
                            onChange={handleChange}
                            maxLength={20}
                            onKeyDown={(event) =>
                              handleKeyPress(event, handleSubmit)
                            }
                          />

                          <Box className="mt-2 text-start">
                            {submitCount ? (
                              <Box className={`text-start mt-2 ${style.Error}`}>
                                {errors?.password}
                              </Box>
                            ) : null}
                          </Box>
                        </Box>
                      </Box>

                      <Box className={`d-flex justify-content-between ${style.forgotPassword}`}>

                        <Box className={` mb-3`}>
                          {/* <input
                            className="m-2"
                            type="checkbox"
                            // checked={firstPurchase ? true : false}
                            // onChange={() => setFirstPurchase((prev) => !prev)}
                            name="Remember Me"
                            value="Remember Me"
                          />
                          <label className={`${style.labelSize}`}>Remember Me</label> */}
                        </Box>
                        <Box>
                          <label
                            className={`${style.forgotPasswordButton}`}
                            onClick={() => router.push("/ForgetPassword")}
                          >
                            Forgot Password?
                          </label>
                        </Box>
                      </Box>
                      <Box className={`pt-4 pb-2 text-center`}>
                        <button
                          className={`${style.loginButtons} p-0`}
                          type="submit"
                          onClick={() => {
                            if (!loading)
                              handleSubmit();
                          }}
                        >
                          <Box className="d-flex">
                            <Box
                              className={`px-5 my-auto ${style.loginButtonHeading}`}
                            >
                              {loading ? (
                                <span
                                  className="spinner-border spinner-border-sm"
                                  role="status"
                                  aria-hidden="true"
                                ></span>
                              ) : (
                                "Login"
                              )}
                            </Box>
                      
                          </Box>
                        </button>
                      </Box>
                
                    </Box>
                  </Box>
                </Box>
              </Box>
            )}
          </Formik>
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
      </Box >
      </Box >
    </>
  );
};
export default LoginModule;
