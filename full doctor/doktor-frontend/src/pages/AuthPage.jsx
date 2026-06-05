import { useState, useEffect } from "react";
import { login, register, getAllGenders } from "../api";
import styles from './styles/AuthPage.module.css'


export default function AuthPage({ onLogin }) {
  const [mode, setMode] = useState("login");     
  const [genders, setGenders] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });

  const [registerForm, setRegisterForm] = useState({
    email: "",
    username: "",
    password: "",
    role: "ROLE_CUSTOMER",   
    genderId: "",
  });

  useEffect(() => {
    getAllGenders().then(setGenders).catch(() => {});
  }, []);


  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    

    try {
      const user = await login(loginForm.email, loginForm.password);
      onLogin(user);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError("");
    try {
      await register(
        registerForm.email,
        registerForm.username,
        registerForm.password,
        registerForm.role,
        Number(registerForm.genderId)
      );
      setSuccess("Registered successfully! Please log in.");
      setMode("login");
    } catch (err) {
      setError(err.message);
    }
  }


  return (
    <div className={styles.main}>
      <div className={styles.header}>
        <img src="/assets/logo.png" alt="logo" width="500" />
      </div>
        

        <div className={styles.buttons}>
          <button className={styles.loginButton} onClick={() => { setMode("login"); setError(""); }}>Login</button>
          <button className={styles.registerButton} onClick={() => { setMode("register"); setError(""); }}>Register</button>
        </div>

        {error && <p style={{ color: "red" }}>{error}</p>}
        {success && <p style={{ color: "green" }}>{success}</p>}

        {mode === "login" && (
          <form className={styles.loginForm} onSubmit={handleLogin}>
            <label>Email</label>
            <input
              type="email"
              value={loginForm.email}
              onChange={e => setLoginForm(f => ({ ...f, email: e.target.value }))}
              required
            />

            <label>Password</label>
            <input
              type="password"
              value={loginForm.password}
              onChange={e => setLoginForm(f => ({ ...f, password: e.target.value }))}
              required
            />

            <button type="submit">Log in</button>
          </form>
        )}

        {mode === "register" && (
          <form className={styles.registerForm} onSubmit={handleRegister}>
            <label>Email</label>
            <input
              type="email"
              value={registerForm.email}
              onChange={e => setRegisterForm(f => ({ ...f, email: e.target.value }))}
              required
            />

            <label>Username</label>
            <input
              value={registerForm.username}
              onChange={e => setRegisterForm(f => ({ ...f, username: e.target.value }))}
              required
            />

            <label>Password</label>
            <input
              type="password"
              value={registerForm.password}
              onChange={e => setRegisterForm(f => ({ ...f, password: e.target.value }))}
              required
            />

            <label>I am a...</label>
            <select
              value={registerForm.role}
              onChange={e => setRegisterForm(f => ({ ...f, role: e.target.value }))}
            >
              <option value="ROLE_CUSTOMER">Patient</option>
              <option value="ROLE_DOCTOR">Doctor</option>
            </select>

            <label>Gender</label>
            <select
              value={registerForm.genderId}
              onChange={e => setRegisterForm(f => ({ ...f, genderId: e.target.value }))}
              required
            >
              <option value="">Select gender</option>
              {genders.map(g => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>

            <button type="submit">Register</button>
          </form>
        )}
    </div>
  );
}