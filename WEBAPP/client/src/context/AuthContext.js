import React, { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(sessionStorage.getItem("token"));
  const [user, setUser] = useState(JSON.parse(sessionStorage.getItem("user")));
  const [userId, setUserId] = useState(
    JSON.parse(sessionStorage.getItem("userId"))
  );
  const [isAdmin, setIsAdmin] = useState(
    JSON.parse(sessionStorage.getItem("isAdmin"))
  );

  const login = (userData, token, isAdmin, userId) => {
    setUser(userData);
    setToken(token);
    setIsAdmin(isAdmin);
    setUserId(userId);
    sessionStorage.setItem("token", token);
    sessionStorage.setItem("user", JSON.stringify(userData));
    sessionStorage.setItem("isAdmin", JSON.stringify(isAdmin));
    sessionStorage.setItem("userId", JSON.stringify(userId));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setIsAdmin(null);
    setUserId(null);
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("isAdmin");
    sessionStorage.removeItem("userId");
  };

  return (
    <AuthContext.Provider
      value={{ user, token, login, logout, isAdmin, userId }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
