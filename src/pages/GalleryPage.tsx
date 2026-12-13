import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { SmartImage } from '../components/SmartImage';
import { useStorefront } from '../context/StorefrontContext';
import { GALLERY_CATEGORIES, GalleryCategory } from '../types/royyce';

export function GalleryPage() {
  const { gallery } = useStorefront();
  const [selectedCat, setSelectedCat] = useState<'All' | GalleryCategory>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const filtered = useMemo(() => {
    if (selectedCat === 'All') return gallery;
    return gallery.filter((item) => item.category === selectedCat);
  }, [gallery, selectedCat]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight' && filtered.length > 0) {
        setLightboxIdx((prev) => (prev === null ? 0 : (prev + 1) % filtered.length));
      }
      if (e.key === 'ArrowLeft' && filtered.length > 0) {
        setLightboxIdx((prev) =>
          prev === null ? 0 : (prev - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, filtered.length]);

  const activeItem = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <div className="pt-20 bg-[#F2EEE5] min-h-screen">
      <section className="bg-[#151719] text-[#F2EEE5] py-16 border-b border-[#B89B54]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs tracking-[0.2em] uppercase text-[#D6BD7C] font-medium mb-2">
            Visual Showcase
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-white font-semibold mb-4">
            Showroom Gallery
          </h1>
          <p className="text-sm sm:text-base text-[#F2EEE5]/80 max-w-2xl">
            Browse photography from our Tellapur showroom floor across living room, bedroom, dining, curtain, and executive office collections.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Category Filters */}
        <div className="mb-10 overflow-x-auto pb-2">
          <div className="flex items-center gap-2 min-w-max">
            <button
              type="button"
              onClick={() => setSelectedCat('All')}
              className={`px-4 py-2 text-xs font-semibold tracking-wider uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                selectedCat === 'All'
                  ? 'bg-[#151719] text-[#D6BD7C] border-[#151719]'
                  : 'bg-white text-[#151719] border-[#151719]/15 hover:border-[#B89B54]'
              }`}
            >
              All Photographs
            </button>
            {GALLERY_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`px-4 py-2 text-xs font-semibold tracking-wider uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCat === cat
                    ? 'bg-[#151719] text-[#D6BD7C] border-[#151719]'
                    : 'bg-white text-[#151719] border-[#151719]/15 hover:border-[#B89B54]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white border border-[#151719]/10 p-12 text-center">
            <h2 className="font-display text-2xl text-[#151719] mb-2">
              No photographs in {selectedCat} yet
            </h2>
            <p className="text-sm text-[#383A3D] mb-6">
              Select another category or view all showroom photography.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCat('All')}
              className="px-6 py-2.5 bg-[#151719] text-[#F2EEE5] text-xs font-semibold tracking-wider uppercase cursor-pointer"
            >
              Show All Gallery Images
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((item, idx) => (
              <figure
                key={item.id}
                className="group bg-white border border-[#151719]/10 overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="relative aspect-[4/3] w-full bg-[#151719] overflow-hidden cursor-pointer block text-left"
                >
                  <SmartImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    fallbackLabel={item.title}
                  />
                  <span className="absolute bottom-3 right-3 p-2 bg-[#151719]/80 text-[#F2EEE5] opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-4 h-4" />
                  </span>
                </button>
                <figcaption className="p-5 flex-1">
                  <p className="text-xs uppercase tracking-wider text-[#8C7032] font-semibold mb-1">
                    {item.category}
                  </p>
                  <h2 className="font-display text-lg text-[#151719] font-semibold mb-1">
                    {item.title}
                  </h2>
                  {item.caption && (
                    <p className="text-sm text-[#383A3D] leading-relaxed">{item.caption}</p>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {activeItem && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#101113]/95 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Gallery image viewer"
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Close lightbox"
            className="absolute top-5 right-5 p-2.5 text-[#F2EEE5] hover:text-[#D6BD7C] cursor-pointer"
          >
            <X className="w-7 h-7" />
          </button>

          {filtered.length > 1 && (
            <button
              type="button"
              onClick={() =>
                setLightboxIdx((lightboxIdx - 1 + filtered.length) % filtered.length)
              }
              aria-label="Previous photograph"
              className="absolute left-4 p-3 text-[#F2EEE5] hover:text-[#D6BD7C] cursor-pointer"
            >
              <ChevronLeft className="w-8 h-8" />
            </button>
          )}

          <div className="max-w-5xl w-full flex flex-col items-center text-center">
            <SmartImage
              src={activeItem.imageUrl}
              alt={activeItem.title}
              className="max-h-[76vh] w-auto object-contain"
            />
            <div className="mt-4 max-w-2xl">
              <p className="text-xs uppercase tracking-widest text-[#D6BD7C] mb-1">
                {activeItem.category} · {lightboxIdx + 1} / {filtered.length}
              </p>
              <p className="font-display text-xl text-white mb-1">{activeItem.title}</p>
              {activeItem.caption && (
                <p className="text-sm text-[#F2EEE5]/75">{activeItem.caption}</p>
              )}
            </div>
          </div>

          {filtered.length > 1 && (
            <button
              type="button"
              onClick={() => setLightboxIdx((lightboxIdx + 1) % filtered.length)}
              aria-label="Next photograph"
              className="absolute right-4 p-3 text-[#F2EEE5] hover:text-[#D6BD7C] cursor-pointer"
            >
              <ChevronRight className="w-8 h-8" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
