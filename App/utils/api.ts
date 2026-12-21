import axios from "axios";
import { NODE_API_URL } from "./constants";
import { getUser } from "./helpers";
import { USE_MOCK_DATA } from "@App/devBypass";
import { showToast } from "@App/services/displayErrorService";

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
  } else if (err?.data?.code == 400) {
    //format express validator error
    let firstExpressError = err?.data
    val.msg = firstExpressError?.msg || serverErrorMsg;
    val.field = firstExpressError?.data;
  }
  return val;
};

/**
 * @MAIN
 */
const fetchClient = () => {
  const defaultOptions = {
    baseURL: NODE_API_URL,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Content-Type": "application/json",
    },
  };
  let instance = axios.create(defaultOptions);
  // LOCAL ONLY: answer from sample data instead of the network
  if (USE_MOCK_DATA) {
    instance.defaults.adapter = async (config: any) =>
      (await import("@App/mocks/mockApi")).mockAdapter(config);
  }
  instance.interceptors.request.use(async (config: any) => {
    const user = getUser();
    config.headers.Authorization = user?.token;
    return config;
  });

  instance.interceptors.response.use(
    (response) => response,
    async (err) => {
      if (err?.response?.data?.code == 500)
        if (err?.response?.data?.msg == "BSE STAR MF API ERROR")
          showToast(
            "error",
            "Technical error occurred, Kindly reach out to our admin team."
          );
        else
          showToast(
            "error",
            "Technical error occurred, Please try again in sometime."
          );
      else
        showToast(
          "error",
          err?.response?.data?.msg || err?.response?.data?.message
        );

      if (err?.response?.status === 401) {
        localStorage.clear();
      } else if (err?.message == "canceled") {
        return Promise.resolve({});
      }
      const errorLog = formatError(err?.response);
      return Promise.reject(errorLog);
    }
  );
  return instance;
};

export default fetchClient();
