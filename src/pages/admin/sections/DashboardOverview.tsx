import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Database,
  FolderOpen,
  Image,
  Loader2,
  Package,
  Plus,
  Sparkles,
} from 'lucide-react';
import { handleFirestoreError, OperationType } from '../../../lib/firebase';
import { seedInitialShowroomDatabase } from '../../../lib/seedDatabase';
import { AdminProductWithPrice, Category } from '../../../types/royyce';

interface DashboardOverviewProps {
  products: AdminProductWithPrice[];
  categories: Category[];
  blogsCount?: number;
  onNavigate: (tab: string) => void;
  onQuickAddProduct: () => void;
  onRefresh: () => Promise<void>;
}

export function DashboardOverview({
  products,
  categories,
  blogsCount = 0,
  onNavigate,
  onQuickAddProduct,
  onRefresh,
}: DashboardOverviewProps) {
  const [seeding, setSeeding] = useState(false);
  const [seedSuccess, setSeedSuccess] = useState<string | null>(null);
  const [seedError, setSeedError] = useState<string | null>(null);

  const publishedCount = products.filter((p) => p.publicationStatus === 'Published').length;
  const draftCount = products.filter((p) => p.publicationStatus === 'Draft').length;
  const availableCount = products.filter((p) => p.availabilityStatus === 'Available').length;
  const outOfStockCount = products.filter((p) => p.availabilityStatus === 'Out of Stock').length;
  const featuredCount = products.filter((p) => p.isFeatured).length;

  const stats = [
    { label: 'Total Products', value: products.length },
    { label: 'Published Products', value: publishedCount },
    { label: 'Draft Products', value: draftCount },
    { label: 'Available Products', value: availableCount },
    { label: 'Out of Stock', value: outOfStockCount },
    { label: 'Total Categories', value: categories.length },
    { label: 'Featured Products', value: featuredCount },
    { label: 'Blog Articles', value: blogsCount },
  ];

  const handleInitializeDatabase = async (includeSampleProducts: boolean) => {
    setSeeding(true);
    setSeedError(null);
    setSeedSuccess(null);
    try {
      await seedInitialShowroomDatabase({ includeSampleProducts });
      await onRefresh();
      setSeedSuccess(
        includeSampleProducts
          ? 'Initialized all 10 categories, settings, gallery photos, and starter showcase products in Firestore.'
          : 'Initialized all 10 categories, showroom settings, and gallery photos in Firestore.'
      );
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, 'initial-seed');
      } catch (formatted) {
        setSeedError(formatted instanceof Error ? formatted.message : 'Failed to initialize database.');
      }
    } finally {
      setSeeding(false);
    }
  };

  const recentProducts = [...products].slice(0, 6);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[#8C7032] font-semibold mb-1">
            Showroom Overview
          </p>
          <h1 className="font-display text-2xl sm:text-3xl text-[#151719] font-semibold">
            Admin Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onQuickAddProduct}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#151719] text-[#F2EEE5] text-xs font-semibold tracking-wider uppercase hover:bg-[#B89B54] hover:text-[#101113] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('gallery')}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#151719]/20 bg-white text-[#151719] text-xs font-semibold tracking-wider uppercase hover:border-[#B89B54] transition-colors cursor-pointer"
          >
            <Image className="w-4 h-4" />
            <span>Manage Gallery</span>
          </button>
        </div>
      </div>

      {/* First-Time Database Setup Prompt */}
      {categories.length === 0 && (
        <div className="bg-[#151719] text-[#F2EEE5] border border-[#B89B54]/40 p-6 sm:p-7">
          <div className="flex items-start gap-4">
            <Database className="w-6 h-6 text-[#D6BD7C] shrink-0 mt-0.5" />
            <div className="flex-1 space-y-4">
              <div>
                <h2 className="font-display text-xl text-white font-semibold mb-1">
                  Initialize Your Showroom Database
                </h2>
                <p className="text-sm text-[#F2EEE5]/75 leading-relaxed">
                  Your live Firestore database does not contain categories or settings yet. Click below to create the 10 initial furniture categories (Sofas, Beds, Mattresses, Centre Tables, Dining Tables, Imported Furniture, Curtains, Recliners, Office Furniture, Wardrobes), default business details, and optional starter demonstration products.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={seeding}
                  onClick={() => void handleInitializeDatabase(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#B89B54] text-[#101113] text-xs font-semibold tracking-wider uppercase hover:bg-[#D6BD7C] disabled:opacity-60 cursor-pointer"
                >
                  {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span>Initialize Categories &amp; Sample Inventory</span>
                </button>
                <button
                  type="button"
                  disabled={seeding}
                  onClick={() => void handleInitializeDatabase(false)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#D6BD7C]/50 text-[#F2EEE5] text-xs font-semibold tracking-wider uppercase hover:border-[#D6BD7C] disabled:opacity-60 cursor-pointer"
                >
                  <span>Initialize Categories &amp; Settings Only</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {seedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{seedSuccess}</span>
        </div>
      )}

      {seedError && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-900 text-xs break-all">
          {seedError}
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white border border-[#151719]/10 p-5 flex flex-col justify-between"
          >
            <span className="text-xs uppercase tracking-wider text-[#383A3D]/75 font-medium">
              {stat.label}
            </span>
            <span className="font-display text-3xl font-semibold text-[#151719] mt-2 tabular-nums">
              {stat.value}
            </span>
          </div>
        ))}
      </div>

      {/* Quick Actions & Recent Inventory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-white border border-[#151719]/10 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-xl text-[#151719] font-semibold">
              Recent Furniture Inventory
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="text-xs font-semibold tracking-wider uppercase text-[#8C7032] hover:underline cursor-pointer"
            >
              View All Products
            </button>
          </div>

          {recentProducts.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#383A3D]">
              No products saved in Firestore yet. Click &ldquo;Add Product&rdquo; to publish your first item.
            </div>
          ) : (
            <div className="divide-y divide-[#151719]/10">
              {recentProducts.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#151719] truncate">
                      {item.productName}
                    </p>
                    <p className="text-xs text-[#383A3D]/75">
                      <span className="font-mono">{item.productCode}</span>
                      <span className="mx-1.5">·</span>
                      <span>{item.categoryName}</span>
                      {item.isSample && (
                        <>
                          <span className="mx-1.5">·</span>
                          <span className="text-[#8C7032]">Sample</span>
                        </>
                      )}
                    </p>
                  </div>
                  <div className="text-right shrink-0 text-xs">
                    <span className="font-medium text-[#151719]">{item.publicationStatus}</span>
                    <span className="mx-1.5 text-[#383A3D]/40">·</span>
                    <span
                      className={
                        item.availabilityStatus === 'Available'
                          ? 'text-emerald-800'
                          : 'text-amber-800'
                      }
                    >
                      {item.availabilityStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 bg-white border border-[#151719]/10 p-6 space-y-4">
          <h2 className="font-display text-xl text-[#151719] font-semibold">
            Quick Management
          </h2>
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={onQuickAddProduct}
              className="w-full flex items-center gap-3 p-3 border border-[#151719]/10 hover:border-[#B89B54] text-left transition-colors cursor-pointer"
            >
              <Package className="w-4 h-4 text-[#8C7032]" />
              <div>
                <p className="text-sm font-semibold text-[#151719]">Add New Furniture Item</p>
                <p className="text-xs text-[#383A3D]/75">Upload photos and publish to catalogue</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('categories')}
              className="w-full flex items-center gap-3 p-3 border border-[#151719]/10 hover:border-[#B89B54] text-left transition-colors cursor-pointer"
            >
              <FolderOpen className="w-4 h-4 text-[#8C7032]" />
              <div>
                <p className="text-sm font-semibold text-[#151719]">Manage Categories</p>
                <p className="text-xs text-[#383A3D]/75">Reorder, edit imagery, or add collections</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('blogs')}
              className="w-full flex items-center gap-3 p-3 border border-[#151719]/10 hover:border-[#B89B54] text-left transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#8C7032]" />
              <div>
                <p className="text-sm font-semibold text-[#151719]">Manage Blog Articles</p>
                <p className="text-xs text-[#383A3D]/75">Publish interior guides and care articles</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('homepage')}
              className="w-full flex items-center gap-3 p-3 border border-[#151719]/10 hover:border-[#B89B54] text-left transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#8C7032]" />
              <div>
                <p className="text-sm font-semibold text-[#151719]">Edit Homepage Hero</p>
                <p className="text-xs text-[#383A3D]/75">Update headline, backdrop, and featured sets</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
