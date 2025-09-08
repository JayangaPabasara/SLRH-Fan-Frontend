import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import NavBar from "../../components/layout/NavBar";
import Footer from "../../components/layout/Footer";
import { ArrowLeft } from "lucide-react";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!password || !confirm) return alert("Enter both fields");
    if (password !== confirm) return alert("Passwords do not match");

    setLoading(true);
    try {
      const res = await fetch(`/api/user/reset-password/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (res.ok) {
        alert("Password reset successful. Please login with new password.");
        navigate("/login");
      } else {
        alert(data.message || "Reset failed");
      }
    } catch (err) {
      console.error(err);
      alert("Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-900 text-neutral-100 flex flex-col">
      <NavBar />
      <main className="flex-1 container mx-auto px-4 py-10">
        <div className="max-w-md mx-auto animate-fadeInUp">
          <button onClick={() => navigate(-1)} className="mb-4 p-2 rounded-lg bg-neutral-800">
            <ArrowLeft size={16} />
          </button>
          <div className="bg-neutral-800 rounded-2xl p-6 shadow-lg">
            <h1 className="text-xl font-semibold mb-4">Reset Password</h1>
            <p className="text-neutral-400 mb-4">Enter your new password below.</p>
            <input
              type="password"
              placeholder="New password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 rounded-lg bg-neutral-900 border border-neutral-700 mb-3"
            />
            <input
              type="password"
              placeholder="Confirm new password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="w-full p-3 rounded-lg bg-neutral-900 border border-neutral-700 mb-4"
            />
            <button onClick={submit} className="w-full px-4 py-3 bg-blue-600 rounded-lg" disabled={loading}>
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ResetPassword;
