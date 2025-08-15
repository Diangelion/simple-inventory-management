import {
  //  post,
  get,
} from "../api/client";
import { generateJWT } from "../utils/token.utils";
import { indexedDBStorage } from "./browser.storage.service";
import { tokenService } from "./token.service";

export const loginService = async ({ name }) => {
  try {
    const { data } = await get(`users?nama_user=${name}`, {
      requiresAuth: false,
    });

    const user = data[0] || null;
    if (!user) return null;

    const refreshToken = generateJWT(
      user,
      "refresh",
      Math.floor(Date.now() / 1000) + 60 * 60 * 24
    );
    const accessToken = generateJWT(
      user,
      "access",
      Math.floor(Date.now() / 1000) + 60 * 60
    );

    await Promise.all([
      indexedDBStorage.set("refresh_token", refreshToken),
      tokenService.set(accessToken),
    ]);

    return user;
  } catch (error) {
    console.error("loginService | Login failed:", error);
    throw new Error(error.message || "Gagal melakukan login.");
  }
};

export const verifyToken = async (callback) => {
  try {
    const [currentToken, refreshToken] = await Promise.all([
      tokenService.get(),
      indexedDBStorage.get("refresh_token"),
    ]);

    if (
      tokenService.expired(currentToken) &&
      tokenService.expired(refreshToken)
    ) {
      tokenService.forceLogout;
      return;
    }

    const { sub, name } = tokenService.decode(refreshToken);

    if (tokenService.expired(currentToken)) {
      const user = { id_user: sub, nama_user: name };
      const newAccessToken = generateJWT(
        user,
        "access",
        Math.floor(Date.now() / 1000) + 60 * 60
      );
      await tokenService.set(newAccessToken);
      callback(name, newAccessToken);
    }

    callback(name, currentToken);
  } catch (error) {
    console.error("verifyToken | Token refresh failed:", error);
    tokenService.forceLogout;
    throw error;
  }
};

// export const logoutService = async () => {
//   try {
//     await post("/auth/logout", {}, { requiresAuth: true });
//     return { success: true };
//   } catch (error) {
//     console.error("logoutService | Logout failed:", error);
//     throw error;
//   } finally {
//     tokenService.clearTokens();
//   }
// };
