import { useState, useEffect } from 'react';

/**
 * Rasmlar slideshow komponenti
 * @param {Object} props
 * @param {string[]} props.images - Rasmlar ro'yxati
 * @param {string} props.imageUrl - Yagona rasm URL (agar images bo'sh bo'lsa)
 * @param {string} props.alt - Rasm alt matni
 * @param {string} props.className - Qo'shimcha CSS klasslar
 * @param {boolean} props.autoPlay - Avtomatik o'tish
 * @param {number} props.interval - O'tish vaqti (ms)
 * @param {boolean} props.showArrows - Strelkalarni ko'rsatish
 * @param {boolean} props.showDots - Nuqtalarni ko'rsatish
 * @param {boolean} props.showThumbnails - Thumbnaillarni ko'rsatish
 * @param {boolean} props.thumbnailSide - Thumbnaillarni yon tomonda ko'rsatish
 * @param {boolean} props.compact - Kompakt rejim (hover bo'lganda strelkalar ko'rinadi)
 */
export default function ImageSlideshow({ 
  images = [], 
  imageUrl, 
  alt = '', 
  className = '', 
  autoPlay = false, 
  interval = 4000, 
  showArrows = true, 
  showDots = true, 
  showThumbnails = false, 
  thumbnailSide = false, 
  compact = false 
}) {
  const imgList = images?.length ? images : (imageUrl ? [imageUrl] : []);
  const [active, setActive] = useState(0);

  // Avtomatik o'tish
  useEffect(() => {
    if (!autoPlay || imgList.length <= 1) return;
    const t = setInterval(() => setActive((i) => (i + 1) % imgList.length), interval);
    return () => clearInterval(t);
  }, [autoPlay, imgList.length, interval]);

  // Klaviatura bilan boshqarish
  useEffect(() => {
    if (imgList.length <= 1) return;
    
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActive((i) => (i - 1 + imgList.length) % imgList.length);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActive((i) => (i + 1) % imgList.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [imgList.length]);

  if (imgList.length === 0) {
    return (
      <div className={`flex items-center justify-center bg-slate-100 text-slate-400 ${className}`}>
        Rasm yo'q
      </div>
    );
  }

  const goPrev = (e) => {
    e.preventDefault?.();
    e.stopPropagation?.();
    setActive((i) => (i - 1 + imgList.length) % imgList.length);
  };
  const goNext = (e) => {
    e.preventDefault?.();
    e.stopPropagation?.();
    setActive((i) => (i + 1) % imgList.length);
  };

  const thumbnails = showThumbnails && imgList.length > 1 && (
    <div className={`flex gap-2 overflow-auto shrink-0 ${thumbnailSide ? 'flex-col p-3 bg-slate-50' : 'flex-row p-3 bg-slate-50 overflow-x-auto'}`}>
      {imgList.map((url, i) => (
        <button
          key={i}
          type="button"
          onClick={() => setActive(i)}
          className={`flex-shrink-0 overflow-hidden border-2 transition-all w-16 h-16 rounded-lg ${
            i === active
              ? 'border-[#008060] ring-2 ring-[#008060]/30 opacity-100'
              : 'border-slate-200 hover:border-slate-400 opacity-60 hover:opacity-80'
          }`}
        >
          <img src={url} alt={`${alt} ${i + 1}`} className="w-full h-full object-contain bg-white" loading="lazy" />
        </button>
      ))}
    </div>
  );

  const mainImage = (
    <div className={`relative flex-1 flex items-center justify-center bg-white overflow-hidden min-h-0 ${!thumbnailSide ? 'aspect-square' : ''}`}>
      <img
        src={imgList[active]}
        alt={alt}
        className="w-full h-full object-contain p-4"
        loading="lazy"
      />
      {imgList.length > 1 && (
        <>
          {showArrows && (
            <>
              <button
                type="button"
                onClick={goPrev}
                className={`absolute left-0 top-1/2 -translate-y-1/2 flex items-center justify-center bg-black/30 hover:bg-black/50 text-white rounded-r transition-colors z-10 ${compact ? 'w-8 h-8 opacity-0 group-hover:opacity-100' : 'w-10 h-10'}`}
                aria-label="Oldingi"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                type="button"
                onClick={goNext}
                className={`absolute right-0 top-1/2 -translate-y-1/2 flex items-center justify-center bg-black/30 hover:bg-black/50 text-white rounded-l transition-colors z-10 ${compact ? 'w-8 h-8 opacity-0 group-hover:opacity-100' : 'w-10 h-10'}`}
                aria-label="Keyingi"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </>
          )}
          {showDots && !showThumbnails && (
            <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5">
              {imgList.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={(e) => { e.preventDefault?.(); e.stopPropagation?.(); setActive(i); }}
                  className={`w-2 h-2 rounded-full transition-colors ${i === active ? 'bg-slate-800' : 'bg-slate-400 hover:bg-slate-600'}`}
                  aria-label={`Rasm ${i + 1}`}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );

  return (
    <div className={`relative overflow-hidden ${compact ? 'group' : ''} ${thumbnailSide ? 'flex flex-row' : ''} ${className}`}>
      {thumbnailSide && thumbnails}
      {mainImage}
      {showThumbnails && !thumbnailSide && thumbnails}
    </div>
  );
}
