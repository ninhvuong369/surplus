
import { Product, Warehouse, StockLevel, StockMovement, ImportJob, ImportStatus } from '../types';

const STORAGE_KEY = 'WMS_DEMO_DATA';

interface DbSchema {
  products: Product[];
  warehouses: Warehouse[];
  stockLevels: StockLevel[];
  movements: StockMovement[];
  importJobs: ImportJob[];
}

const DEFAULT_DATA: DbSchema = {
  products: [
    { id: '1', sku: 'LAP-001', name: 'MacBook Air M2', description: 'Laptop Apple M2 8GB/256GB', unit: 'Cái', category: 'Laptop', createdAt: new Date().toISOString() },
    { id: '2', sku: 'IPH-014', name: 'iPhone 14 Pro', description: 'Deep Purple 128GB', unit: 'Cái', category: 'Phone', createdAt: new Date().toISOString() },
    { id: '3', sku: 'MSE-002', name: 'Magic Mouse 2', description: 'Chuột không dây Apple', unit: 'Cái', category: 'Phụ kiện', createdAt: new Date().toISOString() },
  ],
  warehouses: [
    { id: 'w1', name: 'Kho Hà Nội', location: 'Cầu Giấy, HN', code: 'KHN' },
    { id: 'w2', name: 'Kho TP.HCM', location: 'Quận 1, HCM', code: 'KHC' },
  ],
  stockLevels: [
    { productId: '1', warehouseId: 'w1', quantity: 50 },
    { productId: '1', warehouseId: 'w2', quantity: 30 },
    { productId: '2', warehouseId: 'w1', quantity: 100 },
  ],
  movements: [
    { id: 'm1', productId: '1', warehouseId: 'w1', change: 50, type: 'purchase', reference: 'PO-001', createdAt: new Date().toISOString(), createdBy: 'Admin' },
  ],
  importJobs: []
};

export const getDb = (): DbSchema => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : DEFAULT_DATA;
};

export const saveDb = (data: DbSchema) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const updateStock = (productId: string, warehouseId: string, change: number, type: StockMovement['type'], reference: string) => {
  const db = getDb();
  
  // Update stock levels
  const existingLevelIndex = db.stockLevels.findIndex(s => s.productId === productId && s.warehouseId === warehouseId);
  if (existingLevelIndex > -1) {
    db.stockLevels[existingLevelIndex].quantity += change;
  } else {
    db.stockLevels.push({ productId, warehouseId, quantity: change });
  }

  // Log movement
  const newMovement: StockMovement = {
    id: `m-${Date.now()}-${Math.random()}`,
    productId,
    warehouseId,
    change,
    type,
    reference,
    createdAt: new Date().toISOString(),
    createdBy: 'System'
  };
  db.movements.unshift(newMovement);

  saveDb(db);
};

export const addImportJob = (filename: string, totalRows: number): string => {
  const db = getDb();
  const id = `job-${Date.now()}`;
  const newJob: ImportJob = {
    id,
    filename,
    status: ImportStatus.PENDING,
    totalRows,
    processedRows: 0,
    failedRows: 0,
    errors: [],
    createdAt: new Date().toISOString()
  };
  db.importJobs.unshift(newJob);
  saveDb(db);
  return id;
};

export const updateImportProgress = (jobId: string, updates: Partial<ImportJob>) => {
  const db = getDb();
  const index = db.importJobs.findIndex(j => j.id === jobId);
  if (index > -1) {
    db.importJobs[index] = { ...db.importJobs[index], ...updates };
    saveDb(db);
  }
};
