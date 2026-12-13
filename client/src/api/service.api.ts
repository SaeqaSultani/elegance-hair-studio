
import api from "./axios";
import { unwrapApiData } from "./api-response";
import type { Service } from "../components/home/types";
import type { ManagedService, ServicePayload } from "../types/service";

export async function getServices(): Promise<Service[]> {
  const response = await api.get<unknown>("/services");

  const data = unwrapApiData<unknown>(response.data);

  if (!Array.isArray(data)) {
    throw new Error("Invalid services response");
  }

  return data as Service[];
}

type AdminServicesResponse = {
  success: boolean;
  count: number;
  data: ManagedService[];
};

type AdminServiceResponse = {
  success: boolean;
  message: string;
  data: ManagedService;
};

export async function getAdminServices(): Promise<ManagedService[]> {
  const response = await api.get<AdminServicesResponse>("/services/admin");

  if (!response.data.success || !Array.isArray(response.data.data)) {
    throw new Error("Invalid admin services response");
  }

  return response.data.data;
}

export async function createAdminService(
  payload: ServicePayload
): Promise<ManagedService> {
  const response = await api.post<AdminServiceResponse>(
    "/services",
    payload
  );

  if (!response.data.success || !response.data.data) {
    throw new Error("Failed to create service");
  }

  return response.data.data;
}

export async function updateAdminService(
  serviceId: string,
  payload: ServicePayload
): Promise<ManagedService> {
  const response = await api.put<AdminServiceResponse>(
    `/services/${serviceId}`,
    payload
  );

  if (!response.data.success || !response.data.data) {
    throw new Error("Failed to update service");
  }

  return response.data.data;
}

export async function setAdminServiceActive(
  serviceId: string,
  isActive: boolean
): Promise<ManagedService> {
  const action = isActive ? "activate" : "deactivate";
  const response = await api.patch<AdminServiceResponse>(
    `/services/${serviceId}/${action}`
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(`Failed to ${action} service`);
  }

  return response.data.data;
}
