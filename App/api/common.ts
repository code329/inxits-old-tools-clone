import api from "@App/utils/api";
import { decryptDataResponse } from "@App/utils/helpers";

// Fetches API constant values from the backend.
// This helper wraps the raw HTTP GET request and decrypts the response payload.
export const getApiConstant = async () => {
  let responseObj = await api.get("/common/api-constant");

  if (responseObj) {
    let data = await decryptDataResponse(responseObj?.data);
    return { data };
  } else {
    return responseObj;
  }
};

// Sends goal calculation input to the backend calculator endpoint.
// Returns a decrypted response payload containing calculated goal information.
export const getGoalCalculation = async (body: any) => {
  let responseObj = await api.post("/common/calculator/goal", body);

  if (responseObj) {
    let data = await decryptDataResponse(responseObj?.data);
    return { data };
  } else {
    return responseObj;
  }
};

// Requests an image path from the backend using type and url parameters.
// The backend returns an encrypted response which is decrypted before returning.
export const getImgatePath = async (params: any) => {
  let responseObj = await api.post(
    `/common/getImage/${params.type}/${params.url}`
  );

  if (responseObj) {
    let data = await decryptDataResponse(responseObj?.data);
    return { data };
  } else {
    return responseObj;
  }
};

// Fetches the list of available countries from the backend.
// The response is decrypted before being returned to the caller.
export const getCountryList = async () => {
  let responseObj = await api.post(`/common/getCountry`);

  if (responseObj) {
    let data = await decryptDataResponse(responseObj?.data);
    return { data };
  } else {
    return responseObj;
  }
};

// Fetches a list of states for the provided country ID.
// Decrypts backend response data before returning it.
export const getStateList = async (id: any) => {
  let responseObj = await api.post(`/common/getState/${id}`);

  if (responseObj) {
    let data = await decryptDataResponse(responseObj?.data);
    return { data };
  } else {
    return responseObj;
  }
};
