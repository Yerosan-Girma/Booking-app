import { useContext } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import Navbar from "../navbar/Navbar";
import Footer from "../footer/Footer";

const AdminRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();

  if (loading) {
    return (
      <div className="pageLoader" role="status" aria-live="polite">
        <div className="spinner" />
        <span>Checking your session...</span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (!user.isAdmin) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <Navbar />
        <main
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "40px 20px",
          }}
        >
          <div className="emptyState" style={{ maxWidth: 480, width: "100%" }}>
            <h3>Administrator Access Required</h3>
            <p>
              Signed in as <strong>{user.email || user.username}</strong>, which
              does not have system administrator permissions.
            </p>
            <div style={{ display: "flex", gap: 12 }}>
              <Link to="/" className="btnPrimary">
                Back to Home
              </Link>
              <Link to="/bookings" className="btnSecondary">
                My Bookings
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return children;
};

export default AdminRoute;

