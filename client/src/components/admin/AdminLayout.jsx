import { useContext, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBars,
  faCalendarCheck,
  faChartLine,
  faDoorOpen,
  faGlobe,
  faHotel,
  faMagnifyingGlass,
  faPlus,
  faRightFromBracket,
  faShieldHalved,
  faUsers,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { AuthContext } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import "../../pages/admin/admin.css";

const AdminLayout = ({ title, subtitle, actions, children }) => {
  const { user, logout } = useContext(AuthContext);
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState("");

  const handleLogout = async () => {
    await logout();
    showToast("Signed out of Sefar Admin Console.", "info");
    navigate("/login");
  };

  const handleQuickJump = (e) => {
    e.preventDefault();
    const q = quickQuery.trim().toLowerCase();
    if (!q) return;
    if (q.includes("user")) navigate("/admin/users");
    else if (q.includes("room")) navigate("/admin/rooms");
    else if (q.includes("book")) navigate("/admin/bookings");
    else navigate("/admin/hotels");
    setQuickQuery("");
  };

  const closeMobile = () => setSidebarOpen(false);

  return (
    <div className="adminShell">
      <aside className={`adminSidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="adminSidebarBrand">
          <Link to="/admin" className="adminLogo" onClick={closeMobile}>
            <img className="adminLogoMark" src="/sefar-mark.svg" alt="" />
            <div>
              <strong>Sefar</strong>
              <span>Admin Console</span>
            </div>
          </Link>
          <button
            type="button"
            className="adminSidebarClose"
            onClick={closeMobile}
            aria-label="Close admin menu"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        <nav className="adminNav" aria-label="Admin navigation">
          <div className="adminNavSection">
            <span className="adminNavLabel">Overview</span>
            <NavLink
              to="/admin"
              end
              className={({ isActive }) =>
                `adminNavLink ${isActive ? "active" : ""}`
              }
              onClick={closeMobile}
            >
              <FontAwesomeIcon icon={faChartLine} />
              <span>Dashboard</span>
            </NavLink>
          </div>

          <div className="adminNavSection">
            <span className="adminNavLabel">Management</span>
            <NavLink
              to="/admin/users"
              className={({ isActive }) =>
                `adminNavLink ${isActive ? "active" : ""}`
              }
              onClick={closeMobile}
            >
              <FontAwesomeIcon icon={faUsers} />
              <span>Users</span>
            </NavLink>
            <NavLink
              to="/admin/hotels"
              className={({ isActive }) =>
                `adminNavLink ${isActive ? "active" : ""}`
              }
              onClick={closeMobile}
            >
              <FontAwesomeIcon icon={faHotel} />
              <span>Hotels &amp; Stays</span>
            </NavLink>
            <NavLink
              to="/admin/rooms"
              className={({ isActive }) =>
                `adminNavLink ${isActive ? "active" : ""}`
              }
              onClick={closeMobile}
            >
              <FontAwesomeIcon icon={faDoorOpen} />
              <span>Rooms</span>
            </NavLink>
            <NavLink
              to="/admin/bookings"
              className={({ isActive }) =>
                `adminNavLink ${isActive ? "active" : ""}`
              }
              onClick={closeMobile}
            >
              <FontAwesomeIcon icon={faCalendarCheck} />
              <span>Bookings</span>
            </NavLink>
          </div>

          <div className="adminNavSection">
            <span className="adminNavLabel">Quick Create</span>
            <NavLink
              to="/admin/hotels/new"
              className={({ isActive }) =>
                `adminNavLink ${isActive ? "active" : ""}`
              }
              onClick={closeMobile}
            >
              <FontAwesomeIcon icon={faPlus} />
              <span>New Hotel</span>
            </NavLink>
            <NavLink
              to="/admin/rooms/new"
              className={({ isActive }) =>
                `adminNavLink ${isActive ? "active" : ""}`
              }
              onClick={closeMobile}
            >
              <FontAwesomeIcon icon={faPlus} />
              <span>New Room</span>
            </NavLink>
            <NavLink
              to="/admin/users/new"
              className={({ isActive }) =>
                `adminNavLink ${isActive ? "active" : ""}`
              }
              onClick={closeMobile}
            >
              <FontAwesomeIcon icon={faPlus} />
              <span>New User</span>
            </NavLink>
          </div>
        </nav>

        <div className="adminSidebarFooter">
          <Link to="/" className="adminNavLink" onClick={closeMobile}>
            <FontAwesomeIcon icon={faGlobe} />
            <span>Back to Storefront</span>
          </Link>
          <button
            type="button"
            className="adminNavLink adminLogoutBtn"
            onClick={handleLogout}
          >
            <FontAwesomeIcon icon={faRightFromBracket} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="adminBackdrop"
          onClick={closeMobile}
          aria-hidden="true"
        />
      )}

      <div className="adminContentWrap">
        <header className="adminTopbar">
          <div className="adminTopbarLeft">
            <button
              type="button"
              className="adminMenuBtn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
            >
              <FontAwesomeIcon icon={faBars} />
            </button>
            <form className="adminQuickSearch" onSubmit={handleQuickJump}>
              <FontAwesomeIcon icon={faMagnifyingGlass} />
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Jump to users, hotels, rooms, bookings..."
              />
            </form>
          </div>

          <div className="adminTopbarRight">
            <Link to="/" className="btnSecondary adminStoreLink">
              View Storefront
            </Link>
            <div className="adminIdentityPill">
              <span className="adminAvatarCircle">
                {(user?.username || user?.email || "A").charAt(0).toUpperCase()}
              </span>
              <div className="adminIdentityText">
                <strong>{user?.username || "System Admin"}</strong>
                <span>
                  <FontAwesomeIcon icon={faShieldHalved} />{" "}
                  {user?.email || "Admin"}
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="adminMain">
          {(title || actions) && (
            <div className="adminPageHeader">
              <div>
                {title && <h1>{title}</h1>}
                {subtitle && <p>{subtitle}</p>}
              </div>
              {actions && <div className="adminPageActions">{actions}</div>}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
