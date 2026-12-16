import { Link } from "react-router-dom";
import "./footer.css";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footerInner">
        <div className="fLists">
          <div className="fCol">
            <h4>Ethiopian Destinations</h4>
            <ul className="fList">
              <li className="fListItem">
                <Link to="/hotels" state={{ destination: "Addis Ababa" }}>
                  Addis Ababa Stays
                </Link>
              </li>
              <li className="fListItem">
                <Link to="/hotels" state={{ destination: "Bahir Dar" }}>
                  Bahir Dar &amp; Lake Tana
                </Link>
              </li>
              <li className="fListItem">
                <Link to="/hotels" state={{ destination: "Hawassa" }}>
                  Hawassa Lakefront
                </Link>
              </li>
              <li className="fListItem">
                <Link to="/hotels" state={{ destination: "Lalibela" }}>
                  Lalibela Lodges
                </Link>
              </li>
              <li className="fListItem">
                <Link to="/hotels" state={{ destination: "Bishoftu" }}>
                  Bishoftu Crater Resorts
                </Link>
              </li>
            </ul>
          </div>

          <div className="fCol">
            <h4>Property Types</h4>
            <ul className="fList">
              <li className="fListItem">
                <Link to="/hotels?category=budget">Budget stays</Link>
              </li>
              <li className="fListItem">
                <Link to="/hotels?category=midrange">Mid-range stays</Link>
              </li>
              <li className="fListItem">
                <Link to="/hotels?category=resort">Resorts</Link>
              </li>
              <li className="fListItem">
                <Link to="/hotels?category=luxury">Luxury stays</Link>
              </li>
              <li className="fListItem">
                <Link to="/hotels?category=guesthouse">Guesthouses</Link>
              </li>
            </ul>
          </div>

          <div className="fCol">
            <h4>Sefar Account</h4>
            <ul className="fList">
              <li className="fListItem">
                <Link to="/bookings">My Bookings</Link>
              </li>
              <li className="fListItem">
                <Link to="/profile">Account Profile</Link>
              </li>
              <li className="fListItem">
                <Link to="/login">Sign In</Link>
              </li>
              <li className="fListItem">
                <Link to="/register">Create Account</Link>
              </li>
              <li className="fListItem fContact">
                Bole Road, Addis Ababa · +251 11 550 0000 · support@ethiostay.et
              </li>
            </ul>
          </div>
        </div>
        <div className="fBottom">
          <span>
            © {new Date().getFullYear()} Sefar. Crafted for Ethiopian hospitality.
          </span>
          <span>Prices in Ethiopian Birr (ETB) · Real-time room availability</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
