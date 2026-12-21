import api from "@App/utils/api";
import { decryptDataResponse, decryptedResponse } from "@App/utils/helpers";

// Sends user login credentials to the authentication endpoint.
// Decrypts and returns the backend response payload.
export const login = async (body: any) => {
  let responseObj = await api.post("/authentication/login", body);

  if (responseObj) {
    let data = await decryptDataResponse(responseObj?.data);
    return { data };
  } else {
    return responseObj;
  }
};

// Sends signup data to request an OTP for new user registration.
// The response is decrypted and returned to the caller.
export const Signup = async (body: any) => {
  let responseObj = await api.post("/authentication/singup", body);

  if (responseObj) {
    let data = await decryptDataResponse(responseObj?.data);
    return { data };
  } else {
    return responseObj;
  }
};

// Verifies the signup OTP during new account registration.
// Returns decrypted confirmation or error details.
export const SignupVerify = async (body: any) => {
  let responseObj = await api.post("/authentication/singup_verify", body);

  if (responseObj) {
    let data = await decryptDataResponse(responseObj?.data);
    return { data };
  } else {
    return responseObj;
  }
};

// Initiates the forgot-password flow by requesting a reset OTP.
// The backend response is decrypted before returning.
export const forgotPassword = async (body: any) => {
  let responseObj = await api.post("/authentication/forgotpassword", body);

  if (responseObj) {
    let data = await decryptDataResponse(responseObj?.data);
    return { data };
  } else {
    return responseObj;
  }
};

// Validates the OTP received during the forgot-password flow.
// Returns decrypted validation results from the backend.
export const validate_FP_OTP = async (body: string) => {
  let responseObj = await api.post("/authentication/validateOTP", body);

  if (responseObj) {
    let data = await decryptDataResponse(responseObj?.data);
    return { data };
  } else {
    return responseObj;
  }
};

// Sends a password reset request for an authenticated user.
// The response is decrypted and returned.
export const userForgotPassword = async (body: any) => {
  let responseObj = await api.post("/user/forget", body);

  if (responseObj) {
    let data = await decryptDataResponse(responseObj?.data);
    return { data };
  } else {
    return responseObj;
  }
};

// Verifies the OTP for user password recovery.
// Decrypts the backend response and returns the result.
export const userForgotOtp = async (body: any) => {
  let responseObj = await api.post("user/forget_verify", body);

  if (responseObj) {
    let data = await decryptDataResponse(responseObj?.data);
    return { data };
  } else {
    return responseObj;
  }
};

// Sends a request to change the user's password.
// The response payload is decrypted and returned.
export const changePassword = async (body: any) => {
  let responseObj = await api.post("user/changePassword", body);

  if (responseObj) {
    let data = await decryptDataResponse(responseObj?.data);
    return { data };
  } else {
    return responseObj;
  }
};
