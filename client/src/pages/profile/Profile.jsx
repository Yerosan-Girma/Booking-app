import { useContext, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import Navbar from "../../components/navbar/Navbar";
import Footer from "../../components/footer/Footer";
import { AuthContext } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import apiClient, { getErrorMessage } from "../../api/client";
import "./profile.css";

const Profile = () => {
  const { user, dispatch } = useContext(AuthContext);
  const { showToast } = useToast();

  const [form, setForm] = useState({
    username: user?.username || "",
    email: user?.email || "",
    phone: user?.phone || "",
    city: user?.city || "",
    country: user?.country || "Ethiopia",
    img: user?.img || "",
  });
  const [loading, setLoading] = useState(Boolean(user));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user?._id) return;
    let active = true;
    apiClient
      .get(`/users/${user._id}`)
      .then((res) => {
        if (!active || !res.data) return;
        setForm({
          username: res.data.username || "",
          email: res.data.email || "",
          phone: res.data.phone || "",
          city: res.data.city || "",
          country: res.data.country || "Ethiopia",
          img: res.data.img || "",
        });
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?._id]);

  if (!user) {
    return <Navigate to="/login" state={{ from: "/profile" }} replace />;
  }

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username.trim() || !form.email.trim()) {
      showToast("Username and email are required.", "error");
      return;
    }

    setSaving(true);
    try {
      const res = await apiClient.put(`/users/${user._id}`, form);
      dispatch({ type: "LOGIN_SUCCESS", payload: res.data });
      showToast("Your Sefar profile has been updated.", "success");
    } catch (err) {
      showToast(getErrorMessage(err, "Unable to update profile."), "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profilePage">
      <Navbar />
      <main className="profileContainer">
        <div className="profileCard">
          <div className="profileTop">
            <div className="profileAvatarWrap">
              {form.img ? (
                <img src={form.img} alt={form.username} className="profileAvatarImg" />
              ) : (
                <span className="profileAvatarFallback">
                  {form.username?.charAt(0).toUpperCase() || "E"}
                </span>
              )}
            </div>
            <div>
              <h1>Account Profile</h1>
              <p>Keep your traveler contact details up to date for faster check-ins.</p>
            </div>
          </div>

          {loading ? (
            <p className="profileLoading">Loading profile details...</p>
          ) : (
            <form className="profileForm" onSubmit={handleSubmit}>
              <div className="profileGrid">
                <div className="profileField">
                  <label htmlFor="username">Username</label>
                  <input
                    id="username"
                    type="text"
                    value={form.username}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="profileField">
                  <label htmlFor="email">Email</label>
                  <input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="profileField">
                  <label htmlFor="phone">Phone</label>
                  <input
                    id="phone"
                    type="text"
                    placeholder="+251 91 123 4567"
                    value={form.phone}
                    onChange={handleChange}
                  />
                </div>
                <div className="profileField">
                  <label htmlFor="city">City</label>
                  <input
                    id="city"
                    type="text"
                    placeholder="Addis Ababa"
                    value={form.city}
                    onChange={handleChange}
                  />
                </div>
                <div className="profileField">
                  <label htmlFor="country">Country</label>
                  <input
                    id="country"
                    type="text"
                    placeholder="Ethiopia"
                    value={form.country}
                    onChange={handleChange}
                  />
                </div>
                <div className="profileField">
                  <label htmlFor="img">Avatar URL</label>
                  <input
                    id="img"
                    type="url"
                    placeholder="https://..."
                    value={form.img}
                    onChange={handleChange}
                  />
                </div>
              </div>
              <div className="profileActions">
                <button type="submit" className="btnPrimary" disabled={saving}>
                  {saving ? "Saving..." : "Save Profile Changes"}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Profile;
