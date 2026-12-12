import { Arrow } from './HomeShared'

export function BookingSection({ phone }: { phone?: string }) {
  return <section className="booking" id="booking"><div className="booking-glow" /><div className="booking-content"><p className="eyebrow">Your moment awaits</p><h2>Your beauty<br />deserves the <em>best.</em></h2><p>Take the first step toward your next beautiful look. Reserve your personalized salon experience today.</p><a className="button button-gold" href={phone ? `tel:${phone}` : '#contact'}>Book your appointment <Arrow /></a></div><span className="booking-ornament">E</span></section>
}
