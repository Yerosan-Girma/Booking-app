import "./list.css";
import Navbar from "../../components/navbar/Navbar";
import Header from "../../components/header/Header";
import Footer from "../../components/footer/Footer";
import { useLocation, useSearchParams } from "react-router-dom";
import { useContext, useEffect, useState } from "react";
import { format } from "date-fns";
import { DateRange } from "react-date-range";
import SearchItem from "../../components/searchItem/SearchItem";
import useFetch from "../../hooks/useFetch";
import { useDebounce } from "../../hooks/useDebounce";
import { SearchContext } from "../../context/SearchContext";
import { getUniqueLocalPhoto, pickCardImage } from "../../utils/formatters";

const MILLISECONDS_PER_DAY = 1000 * 60 * 60 * 24;
const QUICK_CITIES = [
  "",
  "Addis Ababa",
  "Bahir Dar",
  "Hawassa",
  "Lalibela",
  "Bishoftu",
];

function getNights(dates) {
  if (!dates?.length) return 1;
  const diff = Math.ceil(
    Math.abs(
      new Date(dates[0].endDate).getTime() -
        new Date(dates[0].startDate).getTime()
    ) / MILLISECONDS_PER_DAY
  );
  return diff > 0 ? diff : 1;
}

const List = () => {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    city: ctxCity,
    type: ctxType,
    dates: ctxDates,
    options: ctxOptions,
    dispatch,
  } = useContext(SearchContext);

  const initialType =
    searchParams.get("category") ?? location.state?.type ?? ctxType ?? "";
  const initialDest =
    location.state?.destination !== undefined
      ? location.state.destination
      : ctxCity || "";

  const [destination, setDestination] = useState(initialDest);
  const [propertyType, setPropertyType] = useState(initialType);
  const [sort, setSort] = useState("recommended");
  const [dates, setDates] = useState(
    location.state?.dates?.length > 0
      ? location.state.dates
      : ctxDates?.length > 0
      ? ctxDates
      : [
          {
            startDate: new Date(),
            endDate: new Date(Date.now() + 86400000),
            key: "selection",
          },
        ]
  );
  const [openDate, setOpenDate] = useState(false);
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
  const [options, setOptions] = useState(
    location.state?.options || ctxOptions || { adult: 2, children: 0, room: 1 }
  );
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");

  useEffect(() => {
    const paramType = searchParams.get("category") || "";
    setPropertyType(paramType);
  }, [searchParams]);

  useEffect(() => {
    if (location.state?.destination !== undefined) {
      setDestination(location.state.destination);
    }
  }, [location.state?.destination]);

  const debouncedDest = useDebounce(destination, 300);
  const debouncedMin = useDebounce(min, 300);
  const debouncedMax = useDebounce(max, 300);

  const queryParams = new URLSearchParams();
  if (debouncedDest.trim()) queryParams.set("city", debouncedDest.trim());
  if (propertyType) queryParams.set("category", propertyType);
  if (debouncedMin !== "") queryParams.set("minPrice", debouncedMin);
  if (debouncedMax !== "") queryParams.set("maxPrice", debouncedMax);
  if (dates?.[0]?.startDate && dates?.[0]?.endDate) {
    queryParams.set("checkIn", format(dates[0].startDate, "yyyy-MM-dd"));
    queryParams.set("checkOut", format(dates[0].endDate, "yyyy-MM-dd"));
  }
  queryParams.set("guests", String((options.adult || 1) + (options.children || 0)));
  queryParams.set("rooms", String(options.room || 1));
  queryParams.set("sort", sort);

  const { data, loading, reFetch } = useFetch(`/hotels?${queryParams.toString()}`);
  const items = data?.items || [];
  const nights = getNights(dates);

  const handleClick = (e) => {
    e.preventDefault();
    dispatch({
      type: "NEW_SEARCH",
      payload: { city: destination, type: propertyType, dates, options },
    });
    if (propertyType) {
      setSearchParams({ category: propertyType });
    } else {
      setSearchParams({});
    }
    reFetch();
  };

  const handleQuickCity = (cityName) => {
    setDestination(cityName);
    dispatch({
      type: "NEW_SEARCH",
      payload: { city: cityName, type: propertyType, dates, options },
    });
  };

  const handleResetFilters = () => {
    setDestination("");
    setPropertyType("");
    setMin("");
    setMax("");
    setSort("recommended");
    setSearchParams({});
    dispatch({ type: "RESET_SEARCH" });
  };

  return (
    <div className="listPage">
      <Navbar />
      <Header type="list" activePropertyType={propertyType} />
      <main className="listContainer">
        <div className="listWrapper">
          <div className="mobileFilterBar">
            <button
              type="button"
              className="btnSecondary"
              onClick={() => setShowFiltersMobile((prev) => !prev)}
            >
              {showFiltersMobile ? "Hide Filters" : "Show Search & Price Filters"}
            </button>
          </div>

          <aside className={`listSearch ${showFiltersMobile ? "open" : ""}`}>
            <h2 className="lsTitle">Filter Ethiopian Stays</h2>
            <form onSubmit={handleClick} className="lsForm">
              <div className="lsItem">
                <label htmlFor="ls-destination">Destination</label>
                <input
                  id="ls-destination"
                  value={destination}
                  placeholder="Any city (Addis Ababa, Bahir Dar...)"
                  onChange={(e) => setDestination(e.target.value)}
                  type="text"
                />
              </div>

              <div className="lsItem">
                <label htmlFor="ls-type">Property Type</label>
                <select
                  id="ls-type"
                  value={propertyType}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPropertyType(val);
                    if (val) setSearchParams({ category: val });
                    else setSearchParams({});
                  }}
                >
                  <option value="">All Property Types</option>
                  <option value="budget">Budget</option>
                  <option value="midrange">Mid-range</option>
                  <option value="luxury">Luxury</option>
                  <option value="guesthouse">Guesthouse</option>
                  <option value="resort">Resort</option>
                </select>
              </div>

              <div className="lsItem">
                <label>Check-in – Check-out</label>
                <button
                  type="button"
                  className="lsDateBtn"
                  onClick={() => setOpenDate(!openDate)}
                >
                  {`${format(dates[0].startDate, "MMM dd, yyyy")} – ${format(
                    dates[0].endDate,
                    "MMM dd, yyyy"
                  )}`}
                </button>
                {openDate && (
                  <div className="lsDatePopover">
                    <DateRange
                      onChange={(item) => {
                        const nextDates = [item.selection];
                        setDates(nextDates);
                        dispatch({
                          type: "NEW_SEARCH",
                          payload: {
                            city: destination,
                            type: propertyType,
                            dates: nextDates,
                            options,
                          },
                        });
                      }}
                      minDate={new Date()}
                      ranges={dates}
                    />
                  </div>
                )}
              </div>

              <div className="lsItem">
                <label>Budget (ETB) &amp; Guests</label>
                <div className="lsOptions">
                  <div className="lsOptionItem">
                    <span className="lsOptionText">
                      Min price <small>ETB/night</small>
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={min}
                      placeholder="0"
                      onChange={(e) => setMin(e.target.value)}
                      className="lsOptionInput"
                    />
                  </div>
                  <div className="lsOptionItem">
                    <span className="lsOptionText">
                      Max price <small>ETB/night</small>
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={max}
                      placeholder="Any"
                      onChange={(e) => setMax(e.target.value)}
                      className="lsOptionInput"
                    />
                  </div>
                  <div className="lsOptionItem">
                    <span className="lsOptionText">Adults</span>
                    <input
                      type="number"
                      min={1}
                      value={options.adult}
                      className="lsOptionInput"
                      onChange={(e) =>
                        setOptions((prev) => ({
                          ...prev,
                          adult: Math.max(1, Number(e.target.value) || 1),
                        }))
                      }
                    />
                  </div>
                  <div className="lsOptionItem">
                    <span className="lsOptionText">Children</span>
                    <input
                      type="number"
                      min={0}
                      value={options.children}
                      className="lsOptionInput"
                      onChange={(e) =>
                        setOptions((prev) => ({
                          ...prev,
                          children: Math.max(0, Number(e.target.value) || 0),
                        }))
                      }
                    />
                  </div>
                  <div className="lsOptionItem">
                    <span className="lsOptionText">Rooms</span>
                    <input
                      type="number"
                      min={1}
                      value={options.room}
                      className="lsOptionInput"
                      onChange={(e) =>
                        setOptions((prev) => ({
                          ...prev,
                          room: Math.max(1, Number(e.target.value) || 1),
                        }))
                      }
                    />
                  </div>
                </div>
              </div>
              <button type="submit" className="lsSubmitBtn">
                Apply Filters
              </button>
            </form>
          </aside>

          <section className="listResult">
            <div className="quickCityChips" aria-label="Quick city filters">
              {QUICK_CITIES.map((cityItem) => (
                <button
                  type="button"
                  key={cityItem || "all"}
                  className={`quickCityChip ${
                    destination.toLowerCase() === cityItem.toLowerCase()
                      ? "active"
                      : ""
                  }`}
                  onClick={() => handleQuickCity(cityItem)}
                >
                  {cityItem || "All Ethiopia"}
                </button>
              ))}
            </div>

            <div className="listResultsHeader">
              <div>
                <h1>
                  {destination
                    ? `Stays in ${destination}`
                    : "Explore Ethiopian Stays"}
                </h1>
                <p>
                  {loading
                    ? "Searching available properties..."
                    : `${data?.total || 0} ${
                        data?.total === 1 ? "property" : "properties"
                      } found · ${nights} ${nights === 1 ? "night" : "nights"}`}
                </p>
              </div>
              <div className="listSortWrap">
                <label htmlFor="ls-sort">Sort by</label>
                <select
                  id="ls-sort"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="recommended">Recommended</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="listSkeletonStack">
                {[1, 2, 3].map((n) => (
                  <div className="listSkeletonCard skeleton" key={n} />
                ))}
              </div>
            ) : items.length === 0 ? (
              <div className="emptyState">
                <h3>No properties match your filters</h3>
                <p>
                  Try clearing your destination or ETB price constraints to
                  discover other stays across Ethiopia.
                </p>
                <button
                  type="button"
                  className="btnPrimary"
                  onClick={handleResetFilters}
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              (() => {
                const usedSet = new Set();
                return items.map((item, idx) => (
                  <SearchItem
                    item={item}
                    nights={nights}
                    rooms={options.room || 1}
                    imageSrc={pickCardImage(item, idx, usedSet)}
                    fallbackSrc={getUniqueLocalPhoto(item.id, idx + 5)}
                    key={item.id}
                  />
                ));
              })()
            )}
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default List;
