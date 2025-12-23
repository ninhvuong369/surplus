
import React from 'react';
import { getDb } from '../utils/mockDb';

const Movements: React.FC = () => {
  const db = getDb();

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Lịch sử Biến động Kho</h2>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Thời gian</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Sản phẩm</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Kho</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Số lượng</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Loại</th>
              <th className="px-6 py-4 text-sm font-semibold text-slate-600">Ghi chú</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {db.movements.map((move) => {
              const product = db.products.find(p => p.id === move.productId);
              const warehouse = db.warehouses.find(w => w.id === move.warehouseId);

              return (
                <tr key={move.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {new Date(move.createdAt).toLocaleString('vi-VN')}
                  </td>
                  <td className="px-6 py-4 font-medium">{product?.name || 'Unknown'}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{warehouse?.name}</td>
                  <td className={`px-6 py-4 font-bold ${move.change > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {move.change > 0 ? `+${move.change}` : move.change}
                  </td>
                  <td className="px-6 py-4">
                    <span className="capitalize text-xs font-semibold px-2 py-1 bg-slate-100 rounded">
                      {move.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-400 italic truncate max-w-[200px]">
                    {move.reference}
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

export default Movements;
