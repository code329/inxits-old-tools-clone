import { red } from "@radix-ui/colors";
import React from "react";
import { toast, ToastContainer } from "react-toastify";

type MSGTYPE = "success" | "error" | "info" | "warn";
export const showToast = (type: MSGTYPE, display: any) => {
  let msg =
    display?.message ||
    display?.msg ||
    display?.[0]?.msg ||
    display?.data ||
    display;

  if (typeof msg === "object") {
    msg = JSON.stringify(msg || "Something went wrong!");
  }

  if (type == "success") return toast.success(msg);
  else if (type == "warn") return toast.warn(msg);
  else if (type == "info") return toast.info(msg);
  else if (type == "error") return toast.error(msg, {
    style: {color: "#ff0000"}
  });
  else return toast.info("An Alert Problem");
};

export const ToastComponent = () => {
  return (
    <ToastContainer
      position="top-right"
      autoClose={3000}
      hideProgressBar={false}
      newestOnTop={false}
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
    />
  );
};
