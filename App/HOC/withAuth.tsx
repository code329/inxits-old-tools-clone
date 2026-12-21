import useSharedStore from "@App/shared/components/store";
import { getUser } from "@App/utils/helpers";
import { useRouter } from "next/router";
import { useEffect } from "react";

function WithAuth(Comp: any) {
  return function AuthWrapper(props: any) {
      
    const router = useRouter();
    const { isAuthenticated, setIsAuthenticated} = useSharedStore();

    useEffect(() => {
      (async () => {
        const user: any = await getUser();
        if (user?.token === undefined) {
          setIsAuthenticated(false);
          router.push("/");
        }
        else{
          setIsAuthenticated(true);
        }
      })();
    }, []);

    return <Comp {...props} />;
  };
}

export default WithAuth;
