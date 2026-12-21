import api from "@App/utils/api";
import { decryptDataResponse } from "@App/utils/helpers";

// Fetches the AMC master list used to populate AMC selection controls.
// The response is decrypted before being returned to the caller.
export const amcMasterApi = async () => {
  let responseObj = await api.get("/schemes/amc-master");

  if (responseObj) {
    let data = await decryptDataResponse(responseObj?.data);
    return { data };
  } else {
    return responseObj;
  }
};

// Fetches available scheme categories from the backend.
// The decrypted response payload contains category information.
export const schemCategoryApi = async () => {
  let responseObj = await api.get("/schemes/scheme-category");

  if (responseObj) {
    let data = await decryptDataResponse(responseObj?.data);
    return { data };
  } else {
    return responseObj;
  }
};

// Requests a filtered list of schemes from the backend using the provided body payload.
// Decrypts the backend response and returns the parsed data.
export const schemesGetListApi = async (body: any) => {
  let responseObj = await api.post("/schemes/getList", body);

  if (responseObj) {
    let data = await decryptDataResponse(responseObj?.data);
    return { data };
  } else {
    return responseObj;
  }
};

// Retrieves all bank details for an investor by ID.
// The response data is decrypted before being returned.
export const bankListApi = async (id:number) => {
  let responseObj = await api.post(`/bank-details/investor-get-all-banks/${id}`);

  if (responseObj) {
    let data = await decryptDataResponse(responseObj?.data);
    return { data };
  } else {
    return responseObj;
  }
};
