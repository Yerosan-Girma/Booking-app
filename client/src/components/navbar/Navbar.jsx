import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars, faXmark } from "@fortawesome/free-solid-svg-icons";
import { AuthContext } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import "./navbar.css";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    showToast("You have been signed out.", "info");
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="navContainer">
        <div className="navLeft">
          <Link to="/" className="logo" onClick={() => setMobileOpen(false)}>
            <img className="logoMark" src="/sefar-mark.svg" alt="" />
            <span className="logoText">
              Sefar
            </span>
          </Link>
          <nav className="navLinks" aria-label="Primary">
            <Link to="/hotels" className="navLink">
              Explore Stays
            </Link>
            {user && (
              <>
                <Link to="/bookings" className="navLink">
                  My Bookings
                </Link>
                <Link to="/profile" className="navLink">
                  Profile
                </Link>
                {user.isAdmin && (
                  <Link to="/admin" className="navLink navAdminLink">
                    Admin Console
                  </Link>
                )}
              </>
            )}
          </nav>
        </div>

        <div className="navRight">
          {user ? (
            <div className="navItems">
              <Link to="/profile" className="navUserPill" title="Account profile">
                <span className="navAvatar">
                  {user.username?.charAt(0).toUpperCase()}
                </span>
                <span className="navUsername">{user.username}</span>
              </Link>
              <button
                type="button"
                className="navButton ghost"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="navItems">
              <Link to="/register">
                <button type="button" className="navButton ghost">
                  Register
                </button>
              </Link>
              <Link to="/login">
                <button type="button" className="navButton">
                  Sign in
                </button>
              </Link>
            </div>
          )}

          <button
            type="button"
            className="navMenuToggle"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            <FontAwesomeIcon icon={mobileOpen ? faXmark : faBars} />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobileMenu">
          <Link
            to="/hotels"
            className="mobileMenuLink"
            onClick={() => setMobileOpen(false)}
          >
            Explore Ethiopian Stays
          </Link>
          {user ? (
            <>
              <Link
                to="/bookings"
                className="mobileMenuLink"
                onClick={() => setMobileOpen(false)}
              >
                My Bookings
              </Link>
              <Link
                to="/profile"
                className="mobileMenuLink"
                onClick={() => setMobileOpen(false)}
              >
                Profile ({user.username})
              </Link>
              {user.isAdmin && (
                <Link
                  to="/admin"
                  className="mobileMenuLink mobileAdminLink"
                  onClick={() => setMobileOpen(false)}
                >
                  Admin Console
                </Link>
              )}
              <button
                type="button"
                className="mobileMenuBtn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <div className="mobileAuthActions">
              <Link to="/login" onClick={() => setMobileOpen(false)}>
                <button type="button" className="navButton" style={{ width: "100%" }}>
                  Sign in
                </button>
              </Link>
              <Link to="/register" onClick={() => setMobileOpen(false)}>
                <button
                  type="button"
                  className="navButton ghost"
                  style={{ width: "100%" }}
                >
                  Create Account
                </button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
