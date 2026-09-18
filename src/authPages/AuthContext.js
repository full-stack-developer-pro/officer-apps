import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import AuthService from "../services/auth.service";
import { requestForToken } from "../firebase";
import DataService from "../services/data.service";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");

    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      setToken(JSON.parse(storedToken));
    }

    setLoading(false);
  }, []);

  const registerFCM = async (isManual = false) => {
    if (user && token) {
      try {
        const fcmToken = await requestForToken();
        if (fcmToken) {
          await DataService.updateFCMToken({ token: fcmToken });
          // console.log("FCM Token registered successfully");
          if (isManual) toast.success("Notifications enabled!");
        } else if (isManual) {
          toast.warn("Notification permission was not granted.");
        }
      } catch (error) {
        console.error("Error registering FCM token:", error);

        const errCode = String(error?.code || "");
        const errMessage = String(error?.message || "");

        if (
          errCode.includes("permission") ||
          errMessage.includes("permission") ||
          errCode.includes("blocked")
        ) {
          // console.log("Showing permission-blocked toast");
          toast.error(
            <div
              onClick={() => registerFCM(true)}
              style={{ cursor: "pointer" }}
            >
              <strong>Notifications Disabled</strong>
              <p className="mb-0">Click here to enable real-time alerts.</p>
            </div>,
            {
              autoClose: false,
              toastId: "fcm-permission-error",
            },
          );
        }
      }
    }
  };

  useEffect(() => {
    registerFCM();
  }, [user, token]);

  const login = async (username, password) => {
    try {
      const res = await AuthService.login(username, password);

      const { accessToken, userData } = res?.data?.data || {};

      if (!accessToken || !userData) {
        throw new Error("Invalid login response");
      }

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
