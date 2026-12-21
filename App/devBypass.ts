// LOCAL ONLY - do not commit.
// Lets the UI run without the backend: skips login, signup, OTP and password
// checks. Active only under "next dev"; production builds are unaffected.
// Set BYPASS_VALIDATION to false to restore the real login flow.
export const BYPASS_VALIDATION: boolean = process.env.NODE_ENV === "development";

// Fills the scheme pages with sample data from App/mocks/mockApi.ts instead of
// calling the backend. Set to false once the backend database is reachable.
export const USE_MOCK_DATA: boolean = process.env.NODE_ENV === "development";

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
