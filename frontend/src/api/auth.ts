import { api, tokenStorage } from "./client";
import type {
  LoginPayload,
  RegisterPayload,
  TokenPair,
  UserProfile,
} from "../types/api";

export async function register(payload: RegisterPayload): Promise<void> {
  await api.post("/auth/register/", payload);
}

export async function login(payload: LoginPayload): Promise<void> {
  const { data } = await api.post<TokenPair>("/auth/login/", payload);
  tokenStorage.set(data);
}

export async function fetchMe(): Promise<UserProfile> {
  const { data } = await api.get<UserProfile>("/me/");
  return data;
}

export function logout(): void {
  tokenStorage.clear();
}
