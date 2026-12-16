import { Link } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import {
  formatETB,
  getRatingLabel,
  getUniqueLocalPhoto,
  pickCardImage,
} from "../../utils/formatters";
import "./featuredProperties.css";

const FeaturedProperties = () => {
  const { data: result, loading } = useFetch("/hotels?limit=4");
  const items = result?.items || [];
  const usedImages = new Set();

  return (
    <section className="fpSection">
      <div className="sectionHeader">
        <div>
          <h2 className="sectionTitle">
            Stays across Ethiopia
          </h2>
          <p className="sectionSubtitle">
            A considered collection of stays, with clear ETB pricing
          </p>
        </div>
        <Link to="/hotels" className="sectionActionLink">
          Explore all stays →
        </Link>
      </div>

      {loading ? (
        <div className="fp">
          {[1, 2, 3, 4].map((n) => (
            <div className="fpSkeleton skeleton" key={n} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="emptyState">
          <h3>No properties available yet</h3>
          <p>
            Stays will appear here after their details are reviewed and
            published.
          </p>
          <Link to="/hotels" className="btnPrimary">
            Browse search page
          </Link>
        </div>
      ) : (
        <div className="fp">
          {items.map((item, idx) => {
            const imgSrc = pickCardImage(item, idx, usedImages);
            const fallbackSrc = getUniqueLocalPhoto(item.id, idx + 6);
            return (
              <Link
                to={`/hotels/${item.id}`}
                className="fpItem"
                key={item.id}
              >
                <div className="fpImgWrap">
                  <img
                    src={imgSrc}
                    alt={item.name}
                    className="fpImg"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = fallbackSrc;
                    }}
                  />
                  <span className="fpTypeBadge">{item.category}</span>
                </div>
                <div className="fpBody">
                  <span className="fpCity">{item.city}</span>
                  <h3 className="fpName">{item.name}</h3>
                  <div className="fpBottomRow">
                    <span className="fpPrice">
                      From <strong>{formatETB(item.pricePerNight)}</strong> / night
                    </span>
                    {item.reviewCount > 0 && (
                      <div className="fpRating">
                        <span className="fpRatingScore">{item.rating}</span>
                        <span className="fpRatingLabel">
                          {getRatingLabel(item.rating)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default FeaturedProperties;
