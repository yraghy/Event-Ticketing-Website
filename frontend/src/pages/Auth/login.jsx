import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../../stylesheets/login.css";
import axios from "../../config/axios";
import { toast } from "react-toastify";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Forgot password state
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [isForgotSubmitting, setIsForgotSubmitting] = useState(false);

  // Change password with OTP state
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Resend OTP timer
  const [resendTimer, setResendTimer] = useState(0);

  const navigate = useNavigate();

  // Password validation (same as register)
  const validatePassword = (password) => {
    return password.length >= 6;
  };

  // Handle login submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await axios.post(
          "/auth/login",
          { email, password },
          { withCredentials: true }
      );

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      toast.success("Login successful!");
      navigate("/profile");
    } catch (error) {
      toast.error(
          error.response?.data?.message || "Login failed. Please check your credentials."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle forgot password submit (send OTP)
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!forgotEmail) {
      toast.error("Please enter your email");
      return;
    }
    setIsForgotSubmitting(true);
    try {
      await axios.put("/auth/forgetPassword", { email: forgotEmail });
      toast.success("Password reset OTP sent to your email.");
      setShowForgot(false);
      setShowChangePassword(true);
      setResendTimer(20);
    } catch (error) {
      toast.error(
          error.response?.data?.message || "Failed to send reset instructions."
      );
    } finally {
      setIsForgotSubmitting(false);
    }
  };

  // Handle change password with OTP
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!forgotEmail || !otp || !newPassword) {
      toast.error("Please fill in all fields");
      return;
    }
    if (!validatePassword(newPassword)) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    setIsChangingPassword(true);
    try {
      await axios.post("/auth/changePasswordWithOtp", {
        email: forgotEmail,
        otp,
        newPassword,
      });
      toast.success("Password changed successfully! Please log in.");
      setShowChangePassword(false);
      setForgotEmail("");
      setOtp("");
      setNewPassword("");
    } catch (error) {
      toast.error(
          error.response?.data?.message || "Failed to change password."
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Resend OTP handler
  const handleResendOtp = async () => {
    if (resendTimer > 0) return;
    try {
      await axios.put("/auth/forgetPassword", { email: forgotEmail });
      toast.success("OTP resent to your email.");
      setResendTimer(20);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to resend OTP.");
    }
  };

  // Timer effect for resend OTP
  useEffect(() => {
    let timer;
    if (showChangePassword && resendTimer > 0) {
      timer = setInterval(() => setResendTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [showChangePassword, resendTimer]);

  return (
      <div className="signup-container">
        {!showForgot && !showChangePassword ? (
            <form className="form" onSubmit={handleSubmit}>
              <p className="form-title">Sign in to your account</p>
              <div className="input-container">
                <input
                    type="email"
                    placeholder="Enter email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
              </div>
              <div className="input-container">
                <input
                    type="password"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
              </div>
              <button type="submit" className="submit" disabled={isSubmitting}>
                {isSubmitting ? "Signing in..." : "Sign in"}
              </button>
              <div style={{ marginTop: "10px", display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
                <button
                    type="button"
                    className="link-button"
                    onClick={() => setShowForgot(true)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#007bff",
                      cursor: "pointer",
                      textDecoration: "underline",
                      fontSize: "0.85rem",
                      padding: 0,
                      marginTop: "4px"
                    }}
                >
                  Forgot Password?
                </button>
              </div>
            </form>
        ) : showForgot ? (
            <form className="form" onSubmit={handleForgotPassword} style={{ marginTop: "20px" }}>
              <p className="form-title">Reset Password</p>
              <div className="input-container">
                <input
                    type="email"
                    placeholder="Enter your email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    required
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "4px", marginTop: "10px" }}>
                <button type="submit" className="submit" disabled={isForgotSubmitting}>
                  {isForgotSubmitting ? "Sending..." : "Send Reset OTP"}
                </button>
                <button
                    type="button"
                    className="link-button"
                    onClick={() => setShowForgot(false)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#007bff",
                      cursor: "pointer",
                      textDecoration: "underline",
                      fontSize: "0.85rem",
                      padding: 0,
                    }}
                >
                  Cancel
                </button>
              </div>
            </form>
        ) : (
            <form className="form" onSubmit={handleChangePassword} style={{ marginTop: "20px" }}>
              <p className="form-title">Change Password</p>
              <div className="input-container">
                <input
                    type="text"
                    placeholder="Enter OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                />
              </div>
              <div className="input-container">
                <input
                    type="password"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "4px", marginTop: "10px" }}>
                <button type="submit" className="submit" disabled={isChangingPassword}>
                  {isChangingPassword ? "Changing..." : "Change Password"}
                </button>
                <button
                    type="button"
                    className="link-button"
                    onClick={() => {
                      setShowChangePassword(false);
                      setForgotEmail("");
                      setOtp("");
                      setNewPassword("");
                    }}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#007bff",
                      cursor: "pointer",
                      textDecoration: "underline",
                      fontSize: "0.85rem",
                      padding: 0,
                    }}
                >
                  Cancel
                </button>
                <button
                    type="button"
                    className="link-button"
                    onClick={handleResendOtp}
                    disabled={resendTimer > 0}
                    style={{
                      background: "none",
                      border: "none",
                      color: resendTimer > 0 ? "#aaa" : "#007bff",
                      cursor: resendTimer > 0 ? "not-allowed" : "pointer",
                      textDecoration: "underline",
                      fontSize: "0.85rem",
                      padding: 0,
                    }}
                >
                  {resendTimer > 0 ? `Resend OTP (${resendTimer}s)` : "Resend OTP"}
                </button>
              </div>
            </form>
        )}
      </div>
  );
}

export default Login;