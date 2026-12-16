import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faUpload } from "@fortawesome/free-solid-svg-icons";
import AdminLayout from "../../components/admin/AdminLayout";
import apiClient, { getErrorMessage } from "../../api/client";
import { useToast } from "../../context/ToastContext";
import { LOCAL_NO_IMAGE, uploadLocalImages } from "../../utils/formatters";

const AdminCreateHotel = () => {
  const [files, setFiles] = useState([]);
  const [form, setForm] = useState({
    name: "",
    type: "hotel",
    city: "Addis Ababa",
    address: "",
    distance: "",
    title: "",
    description: "",
    cheapestPrice: "",
    rating: "4.8",
    featured: false,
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

    if (
      !form.name.trim() ||
      !form.type.trim() ||
      !form.city.trim() ||
      !form.address.trim() ||
      !form.title.trim()
    ) {
      setErrorMsg(
        "Please fill in name, type, city, address, and title."
      );
      return;
    }

    setSubmitting(true);
    try {
      const photos =
        files && files.length > 0 ? await uploadLocalImages(files) : [];

      await apiClient.post("/admin/hotels", {
        ...form,
        description: [form.title.trim(), form.description.trim()].filter(Boolean).join(" — "),
        cheapestPrice: form.cheapestPrice ? Number(form.cheapestPrice) : 0,
        rating: form.rating !== "" ? Number(form.rating) : undefined,
        photos,
      });

      showToast(`Property "${form.name}" created.`, "success");
      navigate("/admin/hotels");
    } catch (err) {
      setErrorMsg(getErrorMessage(err, "Failed to create hotel."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout
      title="Add New Property"
      subtitle="Publish a new hotel, apartment, resort, villa, or eco-lodge on Sefar."
      actions={
        <Link to="/admin/hotels" className="btnSecondary">
          <FontAwesomeIcon icon={faArrowLeft} /> Back to Hotels
        </Link>
      }
    >
      <div className="adminFormLayout">
        <div className="adminPreviewCard">
          <img
            src={files[0] ? URL.createObjectURL(files[0]) : LOCAL_NO_IMAGE}
            alt="Property preview"
            className="adminPreviewImg"
          />
          <label htmlFor="hotelPhotosInput" className="adminUploadLabel">
            <FontAwesomeIcon icon={faUpload} />{" "}
            {files.length > 0
              ? `${files.length} photo(s) selected`
              : "Upload Local Photos"}
          </label>
          <input
            id="hotelPhotosInput"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            multiple
            onChange={(e) => setFiles(Array.from(e.target.files || []))}
            style={{ display: "none" }}
          />
        </div>

        <form className="adminCard" onSubmit={handleSubmit}>
          <div className="adminFormGrid">
            <div className="adminField">
              <label htmlFor="name">Property Name *</label>
              <input
                id="name"
                type="text"
                placeholder="Skylight Bole Grand Hotel"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="adminField">
              <label htmlFor="type">Property Type *</label>
              <select id="type" value={form.type} onChange={handleChange}>
                <option value="hotel">Hotel</option>
                <option value="apartment">Apartment</option>
                <option value="resort">Resort</option>
                <option value="villa">Villa</option>
                <option value="cabin">Eco-Lodge / Cabin</option>
              </select>
            </div>

            <div className="adminField">
              <label htmlFor="city">City *</label>
              <input
                id="city"
                type="text"
                placeholder="Addis Ababa"
                value={form.city}
                onChange={handleChange}
                required
              />
            </div>

            <div className="adminField">
              <label htmlFor="address">Address *</label>
              <input
                id="address"
                type="text"
                placeholder="Bole Medhanialem Road"
                value={form.address}
                onChange={handleChange}
                required
              />
            </div>

            <div className="adminField">
              <label htmlFor="cheapestPrice">Starting Price (ETB)</label>
              <input
                id="cheapestPrice"
                type="number"
                min="0"
                placeholder="5500"
                value={form.cheapestPrice}
                onChange={handleChange}
              />
            </div>

            <div className="adminField">
              <label htmlFor="title">Headline Title *</label>
              <input
                id="title"
                type="text"
                placeholder="Boutique Ethiopian Stay in Bole"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="adminField">
              <label htmlFor="rating">Rating (0 - 5)</label>
              <input
                id="rating"
                type="number"
                step="0.1"
                min="0"
                max="5"
                value={form.rating}
                onChange={handleChange}
              />
            </div>

            <div className="adminField full">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                placeholder="Modern rooms with coffee lounge, fiber Wi-Fi, and airport transfer..."
                value={form.description}
                onChange={handleChange}
              />
            </div>

            <div className="adminField full">
              <p className="adminHelpText">Create room categories after saving this property from the Rooms section.</p>
            </div>

            <div className="adminField full">
              <label className="adminCheckboxRow">
                <input
                  id="featured"
                  type="checkbox"
                  checked={form.featured}
                  onChange={handleChange}
                />
                <span>Feature this property on the home page</span>
              </label>
            </div>
          </div>

          {errorMsg && (
            <div className="adminErrorBanner" style={{ marginTop: 16 }}>
              {errorMsg}
            </div>
          )}

          <div className="adminFormSubmitRow">
            <Link to="/admin/hotels" className="btnSecondary">
              Cancel
            </Link>
            <button type="submit" disabled={submitting} className="btnPrimary">
              {submitting ? "Saving..." : "Create Hotel"}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
};

export default AdminCreateHotel;
