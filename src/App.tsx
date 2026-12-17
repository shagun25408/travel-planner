import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronDown,
  CircleHelp,
  Compass,
  CreditCard,
  MapPin,
  Menu,
  Plus,
  Settings,
  Sparkles,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { WindowSeatDepthHero } from "./components/ui/window-seat-depth-hero";
import { Dialog } from "./components/ui/dialog";
import type { Booking, ItineraryItem, Profile, Trip } from "./types";

const STORAGE_KEY = "wanderly-v1";

const places = [
  {
    name: "Amalfi Coast",
    country: "Italy",
    image: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1400&q=85",
    description: "A ribbon of pastel villages and lemon-scented afternoons above the Tyrrhenian Sea.",
    season: "May — September",
    budget: "$185",
    note: "The long way is the lovely way.",
    size: "inspiration-tall",
  },
  {
    name: "Kyoto",
    country: "Japan",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1400&q=85",
    description: "Lantern-lit lanes, cedar-scented temples and a slower kind of morning.",
    season: "March — May",
    budget: "$110",
    note: "Let the little streets lead.",
    size: "",
  },
  {
    name: "Swiss Alps",
    country: "Switzerland",
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1400&q=85",
    description: "A high-altitude hush, bright blue lakes and trails that make time feel generous.",
    season: "June — September",
    budget: "$220",
    note: "A breath of somewhere else.",
    size: "inspiration-wide",
  },
  {
    name: "Santorini",
    country: "Greece",
    image: "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1400&q=85",
    description: "Whitewashed paths winding down to a sea that turns every shade of blue.",
    season: "April — October",
    budget: "$165",
    note: "Stay for the last light.",
    size: "",
  },
  {
    name: "Bali",
    country: "Indonesia",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1400&q=85",
    description: "Green rice terraces, warm island air and a welcome to do absolutely nothing.",
    season: "April — October",
    budget: "$85",
    note: "Find your own little rhythm.",
    size: "inspiration-tall",
  },
];

const placeByName = (name: string) => places.find((place) => place.name.toLowerCase() === name.toLowerCase());
const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

function daysFromToday(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function createFirstTrip(): Trip {
  return {
    id: "sample-bali-journey",
    destination: "Bali",
    country: "Indonesia",
    date: daysFromToday(12),
    days: 7,
    image: places[4].image,
    budget: 2400,
    expenses: [
      { id: "expense-flight", title: "Flights", amount: 680 },
      { id: "expense-stay", title: "Ubud stay", amount: 420 },
      { id: "expense-car", title: "Island driver", amount: 90 },
    ],
    bookings: [
      { id: "booking-flight", title: "Singapore Airlines", detail: "Flight SQ 947 · 10:40 AM" },
      { id: "booking-hotel", title: "The Slow, Canggu", detail: "Check-in · 3:00 PM" },
    ],
    itinerary: [
      { id: "day-one", time: "09:30", title: "Coffee at Seniman", note: "A slow start in Ubud" },
      { id: "day-two", time: "07:00", title: "Campuhan Ridge walk", note: "Go early for the soft light" },
      { id: "day-three", time: "16:30", title: "Sunset at Tanah Lot", note: "Driver pick-up at the villa" },
    ],
    checklist: [
      { id: "passport", label: "Check passport validity", done: true },
      { id: "insurance", label: "Sort travel insurance", done: false },
      { id: "adapter", label: "Pack a universal adapter", done: false },
      { id: "cash", label: "Let the bank know", done: false },
    ],
  };
}

function readSavedState(): { trips: Trip[]; wishlist: string[]; profile: Profile } | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved) as { trips?: Trip[]; wishlist?: string[]; profile?: Profile };
    if (!Array.isArray(parsed.trips) || !Array.isArray(parsed.wishlist) || !parsed.profile) {
      throw new Error("Saved Wanderly data has an unexpected shape.");
    }
    return { trips: parsed.trips, wishlist: parsed.wishlist, profile: parsed.profile };
  } catch (error) {
    console.error("Could not read saved Wanderly data.", error);
    return null;
  }
}

function formatDate(dateString: string) {
  return new Date(`${dateString}T12:00:00`).toLocaleDateString("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getCountdown(dateString: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const departure = new Date(`${dateString}T00:00:00`);
  return Math.ceil((departure.getTime() - today.getTime()) / 86400000);
}

function Photo({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`photo-frame ${failed ? "photo-failed" : ""} ${className}`}>
      {!failed && <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />}
    </div>
  );
}

type Modal = "create" | "trip" | "settings" | "expense" | null;
type TripTab = "itinerary" | "bookings" | "checklist";

export default function App() {
  const saved = useMemo(readSavedState, []);
  const [trips, setTrips] = useState<Trip[]>(saved?.trips ?? [createFirstTrip()]);
  const [wishlist, setWishlist] = useState<string[]>(saved?.wishlist ?? ["Santorini"]);
  const [profile, setProfile] = useState<Profile>(saved?.profile ?? { name: "Alex Morgan", email: "hello@wanderly.travel" });
  const [modal, setModal] = useState<Modal>(null);
  const [activeTripId, setActiveTripId] = useState<string | null>(null);
  const [tripTab, setTripTab] = useState<TripTab>("itinerary");
  const [destinationDraft, setDestinationDraft] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [storageWarning, setStorageWarning] = useState("");
  const [notice, setNotice] = useState("");
  const prefersReducedMotion = useReducedMotion();
  const activeTrip = trips.find((trip) => trip.id === activeTripId) ?? null;
  const futureTrips = trips.filter((trip) => getCountdown(trip.date) >= 0).sort((a, b) => a.date.localeCompare(b.date));
  const totalSpent = trips.reduce((total, trip) => total + trip.expenses.reduce((sum, expense) => sum + expense.amount, 0), 0);
  const totalBudget = trips.reduce((total, trip) => total + trip.budget, 0);
  const draftPlace = placeByName(destinationDraft);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ trips, wishlist, profile }));
      setStorageWarning("");
    } catch (error) {
      console.error("Could not save Wanderly data.", error);
      setStorageWarning("Your latest changes could not be saved on this device.");
    }
  }, [trips, wishlist, profile]);

  useEffect(() => {
    const updateNav = () => setScrolled(window.scrollY > 48);
    updateNav();
    window.addEventListener("scroll", updateNav, { passive: true });
    return () => window.removeEventListener("scroll", updateNav);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(""), 3200);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const openTrip = (id: string, tab: TripTab = "itinerary") => {
    setActiveTripId(id);
    setTripTab(tab);
    setModal("trip");
  };

  const createTrip = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const destination = String(formData.get("destination")).trim();
    const country = String(formData.get("country")).trim();
    const place = placeByName(destination);
    const trip: Trip = {
      id: makeId(),
      destination,
      country: country || "Somewhere new",
      date: String(formData.get("date")),
      days: Math.max(1, Number(formData.get("days")) || 1),
      image: place?.image ?? places[0].image,
      budget: Math.max(0, Number(formData.get("budget")) || 0),
      expenses: [],
      bookings: [],
      itinerary: [],
      checklist: [
        { id: makeId(), label: "Check passport validity", done: false },
        { id: makeId(), label: "Book your first night", done: false },
        { id: makeId(), label: "Pack the essentials", done: false },
      ],
    };
    setTrips((current) => [...current, trip]);
    setActiveTripId(trip.id);
    setModal("trip");
    setTripTab("itinerary");
    setNotice(`${destination} is on the map.`);
  };

  const toggleWishlist = (name: string) => {
    setWishlist((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name]);
  };

  const addExpense = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const tripId = String(formData.get("tripId"));
    const title = String(formData.get("title")).trim();
    const amount = Number(formData.get("amount"));
    if (!title || !Number.isFinite(amount) || amount <= 0) return;
    setTrips((current) => current.map((trip) => trip.id === tripId
      ? { ...trip, expenses: [...trip.expenses, { id: makeId(), title, amount }] }
      : trip));
    setModal(null);
    setNotice("Expense added to your trip budget.");
  };

  const addBooking = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeTrip) return;
    const formData = new FormData(event.currentTarget);
    const booking: Booking = {
      id: makeId(),
      title: String(formData.get("title")).trim(),
      detail: String(formData.get("detail")).trim(),
    };
    if (!booking.title) return;
    setTrips((current) => current.map((trip) => trip.id === activeTrip.id ? { ...trip, bookings: [...trip.bookings, booking] } : trip));
    event.currentTarget.reset();
    setNotice("Booking saved to your journey.");
  };

  const toggleChecklistItem = (itemId: string) => {
    if (!activeTrip) return;
    setTrips((current) => current.map((trip) => trip.id === activeTrip.id
      ? { ...trip, checklist: trip.checklist.map((item) => item.id === itemId ? { ...item, done: !item.done } : item) }
      : trip));
  };

  const deleteTrip = () => {
    if (!activeTrip) return;
    setTrips((current) => current.filter((trip) => trip.id !== activeTrip.id));
    setModal(null);
    setActiveTripId(null);
    setNotice("Journey removed.");
  };

  const startTrip = (destination = "") => {
    setDestinationDraft(destination);
    setModal("create");
  };

  const removeExpense = (tripId: string, expenseId: string) => {
    setTrips((current) => current.map((trip) => trip.id === tripId
      ? { ...trip, expenses: trip.expenses.filter((expense) => expense.id !== expenseId) }
      : trip));
  };

  const removeBooking = (bookingId: string) => {
    if (!activeTrip) return;
    setTrips((current) => current.map((trip) => trip.id === activeTrip.id
      ? { ...trip, bookings: trip.bookings.filter((booking) => booking.id !== bookingId) }
      : trip));
  };

  const addItineraryItem = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeTrip) return;
    const formData = new FormData(event.currentTarget);
    const item: ItineraryItem = {
      id: makeId(),
      time: String(formData.get("time")),
      title: String(formData.get("title")).trim(),
      note: String(formData.get("note")).trim(),
    };
    if (!item.title) return;
    setTrips((current) => current.map((trip) => trip.id === activeTrip.id
      ? { ...trip, itinerary: [...trip.itinerary, item] }
      : trip));
    event.currentTarget.reset();
    setNotice("A new moment has found its place.");
  };

  const removeItineraryItem = (itemId: string) => {
    if (!activeTrip) return;
    setTrips((current) => current.map((trip) => trip.id === activeTrip.id
      ? { ...trip, itinerary: trip.itinerary.filter((item) => item.id !== itemId) }
      : trip));
  };

  const navLinks = [
    { label: "Discover", href: "#discover" },
    { label: "My journeys", href: "#journeys" },
    { label: "Itinerary", href: "#itinerary" },
    { label: "Budget", href: "#budget" },
  ];

  return (
    <div className="app-shell">
      <header className={`site-nav ${scrolled ? "nav-solid" : ""}`}>
        <a className="wordmark" href="#top" aria-label="Wanderly home">WANDERLY<span>.</span></a>
        <nav className={mobileMenuOpen ? "nav-links nav-open" : "nav-links"} aria-label="Main navigation">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setMobileMenuOpen(false)}>{link.label}</a>
          ))}
        </nav>
        <div className="nav-actions">
          <button type="button" className="profile-button" onClick={() => setModal("settings")} aria-label="Open profile and settings">
            <span className="profile-avatar">{profile.name.charAt(0).toUpperCase()}</span><ChevronDown size={14} />
          </button>
          <button type="button" className="mobile-menu-button" onClick={() => setMobileMenuOpen((open) => !open)} aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}>
            {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      <main id="top">
        <WindowSeatDepthHero onCreateTrip={() => startTrip()} />

        <section className="intro-section content-wrap" id="discover">
          <div className="intro-heading reveal-up">
            <span className="eyebrow"><span className="eyebrow-line" /> A world of possibility</span>
            <h2>Somewhere new<br /><em>is calling.</em></h2>
          </div>
          <div className="intro-note reveal-up">
            <p>There are places that change your pace, your perspective, the way you tell a story. Start with a feeling. We’ll help with the rest.</p>
            <a className="text-link" href="#inspiration">Find your somewhere <ArrowRight size={15} /></a>
          </div>
        </section>

        <section className="featured-section content-wrap" aria-label="Featured destination">
          <Photo src={places[0].image} alt="Colorful villages of the Amalfi Coast above the sea" className="featured-photo" />
          <div className="featured-card reveal-up">
            <span className="eyebrow">The Wanderly edit · 01</span>
            <h2>Amalfi,<br /><em>unhurried.</em></h2>
            <p>A little salt in your hair. Long lunches that turn into evening. The Amalfi Coast is best discovered with nowhere urgent to be.</p>
            <div className="featured-facts">
              <div><span>THE SWEET SPOT</span><strong>May — September</strong></div>
              <div><span>FROM / DAY</span><strong>$185 <small>USD</small></strong></div>
            </div>
            <button type="button" className="button button-forest" onClick={() => startTrip("Amalfi Coast")}>
              Explore this escape <ArrowUpRight size={16} />
            </button>
          </div>
          <span className="featured-side-note">POSITANO, ITALY <i>40°37'42.7"N 14°29'08.9"E</i></span>
        </section>

        <section className="journeys-section content-wrap" id="journeys">
          <div className="section-topline reveal-up">
            <div>
              <span className="eyebrow"><span className="eyebrow-line" /> Your world, in the making</span>
              <h2>My upcoming<br /><em>journeys.</em></h2>
            </div>
            <button type="button" className="button button-outline" onClick={() => startTrip()}><Plus size={16} /> Plan a journey</button>
          </div>

          {futureTrips.length ? (
            <div className="journeys-list">
              {futureTrips.map((trip, index) => {
                const countdown = getCountdown(trip.date);
                const progress = trip.checklist.length
                  ? Math.round((trip.checklist.filter((item) => item.done).length / trip.checklist.length) * 100)
                  : 0;
                return (
                  <motion.article
                    className="journey-row"
                    key={trip.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
                    whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.18 }}
                    transition={{ duration: 0.65, delay: index * 0.08 }}
                  >
                    <Photo src={trip.image} alt={`${trip.destination}, ${trip.country}`} className="journey-photo" />
                    <div className="journey-main">
                      <span className="eyebrow">{trip.country} <span className="small-separator">/</span> {trip.days} days</span>
                      <h3>{trip.destination}</h3>
                      <p className="departure-date"><MapPin size={13} /> {formatDate(trip.date)} <span>·</span> {countdown > 0 ? `${countdown} days to go` : countdown === 0 ? "Your journey begins today" : "In progress"}</p>
                    </div>
                    <div className="journey-budget">
                      <div className="budget-label"><span>PREP CHECKLIST</span><span>{progress}% <i>ready</i></span></div>
                      <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
                    </div>
                    <button type="button" className="circle-arrow" onClick={() => openTrip(trip.id)} aria-label={`View ${trip.destination} itinerary`}><ArrowUpRight size={19} /></button>
                  </motion.article>
                );
              })}
            </div>
          ) : (
            <div className="empty-journey">
              <div className="empty-sun"><Compass size={28} strokeWidth={1.2} /></div>
              <div><span className="eyebrow">Your next chapter is unwritten</span><h3>No journeys on the horizon. Yet.</h3><p>Every great story starts with a place. Pick one and we’ll help you take it from daydream to departure.</p></div>
              <button type="button" className="button button-forest" onClick={() => startTrip()}>Dream something up <ArrowRight size={16} /></button>
            </div>
          )}
        </section>

        <section className="inspiration-section" id="inspiration">
          <div className="inspiration-heading content-wrap">
            <span className="eyebrow"><span className="eyebrow-line" /> Notes from elsewhere</span>
            <h2>Places that deserve<br />a place <em>on your map.</em></h2>
            <p>{wishlist.length ? `Saved for later: ${wishlist.join(", ")}` : "For the first light, the last ferry, and all the in-between."}</p>
          </div>
          <div className="inspiration-grid content-wrap">
            {places.map((place, index) => {
              const isSaved = wishlist.includes(place.name);
              return (
                <motion.article
                  className={`inspiration-card ${place.size}`}
                  key={place.name}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
                  whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.55, delay: (index % 2) * 0.09 }}
                >
                  <Photo src={place.image} alt={`${place.name}, ${place.country}`} className="inspiration-photo" />
                  <div className="inspiration-shade" />
                  <button type="button" className={`save-place ${isSaved ? "is-saved" : ""}`} onClick={() => toggleWishlist(place.name)} aria-label={isSaved ? `Remove ${place.name} from wishlist` : `Save ${place.name} to wishlist`}>
                    <Bookmark size={16} fill={isSaved ? "currentColor" : "none"} />
                  </button>
                  <div className="inspiration-card-copy">
                    <span className="eyebrow">{place.country}</span>
                    <h3>{place.name}</h3>
                    <p className="place-note">{place.note}</p>
                    <div className="place-hover-detail"><span>BEST TIME</span> {place.season} <span className="place-dot">·</span> <span>FROM</span> {place.budget} / day</div>
                    <button type="button" className="place-plan-link" onClick={() => startTrip(place.name)}>Plan this escape <ArrowUpRight size={14} /></button>
                  </div>
                  <span className="inspiration-index">0{index + 1}</span>
                </motion.article>
              );
            })}
          </div>
        </section>

        <section className="trip-tools-section content-wrap">
          <div className="section-topline tools-title">
            <div>
              <span className="eyebrow"><span className="eyebrow-line" /> The details, beautifully sorted</span>
              <h2>A little less planning.<br /><em>A lot more living.</em></h2>
            </div>
            <p>Keep the important things close, so you can stay present for the good bits.</p>
          </div>
          <div className="tools-grid">
            <article className="tool-panel itinerary-panel" id="itinerary">
              <div className="tool-icon"><Compass size={18} /></div>
              <div className="tool-panel-heading"><span className="eyebrow">The days ahead</span><h3>Itinerary</h3></div>
              {futureTrips[0] ? (
                <>
                  <p className="tool-context">{futureTrips[0].destination} · {futureTrips[0].days} days</p>
                  <div className="mini-itinerary">
                    {futureTrips[0].itinerary.slice(0, 2).map((item) => <div key={item.id}><span>{item.time}</span><strong>{item.title}</strong></div>)}
                    {!futureTrips[0].itinerary.length && <div className="quiet-note">Add a first little plan to get started.</div>}
                  </div>
                  <button type="button" className="text-link" onClick={() => openTrip(futureTrips[0].id, "itinerary")}>View full itinerary <ArrowRight size={14} /></button>
                </>
              ) : <button type="button" className="text-link" onClick={() => startTrip()}>Begin a new itinerary <ArrowRight size={14} /></button>}
            </article>
            <article className="tool-panel budget-panel" id="budget">
              <div className="tool-icon"><Wallet size={18} /></div>
              <div className="tool-panel-heading"><span className="eyebrow">Money well travelled</span><h3>Budget & expenses</h3></div>
              <div className="budget-summary"><span>Across your journeys</span><strong>${totalSpent.toLocaleString()} <small>spent</small></strong></div>
              <div className="expense-bar"><span style={{ width: `${totalBudget ? Math.min(100, totalSpent / totalBudget * 100) : 0}%` }} /></div>
              <p className="tool-context">of ${totalBudget.toLocaleString()} planned</p>
              {!!futureTrips[0]?.expenses.length && <div className="expense-snippet">
                {futureTrips[0].expenses.slice(-2).reverse().map((expense) => <div key={expense.id}>
                  <span>{expense.title}</span>
                  <strong>${expense.amount.toLocaleString()} <button type="button" onClick={() => removeExpense(futureTrips[0].id, expense.id)} aria-label={`Remove ${expense.title}`}><X size={12} /></button></strong>
                </div>)}
              </div>}
              <button type="button" className="text-link" onClick={() => trips.length ? setModal("expense") : startTrip()}>{trips.length ? "Add an expense" : "Plan a trip first"} <ArrowRight size={14} /></button>
            </article>
            <article className="tool-panel booking-panel">
              <div className="tool-icon"><CreditCard size={18} /></div>
              <div className="tool-panel-heading"><span className="eyebrow">Tucked away, all together</span><h3>Bookings</h3></div>
              {futureTrips[0] ? (
                <>
                  <p className="tool-context">{futureTrips[0].bookings.length} saved for {futureTrips[0].destination}</p>
                  <div className="booking-snippet">{futureTrips[0].bookings.slice(0, 2).map((booking) => <span key={booking.id}>{booking.title}</span>)}</div>
                  <button type="button" className="text-link" onClick={() => openTrip(futureTrips[0].id, "bookings")}>Manage bookings <ArrowRight size={14} /></button>
                </>
              ) : <button type="button" className="text-link" onClick={() => startTrip()}>Plan a journey <ArrowRight size={14} /></button>}
            </article>
          </div>
          <div className="checklist-strip">
            <div className="checklist-mark"><Check size={18} /></div>
            <div><span className="eyebrow">Before you go</span><h3>Little things, taken care of.</h3></div>
            <p>Passport, packing, the tiny details that make a big difference.</p>
            {futureTrips[0] && <button type="button" className="text-link" onClick={() => openTrip(futureTrips[0].id, "checklist")}>Open checklist <ArrowRight size={14} /></button>}
          </div>
        </section>

        <section className="closing-section">
          <div className="closing-image" />
          <div className="closing-overlay" />
          <div className="closing-copy content-wrap">
            <span className="eyebrow"><Sparkles size={13} /> The world is still wonderfully wide</span>
            <h2>Make room<br /><em>for somewhere.</em></h2>
            <button type="button" className="button button-ivory" onClick={() => startTrip()}>Plan your next escape <ArrowUpRight size={16} /></button>
          </div>
          <div className="closing-caption">A QUIETER KIND OF GETAWAY <span>— WANDERLY JOURNAL, VOL. 01</span></div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="wordmark" href="#top">WANDERLY<span>.</span></a>
        <p>For the places that stay with you.</p>
        <a href="#top" className="back-top">Back to the beginning <ArrowDownRight size={15} /></a>
      </footer>

      <Dialog open={modal === "create"} title="Where to next?" onClose={() => setModal(null)}>
        <form className="dialog-form" onSubmit={createTrip}>
          <label>Destination<input name="destination" placeholder="e.g. Amalfi Coast" list="destination-options" required autoFocus defaultValue={destinationDraft} /></label>
          <datalist id="destination-options">{places.map((place) => <option key={place.name} value={place.name} />)}</datalist>
          <label>Country<input name="country" placeholder="e.g. Italy" defaultValue={draftPlace?.country ?? ""} /></label>
          <div className="form-row">
            <label>Departure<input name="date" type="date" min={daysFromToday(0)} required defaultValue={daysFromToday(30)} /></label>
            <label>How long?<span className="input-suffix"><input name="days" type="number" min="1" max="90" defaultValue="7" required /><i>days</i></span></label>
          </div>
          <label>Trip budget <span className="input-suffix"><span className="currency-prefix">$</span><input name="budget" type="number" min="0" placeholder="2,000" /><i>USD</i></span></label>
          <button className="button button-forest form-submit" type="submit">Create this journey <ArrowUpRight size={16} /></button>
          <p className="form-footnote">Your plans stay yours — saved right here on this device.</p>
        </form>
      </Dialog>

      <Dialog open={modal === "trip" && Boolean(activeTrip)} title={activeTrip ? `${activeTrip.destination}, ${activeTrip.country}` : "Your journey"} onClose={() => setModal(null)}>
        {activeTrip && (
          <div className="trip-dialog-content">
            <div className="trip-dialog-cover"><Photo src={activeTrip.image} alt={`${activeTrip.destination} landscape`} /><div><span className="eyebrow">{formatDate(activeTrip.date)} · {activeTrip.days} days</span><p>{getCountdown(activeTrip.date) > 0 ? `${getCountdown(activeTrip.date)} days until take-off` : "A journey worth remembering"}</p></div></div>
            <div className="trip-tabs" role="tablist">
              {(["itinerary", "bookings", "checklist"] as const).map((tab) => <button type="button" role="tab" aria-selected={tripTab === tab} className={tripTab === tab ? "trip-tab active" : "trip-tab"} key={tab} onClick={() => setTripTab(tab)}>{tab}</button>)}
            </div>
            {tripTab === "itinerary" && <div className="dialog-list">
              {activeTrip.itinerary.map((item) => <div className="dialog-list-row" key={item.id}><span className="timeline-time">{item.time}</span><div><strong>{item.title}</strong><p>{item.note}</p></div><button type="button" className="remove-row-button" onClick={() => removeItineraryItem(item.id)} aria-label={`Remove ${item.title}`}><Trash2 size={13} /></button></div>)}
              {!activeTrip.itinerary.length && <div className="quiet-note">No plans here just yet. Leave space for a little spontaneity.</div>}
              <form className="inline-itinerary-form" onSubmit={addItineraryItem}>
                <input name="time" type="time" aria-label="Time" defaultValue="09:00" required />
                <input name="title" placeholder="A place or moment" aria-label="Itinerary activity" required />
                <input name="note" placeholder="A little note (optional)" aria-label="Note" />
                <button type="submit" className="icon-button" aria-label="Add itinerary item"><Plus size={18} /></button>
              </form>
            </div>}
            {tripTab === "bookings" && <div className="dialog-list">
              {activeTrip.bookings.map((booking) => <div className="booking-row" key={booking.id}><CreditCard size={16} /><div><strong>{booking.title}</strong><p>{booking.detail}</p></div><button type="button" className="remove-row-button" onClick={() => removeBooking(booking.id)} aria-label={`Remove ${booking.title}`}><Trash2 size={13} /></button></div>)}
              {!activeTrip.bookings.length && <div className="quiet-note">No bookings saved. Keep flights, stays and little reservations together here.</div>}
              <form className="inline-add-form" onSubmit={addBooking}><input name="title" placeholder="Booking name" required /><input name="detail" placeholder="Confirmation or time" /><button type="submit" className="icon-button" aria-label="Save booking"><Plus size={18} /></button></form>
            </div>}
            {tripTab === "checklist" && <div className="dialog-list checklist-items">
              {activeTrip.checklist.map((item) => <button type="button" key={item.id} className={`checklist-item ${item.done ? "checked" : ""}`} onClick={() => toggleChecklistItem(item.id)}><span className="checkbox">{item.done && <Check size={13} />}</span><span>{item.label}</span></button>)}
              {!activeTrip.checklist.length && <div className="quiet-note">Nothing to pack yet — add a few essentials before you go.</div>}
            </div>}
            <div className="trip-dialog-footer"><span><CircleHelp size={14} /> Your journey is saved on this device</span><button type="button" className="delete-trip" onClick={deleteTrip}>Remove journey</button></div>
          </div>
        )}
      </Dialog>

      <Dialog open={modal === "expense"} title="Keep the little costs in view." onClose={() => setModal(null)}>
        <form className="dialog-form" onSubmit={addExpense}>
          <label>Which journey?
            <select name="tripId" required defaultValue={trips[0]?.id}>{trips.map((trip) => <option key={trip.id} value={trip.id}>{trip.destination}</option>)}</select>
          </label>
          <label>What was it for?<input name="title" placeholder="A very good lunch" required autoFocus /></label>
          <label>Amount <span className="input-suffix"><span className="currency-prefix">$</span><input name="amount" type="number" min="0.01" step="0.01" placeholder="24.00" required /><i>USD</i></span></label>
          <button className="button button-forest form-submit" type="submit">Save expense <ArrowUpRight size={16} /></button>
        </form>
      </Dialog>

      <Dialog open={modal === "settings"} title="Your corner of the world." onClose={() => setModal(null)}>
        <form className="dialog-form" onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          setProfile({ name: String(formData.get("name")).trim() || "Traveller", email: String(formData.get("email")).trim() });
          setModal(null);
          setNotice("Your profile is up to date.");
        }}>
          <div className="settings-avatar"><span className="profile-avatar">{profile.name.charAt(0).toUpperCase()}</span><div><strong>{profile.name}</strong><p>A traveller with places to be.</p></div></div>
          <label>Your name<input name="name" defaultValue={profile.name} required /></label>
          <label>Email address<input name="email" type="email" defaultValue={profile.email} /></label>
          <button className="button button-forest form-submit" type="submit"><Settings size={15} /> Save your details</button>
          <p className="form-footnote">Your preferences and journeys are stored locally in this browser.</p>
        </form>
      </Dialog>

      <AnimatePresence>
        {storageWarning && <motion.div className="storage-warning" initial={{ y: -16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }} role="status">{storageWarning}</motion.div>}
        {notice && <motion.div className="toast-notice" initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 18, opacity: 0 }} role="status"><Check size={15} /> {notice}</motion.div>}
      </AnimatePresence>
    </div>
  );
}
