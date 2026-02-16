import { useState, useEffect } from 'react';
import { admin } from '../api';

const STATUS_LABELS = {
  pending: 'Kutilmoqda',
  confirmed: 'Qabul qilindi',
  processing: 'Qayta ishlanmoqda',
  shipped: 'Yuborildi',
  delivered: 'Yetkazildi',
  cancelled: 'Bekor qilindi',
};

const STATUS_OPTIONS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function Orders() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => admin.orders().then(setList).finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await admin.orderStatus(id, status);
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div>Yuklanmoqda...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Buyurtmalar</h1>
      <div className="space-y-6">
        {list.map((o) => (
          <div key={o.id} className="bg-white rounded-xl shadow p-6">
            <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
              <div>
                <p className="font-bold"># {o.id}</p>
                <p className="text-slate-600">{o.full_name || o.email}</p>
                <p className="text-sm text-slate-500">{o.phone || '—'}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-800">
                  {STATUS_LABELS[o.status]}
                </span>
                <select
                  value={o.status}
                  onChange={(e) => updateStatus(o.id, e.target.value)}
                  className="border border-slate-200 rounded-lg px-2 py-1 text-sm focus:ring-2 focus:ring-violet-200"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <p className="text-slate-600 text-sm mb-2">Manzil: {o.address}</p>
            <p className="text-slate-500 text-sm mb-4">
              {new Date(o.created_at).toLocaleString('uz-UZ')}
            </p>
            <ul className="border-t pt-4 space-y-1">
              {o.items?.map((it, i) => (
                <li key={i} className="flex justify-between text-sm">
                  <span>
                    {it.name} x {it.quantity}
                  </span>
                  <span>${Number(it.price * it.quantity).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                </li>
              ))}
            </ul>
            <p className="font-bold mt-2 text-right">
              ${Number(o.total_amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
          </div>
        ))}
      </div>
      {list.length === 0 && <p className="text-slate-500 text-center py-12">Buyurtmalar yo'q</p>}
    </div>
  );
}
