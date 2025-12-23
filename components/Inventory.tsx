
import React from 'react';
import { getDb } from '../utils/mockDb';
import { ICONS } from '../constants';

const Inventory: React.FC = () => {
  const db = getDb();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Danh mục & Tồn kho</h2>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg bg-white text-slate-700 hover:bg-slate-50 transition-colors">
            <ICONS.Filter />
            Lọc
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <ICONS.Plus />
            Thêm sản phẩm
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Mã SKU</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Sản phẩm</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Phân loại</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Đơn vị</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Tổng tồn</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {db.products.map((product) => {
              const totalStock = db.stockLevels
                .filter(s => s.productId === product.id)
                .reduce((acc, curr) => acc + curr.quantity, 0);

              return (
                <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <span className="bg-slate-100 px-2 py-1 rounded font-mono text-xs font-semibold text-slate-700">
                      {product.sku}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium">{product.name}</div>
                    <div className="text-xs text-slate-500 truncate max-w-xs">{product.description}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">{product.category}</td>
                  <td className="px-6 py-4 text-sm text-slate-500">{product.unit}</td>
                  <td className="px-6 py-4">
                    <span className={`font-bold ${totalStock < 20 ? 'text-red-500' : 'text-slate-900'}`}>
                      {totalStock}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-slate-400 hover:text-blue-600">
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Inventory;
