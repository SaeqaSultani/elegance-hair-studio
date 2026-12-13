export type ManagedService = {
  id: string;
  name: string;
  description: string | null;
  price: string | number;
  durationMinutes: number;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ServicePayload = {
  name: string;
  description?: string;
  price: number;
  durationMinutes: number;
  imageUrl?: string;
};
