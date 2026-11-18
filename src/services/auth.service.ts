import { apiClient } from "./api";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  accessToken: string;
  user: AuthUser;
}

export interface SignupPayload {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export const authService = {
  async signup(payload: SignupPayload): Promise<AuthResponse> {
    const response = await apiClient.post("/api/auth/signup", payload);
    return response.data;
  },

  async login(payload: LoginPayload): Promise<AuthResponse> {
    const response = await apiClient.post("/api/auth/login", payload);
    return response.data;
  },

  async refresh(): Promise<AuthResponse> {
    const response = await apiClient.post("/api/auth/refresh");
    return response.data;
  },

  async logout(): Promise<void> {
    await apiClient.post("/api/auth/logout");
  },

  async getMe(accessToken: string) {
    const response = await apiClient.get("/api/auth/me", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    return response.data;
  },
};
