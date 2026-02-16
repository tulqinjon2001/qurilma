import { useState, useEffect } from 'react';
import { orders } from '../api';

const STATUS_LABELS = {
  pending: 'Kutilmoqda',
  confirmed: 'Buyurtma qabul qilindi',
  processing: 'Qayta ishlanmoqda',
  shipped: 'Yuborildi',
  delivered: 'Yetkazildi',
  cancelled: 'Bekor qilindi',
};

export default function MyOrders() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orders.my().then(setList).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-12">Yuklanmoqda...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Mening buyurtmalarim</h1>
      <div className="space-y-4">
        {list.map((o) => (
          <div key={o.id} className="bg-white rounded-xl shadow-md p-6">
            <div className="flex justify-between items-start mb-4">
              <p className="font-semibold"># {o.id}</p>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                o.status === 'delivered' ? 'bg-emerald-100 text-emerald-800' :
                o.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                'bg-amber-100 text-amber-800'
              }`}>
                {STATUS_LABELS[o.status] || o.status}
              </span>
            </div>
            <p className="text-slate-600 text-sm mb-2">Manzil: {o.address}</p>
            <p className="text-slate-500 text-sm mb-4">
              {new Date(o.created_at).toLocaleString('uz-UZ')}
            </p>
            <ul className="border-t pt-4 space-y-1">
              {o.items?.map((it, i) => (
                <li key={i} className="flex justify-between text-sm">
                  <span>{it.name} x {it.quantity}</span>
                  <span>${Number(it.price * it.quantity).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                </li>
              ))}
            </ul>
            <p className="font-bold mt-2 text-right">${Number(o.total_amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
          </div>
        ))}
      </div>
      {list.length === 0 && <p className="text-center text-slate-500 py-12">Buyurtmalar yo'q</p>}
    </div>
  );
}
