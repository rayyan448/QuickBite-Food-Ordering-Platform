import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/signup.css";
import { signup } from "../api.jsx";
import "../styles/auth.css";

function Signup() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      await signup({ email, username, password });
      alert("OTP sent to your email");
      navigate("/verify-otp", { state: { email } });
    } catch (err) {
      // console.error(err);
      alert(err.response?.data?.error || "Signup failed");
    }
  };

  return (
    <form action="" onSubmit={handleSignup} className="auth-card">
      {/* <div className="signup-card"> */}
        <h2>Create Account</h2>
        {/* <p className="signup-subtitle">
          Join QuickBite and start ordering 🍽️
        </p> */}

        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input type="password" placeholder="Password" value={password}
        onChange={(e) => setPassword(e.target.value)} />

        <button type="submit">Send OTP</button>
        </form>
  );
}

//         <p className="signup-footer">
//           Already have an account?
//           <span onClick={() => navigate("/login")}> Login</span>
//         </p>
//       </div>
//     </div>
//   );
// }

export default Signup;
