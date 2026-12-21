import { useEffect, useState } from "react";
import AccountContext from "./Account.context";

export const AccountProvider = ({ children }: any) => {
  // Stores the currently selected investor ID.
  const [InvestorId, setInvestorId] = useState<any>(0);

  // Tracks the cart item count for the current investor.
  const [cartCounter, setCartCounter] = useState<any>(null);

  // Holds an array of investor-related context items.
  const [investorContextList, setInvestorList] = useState<any>([]);

  // Stores cart status data, such as selected scheme or verification state.
  const [statusCartData, setStatusCartData] = useState([]);

  return (
    <AccountContext.Provider
      value={{
        cartCounter,
        InvestorId,
        setInvestorId,
        setCartCounter,
        investorContextList,
        setStatusCartData,
        statusCartData,
      }}
    >
      {children}
    </AccountContext.Provider>
  );
};
