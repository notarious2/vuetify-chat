import axios from 'axios';
import { useUserStore } from "@/store/userStore";
import pinia from "@/store";

import router from '@/router'

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_ENDPOINT,
  // Other default configurations if needed
});


// requests that must never trigger a session refresh (they authenticate, or end the session themselves)
const AUTH_URLS = ["/login/", "/google-login/", "/register/", "/refresh/", "/logout/"];

let refreshPromise = null;

/**
 * Renews the access token. Concurrent callers share one request: when several requests fail with 401 at once
 * (e.g. after the access token expired), only one refresh is sent.
 */
export function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = axiosInstance.post("/refresh/").finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

async function endSession() {
  // the session is over: forget this user's data in this tab
  await useUserStore(pinia).clearSession();
  router.push("/login/");
}

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    if (!error.response || !originalRequest) {
      throw error;
    }

    // the refresh itself failed: the session has ended (expired, logged out elsewhere, or revoked)
    if (originalRequest.url === "/refresh/") {
      await endSession();
      throw error;
    }

    if (status === 401 && !AUTH_URLS.includes(originalRequest.url)) {
      if (originalRequest._retriedAfterRefresh) {
        // still unauthorized with a fresh token
        await endSession();
        throw error;
      }
      originalRequest._retriedAfterRefresh = true;
      await refreshSession();
      // retried through this instance, so its interceptors apply to the retry as well
      return axiosInstance.request(originalRequest);
    }

    // no access token cookie at all: logged out
    if (status === 422 && error.response.data?.detail?.[0]?.loc?.[1] === "access_token") {
      await endSession();
    }
    throw error;
  }
);


axiosInstance.interceptors.request.use((config) => {
config.withCredentials = true;
  return config;
});

export default axiosInstance;
