import axios from 'axios';
import type { Supplier } from '../features/suppliers/types';

/**
 * Axios client pointed at the mock API. The data is a static JSON file served
 * from /public, so the app runs on GitHub Pages with no backend. Swapping in a
 * real API only means changing baseURL.
 */
export const apiClient = axios.create({
  baseURL: `${import.meta.env.BASE_URL}data`,
  timeout: 10_000,
});

export async function fetchSuppliers(signal?: AbortSignal): Promise<Supplier[]> {
  const { data } = await apiClient.get<Supplier[]>('/suppliers.json', { signal });
  return data;
}
