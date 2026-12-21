import { useRouter } from "next/router";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import style from "./onBoarding.module.scss";

const onBoarding = () => {
  const router = useRouter();
  const Alert = withReactContent(Swal);

  const showOnBoardingAlert = () => {
    Alert.fire({
      // background: 'rgba(20,20,20,1)',
      text: "Your on-boarding process is pending, please click on continue to proceed.",
      // color: "#fff",
      allowOutsideClick: false,
      allowEscapeKey: false,
      confirmButtonText: "Continue!",
      customClass: {
        popup: `${style.alertBox}`,
        title: `${style.alertTitle}`,
        htmlContainer: `${style.alertContainer}`,
        confirmButton: `${style.confirmButton}`,
      },
    }).then((result: any) => {
      if (result.isConfirmed) {
        // setLoader(true);
        // setIsKycDone(true);
        router.push("/KycMain");
      }
    });
  };

  return {
    showOnBoardingAlert,
  };
};

export default onBoarding;
