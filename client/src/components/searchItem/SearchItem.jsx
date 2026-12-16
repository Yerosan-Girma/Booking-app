import { Link } from "react-router-dom";
import {
  formatETB,
  getRatingLabel,
  getUniqueLocalPhoto,
  pickCardImage,
} from "../../utils/formatters";
import "./searchItem.css";

const SearchItem = ({ item, nights = 1, rooms = 1, imageSrc, fallbackSrc }) => {
  const estimatedTotal = (item.pricePerNight || 0) * nights * rooms;
  const resolvedSrc = imageSrc || pickCardImage(item);
  const resolvedFallback = fallbackSrc || getUniqueLocalPhoto(item?.id, 4);

  return (
    <article className="searchItem">
      <Link to={`/hotels/${item.id}`} className="siImgWrap">
        <img
          src={resolvedSrc}
          alt={item.name}
          className="siImg"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = resolvedFallback;
          }}
        />
        <span className="siTypeTag">{item.category}</span>
      </Link>

      <div className="siDesc">
        <div className="siMetaTop">
          <span className="siCityTag">{item.city}</span>
          <span className="siDistance">{item.region}</span>
        </div>
        <Link to={`/hotels/${item.id}`}>
          <h2 className="siTitle">{item.name}</h2>
        </Link>
        <span className="siSubtitle">{item.address}</span>
        <p className="siFeatures">{item.description}</p>
        <div className="siBadges">
          <span className="siInstantOp">Verified listing</span>
          <span className="siCancelOp">Policies shown before booking</span>
        </div>
      </div>

      <div className="siDetails">
        {item.reviewCount > 0 ? (
          <div className="siRating">
            <div className="siRatingText">
              <span className="siRatingWord">{getRatingLabel(item.rating)}</span>
              <span className="siRatingSub">Verified property</span>
            </div>
            <span className="siRatingBadge">{item.rating}</span>
          </div>
        ) : (
          <div className="siRatingPlaceholder">New listing</div>
        )}

        <div className="siDetailTexts">
          <span className="siNightsLabel">
            {nights} {nights === 1 ? "night" : "nights"}, {rooms}{" "}
            {rooms === 1 ? "room" : "rooms"}
          </span>
          <span className="siPrice">{formatETB(estimatedTotal)}</span>
          <span className="siTaxOp">
            {formatETB(item.pricePerNight)}/night · Taxes and fees shown at checkout
          </span>
          <Link to={`/hotels/${item.id}`}>
            <button type="button" className="siCheckButton">
              See availability →
            </button>
          </Link>
        </div>
      </div>
    </article>
  );
};

export default SearchItem;
