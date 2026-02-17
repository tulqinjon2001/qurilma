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
      <h1 className="text-3xl font-bold text-slate-800 mb-8">POS qurilmalar</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {items.map((p) => (
          <div
            key={p.id}
            className="bg-white rounded-xl overflow-hidden shadow-md"
          >
            <Link to={`/product/${p.id}`} className="block rounded-t-xl">
              <ImageSlideshow
                images={p.images}
                imageUrl={p.image_url}
                alt={p.name}
                className="rounded-t-xl"
                autoPlay
                interval={4000}
                showArrows
                showDots
                compact
              />
            </Link>
            <div className="p-4">
              <Link to={`/product/${p.id}`}>
                <h2 className="font-bold text-slate-800 text-lg line-clamp-2">
                  {p.name}
                </h2>
              </Link>
              <p className="text-[#008060] font-bold text-xl mt-2">
                {formatPrice(p.price)}
              </p>
              <div className="flex gap-2 mt-4">
                <Link
                  to={`/product/${p.id}`}
                  className="flex-1 text-center py-2.5 border-2 border-[#008060] text-[#008060] font-bold rounded-lg hover:bg-[#008060]/5 transition-colors"
                >
                  Batafsil
                </Link>
                <button
                  onClick={() => addToCart(p)}
                  className="flex-1 py-2.5 bg-[#008060] text-white font-bold rounded-lg hover:bg-[#006b52] transition-colors"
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
