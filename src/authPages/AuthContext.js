import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import AuthService from "../services/auth.service";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load auth state on refresh
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");

    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      setToken(JSON.parse(storedToken));
    }

    setLoading(false);
  }, []);

  // LOGIN
  const login = async (username, password) => {
    try {
      const res = await AuthService.login(username, password);

      const { accessToken, userData } = res?.data?.data || {};

      if (!accessToken || !userData) {
        throw new Error("Invalid login response");
      }

      // Persist
      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.setItem("userId", JSON.stringify(userData._id));
      localStorage.setItem("token", JSON.stringify(accessToken));

      setUser(userData);
      setToken(accessToken);

      toast.success("Logged In Successfully !!!");
      return true;
    } catch (error) {
      const message =
        error?.response?.data?.message || "Login failed. Please try again.";
      toast.error(message);
      return false;
    }
  };

  const logout = (silent = false) => {
    localStorage.clear();
    setUser(null);
    setToken(null);
    if (!silent) {
      toast.info("Logged out");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
        isAuthenticated: !!user,
        role: user?.role || null,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
