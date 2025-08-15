import { createContext } from "react";

export const initialContextValue = {
  globalState: {
    name: "",

    token: "",
    authenticated: false,

    loading: false,
    authChecked: false,
  },
  login: () => {},
  logout: () => {},
};

export const GlobalContext = createContext(initialContextValue);
