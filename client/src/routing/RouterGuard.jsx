import useGlobal from "../context/global/useGlobal";
import Loading from "../pages/Loading";
import { Navigate, Outlet, useLocation } from "react-router";

export const Root = ({ fallback = null, redirectPath = "/home" }) => {
  const { globalState } = useGlobal();
  const location = useLocation();

  if (globalState.loading || !globalState.authChecked) {
    return <Loading />;
  }

  const targetPath = globalState.authenticated
    ? location.state?.from || redirectPath
    : "/login";

  return (
    fallback || (
      <Navigate to={targetPath} state={{ from: location.pathname }} replace />
    )
  );
};

export const Protected = ({
  children = null,
  fallback = null,
  useOutlet = false,
  redirectPath = "/login",
}) => {
  const { globalState } = useGlobal();
  const location = useLocation();

  if (globalState.loading || !globalState.authChecked) {
    return <Loading />;
  }

  if (!globalState.authenticated) {
    return (
      fallback || (
        <Navigate
          to={redirectPath}
          state={{ from: location.pathname }}
          replace
        />
      )
    );
  }

  return useOutlet ? <Outlet /> : children;
};

export const Public = ({
  children = null,
  fallback = null,
  useOutlet = false,
  redirectPath = "/home",
}) => {
  const { globalState } = useGlobal();
  const location = useLocation();

  if (globalState.loading || !globalState.authChecked) {
    return <Loading />;
  }

  if (globalState.authenticated) {
    const from = location.state?.from || redirectPath;
    return fallback || <Navigate to={from} replace />;
  }

  return useOutlet ? <Outlet /> : children;
};
