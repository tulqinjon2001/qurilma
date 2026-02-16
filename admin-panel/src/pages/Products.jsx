import { useState, useEffect } from 'react';
import { products, upload } from '../api';

const CATEGORIES = [
  'Mobil Terminallar',
  'Statsionar Terminallar',
  'Qo\'shimcha Uskunalar',
  'Kassa Qutilari',
  'Boshqa',
];

function StockBadge({ stock }) {
  const s = stock ?? 0;
  if (s <= 0)
    return (
      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
        Omborda yo'q
      </span>
    );
  if (s <= 5)
    return (
      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
        Kam qolgan: {s}
      </span>
    );
  return (
    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
      Mavjud: {s}
    </span>
  );
}

export default function Products() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [edit, setEdit] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', price: '', images: [], category: 'Boshqa', stock: '0' });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const perPage = 10;

  const load = () => products.list().then(setItems).finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setEdit(null);
    setShowForm(true);
    setForm({ name: '', description: '', price: '', images: [], category: 'Boshqa', stock: '0' });
  };

  const openEdit = (p) => {
    setEdit(p);
    setShowForm(true);
    setForm({
      name: p.name,
      description: p.description || '',
      price: String(p.price),
      images: Array.isArray(p.images) ? [...p.images] : (p.image_url ? [p.image_url] : []),
      category: p.category || 'Boshqa',
      stock: String(p.stock ?? 0),
    });
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      const body = { ...form, images: form.images, stock: parseInt(form.stock) || 0 };
      if (edit) await products.update(edit.id, body);
      else await products.create(body);
      load();
      setEdit(null);
      setShowForm(false);
      setForm({ name: '', description: '', price: '', images: [], category: 'Boshqa', stock: '0' });
    } catch (err) {
      alert(err.message);
    }
  };

  const remove = async (id) => {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
    try {
      await products.delete(id);
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  const filtered = items.filter(
    (p) =>
      !search ||
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      (p.category || '').toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.ceil(filtered.length / perPage) || 1;
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  if (loading) return <div className="text-slate-500">Yuklanmoqda...</div>;

  const outOfStock = items.filter((p) => (p.stock ?? 0) <= 0).length;
  const categories = new Set(items.map((p) => p.category || 'Boshqa')).size;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Mahsulotlar</h1>
        <button
          onClick={openAdd}
          className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 font-medium"
        >
          + Mahsulot qo'shish
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow p-4 border border-slate-100">
          <p className="text-slate-500 text-sm">Jami mahsulotlar</p>
          <p className="text-xl font-bold text-slate-800">{items.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow p-4 border border-slate-100">
          <p className="text-slate-500 text-sm">Omborda yo'q</p>
          <p className="text-xl font-bold text-red-600">{outOfStock}</p>
        </div>
        <div className="bg-white rounded-xl shadow p-4 border border-slate-100">
          <p className="text-slate-500 text-sm">Kategoriyalar</p>
          <p className="text-xl font-bold text-slate-800">{categories}</p>
        </div>
      </div>

      {showForm && (
        <form onSubmit={save} className="mb-6 p-6 bg-white rounded-xl shadow border border-slate-200 space-y-4">
          <h2 className="font-semibold text-slate-800">{edit ? "O'zgartirish" : 'Yangi mahsulot'}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nomi *</label>
              <input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Kategoriya</label>
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Tavsif</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="w-full border border-slate-300 rounded-lg px-3 py-2"
              rows={2}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Narx ($) *</label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Zaxira (soni)</label>
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Rasmlar (maks. 10 ta)</label>
              <div className="space-y-2">
                <label className="flex items-center justify-center gap-2 w-full border-2 border-dashed border-slate-300 rounded-lg px-4 py-3 cursor-pointer hover:border-violet-400 hover:bg-violet-50/50 transition">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={async (e) => {
                      const files = e.target.files;
                      if (!files?.length) return;
                      if (form.images.length + files.length > 10) {
                        alert('Maksimum 10 ta rasm');
                        return;
                      }
                      setUploading(true);
                      try {
                        const urls = await upload.images(files);
                        setForm((f) => ({ ...f, images: [...f.images, ...urls] }));
                      } catch (err) {
                        alert(err.message);
                      } finally {
                        setUploading(false);
                        e.target.value = '';
                      }
                    }}
                    disabled={uploading}
                  />
                  <svg className="w-6 h-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="text-sm text-slate-600">{uploading ? 'Yuklanmoqda...' : 'Bir nechta rasm tanlash'}</span>
                </label>
                {form.images.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {form.images.map((url, i) => (
                      <div key={i} className="relative group">
                        <div className="w-20 h-20 rounded border overflow-hidden bg-slate-100">
                          <img src={url} alt="" className="w-full h-full object-cover" />
                        </div>
                        <button
                          type="button"
                          onClick={() => setForm((f) => ({ ...f, images: f.images.filter((_, j) => j !== i) }))}
                          className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-sm hover:bg-red-600 opacity-0 group-hover:opacity-100 transition"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700">
              Saqlash
            </button>
            <button type="button" onClick={() => { setEdit(null); setShowForm(false); }} className="px-4 py-2 border rounded-lg hover:bg-slate-50">
              Bekor
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl shadow border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <input
            type="search"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Qidiruv..."
            className="w-full max-w-xs border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">ID</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Rasmi</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Nomi</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Kategoriya</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Narx</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Stok</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-slate-600">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((p) => (
                <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                  <td className="py-3 px-4 text-slate-600">{p.id}</td>
                  <td className="py-3 px-4">
                    <div className="w-12 h-12 rounded-lg bg-slate-100 overflow-hidden flex items-center justify-center">
                      {(p.images?.[0] || p.image_url) ? (
                        <img src={p.images?.[0] || p.image_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-slate-400 text-xs">—</span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-800">{p.name}</td>
                  <td className="py-3 px-4 text-slate-600">{p.category || 'Boshqa'}</td>
                  <td className="py-3 px-4 text-slate-800">${Number(p.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  <td className="py-3 px-4">
                    <StockBadge stock={p.stock} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => openEdit(p)}
                      className="p-2 text-violet-600 hover:bg-violet-50 rounded-lg"
                      title="Tahrir"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => remove(p.id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg ml-1"
                      title="O'chirish"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {paginated.length === 0 && (
          <p className="text-center py-8 text-slate-500">Mahsulot topilmadi</p>
        )}
        <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between">
          <p className="text-sm text-slate-500">
            {(page - 1) * perPage + 1}-{Math.min(page * perPage, filtered.length)} dan {filtered.length} ta
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-2 rounded hover:bg-slate-100 disabled:opacity-50"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            {[1, 2, 3, 4].filter((n) => n <= totalPages).map((n) => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`w-9 h-9 rounded-lg text-sm font-medium ${
                  page === n ? 'bg-violet-600 text-white' : 'hover:bg-slate-100'
                }`}
              >
                {n}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="p-2 rounded hover:bg-slate-100 disabled:opacity-50"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
