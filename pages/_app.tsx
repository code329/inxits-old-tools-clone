//@ts-ignore
import "bootstrap/dist/css/bootstrap.css";
//@ts-ignore
import "react-toastify/dist/ReactToastify.css";
//@ts-ignore
import "styles/globalStyles.css";
import { UiProvider } from "@App/contexts/ui/ui.provider";
import { AuthProvider } from "@App/contexts/AuthContext";
import { ToastComponent } from "@App/services/displayErrorService";
import { ConfigProvider } from "antd";
import * as Sentry from "@sentry/react";
import { useEffect, useState } from "react";
import { BYPASS_VALIDATION } from "@App/devBypass";

Sentry.init({
  dsn: "https://cb3ee33b94a77a7d2054aaf083419307@o4509246547230720.ingest.us.sentry.io/4509246618075136",
  // Setting this option to true will send default PII data to Sentry.
  // For example, automatic IP address collection on events
  sendDefaultPii: true
});
function MyApp({ Component, pageProps }: any) {
  // LOCAL ONLY: render on the client only, so existing hydration mismatches
  // do not cover the page with the dev error overlay
  const [mounted, setMounted] = useState(!BYPASS_VALIDATION);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <>
      <ConfigProvider
        theme={{
          token: {
            // fontFamily: "RobotoRegular"
            fontFamily: "IntertightRegular"
          }
        }}
      >
        <UiProvider>
          <AuthProvider>
            {/* <AccountProvider> */}
              <Component {...pageProps} />
            {/* </AccountProvider> */}
          </AuthProvider>
        </UiProvider>
        <ToastComponent />
      </ConfigProvider>

    </>
  );
}

export default MyApp;
