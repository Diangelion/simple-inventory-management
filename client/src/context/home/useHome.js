import { useContext } from "react";
import { HomeContext } from "./home.context";

const useHome = () => {
  const context = useContext(HomeContext);
  return context;
};

export default useHome;
