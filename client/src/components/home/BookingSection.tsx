
import { Link } from "react-router";
import { Arrow } from "./HomeShared";
import { useAuth } from "../../context/AuthContext";

export function BookingSection() {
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
            : "Book your appointment";

  return (
    <section className="booking" id="booking">
      <div className="booking-glow" />

      <div className="booking-content">
        <p className="eyebrow">Your moment awaits</p>

        <h2>
          Your beauty
          <br />
          deserves the <em>best.</em>
        </h2>

        <p>
          Take the first step toward your next beautiful look.
          Reserve your personalized salon experience today.
        </p>

        <Link className="button button-gold" to={bookingPath}>
          {bookingLabel} <Arrow />
        </Link>
      </div>

      <span className="booking-ornament">E</span>
    </section>
  );
}
