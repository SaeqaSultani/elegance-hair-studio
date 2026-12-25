export type ManagedStaff = {
  id: string;
  userId: string;
  bio: string | null;
  profileImage: string | null;
  isActive: boolean;
  user: {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
    isActive: boolean;
  };
  staffServices: {
    staffId: string;
    serviceId: string;
    service: {
      id: string;
      name: string;
      isActive: boolean;
    };
  }[];
};

export type CreateAdminStaffPayload = {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  bio?: string;
  profileImage?: string;
  serviceIds: string[];
};

export type UpdateAdminStaffPayload = {
  fullName?: string;
  phone?: string;
  bio?: string;
  profileImage?: string;
  serviceIds?: string[];
};