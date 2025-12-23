
import React, { useState, useEffect } from 'react';
import { ImportJob, ImportStatus } from '../types';
import { getDb, addImportJob, updateImportProgress, updateStock } from '../utils/mockDb';
import { ICONS } from '../constants';

const ImportExport: React.FC = () => {
  const [jobs, setJobs] = useState<ImportJob[]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    setJobs(getDb().importJobs);
  }, [isImporting]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Simulate file reading and parsing
    setIsImporting(true);
    const mockTotalRows = 50 + Math.floor(Math.random() * 200);
    const jobId = addImportJob(file.name, mockTotalRows);
    
    // Simulate background processing
    let processed = 0;
    const interval = setInterval(() => {
      processed += Math.floor(Math.random() * 20) + 5;
      if (processed >= mockTotalRows) {
        processed = mockTotalRows;
        clearInterval(interval);
        updateImportProgress(jobId, { 
          status: ImportStatus.DONE, 
          processedRows: mockTotalRows,
          failedRows: Math.random() > 0.8 ? 2 : 0 
        });
        setIsImporting(false);
        setUploadProgress(0);
        
        // Mock stock updates for the visual effect
        const db = getDb();
        const randomProduct = db.products[0];
        const randomWarehouse = db.warehouses[0];
        updateStock(randomProduct.id, randomWarehouse.id, 100, 'import', `File: ${file.name}`);
      } else {
        updateImportProgress(jobId, { 
          status: ImportStatus.RUNNING, 
          processedRows: processed 
        });
        setUploadProgress(Math.floor((processed / mockTotalRows) * 100));
      }
    }, 400);
  };

  const handleExport = () => {
    const db = getDb();
    const csvContent = "SKU,Product,Warehouse,Quantity\n" + 
      db.stockLevels.map(s => {
        const p = db.products.find(prod => prod.id === s.productId);
        const w = db.warehouses.find(wh => wh.id === s.warehouseId);
        return `${p?.sku},${p?.name},${w?.name},${s.quantity}`;
      }).join("\n");
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `Inventory_Export_${new Date().toISOString().slice(0,10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Import Box */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
            <ICONS.ImportExport />
          </div>
          <div>
            <h3 className="text-xl font-bold">Nhập hàng loạt</h3>
            <p className="text-slate-500 mt-2 max-w-xs">Tải lên file CSV hoặc Excel để cập nhật tồn kho hoặc thêm sản phẩm mới nhanh chóng.</p>
          </div>
          
          <div className="w-full">
            {isImporting ? (
              <div className="space-y-3">
                <div className="flex justify-between text-sm font-medium">
                  <span>Đang xử lý...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                </div>
              </div>
            ) : (
              <label className="block">
                <span className="sr-only">Choose file</span>
                <input 
                  type="file" 
                  accept=".csv,.xlsx"
                  onChange={handleFileUpload}
                  className="block w-full text-sm text-slate-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-full file:border-0
                    file:text-sm file:font-semibold
                    file:bg-blue-50 file:text-blue-700
                    hover:file:bg-blue-100
                    cursor-pointer"
                />
              </label>
            )}
          </div>
          <button className="text-blue-600 text-sm font-medium hover:underline">Tải file mẫu template.xlsx</button>
        </div>

        {/* Export Box */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
            <ICONS.Download />
          </div>
          <div>
            <h3 className="text-xl font-bold">Xuất báo cáo</h3>
            <p className="text-slate-500 mt-2 max-w-xs">Trích xuất toàn bộ dữ liệu tồn kho hiện tại ra định dạng CSV để lưu trữ hoặc xử lý bên ngoài.</p>
          </div>
          <button 
            onClick={handleExport}
            className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
          >
            <ICONS.Download />
            Xuất dữ liệu (.CSV)
          </button>
        </div>
      </div>

      {/* History Table */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold flex items-center gap-2">
          Lịch sử Import gần đây
        </h3>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Tên File</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Trạng thái</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Tiến trình</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Lỗi</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Thời gian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {jobs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic">Chưa có lịch sử nhập hàng nào.</td>
                </tr>
              ) : (
                jobs.map(job => (
                  <tr key={job.id}>
                    <td className="px-6 py-4 font-medium">{job.filename}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        job.status === ImportStatus.DONE ? 'bg-emerald-100 text-emerald-700' :
                        job.status === ImportStatus.FAILED ? 'bg-red-100 text-red-700' :
                        'bg-blue-100 text-blue-700 animate-pulse'
                      }`}>
                        {job.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {job.processedRows} / {job.totalRows}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {job.failedRows > 0 ? (
                        <span className="text-red-500 font-bold">{job.failedRows} hàng</span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400">
                      {new Date(job.createdAt).toLocaleString('vi-VN')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ImportExport;
