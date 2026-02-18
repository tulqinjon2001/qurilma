import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { products } from '../api';
import { useCart } from '../context/CartContext';
import ImageSlideshow from '../components/ImageSlideshow';
import { formatPrice } from '../utils/format';

export default function Home() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    products.list().then(setItems).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-12">Yuklanmoqda...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">POS qurilmalar</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {items.map((p) => (
          <div
            key={p.id}
            className="group bg-white rounded-lg border border-slate-200 hover:border-blue-300 overflow-hidden transition-all duration-300 hover:shadow-lg"
          >
            <Link to={`/product/${p.id}`} className="block">
              <div className="aspect-square bg-slate-50 overflow-hidden">
                <img
                  src={p.images?.[0] || p.image_url}
                  alt={p.name}
                  className="w-full h-full object-contain p-3"
                />
              </div>
            </Link>
            <div className="p-3">
              <Link to={`/product/${p.id}`}>
                <h2 className="font-semibold text-slate-800 text-sm line-clamp-2 min-h-[2.5rem] mb-2 hover:text-blue-600 transition-colors">
                  {p.name}
                </h2>
              </Link>
              <p className="text-blue-600 font-bold text-lg mb-3">
                {formatPrice(p.price)}
              </p>
              <div className="flex gap-2">
                <Link
                  to={`/product/${p.id}`}
                  className="flex-1 text-center py-2 text-xs border border-blue-600 text-blue-600 font-semibold rounded-md hover:bg-blue-50 transition-colors"
                >
                  Batafsil
                </Link>
                <button
                  onClick={() => addToCart(p)}
                  className="flex-1 py-2 text-xs bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 transition-colors"
                >
                  Savatga
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {items.length === 0 && (
        <p className="text-center text-slate-500 py-12">Hozircha mahsulot yo'q</p>
      )}
    </div>
  );
}
