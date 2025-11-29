import { api, setAccessToken } from "./api";

export async function register(
  email: string,
  password: string,
  fullName: string
) {
  await api.post("/auth/register", { email, password, fullName });
}

export async function login(email: string, password: string) {
  const { data } = await api.post("/auth/login", { email, password });
  setAccessToken(data.accessToken);
}

export async function logout() {
  await api.post("/auth/logout");
  setAccessToken(null);
}

export async function getProfile() {
  const { data } = await api.get("/profile");
  return data;
}

export async function refresh() {
  const { data } = await api.post("/auth/refresh");
  setAccessToken(data.accessToken);
  return data.accessToken as string;
}
