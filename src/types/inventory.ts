export interface InventoryItem {
  barcode: string;
  manufacturer: string;
  type: string;
  volume: string;
  price: string;
  location: string;
  description: string | null;
}

export interface CreateInventoryInput {
  barcode: string;
  manufacturer: string;
  type: string;
  volume: string;
  price: string;
  location: string;
  description?: string;
}

export interface UpdateInventoryInput {
  manufacturer?: string;
  type?: string;
  volume?: string;
  price?: string;
  location?: string;
  description?: string;
}

export interface ApiResponse<T = unknown> {
  message?: string;
  data?: T;
  error?: string;
}

export type ItemType = 'Wine' | 'Liquor' | 'Other';

export const ITEM_TYPES: ItemType[] = ['Wine', 'Liquor', 'Other'];
