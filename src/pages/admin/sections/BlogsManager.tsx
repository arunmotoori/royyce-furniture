import React, { useMemo, useState } from 'react';
import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  BookOpen,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { ImageUploadField } from '../../../components/admin/ImageUploadField';
import { SmartImage } from '../../../components/SmartImage';
import { db, handleFirestoreError, OperationType } from '../../../lib/firebase';
import { seedStarterBlogsOnly } from '../../../lib/seedDatabase';
import { clampString, clampStringList, sanitizeId, slugify } from '../../../lib/validation';
import {
  BLOG_CATEGORIES,
  BlogCategory,
  BlogPost,
  PublicationStatus,
} from '../../../types/royyce';

interface BlogsManagerProps {
  blogs: BlogPost[];
  onRefresh: () => Promise<void>;
}

interface BlogFormState {
  id: string;
  title: string;
  slug: string;
  slugTouched: boolean;
  category: BlogCategory;
  excerpt: string;
  content: string;
  coverImage: string;
  authorName: string;
  readTime: string;
  tagsText: string;
  publicationStatus: PublicationStatus;
  isFeatured: boolean;
  publishedDate: string;
}

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

const EMPTY_BLOG_FORM = (): BlogFormState => ({
  id: '',
  title: '',
  slug: '',
  slugTouched: false,
  category: 'Interior Design',
  excerpt: '',
  content: '',
  coverImage: '',
  authorName: 'Royyce Design Team',
  readTime: '4 min read',
  tagsText: '',
  publicationStatus: 'Published',
  isFeatured: false,
  publishedDate: getTodayIsoDate(),
});

export function BlogsManager({ blogs, onRefresh }: BlogsManagerProps) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | BlogCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Published' | 'Draft' | 'featured'>('all');

  const [editing, setEditing] = useState<BlogFormState | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null);

  const sortedBlogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...blogs]
      .filter((post) => {
        if (catFilter !== 'all' && post.category !== catFilter) return false;
        if (statusFilter === 'Published' && post.publicationStatus !== 'Published') return false;
        if (statusFilter === 'Draft' && post.publicationStatus !== 'Draft') return false;
        if (statusFilter === 'featured' && !post.isFeatured) return false;
        if (q) {
          const hay = `${post.title} ${post.category} ${post.authorName} ${(post.tags || []).join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (b.publishedDate || '').localeCompare(a.publishedDate || ''));
  }, [blogs, search, catFilter, statusFilter]);

  const openCreateModal = () => {
    setIsNew(true);
    setFormError(null);
    setEditing(EMPTY_BLOG_FORM());
  };

  const openEditModal = (post: BlogPost) => {
    setIsNew(false);
    setFormError(null);
    setEditing({
      id: post.id,
      title: post.title,
      slug: post.slug,
      slugTouched: true,
      category: post.category,
      excerpt: post.excerpt || '',
      content: post.content || '',
      coverImage: post.coverImage || '',
      authorName: post.authorName || 'Royyce Design Team',
      readTime: post.readTime || '4 min read',
      tagsText: (post.tags || []).join(', '),
      publicationStatus: post.publicationStatus,
      isFeatured: post.isFeatured,
      publishedDate: post.publishedDate || getTodayIsoDate(),
    });
  };

  const handleSeedStarterBlogs = async () => {
    setSeeding(true);
    setActionError(null);
    try {
      await seedStarterBlogsOnly();
      await onRefresh();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, 'blogs/starter-seed');
      } catch (formatted) {
        setActionError(
          formatted instanceof Error ? formatted.message : 'Unable to import starter articles.'
        );
      }
    } finally {
      setSeeding(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setFormError(null);

    const title = clampString(editing.title, 160);
    const content = editing.content.trim().slice(0, 15000);
    const authorName = clampString(editing.authorName, 80);
    const readTime = clampString(editing.readTime, 40) || '4 min read';
    const publishedDate = clampString(editing.publishedDate, 40) || getTodayIsoDate();

    if (title.length < 2) {
      setFormError('Article title must be at least 2 characters.');
      return;
    }
    if (content.length < 10) {
      setFormError('Article content must be at least 10 characters.');
      return;
    }
    if (authorName.length < 2) {
      setFormError('Author name must be at least 2 characters.');
      return;
    }

    const blogId = isNew
      ? sanitizeId(`${slugify(title)}-${Date.now().toString(36)}`, 'blog')
      : editing.id;

    const rawSlug = slugify(editing.slug.trim() || title);
    const slugTaken = blogs.some((b) => b.slug === rawSlug && b.id !== blogId);
    const finalSlug = slugTaken ? slugify(`${rawSlug}-${blogId.slice(-4)}`) : rawSlug;

    const excerpt =
      clampString(editing.excerpt, 400) ||
      clampString(content.replace(/##\s+/g, '').replace(/\s+/g, ' '), 220);

    const tags = clampStringList(editing.tagsText.split(','), 10, 48);

    setSaving(true);
    try {
      const payload = {
        title,
        slug: finalSlug,
        category: editing.category,
        excerpt,
        content,
        coverImage: clampString(editing.coverImage, 500),
        authorName,
        readTime,
        tags,
        publicationStatus: editing.publicationStatus,
        isFeatured: editing.isFeatured,
        publishedDate,
        updatedAt: serverTimestamp(),
      };

      if (isNew) {
        await setDoc(doc(db, 'blogs', blogId), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      } else {
        await updateDoc(doc(db, 'blogs', blogId), payload);
      }

      setEditing(null);
      await onRefresh();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `blogs/${blogId}`);
      } catch (formatted) {
        setFormError(formatted instanceof Error ? formatted.message : 'Unable to save article.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (post: BlogPost) => {
    setActionError(null);
    const nextStatus: PublicationStatus =
      post.publicationStatus === 'Published' ? 'Draft' : 'Published';
    try {
      await updateDoc(doc(db, 'blogs', post.id), {
        publicationStatus: nextStatus,
        updatedAt: serverTimestamp(),
      });
      await onRefresh();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `blogs/${post.id}`);
      } catch (formatted) {
        setActionError(
          formatted instanceof Error ? formatted.message : 'Unable to update publication status.'
        );
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setActionError(null);
    try {
      await deleteDoc(doc(db, 'blogs', deleteTarget.id));
      setDeleteTarget(null);
      await onRefresh();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `blogs/${deleteTarget.id}`);
      } catch (formatted) {
        setActionError(formatted instanceof Error ? formatted.message : 'Failed to delete article.');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[#8C7032] font-semibold mb-1">
            Editorial &amp; Design Guides
          </p>
          <h1 className="font-display text-2xl sm:text-3xl text-[#151719] font-semibold">
            Blogs Management
          </h1>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#151719] text-[#F2EEE5] text-xs font-semibold tracking-wider uppercase hover:bg-[#B89B54] hover:text-[#101113] transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Write New Article</span>
        </button>
      </div>

      {/* Starter Import Banner when live Firestore blogs collection is empty */}
      {blogs.length === 0 && (
        <div className="bg-[#151719] text-[#F2EEE5] border border-[#B89B54]/40 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <BookOpen className="w-5 h-5 text-[#D6BD7C] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-lg text-white font-semibold mb-1">
                Starter Journal Articles Ready to Import
              </h2>
              <p className="text-xs sm:text-sm text-[#F2EEE5]/75 max-w-2xl">
                Your public storefront is displaying 3 built-in starter furniture articles. Import them into your database so you can edit, unpublish, or customize them here—or write your own article from scratch.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={() => void handleSeedStarterBlogs()}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#B89B54] text-[#101113] text-xs font-semibold tracking-wider uppercase hover:bg-[#D6BD7C] disabled:opacity-60 cursor-pointer shrink-0 self-start sm:self-auto"
          >
            {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>Import 3 Starter Articles</span>
          </button>
        </div>
      )}

      {actionError && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-xs text-red-800 break-all">
          {actionError}
        </div>
      )}

      {/* Search & Filters */}
      <div className="bg-white border border-[#151719]/10 p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#383A3D]/60 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by article title, author, or tag..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-[#151719]/15 bg-[#F2EEE5]/40"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value as 'all' | BlogCategory)}
          className="px-3 py-2 text-sm border border-[#151719]/15 bg-[#F2EEE5]/40"
        >
          <option value="all">All Categories</option>
          {BLOG_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'all' | 'Published' | 'Draft' | 'featured')
          }
          className="px-3 py-2 text-sm border border-[#151719]/15 bg-[#F2EEE5]/40"
        >
          <option value="all">All Statuses</option>
          <option value="Published">Published</option>
          <option value="Draft">Draft</option>
          <option value="featured">Featured Only</option>
        </select>
      </div>

      {/* Articles List */}
      {sortedBlogs.length === 0 ? (
        <div className="bg-white border border-[#151719]/10 p-12 text-center">
          <p className="font-display text-xl text-[#151719] mb-2">No blog articles found</p>
          <p className="text-sm text-[#383A3D]">
            {blogs.length === 0
              ? 'Click "Write New Article" or import the 3 starter articles above to begin.'
              : 'Adjust your search or filter selection.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sortedBlogs.map((post) => (
            <div
              key={post.id}
              className="bg-white border border-[#151719]/10 flex flex-col overflow-hidden"
            >
              <div className="aspect-[16/9] bg-[#151719] overflow-hidden relative">
                <SmartImage
                  src={post.coverImage}
                  alt={post.title}
                  className="w-full h-full object-cover"
                  fallbackLabel={post.title}
                />
                {post.isFeatured && (
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 bg-[#151719]/90 text-[#D6BD7C] text-[11px] font-semibold uppercase tracking-wider">
                    <Star className="w-3 h-3 fill-current" />
                    <span>Featured</span>
                  </span>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs mb-1.5">
                    <span className="font-semibold uppercase tracking-wider text-[#8C7032]">
                      {post.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        post.publicationStatus === 'Published'
                          ? 'text-emerald-800 font-semibold'
                          : 'text-amber-800 font-semibold'
                      }
                    >
                      {post.publicationStatus}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#383A3D]/75">{post.publishedDate}</span>
                  </div>

                  <h3 className="font-display text-lg font-semibold text-[#151719] leading-snug mb-1.5">
                    {post.title}
                  </h3>
                  <p className="text-xs text-[#383A3D] line-clamp-2">{post.excerpt}</p>
                </div>

                <div className="pt-3 border-t border-[#151719]/10 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(post)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#151719]/20 text-xs font-semibold uppercase tracking-wider hover:border-[#B89B54] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleTogglePublish(post)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#151719]/20 text-xs font-semibold uppercase tracking-wider hover:border-[#B89B54] cursor-pointer"
                    >
                      {post.publicationStatus === 'Published' ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5 text-amber-800" />
                          <span>Move to Draft</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5 text-emerald-800" />
                          <span>Publish</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {post.publicationStatus === 'Published' && (
                      <a
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 border border-[#151719]/15 text-[#383A3D] hover:text-[#151719]"
                        aria-label="Open live article"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(post)}
                      className="p-1.5 border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                      aria-label="Delete article"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 bg-[#101113]/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={isNew ? 'Write Blog Article' : 'Edit Blog Article'}
        >
          <div className="bg-white border border-[#151719]/15 max-w-3xl w-full p-6 sm:p-7 space-y-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#151719]/10">
              <h2 className="font-display text-xl text-[#151719] font-semibold">
                {isNew ? 'Write New Blog Article' : 'Edit Blog Article'}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1 text-[#383A3D] hover:text-[#151719] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-800">
                {formError}
              </div>
            )}

            <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                    Article Title *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={editing.title}
                    onChange={(e) => {
                      const nextTitle = e.target.value;
                      setEditing((prev) =>
                        prev
                          ? {
                              ...prev,
                              title: nextTitle,
                              slug: prev.slugTouched ? prev.slug : slugify(nextTitle),
                            }
                          : null
                      );
                    }}
                    placeholder="e.g., How to Choose the Right Sectional Sofa"
                    className="w-full px-3 py-2 text-sm border border-[#151719]/15 bg-[#F2EEE5]/40"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    maxLength={160}
                    value={editing.slug}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        slug: slugify(e.target.value),
                        slugTouched: true,
                      })
                    }
                    placeholder="auto-generated-from-title"
                    className="w-full px-3 py-2 text-sm font-mono border border-[#151719]/15 bg-[#F2EEE5]/40"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                    Category *
                  </label>
                  <select
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({ ...editing, category: e.target.value as BlogCategory })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#151719]/15 bg-[#F2EEE5]/40"
                  >
                    {BLOG_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                    Author Name
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={editing.authorName}
                    onChange={(e) => setEditing({ ...editing, authorName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#151719]/15 bg-[#F2EEE5]/40"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                      Read Time
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={40}
                      value={editing.readTime}
                      onChange={(e) => setEditing({ ...editing, readTime: e.target.value })}
                      placeholder="4 min read"
                      className="w-full px-3 py-2 text-sm border border-[#151719]/15 bg-[#F2EEE5]/40"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                      Publish Date
                    </label>
                    <input
                      type="date"
                      required
                      value={editing.publishedDate}
                      onChange={(e) => setEditing({ ...editing, publishedDate: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-[#151719]/15 bg-[#F2EEE5]/40"
                    />
                  </div>
                </div>
              </div>

              <ImageUploadField
                label="Cover Image"
                value={editing.coverImage}
                onChange={(url) => setEditing({ ...editing, coverImage: url })}
                folder="blogs"
              />

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                  Short Excerpt
                </label>
                <textarea
                  rows={2}
                  maxLength={400}
                  value={editing.excerpt}
                  onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                  placeholder="Concise summary displayed on blog cards and search previews..."
                  className="w-full px-3 py-2 text-sm border border-[#151719]/15 bg-[#F2EEE5]/40"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider">
                    Full Article Content *
                  </label>
                  <span className="text-[11px] text-[#383A3D]/75">
                    Blank line = paragraph · &ldquo;## Heading&rdquo; = subheading · &ldquo;- Item&rdquo; = bullet
                  </span>
                </div>
                <textarea
                  rows={10}
                  required
                  maxLength={15000}
                  value={editing.content}
                  onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                  placeholder="Write your article paragraphs here..."
                  className="w-full px-3 py-2 text-sm border border-[#151719]/15 bg-[#F2EEE5]/40 leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                    Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={editing.tagsText}
                    onChange={(e) => setEditing({ ...editing, tagsText: e.target.value })}
                    placeholder="Living Room, Velvet Sofas, Tellapur"
                    className="w-full px-3 py-2 text-sm border border-[#151719]/15 bg-[#F2EEE5]/40"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                    Publication Status
                  </label>
                  <select
                    value={editing.publicationStatus}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        publicationStatus: e.target.value as PublicationStatus,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#151719]/15 bg-[#F2EEE5]/40"
                  >
                    <option value="Published">Published (Live on Website)</option>
                    <option value="Draft">Draft (Admin Only)</option>
                  </select>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={editing.isFeatured}
                  onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                  className="w-4 h-4 accent-[#B89B54]"
                />
                <span>Highlight as Lead Featured Article on Journal Page</span>
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#151719]/10">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 border border-[#151719]/20 text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-2 bg-[#151719] text-[#F2EEE5] text-xs font-semibold uppercase tracking-wider hover:bg-[#B89B54] hover:text-[#101113] disabled:opacity-60 cursor-pointer"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{saving ? 'Saving...' : isNew ? 'Publish Article' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#101113]/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm article deletion"
        >
          <div className="bg-white border border-[#151719]/15 max-w-md w-full p-6 space-y-4">
            <h2 className="font-display text-xl text-[#151719] font-semibold">
              Delete Blog Article?
            </h2>
            <p className="text-sm text-[#383A3D]">
              Are you sure you want to permanently delete &ldquo;{deleteTarget.title}&rdquo;? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 border border-[#151719]/20 text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                className="px-4 py-2 bg-red-700 text-white text-xs font-semibold uppercase tracking-wider hover:bg-red-800 cursor-pointer"
              >
                Delete Article
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
