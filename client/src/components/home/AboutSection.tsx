import { photo } from './types'
import { Arrow } from './HomeShared'

export function AboutSection() {
  return <section className="about section-tonal" id="about"><div className="about-photo"><img src={photo('photo-1600948836101-f9ffda59d250', 1200)} alt="Beautifully designed hair studio interior" loading="lazy" /><span className="photo-label">A SPACE TO UNWIND</span></div><div className="about-copy"><p className="eyebrow">Our philosophy</p><h2>Where beauty<br />meets <em>artistry.</em></h2><p>More than a salon, Elegance Hair Studio is a destination for confidence, beauty, and self-expression. Our commitment is to provide exceptional hair care in a refined and welcoming environment.</p><a className="text-link" href="#contact">Discover our story <Arrow /></a><span className="about-index">E / 01</span></div></section>
}
