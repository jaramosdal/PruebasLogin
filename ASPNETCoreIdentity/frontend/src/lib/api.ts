import axios, { AxiosError, AxiosRequestConfig } from "axios";

// ----------------------
// In-memory token state
// ----------------------
let accessToken: string | null = null;
export const setAccessToken = (t: string | null) => (accessToken = t);
export const getAccessToken = () => accessToken;

// Single-flight refresh promise
let refreshPromise: Promise<string | null> | null = null;

// Axios instance
export const api = axios.create({
  baseURL: "https://localhost:5002",
  /*
  en Axios (en el navegador) hace que la petición use XMLHttpRequest.withCredentials = true, logrando:
  - Envía cookies (incluyendo httpOnly) y encabezados de autenticación propios del agente para peticiones cross-site.
  - Permite que el navegador acepte y almacene las Set-Cookie de la respuesta.
  - Requiere que el servidor CORS responda con Access-Control-Allow-Credentials: true y un Access-Control-Allow-Origin específico (no *).
  - No es necesario para same-origin, sí para usar un refresh cookie en un dominio distinto.
  */
  withCredentials: true,
});

// ----------------------
// Helper functions
// ----------------------
const attachAuth = (config: AxiosRequestConfig) => {
  const token = getAccessToken();
  if (token) {
    config.headers = config.headers || {};
    (config.headers as any).Authorization = `Bearer ${token}`;
  }
};

const shouldSkipAuth = (config: AxiosRequestConfig) =>
  (config as any)._skipAuth === true;
const markSkipAuth = (config: AxiosRequestConfig) =>
  ((config as any)._skipAuth = true);
const isRetry = (config: AxiosRequestConfig) =>
  (config as any).__retry === true;
const markRetry = (config: AxiosRequestConfig) =>
  ((config as any).__retry = true);
const isRefreshEndpoint = (config: AxiosRequestConfig) =>
  config.url?.includes("/auth/refresh");

const performRefresh = () => {
  if (!refreshPromise) {
    const cfg: AxiosRequestConfig = { url: "/auth/refresh", method: "post" };
    markSkipAuth(cfg);
    refreshPromise = api
      .request(cfg)
      .then(({ data }) => {
        setAccessToken(data.accessToken);
        return data.accessToken as string;
      })
      .catch(() => {
        setAccessToken(null);
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

const shouldAttemptRefresh = (
  status: number | undefined,
  config: AxiosRequestConfig
) => {
  if (status !== 401) return false;
  if (isRetry(config)) return false;
  if (isRefreshEndpoint(config)) return false;
  return true;
};

// ----------------------
// Interceptors
// ----------------------
api.interceptors.request.use((config) => {
  if (!shouldSkipAuth(config)) attachAuth(config);
  return config;
});

api.interceptors.response.use(
  (r) => r,
  async (error: AxiosError) => {
    const original = error.config as AxiosRequestConfig | undefined;
    if (!original) return Promise.reject(error);
    const status = error.response?.status;

    if (shouldAttemptRefresh(status, original)) {
      // TODO volver a poner __retry a false después de la petición de refresh??
      markRetry(original);
      const newToken = await performRefresh();
      if (!newToken) return Promise.reject(error); // refresh failed, propagate
      original.headers = original.headers || {};
      (original.headers as any).Authorization = `Bearer ${newToken}`;
      return api.request(original);
    }
    return Promise.reject(error);
  }
);
