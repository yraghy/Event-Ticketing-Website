import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../../stylesheets/register.css"; // Fixed path assuming "styles" is your folder name
import axios from "axios";

function Register() {
  // State variables
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");

  const navigate = useNavigate();

  // Form validation
  const validateForm = () => {
    const newErrors = {};

    if (name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }

    if (!email.match(/^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    if (!role) {
      newErrors.role = "Please select a role";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    // Validate form
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Fixed API endpoint to match backend routes
      const response = await axios.post(
        "http://localhost:8000/api/v1/auth/register",
        {
          name,
          email,
          password,
          role,
        },
        {
          timeout: 5000, // 5 second timeout
          withCredentials: true, // If using cookies
        }
      );

      console.log("Registration successful:", response.data);
      alert("Account created successfully!");
      navigate("/signin");
    } catch (error) {
      console.error("Registration error:", error);

      // Better error handling
      if (error.response?.status === 409) {
        setSubmitError("This email is already registered");
      } else if (error.response?.data?.message) {
        setSubmitError(error.response.data.message);
      } else if (error.message) {
        setSubmitError(error.message);
      } else {
        setSubmitError("Registration failed. Please try again later.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="signup-container">
      <form className="form" onSubmit={handleSubmit}>
        <p className="form-title">Sign up for an account</p>

        {submitError && <div className="error-message">{submitError}</div>}

        <div className="input-container">
          <input
            type="text"
            placeholder="Enter Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={errors.name ? "error" : ""}
            required
          />
          {errors.name && <span className="error-text">{errors.name}</span>}
        </div>

        <div className="input-container">
          <input
            type="email"
            placeholder="Enter email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={errors.email ? "error" : ""}
            required
          />
          {errors.email && <span className="error-text">{errors.email}</span>}
        </div>

        <div className="input-container">
          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={errors.password ? "error" : ""}
            required
          />
          {errors.password && (
            <span className="error-text">{errors.password}</span>
          )}
        </div>

        <div className="input-container">
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className={errors.role ? "error" : ""}
            required
          >
            <option value="" disabled>
              Select a Role
            </option>
            <option value="user">User</option>
            {/* Admin should be assigned through backend administrative processes */}
            {/* <option value="admin">Admin</option> */}
            <option value="organizer">Event Organizer</option>
          </select>
          {errors.role && <span className="error-text">{errors.role}</span>}
        </div>

        <button type="submit" className="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <span className="spinner"></span>
              Signing up...
            </>
          ) : (
            "Sign up"
          )}
        </button>

        <p className="signup-link">
          Already have an account? <Link to="/signin">Sign in</Link>
        </p>
      </form>
    </div>
  );
}

export default Register;
