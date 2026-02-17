import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { products } from '../api';
import { useCart } from '../context/CartContext';
import ProductDescription from '../components/ProductDescription';
import ImageSlideshow from '../components/ImageSlideshow';
import { formatPrice } from '../utils/format';

export default function Product() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [qty, setQty] = useState(1);
  const { addToCart } = useCart();

  useEffect(() => {
    setLoading(true);
    setError(false);
    products.get(id)
      .then(setProduct)
      .catch(() => {
        setProduct(null);
        setError(true);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="text-center py-12">Yuklanmoqda...</div>;
  if (error) return (
    <div className="text-center py-12">
      <p className="text-red-600 text-lg font-semibold mb-4">Mahsulot topilmadi</p>
      <Link to="/" className="text-emerald-600 hover:underline">← Bosh sahifaga qaytish</Link>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto">
      <Link to="/" className="text-emerald-600 hover:underline mb-4 inline-block">← Orqaga</Link>
      <div className="bg-white rounded-xl shadow-lg overflow-hidden flex flex-col md:flex-row">
        <div className="md:w-1/2 md:min-h-80 bg-slate-100 overflow-hidden">
          <ImageSlideshow
            images={product.images}
            imageUrl={product.image_url}
            alt={product.name}
            className="md:aspect-square"
            showArrows
            showDots
            showThumbnails
            thumbnailSide
          />
        </div>
        <div className="md:w-1/2 p-8 flex flex-col justify-center">
          <h1 className="text-2xl font-bold text-slate-800">{product.name}</h1>
          <div className="mt-2">
            <ProductDescription text={product.description} />
          </div>
          <p className="text-emerald-700 font-bold text-xl mt-4">
            {formatPrice(product.price)}
          </p>
          <div className="flex items-center gap-4 mt-6">
            <div className="flex items-center border rounded-lg overflow-hidden">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-4 py-2 bg-slate-100 hover:bg-slate-200">
                −
              </button>
              <span className="px-4 py-2 w-12 text-center">{qty}</span>
              <button onClick={() => setQty((q) => q + 1)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200">
                +
              </button>
            </div>
            <button
              onClick={() => addToCart(product, qty)}
              className="flex-1 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-semibold"
            >
              Savatga qo'shish
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
