import { createContext, useContext, useEffect, useState } from "react";
import api from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restore = async () => {
      try {
        if (!localStorage.getItem("medimate-doctor-token")) return;
        const { data } = await api.get("/api/auth/me");
        setUser(data.data);
      } finally {
        setLoading(false);
      }
    };
    restore();
  }, []);

  const login = async (payload) => {
    const { data } = await api.post("/api/auth/login", payload);
    localStorage.setItem("medimate-doctor-token", data.data.token);
    setUser(data.data.user);
    return data.data.user;
  };

  const logout = () => {
    localStorage.removeItem("medimate-doctor-token");
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
