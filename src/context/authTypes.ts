import { createContext } from "react";

export type UserRole =
  | "customer"
  | "merchant"
  | "institution_admin"
  | "platform_admin";

export interface AuthUser {
  _id?: string;
  id?: string;
  fullName: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  accountStatus: "active" | "pending" | "suspended";
  isEmailVerified?: boolean;
}

export interface RegisterData {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  register: (data: RegisterData) => Promise<void>;
  login: (data: LoginData) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<
  AuthContextType | undefined
>(undefined);