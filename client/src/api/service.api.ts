
import api from "./axios";
import { unwrapApiData } from "./api-response";
import type { Service } from "../components/home/types";

export async function getServices(): Promise<Service[]> {
  const response = await api.get<unknown>("/services");

  const data = unwrapApiData<unknown>(response.data);

  if (!Array.isArray(data)) {
    throw new Error("Invalid services response");
  }

  return data as Service[];
}
