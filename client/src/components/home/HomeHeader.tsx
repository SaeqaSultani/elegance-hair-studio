import { useState } from "react";
import { Link } from "react-router";

import { Arrow, Brand } from "./HomeShared";
import { navLinks } from "./types";
import { useAuth } from "../../context/AuthContext";

export function HomeHeader({ scrolled }: { scrolled: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);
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

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="header-inner">
        <Brand light />

        <nav className="desktop-nav" aria-label="Main navigation">
          {navLinks.map(({ label, href }) => (
            <a key={label} href={href}>
              {label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <Link className="login-link" to="/login">
            Login
          </Link>

          <Link
            className="button button-outline header-book"
            to={bookingPath}
          >
            {bookingLabel} <Arrow />
          </Link>

          <button
            className={`menu-toggle ${menuOpen ? "active" : ""}`}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      <nav
        className={`mobile-nav ${menuOpen ? "open" : ""}`}
        aria-label="Mobile navigation"
      >
        {navLinks.map(({ label, href }) => (
          <a key={label} href={href} onClick={closeMenu}>
            {label}
            <Arrow />
          </a>
        ))}

        <Link to="/login" onClick={closeMenu}>
          Login <Arrow />
        </Link>

        <Link to={bookingPath} onClick={closeMenu}>
          {bookingLabel} <Arrow />
        </Link>
      </nav>
    </header>
  );
}