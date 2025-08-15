import { tokenService } from "../services/token.service";

const baseURL = import.meta.env.VITE_BASE_URL_API;

const apiRequest = async (endpoint, options) => {
  const {
    timeout = 10000,
    headers = {},
    requiresAuth = false,
    ...fetchOptions
  } = options;

  const url = `${baseURL}${endpoint}`;

  const requestOptions = {
    ...fetchOptions,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...headers,
    },
  };

  if (requiresAuth) {
    const accessToken = await tokenService.fresh();
    if (!accessToken) {
      tokenService.forceLogout;
      console.error("apiRequest | Access token missing or invalid");
      throw new Error("Access token missing or invalid");
    }
    requestOptions.headers["Authorization"] = `Bearer ${accessToken}`;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const response = await fetch(url, {
      ...requestOptions,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    return {
      data,
      status: response.status,
      message: response.statusText,
    };
  } catch (error) {
    console.error("apiRequest | RESTful error: ", error);
    if (error.name === "AbortError") {
      throw new Error("Request timed out");
    }
    throw error;
  }
};

export const get = (endpoint, options) =>
  apiRequest(endpoint, { ...options, method: "GET" });

export const post = (endpoint, data, options) =>
  apiRequest(endpoint, {
    ...options,
    method: "POST",
    body: JSON.stringify(data),
  });

export const put = (endpoint, data, options) =>
  apiRequest(endpoint, {
    ...options,
    method: "PUT",
    body: JSON.stringify(data),
  });

export const patch = (endpoint, data, options) =>
  apiRequest(endpoint, {
    ...options,
    method: "PATCH",
    body: JSON.stringify(data),
  });

// export const del = (endpoint, options) =>
//   apiRequest(endpoint, { ...options, method: "DELETE" });
