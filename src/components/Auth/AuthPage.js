import { useState } from "react";
import { authService } from "../../services/authService";

export const AuthPage = ({ onAuthSuccess }) => {
  const [authMode, setAuthMode] = useState("login");
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.email || !formData.password) {
      setError("Please enter email and password");
      return;
    }

    try {
      setLoading(true);
      const token = await authService.login(formData.email, formData.password);
      setSuccess("Login successful! Redirecting...");
      setTimeout(() => onAuthSuccess(token), 500);
    } catch (err) {
      setError(err.message || "Login failed");
      console.error("Login error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.email || !formData.password) {
      setError("Please enter email and password");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    try {
      setLoading(true);
      await authService.register(formData.email, formData.password);
      setSuccess("Account created successfully! Switching to login...");
      setTimeout(() => {
        setAuthMode("login");
        setFormData({ email: "", password: "" });
        setSuccess("");
      }, 1500);
    } catch (err) {
      setError(err.message || "Registration failed");
      console.error("Register error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (authMode === "login") {
      handleLogin(e);
    } else {
      handleRegister(e);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <div style={{ marginBottom: "32px", textAlign: "center" }}>
          <h2 style={{ margin: "0 0 8px 0" }}>Mesh Tool</h2>
          <p className="auth-subtitle">3D Mesh Optimization Platform</p>
        </div>

        <div className="auth-toggle">
          <button
            className={authMode === "login" ? "active" : ""}
            onClick={() => {
              setAuthMode("login");
              setError("");
              setSuccess("");
            }}
          >
            Sign In
          </button>
          <button
            className={authMode === "register" ? "active" : ""}
            onClick={() => {
              setAuthMode("register");
              setError("");
              setSuccess("");
            }}
          >
            Sign Up
          </button>
        </div>
        {error && <div className="auth-error">{error}</div>}
        {success && <div className="auth-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="auth-form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleInputChange}
              disabled={loading}
              required
            />
          </div>

          <div className="auth-form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              name="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleInputChange}
              disabled={loading}
              required
            />
          </div>

          {authMode === "login" && (
            <p
              style={{
                fontSize: "12px",
                color: "#94a3b8",
                margin: "8px 0 0 0",
              }}
            >
              Password must be at least 6 characters
            </p>
          )}

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={loading || !formData.email || !formData.password}
          >
            {loading ? (
              <>
                <span className="auth-loading"></span> Processing...
              </>
            ) : authMode === "login" ? (
              "Sign In"
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            {authMode === "login" ? (
              <>
                Don't have an account?{" "}
                <span
                  className="toggle-link"
                  onClick={() => {
                    setAuthMode("register");
                    setError("");
                    setSuccess("");
                  }}
                >
                  Sign Up
                </span>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <span
                  className="toggle-link"
                  onClick={() => {
                    setAuthMode("login");
                    setError("");
                    setSuccess("");
                  }}
                >
                  Sign In
                </span>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};
