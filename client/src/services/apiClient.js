import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://paperlingo-api.onrender.com/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,

  timeout: 70000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLogin = error.config?.url?.includes("/auth/login");

    if (error.response?.status === 401 && !isLogin) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.assign("/signin");
    }

    return Promise.reject(error);
  }
);

export default apiClient;