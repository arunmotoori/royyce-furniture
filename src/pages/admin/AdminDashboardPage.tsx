import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, doc, getDoc, getDocs, limit, query } from 'firebase/firestore';
import {
  BookOpen,
  Building2,
  ExternalLink,
  FileText,
  FolderOpen,
  Home,
  Image,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Package,
  Settings,
  X,
} from 'lucide-react';
import { RoyyceLogo } from '../../components/brand/RoyyceLogo';
import { useAuth } from '../../context/AuthContext';
import {
  DEFAULT_BUSINESS_SETTINGS,
  DEFAULT_HOMEPAGE_CONTENT,
  DEFAULT_WEBSITE_SETTINGS,
} from '../../data/defaults';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { seedInitialShowroomDatabase, seedStarterBlogsOnly } from '../../lib/seedDatabase';
import {
  AdminProductWithPrice,
  BlogPost,
  BusinessSettings,
  Category,
  GalleryItem,
  HomepageContent,
  Testimonial,
  WebsiteSettings,
} from '../../types/royyce';
import { AdminLogin } from './AdminLogin';
import { AboutManager } from './sections/AboutManager';
import { BlogsManager } from './sections/BlogsManager';
import { BusinessInfoManager } from './sections/BusinessInfoManager';
import { CategoriesManager } from './sections/CategoriesManager';
import { DashboardOverview } from './sections/DashboardOverview';
import { GalleryManager } from './sections/GalleryManager';
import { HomepageManager } from './sections/HomepageManager';
import { ProductsManager } from './sections/ProductsManager';
import { WebsiteSettingsManager } from './sections/WebsiteSettingsManager';

type AdminTab =
  | 'dashboard'
  | 'products'
  | 'categories'
  | 'gallery'
  | 'blogs'
  | 'homepage'
  | 'about'
  | 'business'
  | 'settings';

const SIDEBAR_ITEMS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderOpen },
  { id: 'gallery', label: 'Gallery', icon: Image },
  { id: 'blogs', label: 'Blogs', icon: BookOpen },
  { id: 'homepage', label: 'Homepage Management', icon: Home },
  { id: 'about', label: 'About Us Management', icon: FileText },
  { id: 'business', label: 'Business Information', icon: Building2 },
  { id: 'settings', label: 'Website Settings', icon: Settings },
];

export function AdminDashboardPage() {
  const { authReady, user, isAdmin, adminChecking, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openCreateSignal, setOpenCreateSignal] = useState(0);

  const [loadingData, setLoadingData] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [initBanner, setInitBanner] = useState<string | null>(null);
  const autoSeedTriggeredRef = React.useRef(false);
  const blogsAutoSeedTriggeredRef = React.useRef(false);
  const [products, setProducts] = useState<AdminProductWithPrice[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [homepage, setHomepage] = useState<HomepageContent>(DEFAULT_HOMEPAGE_CONTENT);
  const [business, setBusiness] = useState<BusinessSettings>(DEFAULT_BUSINESS_SETTINGS);
  const [website, setWebsite] = useState<WebsiteSettings>(DEFAULT_WEBSITE_SETTINGS);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  const loadAdminData = useCallback(async () => {
    if (!authReady || !isAdmin) return;
    setLoadingData(true);
    setLoadError(null);
    try {
      const [prodSnap, priceSnap, catSnap, galSnap, blogSnap, homeSnap, bizSnap, webSnap, testSnap] =
        await Promise.all([
          getDocs(query(collection(db, 'products'), limit(200))),
          getDocs(query(collection(db, 'productPricing'), limit(200))),
          getDocs(query(collection(db, 'categories'), limit(100))),
          getDocs(query(collection(db, 'gallery'), limit(150))),
          getDocs(query(collection(db, 'blogs'), limit(100))),
          getDoc(doc(db, 'homepage', 'main')),
          getDoc(doc(db, 'businessSettings', 'main')),
          getDoc(doc(db, 'websiteSettings', 'main')),
          getDocs(query(collection(db, 'testimonials'), limit(50))),
        ]);

      // One-time initial seed when Firestore is completely empty (guarded by sentinel docs & ref)
      const isFreshEmptyDb =
        !homeSnap.exists() &&
        !bizSnap.exists() &&
        !webSnap.exists() &&
        catSnap.empty &&
        prodSnap.empty &&
        galSnap.empty;

      if (isFreshEmptyDb && !autoSeedTriggeredRef.current) {
        autoSeedTriggeredRef.current = true;
        await seedInitialShowroomDatabase({ includeSampleProducts: true });
        if (typeof window !== 'undefined') {
          window.localStorage.setItem('royyce_starter_blogs_seeded_v1', '1');
        }
        setInitBanner(
          'Initialized your showroom database with 10 furniture categories, 8 starter products, 7 gallery photos, 3 blog articles, and Royyce Furniture business details.'
        );
        await loadAdminData();
        return;
      }

      const blogsSeededFlag =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('royyce_starter_blogs_seeded_v1') === '1';

      if (blogSnap.empty && !blogsAutoSeedTriggeredRef.current && !blogsSeededFlag) {
        blogsAutoSeedTriggeredRef.current = true;
        await seedStarterBlogsOnly();
        if (typeof window !== 'undefined') {
          window.localStorage.setItem('royyce_starter_blogs_seeded_v1', '1');
        }
        setInitBanner(
          'Synced the 3 starter blog articles into your Owner Console so you can edit, draft, or delete them.'
        );
        await loadAdminData();
        return;
      }

      if (!blogSnap.empty && typeof window !== 'undefined') {
        window.localStorage.setItem('royyce_starter_blogs_seeded_v1', '1');
      }

      const priceLookup: Record<string, string> = {};
      priceSnap.docs.forEach((d) => {
        priceLookup[d.id] = String(d.data().internalPrice || '');
      });

      setProducts(
        prodSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AdminProductWithPrice, 'id'>),
          internalPrice: priceLookup[d.id] || '',
        }))
      );
      setCategories(
        catSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }))
          .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999))
      );
      setGallery(
        galSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) }))
          .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999))
      );
      setBlogs(
        blogSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<BlogPost, 'id'>) }))
          .sort((a, b) => (b.publishedDate || '').localeCompare(a.publishedDate || ''))
      );
      if (homeSnap.exists()) {
        setHomepage({ ...DEFAULT_HOMEPAGE_CONTENT, ...(homeSnap.data() as Partial<HomepageContent>) });
      }
      if (bizSnap.exists()) {
        setBusiness({ ...DEFAULT_BUSINESS_SETTINGS, ...(bizSnap.data() as Partial<BusinessSettings>) });
      }
      if (webSnap.exists()) {
        setWebsite({ ...DEFAULT_WEBSITE_SETTINGS, ...(webSnap.data() as Partial<WebsiteSettings>) });
      }
      setTestimonials(
        testSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Testimonial, 'id'>) }))
      );
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.LIST, 'admin-console');
      } catch (formatted) {
        setLoadError(
          formatted instanceof Error
            ? formatted.message
            : 'Unable to load showroom data from Firestore.'
        );
      }
    } finally {
      setLoadingData(false);
    }
  }, [authReady, isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAdminData();
    }
  }, [authReady, isAdmin, loadAdminData]);

  if (!authReady || adminChecking) {
    return (
      <div className="min-h-screen bg-[#101113] text-[#F2EEE5] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-7 h-7 text-[#D6BD7C] animate-spin" />
        <p className="text-xs tracking-[0.2em] uppercase text-[#D6BD7C]">
          Verifying Showroom Console Access...
        </p>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <AdminLogin />;
  }

  return (
    <div className="min-h-screen bg-[#F2EEE5] text-[#151719] flex">
      {/* Sidebar Desktop */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#151719] text-[#F2EEE5] border-r border-[#B89B54]/20 flex flex-col justify-between transition-transform duration-200 lg:translate-x-0 lg:static ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="h-20 px-5 border-b border-white/10 flex items-center justify-between">
            <Link to="/admin" onClick={() => setActiveTab('dashboard')}>
              <RoyyceLogo variant="horizontal" theme="dark" size="sm" />
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 text-[#F2EEE5] cursor-pointer"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-4 space-y-1" aria-label="Admin Sidebar">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium transition-colors text-left cursor-pointer ${
                    active
                      ? 'bg-[#B89B54] text-[#101113] font-semibold'
                      : 'text-[#F2EEE5]/80 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-2">
          <div className="px-3 py-2 text-xs text-[#F2EEE5]/60 truncate">
            {user.email}
          </div>
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center gap-3 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-[#D6BD7C] hover:bg-white/5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Public Site</span>
          </Link>
          <button
            type="button"
            onClick={() => void logout()}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-semibold uppercase tracking-wider text-red-300 hover:bg-red-950/40 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-[#151719]/10 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-[#151719] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#383A3D]">
              Royyce Furniture · Owner Console
            </span>
          </div>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8C7032] hover:underline"
          >
            <span>Public Storefront</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          {initBanner && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm flex items-center justify-between gap-3">
              <span>{initBanner}</span>
              <button
                type="button"
                onClick={() => setInitBanner(null)}
                className="text-emerald-900/70 hover:text-emerald-950 cursor-pointer shrink-0"
                aria-label="Dismiss notice"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          {loadError && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-900 text-xs flex flex-wrap items-center justify-between gap-3">
              <span className="break-all">{loadError}</span>
              <button
                type="button"
                onClick={() => void loadAdminData()}
                className="px-3 py-1.5 bg-red-800 text-white text-xs font-semibold uppercase tracking-wider shrink-0 cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}
          {loadingData ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-6 h-6 text-[#8C7032] animate-spin" />
              <p className="text-xs uppercase tracking-widest text-[#383A3D]">
                Loading Showroom Inventory...
              </p>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardOverview
                  products={products}
                  categories={categories}
                  blogsCount={blogs.length}
                  onNavigate={(tab) => setActiveTab(tab as AdminTab)}
                  onQuickAddProduct={() => {
                    setActiveTab('products');
                    setOpenCreateSignal((s) => s + 1);
                  }}
                  onRefresh={loadAdminData}
                />
              )}
              {activeTab === 'products' && (
                <ProductsManager
                  products={products}
                  categories={categories}
                  onRefresh={loadAdminData}
                  openCreateSignal={openCreateSignal}
                />
              )}
              {activeTab === 'categories' && (
                <CategoriesManager
                  categories={categories}
                  products={products}
                  onRefresh={loadAdminData}
                />
              )}
              {activeTab === 'gallery' && (
                <GalleryManager items={gallery} onRefresh={loadAdminData} />
              )}
              {activeTab === 'blogs' && (
                <BlogsManager blogs={blogs} onRefresh={loadAdminData} />
              )}
              {activeTab === 'homepage' && (
                <HomepageManager
                  homepage={homepage}
                  categories={categories}
                  testimonials={testimonials}
                  onRefresh={loadAdminData}
                />
              )}
              {activeTab === 'about' && (
                <AboutManager homepage={homepage} onRefresh={loadAdminData} />
              )}
              {activeTab === 'business' && (
                <BusinessInfoManager business={business} onRefresh={loadAdminData} />
              )}
              {activeTab === 'settings' && (
                <WebsiteSettingsManager website={website} onRefresh={loadAdminData} />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
