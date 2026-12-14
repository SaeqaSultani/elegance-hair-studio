import heroImage from '../../assets/hero-elegance.jpg'
import { Arrow } from './HomeShared'
import { Link } from "react-router";
import { useAuth } from "../../context/AuthContext";

export function HeroSection() {
  const { user, status } = useAuth();

  const bookingPath =
    status === "loading"
      ? "/login"
      : !user
        ? "/login"
        : user.role === "ADMIN"
          ? "/admin/dashboard"
          : user.role === "STAFF"
            ? "/staff/dashboard"
            : "/book-appointment";

  const bookingLabel =
    status === "loading"
      ? "Loading..."
      : !user
        ? "Login to Book"
        : user.role === "ADMIN"
          ? "Admin Dashboard"
          : user.role === "STAFF"
            ? "Staff Dashboard"
            : "Book your appointment";

  return ( <section className="hero" id="home">
    <img className="hero-image" src={heroImage} alt="A model with glossy, styled hair in a warm luxury salon" fetchPriority="high" decoding="async" /><div className="hero-shade" />
    <div className="hero-content page-wrap"><p className="eyebrow"><span /> Discover the art of luxury hair</p>
      <h1>Beauty begins<br />with <em>Elegance.</em></h1><div className="ornament"><span /><b>✧</b><span /></div>
      <p className="hero-lead">Discover your beauty. Experience the art of exceptional hair care, personalized just for you.</p>
      <div className="hero-actions">
        <Link className="button button-gold" to={bookingPath}>
          {bookingLabel}
        </Link>
        <a className="button button-ghost" href="#services">
          Explore our services <Arrow />
        </a>
      </div>
    </div>
    <div className="hero-caption"><span>01 / 04</span><span>THE ELEGANCE EXPERIENCE</span></div>
    <a className="scroll-cue" href="#intro" aria-label="Scroll to discover"><span />Scroll to discover</a>
  </section>
  )
}
