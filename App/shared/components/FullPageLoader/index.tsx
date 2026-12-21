import Box from "@ui/Box/Box";
import styles from "./Loader.module.scss";
import { WEB_URL } from "@App/utils/constants";
import Loader from "../Loader";
export default ({ loaderStat }: any) => {
  return (<>
    {loaderStat ? (
      <Box className={styles.full_page_loader_main_div} >
        <Box className={`text-center ${styles.loader} ${styles.unselectable}`}>
          {/* <img src={`${WEB_URL}/Hd-logo-only-fire.gif`} width="103.51" height="148.25" /><br/> */}
          <Loader />
          {/* <Text>Loading...</Text> */}
        </Box>
      </Box>) : (
      <></>
    )
    }</>
  );
};
