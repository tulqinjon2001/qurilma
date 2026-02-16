import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, total } = useCart();

  if (cart.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-slate-500 text-lg mb-4">Savat bo'sh</p>
        <Link to="/" className="text-emerald-600 hover:underline font-medium">Katalogga o'tish</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Savat</h1>
      <div className="bg-white rounded-xl shadow-md divide-y">
        {cart.map((item) => (
          <div key={item.product_id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold">{item.name}</p>
              <p className="text-slate-500">${Number(item.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => updateQuantity(item.product_id, item.quantity - 1)} className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200">−</button>
              <span className="w-8 text-center">{item.quantity}</span>
              <button onClick={() => updateQuantity(item.product_id, item.quantity + 1)} className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200">+</button>
            </div>
            <p className="font-semibold w-28 text-right">${Number(item.price * item.quantity).toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
            <button onClick={() => removeFromCart(item.product_id)} className="text-red-500 hover:text-red-700">✕</button>
          </div>
        ))}
      </div>
      <div className="mt-6 flex items-center justify-between">
        <p className="text-xl font-bold">Jami: ${Number(total).toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
        <Link to="/checkout" className="py-3 px-6 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-semibold">
          Xarid qilish
        </Link>
      </div>
    </div>
  );
}
