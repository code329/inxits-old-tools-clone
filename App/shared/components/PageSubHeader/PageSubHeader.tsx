import React, { useEffect, useState } from "react";
import Box from "@ui/Box/Box";
import style from "./PageSubHeader.module.scss";
import { IoInformationCircleOutline, IoSearch } from "react-icons/io5";
import { MdArrowBack } from "react-icons/md";
import { ConfigProvider, Tooltip } from "antd";
import { VideoIcon } from "@radix-ui/react-icons";
import DialogModal from "@ui/ModalDialog/ModalDialog";
import { Button } from "@ui/Button/Button";
import { useRouter } from "next/router";
import { SITE_URL, USER_DATA, WEB_URL } from "@App/utils/constants";
import useSharedStore from "../store";
import { getLS } from "@App/utils/helpers";

type WithChildren<T = {}> = T & { children?: React.ReactNode };

type ChildrenProps = WithChildren<{
  //title: string;
  title: React.ReactNode;
  backBut?: string;
  info?: string;
  video?: string;
  className?: string;
}>;

const PageSubHeaderModule = ({ title, children, backBut, info, video }: ChildrenProps) => {
  const [videoOpen, setvideoOpen] = useState(false);
  const router = useRouter();
  const { isAuthenticated, setIsAuthenticated } =
    useSharedStore();
  const [userObj, setUserObj] = useState<any>({});

  useEffect(() => {
      const user_data = getLS(USER_DATA);
      if (user_data != undefined) {
        setUserObj(user_data?.user);
        setIsAuthenticated(true);
      }
    }, []);

  return (
    <>
      <Box
        className={`container-fluid my-0 py-0  px-0 mx-0 ${style.container}`}>
        {/* <Box
          className={`row g-0 d-flex flex-column justify-content-between ${style.SubHeader}`}> */}
        <Box
          className={`row g-0 justify-content-between ${style.SubHeader}`}>
          <Box
            className={`col d-flex text-start px-2 ${style.Title}`}>
            {backBut ? (
              <Box className={``}>
                <Box className={`-ms-4 px-2 ${style.back}`}>
                  {/* <MdArrowBack
                    onClick={() => history.back()} /> */}
                  <MdArrowBack
                    onClick={() => isAuthenticated ? router.push(`${WEB_URL}/FundsInFocus`) : router.push(`${SITE_URL}/tool`)
                    } />
                </Box>
              </Box>
            ) : <></>
            }
            <p className={`${style.infoContainer}`}>
              {title}
              {info ? (
                <ConfigProvider
                  theme={{
                    token: {
                      colorBgContainer: "#020410",
                      fontSize: 12,
                      colorText: "#fff"
                    },
                    components: {
                      Tooltip: {
                        colorBgContainer: "#020410",
                        colorText: "#FFF"
                      }
                    }
                  }}>
                  <Tooltip title={info} color="#020410" style={{ borderRadius: "20", color: "white" }}>
                    <IoInformationCircleOutline size={14} color="#ffffff" className="mx-2" />
                  </Tooltip>
                </ConfigProvider>
              ) : <></>
              }
              {video ? (
                <Button className="bg-transparent px-0"
                  onClick={() => {
                    setvideoOpen(true);
                  }}
                >
                  <VideoIcon height={14} width={14} color="#fff"></VideoIcon>
                </Button>
              ) : <></>
              }
            </p>
          </Box>
          <Box
            className={`col col-12 col-md-auto mt-1 px-3 mx-0 ${style.height} ${style.backgroungImg}`}>
            {children}
          </Box>
        </Box>
      </Box>

      <DialogModal
        open={videoOpen}
        setOpen={setvideoOpen}
        css={{
          "@bp0": { width: "70%" },
          "@bp1": { width: "30%" },
          "@bp2": { width: "80%" },
          "@bp3": { width: "30%" },
        }}
      >
        <iframe width="100%" height="315"
          src={video}>
        </iframe>
      </DialogModal>
    </>
  );
};

export default PageSubHeaderModule;
