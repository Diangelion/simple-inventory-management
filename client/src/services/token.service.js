import { jwtDecode } from "jwt-decode";
import { indexedDBStorage } from "./browser.storage.service";
import { generateJWT } from "../utils/token.utils";

export const tokenService = {
  // Variables
  accessTokenKey: import.meta.env.VITE_LOCAL_FORAGE_ACCESS_TOKEN_KEY,
  fetchOptions: { credentials: "include" },
  pendingRefresh: null,
  storage: indexedDBStorage,
  forceLogout: null,

  // Functions
  set: (token) => tokenService.storage.set(tokenService.accessTokenKey, token),
  get: async () => await tokenService.storage.get(tokenService.accessTokenKey),
  remove: (token) => tokenService.storage.remove(token),
  clear: () => tokenService.storage.clear(),
  expired: (token) => {
    const decodedToken = tokenService.decode(token);
    if (!decodedToken) return true;

    // Add 30-second buffer to handle clock skew
    const currentTime = Math.floor(Date.now() / 1000);
    return decodedToken.exp < currentTime + 30;
  },
  refresh: async () => {
    try {
      const refreshToken = await indexedDBStorage.get("refresh_token");

      if (tokenService.expired(refreshToken)) throw new Error("Refresh failed");

      const { sub, name } = tokenService.decode(refreshToken);
      const newToken = generateJWT(
        { id: sub, name },
        "access",
        Math.floor(Date.now() / 1000) + 60 * 60
      );

      await tokenService.set(newToken);
      return newToken;
    } catch (error) {
      await tokenService.clear();
      tokenService.forceLogout();
      throw error;
    }
  },
  fresh: async () => {
    // Get existing
    const storedToken = await tokenService.get();
    if (!storedToken) return null;

    // Check if still valid
    if (!tokenService.expired(storedToken)) return storedToken;

    // Handle expiration token
    if (!tokenService.pendingRefresh) {
      tokenService.pendingRefresh = tokenService.refresh().finally(() => {
        tokenService.pendingRefresh = null;
      });
    }

    return tokenService.pendingRefresh;
  },
  decode: (token) => jwtDecode(token),
  tokenInfo: (token) => {
    const decoded = tokenService.decode(token);
    if (!decoded) return null;

    return {
      sub: decoded.sub,
      email: decoded.email,
    };
  },
  setForceLogout: (callback) => {
    tokenService.forceLogout = callback;
  },
};
