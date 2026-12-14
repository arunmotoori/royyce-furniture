import {
  BlogPost,
  BusinessSettings,
  Category,
  GalleryItem,
  HomepageContent,
  Product,
  WebsiteSettings,
} from '../types/royyce';

export const STOREFRONT_PHOTO_URL = '/assets/aistudio/image_47ea6b82.png';
export const HERO_LIVING_ROOM_URL = '/src/assets/images/hero_luxury_living_room_1797160552367.jpg';
export const SOFAS_PHOTO_URL = '/src/assets/images/cat_sofas_luxury_1797160550551.jpg';
export const BEDS_PHOTO_URL = '/src/assets/images/cat_beds_bedroom_1797160551529.jpg';
export const DINING_PHOTO_URL = '/src/assets/images/cat_dining_tables_1797160551576.jpg';
export const RECLINERS_PHOTO_URL = '/src/assets/images/cat_imported_recliners_1797160551658.jpg';
export const WARDROBES_OFFICE_PHOTO_URL = '/src/assets/images/cat_wardrobes_office_1797160551940.jpg';

export const DEFAULT_BUSINESS_SETTINGS: BusinessSettings = {
  businessName: 'ROYYCE FURNITURE',
  address: 'Space Station Road, Beside Abode School, Tellapur, Hyderabad, Telangana – 502034, India',
  phoneDisplay: '99599 33339',
  phoneTel: '+919959933339',
  whatsappNumber: '919959933339',
  email: 'arun.motoori@gmail.com',
  instagramUrl: 'https://www.instagram.com/roycefurnitures/',
  openingHours: '10:00 AM to 9:00 PM, Monday to Sunday',
  googleMapsQuery: 'Royyce Furniture, Space Station Road, beside Abode School, Tellapur, Hyderabad, Telangana 502034, India',
};

export const DEFAULT_WEBSITE_SETTINGS: WebsiteSettings = {
  seoTitle: 'ROYYCE FURNITURE — Luxury Furniture Showroom in Tellapur, Hyderabad',
  seoDescription:
    'Explore curated luxury sofas, beds, mattresses, dining tables, imported furniture, curtains, recliners, office furniture, and wardrobes at Royyce Furniture in Tellapur, Hyderabad.',
  socialShareImage: HERO_LIVING_ROOM_URL,
  logoLightUrl: '',
  logoDarkUrl: '',
  faviconUrl: '/favicon.svg',
  showAvailabilityLabels: true,
  cataloguePageSize: 12,
};

export const DEFAULT_HOMEPAGE_CONTENT: HomepageContent = {
  heroHeading: 'WHERE ELEGANCE MEETS COMFORT.',
  heroSubheading:
    'Discover exceptional furniture collections designed to bring timeless elegance, comfort and style into your home.',
  heroImage: HERO_LIVING_ROOM_URL,
  heroPrimaryCta: 'EXPLORE OUR COLLECTION',
  heroSecondaryCta: 'VISIT OUR SHOWROOM',
  aboutHeading: 'CRAFTING SPACES. DEFINING ELEGANCE.',
  aboutLead:
    'Located on Space Station Road in Tellapur, Hyderabad, Royyce Furniture curates bespoke sofas, bedroom suites, dining ensembles, imported statement pieces, and tailored window furnishings for discerning homes.',
  aboutPhilosophy:
    'Every piece on our showroom floor is chosen for proportion, tactile comfort, and enduring craftsmanship. From architectural living room sectionals to Italian-inspired dining tables, our collection balances refined aesthetics with everyday livability.',
  aboutExperience:
    'We believe selecting furniture is an unhurried, personal experience. Our showroom specialists welcome you seven days a week to explore upholstery textures, timber finishes, and space layouts tailored to your residence or studio.',
  showroomImage: STOREFRONT_PHOTO_URL,
  footerDescription:
    'A luxury furniture and curtains destination in Tellapur, Hyderabad dedicated to refined craftsmanship, comfort, and timeless residential design.',
  featuredCategoryIds: ['sofas', 'beds', 'dining-tables', 'imported-furniture', 'recliners', 'wardrobes'],
};

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'sofas',
    name: 'Sofas',
    slug: 'sofas',
    description: 'Sculpted sectional, L-shaped, and three-seater lounge sofas crafted in velvet, bouclé, and fine upholstery.',
    imageUrl: SOFAS_PHOTO_URL,
    isVisible: true,
    sortOrder: 1,
  },
  {
    id: 'beds',
    name: 'Beds',
    slug: 'beds',
    description: 'Upholstered king and queen bed frames with architectural headboards and solid timber detailing.',
    imageUrl: BEDS_PHOTO_URL,
    isVisible: true,
    sortOrder: 2,
  },
  {
    id: 'mattresses',
    name: 'Mattresses',
    slug: 'mattresses',
    description: 'Ergonomic orthopedic and plush pocket-spring mattresses designed for restorative sleep.',
    imageUrl: BEDS_PHOTO_URL,
    isVisible: true,
    sortOrder: 3,
  },
  {
    id: 'centre-tables',
    name: 'Centre Tables',
    slug: 'centre-tables',
    description: 'Travertine, marble, smoked glass, and solid walnut coffee tables that anchor the living room.',
    imageUrl: HERO_LIVING_ROOM_URL,
    isVisible: true,
    sortOrder: 4,
  },
  {
    id: 'dining-tables',
    name: 'Dining Tables',
    slug: 'dining-tables',
    description: 'Grand six- and eight-seater stone and hardwood dining ensembles for memorable gatherings.',
    imageUrl: DINING_PHOTO_URL,
    isVisible: true,
    sortOrder: 5,
  },
  {
    id: 'imported-furniture',
    name: 'Imported Furniture',
    slug: 'imported-furniture',
    description: 'Signature imported statement pieces featuring contemporary silhouettes and bespoke finishes.',
    imageUrl: RECLINERS_PHOTO_URL,
    isVisible: true,
    sortOrder: 6,
  },
  {
    id: 'curtains',
    name: 'Curtains',
    slug: 'curtains',
    description: 'Tailored sheers, blackout drapes, and luxury architectural drapery tailored to your interiors.',
    imageUrl: STOREFRONT_PHOTO_URL,
    isVisible: true,
    sortOrder: 7,
  },
  {
    id: 'recliners',
    name: 'Recliners',
    slug: 'recliners',
    description: 'Motorized and manual leather lounge recliners built for effortless relaxation.',
    imageUrl: RECLINERS_PHOTO_URL,
    isVisible: true,
    sortOrder: 8,
  },
  {
    id: 'office-furniture',
    name: 'Office Furniture',
    slug: 'office-furniture',
    description: 'Executive study desks, ergonomic seating, and refined workspace cabinetry.',
    imageUrl: WARDROBES_OFFICE_PHOTO_URL,
    isVisible: true,
    sortOrder: 9,
  },
  {
    id: 'wardrobes',
    name: 'Wardrobes',
    slug: 'wardrobes',
    description: 'Fluted timber and bronze-tinted glass wardrobes with integrated interior lighting.',
    imageUrl: WARDROBES_OFFICE_PHOTO_URL,
    isVisible: true,
    sortOrder: 10,
  },
];

export const DEFAULT_SAMPLE_PRODUCTS: Product[] = [
  {
    id: 'royal-belvedere-sectional',
    productName: 'Belvedere Velvet L-Sectional Sofa',
    slug: 'belvedere-velvet-l-sectional-sofa',
    productCode: 'RF-SF-101',
    categoryId: 'sofas',
    categoryName: 'Sofas',
    shortDescription: 'Architectural charcoal velvet sectional finished with a brushed antique brass plinth.',
    description:
      'Hand-tailored in plush matte charcoal performance velvet over a kiln-dried hardwood frame. Designed with generous deep seating, high-resilience pocket cushioning, and a warm brushed brass perimeter base that anchors contemporary living spaces.',
    mainImage: HERO_LIVING_ROOM_URL,
    additionalImages: [SOFAS_PHOTO_URL],
    material: 'Kiln-dried solid timber, high-density foam & feather-wrap cushions, brushed brass plinth',
    dimensions: '320 cm (W) × 215 cm (Chaise D) × 78 cm (H)',
    colours: ['Royal Charcoal', 'Warm Ivory', 'Espresso Taupe'],
    variants: ['Right Chaise L-Shape', 'Left Chaise L-Shape', '4-Seater Straight'],
    availabilityStatus: 'Available',
    isFeatured: true,
    publicationStatus: 'Published',
    publicVisible: true,
    isSample: true,
  },
  {
    id: 'aurelia-boucle-sofa',
    productName: 'Aurelia Curved Bouclé Three-Seater',
    slug: 'aurelia-curved-boucle-three-seater',
    productCode: 'RF-SF-104',
    categoryId: 'sofas',
    categoryName: 'Sofas',
    shortDescription: 'Sculpted champagne bouclé upholstery cradled in a hand-shaped walnut timber frame.',
    description:
      'Featuring a sweeping curved silhouette and rich solid walnut wraparound arms, the Aurelia Sofa pairs tailored French-seam upholstery with refined architectural lines.',
    mainImage: SOFAS_PHOTO_URL,
    additionalImages: [HERO_LIVING_ROOM_URL],
    material: 'Solid seasoned walnut frame with woven champagne bouclé upholstery',
    dimensions: '235 cm (W) × 96 cm (D) × 80 cm (H)',
    colours: ['Champagne Beige', 'Warm Ivory', 'Graphite Grey'],
    variants: ['3-Seater', '2-Seater Loveseat'],
    availabilityStatus: 'Available',
    isFeatured: true,
    publicationStatus: 'Published',
    publicVisible: true,
    isSample: true,
  },
  {
    id: 'kensington-fluted-king-bed',
    productName: 'Kensington Fluted Velvet King Bed',
    slug: 'kensington-fluted-king-bed',
    productCode: 'RF-BD-202',
    categoryId: 'beds',
    categoryName: 'Beds',
    shortDescription: 'Statement channel-tufted charcoal velvet headboard flanked by smoked walnut panels.',
    description:
      'A serene centrepiece for luxury master suites. Built with a vertical fluted velvet headboard, solid walnut platform frame, and quiet hydraulic under-bed storage option.',
    mainImage: BEDS_PHOTO_URL,
    additionalImages: [],
    material: 'Channel-tufted performance velvet, smoked walnut veneer & solid wood slats',
    dimensions: 'King: 215 cm (L) × 198 cm (W) × 145 cm (Headboard H)',
    colours: ['Charcoal Velvet', 'Sandstone Linen'],
    variants: ['King (78 × 72 in)', 'Queen (78 × 60 in)', 'With Hydraulic Storage'],
    availabilityStatus: 'Available',
    isFeatured: true,
    publicationStatus: 'Published',
    publicVisible: true,
    isSample: true,
  },
  {
    id: 'verona-travertine-dining',
    productName: 'Verona Italian Travertine 8-Seater Dining Set',
    slug: 'verona-italian-travertine-8-seater-dining-set',
    productCode: 'RF-DT-305',
    categoryId: 'dining-tables',
    categoryName: 'Dining Tables',
    shortDescription: 'Honed natural travertine stone tabletop over sculptural dark smoked oak pedestals.',
    description:
      'Engineered for grand dining rooms, the Verona Dining Table pairs a thick bevel-edged Italian travertine slab with twin architectural walnut-oak plinths and tailored cognac saddle-leather armchairs.',
    mainImage: DINING_PHOTO_URL,
    additionalImages: [],
    material: 'Natural honed travertine marble, smoked oak pedestal, tan leather & bronze chairs',
    dimensions: 'Table: 240 cm (L) × 110 cm (W) × 76 cm (H)',
    colours: ['Natural Travertine / Tan Leather', 'Dark Emperador / Charcoal'],
    variants: ['8-Seater Ensemble', '6-Seater Ensemble', 'Table Only'],
    availabilityStatus: 'Available',
    isFeatured: true,
    publicationStatus: 'Published',
    publicVisible: true,
    isSample: true,
  },
  {
    id: 'milano-motorized-recliner',
    productName: 'Milano Imported Leather Swivel Recliner',
    slug: 'milano-imported-leather-swivel-recliner',
    productCode: 'RF-RC-408',
    categoryId: 'recliners',
    categoryName: 'Recliners',
    shortDescription: 'Imported full-grain cognac leather recliner with dual-motor articulation and brass base.',
    description:
      'Whisper-quiet motorized backrest and footrest adjustment upholstered in supple full-grain Italian cognac leather, mounted on a 270-degree brushed antique gold swivel star base.',
    mainImage: RECLINERS_PHOTO_URL,
    additionalImages: [],
    material: 'Full-grain Italian leather, precision steel recliner mechanism, brushed gold swivel base',
    dimensions: '84 cm (W) × 95 cm (D) × 104 cm (H)',
    colours: ['Cognac Tan', 'Royal Charcoal', 'Espresso Brown'],
    variants: ['Dual-Motor Power Recliner', 'Manual Push-Back'],
    availabilityStatus: 'Available',
    isFeatured: true,
    publicationStatus: 'Published',
    publicVisible: true,
    isSample: true,
  },
  {
    id: 'sovereign-glass-wardrobe',
    productName: 'Sovereign Fluted Walnut & Bronze Glass Wardrobe',
    slug: 'sovereign-fluted-walnut-bronze-glass-wardrobe',
    productCode: 'RF-WD-501',
    categoryId: 'wardrobes',
    categoryName: 'Wardrobes',
    shortDescription: 'Six-door fluted walnut and bronze-tinted glass wardrobe with warm interior lighting.',
    description:
      'Architectural dressing-room cabinetry crafted with vertical fluted walnut end panels, anodized bronze aluminium glass frames, soft-close European hinges, and warm integrated LED shelf illumination.',
    mainImage: WARDROBES_OFFICE_PHOTO_URL,
    additionalImages: [],
    material: 'Fluted walnut veneer, bronze-tinted tempered glass, anodized aluminium & leather inserts',
    dimensions: '300 cm (W) × 62 cm (D) × 240 cm (H)',
    colours: ['Smoked Walnut / Bronze Glass', 'Charcoal Oak / Smoked Glass'],
    variants: ['6-Door Wardrobe', '4-Door Wardrobe', 'Custom Modular Fit'],
    availabilityStatus: 'Available',
    isFeatured: true,
    publicationStatus: 'Published',
    publicVisible: true,
    isSample: true,
  },
  {
    id: 'monarch-centre-table',
    productName: 'Monarch Travertine & Smoked Oak Centre Table',
    slug: 'monarch-travertine-smoked-oak-centre-table',
    productCode: 'RF-CT-602',
    categoryId: 'centre-tables',
    categoryName: 'Centre Tables',
    shortDescription: 'Dual-level architectural coffee table pairing natural travertine and dark oak.',
    description:
      'An understated geometric focal piece featuring interlocking travertine stone and dark smoked oak volumes that complement luxury sectionals and lounge chairs.',
    mainImage: HERO_LIVING_ROOM_URL,
    additionalImages: [],
    material: 'Natural travertine marble and wire-brushed smoked oak',
    dimensions: '140 cm (L) × 90 cm (W) × 36 cm (H)',
    colours: ['Travertine & Smoked Oak'],
    variants: ['Standard Rectangular', 'Square 110×110 cm'],
    availabilityStatus: 'Available',
    isFeatured: false,
    publicationStatus: 'Published',
    publicVisible: true,
    isSample: true,
  },
  {
    id: 'regent-executive-desk',
    productName: 'Regent Saddle-Leather Executive Study Desk',
    slug: 'regent-saddle-leather-executive-study-desk',
    productCode: 'RF-OF-703',
    categoryId: 'office-furniture',
    categoryName: 'Office Furniture',
    shortDescription: 'Sculptural smoked oak executive desk with wrapped saddle-leather blotter top.',
    description:
      'Designed for private studies and executive suites, combining hand-stitched cognac saddle-leather inlays, concealed cable management, and curved fluted oak pedestals.',
    mainImage: WARDROBES_OFFICE_PHOTO_URL,
    additionalImages: [],
    material: 'Smoked European oak, saddle leather inlay, brushed bronze trim',
    dimensions: '185 cm (W) × 85 cm (D) × 76 cm (H)',
    colours: ['Smoked Oak & Cognac Leather'],
    variants: ['Executive Desk Only', 'Desk + Leather Swivel Chair'],
    availabilityStatus: 'Out of Stock',
    isFeatured: false,
    publicationStatus: 'Published',
    publicVisible: true,
    isSample: true,
  },
];

export const DEFAULT_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-storefront',
    title: 'Royyce Furniture Tellapur Showroom Exterior',
    category: 'Showroom',
    imageUrl: STOREFRONT_PHOTO_URL,
    caption: 'Our signature charcoal and antique gold showroom facade on Space Station Road, Tellapur.',
    sortOrder: 1,
    isVisible: true,
  },
  {
    id: 'gal-living-lounge',
    title: 'Contemporary Charcoal & Brass Living Ensemble',
    category: 'Sofas',
    imageUrl: HERO_LIVING_ROOM_URL,
    caption: 'Bespoke sectional seating styled with travertine centre tables and warm architectural lighting.',
    sortOrder: 2,
    isVisible: true,
  },
  {
    id: 'gal-boucle-sofa',
    title: 'Aurelia Curved Bouclé Lounge',
    category: 'Sofas',
    imageUrl: SOFAS_PHOTO_URL,
    caption: 'Hand-shaped walnut arms paired with tactile champagne bouclé upholstery.',
    sortOrder: 3,
    isVisible: true,
  },
  {
    id: 'gal-master-suite',
    title: 'Kensington Fluted Master Bedroom Suite',
    category: 'Bedroom Furniture',
    imageUrl: BEDS_PHOTO_URL,
    caption: 'Tall velvet fluted panelling with walnut nightstands and warm ambient sconces.',
    sortOrder: 4,
    isVisible: true,
  },
  {
    id: 'gal-dining-gallery',
    title: 'Verona Eight-Seater Travertine Dining Room',
    category: 'Dining Furniture',
    imageUrl: DINING_PHOTO_URL,
    caption: 'Italian travertine stone paired with saddle-leather and bronze dining chairs.',
    sortOrder: 5,
    isVisible: true,
  },
  {
    id: 'gal-imported-recliner',
    title: 'Milano Imported Cognac Leather Recliner',
    category: 'Imported Furniture',
    imageUrl: RECLINERS_PHOTO_URL,
    caption: 'Imported motorized leather lounge seating with brushed gold swivel base.',
    sortOrder: 6,
    isVisible: true,
  },
  {
    id: 'gal-wardrobe-office',
    title: 'Sovereign Wardrobe & Regent Executive Study',
    category: 'Office Furniture',
    imageUrl: WARDROBES_OFFICE_PHOTO_URL,
    caption: 'Fluted walnut wardrobe joinery beside a saddle-leather executive study desk.',
    sortOrder: 7,
    isVisible: true,
  },
];

export const DEFAULT_BLOG_POSTS: BlogPost[] = [
  {
    id: 'choosing-right-sectional-sofa-hyderabad-homes',
    title: 'How to Choose the Right Sectional Sofa for Spacious Hyderabad Living Rooms',
    slug: 'choosing-right-sectional-sofa-hyderabad-homes',
    category: 'Buying Guides',
    excerpt:
      'Proportion, upholstery texture, and traffic flow considerations when selecting an L-shaped or curved sofa for contemporary residences in Tellapur and West Hyderabad.',
    content: `Selecting a centrepiece sofa for a large living room begins long before comparing fabric swatches. The most inviting living spaces achieve quiet equilibrium between architectural scale, clear circulation paths, and tactile seating comfort.

## 1. Measure Circulation Before Seat Depth
Leave at least 75 to 90 centimetres of clear walking space around your sectional chaise and centre table. In open-plan apartments and villas around Tellapur and the Financial District, an L-shaped sofa with a floating back profile naturally zones the lounge area from the dining room without obstructing sightlines.

## 2. Match Upholstery to Light and Climate
Hyderabad enjoys bright natural light throughout most of the year. Performance matte velvets, tight-weave bouclé, and breathable linen blends resist sun fade while staying cool to the touch.
- Choose warm charcoal, espresso, or walnut tones to anchor sunlit double-height rooms.
- Layer warm ivory or champagne bouclé against darker timber panelling and brass accents for contrast.
- Pair deep seating with supportive feather-wrap or high-resilience pocket cushioning so the silhouette holds its tailored line over years of daily use.

## 3. Experience Cushion Ergonomics in Person
Photographs communicate silhouette, yet only sitting reveals seat pitch, lumbar angle, and armrest height. At our Space Station Road showroom in Tellapur, our specialists help homeowners test cushion firmness side by side and customize chaise orientation, dimensions, and upholstery finishes to your floor plan.`,
    coverImage: HERO_LIVING_ROOM_URL,
    authorName: 'Royyce Design Team',
    readTime: '4 min read',
    tags: ['Living Room', 'Sectional Sofas', 'Hyderabad Homes'],
    publicationStatus: 'Published',
    isFeatured: true,
    publishedDate: '2026-12-01',
  },
  {
    id: 'caring-for-travertine-stone-and-walnut-dining-tables',
    title: 'Caring for Honed Travertine & Solid Walnut Dining Ensembles',
    slug: 'caring-for-travertine-stone-and-walnut-dining-tables',
    category: 'Furniture Care',
    excerpt:
      'Simple weekly rituals and preventive habits that keep natural Italian travertine slabs and dark walnut pedestals looking museum-grade for decades.',
    content: `Natural travertine marble and kiln-dried walnut bring organic warmth and unmistakable presence to formal dining rooms. Because both materials are genuine natural surfaces rather than synthetic laminates, mindful everyday care preserves their patina gracefully.

## Everyday Habits for Natural Travertine
Honed travertine has a velvety matte finish with natural mineral pores. Unlike glossy lacquer, it rewards gentle care:
- Wipe spills promptly with a soft damp microfibre cloth, especially acidic liquids such as citrus, coffee, or wine.
- Use pH-neutral stone cleaners rather than vinegar, bleach, or abrasive kitchen sprays.
- Place woven linen or leather placemats beneath hot serving platters to shield the stone from sudden thermal shock.

## Preserving Smoked Oak & Walnut Finishes
Solid timber and architectural veneers respond best to stable indoor humidity and soft dusting. Dust weekly along the grain with a dry cloth, keep dining tables out of harsh direct afternoon glare where possible, and condition saddle-leather dining chairs twice a year with a neutral leather balm.

## Bespoke Dining Consultation
Visit Royyce Furniture in Tellapur to inspect stone veining, pedestal proportions, and matching dining chairs tailored for six-, eight-, or ten-seater layouts.`,
    coverImage: DINING_PHOTO_URL,
    authorName: 'Royyce Craft Specialists',
    readTime: '5 min read',
    tags: ['Dining Tables', 'Travertine Care', 'Walnut Furniture'],
    publicationStatus: 'Published',
    isFeatured: true,
    publishedDate: '2026-11-18',
  },
  {
    id: 'curating-calm-luxury-master-bedroom-suite',
    title: 'Curating a Calm Master Bedroom Suite: Beds, Wardrobes & Layered Curtains',
    slug: 'curating-calm-luxury-master-bedroom-suite',
    category: 'Interior Design',
    excerpt:
      'How coordinated fluted headboards, bronze-glass wardrobes, ergonomic mattresses, and double-layered window drapery create hotel-calibre serenity at home.',
    content: `A truly restorative bedroom relies on visual quietness and thoughtful material continuity. Rather than treating the bed, mattress, wardrobe, and curtains as isolated purchases, designing them as one cohesive suite transforms how the room feels at dawn and dusk.

## Anchor the Room With Architectural Texture
Channel-tufted and vertical fluted velvet headboards soften acoustic echo while adding quiet vertical rhythm behind the bed. Pairing charcoal or sandstone upholstery with smoked walnut bedside tables keeps the palette grounded and restful.

## Pair the Frame With the Right Mattress
Supportive sleep begins beneath the upholstery. Whether you prefer firmer orthopedic zoning or medium-plush pocket-spring responsiveness, testing mattress support directly on a comparable slatted platform helps align spinal comfort before delivery.

## Coordinate Wardrobes and Architectural Drapery
- Bronze-tinted glass wardrobes with warm interior LED strips double as architectural lighting in dressing areas.
- Full-height sheer plus blackout curtains frame bedroom balconies cleanly while regulating midday heat and glare.

Our Tellapur showroom brings bespoke beds, ergonomic mattresses, fluted wardrobes, and custom window curtains together under one roof seven days a week.`,
    coverImage: BEDS_PHOTO_URL,
    authorName: 'Royyce Design Team',
    readTime: '4 min read',
    tags: ['Bedroom Design', 'Wardrobes', 'Curtains'],
    publicationStatus: 'Published',
    isFeatured: false,
    publishedDate: '2026-11-05',
  },
];

