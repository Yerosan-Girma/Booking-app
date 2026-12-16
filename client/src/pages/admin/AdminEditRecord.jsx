import { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faUpload } from "@fortawesome/free-solid-svg-icons";
import AdminLayout from "../../components/admin/AdminLayout";
import useFetch from "../../hooks/useFetch";
import apiClient, { getErrorMessage } from "../../api/client";
import { AuthContext } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import {
  LOCAL_NO_AVATAR,
  LOCAL_NO_IMAGE,
  pickCardImage,
  uploadLocalImages,
} from "../../utils/formatters";

const EDIT_FIELDS = {
  users: [
    { id: "username", label: "Username", type: "text" },
    { id: "email", label: "Email", type: "email" },
    { id: "phone", label: "Phone", type: "text" },
    { id: "city", label: "City", type: "text" },
    { id: "country", label: "Country", type: "text" },
    { id: "password", label: "New Password (optional)", type: "password" },
  ],
  hotels: [
    { id: "name", label: "Property Name", type: "text" },
    { id: "type", label: "Type", type: "text" },
    { id: "city", label: "City", type: "text" },
    { id: "address", label: "Address", type: "text" },
    { id: "distance", label: "Distance (m)", type: "text" },
    { id: "title", label: "Title", type: "text" },
    { id: "description", label: "Description", type: "text" },
    { id: "cheapestPrice", label: "Cheapest Price (ETB)", type: "number" },
    { id: "rating", label: "Rating (0-5)", type: "number" },
  ],
  rooms: [
    { id: "title", label: "Room Title", type: "text" },
    { id: "desc", label: "Description", type: "text" },
    { id: "price", label: "Price (ETB)", type: "number" },
    { id: "maxPeople", label: "Max People", type: "number" },
  ],
};

const AdminEditRecord = ({ resource }) => {
  const { id } = useParams();
  const { user: currentUser } = useContext(AuthContext);
  const { showToast } = useToast();

  const fetchUrl = `/admin/${resource}/${id}`;
  const { data, loading, error, setData } = useFetch(fetchUrl);

  const [formState, setFormState] = useState({});
  const [newImageFile, setNewImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  useEffect(() => {
    if (data && data._id) {
      setFormState({
        ...data,
        password: "",
      });
    }
  }, [data]);

  const fields = EDIT_FIELDS[resource] || [];
  const isEditingSelf =
    resource === "users" && String(id) === String(currentUser?._id);

  const handleChange = (e) => {
    const { id: key, value, type, checked } = e.target;
    setFormState((prev) => ({
      ...prev,
      [key]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: "", text: "" });

    try {
      const payload = {};
      fields.forEach((f) => {
        if (f.id === "password") {
          if (formState.password && formState.password.length > 0) {
            payload.password = formState.password;
          }
          return;
        }
        if (formState[f.id] !== undefined) {
          payload[f.id] =
            f.type === "number" && formState[f.id] !== ""
              ? Number(formState[f.id])
              : formState[f.id];
        }
      });

      if (newImageFile) {
        const uploaded = await uploadLocalImages([newImageFile]);
        if (uploaded[0]) {
          if (resource === "users") {
            payload.img = uploaded[0];
          } else if (resource === "hotels") {
            const existingPhotos = Array.isArray(data?.photos) ? data.photos : [];
            payload.photos = [uploaded[0], ...existingPhotos];
          }
        }
      }

      if (resource === "hotels") {
        payload.featured = Boolean(formState.featured);
      }
      if (resource === "users") {
        payload.isAdmin = Boolean(formState.isAdmin);
      }

      const res = await apiClient.put(`/admin/${resource}/${id}`, payload);
      setData(res.data.data);
      setNewImageFile(null);
      setFeedback({ type: "success", text: "Changes saved successfully." });
      showToast("Record updated successfully.", "success");
    } catch (err) {
      const msg = getErrorMessage(err, "Failed to update record.");
      setFeedback({ type: "error", text: msg });
      showToast(msg, "error");
    } finally {
      setSaving(false);
    }
  };

  const previewImage = newImageFile
    ? URL.createObjectURL(newImageFile)
    : resource === "users"
    ? data?.img || LOCAL_NO_AVATAR
    : resource === "hotels"
    ? pickCardImage(data, 0)
    : LOCAL_NO_IMAGE;

  return (
    <AdminLayout
      title={`Edit ${resource.slice(0, -1).toUpperCase()}`}
      subtitle={`Record ID: ${id}`}
      actions={
        <Link to={`/admin/${resource}`} className="btnSecondary">
          <FontAwesomeIcon icon={faArrowLeft} /> Back to {resource}
        </Link>
      }
    >
      {loading ? (
        <div className="adminCard">Loading record...</div>
      ) : error || !data?._id ? (
        <div className="adminCard">
          <div className="adminErrorBanner">
            {getErrorMessage(error, "Record not found.")}
          </div>
        </div>
      ) : (
        <div className="adminFormLayout">
          <div className="adminPreviewCard">
            {resource !== "rooms" && (
              <>
                <img
                  src={previewImage}
                  alt={data.username || data.name || data.title}
                  className="adminPreviewImg"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src =
                      resource === "users" ? LOCAL_NO_AVATAR : LOCAL_NO_IMAGE;
                  }}
                />
                <label htmlFor="editImageUpload" className="adminUploadLabel">
                  <FontAwesomeIcon icon={faUpload} />{" "}
                  {newImageFile
                    ? newImageFile.name
                    : resource === "users"
                    ? "Upload New Avatar"
                    : "Add Local Photo"}
                </label>
                <input
                  id="editImageUpload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={(e) => setNewImageFile(e.target.files?.[0] || null)}
                  style={{ display: "none" }}
                />
              </>
            )}

            <div className="adminDetailsMeta">
              <div className="adminDetailsMetaRow">
                <span>Record</span>
                <strong>{data.username || data.name || data.title}</strong>
              </div>
              {resource === "users" && (
                <div className="adminDetailsMetaRow">
                  <span>Role</span>
                  <strong>{data.isAdmin ? "System Admin" : "Guest"}</strong>
                </div>
              )}
              {resource === "hotels" && (
                <div className="adminDetailsMetaRow">
                  <span>Featured</span>
                  <strong>{data.featured ? "Yes" : "No"}</strong>
                </div>
              )}
              {resource === "rooms" && (
                <div className="adminDetailsMetaRow">
                  <span>Room Numbers</span>
                  <strong>
                    {data.roomNumbers?.map((rn) => `#${rn.number}`).join(", ") ||
                      "—"}
                  </strong>
                </div>
              )}
            </div>
          </div>

          <form className="adminCard" onSubmit={handleSave}>
            <div className="adminFormGrid">
              {fields.map((f) => (
                <div className="adminField" key={f.id}>
                  <label htmlFor={f.id}>{f.label}</label>
                  <input
                    id={f.id}
                    type={f.type}
                    step={f.id === "rating" ? "0.1" : undefined}
                    value={formState[f.id] ?? ""}
                    onChange={handleChange}
                    placeholder={
                      f.id === "password" ? "Leave blank to keep current" : ""
                    }
                  />
                </div>
              ))}

              {resource === "hotels" && (
                <div className="adminField full">
                  <label className="adminCheckboxRow">
                    <input
                      id="featured"
                      type="checkbox"
                      checked={Boolean(formState.featured)}
                      onChange={handleChange}
                    />
                    <span>Featured Property on Home Page</span>
                  </label>
                </div>
              )}

              {resource === "users" && (
                <div className="adminField full">
                  <label className="adminCheckboxRow">
                    <input
                      id="isAdmin"
                      type="checkbox"
                      disabled={isEditingSelf}
                      checked={Boolean(formState.isAdmin)}
                      onChange={handleChange}
                    />
                    <span>
                      System Administrator Access
                      {isEditingSelf ? " (active session protected)" : ""}
                    </span>
                  </label>
                </div>
              )}
            </div>

            {feedback.text && (
              <div
                className={
                  feedback.type === "error"
                    ? "adminErrorBanner"
                    : "adminSuccessBanner"
                }
                style={{ marginTop: 16 }}
              >
                {feedback.text}
              </div>
            )}

            <div className="adminFormSubmitRow">
              <Link to={`/admin/${resource}`} className="btnSecondary">
                Cancel
              </Link>
              <button type="submit" disabled={saving} className="btnPrimary">
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminEditRecord;
