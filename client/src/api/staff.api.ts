
import api from "./axios";
import { unwrapApiData } from "./api-response";
import type { Stylist } from "../components/home/types";

export async function getStaff(): Promise<Stylist[]> {
  const response = await api.get<unknown>("/staff");

  const data = unwrapApiData<unknown>(response.data);

  if (!Array.isArray(data)) {
    throw new Error("Invalid staff response");
  }

  return data as Stylist[];
}
