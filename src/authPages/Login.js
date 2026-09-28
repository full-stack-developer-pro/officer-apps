import React, { useState, useRef, useEffect } from "react";
import "../customCss/Login.css";
import Logo from "../images/sbg_logo.webp";
import { TextField } from "@mui/material";
import LoadingBar from "react-top-loading-bar";
import AuthService from "../services/auth.service";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Spinner from "../sections/Spinner";
import { useAuth } from "./AuthContext";

const Login = () => {
  const ref = useRef(null);
  const { login } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    const auth = AuthService.getCurrentUser();
    if (auth) {
      navigate("/dashboard");
    }
  }, [navigate]);
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  useEffect(() => {
    document.title = "Officer App || Login";
    window.scrollTo(0, 0);
  }, []);
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    const trimmedUserName = userName.trim();
    const trimmedPassword = password.trim();

    if (!trimmedUserName || !trimmedPassword) {
      toast.error("Username and password cannot be empty!");
      setLoading(false);
      return;
    }

    ref.current.continuousStart();

    const success = await login(trimmedUserName, trimmedPassword);

    if (success) {
      setTimeout(() => {
        navigate("/dashboard");
      }, 1000);
    }

    ref.current.complete();
    setLoading(false);
  };
  return (
    <>
      <LoadingBar color="#084e8a" ref={ref} height={5} />
      <div className="login-split-container">
        {/* --- Left Side: Image Only with subtle branding --- */}
        <div className="login-image-side">
          <div className="login-image-overlay"></div>
          <div className="login-image-content">
            <span className="login-image-badge">
              <i className="fas fa-shield-alt"></i> Security Base Group
            </span>
            <h2>Security Guard Management & Patrol Portal</h2>
            <p>
              Streamlined operations, officer tracking, attendance, and live incident management in one centralized platform.
            </p>
          </div>
        </div>

        {/* --- Right Side: Clean White Form --- */}
        <div className="login-form-side">
          <div></div>
          <div className="login-form-wrapper">
            <div className="login-logo-wrap text-center">
              <img src={Logo} alt="Security Base Group" />
            </div>

            <div className="login-heading-area text-start">
              <h3>SBG Staff Login</h3>
              <p>Please enter your credentials to access the admin portal.</p>
            </div>

            <form onSubmit={handleLogin}>
              <div className="login-field-group text-start">
                <label className="login-field-label">Username</label>
                <div className="login-input-wrapper">
                  <i className="far fa-user login-field-icon"></i>
                  <input
                    type="text"
                    className="login-field-control"
                    placeholder="Enter your username"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              <div className="login-field-group text-start">
                <label className="login-field-label">Password</label>
                <div className="login-input-wrapper">
                  <i className="fas fa-lock login-field-icon"></i>
                  <input
                    type={showPassword ? "text" : "password"}
                    className="login-field-control"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="login-eye-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    <i
                      className={`fa ${
                        showPassword ? "fa-eye-slash" : "fa-eye"
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="mt-2">
                <button
                  type="submit"
                  className="login-action-btn"
                  disabled={loading}
                >
                  {loading ? (
                    <Spinner />
                  ) : (
                    <>
                      <span>Sign In</span>
                      <i className="fas fa-arrow-right ms-1"></i>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          <div className="login-footer">
            <p>© {new Date().getFullYear()} Security Base Group. All rights reserved.</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
