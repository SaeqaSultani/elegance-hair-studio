
export type UserRole = "CUSTOMER" | "STAFF" | "ADMIN";

export type AuthUser = {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
};

export type AuthSession = {
  user: AuthUser;
  accessToken: string;
};

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};
