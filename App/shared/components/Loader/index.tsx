import Box from "@ui/Box/Box";
import styles from "./Loader.module.scss";

export default () => {
  return (
    <Box className={styles.loader_main_div}>
      <button className={`btn, ${styles.loaderStyle}`} disabled>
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
        <div className={`${styles.loaderGraph}`}>
          <div className={`${styles.loaderBar}`}></div>
          <div className={`${styles.loaderBar}`}></div>
          <div className={`${styles.loaderBar}`}></div>
          <div className={`${styles.loaderBar}`}></div>
          <div className={`${styles.loaderBar}`}></div>
          <div className={`${styles.loaderBarBall}`}></div>
        </div>
        <Box className={`${styles.text}`}>Loading...</Box>
      </Box>
      </button>
    </Box>
  );
};
