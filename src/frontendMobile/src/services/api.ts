import axios, { AxiosError } from "axios";
import { API_GATEWAY_URL } from "@env";
import { getToken, clearAuthData, getUserId } from "../storage/auth";

const api = axios.create({
  baseURL: API_GATEWAY_URL,
});

api.interceptors.request.use(
  async (config) => {
    const token = await getToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // x-user-id como secundário (para compatibilidade)
    const userId = await getUserId();
    if (userId) {
      config.headers["x-user-id"] = userId;
    }

    // Debug
    console.log("🔐 Headers:", {
      url: config.url,
      hasToken: !!token,
      hasUserId: !!userId,
    });

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      console.log("Sessão expirada ou inválida. Deslogando...");
      clearAuthData();
    }

    return Promise.reject(error);
  }
);

export default api;
