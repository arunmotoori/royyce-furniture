import React, { useMemo, useRef, useState } from 'react';
import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  CheckSquare,
  Edit3,
  Loader2,
  Plus,
  Search,
  Square,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ImageUploadField } from '../../../components/admin/ImageUploadField';
import { SmartImage } from '../../../components/SmartImage';
import { db, handleFirestoreError, OperationType } from '../../../lib/firebase';
import { uploadShowroomImage } from '../../../lib/mediaUpload';
import { seedSampleProductsOnly } from '../../../lib/seedDatabase';
import { clampString, clampStringList, sanitizeCode, sanitizeId, slugify } from '../../../lib/validation';
import {
  AdminProductWithPrice,
  AvailabilityStatus,
  Category,
  PublicationStatus,
} from '../../../types/royyce';

interface ProductsManagerProps {
  products: AdminProductWithPrice[];
  categories: Category[];
  onRefresh: () => Promise<void>;
  openCreateSignal?: number;
}

interface ProductFormState {
  id: string;
  productName: string;
  productCode: string;
  categoryId: string;
  shortDescription: string;
  description: string;
  mainImage: string;
  additionalImages: string[];
  internalPrice: string;
  material: string;
  dimensions: string;
  coloursText: string;
  variantsText: string;
  availabilityStatus: AvailabilityStatus;
  isFeatured: boolean;
  publicationStatus: PublicationStatus;
  isSample: boolean;
}

const EMPTY_FORM = (defaultCatId: string): ProductFormState => ({
  id: '',
  productName: '',
  productCode: '',
  categoryId: defaultCatId,
  shortDescription: '',
  description: '',
  mainImage: '',
  additionalImages: [],
  internalPrice: '',
  material: '',
  dimensions: '',
  coloursText: '',
  variantsText: '',
  availabilityStatus: 'Available',
  isFeatured: false,
  publicationStatus: 'Published',
  isSample: false,
});

export function ProductsManager({
  products,
  categories,
  onRefresh,
  openCreateSignal,
}: ProductsManagerProps) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'name' | 'code' | 'status'>('name');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingForm, setEditingForm] = useState<ProductFormState | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminProductWithPrice | null>(null);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  const extraImgInputRef = useRef<HTMLInputElement>(null);
  const [uploadingExtra, setUploadingExtra] = useState(false);

  React.useEffect(() => {
    if (openCreateSignal && openCreateSignal > 0) {
      setIsNewProduct(true);
      setFormError(null);
      setEditingForm(EMPTY_FORM(categories[0]?.id || ''));
    }
  }, [openCreateSignal, categories]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => {
        if (catFilter !== 'all' && p.categoryId !== catFilter) return false;
        if (statusFilter === 'published' && p.publicationStatus !== 'Published') return false;
        if (statusFilter === 'draft' && p.publicationStatus !== 'Draft') return false;
        if (statusFilter === 'featured' && !p.isFeatured) return false;
        if (
          statusFilter === 'Available' ||
          statusFilter === 'Out of Stock' ||
          statusFilter === 'Discontinued'
        ) {
          if (p.availabilityStatus !== statusFilter) return false;
        }
        if (q) {
          const hay = `${p.productName} ${p.productCode} ${p.categoryName}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'code') return a.productCode.localeCompare(b.productCode);
        if (sortBy === 'status') return a.publicationStatus.localeCompare(b.publicationStatus);
        return a.productName.localeCompare(b.productName);
      });
  }, [products, search, catFilter, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const openCreateModal = () => {
    setIsNewProduct(true);
    setFormError(null);
    setEditingForm(EMPTY_FORM(categories[0]?.id || ''));
  };

  const openEditModal = (product: AdminProductWithPrice) => {
    setIsNewProduct(false);
    setFormError(null);
    setEditingForm({
      id: product.id,
      productName: product.productName,
      productCode: product.productCode,
      categoryId: product.categoryId,
      shortDescription: product.shortDescription,
      description: product.description,
      mainImage: product.mainImage,
      additionalImages: product.additionalImages || [],
      internalPrice: product.internalPrice || '',
      material: product.material,
      dimensions: product.dimensions,
      coloursText: (product.colours || []).join(', '),
      variantsText: (product.variants || []).join(', '),
      availabilityStatus: product.availabilityStatus,
      isFeatured: product.isFeatured,
      publicationStatus: product.publicationStatus,
      isSample: product.isSample,
    });
  };

  const handleExtraImagesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !editingForm) return;
    setUploadingExtra(true);
    setFormError(null);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files).slice(0, 6)) {
        const url = await uploadShowroomImage(file, 'products');
        uploaded.push(url);
      }
      setEditingForm((prev) =>
        prev
          ? {
              ...prev,
              additionalImages: [...prev.additionalImages, ...uploaded].slice(0, 12),
            }
          : null
      );
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Failed to upload additional images.');
    } finally {
      setUploadingExtra(false);
      if (extraImgInputRef.current) extraImgInputRef.current.value = '';
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingForm) return;
    setFormError(null);

    const name = clampString(editingForm.productName, 140);
    const code = sanitizeCode(editingForm.productCode);
    const cat = categories.find((c) => c.id === editingForm.categoryId);

    if (name.length < 2) {
      setFormError('Product Name must be at least 2 characters.');
      return;
    }
    if (code.length < 2) {
      setFormError('Unique Product Code is required (e.g., RF-SF-101).');
      return;
    }
    if (!cat) {
      setFormError('Please select a valid furniture category (create/seed categories first if empty).');
      return;
    }
    if (!editingForm.mainImage.trim()) {
      setFormError('Please upload or provide a Main Product Image.');
      return;
    }

    const duplicateCode = products.find(
      (p) => p.productCode.toUpperCase() === code && p.id !== editingForm.id
    );
    if (duplicateCode) {
      setFormError(`Product Code "${code}" is already assigned to "${duplicateCode.productName}".`);
      return;
    }

    setSaving(true);
    const productId = isNewProduct
      ? sanitizeId(`${slugify(name)}-${code.toLowerCase()}`, 'prod')
      : editingForm.id;
    const baseSlug = slugify(name);
    const slugTaken = products.some((p) => p.slug === baseSlug && p.id !== productId);
    const slug = slugTaken
      ? slugify(`${baseSlug}-${code.toLowerCase()}`)
      : baseSlug;
    const publicVisible =
      editingForm.publicationStatus === 'Published' &&
      editingForm.availabilityStatus !== 'Discontinued';

    const colours = clampStringList(editingForm.coloursText.split(','), 15, 60);
    const variants = clampStringList(editingForm.variantsText.split(','), 15, 80);

    try {
      const batch = writeBatch(db);
      const productRef = doc(db, 'products', productId);

      const basePayload = {
        productName: name,
        slug,
        productCode: code,
        categoryId: cat.id,
        categoryName: clampString(cat.name, 80),
        shortDescription: clampString(editingForm.shortDescription, 320),
        description: clampString(editingForm.description, 4000),
        mainImage: clampString(editingForm.mainImage, 500),
        additionalImages: clampStringList(editingForm.additionalImages, 12, 500),
        material: clampString(editingForm.material, 200),
        dimensions: clampString(editingForm.dimensions, 200),
        colours,
        variants,
        availabilityStatus: editingForm.availabilityStatus,
        isFeatured: editingForm.isFeatured,
        publicationStatus: editingForm.publicationStatus,
        publicVisible,
        isSample: editingForm.isSample,
        updatedAt: serverTimestamp(),
      };

      if (isNewProduct) {
        batch.set(productRef, {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
      } else {
        batch.update(productRef, basePayload);
      }

      // Store internalPrice strictly in isolated admin-only /productPricing/{productId}
      const pricingRef = doc(db, 'productPricing', productId);
      const priceVal = clampString(editingForm.internalPrice, 80);
      if (priceVal) {
        batch.set(pricingRef, {
          productId,
          internalPrice: priceVal,
          updatedAt: serverTimestamp(),
        });
      } else if (!isNewProduct) {
        batch.delete(pricingRef);
      }

      await batch.commit();
      setEditingForm(null);
      await onRefresh();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `products/${productId}`);
      } catch (formatted) {
        setFormError(formatted instanceof Error ? formatted.message : 'Failed to save product.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    setActionError(null);
    try {
      await deleteDoc(doc(db, 'products', deleteTarget.id));
      try {
        await deleteDoc(doc(db, 'productPricing', deleteTarget.id));
      } catch {
        // Ignore if no pricing doc existed
      }
      setDeleteTarget(null);
      setSelectedIds((prev) => prev.filter((id) => id !== deleteTarget.id));
      await onRefresh();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `products/${deleteTarget.id}`);
      } catch (formatted) {
        setActionError(formatted instanceof Error ? formatted.message : 'Failed to delete product.');
        setDeleteTarget(null);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleBulkAction = async (action: 'publish' | 'draft' | 'delete') => {
    if (selectedIds.length === 0) return;
    setBulkDeleting(true);
    setActionError(null);
    try {
      const batch = writeBatch(db);
      for (const id of selectedIds) {
        const target = products.find((p) => p.id === id);
        if (!target) continue;
        if (action === 'delete') {
          batch.delete(doc(db, 'products', id));
          batch.delete(doc(db, 'productPricing', id));
        } else {
          const nextPub: PublicationStatus = action === 'publish' ? 'Published' : 'Draft';
          const nextPublicVisible =
            nextPub === 'Published' && target.availabilityStatus !== 'Discontinued';
          batch.update(doc(db, 'products', id), {
            publicationStatus: nextPub,
            publicVisible: nextPublicVisible,
            updatedAt: serverTimestamp(),
          });
        }
      }
      await batch.commit();
      setSelectedIds([]);
      await onRefresh();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, 'products/bulk');
      } catch (formatted) {
        setActionError(formatted instanceof Error ? formatted.message : 'Bulk action failed.');
      }
    } finally {
      setBulkDeleting(false);
    }
  };

  const toggleSelectAllPage = () => {
    const pageIds = paged.map((p) => p.id);
    const allSelected = pageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[#8C7032] font-semibold mb-1">
            Catalogue Inventory
          </p>
          <h1 className="font-display text-2xl sm:text-3xl text-[#151719] font-semibold">
            Products Management
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#151719] text-[#F2EEE5] text-xs font-semibold tracking-wider uppercase hover:bg-[#B89B54] hover:text-[#101113] transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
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

      {/* Filters Toolbar */}
      <div className="bg-white border border-[#151719]/10 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
        <div className="lg:col-span-5 relative">
          <Search className="w-4 h-4 text-[#383A3D]/60 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search product name or code..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15 focus:outline-none focus:border-[#B89B54]"
          />
        </div>

        <div className="lg:col-span-3">
          <select
            value={catFilter}
            onChange={(e) => {
              setCatFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15 focus:outline-none focus:border-[#B89B54]"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15 focus:outline-none focus:border-[#B89B54]"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="featured">Featured</option>
            <option value="Available">Available</option>
            <option value="Out of Stock">Out of Stock</option>
            <option value="Discontinued">Discontinued</option>
          </select>
        </div>

        <div className="lg:col-span-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'name' | 'code' | 'status')}
            className="w-full px-3 py-2 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15 focus:outline-none focus:border-[#B89B54]"
          >
            <option value="name">Sort: Name</option>
            <option value="code">Sort: Code</option>
            <option value="status">Sort: Status</option>
          </select>
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {selectedIds.length > 0 && (
        <div className="bg-[#151719] text-[#F2EEE5] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-medium tabular-nums">
            {selectedIds.length} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={bulkDeleting}
              onClick={() => void handleBulkAction('publish')}
              className="px-3 py-1.5 bg-[#B89B54] text-[#101113] text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              Publish
            </button>
            <button
              type="button"
              disabled={bulkDeleting}
              onClick={() => void handleBulkAction('draft')}
              className="px-3 py-1.5 border border-white/25 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              Move to Draft
            </button>
            <button
              type="button"
              disabled={bulkDeleting}
              onClick={() => void handleBulkAction('delete')}
              className="px-3 py-1.5 bg-red-700 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              Delete Selected
            </button>
          </div>
        </div>
      )}

      {/* Product Table */}
      <div className="bg-white border border-[#151719]/10 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead>
            <tr className="border-b border-[#151719]/10 bg-[#F2EEE5]/60 text-[11px] uppercase tracking-wider text-[#383A3D]">
              <th className="py-3 px-4 w-10">
                <button
                  type="button"
                  onClick={toggleSelectAllPage}
                  aria-label="Select all on page"
                  className="text-[#151719] cursor-pointer"
                >
                  {paged.length > 0 && paged.every((p) => selectedIds.includes(p.id)) ? (
                    <CheckSquare className="w-4 h-4" />
                  ) : (
                    <Square className="w-4 h-4" />
                  )}
                </button>
              </th>
              <th className="py-3 px-3">Product</th>
              <th className="py-3 px-3">Code</th>
              <th className="py-3 px-3">Category</th>
              <th className="py-3 px-3">Internal Price</th>
              <th className="py-3 px-3">Availability</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#151719]/10 text-sm">
            {paged.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-[#383A3D] space-y-4">
                  <p>
                    No products found. Click &ldquo;Add Product&rdquo; to create furniture inventory.
                  </p>
                  {products.length === 0 && categories.length > 0 && (
                    <div>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={async () => {
                          setSaving(true);
                          setActionError(null);
                          try {
                            await seedSampleProductsOnly();
                            await onRefresh();
                          } catch (err) {
                            setActionError(
                              err instanceof Error ? err.message : 'Failed to load sample products.'
                            );
                          } finally {
                            setSaving(false);
                          }
                        }}
                        className="px-4 py-2 bg-[#B89B54] text-[#101113] text-xs font-semibold uppercase tracking-wider hover:bg-[#D6BD7C] cursor-pointer"
                      >
                        Load 8 Starter Sample Products
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ) : (
              paged.map((product) => {
                const checked = selectedIds.includes(product.id);
                return (
                  <tr key={product.id} className="hover:bg-[#F2EEE5]/35 transition-colors">
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedIds((prev) =>
                            checked
                              ? prev.filter((id) => id !== product.id)
                              : [...prev, product.id]
                          )
                        }
                        aria-label={`Select ${product.productName}`}
                        className="text-[#151719] cursor-pointer"
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-[#8C7032]" />
                        ) : (
                          <Square className="w-4 h-4 text-[#383A3D]/50" />
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-10 bg-[#151719] shrink-0 overflow-hidden">
                          <SmartImage
                            src={product.mainImage}
                            alt={product.productName}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-[#151719] truncate max-w-[220px]">
                              {product.productName}
                            </span>
                            {product.isFeatured && (
                              <Star className="w-3.5 h-3.5 text-[#B89B54] fill-[#B89B54] shrink-0" />
                            )}
                          </div>
                          {product.isSample && (
                            <span className="text-[11px] text-[#8C7032]">Sample item</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono text-xs tabular-nums text-[#383A3D]">
                      {product.productCode}
                    </td>
                    <td className="py-3 px-3 text-xs text-[#383A3D]">{product.categoryName}</td>
                    <td className="py-3 px-3 text-xs tabular-nums text-[#383A3D]">
                      {product.internalPrice || '—'}
                    </td>
                    <td className="py-3 px-3 text-xs">
                      <span
                        className={`font-medium ${
                          product.availabilityStatus === 'Available'
                            ? 'text-emerald-800'
                            : product.availabilityStatus === 'Out of Stock'
                            ? 'text-amber-800'
                            : 'text-red-700'
                        }`}
                      >
                        {product.availabilityStatus}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-xs">
                      <span
                        className={
                          product.publicationStatus === 'Published'
                            ? 'text-[#151719] font-semibold'
                            : 'text-[#383A3D]/70'
                        }
                      >
                        {product.publicationStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          aria-label={`Edit ${product.productName}`}
                          className="p-1.5 text-[#151719] hover:text-[#8C7032] cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(product)}
                          aria-label={`Delete ${product.productName}`}
                          className="p-1.5 text-red-700 hover:text-red-900 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[#383A3D]">
          <span className="tabular-nums">
            Page {currentPage} of {totalPages} ({filtered.length} products)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 bg-white border border-[#151719]/15 disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 bg-white border border-[#151719]/15 disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {editingForm && (
        <div
          className="fixed inset-0 z-50 bg-[#101113]/80 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#151719]/15 max-w-3xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 my-auto">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#151719]/10">
              <h2 className="font-display text-2xl text-[#151719] font-semibold">
                {isNewProduct ? 'Add Furniture Product' : 'Edit Furniture Product'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingForm(null)}
                className="p-2 text-[#383A3D] hover:text-[#151719] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-5 p-3.5 bg-red-50 border border-red-200 text-xs text-red-800">
                {formError}
              </div>
            )}

            <form onSubmit={(e) => void handleSaveProduct(e)} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#151719] mb-1.5">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingForm.productName}
                    onChange={(e) =>
                      setEditingForm({ ...editingForm, productName: e.target.value })
                    }
                    className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15 focus:outline-none focus:border-[#B89B54]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#151719] mb-1.5">
                    Unique Product Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingForm.productCode}
                    onChange={(e) =>
                      setEditingForm({ ...editingForm, productCode: e.target.value })
                    }
                    placeholder="RF-SF-101"
                    className="w-full px-3 py-2.5 text-sm font-mono bg-[#F2EEE5]/50 border border-[#151719]/15 focus:outline-none focus:border-[#B89B54]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#151719] mb-1.5">
                    Category *
                  </label>
                  <select
                    required
                    value={editingForm.categoryId}
                    onChange={(e) =>
                      setEditingForm({ ...editingForm, categoryId: e.target.value })
                    }
                    className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15 focus:outline-none focus:border-[#B89B54]"
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#151719] mb-1.5">
                    Availability Status
                  </label>
                  <select
                    value={editingForm.availabilityStatus}
                    onChange={(e) =>
                      setEditingForm({
                        ...editingForm,
                        availabilityStatus: e.target.value as AvailabilityStatus,
                      })
                    }
                    className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15 focus:outline-none focus:border-[#B89B54]"
                  >
                    <option value="Available">Available</option>
                    <option value="Out of Stock">Out of Stock</option>
                    <option value="Discontinued">Discontinued</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#151719] mb-1.5">
                    Publication Status
                  </label>
                  <select
                    value={editingForm.publicationStatus}
                    onChange={(e) =>
                      setEditingForm({
                        ...editingForm,
                        publicationStatus: e.target.value as PublicationStatus,
                      })
                    }
                    className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15 focus:outline-none focus:border-[#B89B54]"
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#151719] mb-1.5">
                  Short Description
                </label>
                <input
                  type="text"
                  maxLength={320}
                  value={editingForm.shortDescription}
                  onChange={(e) =>
                    setEditingForm({ ...editingForm, shortDescription: e.target.value })
                  }
                  placeholder="Concise 1-line showroom summary"
                  className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15 focus:outline-none focus:border-[#B89B54]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#151719] mb-1.5">
                  Full Description
                </label>
                <textarea
                  rows={4}
                  maxLength={4000}
                  value={editingForm.description}
                  onChange={(e) =>
                    setEditingForm({ ...editingForm, description: e.target.value })
                  }
                  className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15 focus:outline-none focus:border-[#B89B54]"
                />
              </div>

              <ImageUploadField
                label="Main Product Image"
                value={editingForm.mainImage}
                onChange={(url) => setEditingForm({ ...editingForm, mainImage: url })}
                folder="products"
                required
              />

              {/* Additional Images */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#151719]">
                    Additional Product Photographs ({editingForm.additionalImages.length}/12)
                  </label>
                  <input
                    ref={extraImgInputRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => void handleExtraImagesUpload(e)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingExtra}
                    onClick={() => extraImgInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#151719]/20 text-xs font-semibold uppercase tracking-wider hover:border-[#B89B54] cursor-pointer"
                  >
                    {uploadingExtra ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>Add Photos</span>
                  </button>
                </div>

                {editingForm.additionalImages.length > 0 && (
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
                    {editingForm.additionalImages.map((imgUrl, idx) => (
                      <div key={`${imgUrl}-${idx}`} className="relative aspect-[4/3] bg-[#151719]">
                        <SmartImage
                          src={imgUrl}
                          alt={`Additional ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEditingForm({
                              ...editingForm,
                              additionalImages: editingForm.additionalImages.filter(
                                (_, i) => i !== idx
                              ),
                            })
                          }
                          aria-label="Remove additional image"
                          className="absolute top-1 right-1 p-1 bg-black/75 text-white hover:bg-red-700 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#151719] mb-1.5">
                    Material
                  </label>
                  <input
                    type="text"
                    value={editingForm.material}
                    onChange={(e) =>
                      setEditingForm({ ...editingForm, material: e.target.value })
                    }
                    placeholder="Solid walnut & velvet"
                    className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15 focus:outline-none focus:border-[#B89B54]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#151719] mb-1.5">
                    Dimensions
                  </label>
                  <input
                    type="text"
                    value={editingForm.dimensions}
                    onChange={(e) =>
                      setEditingForm({ ...editingForm, dimensions: e.target.value })
                    }
                    placeholder="240 × 100 × 78 cm"
                    className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15 focus:outline-none focus:border-[#B89B54]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#8C7032] mb-1.5">
                    Internal Price (Private Only)
                  </label>
                  <input
                    type="text"
                    value={editingForm.internalPrice}
                    onChange={(e) =>
                      setEditingForm({ ...editingForm, internalPrice: e.target.value })
                    }
                    placeholder="₹1,45,000 (never shown publicly)"
                    className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#B89B54]/40 focus:outline-none focus:border-[#B89B54]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#151719] mb-1.5">
                    Available Colours (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={editingForm.coloursText}
                    onChange={(e) =>
                      setEditingForm({ ...editingForm, coloursText: e.target.value })
                    }
                    placeholder="Royal Charcoal, Warm Ivory"
                    className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15 focus:outline-none focus:border-[#B89B54]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#151719] mb-1.5">
                    Variants (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={editingForm.variantsText}
                    onChange={(e) =>
                      setEditingForm({ ...editingForm, variantsText: e.target.value })
                    }
                    placeholder="3-Seater, L-Sectional"
                    className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15 focus:outline-none focus:border-[#B89B54]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="inline-flex items-center gap-2.5 text-sm text-[#151719] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingForm.isFeatured}
                    onChange={(e) =>
                      setEditingForm({ ...editingForm, isFeatured: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#B89B54]"
                  />
                  <span>Feature on Homepage</span>
                </label>

                <label className="inline-flex items-center gap-2.5 text-sm text-[#383A3D] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingForm.isSample}
                    onChange={(e) =>
                      setEditingForm({ ...editingForm, isSample: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#B89B54]"
                  />
                  <span>Mark as Sample Item</span>
                </label>
              </div>

              <div className="pt-5 border-t border-[#151719]/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingForm(null)}
                  className="px-5 py-2.5 border border-[#151719]/20 text-xs font-semibold uppercase tracking-wider text-[#151719] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#151719] text-[#F2EEE5] text-xs font-semibold uppercase tracking-wider hover:bg-[#B89B54] hover:text-[#101113] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isNewProduct ? 'Save & Publish Product' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#101113]/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#151719]/15 max-w-md w-full p-6 space-y-4">
            <h2 className="font-display text-xl text-[#151719] font-semibold">
              Delete Furniture Product?
            </h2>
            <p className="text-sm text-[#383A3D] leading-relaxed">
              Are you sure you want to permanently delete{' '}
              <span className="font-semibold text-[#151719]">{deleteTarget.productName}</span> (
              {deleteTarget.productCode})? It will immediately disappear from the public website.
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
                disabled={saving}
                onClick={() => void handleConfirmDelete()}
                className="px-4 py-2 bg-red-700 text-white text-xs font-semibold uppercase tracking-wider hover:bg-red-800 disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
