import React, { useState } from "react";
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

  const navigate = useNavigate();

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

  // Handle forgot password submit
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
      setForgotEmail("");
    } catch (error) {
      toast.error(
          error.response?.data?.message || "Failed to send reset instructions."
      );
    } finally {
      setIsForgotSubmitting(false);
    }
  };

  return (
      <div className="signup-container">
        {!showForgot ? (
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
              <div style={{ marginTop: "10px" }}>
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
                    }}
                >
                  Forgot Password?
                </button>
              </div>
            </form>
        ) : (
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
                    marginLeft: "10px",
                    textDecoration: "underline",
                  }}
              >
                Cancel
              </button>
            </form>
        )}
      </div>
  );
}

export default Login;