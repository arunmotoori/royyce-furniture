import React, { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, Clock, MessageCircle, Phone, User } from 'lucide-react';
import { SmartImage } from '../components/SmartImage';
import { useStorefront } from '../context/StorefrontContext';
import { buildGeneralWhatsAppUrl } from '../lib/whatsapp';

function formatBlogDate(dateStr: string): string {
  if (!dateStr) return '';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Safely renders plain-text structured blog content (paragraphs, ## headings, and - bullet lists)
 * purely via React JSX nodes with zero raw HTML injection.
 */
function ArticleContentRenderer({ content }: { content: string }) {
  const blocks = useMemo(() => {
    return content
      .split(/\n\s*\n/)
      .map((block) => block.trim())
      .filter(Boolean);
  }, [content]);

  return (
    <div className="space-y-6 text-[#151719]/90 leading-relaxed">
      {blocks.map((block, idx) => {
        const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
        const firstLine = lines[0] || '';

        if (firstLine.startsWith('## ')) {
          const headingText = firstLine.replace(/^##\s+/, '');
          const restLines = lines.slice(1);
          const allBullets = restLines.length > 0 && restLines.every((l) => l.startsWith('- '));

          return (
            <div key={idx} className="pt-2 space-y-3">
              <h2 className="font-display text-2xl sm:text-3xl text-[#151719] font-semibold">
                {headingText}
              </h2>
              {allBullets ? (
                <ul className="space-y-2.5 pl-5 list-disc marker:text-[#B89B54] text-base text-[#383A3D]">
                  {restLines.map((line, li) => (
                    <li key={li}>{line.replace(/^-\s+/, '')}</li>
                  ))}
                </ul>
              ) : (
                restLines.map((line, li) => (
                  <p key={li} className="text-base text-[#383A3D] leading-[1.8]">
                    {line}
                  </p>
                ))
              )}
            </div>
          );
        }

        if (lines.every((l) => l.startsWith('- '))) {
          return (
            <ul key={idx} className="space-y-2.5 pl-5 list-disc marker:text-[#B89B54] text-base text-[#383A3D]">
              {lines.map((line, li) => (
                <li key={li}>{line.replace(/^-\s+/, '')}</li>
              ))}
            </ul>
          );
        }

        return (
          <p key={idx} className="text-base sm:text-[17px] text-[#383A3D] leading-[1.85]">
            {lines.join(' ')}
          </p>
        );
      })}
    </div>
  );
}

export function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { blogs, business, website } = useStorefront();

  const post = useMemo(
    () => blogs.find((b) => b.slug === slug || b.id === slug) || null,
    [blogs, slug]
  );

  useEffect(() => {
    if (!post) return;
    document.title = `${post.title} | ${business.businessName}`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', post.excerpt || `${post.title} — ${business.businessName}`);
    }
    return () => {
      if (website.seoTitle) document.title = website.seoTitle;
      if (metaDesc && website.seoDescription) {
        metaDesc.setAttribute('content', website.seoDescription);
      }
    };
  }, [post, business.businessName, website.seoTitle, website.seoDescription]);

  if (!post) {
    return (
      <div className="pt-32 pb-24 bg-[#F2EEE5] min-h-screen px-4">
        <div className="max-w-xl mx-auto bg-white border border-[#151719]/10 p-10 text-center">
          <p className="text-xs tracking-[0.2em] uppercase text-[#8C7032] font-semibold mb-2">
            Showroom Journal
          </p>
          <h1 className="font-display text-3xl text-[#151719] mb-3">
            Article Not Found
          </h1>
          <p className="text-sm text-[#383A3D] mb-7">
            This journal article may have been moved or saved as a draft. Browse our latest interior design guides below.
          </p>
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#151719] text-[#F2EEE5] text-xs font-semibold tracking-wider uppercase hover:bg-[#B89B54] hover:text-[#101113] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Articles</span>
          </Link>
        </div>
      </div>
    );
  }

  const relatedPosts = blogs.filter((b) => b.id !== post.id).slice(0, 2);
  const whatsappUrl = buildGeneralWhatsAppUrl(business.whatsappNumber);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedDate,
    author: {
      '@type': 'Organization',
      name: post.authorName || business.businessName,
    },
    publisher: {
      '@type': 'Organization',
      name: business.businessName,
    },
  };

  return (
    <div className="pt-20 bg-[#F2EEE5] min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleSchema).replace(/</g, '\\u003c'),
        }}
      />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#383A3D] mb-8">
          <Link to="/" className="hover:text-[#8C7032]">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to="/blog" className="hover:text-[#8C7032]">Blogs</Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#151719] font-medium line-clamp-1">{post.title}</span>
        </nav>

        {/* Article Header */}
        <header className="mb-8">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#383A3D] mb-4">
            <span className="font-semibold tracking-[0.15em] uppercase text-[#8C7032]">
              {post.category}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#8C7032]" />
              {formatBlogDate(post.publishedDate)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#8C7032]" />
              {post.readTime}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#8C7032]" />
              {post.authorName}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[#151719] font-semibold leading-tight mb-5 text-balance">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="text-base sm:text-lg text-[#383A3D] leading-relaxed border-l-2 border-[#B89B54] pl-4">
              {post.excerpt}
            </p>
          )}
        </header>

        {/* Cover Photograph */}
        {post.coverImage && (
          <div className="aspect-[16/9] bg-[#151719] border border-[#151719]/10 overflow-hidden mb-10">
            <SmartImage
              src={post.coverImage}
              alt={post.title}
              loading="eager"
              className="w-full h-full object-cover"
              fallbackLabel={post.title}
            />
          </div>
        )}

        {/* Body Content */}
        <div className="bg-white border border-[#151719]/10 p-7 sm:p-11 mb-10">
          <ArticleContentRenderer content={post.content} />

          {post.tags && post.tags.length > 0 && (
            <div className="mt-10 pt-6 border-t border-[#151719]/10 flex flex-wrap items-center gap-2">
              <span className="text-xs uppercase tracking-wider text-[#383A3D]/70 font-semibold mr-1">
                Topics:
              </span>
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-[#F2EEE5] text-xs font-medium text-[#151719] border border-[#151719]/10"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Showroom Consultation Banner */}
        <div className="bg-[#151719] text-[#F2EEE5] border border-[#B89B54]/30 p-7 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-6 mb-14">
          <div className="max-w-xl">
            <p className="text-xs tracking-[0.2em] uppercase text-[#D6BD7C] font-medium mb-1.5">
              Speak With Our Tellapur Specialists
            </p>
            <h2 className="font-display text-2xl text-white font-semibold mb-2">
              Looking to customise dimensions or upholstery for your home?
            </h2>
            <p className="text-sm text-[#F2EEE5]/75">
              Visit our showroom on Space Station Road or connect directly on WhatsApp for personalised guidance.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#B89B54] text-[#101113] text-xs font-semibold tracking-wider uppercase hover:bg-[#D6BD7C] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Enquiry</span>
            </a>
            <a
              href={`tel:${business.phoneTel}`}
              className="inline-flex items-center gap-2 px-5 py-3 border border-[#D6BD7C]/45 text-[#F2EEE5] text-xs font-semibold tracking-wider uppercase hover:border-[#D6BD7C] transition-colors"
            >
              <Phone className="w-4 h-4 text-[#D6BD7C]" />
              <span>Call Showroom</span>
            </a>
          </div>
        </div>

        {/* Related Articles */}
        {relatedPosts.length > 0 && (
          <section className="pt-10 border-t border-[#151719]/10">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs tracking-[0.2em] uppercase text-[#8C7032] font-semibold mb-1">
                  Continue Reading
                </p>
                <h2 className="font-display text-2xl text-[#151719] font-semibold">
                  More From Our Journal
                </h2>
              </div>
              <Link
                to="/blog"
                className="text-xs font-semibold tracking-wider uppercase text-[#151719] hover:text-[#8C7032]"
              >
                All Articles
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
              {relatedPosts.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/blog/${rel.slug}`}
                  className="group bg-white border border-[#151719]/10 overflow-hidden flex flex-col"
                >
                  <div className="aspect-[16/9] bg-[#151719] overflow-hidden">
                    <SmartImage
                      src={rel.coverImage}
                      alt={rel.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      fallbackLabel={rel.title}
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-[#8C7032] font-semibold mb-1.5">
                        {rel.category} · {rel.readTime}
                      </p>
                      <h3 className="font-display text-lg text-[#151719] font-semibold group-hover:text-[#8C7032] transition-colors mb-2">
                        {rel.title}
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#151719] pt-2">
                      <span>Read Article</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
