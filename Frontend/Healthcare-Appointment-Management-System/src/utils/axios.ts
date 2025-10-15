// src/utils/axiosInstance.ts

import axios from "axios";
import { refreshToken as refreshApiCall } from "../api/authService";

/**
 * isRefreshing: Flag to prevent multiple simultaneous refresh calls.
   failedQueue: Stores requests that failed due to token expiry while a refresh is in progress.
 */

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: any) => void;
  reject: (reason?: any) => void;
}> = [];

const processQueue = (error: any, token?: string) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Helper to get token manually from localStorage (or your auth state)
const getToken = () => {
  // Try localStorage first, then fallback to sessionStorage if needed
  return localStorage.getItem("token") || sessionStorage.getItem("token");
};

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true, // This ensures cookies are sent with requests
});

// Attach token manually in headers
axiosInstance.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    
    // Log for debugging
    console.log(`${config.method?.toUpperCase()} ${config.url}`, {
      hasToken: !!token,
      hasCookies: document.cookie.length > 0
    });
    
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle 401
axiosInstance.interceptors.response.use(
  (response) => {
    console.log(`${response.status} ${response.config.url}`);
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    console.log(` ${error.response?.status} ${originalRequest?.url}`, {
      message: error.response?.data?.message,
      retry: originalRequest?._retry
    });

    // Handle 401 Unauthorized
    if (error.response?.status === 401 && !originalRequest?._retry) {
      // Don't retry refresh token for auth endpoints to avoid infinite loops
      if (originalRequest.url?.includes('/api/auth/')) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers["Authorization"] = `Bearer ${token}`;
            return axiosInstance(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        console.log("Attempting token refresh...");

        const response = await refreshApiCall(); // This should make the API call
        
        //Handle different response structures
        let newToken: string;
        
        if (typeof response === 'string') {
          // If refreshApiCall returns just the token string
          newToken = response;
        } else if (response?.data?.token) {
          // If it returns { data: { token: '...' } }
          newToken = response.data.token;
        } else if (response?.token) {
          // If it returns { token: '...' }
          newToken = response.token;
        } else {
          throw new Error("Invalid token response structure");
        }

        console.log("Token refresh successful");
        
        // Store the new token
        localStorage.setItem("token", newToken);

        // Update Authorization header for the retry
        originalRequest.headers["Authorization"] = `Bearer ${newToken}`;

        // Process queued requests
        processQueue(null, newToken);

        // Retry the original request
        return axiosInstance(originalRequest);
      } catch (refreshError){
        console.error(" Token refresh failed:", refreshError);
        
        // Process queued requests with error
        processQueue(refreshError, undefined);
        
        // Clear auth data
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        sessionStorage.removeItem("token");
        
        // Redirect to login
        window.location.href = "/auth/login";
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Handle 403 Forbidden (different from 401 - usually role-based, not token expiry)
    if (error.response?.status === 403) {
      console.error("Access forbidden - insufficient permissions");
      // Don't try to refresh token for 403 errors
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;