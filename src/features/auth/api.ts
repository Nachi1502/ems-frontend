import { api, unwrap } from "@/lib/api";
import type {
  AuthLoginResponse,
  LoginCredentials,
  SignupOptions,
  RegisterPayload,
} from "@/types/auth";

export async function loginWithCredentials(
  credentials: LoginCredentials
): Promise<AuthLoginResponse> {
  const res = await api.post("/auth/login", credentials);
  return unwrap(res) as AuthLoginResponse;
}

export async function fetchSignupOptions(
  code: string
): Promise<SignupOptions> {
  const res = await api.get("/auth/signup-options", {
    params: { code: code.trim() },
  });
  return unwrap(res) as SignupOptions;
}

export async function registerWithPayload(
  payload: RegisterPayload
): Promise<AuthLoginResponse> {
  const res = await api.post("/auth/register", payload);
  return unwrap(res) as AuthLoginResponse;
}
