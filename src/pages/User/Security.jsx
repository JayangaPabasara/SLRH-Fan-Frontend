import React, { useEffect, useState } from "react";
import NavBar from "../../components/layout/NavBar";
import Footer from "../../components/layout/Footer";
import { Lock, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/api";
import { toast } from "react-toastify";

const Security = () => {
  const navigate = useNavigate();
  const [locked, setLocked] = useState(true);
  const [unlockPassword, setUnlockPassword] = useState("");
  const [loadingVerify, setLoadingVerify] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNew, setConfirmNew] = useState("");
  const [changing, setChanging] = useState(false);

  const [resetEmail, setResetEmail] = useState("");

  useEffect(() => {
    const slrhUser = JSON.parse(localStorage.getItem("slrhUser"));
    if (slrhUser?.email) setResetEmail(slrhUser.email);
  }, []);

  const verify = async () => {
    try {
      setLoadingVerify(true);
      const slrhUser = JSON.parse(localStorage.getItem("slrhUser"));
      const res = await api.post("/user/verify-password", { password: unlockPassword }, {
        headers: { Authorization: `Bearer ${slrhUser.token}` },
      });

      setLocked(false);
      setUnlockPassword("");
    } catch (err) {
      console.error(err);
      toast.error("Verification failed");
    } finally {
      setLoadingVerify(false);
    }
  };

  const changePassword = async () => {
    if (!currentPassword || !newPassword || !confirmNew) return alert("All fields required");
    if (newPassword !== confirmNew) return alert("New passwords do not match");

    try {
      setChanging(true);
      const slrhUser = JSON.parse(localStorage.getItem("slrhUser"));
      await api.post("/user/change-password", {
        currentPassword,
        newPassword,
        confirmNewPassword: confirmNew,
      }, { headers: { Authorization: `Bearer ${slrhUser.token}` } });

      toast.success("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNew("");
    } catch (err) {
      console.error(err);
      alert("Failed to change password");
    } finally {
      setChanging(false);
    }
  };

  const sendResetLink = async () => {
    if (!resetEmail) return alert("Enter email");
    try {
      const slrhUser = JSON.parse(localStorage.getItem("slrhUser"));
      await api.post("/user/forgot-password", { email: resetEmail }, {
        headers: { Authorization: `Bearer ${slrhUser.token}` },
      });
      toast.success("Reset link sent to your email. Check email inbox folder.");
    } catch (err) {
      console.error(err);
      toast.error("Failed to send reset link");
    }
  };

  return (
    <div className="min-h-screen bg-neutral-900 text-neutral-100 flex flex-col">
      <NavBar />
      <main className="flex-1 mt-18 container mx-auto px-4 py-10">
        <div className="max-w-3xl mx-auto animate-fadeInUp">
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={() => navigate(-1)}
              className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700"
            >
              <ArrowLeft size={18} />
            </button>
            <h1 className="text-2xl md:text-3xl font-semibold flex items-center gap-3">
              <Lock size={20} /> Security
            </h1>
          </div>

          <div className="bg-neutral-800 rounded-2xl p-6 shadow-lg">
            {locked ? (
              <div>
                <p className="text-neutral-300 mb-4">Enter password to unlock security settings.</p>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={unlockPassword}
                    onChange={(e) => setUnlockPassword(e.target.value)}
                    className="flex-1 p-3 rounded-lg bg-neutral-900 border border-neutral-700"
                    placeholder="Current password"
                  />
                  <button
                    onClick={verify}
                    className="px-4 py-2 bg-blue-600 rounded-lg"
                    disabled={loadingVerify}
                  >
                    {loadingVerify ? "Checking..." : "Unlock"}
                  </button>
                </div>

                <hr className="my-6 border-neutral-700" />

                <div>
                  <p className="text-neutral-300 mb-2">Forgot password?</p>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      placeholder="Enter email for reset"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      className="flex-1 p-3 rounded-lg bg-neutral-900 border border-neutral-700"
                    />
                    <button
                      onClick={sendResetLink}
                      className="px-4 py-2 bg-green-600 rounded-lg"
                    >
                      Send Link
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <h2 className="text-lg font-medium mb-4">Change Password</h2>
                <div className="grid gap-3">
                  <input
                    type="password"
                    placeholder="Current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="p-3 rounded-lg bg-neutral-900 border border-neutral-700"
                  />
                  <input
                    type="password"
                    placeholder="New password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="p-3 rounded-lg bg-neutral-900 border border-neutral-700"
                  />
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmNew}
                    onChange={(e) => setConfirmNew(e.target.value)}
                    className="p-3 rounded-lg bg-neutral-900 border border-neutral-700"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={changePassword}
                      className="px-4 py-2 bg-blue-600 rounded-lg"
                      disabled={changing}
                    >
                      {changing ? "Saving..." : "Change Password"}
                    </button>
                    <button
                      onClick={() => setLocked(true)}
                      className="px-4 py-2 bg-neutral-700 rounded-lg"
                    >
                      Lock
                    </button>
                  </div>
                </div>

                <hr className="my-6 border-neutral-700" />
                <div>
                  <h3 className="font-medium mb-2">Reset via Email</h3>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      className="flex-1 p-3 rounded-lg bg-neutral-900 border border-neutral-700"
                    />
                    <button
                      onClick={sendResetLink}
                      className="px-4 py-2 bg-green-600 rounded-lg"
                    >
                      Send Reset Link
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Security;
