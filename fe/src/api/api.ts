import axios, {
  AxiosError,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";

const API_URL = (import.meta.env.VITE_BACKEND_URL as string) || 'http://localhost:3000/api/v1/development';

let isRefreshing = false;

let failedQueue: Array<(token?: string) => void> = [];

const processQueue = (
  error: AxiosError | null,
  token: string | undefined = undefined
) => {
  failedQueue.forEach((callback) => {
    if (error) {
      callback(undefined);
    } else {
      callback(token);
    }
  });
  failedQueue = [];
};

const api = axios.create({
  baseURL: API_URL,
  timeout: 120000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor: Add Authorization token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig<any>) => {
    const token = localStorage.getItem("token");
    console.log("🔑 Token from localStorage:", token ? "Present" : "Missing");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
      console.log("📤 Request headers:", config.headers);
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor: Handle errors and refresh token
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    console.log("❌ API Error:", error.response?.status, error.response?.data);
    const originalRequest = error.config;

    // Handle Unauthorized errors (401)
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !(originalRequest as any)._retry
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push((token) => {
            if (token) {
              (originalRequest as any).headers =
                (originalRequest as any).headers || {};
              (originalRequest as any).headers[
                "Authorization"
              ] = `Bearer ${token}`;
              resolve(api(originalRequest as InternalAxiosRequestConfig<any>));
            } else {
              reject(error);
            }
          });
        });
      }

      (originalRequest as any)._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem("refreshToken");
        if (!refreshToken) {
          // Redirect to login if no refresh token
          return Promise.reject(error);
        }

        const response = await axios.post(`${API_URL}/auth/refresh`, {
          refreshToken,
        });

        const { accessToken } = response.data.data;
        localStorage.setItem("token", accessToken);

        processQueue(null, accessToken);

        (originalRequest as any).headers =
          (originalRequest as any).headers || {};
        (originalRequest as any).headers[
          "Authorization"
        ] = `Bearer ${accessToken}`;
        return api(originalRequest as InternalAxiosRequestConfig<any>);
      } catch (refreshError) {
        processQueue(refreshError as AxiosError, undefined);
        localStorage.removeItem("token");
        localStorage.removeItem("refreshToken");
        window.location.href = "/login"; // Redirect to login
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Handle other errors (timeout, server errors, etc.)
    if (error.code === "ECONNABORTED") {
      console.error("Request timeout. Please try again.");
    } else if (error.response?.status === 500) {
      console.error("Server error. Please contact support.");
    }

    return Promise.reject(error);
  }
);

export default api;
