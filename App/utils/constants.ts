import environment from "@App/environment";
import configFunc from "./config";
const config = configFunc(environment);

export const NODE_API_URL = config.ApiUrl;
export const SERVER_FILE_PATH = config.ApiUrl + "/static";
export const WEB_URL = config.WebUrl;

export const USER_DATA = "ocean_finvest__USER__";
export const TOKEN_PREFIX = "ocean_finvest__";
export const PERM_PREFIX = "ocean_finvest__PERM__";
export const MENU_PREFIX = "ocean_finvest__MENU__";
export const MANDATE_TXN_ID = "ocean_finvest__MANDATE_TXN_ID__";
export const API_CONSTANT = "ocean_finvest__API_CONSTANT__";
export const DL_POI_DATA = "ocean_finvest_pi_data__";
export const DL_POA_DATA = "ocean_finvest_pa_data__";
export const EXPLOREFILTERS = "ExploreFilters";
export const SITE_URL = "https://inxits.com";

export const TOKEN_S = "@_FINCART_JWT@@$$$$";

export const MOTILAL_PMS_PARTNER_ID = "73";

export const ENC_SECRET_KEY = "p2s5v8y/B?E(H+MbQeShVmYq3t6w9z$C";
export const CLIENT_SECRET_KEY = "264e3285b0934defa5067bfb4bc9d682";
export const CLIENT_ID = "fincartApp";

export const STATUS_VALUES = [
  { value: "Active", id: "1" },
  { value: "Inactive", id: "0" },
];

export const INITIAL_PAGE = 1;
export const INITIAL_LIMIT = 10;
export const MONTHS_IN_A_YEAR = 12;
export const DEFAULT_INFLATION_RATE = 0;
export const INFLATION_RATE = 6

export const MESSAGES = {
  INVALID_LOGIN: "Invalid credentials, Please try again.",
  ALREADY_EXIST: "Name already exist !",
  SERVER_ERROR: "Something went wrong !",
};

export const USER_DETAILS = `fincart__USER_DETAILS__`;
export const GOAL_DETAILS = "USER_GOAL_DETAILS";

export const MANDATE_TYPES = {
  Physical: "Physical",
  Emandate: "E-Mandate",
};

export const TransactionType: any = {
  Purchase: 1,
  Redemption: 2,
  SIP: 3,
  STP: 4,
  Switch: 5,
  SWP: 6,
};
export const OptionType: any = {
  'Growth': '-GR',
  'IDCW-P': '-DP',
  'IDCW-R': '-DR',
};

export const CartType = {
  Purchase: 1,
  Transfer: 2,
};
export const RedeemType = {
  All_Units: 1,
  Partial_Units: 2,
  Partial_Amounts: 3,
};

export const AddressProofType = {
  Aadhaar_Card: 1,
  Driving_Licence: 2,
  Passport: 3,
  Voter_Id: 4
};

export const RelationShip = [
  {
    value: "FATHER",

  }, {
    value: "SPOUSE"
  }
]

export const ACCOUNT_TYPE = [
  {
    value: 'SB',
    label: "Savings Bank"

  }, {
    value: 'CB',
    label: "Current Bank"
  }
]

export const FREQUENCY_TYPE = {
  WEEKLY: 1, MONTHLY: 2, YEARLY: 3
}

export const PAN_NO_REGEX = /^([A-Z]){5}([0-9]){4}([A-Z]){1}?$/;
export const AGE_REGEX = /^([0-9]){2}?$/;
export const EMAIL_REGEX = /^[A-Za-z0-9._%-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,4}$/;
export const MOBILE_REGEX = /^(\+\d{1,3}[- ]?)?\d{10}$/;
export const AES_KEY_ENCRYPTION_RESPONSE = "N1PCdw3M2B1TfJhoaY2mL736p2vCUc47";

export type GoalsSections = "GOAL_PLANNING" | "TAX_SAVING" | "QUICK_SIP";

export const NRI_PROFILE_TYPE_VALUE = "24";
export const NRI_PROFILE_TYPE_TEXT = "NON-RESIDENT INDIAN (NRI)";

export const KYC_STEPS = {
  REGISTRATION: 0,
  PAN_CHECK: 1,
  DIGILOCKER: 2,
  DIGILOCKER_CONSENT: 3,
  POI: 4,
  POA: 5,
  DECLARATION: 6,
  NOMINEE: 7,
  BANK_ACCOUNT: 8,
  IPV: 9
}

export const MEMBER_TYPE = {
  OWNER: 1,
  MEMBER: 2
}

export const getAddressProofType = async (address_proof_type: string) => {
  if (address_proof_type) {
    switch (address_proof_type) {
      case "aadhaarDigiLocker":
        return Number(AddressProofType.Aadhaar_Card).toString();
      case "dlDigiLocker":
        return Number(AddressProofType.Driving_Licence).toString();
    }
  }
}

export const GRAPH_COLORS = ["#0a5195", "#067593", "#09a9c8", "#37beb0", "#0c6170", "#08aad2", "#8c8c94"]