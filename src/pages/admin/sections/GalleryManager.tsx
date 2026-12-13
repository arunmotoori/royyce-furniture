import React, { useRef, useState } from 'react';
import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ImageUploadField } from '../../../components/admin/ImageUploadField';
import { SmartImage } from '../../../components/SmartImage';
import { db, handleFirestoreError, OperationType } from '../../../lib/firebase';
import { uploadShowroomImage } from '../../../lib/mediaUpload';
import { clampString, sanitizeId } from '../../../lib/validation';
import { GALLERY_CATEGORIES, GalleryCategory, GalleryItem } from '../../../types/royyce';

interface GalleryManagerProps {
  items: GalleryItem[];
  onRefresh: () => Promise<void>;
}

export function GalleryManager({ items, onRefresh }: GalleryManagerProps) {
  const multiInputRef = useRef<HTMLInputElement>(null);
  const [bulkCategory, setBulkCategory] = useState<GalleryCategory>('Showroom');
  const [uploadingBulk, setUploadingBulk] = useState(false);
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const sorted = [...items].sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));

  const handleMultiUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingBulk(true);
    setError(null);
    try {
      let order = sorted.length + 1;
      for (const file of Array.from(files).slice(0, 10)) {
        const url = await uploadShowroomImage(file, 'gallery');
        const id = sanitizeId(`gal-${Date.now()}-${order}`, 'gal');
        const cleanTitle = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 100);
        await setDoc(doc(db, 'gallery', id), {
          title: cleanTitle || 'Showroom Photograph',
          category: bulkCategory,
          imageUrl: url,
          caption: '',
          sortOrder: order,
          isVisible: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        order += 1;
      }
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload gallery photographs.');
    } finally {
      setUploadingBulk(false);
      if (multiInputRef.current) multiInputRef.current.value = '';
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setModalError(null);
    const title = clampString(editing.title, 120);
    const imageUrl = clampString(editing.imageUrl, 500);
    if (!title) {
      setModalError('Please enter a photograph title.');
      return;
    }
    if (!imageUrl) {
      setModalError('Please upload a photograph or paste a valid image URL.');
      return;
    }
    setSaving(true);
    const id = isNew ? sanitizeId(`gal-${Date.now()}`, 'gal') : editing.id;
    try {
      const payload = {
        title,
        category: editing.category,
        imageUrl,
        caption: clampString(editing.caption, 300),
        sortOrder: Math.max(0, Math.min(10000, Number(editing.sortOrder) || 1)),
        isVisible: editing.isVisible,
        updatedAt: serverTimestamp(),
      };
      if (isNew) {
        await setDoc(doc(db, 'gallery', id), { ...payload, createdAt: serverTimestamp() });
      } else {
        await updateDoc(doc(db, 'gallery', id), payload);
      }
      setEditing(null);
      await onRefresh();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `gallery/${id}`);
      } catch (formatted) {
        setModalError(formatted instanceof Error ? formatted.message : 'Save failed.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: GalleryItem) => {
    setError(null);
    try {
      await deleteDoc(doc(db, 'gallery', item.id));
      await onRefresh();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `gallery/${item.id}`);
      } catch (formatted) {
        setError(formatted instanceof Error ? formatted.message : 'Failed to delete photograph.');
      }
    }
  };

  const handleToggleVisible = async (item: GalleryItem) => {
    setError(null);
    try {
      await updateDoc(doc(db, 'gallery', item.id), {
        isVisible: !item.isVisible,
        updatedAt: serverTimestamp(),
      });
      await onRefresh();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `gallery/${item.id}`);
      } catch (formatted) {
        setError(formatted instanceof Error ? formatted.message : 'Failed to update visibility.');
      }
    }
  };

  const handleReorder = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sorted.length) return;
    setError(null);
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'gallery', sorted[idx].id), {
        sortOrder: target + 1,
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'gallery', sorted[target].id), {
        sortOrder: idx + 1,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      await onRefresh();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, 'gallery/reorder');
      } catch (formatted) {
        setError(formatted instanceof Error ? formatted.message : 'Failed to reorder photographs.');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[#8C7032] font-semibold mb-1">
            Visual Portfolio
          </p>
          <h1 className="font-display text-2xl sm:text-3xl text-[#151719] font-semibold">
            Gallery Management
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsNew(true);
            setModalError(null);
            setEditing({
              id: '',
              title: '',
              category: 'Showroom',
              imageUrl: '',
              caption: '',
              sortOrder: sorted.length + 1,
              isVisible: true,
            });
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#151719] text-[#F2EEE5] text-xs font-semibold tracking-wider uppercase hover:bg-[#B89B54] hover:text-[#101113] transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Single Photo</span>
        </button>
      </div>

      {/* Multi-Upload Strip */}
      <div className="bg-white border border-[#151719]/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-[#151719]">Batch Upload Photographs</h2>
          <p className="text-xs text-[#383A3D]/75">
            Select a gallery category and upload multiple showroom photos at once.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={bulkCategory}
            onChange={(e) => setBulkCategory(e.target.value as GalleryCategory)}
            className="px-3 py-2 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
          >
            {GALLERY_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            ref={multiInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => void handleMultiUpload(e)}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploadingBulk}
            onClick={() => multiInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#B89B54] text-[#101113] text-xs font-semibold uppercase tracking-wider hover:bg-[#D6BD7C] cursor-pointer"
          >
            {uploadingBulk ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            <span>{uploadingBulk ? 'Uploading...' : 'Upload Multiple Photos'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-800">{error}</div>
      )}

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {sorted.map((item, idx) => (
          <div key={item.id} className="bg-white border border-[#151719]/10 flex flex-col">
            <div className="aspect-[4/3] bg-[#151719] overflow-hidden">
              <SmartImage
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#8C7032] font-semibold">
                  {item.category} · {item.isVisible ? 'Visible' : 'Hidden'}
                </p>
                <h3 className="font-display text-base font-semibold text-[#151719]">
                  {item.title}
                </h3>
                {item.caption && (
                  <p className="text-xs text-[#383A3D] mt-1 line-clamp-2">{item.caption}</p>
                )}
              </div>

              <div className="pt-3 border-t border-[#151719]/10 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => void handleReorder(idx, -1)}
                    className="p-1.5 border border-[#151719]/15 disabled:opacity-30 cursor-pointer"
                    aria-label="Move up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sorted.length - 1}
                    onClick={() => void handleReorder(idx, 1)}
                    className="p-1.5 border border-[#151719]/15 disabled:opacity-30 cursor-pointer"
                    aria-label="Move down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleToggleVisible(item)}
                    className="p-1.5 border border-[#151719]/15 cursor-pointer"
                    aria-label="Toggle visibility"
                  >
                    {item.isVisible ? (
                      <Eye className="w-3.5 h-3.5 text-emerald-800" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 text-amber-800" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsNew(false);
                      setModalError(null);
                      setEditing(item);
                    }}
                    className="p-1.5 border border-[#151719]/15 cursor-pointer"
                    aria-label="Edit photo"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(item)}
                    className="p-1.5 border border-red-200 text-red-700 cursor-pointer"
                    aria-label="Delete photo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Add Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-[#101113]/80 flex items-center justify-center p-4">
          <div className="bg-white border border-[#151719]/15 max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#151719]/10">
              <h2 className="font-display text-xl text-[#151719] font-semibold">
                {isNew ? 'Add Gallery Photograph' : 'Edit Gallery Photograph'}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-800">
                {modalError}
              </div>
            )}

            <form onSubmit={(e) => void handleSaveEdit(e)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#151719]/15 bg-[#F2EEE5]/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                  Gallery Category
                </label>
                <select
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value as GalleryCategory })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#151719]/15 bg-[#F2EEE5]/50"
                >
                  {GALLERY_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <ImageUploadField
                label="Photograph"
                value={editing.imageUrl}
                onChange={(url) => setEditing({ ...editing, imageUrl: url })}
                folder="gallery"
                required
              />

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                  Caption
                </label>
                <textarea
                  rows={2}
                  value={editing.caption}
                  onChange={(e) => setEditing({ ...editing, caption: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#151719]/15 bg-[#F2EEE5]/50"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.isVisible}
                  onChange={(e) => setEditing({ ...editing, isVisible: e.target.checked })}
                  className="w-4 h-4 accent-[#B89B54]"
                />
                <span>Visible in Public Gallery</span>
              </label>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#151719]/10">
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
                  className="px-5 py-2 bg-[#151719] text-[#F2EEE5] text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Photo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
