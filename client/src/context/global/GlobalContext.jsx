import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { GlobalContext, initialContextValue } from "./global.context";
import {
  loginService,
  // logoutService,
  verifyToken,
} from "../../services/auth.service";
import { tokenService } from "../../services/token.service";

const GlobalProvider = ({ children }) => {
  const navigate = useNavigate();

  const [globalState, setGlobalState] = useState(
    initialContextValue.globalState
  );

  // Load token on mount
  useEffect(() => {
    setGlobalState((prev) => ({ ...prev, loading: true }));

    const loadToken = async () => {
      const token = (await tokenService.get()) || "";
      setGlobalState((prev) => ({ ...prev, token }));
    };

    const registerForceLogout = async () => {
      await tokenService.clear();
      setGlobalState({
        name: null,
        token: null,
        authenticated: false,
        loading: false,
        error: null,
        authChecked: false,
      });
    };
    tokenService.setForceLogout(registerForceLogout);

    loadToken();
  }, [setGlobalState]);

  // Verify token if available and not expired
  // useEffect(() => {
  //   const validateTokenCallback = (name, token) => {
  //     setGlobalState((prev) => ({
  //       ...prev,
  //       name,
  //       token,
  //       authenticated: true
  //     }));
  //   };
  //   const validateToken = async () => await verifyToken(validateTokenCallback);

  //   if (globalState.token) validateToken();
  //   else
  //     setGlobalState((prev) => ({
  //       ...prev,
  //       authenticated: false
  //     }));

  //   setGlobalState((prev) => ({ ...prev, loading: false }));
  // }, [globalState.token]);

  useEffect(() => {
    const validateToken = async () => {
      let newState = {
        loading: false,
        authChecked: true,
      };

      if (globalState.token) {
        await verifyToken((name, token) => {
          newState = { ...newState, name, token, authenticated: true };
        });
      } else {
        newState = { ...newState, authenticated: false };
      }

      setGlobalState((prev) => ({ ...prev, ...newState }));
    };

    validateToken();
  }, [globalState.token]);

  const login = useCallback(
    async (name, callback) => {
      try {
        const data = await loginService({ name });

        if (!data) throw new Error("Akun tidak ditemukan.");

        setGlobalState((prev) => ({
          ...prev,
          name: data.nama_user,
          authenticated: true,
        }));
        navigate("/home");
      } catch (err) {
        callback(err.message || "Gagal login.");
      }
    },
    [navigate]
  );

  // const logout = useCallback(async () => {
  //   setGlobalState((prev) => ({ ...prev, loading: true, error: null }));

  //   try {
  //     await logoutService();
  //     setGlobalState((prev) => ({ ...prev, token: null }));
  //   } catch (err) {
  //     console.error("logout | Logout error: ", err);
  //     setGlobalState((prev) => ({ ...prev, error: "Terjadi kesalahan." }));
  //   } finally {
  //     setGlobalState((prev) => ({ ...prev, loading: false }));
  //   }
  // }, [setGlobalState]);

  const contextValue = useMemo(
    () => ({
      globalState,
      setGlobalState,
      login,
      // logout,
    }),
    [
      globalState,
      setGlobalState,
      login,
      // logout
    ]
  );

  return (
    <GlobalContext.Provider value={contextValue}>
      {children}
    </GlobalContext.Provider>
  );
};

export default GlobalProvider;
