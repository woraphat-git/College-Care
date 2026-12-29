import { apiClient } from './ticketService';

export type CategoryIconKey =
  | 'monitor'
  | 'wifi'
  | 'printer'
  | 'code'
  | 'projector'
  | 'more';

export interface CategoryItem {
  id: string;
  name: string;
  description: string;
  icon: CategoryIconKey;
  isActive: boolean;
  createdAt?: string;
}

export interface CategoryInput {
  name: string;
  description: string;
  icon: CategoryIconKey;
  isActive: boolean;
}

export interface BuildingItem {
  id: string;
  name: string;
  roomCount: number;
  isActive: boolean;
  imageUrl?: string;
  description?: string;
}

export interface BuildingInput {
  name: string;
  isActive: boolean;
  description?: string;
}

export interface RoomItem {
  id: string;
  buildingId: string;
  buildingName?: string;
  name: string;
  floor?: string;
  isActive: boolean;
}

export interface RoomInput {
  buildingId: string;
  name: string;
  floor?: string;
  isActive: boolean;
}

/* ==================== Categories API ==================== */

export const getCategories = () =>
  apiClient.get<CategoryItem[]>('/admin/categories');

export const createCategory = (payload: CategoryInput) =>
  apiClient.post<CategoryItem>('/admin/categories', payload);

export const updateCategory = (id: string, payload: CategoryInput) =>
  apiClient.put<CategoryItem>(`/admin/categories/${id}`, payload);

export const deleteCategory = (id: string) =>
  apiClient.delete(`/admin/categories/${id}`);

/* ==================== Locations API ==================== */

export const getBuildings = () =>
  apiClient.get<BuildingItem[]>('/admin/locations/buildings');

export const createBuilding = (payload: BuildingInput) =>
  apiClient.post<BuildingItem>('/admin/locations/buildings', payload);

export const updateBuilding = (id: string, payload: BuildingInput) =>
  apiClient.put<BuildingItem>(`/admin/locations/buildings/${id}`, payload);

export const deleteBuilding = (id: string) =>
  apiClient.delete(`/admin/locations/buildings/${id}`);

export const getRooms = (buildingId?: string) =>
  apiClient.get<RoomItem[]>('/admin/locations/rooms', {
    params: buildingId ? { buildingId } : undefined,
  });

export const createRoom = (payload: RoomInput) =>
  apiClient.post<RoomItem>('/admin/locations/rooms', payload);

export const updateRoom = (id: string, payload: RoomInput) =>
  apiClient.put<RoomItem>(`/admin/locations/rooms/${id}`, payload);

export const deleteRoom = (id: string) =>
  apiClient.delete(`/admin/locations/rooms/${id}`);
