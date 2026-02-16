import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { orders as ordersApi } from '../api';
import { useCart } from '../context/CartContext';

const STATUS_LABELS = {
  pending: 'Kutilmoqda',
  confirmed: 'Buyurtma qabul qilindi',
  processing: 'Qayta ishlanmoqda',
  shipped: 'Yuborildi',
  delivered: 'Yetkazildi',
  cancelled: 'Bekor qilindi',
};

export default function Checkout() {
  const { cart, total, clearCart } = useCart();
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState(null);

  const getLocation = () => {
    if (!navigator.geolocation) {
      alert('Brauzeringiz joylashuvni qo\'llab-quvvatlamaydi');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude.toFixed(6));
        setLongitude(pos.coords.longitude.toFixed(6));
      },
      () => alert('Joylashuv olishda xato')
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!address.trim()) {
      alert('Manzilni kiriting');
      return;
    }
    setLoading(true);
    try {
      const items = cart.map(({ product_id, quantity }) => ({ product_id, quantity }));
      const res = await ordersApi.create({
        items,
        address: address.trim(),
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
      });
      setOrder(res);
      clearCart();
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (order) {
    return (
      <div className="max-w-lg mx-auto text-center py-12">
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-8">
          <p className="text-5xl mb-4">✓</p>
          <h1 className="text-2xl font-bold text-emerald-800 mb-2">Buyurtma qabul qilindi!</h1>
          <p className="text-slate-600 mb-4">
            Status: <strong>{STATUS_LABELS[order.status] || order.status}</strong>
          </p>
          <p className="text-slate-500">Buyurtma raqami: #{order.id}</p>
          <div className="mt-6 flex gap-4 justify-center">
            <button onClick={() => navigate('/my-orders')} className="py-2 px-4 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
              Mening buyurtmalarim
            </button>
            <button onClick={() => { setOrder(null); navigate('/'); }} className="py-2 px-4 border border-emerald-600 text-emerald-600 rounded-lg hover:bg-emerald-50">
              Katalog
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-slate-500 mb-4">Savat bo'sh. Xarid qilish uchun mahsulot qo'shing.</p>
        <button onClick={() => navigate('/')} className="text-emerald-600 hover:underline font-medium">Katalogga</button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-6">Xarid qilish</h1>
      <div className="bg-slate-100 rounded-lg p-4 mb-6">
        <p className="font-semibold">Jami: ${Number(total).toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
        <p className="text-sm text-slate-500">{cart.length} ta mahsulot</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">To'liq manzil *</label>
          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            rows={3}
            className="w-full border border-slate-300 rounded-lg px-3 py-2"
            placeholder="Shahar, tuman, ko'cha, uy, kvartira..."
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Joylashuv (ixtiyoriy)</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              placeholder="Kenglik"
              className="flex-1 border border-slate-300 rounded-lg px-3 py-2"
            />
            <input
              type="text"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              placeholder="Uzunlik"
              className="flex-1 border border-slate-300 rounded-lg px-3 py-2"
            />
            <button type="button" onClick={getLocation} className="px-4 py-2 bg-slate-200 rounded-lg hover:bg-slate-300 text-sm">
              Joylashuvim
            </button>
          </div>
        </div>
        <button type="submit" disabled={loading} className="w-full py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-semibold disabled:opacity-50">
          {loading ? 'Yuborilmoqda...' : 'Buyurtmani tasdiqlash'}
        </button>
      </form>
    </div>
  );
}
