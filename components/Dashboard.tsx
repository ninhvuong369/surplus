
import React, { useEffect, useState } from 'react';
import { getDb } from '../utils/mockDb';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { analyzeInventory } from '../services/gemini';

const Dashboard: React.FC = () => {
  const db = getDb();
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  // Prepare chart data: Total stock per warehouse
  const warehouseData = db.warehouses.map(w => {
    const totalQty = db.stockLevels
      .filter(s => s.warehouseId === w.id)
      .reduce((acc, curr) => acc + curr.quantity, 0);
    return { name: w.name, quantity: totalQty };
  });

  // Prepare top products data
  const topProducts = db.stockLevels
    .map(s => {
      const p = db.products.find(prod => prod.id === s.productId);
      return { name: p?.name || 'Unknown', quantity: s.quantity };
    })
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  useEffect(() => {
    const fetchAiSummary = async () => {
      setLoadingAi(true);
      const summary = await analyzeInventory({
        stock: db.stockLevels,
        movements: db.movements.slice(0, 10),
        warehouses: db.warehouses
      });
      setAiInsight(summary || "Không có thông tin phân tích.");
      setLoadingAi(false);
    };
    fetchAiSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium">Tổng SKU</p>
          <p className="text-2xl font-bold mt-2">{db.products.length}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium">Tổng tồn kho</p>
          <p className="text-2xl font-bold mt-2">
            {db.stockLevels.reduce((acc, curr) => acc + curr.quantity, 0)}
          </p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium">Phiếu nhập/xuất tháng này</p>
          <p className="text-2xl font-bold mt-2">{db.movements.length}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium">Tỷ lệ luân chuyển</p>
          <p className="text-2xl font-bold mt-2">12.5%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Charts */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold mb-6">Tồn kho theo điểm lưu trữ</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={warehouseData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="quantity" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold mb-6">Sản phẩm tồn nhiều nhất</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={topProducts}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="quantity"
                >
                  {topProducts.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* AI Insight Section */}
      <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-8 rounded-2xl text-white shadow-lg">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>
            </div>
            <div>
              <h3 className="text-xl font-bold">Trợ lý AI Phân Tích</h3>
              <p className="text-indigo-100 text-sm">Tự động đề xuất dựa trên dữ liệu thời gian thực</p>
            </div>
          </div>
          {loadingAi && <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>}
        </div>
        <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm min-h-[100px] flex items-center">
          {loadingAi ? (
            <p className="italic text-indigo-200">Đang phân tích kho hàng của bạn...</p>
          ) : (
            <p className="whitespace-pre-wrap leading-relaxed">{aiInsight || "Dữ liệu đang được tải."}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
