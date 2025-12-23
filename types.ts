
export enum ImportStatus {
  PENDING = 'pending',
  RUNNING = 'running',
  DONE = 'done',
  FAILED = 'failed'
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  unit: string;
  category: string;
  createdAt: string;
}

export interface Warehouse {
  id: string;
  name: string;
  location: string;
  code: string;
}

export interface StockLevel {
  productId: string;
  warehouseId: string;
  quantity: number;
}

export interface StockMovement {
  id: string;
  productId: string;
  warehouseId: string;
  change: number;
  type: 'purchase' | 'sale' | 'adjustment' | 'transfer' | 'import';
  reference: string;
  createdAt: string;
  createdBy: string;
}

export interface ImportJob {
  id: string;
  filename: string;
  status: ImportStatus;
  totalRows: number;
  processedRows: number;
  failedRows: number;
  errors: Array<{row: number, message: string}>;
  createdAt: string;
}

export type ViewType = 'dashboard' | 'inventory' | 'warehouses' | 'movements' | 'import-export';
