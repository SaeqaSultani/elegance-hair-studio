
import { useEffect, useState } from "react";

import { AboutSection } from "../components/home/AboutSection";
import { BookingSection } from "../components/home/BookingSection";
import { GallerySection } from "../components/home/GallerySection";
import { HomeFooter } from "../components/home/HomeFooter";
import { HomeHeader } from "../components/home/HomeHeader";
import { HeroSection } from "../components/home/HeroSection";
import { IntroSection } from "../components/home/IntroSection";
import { ServicesSection } from "../components/home/ServicesSection";
import { StylistsSection } from "../components/home/StylistsSection";
import { ValuesSection } from "../components/home/ValuesSection";

import type {
  ApiState,
  Service,
  Settings,
  Stylist,
} from "../components/home/types";

import { useServices } from "../hooks/useServices";
import { useStaff } from "../hooks/useStaff";
import { useSalonSettings } from "../hooks/useSalonSettings";

import "./Home.css";

const apiConfigured = Boolean(
  import.meta.env.VITE_API_BASE_URL
);

const copyrightYear = new Date().getFullYear();

function Home() {
  const [scrolled, setScrolled] = useState(false);

  // Fetch services
  const servicesQuery = useServices();

  // Fetch staff
  const stylistsQuery = useStaff();

  // Fetch salon settings
  const settingsQuery = useSalonSettings();

  // Adapt query data to existing component props
  const services: ApiState<Service> = {
    data: servicesQuery.data ?? [],
    loading: servicesQuery.isLoading,
    error: servicesQuery.isError,
  };

  const stylists: ApiState<Stylist> = {
    data: stylistsQuery.data ?? [],
    loading: stylistsQuery.isLoading,
    error: stylistsQuery.isError,
  };

  const settings: ApiState<Settings> = {
    data: settingsQuery.data ? [settingsQuery.data] : [],
    loading: settingsQuery.isLoading,
    error: settingsQuery.isError,
  };

  // Navbar scroll effect
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };

    window.addEventListener("scroll", onScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      <HomeHeader scrolled={scrolled} />

      <main>
        <HeroSection />
        <IntroSection />

        <ServicesSection
          services={services}
          apiConfigured={apiConfigured}
        />

        <AboutSection />

        <StylistsSection
          stylists={stylists}
          apiConfigured={apiConfigured}
        />

        <ValuesSection />
        <GallerySection />

        <BookingSection
          phone={settings.data[0]?.phone}
        />
      </main>

      <HomeFooter
        settings={settings}
        apiConfigured={apiConfigured}
        year={copyrightYear}
      />
    </>
  );
}

export default Home;
