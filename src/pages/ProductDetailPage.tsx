import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { SmartImage } from '../components/SmartImage';
import { useStorefront } from '../context/StorefrontContext';
import { buildProductWhatsAppUrl } from '../lib/whatsapp';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { business, categories, products, website } = useStorefront();

  const product = useMemo(
    () => products.find((p) => p.slug === slug || p.id === slug) || null,
    [products, slug]
  );

  const images = useMemo(() => {
    if (!product) return [];
    return [product.mainImage, ...(product.additionalImages || [])].filter(Boolean);
  }, [product]);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedColour, setSelectedColour] = useState<string>('');
  const [selectedVariant, setSelectedVariant] = useState<string>('');

  useEffect(() => {
    setActiveImageIdx(0);
    setLightboxOpen(false);
    setSelectedColour(product?.colours?.[0] || '');
    setSelectedVariant(product?.variants?.[0] || '');
  }, [product?.id]);

  // Update page title & Product structured data cleanly (without prices or fabricated ratings)
  useEffect(() => {
    if (!product) return;
    document.title = `${product.productName} | ${business.businessName}`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        `${product.productName} (${product.productCode}) in ${product.categoryName} at Royyce Furniture, Tellapur, Hyderabad. ${product.shortDescription}`
      );
    }
    return () => {
      if (website.seoTitle) document.title = website.seoTitle;
      if (metaDesc && website.seoDescription) {
        metaDesc.setAttribute('content', website.seoDescription);
      }
    };
  }, [product, business.businessName, website.seoTitle, website.seoDescription]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight' && images.length > 1) {
        setActiveImageIdx((prev) => (prev + 1) % images.length);
      }
      if (e.key === 'ArrowLeft' && images.length > 1) {
        setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, images.length]);

  if (!product) {
    return (
      <div className="pt-32 pb-24 bg-[#F2EEE5] min-h-screen px-4">
        <div className="max-w-xl mx-auto bg-white border border-[#151719]/10 p-10 text-center">
          <p className="text-xs tracking-[0.2em] uppercase text-[#8C7032] font-semibold mb-2">
            Catalogue
          </p>
          <h1 className="font-display text-3xl text-[#151719] mb-3">
            Furniture Piece Not Found
          </h1>
          <p className="text-sm text-[#383A3D] mb-7">
            This item may have been archived or moved. Explore our current showroom collections below.
          </p>
          <Link
            to="/collections"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#151719] text-[#F2EEE5] text-xs font-semibold tracking-wider uppercase hover:bg-[#B89B54] hover:text-[#101113] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Collections</span>
          </Link>
        </div>
      </div>
    );
  }

  const categoryObj = categories.find(
    (c) => c.id === product.categoryId || c.name === product.categoryName
  );
  const relatedProducts = products
    .filter(
      (p) =>
        p.id !== product.id &&
        p.publicationStatus === 'Published' &&
        p.availabilityStatus !== 'Discontinued' &&
        p.categoryId === product.categoryId
    )
    .slice(0, 3);

  const whatsappUrl = buildProductWhatsAppUrl(business.whatsappNumber, product, {
    colour: selectedColour || undefined,
    variant: selectedVariant || undefined,
  });

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.productName,
    sku: product.productCode,
    category: product.categoryName,
    description: product.description || product.shortDescription,
    material: product.material,
    brand: {
      '@type': 'Brand',
      name: business.businessName,
    },
  };

  return (
    <div className="pt-20 bg-[#F2EEE5] min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#383A3D] mb-8">
          <Link to="/" className="hover:text-[#8C7032]">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to="/collections" className="hover:text-[#8C7032]">Collections</Link>
          <span aria-hidden="true">/</span>
          {categoryObj ? (
            <Link to={`/collections/${categoryObj.slug}`} className="hover:text-[#8C7032]">
              {product.categoryName}
            </Link>
          ) : (
            <span>{product.categoryName}</span>
          )}
          <span aria-hidden="true">/</span>
          <span className="text-[#151719] font-medium">{product.productName}</span>
        </nav>

        {/* Main 2-Column Product Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-[4/3] bg-[#151719] border border-[#151719]/10 overflow-hidden group">
              <SmartImage
                src={images[activeImageIdx] || product.mainImage}
                alt={`${product.productName} view ${activeImageIdx + 1}`}
                loading="eager"
                className="w-full h-full object-cover"
                fallbackLabel={product.productName}
              />
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Enlarge product photograph"
                className="absolute bottom-4 right-4 inline-flex items-center gap-2 px-3.5 py-2 bg-[#151719]/85 text-[#F2EEE5] text-xs font-medium tracking-wider uppercase hover:bg-[#B89B54] hover:text-[#101113] transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Enlarge</span>
              </button>
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`aspect-[4/3] overflow-hidden border-2 transition-colors cursor-pointer bg-[#151719] ${
                      idx === activeImageIdx
                        ? 'border-[#B89B54]'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <SmartImage
                      src={img}
                      alt={`${product.productName} thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Specifications & Enquiry Module (Strictly NO prices!) */}
          <div className="lg:col-span-5 bg-white border border-[#151719]/10 p-7 sm:p-8 lg:sticky lg:top-28">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#383A3D] mb-3">
              <span className="font-semibold tracking-wider uppercase text-[#8C7032]">
                {product.categoryName}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Code: {product.productCode}</span>
              {website.showAvailabilityLabels && (
                <>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-semibold ${
                      product.availabilityStatus === 'Available'
                        ? 'text-emerald-800'
                        : 'text-amber-800'
                    }`}
                  >
                    {product.availabilityStatus}
                  </span>
                </>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-3xl text-[#151719] font-semibold leading-snug mb-4">
              {product.productName}
            </h1>

            <p className="text-sm sm:text-base text-[#383A3D] leading-relaxed mb-6">
              {product.description || product.shortDescription}
            </p>

            {/* Specifications Table */}
            <dl className="border-t border-[#151719]/10 divide-y divide-[#151719]/10 text-sm mb-6">
              {product.material && (
                <div className="py-3 grid grid-cols-3 gap-3">
                  <dt className="text-xs uppercase tracking-wider text-[#383A3D]/75 font-semibold">
                    Material
                  </dt>
                  <dd className="col-span-2 text-[#151719]">{product.material}</dd>
                </div>
              )}
              {product.dimensions && (
                <div className="py-3 grid grid-cols-3 gap-3">
                  <dt className="text-xs uppercase tracking-wider text-[#383A3D]/75 font-semibold">
                    Dimensions
                  </dt>
                  <dd className="col-span-2 text-[#151719] tabular-nums">{product.dimensions}</dd>
                </div>
              )}
            </dl>

            {/* Interactive Colour Selector */}
            {product.colours && product.colours.length > 0 && (
              <div className="mb-5">
                <p className="text-xs uppercase tracking-wider text-[#383A3D]/80 font-semibold mb-2">
                  Colour Options
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colours.map((colour) => (
                    <button
                      key={colour}
                      type="button"
                      onClick={() => setSelectedColour(colour)}
                      className={`px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                        selectedColour === colour
                          ? 'bg-[#151719] text-[#D6BD7C] border-[#151719]'
                          : 'bg-[#F2EEE5]/60 text-[#151719] border-[#151719]/15 hover:border-[#B89B54]'
                      }`}
                    >
                      {colour}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Interactive Variant Selector */}
            {product.variants && product.variants.length > 0 && (
              <div className="mb-7">
                <p className="text-xs uppercase tracking-wider text-[#383A3D]/80 font-semibold mb-2">
                  Available Variants
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                        selectedVariant === variant
                          ? 'bg-[#151719] text-[#D6BD7C] border-[#151719]'
                          : 'bg-[#F2EEE5]/60 text-[#151719] border-[#151719]/15 hover:border-[#B89B54]'
                      }`}
                    >
                      {variant}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Primary Enquiry Actions (WhatsApp + Call) */}
            <div className="space-y-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#B89B54] text-[#101113] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#D6BD7C] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Enquire for Price on WhatsApp</span>
              </a>

              <a
                href={`tel:${business.phoneTel}`}
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#151719] text-[#F2EEE5] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#383A3D] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#D6BD7C]" />
                <span>Call Showroom · {business.phoneDisplay}</span>
              </a>
            </div>

            <p className="text-xs text-[#383A3D]/75 mt-4 leading-relaxed">
              Visit our showroom on Space Station Road, Tellapur ({business.openingHours}) to experience materials and customisations in person.
            </p>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 pt-14 border-t border-[#151719]/10">
            <div className="flex items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs tracking-[0.2em] uppercase text-[#8C7032] font-semibold mb-1">
                  More In {product.categoryName}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl text-[#151719] font-semibold">
                  Related Furniture
                </h2>
              </div>
              {categoryObj && (
                <Link
                  to={`/collections/${categoryObj.slug}`}
                  className="text-xs font-semibold tracking-wider uppercase text-[#151719] hover:text-[#8C7032]"
                >
                  View All
                </Link>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#101113]/95 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged product image viewer"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close image viewer"
            className="absolute top-5 right-5 p-2.5 text-[#F2EEE5] hover:text-[#D6BD7C] cursor-pointer"
          >
            <X className="w-7 h-7" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={() =>
                setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length)
              }
              aria-label="Previous image"
              className="absolute left-4 p-3 text-[#F2EEE5] hover:text-[#D6BD7C] cursor-pointer"
            >
              <ChevronLeft className="w-8 h-8" />
            </button>
          )}

          <div className="max-w-5xl w-full max-h-[85vh] flex flex-col items-center">
            <SmartImage
              src={images[activeImageIdx] || product.mainImage}
              alt={`${product.productName} enlarged view`}
              className="max-h-[78vh] w-auto object-contain"
            />
            <p className="text-xs text-[#F2EEE5]/75 mt-3">
              {product.productName} · {activeImageIdx + 1} / {images.length}
            </p>
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={() => setActiveImageIdx((prev) => (prev + 1) % images.length)}
              aria-label="Next image"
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
