// Demo mode runs the UI without the backend. It is on under "next dev", and in
// a production build only when NEXT_PUBLIC_DEMO_MODE is "true" at build time.
// Leave that variable unset on any deployment that uses the real backend: demo
// mode lets anyone in without a password.
const DEMO_MODE: boolean =
  process.env.NODE_ENV === "development" ||
  process.env.NEXT_PUBLIC_DEMO_MODE === "true";

// Skips login, signup, OTP and password checks.
export const BYPASS_VALIDATION: boolean = DEMO_MODE;

// Answers every API call with sample data from App/mocks/mockApi.ts.
export const USE_MOCK_DATA: boolean = DEMO_MODE;

// Placeholder session. The token is not valid on any backend.
export const DEV_USER = {
  token: "local-dev-bypass",
  user: {
    id: 0,
    name: "Local Dev",
    username: "Local Dev",
    email: "dev@localhost",
    mobile: "",
    userType: "R",
  },
};
