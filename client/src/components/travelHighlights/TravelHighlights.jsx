import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBed,
  faCalendarCheck,
  faMoneyBillWave,
  faShieldHalved,
} from "@fortawesome/free-solid-svg-icons";
import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { SearchContext } from "../../context/SearchContext";
import "./travelHighlights.css";

const ETHIOPIAN_REGIONS = [
  "Addis Ababa",
  "Bahir Dar",
  "Hawassa",
  "Lalibela",
  "Bishoftu",
  "Gondar",
  "Arba Minch",
  "Adama",
];

const HIGHLIGHTS = [
  {
    icon: faBed,
    title: "Exact Room Numbers",
    desc: "Choose a room for your dates and review its details before booking.",
  },
  {
    icon: faMoneyBillWave,
    title: "Clear ETB Pricing",
    desc: "Transparent Ethiopian Birr nightly totals with zero surprise checkout fees.",
  },
  {
    icon: faCalendarCheck,
    title: "Flexible Cancellation",
    desc: "Manage upcoming stays anytime in My Bookings with instant room release.",
  },
  {
    icon: faShieldHalved,
    title: "Verified Local Stays",
    desc: "Curated hotels, lakeside resorts, apartments, and lodges across Ethiopia.",
  },
];

const TravelHighlights = () => {
  const { dates, options, dispatch } = useContext(SearchContext);
  const navigate = useNavigate();

  const handleRegionSelect = (region) => {
    dispatch({
      type: "NEW_SEARCH",
      payload: { city: region, type: "", dates, options },
    });
    navigate("/hotels", { state: { destination: region, dates, options } });
  };

  return (
    <section className="highlightsSection">
      <div className="highlightsGrid">
        {HIGHLIGHTS.map((item) => (
          <div className="highlightCard" key={item.title}>
            <div className="highlightIcon">
              <FontAwesomeIcon icon={item.icon} />
            </div>
            <h3>{item.title}</h3>
            <p>{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="regionsBanner">
        <div className="regionsText">
          <h3>Explore Ethiopia by City &amp; Region</h3>
          <p>
            From Bole business hubs in Addis Ababa to Lake Tana, Rift Valley
            craters, and historic Lalibela.
          </p>
        </div>
        <div className="regionsChips">
          {ETHIOPIAN_REGIONS.map((city) => (
            <button
              type="button"
              key={city}
              className="regionChip"
              onClick={() => handleRegionSelect(city)}
            >
              {city}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TravelHighlights;
