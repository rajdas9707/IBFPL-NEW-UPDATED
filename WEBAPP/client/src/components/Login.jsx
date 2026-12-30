import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./LoginForm.css";
import { baseUrl } from "../utils/Url";
function Login() {
  const [userName, setuserName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${baseUrl}api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Platform": "web" },
        body: JSON.stringify({ userName, password }),
      });
      const data = await response.json();
      // console.log("response json", response.status);
      // console.log("response", data.message);
      if (response.status === 200) {
        login(data.user.user, data.token, data.user.isAdmin, data.user._id);
        navigate("/");
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2 className="title">Sign in to your account</h2>
        <form className="auth-form" onSubmit={handleSubmit}>
          {error && (
            <div className="error-message">
              <div className="error-text">{error}</div>
            </div>
          )}
          <div className="input-group">
            <input
              type="user"
              required
              className="input"
              placeholder="Username"
              value={userName}
              onChange={(e) => setuserName(e.target.value)}
            />
            <input
              type="password"
              required
              className="form-input input-bottom"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div style={{ marginTop: "1rem" }}>
            <button type="submit" className="submit-button">
              Sign In
            </button>
          </div>
        </form>
        <Link to="/" className="auth-link">
          Don't have an account? Sign up
        </Link>
      </div>
    </div>
  );
}

export default Login;
