
import api from "./axios";
import { unwrapApiData } from "./api-response";
import type { Settings } from "../components/home/types";

export async function getSalonSettings(): Promise<Settings> {
  const response = await api.get<unknown>("/salon-settings");

  const data = unwrapApiData<unknown>(response.data);

  if (
    data === null ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    throw new Error("Invalid salon settings response");
  }

  return data as Settings;
}
