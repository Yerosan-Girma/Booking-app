import {
  faBed,
  faBuilding,
  faCalendarDays,
  faPerson,
  faUmbrellaBeach,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import "./header.css";
import { DateRange } from "react-date-range";
import { useContext, useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";
import { SearchContext } from "../../context/SearchContext";
import { AuthContext } from "../../context/AuthContext";

const PROPERTY_TABS = [
  { label: "All Stays", value: "", icon: faBed },
  { label: "Budget", value: "budget", icon: faBed },
  { label: "Mid-range", value: "midrange", icon: faBuilding },
  { label: "Luxury", value: "luxury", icon: faBuilding },
  { label: "Guesthouses", value: "guesthouse", icon: faBed },
  { label: "Resorts", value: "resort", icon: faUmbrellaBeach },
];

const Header = ({ type, activePropertyType = "", backdrop = null, sceneControls = null }) => {
  const { city, dates: contextDates, options: contextOptions, dispatch } =
    useContext(SearchContext);
  const { user } = useContext(AuthContext);

  const [destination, setDestination] = useState(city || "");
  const [selectedType, setSelectedType] = useState(activePropertyType);
  const [openDate, setOpenDate] = useState(false);
  const [dates, setDates] = useState(
    contextDates?.length > 0
      ? contextDates
      : [
          {
            startDate: new Date(),
            endDate: new Date(Date.now() + 86400000),
            key: "selection",
          },
        ]
  );
  const [openOptions, setOpenOptions] = useState(false);
  const [options, setOptions] = useState({
    adult: contextOptions?.adult || 2,
    children: contextOptions?.children || 0,
    room: contextOptions?.room || 1,
  });

  const dateRef = useRef(null);
  const optionsRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dateRef.current && !dateRef.current.contains(event.target)) {
        setOpenDate(false);
      }
      if (optionsRef.current && !optionsRef.current.contains(event.target)) {
        setOpenOptions(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleOption = (name, operation) => {
    setOptions((prev) => ({
      ...prev,
      [name]: operation === "i" ? prev[name] + 1 : prev[name] - 1,
    }));
  };

  const handleTabSelect = (propertyType) => {
    setSelectedType(propertyType);
    dispatch({
      type: "NEW_SEARCH",
      payload: { city: destination, type: propertyType, dates, options },
    });
    navigate(
      propertyType ? `/hotels?category=${encodeURIComponent(propertyType)}` : "/hotels",
      { state: { destination, type: propertyType, dates, options } }
    );
  };

  const handleSearch = (e) => {
    e?.preventDefault();
    dispatch({
      type: "NEW_SEARCH",
      payload: { city: destination, type: selectedType, dates, options },
    });
    navigate(
      selectedType ? `/hotels?category=${encodeURIComponent(selectedType)}` : "/hotels",
      { state: { destination, type: selectedType, dates, options } }
    );
  };

  return (
    <div className="header">
      {backdrop}
      <div
        className={
          type === "list" ? "headerContainer listMode" : "headerContainer"
        }
      >
        <div className="headerList" role="tablist" aria-label="Property types">
          {PROPERTY_TABS.map((tab) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => handleTabSelect(tab.value)}
              className={`headerListItem ${
                selectedType === tab.value ? "active" : ""
              }`}
            >
              <FontAwesomeIcon icon={tab.icon} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {type !== "list" && (
          <>
            <div className="headerHeroRow">
              <div className="headerHeroText">
                <span className="headerEyebrow">
                  Thoughtful stays, rooted in Ethiopia
                </span>
                <h1 className="headerTitle">
                  Discover Ethiopia&apos;s Finest Stays
                </h1>
                <p className="headerDesc">
                  From Bole executive hotels in Addis Ababa to Lake Tana resorts,
                  Hawassa lakeside escapes, and Lalibela highland lodges — with
                  clear ETB prices and the details you need to choose well.
                </p>
                {!user && (
                  <div className="headerCtaGroup">
                    <button
                      type="button"
                      className="headerBtn"
                      onClick={() => navigate("/register")}
                    >
                      Create free account
                    </button>
                    <button
                      type="button"
                      className="headerBtnSecondary"
                      onClick={() => navigate("/login")}
                    >
                      Sign in
                    </button>
                  </div>
                )}
              </div>
              {sceneControls}
            </div>

            <form className="headerSearch" onSubmit={handleSearch}>
              <div className="headerSearchItem searchInputWrap">
                <FontAwesomeIcon icon={faBed} className="headerIcon" />
                <input
                  type="text"
                  value={destination}
                  placeholder="Where in Ethiopia? (Addis Ababa, Bahir Dar...)"
                  className="headerSearchInput"
                  onChange={(e) => setDestination(e.target.value)}
                />
              </div>

              <div className="headerSearchItem" ref={dateRef}>
                <FontAwesomeIcon icon={faCalendarDays} className="headerIcon" />
                <button
                  type="button"
                  onClick={() => {
                    setOpenDate(!openDate);
                    setOpenOptions(false);
                  }}
                  className="headerSearchText"
                >
                  {`${format(dates[0].startDate, "MMM dd, yyyy")} – ${format(
                    dates[0].endDate,
                    "MMM dd, yyyy"
                  )}`}
                </button>
                {openDate && (
                  <DateRange
                    editableDateInputs={true}
                    onChange={(item) => setDates([item.selection])}
                    moveRangeOnFirstSelection={false}
                    ranges={dates}
                    className="date"
                    minDate={new Date()}
                  />
                )}
              </div>

              <div className="headerSearchItem" ref={optionsRef}>
                <FontAwesomeIcon icon={faPerson} className="headerIcon" />
                <button
                  type="button"
                  onClick={() => {
                    setOpenOptions(!openOptions);
                    setOpenDate(false);
                  }}
                  className="headerSearchText"
                >
                  {`${options.adult} adult · ${options.children} children · ${options.room} room`}
                </button>
                {openOptions && (
                  <div className="options">
                    <div className="optionItem">
                      <span className="optionText">Adult</span>
                      <div className="optionCounter">
                        <button
                          type="button"
                          disabled={options.adult <= 1}
                          className="optionCounterButton"
                          onClick={() => handleOption("adult", "d")}
                        >
                          -
                        </button>
                        <span className="optionCounterNumber">
                          {options.adult}
                        </span>
                        <button
                          type="button"
                          className="optionCounterButton"
                          onClick={() => handleOption("adult", "i")}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="optionItem">
                      <span className="optionText">Children</span>
                      <div className="optionCounter">
                        <button
                          type="button"
                          disabled={options.children <= 0}
                          className="optionCounterButton"
                          onClick={() => handleOption("children", "d")}
                        >
                          -
                        </button>
                        <span className="optionCounterNumber">
                          {options.children}
                        </span>
                        <button
                          type="button"
                          className="optionCounterButton"
                          onClick={() => handleOption("children", "i")}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="optionItem">
                      <span className="optionText">Room</span>
                      <div className="optionCounter">
                        <button
                          type="button"
                          disabled={options.room <= 1}
                          className="optionCounterButton"
                          onClick={() => handleOption("room", "d")}
                        >
                          -
                        </button>
                        <span className="optionCounterNumber">
                          {options.room}
                        </span>
                        <button
                          type="button"
                          className="optionCounterButton"
                          onClick={() => handleOption("room", "i")}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="headerSearchAction">
                <button type="submit" className="headerSearchBtn">
                  Search
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default Header;
