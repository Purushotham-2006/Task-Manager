import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { User } from "../types.js";

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, confirmPassword: string) => Promise<void>;
  logout: () => void;
  updateProfile: (name: string, email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Initialize Auth
  useEffect(() => {
    const initializeAuth = async () => {
      const savedToken = localStorage.getItem("token");
      if (savedToken) {
        try {
          axios.defaults.headers.common["Authorization"] = `Bearer ${savedToken}`;
          const res = await axios.get("/api/auth/profile");
          setUser(res.data);
          setToken(savedToken);
        } catch (error) {
          console.warn("Session restore: previous token was invalid/expired, clearing.");
          // Token is likely expired or invalid
          localStorage.removeItem("token");
          delete axios.defaults.headers.common["Authorization"];
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await axios.post("/api/auth/login", { email, password });
      const { token: receivedToken, user: receivedUser } = res.data;
      
      localStorage.setItem("token", receivedToken);
      axios.defaults.headers.common["Authorization"] = `Bearer ${receivedToken}`;
      
      setToken(receivedToken);
      setUser(receivedUser);
    } catch (error: any) {
      const errMsg = error.response?.data?.message || "Login failed. Please check credentials.";
      throw new Error(errMsg);
    }
  };

  const register = async (name: string, email: string, password: string, confirmPassword: string) => {
    try {
      const res = await axios.post("/api/auth/register", { name, email, password, confirmPassword });
      const { token: receivedToken, user: receivedUser } = res.data;
      
      localStorage.setItem("token", receivedToken);
      axios.defaults.headers.common["Authorization"] = `Bearer ${receivedToken}`;
      
      setToken(receivedToken);
      setUser(receivedUser);
    } catch (error: any) {
      const errMsg = error.response?.data?.message || "Registration failed. Please review your input.";
      throw new Error(errMsg);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    delete axios.defaults.headers.common["Authorization"];
    setToken(null);
    setUser(null);
  };

  const updateProfile = async (name: string, email: string) => {
    try {
      const res = await axios.put("/api/auth/profile", { name, email });
      setUser(res.data);
    } catch (error: any) {
      const errMsg = error.response?.data?.message || "Profile update failed.";
      throw new Error(errMsg);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
