import { useState, useEffect } from 'react';
import { admin } from '../api';

export default function Customers() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    admin.customers().then(setList).finally(() => setLoading(false));
  }, []);

  const filtered = list.filter(
    (c) =>
      !search ||
      (c.email || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.full_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.phone || '').includes(search)
  );

  if (loading) return <div className="text-slate-500">Yuklanmoqda...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Mijozlar</h1>
      <div className="bg-white rounded-xl shadow border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Qidiruv..."
            className="w-full max-w-xs border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">ID</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Ism</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Email</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Telefon</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Ro'yxatdan o'tgan</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                  <td className="py-3 px-4 text-slate-600">{c.id}</td>
                  <td className="py-3 px-4 font-medium text-slate-800">{c.full_name || '—'}</td>
                  <td className="py-3 px-4 text-slate-600">{c.email}</td>
                  <td className="py-3 px-4 text-slate-600">{c.phone || '—'}</td>
                  <td className="py-3 px-4 text-slate-500 text-sm">
                    {new Date(c.created_at).toLocaleDateString('uz-UZ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <p className="text-center py-8 text-slate-500">Mijoz topilmadi</p>
        )}
      </div>
    </div>
  );
}
