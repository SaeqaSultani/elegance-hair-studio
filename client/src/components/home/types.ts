export type ApiState<T> = { data: T[]; loading: boolean; error: boolean }
export type Service = {
  id?: string;
  name?: string;
  title?: string;
  description?: string;
  image?: string | null;
  imageUrl?: string | null;
  price?: string | number;
  duration?: string;
  durationMinutes?: number;
  isActive?: boolean;
};

export type Stylist = {
  id: string;
  bio?: string | null;
  profileImage?: string | null;
  isActive: boolean;

  user: {
    id: string;
    fullName: string;
    phone?: string | null;
  };

  staffServices: {
    service: {
      id: string;
      name: string;
      description?: string;
      price?: string | number;
      durationMinutes?: number;
    };
  }[];
};
export type Settings = {
  salonName?: string;
  name?: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  timezone?: string;
  currency?: string;
  cancellationPolicy?: string | null;
  instagram?: string;
  facebook?: string;
};
export type NavLink = { label: string; href: string }

export const navLinks: NavLink[] = [
  { label: 'Home', href: '#home' },
  { label: 'Services', href: '#services' },
  { label: 'About', href: '#about' },
  { label: 'Our stylists', href: '#stylists' },
  { label: 'Contact', href: '#contact' },
]

export const photo = (id: string, width = 1000) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`
