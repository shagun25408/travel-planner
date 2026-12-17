import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight, Compass } from "lucide-react";

type WindowSeatDepthHeroProps = {
  onCreateTrip: () => void;
};

const destinations = [
  {
    name: "Amalfi Coast",
    country: "Italy",
    image:
      "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=2400&q=88",
  },
  {
    name: "Bali",
    country: "Indonesia",
    image:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=2400&q=88",
  },
  {
    name: "Swiss Alps",
    country: "Switzerland",
    image:
      "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=2400&q=88",
  },
  {
    name: "Kyoto",
    country: "Japan",
    image:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=2400&q=88",
  },
  {
    name: "Santorini",
    country: "Greece",
    image:
      "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=2400&q=88",
  },
];

export function WindowSeatDepthHero({ onCreateTrip }: WindowSeatDepthHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", prefersReducedMotion ? "0%" : "13%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.04, prefersReducedMotion ? 1.04 : 1.13]);
  const headingY = useTransform(scrollYProgress, [0, 1], ["0%", prefersReducedMotion ? "0%" : "30%"]);
  const destination = destinations[active];

  const changeDestination = (index: number) => {
    setActive(index);
    setImageFailed(false);
  };

  return (
    <section ref={sectionRef} className="window-hero" aria-label="Wanderly travel inspiration">
      <div className="hero-image-fallback" aria-hidden="true" />
      {!imageFailed && (
        <motion.img
          key={destination.image}
          src={destination.image}
          alt=""
          aria-hidden="true"
          className="hero-landscape"
          style={{ y: imageY, scale: imageScale }}
          onError={() => setImageFailed(true)}
          initial={{ opacity: 0.6, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1.04 }}
          transition={{ duration: prefersReducedMotion ? 0 : 1.25, ease: [0.2, 0.7, 0.2, 1] }}
        />
      )}
      <div className="hero-atmosphere" />
      <div className="hero-window-frame" aria-hidden="true" />
      <div className="hero-copy-wrap">
        <motion.div className="hero-copy" style={{ y: headingY }}>
          <span className="eyebrow hero-eyebrow"><Compass size={13} strokeWidth={1.6} /> A little further, a little freer</span>
          <h1>Some journeys<br /><em>stay with you forever.</em></h1>
          <p>Discover places worth getting lost in.<br className="desktop-break" /> Plan journeys worth remembering.</p>
          <button type="button" className="button button-ivory hero-cta" onClick={onCreateTrip}>
            Plan your next escape <ArrowUpRight size={17} />
          </button>
        </motion.div>
        <div className="hero-caption">
          <span className="hero-caption-rule" />
          <span>{destination.name}, {destination.country}</span>
          <span className="caption-index">0{active + 1} <span>/ 05</span></span>
        </div>
      </div>
      <div className="hero-bottom">
        <a className="hero-dashboard-link" href="#discover">Step into Wanderly <ArrowDown size={14} /></a>
        <div className="hero-destinations" aria-label="Choose a destination">
          {destinations.map((item, index) => (
            <button
              type="button"
              key={item.name}
              onClick={() => changeDestination(index)}
              className={index === active ? "destination-switch active" : "destination-switch"}
              aria-pressed={index === active}
              aria-label={`Show ${item.name}, ${item.country}`}
            >
              <span className="switch-dot" />
              <span className="switch-name">{item.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
