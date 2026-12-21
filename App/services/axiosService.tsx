import { getUser } from "@App/utils/helpers";
import { AxiosError } from "axios";
import { Fragment, useContext, useEffect } from "react";
// import { AuthContext } from "../contexts/AuthContext";
import axios from "../utils/api";

const serverErrorMsg = "Server Error";
const serverErrorCode = 500;

const formatError = (err: any) => {
  let val: any = {
    msg: serverErrorMsg,
    status: err?.status || serverErrorCode,
    field: null,
  };
  if (typeof err?.data == "string") {
    val.msg = err?.data || serverErrorMsg;
  } else if (err?.data?.err?.errors) {
    //format sequelize error
    const firstSeqError = err?.data?.err?.errors?.[0];
    val.msg = firstSeqError?.message || serverErrorMsg;
    val.field = firstSeqError?.path;
  } else if (err?.data?.data?.length) {
    //format JOI error
    const firstJoiError = err?.data?.data?.[0];
    val.msg = firstJoiError?.message || serverErrorMsg;
    val.field = firstJoiError?.path;
  } else if (err?.data?.required) {
    //format express validator error
    let firstExpressError = err?.data?.required?.errors?.[0];
    val.msg = firstExpressError?.msg || serverErrorMsg;
    val.field = firstExpressError?.param;
  }
  return val;
};

const AuthGuard = ({ children }: any) => {
  //   const { signOut }: any = useContext(AuthContext);
  useEffect(() => {
    const requestInterceptor = axios.interceptors.request.use(
      (config: any) => {
        const user = getUser();
        config.headers.authorization = user?.token;
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    const responseInterceptor = axios.interceptors.response.use(
      (response) => {
        // Modify the response data here
        return response;
      },
      async (err: AxiosError) => {
        console.log(
          "api request err-------------------",
          err?.response?.data,
          err?.response?.request?._url
        );
        if (err?.response?.status === 401) {

          //   if (signOut) {
          //     await signOut(() => {});
          //   }
        }
        const errorLog = formatError(err?.response);
        return Promise.reject(errorLog);
      }
    );

    // Clean up interceptors on unmount
    return () => {
      axios.interceptors.request.eject(requestInterceptor);
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, []);
  return <Fragment>{children}</Fragment>;
};

export default AuthGuard;
