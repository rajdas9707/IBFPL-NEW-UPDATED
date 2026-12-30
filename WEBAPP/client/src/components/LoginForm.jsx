import React from "react";
import "./LoginForm.css";

const LoginForm = () => {
  return (
    <div className="container">
      <div className="card">
        <h2 className="title">Login</h2>
        <form>
          <div className="input-group">
            <input
              type="email"
              placeholder="Email"
              className="input"
              required
            />
          </div>
          <div className="input-group">
            <input
              type="password"
              placeholder="Password"
              className="input"
              required
            />
          </div>
          <button type="submit" className="button">
            Login
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginForm;
