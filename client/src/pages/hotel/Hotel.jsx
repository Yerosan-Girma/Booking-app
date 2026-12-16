import "./hotel.css";
import Navbar from "../../components/navbar/Navbar";
import Header from "../../components/header/Header";
import MailList from "../../components/mailList/MailList";
import Footer from "../../components/footer/Footer";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheckCircle,
  faCircleArrowLeft,
  faCircleArrowRight,
  faCircleXmark,
  faLocationDot,
  faMugHot,
  faPlaneArrival,
  faStar,
  faUsers,
  faWifi,
} from "@fortawesome/free-solid-svg-icons";
import { useCallback, useContext, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { format } from "date-fns";
import useFetch from "../../hooks/useFetch";
import { SearchContext } from "../../context/SearchContext";
import {
  formatETB,
  getHotelGallery,
  getUniqueLocalPhoto,
} from "../../utils/formatters";

const MILLISECONDS_PER_DAY = 1000 * 60 * 60 * 24;

function dayDifference(date1, date2) {
  const timeDiff = Math.abs(
    new Date(date2).getTime() - new Date(date1).getTime()
  );
  return Math.ceil(timeDiff / MILLISECONDS_PER_DAY);
}

const Hotel = () => {
  const location = useLocation();
  const id = location.pathname.split("/")[2];
  const [slideNumber, setSlideNumber] = useState(0);
  const [open, setOpen] = useState(false);

  const { data, loading, error } = useFetch(`/hotels/${id}`);
  const roomsData = data?.rooms || [];
  const roomsLoading = loading;
  const { dates, options } = useContext(SearchContext);

  const days =
    dates?.length > 0
      ? dayDifference(dates[0].endDate, dates[0].startDate) || 1
      : 1;
  const roomCount = options?.room || 1;
  const photos = getHotelGallery(data, id);

  const handleOpen = (i) => {
    setSlideNumber(i);
    setOpen(true);
  };

  const handleMove = useCallback(
    (direction) => {
      if (!photos.length) return;
      const lastIndex = photos.length - 1;
      setSlideNumber((prev) => {
        if (direction === "l") return prev === 0 ? lastIndex : prev - 1;
        return prev === lastIndex ? 0 : prev + 1;
      });
    },
    [photos.length]
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
      else if (e.key === "ArrowLeft") handleMove("l");
      else if (e.key === "ArrowRight") handleMove("r");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, handleMove]);

  return (
    <div className="hotelPage">
      <Navbar />
      <Header type="list" />

      {loading ? (
        <div className="pageLoader">
          <div className="spinner" />
          <span>Loading Ethiopian property details...</span>
        </div>
      ) : error || !data?.id ? (
        <main className="hotelContainer">
          <div className="emptyState" style={{ maxWidth: 600, width: "100%" }}>
            <h3>Property not found</h3>
            <p>
              This listing may have been removed or the URL is no longer valid.
            </p>
            <Link to="/hotels" className="btnPrimary">
              Browse available stays
            </Link>
          </div>
        </main>
      ) : (
        <main className="hotelContainer">
          {open && photos.length > 0 && (
            <div className="slider" role="dialog" aria-label="Photo gallery">
              <FontAwesomeIcon
                icon={faCircleXmark}
                className="close"
                onClick={() => setOpen(false)}
              />
              <FontAwesomeIcon
                icon={faCircleArrowLeft}
                className="arrow"
                onClick={() => handleMove("l")}
              />
              <div className="sliderWrapper">
                <img
                  src={photos[slideNumber]}
                  alt={`${data.name} preview ${slideNumber + 1}`}
                  className="sliderImg"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = getUniqueLocalPhoto(id, slideNumber);
                  }}
                />
                <span className="sliderCounter">
                  {slideNumber + 1} / {photos.length}
                </span>
              </div>
              <FontAwesomeIcon
                icon={faCircleArrowRight}
                className="arrow"
                onClick={() => handleMove("r")}
              />
            </div>
          )}

          <div className="hotelWrapper">
            <div className="hotelHeaderBar">
              <div>
                <div className="hotelTagsRow">
                  <span className="hotelTypePill">{data.category}</span>
                  {data.reviewCount > 0 && (
                    <span className="hotelRatingPill">
                      <FontAwesomeIcon icon={faStar} /> {data.rating} / 5
                    </span>
                  )}
                </div>
                <h1 className="hotelTitle">{data.name}</h1>
                <div className="hotelAddress">
                  <FontAwesomeIcon icon={faLocationDot} />
                  <span>
                    {data.address}, {data.city}, Ethiopia
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="bookNow"
                disabled
              >
                Reservations opening soon
              </button>
            </div>

            <div className="hotelHighlightsRow">
              <span className="hotelDistance">
                {data.region}
              </span>
              <span className="hotelPriceHighlight">
                Starting from {formatETB(data.pricePerNight)}/night · ETB
              </span>
            </div>

            <div className="hotelImages">
              {photos.map((photo, i) => (
                <div className="hotelImgWrapper" key={i}>
                  <img
                    onClick={() => handleOpen(i)}
                    src={photo}
                    alt={`${data.name} view ${i + 1}`}
                    className="hotelImg"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = getUniqueLocalPhoto(id, i + 3);
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="hotelDetails">
              <div className="hotelMainCol">
                <div className="hotelDetailsTexts">
                  <h2 className="hotelSubTitle">About this property</h2>
                  <p className="hotelDesc">{data.description}</p>
                  <div className="hotelAmenities">
                    <span>
                      <FontAwesomeIcon icon={faWifi} /> High-Speed Wi-Fi
                    </span>
                    <span>
                      <FontAwesomeIcon icon={faMugHot} /> Ethiopian Coffee &amp;
                      Breakfast
                    </span>
                    <span>
                      <FontAwesomeIcon icon={faPlaneArrival} /> Airport Transfer
                      Ready
                    </span>
                    <span>
                      <FontAwesomeIcon icon={faCheckCircle} /> Instant Room
                      Numbers
                    </span>
                  </div>
                </div>

                <section className="hotelRoomsPreview">
                  <div className="roomsPreviewHeader">
                    <h3>Available Room Categories</h3>
                    <span>{roomsData?.length || 0} options</span>
                  </div>
                  {roomsLoading ? (
                    <p className="roomsLoadingText">Loading room categories...</p>
                  ) : !roomsData || roomsData.length === 0 ? (
                    <p className="roomsLoadingText">
                      No room categories configured yet for this property.
                    </p>
                  ) : (
                    <div className="roomsPreviewList">
                      {roomsData.map((room) => (
                        <div className="roomPreviewCard" key={room._id}>
                          <div>
                            <h4>{room.title}</h4>
                            <p>{room.desc}</p>
                            <div className="roomPreviewMeta">
                              <span>
                                <FontAwesomeIcon icon={faUsers} /> Up to{" "}
                                {room.maxPeople} guests
                              </span>
                              <span>
                                {room.roomNumbers?.length || 0} rooms total
                              </span>
                            </div>
                          </div>
                          <div className="roomPreviewAction">
                            <div className="roomPreviewPrice">
                              <strong>{formatETB(room.price)}</strong>
                              <span>/ night</span>
                            </div>
                            <button
                              type="button"
                              className="btnPrimary"
                              disabled
                            >
                              Select Room
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>

              <aside className="hotelDetailsPrice">
                <h3>Perfect for a {days}-night stay!</h3>
                {dates?.length > 0 && (
                  <p className="hotelDatesSummary">
                    {format(new Date(dates[0].startDate), "MMM dd, yyyy")} –{" "}
                    {format(new Date(dates[0].endDate), "MMM dd, yyyy")}
                  </p>
                )}
                <p className="hotelPriceNote">
                  Located in {data.city}, Ethiopia.
                </p>
                <div className="hotelTotalBox">
                  <span>
                    Est. base ({days} {days === 1 ? "night" : "nights"} ×{" "}
                    {roomCount} {roomCount === 1 ? "room" : "rooms"})
                  </span>
                  <strong>
                    {formatETB(days * (data.pricePerNight || 0) * roomCount)}
                  </strong>
                </div>
                <button type="button" disabled>
                  Reservations opening soon
                </button>
              </aside>
            </div>
          </div>
        </main>
      )}
      <MailList />
      <Footer />
    </div>
  );
};

export default Hotel;
