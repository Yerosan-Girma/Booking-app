import { Link } from "react-router-dom";
import Navbar from "../../components/navbar/Navbar";
import Footer from "../../components/footer/Footer";

const NotFound = () => {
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
          <h3>404 — Page not found</h3>
          <p>
            The page you&apos;re looking for doesn&apos;t exist or may have moved.
          </p>
          <div style={{ display: "flex", gap: 12 }}>
            <Link to="/" className="btnPrimary">
              Go Home
            </Link>
            <Link to="/hotels" className="btnSecondary">
              Explore Stays
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
