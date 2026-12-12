import { Link } from "react-router";
import { Arrow } from "./HomeShared";

export function BookingSection() {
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

        <Link className="button button-gold" to="/book-appointment">
          Book your appointment <Arrow />
        </Link>
      </div>

      <span className="booking-ornament">E</span>
    </section>
  );
}