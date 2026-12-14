import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, Search, X } from 'lucide-react';
import { SmartImage } from '../components/SmartImage';
import { useStorefront } from '../context/StorefrontContext';
import { BLOG_CATEGORIES, BlogCategory, BlogPost } from '../types/royyce';

function formatBlogDate(dateStr: string): string {
  if (!dateStr) return '';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function BlogListPage() {
  const { blogs, business, website } = useStorefront();
  const [selectedCategory, setSelectedCategory] = useState<'All' | BlogCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(9);

  useEffect(() => {
    document.title = `Journal & Buying Guides | ${business.businessName}`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        `Explore luxury furniture buying guides, natural stone & upholstery care tips, and interior design inspiration from ${business.businessName} in Tellapur, Hyderabad.`
      );
    }
    return () => {
      if (website.seoTitle) document.title = website.seoTitle;
      if (metaDesc && website.seoDescription) {
        metaDesc.setAttribute('content', website.seoDescription);
      }
    };
  }, [business.businessName, website.seoTitle, website.seoDescription]);

  const filteredBlogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return blogs.filter((post) => {
      if (selectedCategory !== 'All' && post.category !== selectedCategory) {
        return false;
      }
      if (q) {
        const hay = `${post.title} ${post.excerpt} ${post.category} ${(post.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [blogs, selectedCategory, searchQuery]);

  const featuredLead: BlogPost | null =
    selectedCategory === 'All' && !searchQuery.trim()
      ? filteredBlogs.find((b) => b.isFeatured) || filteredBlogs[0] || null
      : null;

  const gridPosts = featuredLead
    ? filteredBlogs.filter((b) => b.id !== featuredLead.id).slice(0, visibleCount)
    : filteredBlogs.slice(0, visibleCount);

  return (
    <div className="pt-20 bg-[#F2EEE5] min-h-screen">
      {/* Header Banner */}
      <section className="bg-[#151719] text-[#F2EEE5] py-16 border-b border-[#B89B54]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs tracking-[0.2em] uppercase text-[#D6BD7C] font-medium mb-2">
            Showroom Journal
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-white font-semibold mb-4">
            Design Guides &amp; Stories
          </h1>
          <p className="text-sm sm:text-base text-[#F2EEE5]/80 max-w-2xl leading-relaxed">
            Practical interior planning notes, material care rituals, and curated living perspectives from our Tellapur furniture showroom.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Category Filters & Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10">
          <div className="overflow-x-auto pb-1">
            <div className="flex items-center gap-2 min-w-max">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setVisibleCount(9);
                }}
                className={`px-4 py-2 text-xs font-semibold tracking-wider uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === 'All'
                    ? 'bg-[#151719] text-[#D6BD7C] border-[#151719]'
                    : 'bg-white text-[#151719] border-[#151719]/15 hover:border-[#B89B54]'
                }`}
              >
                All Articles
              </button>
              {BLOG_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setVisibleCount(9);
                  }}
                  className={`px-4 py-2 text-xs font-semibold tracking-wider uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-[#151719] text-[#D6BD7C] border-[#151719]'
                      : 'bg-white text-[#151719] border-[#151719]/15 hover:border-[#B89B54]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-[#383A3D]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              aria-label="Search blog articles"
              className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-[#151719]/15 text-[#151719] focus:outline-none focus:border-[#B89B54]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#383A3D]/60 hover:text-[#151719] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Empty State */}
        {filteredBlogs.length === 0 ? (
          <div className="bg-white border border-[#151719]/10 p-12 text-center">
            <h2 className="font-display text-2xl text-[#151719] mb-2">
              No matching articles found
            </h2>
            <p className="text-sm text-[#383A3D] mb-6">
              Try clearing your search filter or browsing all journal topics.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="px-6 py-2.5 bg-[#151719] text-[#F2EEE5] text-xs font-semibold tracking-wider uppercase cursor-pointer"
            >
              View All Articles
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Editorial Lead Feature */}
            {featuredLead && (
              <article className="bg-white border border-[#151719]/10 grid grid-cols-1 lg:grid-cols-12 overflow-hidden group">
                <Link
                  to={`/blog/${featuredLead.slug}`}
                  className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[380px] bg-[#151719] overflow-hidden block"
                >
                  <SmartImage
                    src={featuredLead.coverImage}
                    alt={featuredLead.title}
                    loading="eager"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    fallbackLabel={featuredLead.title}
                  />
                </Link>

                <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#383A3D]/80 mb-3">
                      <span className="font-semibold tracking-wider uppercase text-[#8C7032]">
                        {featuredLead.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#8C7032]" />
                        {formatBlogDate(featuredLead.publishedDate)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#8C7032]" />
                        {featuredLead.readTime}
                      </span>
                    </div>

                    <Link to={`/blog/${featuredLead.slug}`} className="block group-hover:text-[#8C7032] transition-colors">
                      <h2 className="font-display text-2xl sm:text-3xl text-[#151719] font-semibold leading-snug mb-4">
                        {featuredLead.title}
                      </h2>
                    </Link>

                    <p className="text-sm sm:text-base text-[#383A3D] leading-relaxed mb-6">
                      {featuredLead.excerpt}
                    </p>
                  </div>

                  <div className="pt-5 border-t border-[#151719]/10 flex items-center justify-between gap-4">
                    <span className="text-xs text-[#383A3D]/80 font-medium">
                      By {featuredLead.authorName}
                    </span>
                    <Link
                      to={`/blog/${featuredLead.slug}`}
                      className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.12em] uppercase text-[#151719] hover:text-[#8C7032] transition-colors whitespace-nowrap"
                    >
                      <span>Read Article</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            )}

            {/* Editorial Grid */}
            {gridPosts.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {gridPosts.map((post) => (
                  <article
                    key={post.id}
                    className="group bg-white border border-[#151719]/10 flex flex-col overflow-hidden"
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
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#383A3D]/80 mb-2.5">
                          <span className="font-semibold tracking-wider uppercase text-[#8C7032]">
                            {post.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{post.readTime}</span>
                        </div>

                        <Link to={`/blog/${post.slug}`} className="block">
                          <h2 className="font-display text-xl text-[#151719] font-semibold leading-snug mb-2.5 group-hover:text-[#8C7032] transition-colors">
                            {post.title}
                          </h2>
                        </Link>

                        <p className="text-sm text-[#383A3D] leading-relaxed line-clamp-3 mb-5">
                          {post.excerpt}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-[#151719]/10 flex items-center justify-between text-xs">
                        <span className="text-[#383A3D]/75">
                          {formatBlogDate(post.publishedDate)}
                        </span>
                        <Link
                          to={`/blog/${post.slug}`}
                          className="inline-flex items-center gap-1.5 font-semibold tracking-wider uppercase text-[#151719] group-hover:text-[#8C7032] transition-colors"
                        >
                          <span>Read More</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Load More */}
            {filteredBlogs.length > visibleCount + (featuredLead ? 1 : 0) && (
              <div className="text-center pt-4">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 6)}
                  className="px-7 py-3 border border-[#151719]/25 bg-white text-[#151719] text-xs font-semibold tracking-wider uppercase hover:border-[#B89B54] hover:text-[#8C7032] transition-colors cursor-pointer"
                >
                  Load More Articles
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
