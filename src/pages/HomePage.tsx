import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  ExternalLink,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { SmartImage } from '../components/SmartImage';
import { useStorefront } from '../context/StorefrontContext';
import { buildDirectionsUrl, buildGeneralWhatsAppUrl } from '../lib/whatsapp';

const WHY_CHOOSE_PILLARS = [
  {
    index: '01',
    title: 'Carefully Selected Furniture',
    description:
      'Every sofa, bed, dining ensemble, and accent piece in our Tellapur showroom is selected for structural balance, comfort, and lasting materials.',
  },
  {
    index: '02',
    title: 'Elegant Designs',
    description:
      'Timeless silhouettes combining warm timber, honed stone, tailored upholstery, and refined metallic accents suited to modern Indian residences.',
  },
  {
    index: '03',
    title: 'Comfort and Quality',
    description:
      'Designed for daily living with supportive seating ergonomics, tactile fabrics, and thoughtful proportions across every room.',
  },
  {
    index: '04',
    title: 'Personalised Showroom Assistance',
    description:
      'Visit our Space Station Road showroom seven days a week for one-on-one guidance on dimensions, finishes, and room placement.',
  },
];

export function HomePage() {
  const { business, blogs, categories, homepage, products, testimonials, hasLiveProducts } = useStorefront();

  const latestBlogs = blogs.slice(0, 3);

  const featuredCategories = (() => {
    if (homepage.featuredCategoryIds?.length) {
      const picked = homepage.featuredCategoryIds
        .map((id) => categories.find((c) => c.id === id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c));
      if (picked.length > 0) return picked.slice(0, 6);
    }
    return categories.slice(0, 6);
  })();

  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 6);
  const displayedProducts = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 6);

  const whatsappGeneral = buildGeneralWhatsAppUrl(business.whatsappNumber);
  const directionsUrl = buildDirectionsUrl(
    business.googleMapsQuery || `${business.businessName}, ${business.address}`,
    business.latitude,
    business.longitude,
    business.placeId
  );

  return (
    <div>
      {/* Section 1: Hero */}
      <section className="relative min-h-[88vh] bg-[#101113] flex items-end lg:items-center pt-24 pb-16 lg:pb-20 overflow-hidden">
        <div className="absolute inset-0">
          <SmartImage
            src={homepage.heroImage}
            alt="Royyce Furniture luxury living room showcase"
            loading="eager"
            className="w-full h-full object-cover"
            fallbackLabel="ROYYCE FURNITURE"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#101113]/92 via-[#101113]/68 to-[#101113]/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101113]/80 via-transparent to-[#101113]/40" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.22em] uppercase text-[#D6BD7C] font-medium mb-4">
              Tellapur, Hyderabad Showroom
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-[1.08] tracking-tight mb-6 text-balance">
              {homepage.heroHeading}
            </h1>
            <p className="text-base sm:text-lg text-[#F2EEE5]/85 leading-relaxed max-w-xl mb-9">
              {homepage.heroSubheading}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/collections"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#B89B54] text-[#101113] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#D6BD7C] transition-colors whitespace-nowrap"
              >
                <span>{homepage.heroPrimaryCta || 'EXPLORE OUR COLLECTION'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 border border-[#D6BD7C]/55 bg-[#151719]/50 backdrop-blur-sm text-[#F2EEE5] text-xs font-semibold tracking-[0.14em] uppercase hover:border-[#D6BD7C] hover:bg-[#151719]/80 transition-colors whitespace-nowrap"
              >
                <span>{homepage.heroSecondaryCta || 'VISIT OUR SHOWROOM'}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Explore Our Collections */}
      <section className="py-20 lg:py-24 bg-[#F2EEE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#8C7032] font-semibold mb-2">
                Curated Categories
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-[#151719] font-semibold">
                Explore Our Collections
              </h2>
            </div>
            <Link
              to="/collections"
              className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#151719] hover:text-[#8C7032] transition-colors whitespace-nowrap"
            >
              <span>View All {categories.length} Categories</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {featuredCategories.map((category) => (
              <Link
                key={category.id}
                to={`/collections/${category.slug}`}
                className="group relative aspect-[4/3] overflow-hidden bg-[#151719] block"
              >
                <SmartImage
                  src={category.imageUrl}
                  alt={`${category.name} collection at Royyce Furniture`}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  fallbackLabel={category.name}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101113]/88 via-[#101113]/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-4">
                  <div>
                    <h3 className="font-display text-2xl text-white font-medium mb-1">
                      {category.name}
                    </h3>
                    <span className="inline-flex items-center gap-1.5 text-xs tracking-[0.12em] uppercase text-[#D6BD7C] font-medium">
                      <span>Explore Collection</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Featured Furniture */}
      <section className="py-20 lg:py-24 bg-white border-y border-[#151719]/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#8C7032] font-semibold mb-2">
                Signature Pieces
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-[#151719] font-semibold">
                Featured Furniture
              </h2>
              {!hasLiveProducts && (
                <p className="text-xs text-[#383A3D]/70 mt-2">
                  Showcasing initial showroom curation — manage live inventory anytime via the Owner Console.
                </p>
              )}
            </div>
            <Link
              to="/collections"
              className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#151719]/20 text-xs font-semibold tracking-[0.14em] uppercase text-[#151719] hover:border-[#B89B54] hover:text-[#8C7032] transition-colors whitespace-nowrap"
            >
              <span>Browse Full Catalogue</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Why Choose Royyce Furniture? */}
      <section className="py-20 lg:py-24 bg-[#151719] text-[#F2EEE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14">
            <p className="text-xs tracking-[0.2em] uppercase text-[#D6BD7C] font-medium mb-2">
              The Royyce Standard
            </p>
            <h2 className="font-display text-3xl sm:text-4xl text-white font-semibold">
              Why Choose Royyce Furniture?
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {WHY_CHOOSE_PILLARS.map((item) => (
              <div
                key={item.index}
                className="border-t border-[#B89B54]/40 pt-6 flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-xs text-[#D6BD7C] tracking-widest block mb-3">
                    {item.index}
                  </span>
                  <h3 className="font-display text-xl text-white font-medium mb-3">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#F2EEE5]/75 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: About Royyce Furniture */}
      <section className="py-20 lg:py-24 bg-[#F2EEE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-stretch">
            <div className="relative min-h-[340px] lg:min-h-[460px] bg-[#151719] overflow-hidden">
              <SmartImage
                src={homepage.showroomImage}
                alt="ROYYCE FURNITURE storefront in Tellapur, Hyderabad"
                className="w-full h-full object-cover"
                fallbackLabel="Royyce Showroom"
              />
            </div>

            <div className="flex flex-col justify-center py-4">
              <p className="text-xs tracking-[0.2em] uppercase text-[#8C7032] font-semibold mb-3">
                Our Showroom Story
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-[#151719] font-semibold leading-tight mb-6 text-balance">
                {homepage.aboutHeading}
              </h2>
              <p className="text-base text-[#151719]/85 leading-relaxed mb-5">
                {homepage.aboutLead}
              </p>
              <p className="text-sm text-[#383A3D] leading-relaxed mb-8">
                {homepage.aboutPhilosophy}
              </p>
              <div>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#151719] text-[#F2EEE5] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#B89B54] hover:text-[#101113] transition-colors"
                >
                  <span>Discover Royyce Furniture</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Optional Admin-Managed Client Testimonials */}
      {testimonials.length > 0 && (
        <section className="py-20 bg-white border-t border-[#151719]/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-12">
              <p className="text-xs tracking-[0.2em] uppercase text-[#8C7032] font-semibold mb-2">
                Client Impressions
              </p>
              <h2 className="font-display text-3xl text-[#151719] font-semibold">
                Words From Our Visitors
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="p-7 bg-[#F2EEE5]/60 border border-[#151719]/10 flex flex-col justify-between"
                >
                  <p className="text-sm text-[#151719] leading-relaxed mb-6">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <footer className="text-xs text-[#383A3D]">
                    <span className="font-semibold text-[#151719]">{t.clientName}</span>
                    {t.location ? (
                      <>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{t.location}</span>
                      </>
                    ) : null}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Editorial Blogs Preview */}
      {latestBlogs.length > 0 && (
        <section className="py-20 lg:py-24 bg-white border-t border-[#151719]/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <p className="text-xs tracking-[0.2em] uppercase text-[#8C7032] font-semibold mb-2">
                  Showroom Journal
                </p>
                <h2 className="font-display text-3xl sm:text-4xl text-[#151719] font-semibold">
                  Design Guides &amp; Furniture Care
                </h2>
              </div>
              <Link
                to="/blog"
                className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#151719] hover:text-[#8C7032] transition-colors whitespace-nowrap"
              >
                <span>Read All Articles</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {latestBlogs.map((post) => (
                <article
                  key={post.id}
                  className="group bg-[#F2EEE5]/45 border border-[#151719]/10 flex flex-col overflow-hidden"
                >
                  <Link
                    to={`/blog/${post.slug}`}
                    className="relative aspect-[4/3] bg-[#151719] overflow-hidden block"
                  >
                    <SmartImage
                      src={post.coverImage}
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      fallbackLabel={post.title}
                    />
                  </Link>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-[#8C7032] font-semibold mb-2">
                        {post.category} · {post.readTime}
                      </p>
                      <Link to={`/blog/${post.slug}`} className="block">
                        <h3 className="font-display text-xl text-[#151719] font-semibold leading-snug mb-2.5 group-hover:text-[#8C7032] transition-colors">
                          {post.title}
                        </h3>
                      </Link>
                      <p className="text-sm text-[#383A3D] leading-relaxed line-clamp-2 mb-5">
                        {post.excerpt}
                      </p>
                    </div>
                    <Link
                      to={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#151719] group-hover:text-[#8C7032] transition-colors pt-3 border-t border-[#151719]/10"
                    >
                      <span>Read Article</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 6: Visit Our Showroom */}
      <section className="py-20 lg:py-24 bg-[#101113] text-[#F2EEE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs tracking-[0.2em] uppercase text-[#D6BD7C] font-medium mb-3">
                Experience In Person
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-white font-semibold mb-6">
                Visit Our Tellapur Showroom
              </h2>

              <div className="space-y-5 text-sm text-[#F2EEE5]/85 mb-8">
                <div className="flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 text-[#B89B54] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white mb-0.5">{business.businessName}</p>
                    <p className="leading-relaxed">{business.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <Clock className="w-5 h-5 text-[#B89B54] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white mb-0.5">Showroom Hours</p>
                    <p>{business.openingHours}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <Phone className="w-5 h-5 text-[#B89B54] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white mb-0.5">Direct Showroom Line</p>
                    <a
                      href={`tel:${business.phoneTel}`}
                      className="text-[#D6BD7C] hover:underline tabular-nums"
                    >
                      {business.phoneDisplay}
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3.5">
                <a
                  href={`tel:${business.phoneTel}`}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#B89B54] text-[#101113] text-xs font-semibold tracking-wider uppercase hover:bg-[#D6BD7C] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Now</span>
                </a>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 border border-[#B89B54]/50 text-[#F2EEE5] text-xs font-semibold tracking-wider uppercase hover:border-[#D6BD7C] transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Get Directions</span>
                </a>
                <a
                  href={whatsappGeneral}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 border border-white/20 text-[#F2EEE5] text-xs font-semibold tracking-wider uppercase hover:border-[#D6BD7C] hover:text-[#D6BD7C] transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp Enquiry</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 relative min-h-[320px] bg-[#151719] border border-[#B89B54]/25 overflow-hidden">
              <SmartImage
                src={homepage.showroomImage}
                alt="Royyce Furniture showroom at Space Station Road, Tellapur"
                className="w-full h-full object-cover"
                fallbackLabel="ROYYCE FURNITURE"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 7: Instagram */}
      <section className="py-16 bg-[#F2EEE5] border-t border-[#151719]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-[#151719] text-[#D6BD7C] flex items-center justify-center shrink-0">
              <Instagram className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#8C7032] font-semibold mb-1">
                Follow Our Showroom
              </p>
              <h2 className="font-display text-2xl text-[#151719] font-semibold mb-1">
                Royyce Furniture on Instagram
              </h2>
              <p className="text-sm text-[#383A3D]">
                View new arrivals, showroom displays, and bespoke installations at @roycefurnitures.
              </p>
            </div>
          </div>

          <a
            href={business.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#151719] text-[#F2EEE5] text-xs font-semibold tracking-wider uppercase hover:bg-[#B89B54] hover:text-[#101113] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Visit Instagram Profile</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>
    </div>
  );
}
