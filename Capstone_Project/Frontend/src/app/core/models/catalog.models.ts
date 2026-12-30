export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  active: boolean;
  createdAt: string;
}

export interface CategoryPayload {
  name: string;
  description?: string;
  imageUrl?: string;
  active?: boolean;
}

export type ProductUnit = 'KG' | 'QUINTAL' | 'GRAM' | 'LITRE' | 'DOZEN' | 'CRATE';

export interface Product {
  id: number;
  farmerId: number;
  farmerName: string;
  categoryId: number;
  categoryName: string;
  name: string;
  sku: string;
  description: string;
  unit: ProductUnit;
  unitPrice: number;
  currency: string;
  originState: string;
  originDistrict: string | null;
  harvestDate: string | null;
  imageUrl: string | null;
  organic: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductPayload {
  categoryId: number;
  name: string;
  description: string;
  unit: ProductUnit;
  unitPrice: number;
  originState: string;
  originDistrict?: string;
  harvestDate?: string | null;
  imageUrl?: string;
  organic: boolean;
  initialStock?: number;
  lowStockThreshold?: number;
}

export interface PagedResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface InventoryItem {
  id: number;
  productId: number;
  farmerId: number;
  productName: string;
  availableQty: number;
  reservedQty: number;
  lowStockThreshold: number;
  lowStock: boolean;
  inStock: boolean;
  updatedAt: string;
}

export interface StockMovement {
  id: number;
  movementType: 'RESTOCK' | 'ADJUSTMENT' | 'RESERVE' | 'RELEASE' | 'SALE';
  quantityDelta: number;
  referenceId: string | null;
  note: string | null;
  createdAt: string;
}
