import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { getProfile } from "../api";
import "../styles/login.css";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const login = async (e) => {
    e.preventDefault();

    try {
      // 1️⃣ Login
      const res = await axios.post(
        "http://localhost:8000/api/token/",
        { username, password }
      );

      localStorage.setItem("access", res.data.access);
      localStorage.setItem("refresh", res.data.refresh);

      // 2️⃣ Fetch profile AFTER token is stored
      const profile = await getProfile();
      const isAdmin = profile.data.is_superuser;

      localStorage.setItem("isAdmin", isAdmin);

      alert("Login successful");

      // 3️⃣ Role-based redirect
      if (isAdmin) {
        navigate("/admin/orders");
      } else {
        navigate("/restaurants");
      }

    } catch (err) {
      console.error("Login failed", err);
      alert("Login failed");
    }
  };

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={login}>
        <h2>Welcome Back</h2>
        <p className="login-subtitle">Login to continue</p>

        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit">Login</button>
      </form>
    </div>
  );
}

export default Login;
