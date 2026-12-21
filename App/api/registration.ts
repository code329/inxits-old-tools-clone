import { showToast } from "@App/services/displayErrorService";
import api from "@App/utils/api";
import { decryptDataResponse } from "@App/utils/helpers";

// Checks the KYC status for a user using the provided request body.
// If the backend response code is 201, the raw response is returned directly.
// Otherwise, decrypts the response data before returning it.
export const checkKYCStatus = async (body: any) => {
  let responseObj = await api.post("/kyc/checkKYCStatus", body);

  if (responseObj?.data?.code === 201) {
    return responseObj;
  }
  if (responseObj) {
    let data = await decryptDataResponse(responseObj?.data);
    return { data };
  } else {
    return responseObj;
  }
};
