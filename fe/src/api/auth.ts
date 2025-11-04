import api from "./api";

export interface IUser {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  bio?: string;
  isVerified: boolean;
  role: string;
  createdAt: string;
}

export interface IAuthResponse {
  success: boolean;
  message: string;
  data: {
    user: IUser;
    accessToken: string;
    refreshToken: string;
    expiresIn: string;
  };
}

export interface ILoginParams {
  email: string;
  password: string;
}

export interface IRegisterParams {
  email: string;
  username: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface IForgotPasswordParams {
  email: string;
}

export interface IResetPasswordParams {
  email: string;
  code: string;
  newPassword: string;
}

export async function login(params: ILoginParams): Promise<IAuthResponse> {
  const { data } = await api.post<IAuthResponse>("/auth/login", params);
  return data;
}

export async function register(params: IRegisterParams): Promise<IAuthResponse> {
  const { data } = await api.post<IAuthResponse>("/auth/register", params);
  return data;
}

export async function logout(): Promise<void> {
  await api.post("/auth/logout");
}

export async function requestPasswordReset(
  params: IForgotPasswordParams
): Promise<{ success: boolean; message: string; data: { message: string } }> {
  const { data } = await api.post("/users/password/request-reset", params);
  return data;
}

export async function resetPassword(
  params: IResetPasswordParams
): Promise<{ success: boolean; message: string; data: { message: string } }> {
  const { data } = await api.post("/users/password/reset", params);
  return data;
}
