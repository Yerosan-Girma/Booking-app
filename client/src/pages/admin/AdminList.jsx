import { useContext, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBan,
  faMagnifyingGlass,
  faPenToSquare,
  faPlus,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import AdminLayout from "../../components/admin/AdminLayout";
import useFetch from "../../hooks/useFetch";
import apiClient, { getErrorMessage } from "../../api/client";
import { AuthContext } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import {
  formatETB,
  getUniqueLocalPhoto,
  LOCAL_NO_AVATAR,
  pickCardImage,
} from "../../utils/formatters";

const RESOURCE_META = {
  users: {
    title: "Users & Administrators",
    subtitle: "Manage traveler accounts and system administrator roles.",
    newPath: "/admin/users/new",
    newLabel: "Add New User",
  },
  hotels: {
    title: "Hotels & Curated Stays",
    subtitle: "Manage Ethiopian properties, pricing, featured status, and rooms.",
    newPath: "/admin/hotels/new",
    newLabel: "Add New Hotel",
  },
  rooms: {
    title: "Room Categories",
    subtitle: "Manage room inventory, nightly ETB pricing, and capacity.",
    newPath: "/admin/rooms/new",
    newLabel: "Add New Room",
  },
  bookings: {
    title: "Reservations & Bookings",
    subtitle: "Monitor confirmed reservations, release room dates, or remove entries.",
    newPath: null,
    newLabel: null,
  },
};

const AdminList = ({ resource }) => {
  const { user: currentUser } = useContext(AuthContext);
  const { showToast } = useToast();
  const { data, loading, error, setData } = useFetch(`/admin/${resource}`);
  const [search, setSearch] = useState("");
  const [bookingStatus, setBookingStatus] = useState("all");
  const [busyId, setBusyId] = useState(null);

  const meta = RESOURCE_META[resource] || RESOURCE_META.hotels;

  const filteredRows = useMemo(() => {
    const rows = Array.isArray(data) ? data : [];
    const q = search.trim().toLowerCase();

    return rows.filter((row) => {
      if (resource === "bookings" && bookingStatus !== "all" && row.status !== bookingStatus) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        row._id,
        row.username,
        row.email,
        row.name,
        row.title,
        row.city,
        row.country,
        row.type,
        row.hotelName,
        row.hotelCity,
        row.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [data, search, resource, bookingStatus]);

  const handleDelete = async (id, label) => {
    if (!window.confirm(`Delete ${label || "this record"}? This action cannot be undone.`)) {
      return;
    }
    setBusyId(id);
    try {
      await apiClient.delete(`/admin/${resource}/${id}`);
      setData((prev) => (Array.isArray(prev) ? prev.filter((item) => item._id !== id) : []));
      showToast(`${label || "Record"} deleted.`, "success");
    } catch (err) {
      showToast(getErrorMessage(err, `Failed to delete from ${resource}.`), "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleCancelBooking = async (id) => {
    setBusyId(id);
    try {
      const res = await apiClient.put(`/admin/bookings/${id}/cancel`);
      setData((prev) =>
        Array.isArray(prev)
          ? prev.map((item) => (item._id === id ? { ...item, ...res.data.data } : item))
          : []
      );
      showToast("Booking cancelled and room dates released.", "success");
    } catch (err) {
      showToast(getErrorMessage(err, "Failed to cancel booking."), "error");
    } finally {
      setBusyId(null);
    }
  };

  const usedImages = new Set();

  return (
    <AdminLayout
      title={meta.title}
      subtitle={meta.subtitle}
      actions={
        meta.newPath && (
          <Link to={meta.newPath} className="btnPrimary">
            <FontAwesomeIcon icon={faPlus} /> {meta.newLabel}
          </Link>
        )
      }
    >
      <section className="adminCard">
        <div className="adminToolbar">
          <div className="adminSearchBox">
            <FontAwesomeIcon icon={faMagnifyingGlass} style={{ color: "var(--text-muted)" }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${resource}...`}
            />
          </div>

          {resource === "bookings" && (
            <div className="adminFilterTabs">
              {["all", "confirmed", "cancelled"].map((statusKey) => (
                <button
                  key={statusKey}
                  type="button"
                  className={`bookingTab ${bookingStatus === statusKey ? "active" : ""}`}
                  onClick={() => setBookingStatus(statusKey)}
                >
                  {statusKey.charAt(0).toUpperCase() + statusKey.slice(1)}
                </button>
              ))}
            </div>
          )}
        </div>

        {error && (
          <div className="adminErrorBanner" style={{ marginBottom: 14 }}>
            {getErrorMessage(error, `Could not load ${resource}.`)}
          </div>
        )}

        {loading ? (
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
            Loading {resource}...
          </p>
        ) : filteredRows.length === 0 ? (
          <div className="emptyState">
            <h3>No {resource} found</h3>
            <p>
              {search
                ? "Try clearing your search filter."
                : `No records exist in ${resource} yet.`}
            </p>
          </div>
        ) : (
          <div className="adminTableScroll">
            <table className="adminTable">
              <thead>
                {resource === "users" && (
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Location</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Actions</th>
                  </tr>
                )}
                {resource === "hotels" && (
                  <tr>
                    <th>Property</th>
                    <th>Type</th>
                    <th>City</th>
                    <th>Starting Price</th>
                    <th>Featured</th>
                    <th>Actions</th>
                  </tr>
                )}
                {resource === "rooms" && (
                  <tr>
                    <th>Room Category</th>
                    <th>Price / Night</th>
                    <th>Max People</th>
                    <th>Room Numbers</th>
                    <th>Actions</th>
                  </tr>
                )}
                {resource === "bookings" && (
                  <tr>
                    <th>Property</th>
                    <th>Guest</th>
                    <th>Check-in</th>
                    <th>Nights</th>
                    <th>Total (ETB)</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                )}
              </thead>
              <tbody>
                {filteredRows.map((row, idx) => {
                  if (resource === "users") {
                    const avatarSrc =
                      row.img && !row.img.includes("i.ibb.co")
                        ? row.img
                        : LOCAL_NO_AVATAR;
                    const isSelf = String(row._id) === String(currentUser?._id);
                    return (
                      <tr key={row._id}>
                        <td>
                          <div className="adminCellEntity">
                            <img
                              src={avatarSrc}
                              alt={row.username}
                              className="adminCellImg round"
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = LOCAL_NO_AVATAR;
                              }}
                            />
                            <div>
                              <span className="adminCellTitle">{row.username}</span>
                              <span className="adminCellSub">
                                #{String(row._id).slice(-6)}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td>{row.email}</td>
                        <td>
                          {[row.city, row.country].filter(Boolean).join(", ") || "—"}
                        </td>
                        <td>{row.phone || "—"}</td>
                        <td>
                          <span
                            className={`adminStatusPill ${
                              row.isAdmin ? "gold" : "muted"
                            }`}
                          >
                            {row.isAdmin ? "System Admin" : "Guest"}
                          </span>
                        </td>
                        <td>
                          <div className="adminRowActions">
                            <Link
                              to={`/admin/users/${row._id}`}
                              className="adminActionBtn"
                            >
                              <FontAwesomeIcon icon={faPenToSquare} /> Edit
                            </Link>
                            <button
                              type="button"
                              className="adminActionBtn danger"
                              disabled={busyId === row._id || isSelf}
                              title={
                                isSelf
                                  ? "Cannot delete your active admin session account"
                                  : "Delete user"
                              }
                              onClick={() => handleDelete(row._id, row.username)}
                            >
                              <FontAwesomeIcon icon={faTrash} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  if (resource === "hotels") {
                    const hotelImg = pickCardImage(row, idx, usedImages);
                    const fallbackImg = getUniqueLocalPhoto(row._id, idx + 2);
                    return (
                      <tr key={row._id}>
                        <td>
                          <div className="adminCellEntity">
                            <img
                              src={hotelImg}
                              alt={row.name}
                              className="adminCellImg"
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = fallbackImg;
                              }}
                            />
                            <div>
                              <span className="adminCellTitle">{row.name}</span>
                              <span className="adminCellSub">{row.address}</span>
                            </div>
                          </div>
                        </td>
                        <td style={{ textTransform: "capitalize" }}>{row.type}</td>
                        <td>{row.city}</td>
                        <td>
                          <strong>{formatETB(row.cheapestPrice)}</strong>
                        </td>
                        <td>
                          <span
                            className={`adminStatusPill ${
                              row.featured ? "success" : "muted"
                            }`}
                          >
                            {row.featured ? "Featured" : "Standard"}
                          </span>
                        </td>
                        <td>
                          <div className="adminRowActions">
                            <Link
                              to={`/admin/hotels/${row._id}`}
                              className="adminActionBtn"
                            >
                              <FontAwesomeIcon icon={faPenToSquare} /> Edit
                            </Link>
                            <button
                              type="button"
                              className="adminActionBtn danger"
                              disabled={busyId === row._id}
                              onClick={() => handleDelete(row._id, row.name)}
                            >
                              <FontAwesomeIcon icon={faTrash} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  if (resource === "rooms") {
                    return (
                      <tr key={row._id}>
                        <td>
                          <div>
                            <span className="adminCellTitle">{row.title}</span>
                            <span className="adminCellSub">{row.desc || "—"}</span>
                          </div>
                        </td>
                        <td>
                          <strong>{formatETB(row.price)}</strong>
                        </td>
                        <td>{row.maxPeople} guests</td>
                        <td>
                          {row.roomNumbers?.length
                            ? row.roomNumbers.map((rn) => `#${rn.number}`).join(", ")
                            : "—"}
                        </td>
                        <td>
                          <div className="adminRowActions">
                            <Link
                              to={`/admin/rooms/${row._id}`}
                              className="adminActionBtn"
                            >
                              <FontAwesomeIcon icon={faPenToSquare} /> Edit
                            </Link>
                            <button
                              type="button"
                              className="adminActionBtn danger"
                              disabled={busyId === row._id}
                              onClick={() => handleDelete(row._id, row.title)}
                            >
                              <FontAwesomeIcon icon={faTrash} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  const bookingImg = pickCardImage(
                    { _id: row.hotelId, photos: [row.hotelPhoto] },
                    idx,
                    usedImages
                  );
                  const bookingFallback = getUniqueLocalPhoto(row.hotelId, idx + 4);
                  return (
                    <tr key={row._id}>
                      <td>
                        <div className="adminCellEntity">
                          <img
                            src={bookingImg}
                            alt={row.hotelName}
                            className="adminCellImg"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = bookingFallback;
                            }}
                          />
                          <div>
                            <span className="adminCellTitle">{row.hotelName}</span>
                            <span className="adminCellSub">{row.hotelCity}</span>
                          </div>
                        </div>
                      </td>
                      <td>{row.username}</td>
                      <td>
                        {row.checkIn
                          ? new Date(row.checkIn).toLocaleDateString()
                          : "—"}
                      </td>
                      <td>{row.nights}</td>
                      <td>
                        <strong>{formatETB(row.totalPrice)}</strong>
                      </td>
                      <td>
                        <span
                          className={`adminStatusPill ${
                            row.status === "confirmed" ? "success" : "danger"
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td>
                        <div className="adminRowActions">
                          {row.status === "confirmed" && (
                            <button
                              type="button"
                              className="adminActionBtn warn"
                              disabled={busyId === row._id}
                              onClick={() => handleCancelBooking(row._id)}
                            >
                              <FontAwesomeIcon icon={faBan} /> Cancel
                            </button>
                          )}
                          <button
                            type="button"
                            className="adminActionBtn danger"
                            disabled={busyId === row._id}
                            onClick={() =>
                              handleDelete(row._id, `booking ${row.hotelName}`)
                            }
                          >
                            <FontAwesomeIcon icon={faTrash} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AdminLayout>
  );
};

export default AdminList;
