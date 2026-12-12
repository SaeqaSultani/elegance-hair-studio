import { photo } from './types'

export function GallerySection() {
  return <section className="gallery section-cream"><div className="section-heading"><div><p className="eyebrow">A glimpse inside</p><h2>The art of<br /><em>Elegance.</em></h2></div><p>Made with care. Worn with confidence.</p></div><div className="gallery-grid"><figure className="gallery-tall"><img src={photo('photo-1524250502761-1ac6f2e30d43')} alt="Long, softly styled hair" loading="lazy" /><figcaption>The art of movement</figcaption></figure><figure><img src={photo('photo-1519699047748-de8e457a634e')} alt="Editorial beauty portrait" loading="lazy" /><figcaption>Quiet confidence</figcaption></figure><figure><img src={photo('photo-1595476108010-b4d1f102b1b1')} alt="Salon styling in progress" loading="lazy" /><figcaption>Considered craft</figcaption></figure></div></section>
}
