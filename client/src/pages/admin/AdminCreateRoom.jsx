import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import AdminLayout from "../../components/admin/AdminLayout";
import useFetch from "../../hooks/useFetch";
import apiClient, { getErrorMessage } from "../../api/client";
import { useToast } from "../../context/ToastContext";

const AdminCreateRoom = () => {
  const [form, setForm] = useState({
    title: "",
    desc: "",
    price: "",
    maxPeople: "2",
  });
  const [hotelId, setHotelId] = useState("");
  const [roomNumbersText, setRoomNumbersText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const { data: hotels, loading } = useFetch("/admin/hotels");
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!hotelId && Array.isArray(hotels) && hotels.length > 0) {
      setHotelId(hotels[0]._id);
    }
  }, [hotels, hotelId]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!hotelId) {
      setErrorMsg("Please select a hotel first.");
      return;
    }
    if (!form.title.trim() || !form.price || !form.maxPeople) {
      setErrorMsg("Title, price, and max people are required.");
      return;
    }

    const roomNumbers = roomNumbersText
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item !== "" && !Number.isNaN(Number(item)))
      .map((item) => ({ number: Number(item) }));

    if (roomNumbers.length === 0) {
      setErrorMsg(
        "Please provide at least one comma-separated room number (e.g. 101, 102)."
      );
      return;
    }

    setSubmitting(true);
    try {
      await apiClient.post(`/admin/rooms/${hotelId}`, {
        ...form,
        price: Number(form.price),
        maxPeople: Number(form.maxPeople),
        roomNumbers,
      });
      showToast(`Room category "${form.title}" created.`, "success");
      navigate("/admin/rooms");
    } catch (err) {
      setErrorMsg(getErrorMessage(err, "Failed to create room."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout
      title="Add New Room Category"
      subtitle="Attach new room numbers and ETB nightly rates to a property."
      actions={
        <Link to="/admin/rooms" className="btnSecondary">
          <FontAwesomeIcon icon={faArrowLeft} /> Back to Rooms
        </Link>
      }
    >
      <form className="adminCard" onSubmit={handleSubmit} style={{ maxWidth: 820 }}>
        <div className="adminFormGrid">
          <div className="adminField full">
            <label htmlFor="hotelId">Target Property *</label>
            <select
              id="hotelId"
              value={hotelId}
              onChange={(e) => setHotelId(e.target.value)}
            >
              {loading ? (
                <option value="">Loading properties...</option>
              ) : (
                Array.isArray(hotels) &&
                hotels.map((hotel) => (
                  <option key={hotel._id} value={hotel._id}>
                    {hotel.name} ({hotel.city})
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="adminField">
            <label htmlFor="title">Room Title *</label>
            <input
              id="title"
              type="text"
              placeholder="Deluxe King Room"
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="adminField">
            <label htmlFor="price">Price per Night (ETB) *</label>
            <input
              id="price"
              type="number"
              min="0"
              placeholder="5500"
              value={form.price}
              onChange={handleChange}
              required
            />
          </div>

          <div className="adminField">
            <label htmlFor="maxPeople">Max Guests *</label>
            <input
              id="maxPeople"
              type="number"
              min="1"
              placeholder="2"
              value={form.maxPeople}
              onChange={handleChange}
              required
            />
          </div>

          <div className="adminField">
            <label htmlFor="desc">Description</label>
            <input
              id="desc"
              type="text"
              placeholder="King bed, rain shower, Ethiopian coffee tray"
              value={form.desc}
              onChange={handleChange}
            />
          </div>

          <div className="adminField full">
            <label htmlFor="roomNumbersText">
              Room Numbers (comma-separated) *
            </label>
            <textarea
              id="roomNumbersText"
              placeholder="101, 102, 103"
              value={roomNumbersText}
              onChange={(e) => setRoomNumbersText(e.target.value)}
              required
            />
          </div>
        </div>

        {errorMsg && (
          <div className="adminErrorBanner" style={{ marginTop: 16 }}>
            {errorMsg}
          </div>
        )}

        <div className="adminFormSubmitRow">
          <Link to="/admin/rooms" className="btnSecondary">
            Cancel
          </Link>
          <button type="submit" disabled={submitting} className="btnPrimary">
            {submitting ? "Creating..." : "Create Room"}
          </button>
        </div>
      </form>
    </AdminLayout>
  );
};

export default AdminCreateRoom;
