import React, { createContext, useContext, useEffect, useState } from 'react';
import { collection, doc, limit, onSnapshot, query, where } from 'firebase/firestore';
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_BUSINESS_SETTINGS,
  DEFAULT_CATEGORIES,
  DEFAULT_GALLERY_ITEMS,
  DEFAULT_HOMEPAGE_CONTENT,
  DEFAULT_SAMPLE_PRODUCTS,
  DEFAULT_WEBSITE_SETTINGS,
} from '../data/defaults';
import { db, testFirestoreConnection } from '../lib/firebase';
import { resolveMediaUrl } from '../lib/mediaUpload';
import {
  BlogPost,
  BusinessSettings,
  Category,
  GalleryItem,
  HomepageContent,
  Product,
  Testimonial,
  WebsiteSettings,
} from '../types/royyce';

interface StorefrontContextValue {
  loading: boolean;
  categories: Category[];
  products: Product[];
  gallery: GalleryItem[];
  blogs: BlogPost[];
  homepage: HomepageContent;
  business: BusinessSettings;
  website: WebsiteSettings;
  testimonials: Testimonial[];
  hasLiveCategories: boolean;
  hasLiveProducts: boolean;
  hasLiveGallery: boolean;
  hasLiveBlogs: boolean;
}

const StorefrontContext = createContext<StorefrontContextValue | null>(null);

export function StorefrontProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [liveCategories, setLiveCategories] = useState<Category[] | null>(null);
  const [liveProducts, setLiveProducts] = useState<Product[] | null>(null);
  const [liveGallery, setLiveGallery] = useState<GalleryItem[] | null>(null);
  const [liveBlogs, setLiveBlogs] = useState<BlogPost[] | null>(null);
  const [hasHomepageDoc, setHasHomepageDoc] = useState(false);
  const [homepage, setHomepage] = useState<HomepageContent>(DEFAULT_HOMEPAGE_CONTENT);
  const [business, setBusiness] = useState<BusinessSettings>(DEFAULT_BUSINESS_SETTINGS);
  const [website, setWebsite] = useState<WebsiteSettings>(DEFAULT_WEBSITE_SETTINGS);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  useEffect(() => {
    void testFirestoreConnection();

    let resolvedCount = 0;
    const markResolved = () => {
      resolvedCount += 1;
      if (resolvedCount >= 3) {
        setLoading(false);
      }
    };

    const categoriesQuery = query(
      collection(db, 'categories'),
      where('isVisible', '==', true),
      limit(50)
    );
    const unsubCategories = onSnapshot(
      categoriesQuery,
      (snap) => {
        const rows = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }))
          .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
        setLiveCategories(rows);
        markResolved();
      },
      (err) => {
        markResolved();
        console.error('Categories listener error:', err);
      }
    );

    const productsQuery = query(
      collection(db, 'products'),
      where('publicVisible', '==', true),
      limit(120)
    );
    const unsubProducts = onSnapshot(
      productsQuery,
      (snap) => {
        const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }));
        setLiveProducts(rows);
        markResolved();
      },
      (err) => {
        markResolved();
        console.error('Products listener error:', err);
      }
    );

    const galleryQuery = query(
      collection(db, 'gallery'),
      where('isVisible', '==', true),
      limit(100)
    );
    const unsubGallery = onSnapshot(
      galleryQuery,
      (snap) => {
        const rows = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) }))
          .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
        setLiveGallery(rows);
        markResolved();
      },
      (err) => {
        markResolved();
        console.error('Gallery listener error:', err);
      }
    );

    const unsubHomepage = onSnapshot(
      doc(db, 'homepage', 'main'),
      (snap) => {
        setHasHomepageDoc(snap.exists());
        if (snap.exists()) {
          setHomepage({ ...DEFAULT_HOMEPAGE_CONTENT, ...(snap.data() as Partial<HomepageContent>) });
        }
      },
      (err) => console.error('Homepage listener error:', err)
    );

    const unsubBusiness = onSnapshot(
      doc(db, 'businessSettings', 'main'),
      (snap) => {
        if (snap.exists()) {
          setBusiness({ ...DEFAULT_BUSINESS_SETTINGS, ...(snap.data() as Partial<BusinessSettings>) });
        }
      },
      (err) => console.error('Business settings listener error:', err)
    );

    const unsubWebsite = onSnapshot(
      doc(db, 'websiteSettings', 'main'),
      (snap) => {
        if (snap.exists()) {
          setWebsite({ ...DEFAULT_WEBSITE_SETTINGS, ...(snap.data() as Partial<WebsiteSettings>) });
        }
      },
      (err) => console.error('Website settings listener error:', err)
    );

    const testimonialsQuery = query(
      collection(db, 'testimonials'),
      where('isVisible', '==', true),
      limit(20)
    );
    const unsubTestimonials = onSnapshot(
      testimonialsQuery,
      (snap) => {
        setTestimonials(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Testimonial, 'id'>) }))
        );
      },
      (err) => console.error('Testimonials listener error:', err)
    );

    const blogsQuery = query(
      collection(db, 'blogs'),
      where('publicationStatus', '==', 'Published'),
      limit(60)
    );
    const unsubBlogs = onSnapshot(
      blogsQuery,
      (snap) => {
        const rows = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<BlogPost, 'id'>) }))
          .sort((a, b) => (b.publishedDate || '').localeCompare(a.publishedDate || ''));
        setLiveBlogs(rows);
      },
      (err) => console.error('Blogs listener error:', err)
    );

    return () => {
      unsubCategories();
      unsubProducts();
      unsubGallery();
      unsubHomepage();
      unsubBusiness();
      unsubWebsite();
      unsubTestimonials();
      unsubBlogs();
    };
  }, []);

  const dbInitialized =
    hasHomepageDoc ||
    (liveCategories !== null && liveCategories.length > 0) ||
    (liveProducts !== null && liveProducts.length > 0);

  const categories =
    liveCategories && liveCategories.length > 0
      ? liveCategories
      : dbInitialized
      ? []
      : DEFAULT_CATEGORIES;

  const products =
    liveProducts !== null
      ? liveProducts.length > 0 || dbInitialized
        ? liveProducts
        : DEFAULT_SAMPLE_PRODUCTS
      : DEFAULT_SAMPLE_PRODUCTS;

  const gallery =
    liveGallery !== null
      ? liveGallery.length > 0 || dbInitialized
        ? liveGallery
        : DEFAULT_GALLERY_ITEMS
      : DEFAULT_GALLERY_ITEMS;

  // Show starter editorial articles until the owner publishes or manages live posts in /admin
  const blogs =
    liveBlogs !== null && liveBlogs.length > 0
      ? liveBlogs
      : DEFAULT_BLOG_POSTS;

  // Keep document title, meta tags, and favicon synced with websiteSettings
  useEffect(() => {
    if (website.seoTitle) {
      document.title = website.seoTitle;
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute('content', website.seoTitle);
    }
    if (website.seoDescription) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', website.seoDescription);
      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', website.seoDescription);
    }
    if (website.faviconUrl) {
      void resolveMediaUrl(website.faviconUrl).then((resolved) => {
        if (!resolved) return;
        const iconLink = document.querySelector('link[rel="icon"]');
        if (iconLink) iconLink.setAttribute('href', resolved);
      });
    }
  }, [website.seoTitle, website.seoDescription, website.faviconUrl]);

  return (
    <StorefrontContext.Provider
      value={{
        loading,
        categories,
        products,
        gallery,
        blogs,
        homepage,
        business,
        website,
        testimonials,
        hasLiveCategories: Boolean(liveCategories && liveCategories.length > 0),
        hasLiveProducts: Boolean(liveProducts && liveProducts.length > 0),
        hasLiveGallery: Boolean(liveGallery && liveGallery.length > 0),
        hasLiveBlogs: Boolean(liveBlogs && liveBlogs.length > 0),
      }}
    >
      {children}
    </StorefrontContext.Provider>
  );
}

export function useStorefront(): StorefrontContextValue {
  const ctx = useContext(StorefrontContext);
  if (!ctx) throw new Error('useStorefront must be used inside StorefrontProvider');
  return ctx;
}
