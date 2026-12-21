import {create} from "zustand";

interface StoreTypes {
    LoaderStatus: boolean;
    loginStatus: boolean;
    userData: any;
    setLoginStatus: (payload: boolean) => void;
    setUserData: (payload: any) => void;
    setLoaderStatus: (payload: boolean) => void;
}
const useLoginStore = create<StoreTypes>((set) => ({
    LoaderStatus: false,
    loginStatus: false,
    userData: {},
    setLoginStatus: (payload) =>
        set((state) => ({
            ...state,
            loginStatus: payload,
        })),
    setUserData: (payload) =>
        set((state) => ({
            ...state,
            userData: payload,
        })),
    setLoaderStatus: (payload) =>
        set((state) => ({
            ...state,
            LoaderStatus: payload,
        })),
}))

export default useLoginStore;