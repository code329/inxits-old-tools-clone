import { setUser } from "@App/utils/helpers";
import { createContext, useState } from "react";

// Initial authentication state with loading, login status, and user data.
const initial = {
  isLoading: true,
  isLoggedIn: true,
  user: null,
};

// Create the authentication context for application-wide auth state access.
export const AuthContext = createContext(undefined);

// Provider component that wraps the application and exposes auth methods and state.
export const AuthProvider = ({ children }: any) => {
  // State holds the current authentication state including login status and user data.
  const [authState, setauthState] = useState(initial);

  // Initializes authentication (currently a placeholder for future implementation).
  const authInit = () => { };

  // Handles user sign-in by updating the auth state with the provided user data.
  const signIn = (user: any) => {
    setauthState((prev: any) => ({
      ...prev,
      isLoggedIn: true,
      user,
    }));
  };

  // Handles user sign-out by clearing user data and updating login status.
  const signOut = () => {
    setUser(null);
    setauthState((prev: any) => ({ ...prev, isLoggedIn: false, user: null }));
  };

  return (
    <AuthContext.Provider
      // @ts-ignore
      value={{
        authState,
        authInit,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
