import { useState } from "react";
import Loader from "../components/Loader";

export default () => {
  const [loader, setLoader] = useState(false);
  return [
    loader ? <Loader /> : null,
    () => setLoader(true),
    () => setLoader(false),
  ];
};
