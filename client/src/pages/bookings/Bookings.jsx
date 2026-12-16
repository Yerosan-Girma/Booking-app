import { useContext, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { format } from "date-fns";
import Navbar from "../../components/navbar/Navbar";
import Footer from "../../components/footer/Footer";
import { AuthContext } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import useFetch from "../../hooks/useFetch";
import apiClient, { getErrorMessage } from "../../api/client";
import {
  formatETB,
  getUniqueLocalPhoto,
  pickCardImage,
} from "../../utils/formatters";
import "./bookings.css";

const Bookings = () => {
  const { user } = useContext(AuthContext);
  const { showToast } = useToast();
  const [cancellingId, setCancellingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");

  const { data, loading, setData } = useFetch(
    user ? `/bookings/user/${user._id}` : null
  );

  const stats = useMemo(() => {
    const list = Array.isArray(data) ? data : [];
    const confirmed = list.filter((b) => b.status === "confirmed");
    const totalSpent = confirmed.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
    return {
      total: list.length,
      confirmed: confirmed.length,
      cancelled: list.length - confirmed.length,
      totalSpent,
    };
  }, [data]);

  const filteredBookings = useMemo(() => {
    const list = Array.isArray(data) ? data : [];
    if (statusFilter === "all") return list;
    return list.filter((b) => b.status === statusFilter);
  }, [data, statusFilter]);

  if (!user) {
    return <Navigate to="/login" state={{ from: "/bookings" }} replace />;
  }

  const handleCancel = async (bookingId) => {
    setCancellingId(bookingId);
    try {
      const res = await apiClient.put(`/bookings/${bookingId}/cancel`);
      setData((prev) =>
        prev.map((item) => (item._id === bookingId ? res.data : item))
      );
      showToast(
        "Booking cancelled and room dates released back to availability.",
        "success"
      );
    } catch (err) {
      showToast(getErrorMessage(err, "Could not cancel booking."), "error");
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="bookingsPage">
      <Navbar />
      <main className="bookingsContainer">
        <div className="bookingsInner">
          <div className="bookingsHeader">
            <div>
              <h1>My Ethiopian Trips &amp; Bookings</h1>
              <p>
                Track your reservations, room numbers, and cancellation status
              </p>
            </div>
            <Link to="/hotels" className="btnPrimary">
              Book Another Stay
            </Link>
          </div>

          <div className="bookingsStatsGrid">
            <div className="bookingStatCard">
              <span>Total Reservations</span>
              <strong>{stats.total}</strong>
            </div>
            <div className="bookingStatCard">
              <span>Confirmed Stays</span>
              <strong>{stats.confirmed}</strong>
            </div>
            <div className="bookingStatCard">
              <span>Confirmed Spend</span>
              <strong>{formatETB(stats.totalSpent)}</strong>
            </div>
          </div>

          <div className="bookingsTabs">
            {[
              { key: "all", label: `All (${stats.total})` },
              { key: "confirmed", label: `Confirmed (${stats.confirmed})` },
              { key: "cancelled", label: `Cancelled (${stats.cancelled})` },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={`bookingTab ${
                  statusFilter === tab.key ? "active" : ""
                }`}
                onClick={() => setStatusFilter(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="bookingsList">
              {[1, 2].map((n) => (
                <div className="bookingSkeleton skeleton" key={n} />
              ))}
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="emptyState">
              <h3>No {statusFilter === "all" ? "" : statusFilter} reservations yet</h3>
              <p>
                When you reserve rooms on Sefar, your trips and room
                numbers will appear here.
              </p>
              <Link to="/hotels" className="btnPrimary">
                Explore Properties
              </Link>
            </div>
          ) : (
            <div className="bookingsList">
              {(() => {
                const usedSet = new Set();
                return filteredBookings.map((booking, idx) => {
                  const imgSrc = pickCardImage(
                    { _id: booking.hotelId, photos: [booking.hotelPhoto] },
                    idx,
                    usedSet
                  );
                  const fallbackSrc = getUniqueLocalPhoto(booking.hotelId, idx + 4);
                  return (
                    <article className="bookingCard" key={booking._id}>
                      <img
                        src={imgSrc}
                        alt={booking.hotelName}
                        className="bookingImg"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = fallbackSrc;
                        }}
                      />
                  <div className="bookingInfo">
                    <div className="bookingTopRow">
                      <div>
                        <span className="bookingCity">{booking.hotelCity}</span>
                        <h2>
                          <Link to={`/hotels/${booking.hotelId}`}>
                            {booking.hotelName}
                          </Link>
                        </h2>
                      </div>
                      <span className={`bookingStatus ${booking.status}`}>
                        {booking.status}
                      </span>
                    </div>

                    <div className="bookingDates">
                      <span>
                        Check-in:{" "}
                        <strong>
                          {format(new Date(booking.checkIn), "MMM dd, yyyy")}
                        </strong>
                      </span>
                      <span>
                        Check-out:{" "}
                        <strong>
                          {format(new Date(booking.checkOut), "MMM dd, yyyy")}
                        </strong>
                      </span>
                      <span>
                        Duration:{" "}
                        <strong>
                          {booking.nights}{" "}
                          {booking.nights === 1 ? "night" : "nights"}
                        </strong>
                      </span>
                    </div>

                    <div className="bookingRooms">
                      {booking.rooms?.map((r, idx) => (
                        <span className="bookingRoomChip" key={idx}>
                          {r.roomTitle} · Room #{r.roomNumber} (
                          {formatETB(r.price)}/nt)
                        </span>
                      ))}
                    </div>

                    <div className="bookingBottomRow">
                      <div className="bookingPrice">
                        <span>Total Amount</span>
                        <strong>{formatETB(booking.totalPrice)}</strong>
                      </div>
                      {booking.status === "confirmed" && (
                        <button
                          type="button"
                          className="bookingCancelBtn"
                          disabled={cancellingId === booking._id}
                          onClick={() => handleCancel(booking._id)}
                        >
                          {cancellingId === booking._id
                            ? "Cancelling..."
                            : "Cancel Booking"}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
                  );
                });
              })()}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Bookings;
