import React, { useState } from 'react';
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
  X,
} from 'lucide-react';
import { ImageUploadField } from '../../../components/admin/ImageUploadField';
import { SmartImage } from '../../../components/SmartImage';
import { db, handleFirestoreError, OperationType } from '../../../lib/firebase';
import { clampString, sanitizeId, slugify } from '../../../lib/validation';
import { AdminProductWithPrice, Category } from '../../../types/royyce';

interface CategoriesManagerProps {
  categories: Category[];
  products: AdminProductWithPrice[];
  onRefresh: () => Promise<void>;
}

interface CatFormState {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  isVisible: boolean;
  sortOrder: number;
}

export function CategoriesManager({ categories, products, onRefresh }: CategoriesManagerProps) {
  const [form, setForm] = useState<CatFormState | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [reassignCatId, setReassignCatId] = useState<string>('');

  const sorted = [...categories].sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));

  const getProductCount = (catId: string) =>
    products.filter((p) => p.categoryId === catId).length;

  const openNew = () => {
    setIsNew(true);
    setError(null);
    setForm({
      id: '',
      name: '',
      description: '',
      imageUrl: '',
      isVisible: true,
      sortOrder: sorted.length + 1,
    });
  };

  const openEdit = (cat: Category) => {
    setIsNew(false);
    setError(null);
    setForm({
      id: cat.id,
      name: cat.name,
      description: cat.description,
      imageUrl: cat.imageUrl,
      isVisible: cat.isVisible,
      sortOrder: cat.sortOrder,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setError(null);
    const name = clampString(form.name, 80);
    if (name.length < 2) {
      setError('Category name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    const catId = isNew ? sanitizeId(slugify(name), 'cat') : form.id;
    const slug = slugify(name);

    try {
      const payload = {
        name,
        slug,
        description: clampString(form.description, 500),
        imageUrl: clampString(form.imageUrl, 500),
        isVisible: form.isVisible,
        sortOrder: Math.max(0, Math.min(10000, Number(form.sortOrder) || 0)),
        updatedAt: serverTimestamp(),
      };

      if (isNew) {
        await setDoc(doc(db, 'categories', catId), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      } else {
        const batch = writeBatch(db);
        batch.update(doc(db, 'categories', catId), payload);
        const affectedProducts = products.filter((p) => p.categoryId === catId && p.categoryName !== name);
        for (const prod of affectedProducts) {
          batch.update(doc(db, 'products', prod.id), {
            categoryName: name,
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
      }
      setForm(null);
      await onRefresh();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `categories/${catId}`);
      } catch (formatted) {
        setError(formatted instanceof Error ? formatted.message : 'Failed to save category.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggleVisibility = async (cat: Category) => {
    setActionError(null);
    try {
      await updateDoc(doc(db, 'categories', cat.id), {
        isVisible: !cat.isVisible,
        updatedAt: serverTimestamp(),
      });
      await onRefresh();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `categories/${cat.id}`);
      } catch (formatted) {
        setActionError(formatted instanceof Error ? formatted.message : 'Failed to update visibility.');
      }
    }
  };

  const handleReorder = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= sorted.length) return;
    const a = sorted[index];
    const b = sorted[targetIdx];
    setActionError(null);
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'categories', a.id), {
        sortOrder: targetIdx + 1,
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'categories', b.id), {
        sortOrder: index + 1,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      await onRefresh();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, 'categories/reorder');
      } catch (formatted) {
        setActionError(formatted instanceof Error ? formatted.message : 'Failed to reorder categories.');
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const affectedProducts = products.filter((p) => p.categoryId === deleteTarget.id);
    if (affectedProducts.length > 0 && !reassignCatId) {
      setError('Please select a destination category to reassign existing products.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const batch = writeBatch(db);
      if (affectedProducts.length > 0 && reassignCatId) {
        const dest = categories.find((c) => c.id === reassignCatId);
        if (!dest) throw new Error('Destination category not found.');
        for (const prod of affectedProducts) {
          batch.update(doc(db, 'products', prod.id), {
            categoryId: dest.id,
            categoryName: dest.name,
            updatedAt: serverTimestamp(),
          });
        }
      }
      batch.delete(doc(db, 'categories', deleteTarget.id));
      await batch.commit();
      setDeleteTarget(null);
      setReassignCatId('');
      await onRefresh();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `categories/${deleteTarget.id}`);
      } catch (formatted) {
        setError(formatted instanceof Error ? formatted.message : 'Failed to delete category.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[#8C7032] font-semibold mb-1">
            Taxonomy
          </p>
          <h1 className="font-display text-2xl sm:text-3xl text-[#151719] font-semibold">
            Category Management
          </h1>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#151719] text-[#F2EEE5] text-xs font-semibold tracking-wider uppercase hover:bg-[#B89B54] hover:text-[#101113] transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      {actionError && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-xs text-red-800 flex items-center justify-between gap-3">
          <span>{actionError}</span>
          <button type="button" onClick={() => setActionError(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="bg-white border border-[#151719]/10 divide-y divide-[#151719]/10">
        {sorted.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#383A3D]">
            No categories created yet. Add a category or initialize the 10 default furniture categories from Dashboard.
          </div>
        ) : (
          sorted.map((cat, idx) => {
            const count = getProductCount(cat.id);
            return (
              <div
                key={cat.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-16 h-12 bg-[#151719] shrink-0 overflow-hidden">
                    <SmartImage
                      src={cat.imageUrl}
                      alt={cat.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-lg font-semibold text-[#151719] truncate">
                        {cat.name}
                      </h2>
                      <span className="text-xs text-[#383A3D]/70 tabular-nums">
                        · {count} {count === 1 ? 'product' : 'products'}
                      </span>
                    </div>
                    <p className="text-xs text-[#383A3D] truncate max-w-lg">
                      {cat.description || 'No description'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => void handleReorder(idx, -1)}
                    aria-label={`Move ${cat.name} up`}
                    className="p-2 border border-[#151719]/15 text-[#151719] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sorted.length - 1}
                    onClick={() => void handleReorder(idx, 1)}
                    aria-label={`Move ${cat.name} down`}
                    className="p-2 border border-[#151719]/15 text-[#151719] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleToggleVisibility(cat)}
                    aria-label={cat.isVisible ? `Hide ${cat.name}` : `Show ${cat.name}`}
                    className="p-2 border border-[#151719]/15 text-[#151719] hover:border-[#B89B54] cursor-pointer"
                  >
                    {cat.isVisible ? (
                      <Eye className="w-3.5 h-3.5 text-emerald-800" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 text-amber-800" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    aria-label={`Edit ${cat.name}`}
                    className="p-2 border border-[#151719]/15 text-[#151719] hover:border-[#B89B54] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      const fallback = sorted.find((c) => c.id !== cat.id)?.id || '';
                      setReassignCatId(fallback);
                      setDeleteTarget(cat);
                    }}
                    aria-label={`Delete ${cat.name}`}
                    className="p-2 border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Modal */}
      {form && (
        <div className="fixed inset-0 z-50 bg-[#101113]/80 flex items-center justify-center p-4">
          <div className="bg-white border border-[#151719]/15 max-w-xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#151719]/10">
              <h2 className="font-display text-2xl text-[#151719] font-semibold">
                {isNew ? 'Add Category' : 'Edit Category'}
              </h2>
              <button
                type="button"
                onClick={() => setForm(null)}
                className="p-1.5 text-[#383A3D] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-xs text-red-800">
                {error}
              </div>
            )}

            <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#151719] mb-1.5">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15 focus:outline-none focus:border-[#B89B54]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#151719] mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15 focus:outline-none focus:border-[#B89B54]"
                />
              </div>

              <ImageUploadField
                label="Category Photograph"
                value={form.imageUrl}
                onChange={(url) => setForm({ ...form, imageUrl: url })}
                folder="categories"
              />

              <div className="grid grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#151719] mb-1.5">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.sortOrder}
                    onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-sm text-[#151719] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isVisible}
                      onChange={(e) => setForm({ ...form, isVisible: e.target.checked })}
                      className="w-4 h-4 accent-[#B89B54]"
                    />
                    <span>Visible on Public Site</span>
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-[#151719]/10 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setForm(null)}
                  className="px-4 py-2 border border-[#151719]/20 text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-[#151719] text-[#F2EEE5] text-xs font-semibold uppercase tracking-wider hover:bg-[#B89B54] hover:text-[#101113] cursor-pointer"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Category</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete & Reassign Dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-[#101113]/80 flex items-center justify-center p-4">
          <div className="bg-white border border-[#151719]/15 max-w-md w-full p-6 space-y-4">
            <h2 className="font-display text-xl text-[#151719] font-semibold">
              Delete Category &ldquo;{deleteTarget.name}&rdquo;?
            </h2>
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-800">
                {error}
              </div>
            )}
            {getProductCount(deleteTarget.id) > 0 ? (
              <div className="space-y-3">
                <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 p-3">
                  This category currently contains{' '}
                  <strong>{getProductCount(deleteTarget.id)}</strong> furniture product(s). Select another category to safely reassign them before deletion.
                </p>
                <select
                  value={reassignCatId}
                  onChange={(e) => setReassignCatId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#151719]/20"
                >
                  {sorted
                    .filter((c) => c.id !== deleteTarget.id)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        Reassign to: {c.name}
                      </option>
                    ))}
                </select>
              </div>
            ) : (
              <p className="text-sm text-[#383A3D]">
                No products are assigned to this category. Confirm permanent deletion.
              </p>
            )}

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
                disabled={saving}
                onClick={() => void handleConfirmDelete()}
                className="px-4 py-2 bg-red-700 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                {saving ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
