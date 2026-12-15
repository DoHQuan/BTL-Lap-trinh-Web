import React, { useEffect, useState } from "react";
import { Grid, Typography, Paper } from "@mui/material";
import { BrowserRouter as Router, Navigate, Route, Routes } from "react-router-dom";

import LoginRegister from "./components/LoginRegister";
import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import "./App.css";

const App = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    fetch("/admin/session")
      .then((response) => (response.ok ? response.json() : null))
      .then(setCurrentUser)
      .catch(() => setCurrentUser(null))
      .finally(() => setCheckingSession(false));
  }, []);

  async function handleLogout() {
    setLogoutError("");
    try {
      const response = await fetch("/admin/logout", { method: "POST" });
      if (!response.ok && response.status !== 400) {
        throw new Error("Logout failed");
      }
      setCurrentUser(null);
    } catch {
      setLogoutError("Không đăng xuất được. Hãy thử lại.");
    }
  }

  return (
    <Router>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TopBar currentUser={currentUser} onLogout={handleLogout} />
        </Grid>
        <Grid item xs={12} className="main-topbar-buffer" />
        {currentUser && (
          <Grid item xs={12} sm={3}>
            <Paper className="main-grid-item">
              <UserList />
            </Paper>
          </Grid>
        )}
        <Grid item xs={12} sm={currentUser ? 9 : 12}>
          <Paper className={currentUser ? "main-grid-item" : "auth-container"} elevation={currentUser ? 1 : 0}>
            {logoutError && <Typography role="alert">{logoutError}</Typography>}
            {checkingSession ? (
              <Typography>Đang kiểm tra phiên đăng nhập…</Typography>
            ) : (
              <Routes>
                {currentUser ? (
                  <>
                    <Route path="/users" element={<UserList />} />
                    <Route path="/users/:userId" element={<UserDetail />} />
                    <Route path="/photos/:userId" element={<UserPhotos />} />
                    <Route
                      path="*"
                      element={<Navigate to={`/users/${currentUser._id}`} replace />}
                    />
                  </>
                ) : (
                  <>
                    <Route path="/login" element={<LoginRegister onLogin={setCurrentUser} />} />
                    <Route path="*" element={<Navigate to="/login" replace />} />
                  </>
                )}
              </Routes>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Router>
  );
};

export default App;
