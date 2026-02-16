import { useState, useEffect } from 'react';
import { products } from '../api';
import { admin } from '../api';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    outOfStock: 0,
    categories: 0,
    totalOrders: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([products.list(), admin.orders()])
      .then(([prods, orders]) => {
        const categories = new Set((prods || []).map((p) => p.category || 'Boshqa'));
        const outOfStock = (prods || []).filter((p) => (p.stock ?? 0) <= 0).length;
        setStats({
          totalProducts: prods?.length || 0,
          outOfStock,
          categories: categories.size,
          totalOrders: orders?.length || 0,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-slate-500">Yuklanmoqda...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow p-6 border border-slate-100">
          <p className="text-slate-500 text-sm mb-1">Jami mahsulotlar</p>
          <p className="text-2xl font-bold text-slate-800">{stats.totalProducts}</p>
          <div className="mt-2 h-8 flex items-end">
            <svg className="w-12 h-8 text-violet-400" fill="currentColor" viewBox="0 0 24 8">
              <path d="M0 8L4 4L8 6L12 2L16 4L20 1L24 4V8H0Z" />
            </svg>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow p-6 border border-slate-100">
          <p className="text-slate-500 text-sm mb-1">Omborda yo'q</p>
          <p className="text-2xl font-bold text-red-600">{stats.outOfStock}</p>
          <div className="mt-2">
            <svg className="w-8 h-8 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow p-6 border border-slate-100">
          <p className="text-slate-500 text-sm mb-1">Kategoriyalar</p>
          <p className="text-2xl font-bold text-slate-800">{stats.categories}</p>
          <div className="mt-2">
            <svg className="w-8 h-8 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
            </svg>
          </div>
        </div>
      </div>
      <div className="flex gap-4">
        <Link
          to="/products"
          className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 font-medium"
        >
          Mahsulotlar
        </Link>
        <Link
          to="/orders"
          className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 font-medium"
        >
          Buyurtmalar ({stats.totalOrders})
        </Link>
      </div>
    </div>
  );
}
