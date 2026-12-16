import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import { SearchContext } from "../../context/SearchContext";
import "./featured.css";

const CITIES = [
  {
    name: "Addis Ababa",
    tagline: "Capital Hub · Bole & Kazanchis",
    img: "/images/cities/addis-ababa.jpg",
  },
  {
    name: "Bahir Dar",
    tagline: "Lake Tana & Blue Nile Falls",
    img: "/images/cities/bahir-dar.jpg",
  },
  {
    name: "Hawassa",
    tagline: "Rift Valley Lakeshore Resorts",
    img: "/images/cities/hawassa.jpg",
  },
  {
    name: "Lalibela",
    tagline: "Lasta Highlands & Heritage",
    img: "/images/cities/lalibela.jpg",
  },
];

const Featured = () => {
  const { data, loading } = useFetch("/cities");
  const { dates, options, dispatch } = useContext(SearchContext);
  const navigate = useNavigate();

  const handleCityClick = (cityName) => {
    dispatch({
      type: "NEW_SEARCH",
      payload: { city: cityName, type: "", dates, options },
    });
    navigate("/hotels", { state: { destination: cityName, dates, options } });
  };

  return (
    <section className="featuredSection">
      <div className="sectionHeader">
        <div>
          <h2 className="sectionTitle">Trending Ethiopian Destinations</h2>
          <p className="sectionSubtitle">
            Discover stays across Ethiopia&apos;s cultural, lakeside, and business hubs
          </p>
        </div>
      </div>

      <div className="featured">
        {loading
          ? CITIES.map((c) => <div className="featuredSkeleton skeleton" key={c.name} />)
          : CITIES.map((city, idx) => {
              const count =
                data?.find((item) => item.name === city.name)?.propertyCount ?? 0;
              return (
                <button
                  type="button"
                  className="featuredItem"
                  key={city.name}
                  onClick={() => handleCityClick(city.name)}
                >
                  <img
                    src={city.img}
                    alt={city.name}
                    className="featuredImg"
                    loading="lazy"
                  />
                  <div className="featuredOverlay" />
                  <div className="featuredTitles">
                    <h3>{city.name}</h3>
                    <p>{city.tagline}</p>
                    <span className="featuredBadge">
                      {count} {count === 1 ? "property" : "properties"} →
                    </span>
                  </div>
                </button>
              );
            })}
      </div>
    </section>
  );
};

export default Featured;
