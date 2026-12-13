import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { useStorefront } from '../context/StorefrontContext';
import { buildProductWhatsAppUrl } from '../lib/whatsapp';
import { Product } from '../types/royyce';
import { SmartImage } from './SmartImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { business, website } = useStorefront();
  const whatsappHref = buildProductWhatsAppUrl(business.whatsappNumber, product);
  const isAvailable = product.availabilityStatus === 'Available';

  return (
    <article className="group bg-white border border-[#151719]/10 flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/products/${product.slug}`} className="block relative aspect-[4/3] overflow-hidden bg-[#151719]">
        <SmartImage
          src={product.mainImage}
          alt={`${product.productName} — ${product.categoryName} at Royyce Furniture`}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          fallbackLabel={product.productName}
        />
      </Link>

      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          {/* Unboxed clean metadata line (zero pill enclosures) */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#383A3D]/80 mb-2">
            <span className="font-medium tracking-wide uppercase text-[#8C7032]">
              {product.categoryName}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-[#383A3D]/70">{product.productCode}</span>
            {website.showAvailabilityLabels && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className={`font-medium ${
                    isAvailable ? 'text-emerald-800' : 'text-amber-800'
                  }`}
                >
                  {product.availabilityStatus}
                </span>
              </>
            )}
          </div>

          <h3 className="font-display text-lg font-semibold text-[#151719] leading-snug mb-2">
            <Link
              to={`/products/${product.slug}`}
              className="hover:text-[#8C7032] transition-colors"
            >
              {product.productName}
            </Link>
          </h3>

          <p className="text-sm text-[#383A3D] leading-relaxed line-clamp-2 mb-5">
            {product.shortDescription}
          </p>
        </div>

        <div className="pt-4 border-t border-[#151719]/10 flex items-center justify-between gap-3">
          <Link
            to={`/products/${product.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase text-[#151719] hover:text-[#8C7032] transition-colors whitespace-nowrap"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#151719] text-[#F2EEE5] text-xs font-semibold tracking-wider uppercase hover:bg-[#B89B54] hover:text-[#101113] transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Enquire for Price</span>
          </a>
        </div>
      </div>
    </article>
  );
}
