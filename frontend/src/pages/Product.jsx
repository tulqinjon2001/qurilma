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
  const [selectedImage, setSelectedImage] = useState(0);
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
      <Link to="/" className="text-blue-600 hover:underline">← Bosh sahifaga qaytish</Link>
    </div>
  );

  const imgList = product.images?.length ? product.images : (product.image_url ? [product.image_url] : []);
  const hasDiscount = product.old_price && Number(product.old_price) > Number(product.price);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <nav className="text-sm text-slate-600 mb-6">
        <Link to="/" className="hover:text-blue-600">Asosiy</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-400">POS Terminallar</span>
        <span className="mx-2">/</span>
        <span className="text-slate-400">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chap tomon - Rasmlar */}
        <div className="space-y-4">
          {/* Asosiy rasm */}
          <div className="bg-gradient-to-br from-teal-100 to-teal-50 rounded-2xl overflow-hidden aspect-square flex items-center justify-center p-8">
            <img
              src={imgList[selectedImage] || imgList[0]}
              alt={product.name}
              className="w-full h-full object-contain"
            />
          </div>

          {/* Thumbnail rasmlar */}
          {imgList.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {imgList.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                    selectedImage === idx
                      ? 'border-blue-500 ring-2 ring-blue-200'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* O'ng tomon - Ma'lumotlar */}
        <div className="space-y-6">
          {/* Mavjudlik badge */}
          <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-lg text-sm font-medium">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Sotuvda mavjud va yetkazib berish tayyor
          </div>

          {/* Nomi */}
          <h1 className="text-3xl font-bold text-slate-900">{product.name}</h1>

          {/* Narx */}
          <div className="space-y-1">
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold text-slate-900">
                {formatPrice(product.price)}
              </span>
              {hasDiscount && (
                <span className="text-xl text-slate-400 line-through">
                  {formatPrice(product.old_price)}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-500">
              5 donadan ortiq xarid uchun alohida narxlar mavjud
            </p>
          </div>

          {/* Tugmalar */}
          <div className="flex gap-3">
            <button
              onClick={() => addToCart(product)}
              className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 px-6 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              Savatga qo'shish
            </button>
            <button className="flex items-center justify-center gap-2 border-2 border-slate-300 hover:border-slate-400 text-slate-700 font-semibold py-3.5 px-6 rounded-lg transition-colors">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
              </svg>
              Narx so'rash
            </button>
          </div>

          {/* Texnik xususiyatlar */}
          <div className="border-t pt-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Texnik xususiyatlar</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {product.specs?.processor && (
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-slate-900">Protsessor (CPU)</h3>
                    <p className="text-sm text-slate-600">{product.specs.processor}</p>
                  </div>
                </div>
              )}

              {product.specs?.memory && (
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-slate-900">Xotira (RAM & SSD)</h3>
                    <p className="text-sm text-slate-600">{product.specs.memory}</p>
                  </div>
                </div>
              )}

              {product.specs?.display && (
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-slate-900">Ekran o'lchami</h3>
                    <p className="text-sm text-slate-600">{product.specs.display}</p>
                  </div>
                </div>
              )}

              {product.specs?.connectivity && (
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-slate-900">Bog'lanish</h3>
                    <p className="text-sm text-slate-600">{product.specs.connectivity}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Tavsif */}
          {product.description && (
            <div className="border-t pt-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-3">Tavsif</h2>
              <ProductDescription text={product.description} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
