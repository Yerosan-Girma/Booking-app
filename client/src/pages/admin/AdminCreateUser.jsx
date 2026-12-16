import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faUpload } from "@fortawesome/free-solid-svg-icons";
import AdminLayout from "../../components/admin/AdminLayout";
import apiClient, { getErrorMessage } from "../../api/client";
import { useToast } from "../../context/ToastContext";
import { LOCAL_NO_AVATAR, uploadLocalImages } from "../../utils/formatters";

const AdminCreateUser = () => {
  const [file, setFile] = useState(null);
  const [form, setForm] = useState({
    username: "",
    email: "",
    phone: "",
    password: "",
    city: "Addis Ababa",
    country: "Ethiopia",
    isAdmin: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { id, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [id]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    if (!form.username.trim() || !form.email.trim() || form.password.length < 8) {
      setErrorMsg(
        "Use a 3–30 character username, valid email, and password of at least 8 characters."
      );
      return;
    }

    setSubmitting(true);
    try {
      let imgUrl = "";
      if (file) {
        const uploaded = await uploadLocalImages([file]);
        imgUrl = uploaded[0] || "";
      }

      await apiClient.post("/admin/users", {
        ...form,
        ...(imgUrl ? { img: imgUrl } : {}),
      });
      showToast(`User ${form.username} created.`, "success");
      navigate("/admin/users");
    } catch (err) {
      setErrorMsg(getErrorMessage(err, "Failed to create user."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout
      title="Create New User"
      subtitle="Add a traveler or administrator account."
      actions={
        <Link to="/admin/users" className="btnSecondary">
          <FontAwesomeIcon icon={faArrowLeft} /> Back to Users
        </Link>
      }
    >
      <div className="adminFormLayout">
        <div className="adminPreviewCard">
          <img
            src={file ? URL.createObjectURL(file) : LOCAL_NO_AVATAR}
            alt="User avatar preview"
            className="adminPreviewImg"
          />
          <label htmlFor="userAvatarFile" className="adminUploadLabel">
            <FontAwesomeIcon icon={faUpload} />{" "}
            {file ? file.name : "Upload Avatar Image"}
          </label>
          <input
            id="userAvatarFile"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            style={{ display: "none" }}
          />
        </div>

        <form className="adminCard" onSubmit={handleSubmit}>
          <div className="adminFormGrid">
            <div className="adminField">
              <label htmlFor="username">Username *</label>
              <input
                id="username"
                type="text"
                placeholder="abebe_kebede"
                value={form.username}
                onChange={handleChange}
                required
              />
            </div>

            <div className="adminField">
              <label htmlFor="email">Email *</label>
              <input
                id="email"
                type="email"
                placeholder="abebe@ethiostay.et"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="adminField">
            <label htmlFor="password">Password (min 8 chars) *</label>
              <input
                id="password"
                type="password"
                placeholder="••••••"
                value={form.password}
                onChange={handleChange}
                minLength={8}
                maxLength={72}
                required
              />
            </div>

            <div className="adminField">
              <label htmlFor="phone">Phone</label>
              <input
                id="phone"
                type="text"
                placeholder="+251 91 123 4567"
                value={form.phone}
                onChange={handleChange}
              />
            </div>

            <div className="adminField">
              <label htmlFor="city">City</label>
              <input
                id="city"
                type="text"
                placeholder="Addis Ababa"
                value={form.city}
                onChange={handleChange}
              />
            </div>

            <div className="adminField">
              <label htmlFor="country">Country</label>
              <input
                id="country"
                type="text"
                placeholder="Ethiopia"
                value={form.country}
                onChange={handleChange}
              />
            </div>

            <div className="adminField full">
              <label className="adminCheckboxRow">
                <input
                  id="isAdmin"
                  type="checkbox"
                  checked={form.isAdmin}
                  onChange={handleChange}
                />
                <span>Grant System Administrator Access</span>
              </label>
            </div>
          </div>

          {errorMsg && (
            <div className="adminErrorBanner" style={{ marginTop: 16 }}>
              {errorMsg}
            </div>
          )}

          <div className="adminFormSubmitRow">
            <Link to="/admin/users" className="btnSecondary">
              Cancel
            </Link>
            <button type="submit" disabled={submitting} className="btnPrimary">
              {submitting ? "Creating..." : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
};

export default AdminCreateUser;
