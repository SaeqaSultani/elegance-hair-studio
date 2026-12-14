
import { Arrow, Brand } from "./HomeShared";
import type { ApiState, Settings } from "./types";
import { navLinks } from "./types";
import { Link } from "react-router";
import { useAuth } from "../../context/AuthContext";

type Props = {
  settings: ApiState<Settings>;
  apiConfigured: boolean;
  year: number;
};

export function HomeFooter({ settings, apiConfigured, year }: Props) {
  const salon = settings.data[0];

  const { user, status } = useAuth();

  const bookingPath =
    status === "loading" || !user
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
            : "Book appointment";

  return (
    <footer className="footer" id="contact">
      <div className="footer-main">
        <div className="footer-brand">
          <Brand light />
          <p>
            A thoughtful approach to hair,
            <br />
            beauty, and the art of feeling like you.
          </p>

          <div className="socials">
            {salon?.instagram && (
              <a href={salon.instagram} target="_blank" rel="noreferrer">
                Instagram <Arrow />
              </a>
            )}

            {salon?.facebook && (
              <a href={salon.facebook} target="_blank" rel="noreferrer">
                Facebook <Arrow />
              </a>
            )}
          </div>
        </div>

        <div className="footer-nav">
          <p className="footer-label">Explore</p>

          {navLinks.map(({ label, href }) => (
            <a key={label} href={href}>
              {label}
            </a>
          ))}

          <Link to="/login">Login</Link>
        </div>

        <div className="footer-contact">
          <p className="footer-label">Find us</p>

          {apiConfigured ? (
            settings.loading ? (
              <p className="footer-muted">Loading studio details…</p>
            ) : settings.error ? (
              <p className="footer-muted">
                Studio details are temporarily unavailable.
              </p>
            ) : salon ? (
              <>
                {salon.address && <p>{salon.address}</p>}
                {salon.phone && (
                  <a href={`tel:${salon.phone}`}>{salon.phone}</a>
                )}
                {salon.email && (
                  <a href={`mailto:${salon.email}`}>{salon.email}</a>
                )}
              </>
            ) : (
              <p className="footer-muted">
                Studio details will be shared here soon.
              </p>
            )
          ) : (
            <p className="footer-muted">
              Visit us in person to begin your experience.
            </p>
          )}
        </div>

        <div className="footer-cta">
          <p className="footer-label">A little time for you</p>
          <p>We look forward to welcoming you.</p>

          <Link className="button button-outline" to={bookingPath}>
            {bookingLabel} <Arrow />
          </Link>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {year} Elegance Hair Studio</span>
        <span>Beauty begins with Elegance.</span>
        <a href="#home">Back to top ↑</a>
      </div>
    </footer>
  );
}
