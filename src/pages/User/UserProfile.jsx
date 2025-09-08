import React, { useEffect, useState, useRef } from "react";
import NavBar from "../../components/layout/NavBar";
import Footer from "../../components/layout/Footer";
import { Camera, ArrowLeft, Edit3, Save } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/api"; 
import { toast } from "react-toastify";

const UserProfile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const slrhUser = JSON.parse(localStorage.getItem("slrhUser"));
      if (!slrhUser) return;

      const { userId } = slrhUser;
      const res = await api.get(`/user/profile`, {
        headers: { Authorization: `Bearer ${slrhUser.token}` },
      });

      console.log("fetchProfile response:", res);

      setUser(res.data.user);
      setForm({
        fullName: res.data.user.fullName || "",
        email: res.data.user.email || "",
        phoneNumber: res.data.user.phoneNumber || "",
        addressLineOne: res.data.user.addressLineOne || "",
        addressLineTwo: res.data.user.addressLineTwo || "",
        city: res.data.user.city || "",
        zipCode: res.data.user.zipCode || "",
        favoriteDriverOrRider: res.data.user.favoriteDriverOrRider || "",
        favoriteEvent: res.data.user.favoriteEvent || "",
      });
    } catch (err) {
      console.error("fetchProfile error:", err);
    }
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const saveProfile = async () => {
    try {
      const slrhUser = JSON.parse(localStorage.getItem("slrhUser"));
      const res = await api.put("/user/profile-update", form, {
        headers: { Authorization: `Bearer ${slrhUser.token}` },
      });

      setUser(res.data.user);
      setEditing(false);
      toast.success("Profile updated successfully!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to update profile.");
    }
  };

  const handleFileSelect = () => fileInputRef.current?.click();

  const uploadPhoto = async (file) => {
    try {
      setUploading(true);
      const slrhUser = JSON.parse(localStorage.getItem("slrhUser"));
      const fd = new FormData();
      fd.append("photo", file);

      const res = await api.post("/user/upload-profile-photo", fd, {
        headers: { Authorization: `Bearer ${slrhUser.token}` },
      });

      setUser((prev) => ({ ...prev, profilePicture: res.data.profilePicture }));
      toast.success("Profile photo updated!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to upload photo.");
    } finally {
      setUploading(false);
    }
  };

  const onFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadPhoto(file);
  };

  return (
    <div className="min-h-screen bg-neutral-900 text-neutral-100 flex flex-col">
      <NavBar />
      <main className="flex-1 container mt-18 mx-auto px-4 py-10">
        <div className="max-w-4xl mx-auto animate-fadeInUp">
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={() => navigate(-1)}
              className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 transition"
            >
              <ArrowLeft size={18} />
            </button>
            <h1 className="text-2xl md:text-3xl font-semibold">Fan Profile</h1>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Avatar */}
            <div className="col-span-1 bg-neutral-800 rounded-2xl p-6 shadow-lg">
              <div className="flex flex-col items-center">
                <div className="w-36 h-36 rounded-full overflow-hidden bg-neutral-700 flex items-center justify-center mb-4">
                  {user?.profilePicture ? (
                    <img
                      src={user.profilePicture}
                      alt="avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-neutral-300 text-3xl">
                      {user?.fullName ? user.fullName[0].toUpperCase() : "U"}
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleFileSelect}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white"
                  >
                    <Camera size={16} /> {uploading ? "Uploading..." : "Upload"}
                  </button>
                  <input
                    type="file"
                    accept="image/*"
                    ref={fileInputRef}
                    onChange={onFile}
                    className="hidden"
                  />
                </div>
                <div className="mt-4 text-sm text-neutral-400 text-center">
                  Recommended: JPG/PNG, max 2MB.
                </div>
              </div>
            </div>

            {/* Details */}
            <div className="md:col-span-2 bg-neutral-800 rounded-2xl p-6 shadow-lg">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-medium">Personal Details</h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditing((s) => !s)}
                    className="flex items-center gap-2 bg-neutral-700 px-3 py-2 rounded-lg hover:bg-neutral-600"
                  >
                    <Edit3 size={16} /> {editing ? "Cancel" : "Edit"}
                  </button>
                  {editing && (
                    <button
                      onClick={saveProfile}
                      className="flex items-center gap-2 bg-green-600 px-3 py-2 rounded-lg hover:bg-green-700"
                    >
                      <Save size={16} /> Save
                    </button>
                  )}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <label>
                  <div className="text-xs text-neutral-400 mb-1">Full name</div>
                  <input
                    name="fullName"
                    value={form.fullName || ""}
                    onChange={handleChange}
                    disabled={!editing}
                    className={`w-full p-3 rounded-lg bg-neutral-900 border ${editing ? "border-neutral-700" : "border-neutral-800"} text-neutral-100`}
                  />
                </label>

                <label>
                  <div className="text-xs text-neutral-400 mb-1">Email</div>
                  <input
                    name="email"
                    value={form.email || ""}
                    onChange={handleChange}
                    disabled={!editing}
                    className={`w-full p-3 rounded-lg bg-neutral-900 border ${editing ? "border-neutral-700" : "border-neutral-800"} text-neutral-100`}
                  />
                </label>

                <label>
                  <div className="text-xs text-neutral-400 mb-1">Phone</div>
                  <input
                    name="phoneNumber"
                    value={form.phoneNumber || ""}
                    onChange={handleChange}
                    disabled={!editing}
                    className={`w-full p-3 rounded-lg bg-neutral-900 border ${editing ? "border-neutral-700" : "border-neutral-800"} text-neutral-100`}
                  />
                </label>
              </div>

              <hr className="my-6 border-neutral-700" />

              <h3 className="text-lg font-medium mb-2">Address</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <label>
                  <div className="text-xs text-neutral-400 mb-1">Address line 1</div>
                  <input
                    name="addressLineOne"
                    value={form.addressLineOne || ""}
                    onChange={handleChange}
                    disabled={!editing}
                    className={`w-full p-3 rounded-lg bg-neutral-900 border ${editing ? "border-neutral-700" : "border-neutral-800"} text-neutral-100`}
                  />
                </label>

                <label>
                  <div className="text-xs text-neutral-400 mb-1">Address line 2</div>
                  <input
                    name="addressLineTwo"
                    value={form.addressLineTwo || ""}
                    onChange={handleChange}
                    disabled={!editing}
                    className={`w-full p-3 rounded-lg bg-neutral-900 border ${editing ? "border-neutral-700" : "border-neutral-800"} text-neutral-100`}
                  />
                </label>

                <label>
                  <div className="text-xs text-neutral-400 mb-1">City</div>
                  <input
                    name="city"
                    value={form.city || ""}
                    onChange={handleChange}
                    disabled={!editing}
                    className={`w-full p-3 rounded-lg bg-neutral-900 border ${editing ? "border-neutral-700" : "border-neutral-800"} text-neutral-100`}
                  />
                </label>

                <label>
                  <div className="text-xs text-neutral-400 mb-1">ZIP / Postal</div>
                  <input
                    name="zipCode"
                    value={form.zipCode || ""}
                    onChange={handleChange}
                    disabled={!editing}
                    className={`w-full p-3 rounded-lg bg-neutral-900 border ${editing ? "border-neutral-700" : "border-neutral-800"} text-neutral-100`}
                  />
                </label>
              </div>

              <div className="mt-6 flex flex-col md:flex-row gap-4">
                <button
                  onClick={() => navigate("/user/security")}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg"
                >
                  Manage Security
                </button>
                <button
                  onClick={() => setEditing(true)}
                  className="px-4 py-2 bg-neutral-700 hover:bg-neutral-600 rounded-lg"
                >
                  Edit Profile
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default UserProfile;
