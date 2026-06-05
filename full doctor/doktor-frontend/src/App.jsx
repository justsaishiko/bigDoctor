import { useState } from "react";
import AuthPage from "./pages/AuthPage";
import DoctorPage from "./pages/DoctorPage";
import PatientPage from "./pages/PatientPage";

const STORAGE_KEY = "app_user";

function loadUser() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState(loadUser);

  function handleLogin(userData) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
    setUser(userData);
  }

  function handleLogout() {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }

  if (!user) {
    return <AuthPage onLogin={handleLogin} />;
  }

  const userRole = (user.role || "").toUpperCase();

  if (userRole === "ROLE_DOCTOR" || userRole === "DOCTOR") {
    return <DoctorPage user={user} onLogout={handleLogout} />;
  }

  return <PatientPage user={user} onLogout={handleLogout} />;
}