import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { SearchContext } from "../../context/SearchContext";
import "./propertyList.css";

const PROPERTY_TYPES = [
  {
    key: "budget",
    label: "Budget stays",
    img: "/images/types/hotel.jpg",
  },
  {
    key: "midrange",
    label: "Mid-range",
    img: "/images/types/apartment.jpg",
  },
  {
    key: "luxury",
    label: "Luxury",
    img: "/images/types/resort.jpg",
  },
  {
    key: "guesthouse",
    label: "Guesthouses",
    img: "/images/types/ecolodge.jpg",
  },
  {
    key: "resort",
    label: "Resorts",
    img: "/images/types/resort.jpg",
  },
];

const PropertyList = () => {
  const { dates, options, dispatch } = useContext(SearchContext);
  const navigate = useNavigate();

  const handleTypeClick = (typeKey) => {
    dispatch({
      type: "NEW_SEARCH",
      payload: { city: "", type: typeKey, dates, options },
    });
    navigate(`/hotels?category=${encodeURIComponent(typeKey)}`, {
      state: { destination: "", type: typeKey, dates, options },
    });
  };

  return (
    <section className="pListSection">
      <div className="sectionHeader">
        <div>
          <h2 className="sectionTitle">Browse by property type</h2>
          <p className="sectionSubtitle">
            Choose the Ethiopian stay style that fits your journey
          </p>
        </div>
      </div>

      <div className="pList">
        {PROPERTY_TYPES.map((item) => (
                <button
                  type="button"
                  className="pListItem"
                  key={item.key}
                  onClick={() => handleTypeClick(item.key)}
                >
                  <div className="pListImgWrap">
                    <img
                      src={item.img}
                      alt={item.label}
                      className="pListImg"
                      loading="lazy"
                    />
                  </div>
                  <div className="pListTitles">
                    <h3>{item.label}</h3>
                    <p>Explore stays</p>
                  </div>
                </button>
              ))}
      </div>
    </section>
  );
};

export default PropertyList;
