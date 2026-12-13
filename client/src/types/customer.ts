export type AdminCustomer = {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: "CUSTOMER";
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};
