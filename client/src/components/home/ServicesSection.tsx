import { useState } from 'react'
import serviceImageFallback from '../../assets/hero-elegance.jpg'
import type { ApiState, Service } from './types'
import { photo } from './types'
import { Arrow, LoadingCards } from './HomeShared'
import { Link } from "react-router";
import { Clock,DollarSign } from "lucide-react";
import { useAuth } from "../../context/AuthContext";


type Props = { services: ApiState<Service>; apiConfigured: boolean }

function ServiceActionLink({
  customerLabel,
}: {
  customerLabel: string;
}) {
  const { user, status } = useAuth();

  const path =
    status === "loading" || !user
      ? "/login"
      : user.role === "ADMIN"
        ? "/admin/dashboard"
        : user.role === "STAFF"
          ? "/staff/dashboard"
          : "/book-appointment";

  const label =
    status === "loading"
      ? "Loading..."
      : !user
        ? "Login to Book"
        : user.role === "ADMIN"
          ? "Admin Dashboard"
          : user.role === "STAFF"
            ? "Staff Dashboard"
            : customerLabel;

  return (
    <Link to={path}>
      {label} <Arrow />
    </Link>
  );
}

function ServiceCard({ item, index }:
  { item: Service; index: number }) {
  const fallbackImages = ['photo-1522337360788-8b13dee7a37e', 'photo-1560869713-da86a9ecf5c4', 'photo-1521590832167-7bcbfaa6381f']
  return <article className="service-card"><div className="service-image-wrap"><SafeServiceImage src={item.imageUrl ?? item.image ?? photo(fallbackImages[index % fallbackImages.length])} alt={item.name ?? item.title ?? 'Salon service'} /></div><div className="service-info"><div><h3>{item.name ?? item.title ?? 'Signature service'}</h3><p>{item.description ?? ''}</p></div>
  
  <div className="service-meta">
  {item.price != null && (
    <span className="service-price">
      <DollarSign size={17} strokeWidth={2}/>
      {item.price}
    </span>
  )}

  {item.durationMinutes != null && (
    <span className="service-duration">
      <Clock size={15} strokeWidth={1.8} />
      {item.durationMinutes} min
    </span>
  )}
</div>
  
<ServiceActionLink customerLabel="Book this service" />
</div></article>
}





function CuratedCard({ title, text, image, alt }:
  { title: string; text: string; image: string; alt: string }) {
  return <article className="service-card"><div className="service-image-wrap"><SafeServiceImage src={photo(image)} alt={alt} /></div><div className="service-info"><div><h3>{title}</h3><p>{text}</p></div>
  <ServiceActionLink customerLabel="Discover the experience" /></div></article>
}

function SafeServiceImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false)
  return <img src={failed ? serviceImageFallback : src} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} />
}

export function ServicesSection({ services, apiConfigured }: Props) {
  const serviceContent = apiConfigured
    ? services.loading ? <LoadingCards />
      : services.error ? <p className="api-message">Our service menu is momentarily unavailable. Please contact the studio for details.</p>
        : services.data.length ? services.data.map((item, index) => <ServiceCard key={item.id ?? item.name ?? index} item={item} index={index} />)
          : <p className="api-message">Our signature service menu is being prepared. Please check back soon.</p>
    : <>
      <CuratedCard title="Considered care" text="A personalized consultation to discover what makes your hair feel like you." image="photo-1522337360788-8b13dee7a37e" alt="Hair being styled in the salon" />
      <CuratedCard title="Colour & craft" text="Dimensional colour and thoughtful artistry, tailored to your individuality." image="photo-1560869713-da86a9ecf5c4" alt="Glossy, beautifully styled hair" />
      <CuratedCard title="The finishing touch" text="Polished styling for everyday confidence and the moments that matter." image="photo-1521590832167-7bcbfaa6381f" alt="Quiet details of a refined salon" />
    </>

  return <section className="services section-cream" id="services">
    <div className="section-heading"><div><p className="eyebrow">Curated treatments</p><h2>Discover our<br /><em>signature services.</em></h2></div><p>Thoughtful rituals. Artful hands.<br />A look that feels entirely your own.</p></div>
    <div className="service-grid">{serviceContent}</div><div className="center-link"><a className="text-link" href="#booking">View all services <Arrow /></a></div>
  </section>
}
