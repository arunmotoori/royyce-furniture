import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Star, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStorefront } from '../context/StorefrontContext';

type SortOption = 'featured' | 'name-asc' | 'name-desc' | 'code-asc';

export function CollectionsPage() {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const navigate = useNavigate();
  const { categories, products, website, loading, hasLiveProducts } = useStorefront();

  const [searchTerm, setSearchTerm] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState<'All' | 'Available' | 'Out of Stock'>('All');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [visibleLimit, setVisibleLimit] = useState(website.cataloguePageSize || 12);

  useEffect(() => {
    setVisibleLimit(website.cataloguePageSize || 12);
  }, [categorySlug, website.cataloguePageSize]);

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === categorySlug) || null,
    [categories, categorySlug]
  );

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    const list = products.filter((p) => {
      if (p.publicationStatus !== 'Published' || p.availabilityStatus === 'Discontinued') {
        return false;
      }
      if (activeCategory && p.categoryId !== activeCategory.id && p.categoryName !== activeCategory.name) {
        return false;
      }
      if (availabilityFilter !== 'All' && p.availabilityStatus !== availabilityFilter) {
        return false;
      }
      if (featuredOnly && !p.isFeatured) {
        return false;
      }
      if (q) {
        const hay = `${p.productName} ${p.productCode} ${p.categoryName} ${p.material}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'featured') {
        if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
        return a.productName.localeCompare(b.productName);
      }
      if (sortBy === 'name-asc') return a.productName.localeCompare(b.productName);
      if (sortBy === 'name-desc') return b.productName.localeCompare(a.productName);
      return a.productCode.localeCompare(b.productCode);
    });
  }, [products, activeCategory, availabilityFilter, featuredOnly, searchTerm, sortBy]);

  const paginatedProducts = filteredProducts.slice(0, visibleLimit);
  const hasMore = filteredProducts.length > paginatedProducts.length;

  const clearFilters = () => {
    setSearchTerm('');
    setAvailabilityFilter('All');
    setFeaturedOnly(false);
    setSortBy('featured');
    if (categorySlug) navigate('/collections');
  };

  return (
    <div className="pt-20 bg-[#F2EEE5] min-h-screen">
      {/* Page Banner */}
      <section className="bg-[#151719] text-[#F2EEE5] py-16 border-b border-[#B89B54]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs tracking-[0.2em] uppercase text-[#D6BD7C] font-medium mb-2">
            Royyce Furniture Catalogue
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-white font-semibold mb-4">
            {activeCategory ? activeCategory.name : 'All Furniture Collections'}
          </h1>
          <p className="text-sm sm:text-base text-[#F2EEE5]/80 max-w-2xl leading-relaxed">
            {activeCategory
              ? activeCategory.description
              : 'Explore bespoke sofas, beds, mattresses, dining tables, imported statement pieces, curtains, recliners, office suites, and wardrobes. Enquire directly via WhatsApp for pricing and showroom availability.'}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Category Switcher */}
        <div className="mb-8 overflow-x-auto pb-2">
          <div className="flex items-center gap-2 min-w-max">
            <Link
              to="/collections"
              className={`px-4 py-2 text-xs font-semibold tracking-wider uppercase border transition-colors whitespace-nowrap ${
                !activeCategory
                  ? 'bg-[#151719] text-[#D6BD7C] border-[#151719]'
                  : 'bg-white text-[#151719] border-[#151719]/15 hover:border-[#B89B54]'
              }`}
            >
              All Collections
            </Link>
            {categories.map((cat) => {
              const isSelected = activeCategory?.id === cat.id;
              return (
                <Link
                  key={cat.id}
                  to={`/collections/${cat.slug}`}
                  className={`px-4 py-2 text-xs font-semibold tracking-wider uppercase border transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#151719] text-[#D6BD7C] border-[#151719]'
                      : 'bg-white text-[#151719] border-[#151719]/15 hover:border-[#B89B54]'
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="bg-white border border-[#151719]/10 p-4 sm:p-5 mb-10 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#383A3D]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by product name or code (e.g., RF-SF-101)..."
              aria-label="Search furniture by name or code"
              className="w-full pl-10 pr-9 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15 text-[#151719] placeholder:text-[#383A3D]/55 focus:outline-none focus:border-[#B89B54]"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#383A3D]/60 hover:text-[#151719] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-3 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#8C7032] shrink-0" />
            <select
              value={availabilityFilter}
              onChange={(e) =>
                setAvailabilityFilter(e.target.value as 'All' | 'Available' | 'Out of Stock')
              }
              aria-label="Filter by availability"
              className="w-full py-2.5 px-3 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15 text-[#151719] focus:outline-none focus:border-[#B89B54]"
            >
              <option value="All">All Availability</option>
              <option value="Available">Available</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="button"
              onClick={() => setFeaturedOnly((prev) => !prev)}
              className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-semibold tracking-wider uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                featuredOnly
                  ? 'bg-[#B89B54] text-[#101113] border-[#B89B54]'
                  : 'bg-[#F2EEE5]/50 text-[#151719] border-[#151719]/15 hover:border-[#B89B54]'
              }`}
            >
              <Star className="w-3.5 h-3.5" />
              <span>Featured Only</span>
            </button>
          </div>

          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort furniture"
              className="w-full py-2.5 px-3 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15 text-[#151719] focus:outline-none focus:border-[#B89B54]"
            >
              <option value="featured">Featured First</option>
              <option value="name-asc">Name: A to Z</option>
              <option value="name-desc">Name: Z to A</option>
              <option value="code-asc">Product Code</option>
            </select>
          </div>
        </div>

        {/* Results Meta */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 text-xs text-[#383A3D]">
          <p className="tabular-nums">
            Showing <span className="font-semibold text-[#151719]">{paginatedProducts.length}</span> of{' '}
            <span className="font-semibold text-[#151719]">{filteredProducts.length}</span> pieces
            {!hasLiveProducts && ' (initial demonstration catalogue)'}
          </p>
          {(searchTerm || availabilityFilter !== 'All' || featuredOnly || activeCategory) && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold uppercase tracking-wider text-[#8C7032] hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="bg-white border border-[#151719]/10 h-96 animate-pulse" />
            ))}
          </div>
        ) : paginatedProducts.length === 0 ? (
          <div className="bg-white border border-[#151719]/10 p-12 text-center">
            <h2 className="font-display text-2xl text-[#151719] mb-2">
              No matching furniture pieces found
            </h2>
            <p className="text-sm text-[#383A3D] max-w-md mx-auto mb-6">
              Try adjusting your search or category filter, or contact our Tellapur showroom directly for bespoke options.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="px-6 py-2.5 bg-[#151719] text-[#F2EEE5] text-xs font-semibold tracking-wider uppercase hover:bg-[#B89B54] hover:text-[#101113] transition-colors cursor-pointer"
            >
              View All Collections
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {paginatedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {hasMore && (
              <div className="mt-12 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleLimit((prev) => prev + (website.cataloguePageSize || 12))}
                  className="px-8 py-3 bg-[#151719] text-[#F2EEE5] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#B89B54] hover:text-[#101113] transition-colors cursor-pointer"
                >
                  Load More Furniture
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
