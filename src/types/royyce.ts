export type AvailabilityStatus = 'Available' | 'Out of Stock' | 'Discontinued';
export type PublicationStatus = 'Published' | 'Draft';

export type GalleryCategory =
  | 'Showroom'
  | 'Sofas'
  | 'Bedroom Furniture'
  | 'Dining Furniture'
  | 'Imported Furniture'
  | 'Curtains'
  | 'Office Furniture'
  | 'Other Collections';

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'Showroom',
  'Sofas',
  'Bedroom Furniture',
  'Dining Furniture',
  'Imported Furniture',
  'Curtains',
  'Office Furniture',
  'Other Collections',
];

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  isVisible: boolean;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Product {
  id: string;
  productName: string;
  slug: string;
  productCode: string;
  categoryId: string;
  categoryName: string;
  shortDescription: string;
  description: string;
  mainImage: string;
  additionalImages: string[];
  material: string;
  dimensions: string;
  colours: string[];
  variants: string[];
  availabilityStatus: AvailabilityStatus;
  isFeatured: boolean;
  publicationStatus: PublicationStatus;
  publicVisible: boolean;
  isSample: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminProductWithPrice extends Product {
  internalPrice?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  imageUrl: string;
  caption: string;
  sortOrder: number;
  isVisible: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface HomepageContent {
  heroHeading: string;
  heroSubheading: string;
  heroImage: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  aboutHeading: string;
  aboutLead: string;
  aboutPhilosophy: string;
  aboutExperience: string;
  showroomImage: string;
  footerDescription: string;
  featuredCategoryIds: string[];
  updatedAt?: unknown;
}

export interface Testimonial {
  id: string;
  clientName: string;
  location: string;
  quote: string;
  isVisible: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BusinessSettings {
  businessName: string;
  address: string;
  phoneDisplay: string;
  phoneTel: string;
  whatsappNumber: string;
  email: string;
  instagramUrl: string;
  openingHours: string;
  googleMapsQuery: string;
  latitude?: number;
  longitude?: number;
  placeId?: string;
  updatedAt?: unknown;
}

export interface WebsiteSettings {
  seoTitle: string;
  seoDescription: string;
  socialShareImage: string;
  logoLightUrl: string;
  logoDarkUrl: string;
  faviconUrl: string;
  showAvailabilityLabels: boolean;
  cataloguePageSize: number;
  updatedAt?: unknown;
}

export type BlogCategory =
  | 'Interior Design'
  | 'Furniture Care'
  | 'Buying Guides'
  | 'Showroom News';

export const BLOG_CATEGORIES: BlogCategory[] = [
  'Interior Design',
  'Buying Guides',
  'Furniture Care',
  'Showroom News',
];

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  category: BlogCategory;
  excerpt: string;
  content: string;
  coverImage: string;
  authorName: string;
  readTime: string;
  tags: string[];
  publicationStatus: PublicationStatus;
  isFeatured: boolean;
  publishedDate: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}
