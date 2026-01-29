import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { verifyOtp } from "../api";

function VerifyOtp() {
  const [otp, setOtp] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email;

  if (!email) {
    navigate("/signup");
    return null;
  }

  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      await verifyOtp({ email, otp });
      alert("Email verified ✅");
      navigate("/login");
    } catch (err) {
      alert(err.response?.data?.error || "Invalid OTP");
    }
  };

  return (
    <form onSubmit={handleVerify} className="auth-card">
      <h2>Verify OTP</h2>
      <p>OTP sent to <b>{email}</b></p>

      <input
        placeholder="Enter OTP"
        value={otp}
        onChange={(e) => setOtp(e.target.value)}
      />

      <button type="submit">Verify</button>
    </form>
  );
}

export default VerifyOtp;
