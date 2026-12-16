import { useEffect, useState } from "react";
import Navbar from "../../components/navbar/Navbar";
import Header from "../../components/header/Header";
import Featured from "../../components/featured/Featured";
import PropertyList from "../../components/propertyList/PropertyList";
import FeaturedProperties from "../../components/featuredProperties/FeaturedProperties";
import TravelHighlights from "../../components/travelHighlights/TravelHighlights";
import MailList from "../../components/mailList/MailList";
import Footer from "../../components/footer/Footer";
import "./home.css";

const SCENE_INTERVAL_MS = 3500;

const HOTEL_SCENES = [
  {
    id: "lobby-guests",
    src: "/images/hero/hotel-lobby-guests.jpg",
    label: "Warm hospitality · Addis Ababa",
    motionClass: "homeSlide--zoomIn",
    objectPosition: "64% 42%",
  },
  {
    id: "lakeside-guests",
    src: "/images/hero/hotel-lakeside-guests.jpg",
    label: "Lakeside evenings · Hawassa",
    motionClass: "homeSlide--panLeft",
    objectPosition: "62% 48%",
  },
  {
    id: "terrace-coffee",
    src: "/images/hero/hotel-terrace-coffee.jpg",
    label: "Morning jebena coffee · Highland Lodge",
    motionClass: "homeSlide--zoomOut",
    objectPosition: "62% 44%",
  },
  {
    id: "courtyard",
    src: "/images/hero/hotel-courtyard.jpg",
    label: "Lantern courtyard · Bishoftu",
    motionClass: "homeSlide--panRight",
    objectPosition: "center 46%",
  },
  {
    id: "lakeside",
    src: "/images/hero/hotel-lakeside.jpg",
    label: "Waterfront pavilion · Lake Tana",
    motionClass: "homeSlide--zoomIn",
    objectPosition: "center 48%",
  },
  {
    id: "suite",
    src: "/images/hero/hotel-suite.jpg",
    label: "Highland suite · Lalibela",
    motionClass: "homeSlide--zoomOut",
    objectPosition: "center 46%",
  },
];

const HomeHeroBackdrop = ({ activeIndex, previousIndex }) => (
  <div className="homeHeroBackdrop" aria-hidden="true">
    <div className="homeHeroSlides">
      {HOTEL_SCENES.map((scene, index) => {
        const isActive = index === activeIndex;
        const isPrevious = index === previousIndex && previousIndex !== activeIndex;
        return (
          <img
            key={scene.id}
            src={scene.src}
            alt=""
            style={{ objectPosition: scene.objectPosition }}
            className={`homeHeroSlide ${scene.motionClass} ${isActive ? "is-active" : ""} ${
              isPrevious ? "is-previous" : ""
            }`}
            loading={index < 3 ? "eager" : "lazy"}
            decoding="async"
          />
        );
      })}
    </div>
    <span className="homeHeroScrim" />
    <span className="homeHeroWash homeHeroWash--dawn" />
    <span className="homeHeroWash homeHeroWash--twilight" />
    <span className="homeHeroOrb homeHeroOrb--gold" />
    <span className="homeHeroOrb homeHeroOrb--clay" />
    <span className="homeHeroOrb homeHeroOrb--emerald" />
  </div>
);

const HomeAtmosphere = ({ activeIndex, previousIndex }) => {
  const syncedIndex = (activeIndex + 1) % HOTEL_SCENES.length;
  const previousSyncedIndex = (previousIndex + 1) % HOTEL_SCENES.length;
  return (
    <div className="homeAtmosphere" aria-hidden="true">
      <div className="homePhotoSlides">
        {HOTEL_SCENES.map((scene, index) => {
          const isActive = index === syncedIndex;
          const isPrevious = index === previousSyncedIndex && previousSyncedIndex !== syncedIndex;
          return (
            <img
              key={scene.id}
              src={scene.src}
              alt=""
              style={{ objectPosition: scene.objectPosition }}
              className={`homePhotoSlide ${scene.motionClass} ${isActive ? "is-active" : ""} ${
                isPrevious ? "is-previous" : ""
              }`}
              loading="lazy"
              decoding="async"
            />
          );
        })}
      </div>
      <span className="homeAtmosphereScrim" />
      <span className="homeVeil homeVeil--warm" />
      <span className="homeVeil homeVeil--cool" />
      <span className="homeOrb homeOrb--forest" />
      <span className="homeOrb homeOrb--clay" />
      <span className="homeOrb homeOrb--gold" />
      <span className="homeOrb homeOrb--canopy" />
    </div>
  );
};

const HeroSceneControls = ({ activeIndex, onSelect, onPauseChange }) => {
  const currentScene = HOTEL_SCENES[activeIndex];
  return (
    <div
      className="heroSceneBar"
      onMouseEnter={() => onPauseChange(true)}
      onMouseLeave={() => onPauseChange(false)}
    >
      <div className="heroSceneCaption">
        <span className="heroSceneDotLive" aria-hidden="true" />
        <span>{currentScene.label}</span>
      </div>
      <div className="heroSceneDots" role="tablist" aria-label="Featured hotel scenes">
        {HOTEL_SCENES.map((scene, index) => (
          <button
            key={scene.id}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            aria-label={`Show ${scene.label}`}
            className={`heroSceneDot ${index === activeIndex ? "active" : ""}`}
            onClick={() => onSelect(index)}
          >
            <span className="heroSceneDotFill" />
          </button>
        ))}
      </div>
    </div>
  );
};

const Home = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [previousIndex, setPreviousIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion || isPaused) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => {
        setPreviousIndex(prev);
        return (prev + 1) % HOTEL_SCENES.length;
      });
    }, SCENE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  const handleSelectScene = (nextIndex) => {
    if (nextIndex === activeIndex) return;
    setPreviousIndex(activeIndex);
    setActiveIndex(nextIndex);
  };

  return (
    <div className="homePage">
      <HomeAtmosphere activeIndex={activeIndex} previousIndex={previousIndex} />
      <Navbar />
      <Header
        backdrop={<HomeHeroBackdrop activeIndex={activeIndex} previousIndex={previousIndex} />}
        sceneControls={
          <HeroSceneControls
            activeIndex={activeIndex}
            onSelect={handleSelectScene}
            onPauseChange={setIsPaused}
          />
        }
      />
      <main className="homeContainer">
        <Featured />
        <PropertyList />
        <FeaturedProperties />
        <TravelHighlights />
      </main>
      <MailList />
      <Footer />
    </div>
  );
};

export default Home;
