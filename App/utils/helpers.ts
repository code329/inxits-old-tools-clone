import {
  MESSAGES,
  MENU_PREFIX,
  ENC_SECRET_KEY,
  USER_DETAILS,
  TOKEN_PREFIX,
  USER_DATA,
  SERVER_FILE_PATH,
  AES_KEY_ENCRYPTION_RESPONSE,
} from "./constants";
import HttpStatusCode from "./httpStatus";
import CryptoJS from "crypto-js";
import { BYPASS_VALIDATION, DEV_USER } from "@App/devBypass";
var converter = require('number-to-words');


// export const setLS = (key: string, data: any) => {
//   if (typeof window !== "undefined") {
//     localStorage.setItem(key, JSON.stringify(data));
//   }
// };

// export const getLS = (key: string) => {
//   if (typeof window !== "undefined") {
//     let data = localStorage.getItem(key);
//     if (data) {
//       return JSON.parse(data);
//     }
//     return null;
//   }
//   return null;
// };

export const encryptDataForUser = (data: any) => {
  try {
    return CryptoJS.AES.encrypt(
      JSON.stringify(data),
      ENC_SECRET_KEY
    ).toString();
  } catch (error) {
    return null;
  }
};

export const decryptDataForUser = (cipherText: any) => {
  try {
    const bytes = CryptoJS.AES.decrypt(cipherText, ENC_SECRET_KEY);
    const decryptedData = bytes.toString(CryptoJS.enc.Utf8);
    return JSON.parse(decryptedData);
  } catch (error) {
    return null;
  }
};

export const setLS = (key: string, data: any) => {
  if (typeof window !== "undefined") {
    const encrypt_Data: any = encryptDataForUser(data);
    localStorage.setItem(key, encrypt_Data);
  }
};

export const getLS = (key: string) => {
  if (typeof window !== "undefined") {
    let data = localStorage.getItem(key);

    if (data) {
      return decryptDataForUser(data);
    }
    // LOCAL ONLY: act as logged in when there is no real session
    if (BYPASS_VALIDATION && key === USER_DATA) return DEV_USER;
    return null;
  }
  return null;
};

/** @get_logged_in_user_data */
export const getUser = () => {
  return getLS(USER_DATA);
};

/** @set_logged_in_user_data */
export const setUser = (data: any) => {
  setLS(USER_DATA, data);
};

export const getMessageFromStatus = (
  status: HttpStatusCode,
  msg: string | null
) => {
  switch (status) {
    case 401:
      return msg || MESSAGES.INVALID_LOGIN;
    case 409:
      return msg || MESSAGES.ALREADY_EXIST;
    case 500:
      return msg || MESSAGES.SERVER_ERROR;
    default:
      return MESSAGES.SERVER_ERROR;
  }
};

//format err
export const formatError = (err: any) => {
  let val: any = { msg: "", status: null, field: null };
  if (typeof err?.data == "string") {
    val.msg = getMessageFromStatus(err?.status, err?.data);
    val.status = err.status;
  } else if (err?.data?.err?.errors) {
    //format sequelize error
    let e = err?.data?.err?.errors;

    val = [];
    for (let iterator of e) {
      val.push({
        msg: iterator.message,
        field: iterator.path,
        status: err.status,
      });
    }
  } else if (err?.data?.required) {
    //format express validator error
    let e = err?.data?.required.errors;

    val = [];
    for (let iterator of e) {
      val.push({
        msg: iterator.msg,
        field: iterator.param,
        status: err.status,
      });
    }
  } else {
    val.msg = getMessageFromStatus(err?.status, null)
      ? getMessageFromStatus(err?.status, null)
      : err.data.msg;
    val.status = err?.status;
  }
  return val;
};

// for formate date
export const dateFormater = (dateValue: Date) => {
  return new Date(dateValue).toLocaleDateString();
};

export const formatDate = (date: any, format: string = "") => {
  var d = new Date(date),
    month = "" + (d.getMonth() + 1),
    day = "" + d.getDate(),
    year = d.getFullYear();

  if (month.length < 2) month = "0" + month;
  if (day.length < 2) day = "0" + day;

  if (format == "m-d-y") {
    return [month, year, day].join("-");
  } else if (format == "d-m-y") {
    return [day, month, year].join("-");
  } else if (format == "d-m") {
    return [day, month].join("-");
  } else if (format == "d/m/y") {
    return [day, month, year].join("/");
  } else if (format == "m/d/y") {
    return [month, day, year].join("/");
  } else {
    return [year, month, day].join("-");
  }
};

// generate unique number
export const getUniqueNumber = (prefix: string | null) => {
  var date = new Date();
  var components = [
    prefix,
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
    date.getMilliseconds(),
  ];

  return components.join("");
};

// checking object is empty or not
export const isEmptyObj = (obj: any): boolean => {
  return Object.keys(obj).length === 0;
};

/**
 *
 * @ENCRYPTION_DECRYPTION
 * //* algorithm = "AES/CBC/PKCS5PADDING"
 */
export const encryptData = (data: any, noString = false) => {
  if (!data) return null;
  try {
    const stringified: string = noString ? data : JSON.stringify(data);
    // const stringified: any = CryptoJS.lib.WordArray.create(data);
    const key = CryptoJS.enc.Utf8.parse(ENC_SECRET_KEY);
    const iv = CryptoJS.lib.WordArray.create();
    return CryptoJS.AES.encrypt(stringified, key, { iv }).toString();
  } catch (e) {
    console.log(e);
  }
};

export const decryptData = (cipherText: any) => {
  if (!cipherText) return null;
  try {
    const key = CryptoJS.enc.Utf8.parse(ENC_SECRET_KEY);
    const iv = CryptoJS.lib.WordArray.create();
    return JSON.parse(
      CryptoJS.AES.decrypt(cipherText, key, { iv }).toString(CryptoJS.enc.Utf8)
    );
  } catch (e) {
    console.log(e);
    return null;
  }
};

export const getArryOfDMY = (date: any): number[] => {
  if (!date) return [];

  const d = new Date(date);
  const day = d.getDate();
  const month = d.getMonth() + 1;
  const year = d.getFullYear();
  return [day, month, year];
};

export const compareDates = (
  date1: any,
  date2: any,
  check: "lt" | "gt" | "lte" | "gte" | "eq"
): boolean | null => {
  if (!date1 || !date2) return null;

  const d1 = new Date(date1);
  const d2 = new Date(date2);

  switch (check) {
    case "lt":
      return d1 < d2;
      break;

    case "gt":
      return d1 > d2;
      break;

    case "lte":
      return d1 <= d2;
      break;

    case "gte":
      return d1 >= d2;
      break;

    case "eq":
      return +d1 === +d2;
      break;

    default:
      return null;
  }
};

export const convertBase64 = (file: any) => {
  if (!file) return null;
  return new Promise((resolve, reject) => {
    const fileReader = new FileReader();
    fileReader.readAsDataURL(file);
    fileReader.onload = () => {
      resolve(fileReader.result);
    };
    fileReader.onerror = (error) => {
      reject(error);
    };
  });
};

export const openTab = (url: string, self = false) => {
  const link = document.createElement("a");
  link.href = url;
  if (!self) link.target = "_blank";
  document.body.appendChild(link);
  link.click();
  link.remove();
};

export const downloadFile = (dataurl: string, filename: string) => {
  const link: any = document.createElement("a");
  document.body.appendChild(link);
  link.style = "display: none";
  link.href = dataurl;
  link.download = filename;
  link.click();
  document.body.removeChild(link);
};

export const checkSessionTimer = () => {
  // *****CHECK TOKEN EXPIRY***** //
  const TOKEN: any = getLS(TOKEN_PREFIX) || null;
  if (!TOKEN) return { status: false, remainingTime: 0, TOKEN };
  const current: number = new Date().getTime();
  const iat: number = TOKEN?.local_iat || 0;
  const remainingTime: number = iat - current;
  if (remainingTime <= 60) {
    return { status: false, remainingTime, TOKEN };
  }
  return { status: true, remainingTime, TOKEN };
};

/**
 * @GET_ARRA_FROM_KEY_VALUE_PAIR
 * @param data {[],[]}
 * @param key ""
 * @returns []
 */
export const getArrayFromKey = (data: any[], key: string) => {
  let result: any[] = [];
  if (!data || !key) return result;

  const arr = data.filter((i) => i.Key === key);

  return arr?.[0]?.Value || [];
};

export const plainBase64 = (base64File: string) => {
  if (!base64File) return null;
  return base64File.split("base64,")[1];
};

export const calculateAge = (
  birthdate: string
): { years: number; months: number; days: number } => {
  const now: Date = new Date();

  const yearNow: number = now.getFullYear();
  const monthNow: number = now.getMonth();
  const dateNow: number = now.getDate();

  const dob: Date = new Date(birthdate);

  const yearDob: number = dob.getFullYear();
  const monthDob: number = dob.getMonth();
  const dateDob: number = dob.getDate();

  let years: number = yearNow - yearDob;
  let months: number;

  if (monthNow >= monthDob) {
    months = monthNow - monthDob;
  } else {
    years--;
    months = 12 + monthNow - monthDob;
  }

  let days: number;
  if (dateNow >= dateDob) {
    days = dateNow - dateDob;
  } else {
    months--;
    days = 31 + dateNow - dateDob;

    if (months < 0) {
      months = 11;
      years--;
    }
  }

  return { years, months, days };
};

// Rinkal : calculate age by date of birth

export const ageCalculate = (dob: any) => {
  const birthDate = new Date(dob);
  const today = new Date();

  if (birthDate > today) {
    return null; // Return null for future dates
  }

  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDifference = today.getMonth() - birthDate.getMonth();

  if (
    monthDifference < 0 ||
    (monthDifference === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  return age;
};

export const isNumeric = (value: string) => {
  if (value == undefined) return false;

  return !isNaN(+value);
};

export const Capitalize = (strValue: string) => {
  if (strValue == undefined) return false;

  return strValue.charAt(0).toUpperCase() + strValue.slice(1);
};

export const getFilePath = (path: string) => {
  return path ? `${SERVER_FILE_PATH}/${path}` : path;
};

export const decryptedResponse = (cipherText: any, key: any) => {
  try {
    const encryptedArray = cipherText.split(":");

    const iv = encryptedArray[0];
    // const aeskey = Buffer.from(key, "base64url");

    // const ivForDecryption = Buffer.from(iv, "base64url");

    // const decipher = CryptoJS.createDecipheriv('aes-192-cbc', aeskey, ivForDecryption);
    // const decipher = CryptoJS.createDecipheriv('aes-192-cbc', aeskey, ivForDecryption);
    const bytes = CryptoJS.AES.decrypt(encryptedArray[1], key, { iv: iv });

    const decryptedData = bytes.toString(CryptoJS.enc.Utf8);

    // let decrypted = decipher.update(encryptedArray[1], 'base64url', 'utf8');
    // decrypted += decipher.final('utf8');

    return {
      decryptedData: JSON.parse(decryptedData),
      iv: iv,
    };
  } catch (error) {
    console.log(error, "Error occurred here ...");
  }
};

export const decryptDataResponse = async (data: any) => {
  let bytes = CryptoJS.AES.decrypt(data, AES_KEY_ENCRYPTION_RESPONSE);
  let decryptedData = bytes.toString(CryptoJS.enc.Utf8);
  let parseData = JSON.parse(decryptedData);
  return parseData;
};


export const formatNumber = (value: any) => {
  if (Number.isInteger(value)) {
    return value.toString(); // Return as string without decimals
  } else {
    return value.toFixed(2); // Return with 2 decimal places
  }
}

export const tooltipData = {
  PE: 'The Price to Earnings Ratio, also known as the Price to Earnings Multiple, is the ratio of the weighted average of underlying share prices to earnings per share (EPS).',
  PB: "The price/book (P/B) ratio of a fund is the weighted average of the price/book ratios of all the stocks in a fund's portfolio.",
  CAGR: 'CAGR or Compound Annual Growth Rate is a measure of the annualised growth of an investment over a specific period.',
  SORTINO_RATIO: "The Sortino ratio is a risk-adjustment metric used to determine the additional return for each unit of downside risk",
  ALPHA: "Alpha measures the excess or deficit in a fund’s performance against a benchmark index.",
  BETA: "Beta is a measure of fluctuations in the fund against the fluctuations in a benchmark index.",
  SHARPE_RATIO: "The Sharpe ratio is a measure of a fund’s potential risk-adjusted performance as compared to a risk free asset.",
  JENSEN_ALPHA: "Jensen’s alpha measures how much of the portfolio's rate of return is attributable to the manager's ability to deliver above-average returns, adjusted for market risk.",
  EXPENSE_RATIO: "Expense ratio of a mutual fund is the annual fee you pay to the AMC for the management and operation of the fund.",
  VOLATILITY: "Annualized Volatility",
  INFO_RATIO: "Information Ratio (IR) is a quantitative measure used to evaluate the performance of a fund as compared to a benchmark index, factoring in the volatility of the returns.",
  TREYNOR_RATIO: "Treynor ratio is a performance measure used to assess how much additional return a portfolio generated for every unit of risk assumed, compared to a risk free asset.",
  MAX_DRAWDOWN: "A max drawdown (MDD) is the most observed loss when the funds in a portfolio are measured from their peak to their trough, prior to a new peak forming.",
  AUM: "Assets Under Management",
  ASC: "Click to sort ascending",
  DESC: "Click to sort descending",
  CancelSort: "Click to cancel sorting"
}

export const SortCssClass = "d-flex justify-content-between align-items-center"
export const SortCssClassRight = "d-flex justify-content-end align-items-center"

export const numberToWordsIndian = (amount: any) => {

  if (amount === 0) return 'Zero only';

  const scales = [
    { value: 10000000, name: 'Crore' },
    { value: 100000, name: 'Lakh' },
    { value: 1000, name: 'Thousand' },
    { value: 1, name: '' }
  ];

  let word = '';
  let remainder = amount;

  for (let i = 0; i < scales.length; i++) {
    const scaleValue = scales[i].value;
    const scaleName = scales[i].name;

    const scaleAmount = Math.floor(remainder / scaleValue);
    if (scaleAmount > 0) {
      const scaleWords = converter.toWords(scaleAmount);
      word += `${scaleWords.charAt(0).toUpperCase() + scaleWords.slice(1)} ${scaleName} `;
      remainder %= scaleValue;
    }
  }

  return word.trim() + ' Only';
}