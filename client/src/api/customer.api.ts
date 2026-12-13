import api from "./axios";
import type { AdminCustomer } from "../types/customer";

type AdminCustomersResponse = {
  success: boolean;
  data: AdminCustomer[];
};

type CustomerActionResponse = {
  success: boolean;
  message: string;
};

export async function getAdminCustomers(): Promise<AdminCustomer[]> {
  const response = await api.get<AdminCustomersResponse>("/users");

  if (!response.data.success || !Array.isArray(response.data.data)) {
    throw new Error("Invalid admin customers response");
  }

  return response.data.data;
}

export async function setAdminCustomerActive(
  customerId: string,
  isActive: boolean
): Promise<void> {
  const action = isActive ? "activate" : "deactivate";
  const response = await api.patch<CustomerActionResponse>(
    `/users/${customerId}/${action}`
  );

  if (!response.data.success) {
    throw new Error(`Failed to ${action} customer`);
  }
}
