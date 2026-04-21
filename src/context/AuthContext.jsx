import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import AuthContext from "./AuthContextStore";

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true); // true while we check localStorage
  const navigate              = useNavigate();

  // ── Rehydrate session on mount ────────────────────────────
  useEffect(() => {
    try {
      const storedUser  = localStorage.getItem("user");
      const storedToken = localStorage.getItem("token");
      if (storedUser && storedToken) {
        setUser(JSON.parse(storedUser));
      }
    } catch {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Persist helper ────────────────────────────────────────
  const persist = (userData, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  };

  // ── Login ─────────────────────────────────────────────────
  const login = useCallback(async (email, password, role = "patient") => {
    const { data } = await API.post("/auth/login", { email, password, role });
    persist(data.data, data.token);
    return data;
  }, []);

  // ── Register ──────────────────────────────────────────────
  const register = useCallback(async (formData) => {
    const { data } = await API.post("/auth/register", formData);
    persist(data.data, data.token);
    return data;
  }, []);

  // ── Logout ────────────────────────────────────────────────
  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login", { replace: true });
  }, [navigate]);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook — throws if used outside AuthProvider
