import { create } from "zustand";
interface StoreTypes {
  submenuOpen: any;
  setSubMenuOpen: (payload: any) => void;
  isOpen: boolean;
  setIsOpen: (payload: boolean) => void;
  submenuId: any;
  setSubMenuId: (payload: any) => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (payload: boolean) => void;
}

const useSharedStore = create<StoreTypes>((set) => ({
  submenuOpen: null,
  setSubMenuOpen: (payload: any) =>
    set((state) => ({
      ...state,
      submenuOpen: payload,
    })),
  submenuId: null,
  setSubMenuId: (payload: any) =>
    set((state) => ({
      ...state,
      submenuId: payload,
    })),
  isOpen: false,
  setIsOpen: (payload: boolean) =>
    set((state) => ({
      ...state,
      isOpen: payload,
    })),
  isAuthenticated: false,
  setIsAuthenticated: (payload: boolean) =>
    set((state) => ({
      ...state,
      isAuthenticated: payload,
    }))
}));

export default useSharedStore;
