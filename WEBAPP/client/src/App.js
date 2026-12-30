import React, { useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Link,
} from "react-router-dom";
import { Navigation } from "lucide-react";
import Login from "./components/Login";
import Register from "./components/Register";
import MapDisplay from "./components/MapDisplay";
import History from "./components/History";
import Photos from "./components/Photos";
import PhotoPin from "./components/PhotoPin";
import { useAuth } from "./context/AuthContext";
import userImg from "./user.png";
import Path from "./components/Path";
import "./App.css";
import PhotoDetails from "./components/PhotoDetails";
import UploadedPhotoDetals from "./components/UploadedPhotoDetals";

// const PrivateRoute = ({ children }) => {
//   const { token, isAdmin } = useAuth();
//   return token ? children : <Navigate to="/login" />;
// };

function App() {
  const { user, token, isAdmin } = useAuth();
  // console.log("USER", user);
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <header className="header">
          <div className="header-content">
            <div className="header-item">
              <Navigation className="header-icon" />
              <h1 className="header-title">IBFPL TRACKER</h1>
            </div>
            {user ? (
              <div className="link-container">
                <Link className="button-85 " to="/">
                  Live Location
                </Link>
                {isAdmin ? (
                  <Link className="button-85 " to="/History">
                    History
                  </Link>
                ) : (
                  ""
                )}{" "}
                {isAdmin ? (
                  <Link className="button-85 " to="/photos">
                    Photos
                  </Link>
                ) : (
                  ""
                )}
                {isAdmin ? (
                  <Link className="button-85 " to="/uploaded-photo-detals">
                    Upload
                  </Link>
                ) : (
                  ""
                )}
                {user ? (
                  <div className="user-container">
                    <img src={userImg} />
                    <div className="user">{user}</div>
                  </div>
                ) : (
                  ""
                )}
              </div>
            ) : (
              ""
            )}
          </div>
        </header>
        <main>
          <Routes>
            <Route path="/login" exact element={<Login />} />
            {/* <Route path="/register" exact element={<Register />} /> */}
            <Route
              path="/history"
              exact
              element={isAdmin ? <History /> : <Navigate to="/" />}
            />

            <Route
              path="/photos"
              exact
              element={isAdmin ? <Photos /> : <Navigate to="/" />}
            />
            <Route path="/path" exact element={<Path />} />
            <Route path="/photo-details" exact element={<PhotoDetails />} />
            <Route
              path="/uploaded-photo-detals"
              exact
              element={<UploadedPhotoDetals />}
            />
            <Route path="/photomap" exact element={<PhotoPin />} />

            <Route
              path="/"
              element={user ? <MapDisplay /> : <Navigate to="/login" />}
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
