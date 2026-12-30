import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { baseUrl } from "../utils/Url";

function Register() {
  const [userName, setuserName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${baseUrl}api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userName, password }),
      });
      console.log(response);
      const data = await response.json();
      if (response.ok) {
        login(data.user, data.token);
        navigate("/");
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError("Failed to register");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-form-container">
        <h2 className="auth-form-title">Create your account</h2>
        <form className="auth-form" onSubmit={handleSubmit}>
          {error && (
            <div className="error-message">
              <div className="error-text">{error}</div>
            </div>
          )}
          <div className="input-group">
            <input
              type="text"
              required
              className="form-input input-top"
              placeholder="User Name"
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
          <div style={{ marginTop: "1.5rem" }}>
            <button type="submit" className="submit-button">
              Sign up
            </button>
          </div>
        </form>
        <Link to="/login" className="auth-link">
          Already have an account? Sign in
        </Link>
      </div>
    </div>
  );
}

export default Register;
