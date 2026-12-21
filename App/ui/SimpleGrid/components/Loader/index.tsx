import Box from "@ui/Box/Box";
import { WEB_URL } from "@App/utils/constants";
import style from "./Loader.module.scss";

export default () => {
  return (
    <button className={`btn text-center ${style.loader}`} disabled>
      {/* <span
        className="spinner-border spinner-border-sm"
        role="status"
        aria-hidden="true"
      ></span> */}
      <Box>
        {/* <img
        width="30"
        src={`${WEB_URL}/loader.gif`}
        alt="logoImage"
        className=""
      /> */}
        <div className={`${style.loaderGraph}`}>
          <div className={`${style.loaderBar}`}></div>
          <div className={`${style.loaderBar}`}></div>
          <div className={`${style.loaderBar}`}></div>
          <div className={`${style.loaderBar}`}></div>
          <div className={`${style.loaderBar}`}></div>
          <div className={`${style.loaderBarBall}`}></div>
        </div>
        <Box className={`${style.text}`}>Loading...</Box>
      </Box>

    </button>
  );
};
