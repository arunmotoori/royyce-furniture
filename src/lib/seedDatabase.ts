import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_BUSINESS_SETTINGS,
  DEFAULT_CATEGORIES,
  DEFAULT_GALLERY_ITEMS,
  DEFAULT_HOMEPAGE_CONTENT,
  DEFAULT_SAMPLE_PRODUCTS,
  DEFAULT_WEBSITE_SETTINGS,
} from '../data/defaults';
import { db } from './firebase';

export async function seedInitialShowroomDatabase(options?: {
  includeSampleProducts?: boolean;
}): Promise<void> {
  const includeSampleProducts = options?.includeSampleProducts ?? true;

  const baseBatch = writeBatch(db);

  for (const cat of DEFAULT_CATEGORIES) {
    const { id, ...rest } = cat;
    baseBatch.set(doc(db, 'categories', id), {
      ...rest,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  baseBatch.set(doc(db, 'homepage', 'main'), {
    ...DEFAULT_HOMEPAGE_CONTENT,
    updatedAt: serverTimestamp(),
  });

  baseBatch.set(doc(db, 'businessSettings', 'main'), {
    ...DEFAULT_BUSINESS_SETTINGS,
    updatedAt: serverTimestamp(),
  });

  baseBatch.set(doc(db, 'websiteSettings', 'main'), {
    ...DEFAULT_WEBSITE_SETTINGS,
    updatedAt: serverTimestamp(),
  });

  for (const gal of DEFAULT_GALLERY_ITEMS) {
    const { id, ...rest } = gal;
    baseBatch.set(doc(db, 'gallery', id), {
      ...rest,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const post of DEFAULT_BLOG_POSTS) {
    const { id, ...rest } = post;
    baseBatch.set(doc(db, 'blogs', id), {
      ...rest,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  await baseBatch.commit();

  if (includeSampleProducts) {
    await seedSampleProductsOnly();
  }
}

export async function seedSampleProductsOnly(): Promise<void> {
  const productsBatch = writeBatch(db);
  for (const prod of DEFAULT_SAMPLE_PRODUCTS) {
    const { id, ...rest } = prod;
    productsBatch.set(doc(db, 'products', id), {
      ...rest,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  await productsBatch.commit();
}

export async function seedStarterBlogsOnly(): Promise<void> {
  const blogsBatch = writeBatch(db);
  for (const post of DEFAULT_BLOG_POSTS) {
    const { id, ...rest } = post;
    blogsBatch.set(doc(db, 'blogs', id), {
      ...rest,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  await blogsBatch.commit();
}
