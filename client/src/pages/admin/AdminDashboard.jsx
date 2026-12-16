import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendarCheck,
  faCoins,
  faHotel,
  faPlus,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";
import AdminLayout from "../../components/admin/AdminLayout";
import useFetch from "../../hooks/useFetch";
import {
  formatETB,
  getUniqueLocalPhoto,
  pickCardImage,
} from "../../utils/formatters";

const DEFAULT_MONTHLY = [
  { name: "Jul", Total: 0 },
  { name: "Aug", Total: 0 },
  { name: "Sep", Total: 0 },
  { name: "Oct", Total: 0 },
  { name: "Nov", Total: 0 },
  { name: "Dec", Total: 0 },
];

const RevenueChart = ({ data }) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const series = Array.isArray(data) && data.length > 0 ? data : DEFAULT_MONTHLY;

  const { points, areaPath, linePath, yTicks } = useMemo(() => {
    const width = 620;
    const height = 220;
    const padLeft = 58;
    const padRight = 24;
    const padTop = 20;
    const padBottom = 34;
    const innerW = width - padLeft - padRight;
    const innerH = height - padTop - padBottom;
    const maxVal = Math.max(1000, ...series.map((d) => Number(d.Total || 0)));

    const coords = series.map((item, idx) => {
      const x =
        series.length === 1
          ? padLeft + innerW / 2
          : padLeft + (idx / (series.length - 1)) * innerW;
      const y = padTop + innerH - (Number(item.Total || 0) / maxVal) * innerH;
      return { ...item, x, y };
    });

    const line = coords
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(" ");
    const baseline = padTop + innerH;
    const area = coords.length
      ? `${line} L ${coords[coords.length - 1].x.toFixed(1)} ${baseline} L ${coords[0].x.toFixed(1)} ${baseline} Z`
      : "";

    const ticks = [0, 0.5, 1].map((ratio) => ({
      y: padTop + innerH * (1 - ratio),
      label: Math.round(maxVal * ratio),
    }));

    return { points: coords, areaPath: area, linePath: line, yTicks: ticks };
  }, [series]);

  return (
    <div className="adminChartSvgWrap">
      <svg viewBox="0 0 620 220" className="adminChartSvg" role="img" aria-label="Last 6 months confirmed ETB revenue">
        <defs>
          <linearGradient id="adminRevGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#157347" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#157347" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {yTicks.map((t, i) => (
          <g key={i}>
            <line
              x1="58"
              y1={t.y}
              x2="596"
              y2={t.y}
              stroke="#e6dfd3"
              strokeDasharray="4 4"
            />
            <text
              x="50"
              y={t.y + 4}
              textAnchor="end"
              fontSize="11"
              fill="#78716c"
            >
              {t.label.toLocaleString()}
            </text>
          </g>
        ))}

        {areaPath && <path d={areaPath} fill="url(#adminRevGrad)" />}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke="#0f3d2e"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {points.map((pt, idx) => (
          <g
            key={pt.name + idx}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            style={{ cursor: "pointer" }}
          >
            <circle
              cx={pt.x}
              cy={pt.y}
              r={hoveredIdx === idx ? 6 : 4}
              fill={hoveredIdx === idx ? "#b45309" : "#157347"}
              stroke="#ffffff"
              strokeWidth="2"
            />
            <text
              x={pt.x}
              y="206"
              textAnchor="middle"
              fontSize="12"
              fill="#57534e"
              fontWeight={hoveredIdx === idx ? "700" : "500"}
            >
              {pt.name}
            </text>
            {hoveredIdx === idx && (
              <g>
                <rect
                  x={Math.min(480, Math.max(58, pt.x - 56))}
                  y={Math.max(4, pt.y - 34)}
                  width="112"
                  height="24"
                  rx="6"
                  fill="#0f3d2e"
                />
                <text
                  x={Math.min(536, Math.max(114, pt.x))}
                  y={Math.max(20, pt.y - 18)}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#ffffff"
                >
                  {formatETB(pt.Total)}
                </text>
              </g>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
};

const AdminDashboard = () => {
  const { data: stats, loading: statsLoading } = useFetch("/admin/dashboard/stats");
  const { data: bookings, loading: bookingsLoading } = useFetch(
    "/admin/bookings?limit=8"
  );

  const bookingCount = stats?.bookingCount ?? 0;
  const confirmedCount = stats?.confirmedCount ?? 0;
  const confirmationRate =
    bookingCount > 0 ? Math.round((confirmedCount / bookingCount) * 100) : 100;

  const usedPhotos = new Set();

  return (
    <AdminLayout
      title="System Administration Dashboard"
      subtitle="Live metrics across Sefar users, properties, rooms, and ETB reservations."
      actions={
        <>
          <Link to="/admin/hotels/new" className="btnPrimary">
            <FontAwesomeIcon icon={faPlus} /> Add Hotel
          </Link>
          <Link to="/admin/rooms/new" className="btnSecondary">
            <FontAwesomeIcon icon={faPlus} /> Add Room
          </Link>
        </>
      }
    >
      <section className="adminKpiGrid">
        <Link to="/admin/users" className="adminKpiCard">
          <div className="adminKpiTop">
            <span className="adminKpiLabel">Users</span>
            <span
              className="adminKpiIcon"
              style={{ background: "#fdecea", color: "#c62828" }}
            >
              <FontAwesomeIcon icon={faUsers} />
            </span>
          </div>
          <div className="adminKpiValue">
            {statsLoading ? "—" : stats?.userCount ?? 0}
          </div>
          <div className="adminKpiFooter">
            <span>Manage accounts</span>
            <span className="adminKpiBadge">Accounts</span>
          </div>
        </Link>

        <Link to="/admin/hotels" className="adminKpiCard">
          <div className="adminKpiTop">
            <span className="adminKpiLabel">Hotels &amp; Stays</span>
            <span
              className="adminKpiIcon"
              style={{ background: "#fef3c7", color: "#b45309" }}
            >
              <FontAwesomeIcon icon={faHotel} />
            </span>
          </div>
          <div className="adminKpiValue">
            {statsLoading ? "—" : stats?.hotelCount ?? 0}
          </div>
          <div className="adminKpiFooter">
            <span>View properties</span>
            <span className="adminKpiBadge">Properties</span>
          </div>
        </Link>

        <Link to="/admin/bookings" className="adminKpiCard">
          <div className="adminKpiTop">
            <span className="adminKpiLabel">Bookings</span>
            <span
              className="adminKpiIcon"
              style={{ background: "#ede9fe", color: "#6d28d9" }}
            >
              <FontAwesomeIcon icon={faCalendarCheck} />
            </span>
          </div>
          <div className="adminKpiValue">
            {statsLoading ? "—" : bookingCount}
          </div>
          <div className="adminKpiFooter">
            <span>Inspect reservations</span>
            <span className="adminKpiBadge">{confirmedCount} confirmed</span>
          </div>
        </Link>

        <Link to="/admin/bookings" className="adminKpiCard">
          <div className="adminKpiTop">
            <span className="adminKpiLabel">Confirmed Revenue</span>
            <span
              className="adminKpiIcon"
              style={{ background: "#e8f5ee", color: "#157347" }}
            >
              <FontAwesomeIcon icon={faCoins} />
            </span>
          </div>
          <div className="adminKpiValue">
            {statsLoading ? "—" : formatETB(stats?.totalRevenue ?? 0)}
          </div>
          <div className="adminKpiFooter">
            <span>View booking ledger</span>
            <span className="adminKpiBadge">ETB</span>
          </div>
        </Link>
      </section>

      <section className="adminAnalyticsGrid">
        <div className="adminCard adminProgressCard">
          <div className="adminCardHeader" style={{ width: "100%" }}>
            <h2>Reservation Revenue</h2>
            <span>Live</span>
          </div>
          <div
            className="adminRingWrap"
            style={{
              background: `conic-gradient(#157347 ${confirmationRate * 3.6}deg, #e8f5ee 0deg)`,
            }}
          >
            <div className="adminRingInner">
              <strong>{confirmationRate}%</strong>
              <span>Confirmed</span>
            </div>
          </div>
          <span className="adminTodayLabel">Confirmed sales made today</span>
          <strong className="adminTodayAmount">
            {formatETB(stats?.todayRevenue ?? 0)}
          </strong>
          <p className="adminTodayDesc">
            Calculated from confirmed reservations across all Ethiopian properties.
          </p>
          <div className="adminSummaryRow">
            <div className="adminSummaryItem">
              <span>Total</span>
              <strong>{formatETB(stats?.totalRevenue ?? 0)}</strong>
            </div>
            <div className="adminSummaryItem">
              <span>Confirmed</span>
              <strong>{confirmedCount}</strong>
            </div>
            <div className="adminSummaryItem">
              <span>Room Types</span>
              <strong>{stats?.roomCount ?? 0}</strong>
            </div>
          </div>
        </div>

        <div className="adminCard">
          <div className="adminCardHeader">
            <h2>Last 6 Months Confirmed Revenue (ETB)</h2>
            <span>Hover points for totals</span>
          </div>
          <RevenueChart data={stats?.monthlyRevenue} />
        </div>
      </section>

      <section className="adminCard">
        <div className="adminCardHeader">
          <h2>Latest Bookings</h2>
          <Link to="/admin/bookings" className="sectionActionLink">
            View all bookings →
          </Link>
        </div>

        {bookingsLoading ? (
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
            Loading recent bookings...
          </p>
        ) : !Array.isArray(bookings) || bookings.length === 0 ? (
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
            No reservations recorded yet. Bookings made on the storefront will
            appear here automatically.
          </p>
        ) : (
          <div className="adminTableScroll">
            <table className="adminTable">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Property</th>
                  <th>Guest</th>
                  <th>Check-in</th>
                  <th>Rooms</th>
                  <th>Total (ETB)</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((row, idx) => {
                  const imgSrc = pickCardImage(
                    { _id: row.hotelId, photos: [row.hotelPhoto] },
                    idx,
                    usedPhotos
                  );
                  const fallbackSrc = getUniqueLocalPhoto(row.hotelId, idx + 3);
                  return (
                    <tr key={row._id}>
                      <td>{String(row._id).slice(-8)}</td>
                      <td>
                        <div className="adminCellEntity">
                          <img
                            src={imgSrc}
                            alt={row.hotelName}
                            className="adminCellImg"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = fallbackSrc;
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
                        {new Date(row.checkIn).toLocaleDateString()} ({row.nights}n)
                      </td>
                      <td>
                        {row.rooms?.map((r) => `#${r.roomNumber}`).join(", ") ||
                          "—"}
                      </td>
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

export default AdminDashboard;
