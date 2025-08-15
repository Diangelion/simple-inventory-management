import { Children, createContext } from "react";

export const initialContextValue = {
  homeState: {
    filter: "",

    columns: [],
    data: [],

    pending: true,
    toggleCleared: false,

    selectedData: [],

    showModal: false,
    actionLabel: "",

    refetch: null,
  },
};

export const HomeContext = createContext(initialContextValue);
