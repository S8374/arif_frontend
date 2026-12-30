import { Product, CategoryItem, SlideItem, BlogPost } from "@/types/ecommerce";

// Verified modest fashion & handbag photos
const IMG_BLACK_EMBROIDERED_ABAYA =
  "https://images.unsplash.com/photo-1682811958261-de6f76c415f6?w=700&auto=format&fit=crop&crop=top&q=85";
const IMG_BLACK_FLORAL_ABAYA =
  "https://images.unsplash.com/photo-1772474500365-c2c520545f44?w=700&auto=format&fit=crop&crop=top&q=85";
const IMG_BLACK_HIJAB_ABAYA =
  "https://images.unsplash.com/photo-1597578843067-5d33f44383db?w=700&auto=format&fit=crop&crop=top&q=85";
const IMG_BLACK_OUTDOOR_ABAYA =
  "https://images.unsplash.com/photo-1770964211782-013475eacc3f?w=700&auto=format&fit=crop&crop=top&q=85";
const IMG_BLACK_TREES_ABAYA =
  "https://images.unsplash.com/photo-1769159524453-7a55e53066d8?w=700&auto=format&fit=crop&crop=top&q=85";
const IMG_MAROON_GOWN =
  "https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=700&auto=format&fit=crop&crop=top&q=85";
const IMG_SAGE_GOWN =
  "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=700&auto=format&fit=crop&crop=top&q=85";
const IMG_BROWN_MODEST =
  "https://images.unsplash.com/photo-1757899524730-53bb45919299?w=700&auto=format&fit=crop&crop=top&q=85";
const IMG_FESTIVE_DRAPE =
  "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=700&auto=format&fit=crop&crop=top&q=85";
const IMG_ROSE_FLARED_GOWN =
  "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=700&auto=format&fit=crop&crop=top&q=85";
const IMG_BOUTIQUE_DISPLAY =
  "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=700&auto=format&fit=crop&q=85";

// Ladies Bags images
const IMG_BAG_TOTE_BROWN =
  "https://images.unsplash.com/photo-1624687943971-e86af76d57de?w=700&auto=format&fit=crop&q=85";
const IMG_BAG_HANDBAG =
  "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=700&auto=format&fit=crop&q=85";
const IMG_BAG_LEATHER =
  "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=700&auto=format&fit=crop&q=85";
const IMG_BAG_DESIGNER =
  "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=700&auto=format&fit=crop&q=85";
const IMG_BAG_CLASSIC =
  "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700&auto=format&fit=crop&q=85";

export const CATEGORIES: CategoryItem[] = [
  {
    id: "cat-embroidery",
    name: "Embroidery Borka",
    slug: "embroidery-borka",
    image: IMG_BLACK_EMBROIDERED_ABAYA,
    itemCount: 42,
  },
  {
    id: "cat-new",
    name: "New Arrival",
    slug: "new-arrival",
    image: IMG_MAROON_GOWN,
    itemCount: 36,
  },
  {
    id: "cat-gown",
    name: "Sabiha Gown Borka",
    slug: "gown-abaya",
    image: IMG_BLACK_HIJAB_ABAYA,
    itemCount: 28,
  },
  {
    id: "cat-dubai",
    name: "Dubai Cherry Abaya",
    slug: "dubai-abaya",
    image: IMG_SAGE_GOWN,
    itemCount: 31,
  },
  {
    id: "cat-bag",
    name: "Ladies Bag",
    slug: "ladies-bag",
    image: IMG_BAG_HANDBAG,
    itemCount: 24,
  },
  {
    id: "cat-festive",
    name: "Party & Kaftan",
    slug: "party-kaftan",
    image: IMG_BLACK_FLORAL_ABAYA,
    itemCount: 19,
  },
];

export const HERO_SLIDES: SlideItem[] = [
  {
    id: "slide-1",
    title: "সকল বোরকা ও আবায়ায়",
    subtitle: "SMRI ATELIER • FESTIVE CAMPAIGN",
    description:
      "অরিজিনাল দুবাই চেরি ও সফট নিদা ফেব্রিকে তৈরি প্রিমিয়াম বোরকা এখন সারাদেশে হোম ডেলিভারিতে!",
    badge: "ফ্ল্যাট",
    discountHighlight: "৩০০",
    durationBadge: "মাত্র ২৪ ঘণ্টার জন্য!",
    buttonText: "Shop Collection",
    buttonLink: "#new-arrivals",
    bgGradient: "from-[#f8f5ef] via-[#ffffff] to-[#eef5f2]",
    image: IMG_BLACK_HIJAB_ABAYA,
    showcaseImages: [
      IMG_BLACK_EMBROIDERED_ABAYA,
      IMG_MAROON_GOWN,
      IMG_SAGE_GOWN,
    ],
    imagePosition: "object-top",
  },
  {
    id: "slide-2",
    title: "Sabiha Gown Borka Edition",
    subtitle: "DUBAI CHERRY FABRIC COLLECTION",
    description:
      "নিখুঁত এমব্রয়ডারি ও ৬০ ইঞ্চি ফ্লোয়িং ঘেরের নতুন সাবিহা গাউন বোরকা কালেকশন এখন স্টকে।",
    badge: "ছাড়",
    discountHighlight: "২৮%",
    durationBadge: "সীমিত স্টক অফার!",
    buttonText: "Explore Borka",
    buttonLink: "#top-selling",
    bgGradient: "from-[#eff5f2] via-[#ffffff] to-[#fbf6eb]",
    image: IMG_SAGE_GOWN,
    showcaseImages: [
      IMG_BLACK_HIJAB_ABAYA,
      IMG_BROWN_MODEST,
      IMG_BLACK_FLORAL_ABAYA,
    ],
    imagePosition: "object-top",
  },
  {
    id: "slide-3",
    title: "Exclusive Ladies Bag",
    subtitle: "LUXURY TOTE & CROSSBODY SERIES",
    description:
      "নিত্যদিনের ব্যবহার ও পার্টির জন্য আধুনিক ডিজাইনের প্রিমিয়াম লেদার ও টোট হ্যান্ডব্যাগ কালেকশন।",
    badge: "অফার",
    discountHighlight: "৩০%",
    durationBadge: "সারাদেশে ক্যাশ অন ডেলিভারি",
    buttonText: "Browse Bags",
    buttonLink: "#ladies-bag",
    bgGradient: "from-[#fbf7ee] via-[#ffffff] to-[#f0f5f2]",
    image: IMG_BAG_TOTE_BROWN,
    showcaseImages: [
      IMG_BAG_TOTE_BROWN,
      IMG_BAG_HANDBAG,
      IMG_BAG_DESIGNER,
    ],
    imagePosition: "object-center",
  },
];

// Curated products: differentiate each homepage section so cards feel rich and distinct
export const TOP_SELLING_PRODUCTS: Product[] = [
  {
    id: "sabiha-black",
    name: "Sabiha Gown Borka ( Black )",
    category: "Embroidery Borka",
    subcategory: "Sabiha Gown",
    price: 1050,
    priceMax: 1250,
    originalPrice: 1450,
    discountPercentage: 28,
    image: IMG_BLACK_HIJAB_ABAYA,
    rating: 4.9,
    reviewsCount: 48,
    isNew: true,
    isFeatured: true,
    viewerCount: 44,
    sizeLabel: "লং সাইজ",
    sizes: ["৫০", "৫২", "৫৪", "৫৬"],
    packageOptions: [
      { label: "শুধু বোরকা", price: 1050 },
      { label: "হিজাব সহ", price: 1250 },
    ],
    tags: ["New Arrival 2026", "New Arrival Borka Collection", "Sabiha Gown Borka"],
  },
  {
    id: "sabiha-mauve",
    name: "Sabiha Gown Borka ( Rose Mauve )",
    category: "Embroidery Borka",
    subcategory: "Sabiha Gown",
    price: 1050,
    priceMax: 1250,
    originalPrice: 1450,
    discountPercentage: 28,
    image: IMG_MAROON_GOWN,
    rating: 4.9,
    reviewsCount: 39,
    isNew: true,
    viewerCount: 31,
  },
  {
    id: "sabiha-lavender",
    name: "Sabiha Gown Borka ( Lavender )",
    category: "Embroidery Borka",
    subcategory: "Sabiha Gown",
    price: 1050,
    priceMax: 1250,
    originalPrice: 1450,
    discountPercentage: 28,
    image: IMG_ROSE_FLARED_GOWN,
    rating: 4.8,
    reviewsCount: 27,
    viewerCount: 22,
  },
  {
    id: "sabiha-coffee",
    name: "Sabiha Gown Borka ( Coffee )",
    category: "Embroidery Borka",
    subcategory: "Sabiha Gown",
    price: 1050,
    priceMax: 1250,
    originalPrice: 1450,
    discountPercentage: 28,
    image: IMG_BROWN_MODEST,
    rating: 4.9,
    reviewsCount: 35,
    viewerCount: 29,
  },
  {
    id: "malisha-zaitan",
    name: "Malisha Zaitan Borka ( Black )",
    category: "Embroidery Borka",
    subcategory: "Zaitan Series",
    price: 1250,
    priceMax: 1500,
    originalPrice: 1750,
    discountPercentage: 27,
    image: IMG_BLACK_EMBROIDERED_ABAYA,
    rating: 4.8,
    reviewsCount: 41,
  },
  {
    id: "faiza-abaya",
    name: "Faiza Karchupi Gown Abaya",
    category: "Gown & Abaya",
    price: 1350,
    priceMax: 1550,
    originalPrice: 1850,
    discountPercentage: 25,
    image: IMG_BLACK_FLORAL_ABAYA,
    rating: 4.9,
    reviewsCount: 52,
  },
  {
    id: "fatema-cherry",
    name: "Fatema Dubai Cherry Abaya",
    category: "Gown & Abaya",
    price: 1190,
    priceMax: 1390,
    originalPrice: 1650,
    discountPercentage: 26,
    image: IMG_SAGE_GOWN,
    rating: 4.7,
    reviewsCount: 19,
  },
  {
    id: "arifa-embroidered",
    name: "Arifa Stonework Luxury Borka",
    category: "Embroidery Borka",
    price: 1450,
    priceMax: 1690,
    originalPrice: 1950,
    discountPercentage: 24,
    image: IMG_BLACK_OUTDOOR_ABAYA,
    rating: 4.8,
    reviewsCount: 24,
  },
  {
    id: "noor-nida",
    name: "Noor Pure Nida Butterfly Borka",
    category: "Gown & Abaya",
    price: 1150,
    priceMax: 1350,
    originalPrice: 1550,
    discountPercentage: 25,
    image: IMG_BLACK_TREES_ABAYA,
    rating: 4.8,
    reviewsCount: 33,
  },
  {
    id: "mehreen-kaftan",
    name: "Mehreen Festive Kaftan Abaya",
    category: "Gown & Abaya",
    price: 1490,
    priceMax: 1750,
    originalPrice: 2100,
    discountPercentage: 29,
    image: IMG_FESTIVE_DRAPE,
    rating: 4.9,
    reviewsCount: 18,
  },
  {
    id: "sumaiya-emerald",
    name: "Sumaiya Pastel Emerald Abaya",
    category: "Embroidery Borka",
    price: 1290,
    priceMax: 1490,
    originalPrice: 1750,
    discountPercentage: 26,
    image: IMG_SAGE_GOWN,
    rating: 4.8,
    reviewsCount: 29,
  },
  {
    id: "alisha-black",
    name: "Alisha Designer Shimmer Borka",
    category: "Embroidery Borka",
    price: 1390,
    priceMax: 1590,
    originalPrice: 1850,
    discountPercentage: 25,
    image: IMG_BLACK_HIJAB_ABAYA,
    rating: 4.9,
    reviewsCount: 37,
  },
];

export const NEW_ARRIVALS: Product[] = [
  {
    id: "zara-front-open",
    name: "Zara Front Open Mirror Abaya",
    category: "New Arrival",
    price: 1350,
    priceMax: 1550,
    originalPrice: 1800,
    discountPercentage: 25,
    image: IMG_BLACK_FLORAL_ABAYA,
    rating: 4.8,
    reviewsCount: 21,
    isNew: true,
  },
  {
    id: "tasnim-irani",
    name: "Tasnim Irani 2-Part Khimar Set",
    category: "New Arrival",
    price: 1250,
    priceMax: 1450,
    originalPrice: 1650,
    discountPercentage: 24,
    image: IMG_MAROON_GOWN,
    rating: 4.9,
    reviewsCount: 26,
    isNew: true,
  },
  {
    id: "humayra-pearl",
    name: "Humayra Pearl Sleeve Borka",
    category: "New Arrival",
    price: 1180,
    priceMax: 1380,
    originalPrice: 1550,
    discountPercentage: 23,
    image: IMG_BROWN_MODEST,
    rating: 4.8,
    reviewsCount: 15,
    isNew: true,
  },
  {
    id: "raisa-umbrela",
    name: "Raisa 60-Inch Umbrella Cut Borka",
    category: "New Arrival",
    price: 1120,
    priceMax: 1320,
    originalPrice: 1490,
    discountPercentage: 25,
    image: IMG_BLACK_EMBROIDERED_ABAYA,
    rating: 4.9,
    reviewsCount: 32,
    isNew: true,
  },
  ...TOP_SELLING_PRODUCTS.slice(6, 10),
  ...TOP_SELLING_PRODUCTS.slice(0, 4),
];

export const LADIES_BAGS: Product[] = [
  {
    id: "bag-tote-camel",
    name: "Stylish Ladies Luxury Tote Bag",
    category: "Ladies Bag",
    price: 890,
    originalPrice: 1250,
    discountPercentage: 29,
    image: IMG_BAG_TOTE_BROWN,
    rating: 4.8,
    reviewsCount: 24,
    isNew: true,
    sizeLabel: "Size",
    sizes: ["Medium", "Large"],
    packageOptions: [
      { label: "স্লিভ পাউচ ছাড়া", price: 890 },
      { label: "মিনি পাউচ সহ", price: 1050 },
    ],
  },
  {
    id: "bag-classic-black",
    name: "Modern Black Structured Handbag",
    category: "Ladies Bag",
    price: 950,
    originalPrice: 1350,
    discountPercentage: 30,
    image: IMG_BAG_DESIGNER,
    rating: 4.9,
    reviewsCount: 38,
    sizeLabel: "Size",
    sizes: ["Standard"],
    packageOptions: [{ label: "Single Bag", price: 950 }],
  },
  {
    id: "bag-fashion-cross",
    name: "Trendy Crossbody Shoulder Purse",
    category: "Ladies Bag",
    price: 790,
    originalPrice: 1100,
    discountPercentage: 28,
    image: IMG_BAG_HANDBAG,
    rating: 4.7,
    reviewsCount: 19,
    sizeLabel: "Size",
    sizes: ["Compact"],
    packageOptions: [{ label: "Single Bag", price: 790 }],
  },
  {
    id: "bag-elegant-leather",
    name: "Classic Coffee Leather Handbag",
    category: "Ladies Bag",
    price: 1050,
    originalPrice: 1450,
    discountPercentage: 28,
    image: IMG_BAG_LEATHER,
    rating: 4.9,
    reviewsCount: 27,
    sizeLabel: "Size",
    sizes: ["Large"],
    packageOptions: [{ label: "Gift Boxed Bag", price: 1050 }],
  },
  {
    id: "bag-daily-commute",
    name: "Everyday Pastel Carryall Bag",
    category: "Ladies Bag",
    price: 850,
    originalPrice: 1150,
    discountPercentage: 26,
    image: IMG_BAG_CLASSIC,
    rating: 4.7,
    reviewsCount: 14,
    sizeLabel: "Size",
    sizes: ["Standard"],
    packageOptions: [{ label: "Single Bag", price: 850 }],
  },
];

export const EMBROIDERY_BORKA: Product[] = [
  TOP_SELLING_PRODUCTS[0],
  TOP_SELLING_PRODUCTS[4],
  TOP_SELLING_PRODUCTS[7],
  TOP_SELLING_PRODUCTS[10],
  TOP_SELLING_PRODUCTS[11],
  {
    id: "emb-nafisa",
    name: "Nafisa Hand-Work Sleeve Borka",
    category: "Embroidery Borka",
    price: 1320,
    priceMax: 1520,
    originalPrice: 1750,
    discountPercentage: 25,
    image: IMG_BLACK_OUTDOOR_ABAYA,
    rating: 4.8,
    reviewsCount: 21,
  },
  {
    id: "emb-mahira",
    name: "Mahira Floral Sequence Gown",
    category: "Embroidery Borka",
    price: 1450,
    priceMax: 1650,
    originalPrice: 1950,
    discountPercentage: 26,
    image: IMG_MAROON_GOWN,
    rating: 4.9,
    reviewsCount: 34,
  },
  {
    id: "emb-jannat",
    name: "Jannat Dubai Velvet Cuff Borka",
    category: "Embroidery Borka",
    price: 1290,
    priceMax: 1490,
    originalPrice: 1700,
    discountPercentage: 24,
    image: IMG_BROWN_MODEST,
    rating: 4.8,
    reviewsCount: 18,
  },
];

export const GOWN_ABAYA_COLLECTION: Product[] = [
  TOP_SELLING_PRODUCTS[1],
  TOP_SELLING_PRODUCTS[2],
  TOP_SELLING_PRODUCTS[3],
  TOP_SELLING_PRODUCTS[5],
  TOP_SELLING_PRODUCTS[6],
  TOP_SELLING_PRODUCTS[8],
  TOP_SELLING_PRODUCTS[9],
  {
    id: "gown-ayra",
    name: "Ayra Royal Flare Dubai Gown",
    category: "Gown & Abaya",
    price: 1380,
    priceMax: 1580,
    originalPrice: 1850,
    discountPercentage: 25,
    image: IMG_SAGE_GOWN,
    rating: 4.9,
    reviewsCount: 42,
  },
];

// Deduplicated global catalog for lookup, wishlist, search, and mini-swatch switcher
const combined = [
  ...TOP_SELLING_PRODUCTS,
  ...NEW_ARRIVALS,
  ...LADIES_BAGS,
  ...EMBROIDERY_BORKA,
  ...GOWN_ABAYA_COLLECTION,
];

export const ALL_PRODUCTS: Product[] = combined.filter(
  (item, idx, self) => idx === self.findIndex((p) => p.id === item.id)
);

// Enrich any product ID with complete PDP gallery, Bengali options, sizes, and reviews
export function getProductById(id: string): Product | undefined {
  const product = ALL_PRODUCTS.find((p) => p.id === id);
  if (!product) return undefined;

  const isBag = product.category.toLowerCase().includes("bag");

  const defaultSizes =
    product.sizes || (isBag ? ["Medium", "Large"] : ["৫০", "৫২", "৫৪", "৫৬"]);

  const defaultPackageOptions =
    product.packageOptions ||
    (isBag
      ? [{ label: "Single Bag", price: product.price }]
      : [
          { label: "শুধু বোরকা", price: product.price },
          { label: "হিজাব সহ", price: product.priceMax || product.price + 200 },
        ]);

  const defaultImages = isBag
    ? [
        product.image,
        IMG_BAG_HANDBAG,
        IMG_BAG_TOTE_BROWN,
        IMG_BAG_DESIGNER,
      ]
    : [
        product.image,
        IMG_MAROON_GOWN,
        IMG_BLACK_EMBROIDERED_ABAYA,
        IMG_SAGE_GOWN,
      ];

  return {
    ...product,
    inStock: true,
    stockCount: product.stockCount || 18,
    viewerCount: product.viewerCount || 44,
    sku: product.sku || `SB-${product.id.toUpperCase()}`,
    sizeLabel: product.sizeLabel || (isBag ? "সাইজ" : "লং সাইজ"),
    fabric:
      product.fabric ||
      (isBag ? "Premium Export Vegan PU Leather" : "অরিজিনাল দুবাই চেরি ফেব্রিক"),
    shortHeadline: isBag
      ? `${product.name} — নিত্যদিন বা যেকোনো অনুষ্ঠানের জন্য পারফেক্ট স্টাইলিশ লেডিস হ্যান্ডব্যাগ 💕`
      : `${product.name} 🌸 — একদম আরামদায়ক ও প্রিমিয়াম কোয়ালিটির আরাবিয়ান ও আধুনিক বোরকা 💕`,
    bengaliHighlights: isBag
      ? [
          "প্রিমিয়াম ইমপোর্টেড সফট লেদার টেক্সচার",
          "ডাবল জিপার ও মেটাল লক ফিনিশিং",
          "লং অ্যাডজাস্টেবল শোল্ডার স্ট্র্যাপ সহ",
          "পর্যাপ্ত স্পেস ও ইনসাইড পকেট",
        ]
      : [
          "অরিজিনাল দুবাই চেরি ফেব্রিক",
          "নিখুঁত এমব্রয়ডারি ও স্টোন ওয়ার্ক",
          "লং সাইজ : ৫০, ৫২, ৫৪, ৫৬",
          "৫০ / ৬০ ইঞ্চি ফ্লোয়িং ঘেরের ডিজাইন",
        ],
    description:
      product.description ||
      `${product.name} তৈরি করা হয়েছে অরিজিনাল ইমপোর্টেড ফেব্রিকে, যা বাংলাদেশের আবহাওয়ায় সারাদিন আরামদায়ক থাকে এবং চমৎকার ড্র্যাপ ও প্রিমিয়াম লুক দেয়।`,
    features: isBag
      ? [
          "স্ক্র্যাচ-রেজিস্ট্যান্ট ও দীর্ঘস্থায়ী ম্যাটেরিয়াল",
          "সহজেই পরিষ্কার করা যায়",
          "সারাদেশে দ্রুত ক্যাশ অন ডেলিভারি সুবিধা",
        ]
      : [
          "১০০% অরিজিনাল দুবাই চেরি ফেব্রিক গ্যারান্টি",
          "কালার ফিক্সড এবং রিংকেল-ফ্রি আরামদায়ক কাপড়",
          "হিজাব সহ নিলে ম্যাচিং জর্জেট হিজাব থাকছে",
          "৭ দিনের সহজ সাইজ এক্সচেঞ্জ সুবিধা",
        ],
    specifications: isBag
      ? {
          "ম্যাটেরিয়াল": "হাই-গ্রেড ফক্স লেদার",
          "কম্পার্টমেন্ট": "২টি প্রধান চেম্বার + জিপার পকেট",
          "ডেলিভারি": "ঢাকায় ২৪-৪৮ ঘণ্টা, ঢাকার বাইরে ২-৩ দিন",
          "প্যাকেজিং": "প্রিমিয়াম ডাস্টব্যাগ ও গিফট বক্স",
        }
      : {
          "ফেব্রিক": "অরিজিনাল দুবাই চেরি (২৮০ জিএসএম)",
          "সাইজসমূহ": "৫০, ৫২, ৫৪, ৫৬ ইঞ্চি লং",
          "ঘের (গিয়ার)": "৫০ থেকে ৬০ ইঞ্চি ফ্লোয়িং ঘের",
          "সেট অপশন": "শুধু বোরকা অথবা ম্যাচিং হিজাব সহ",
          "ডেলিভারি সুবিধা": "সারাদেশে হোম ডেলিভারি (ক্যাশ অন ডেলিভারি)",
        },
    tags: product.tags || [
      "New Arrival 2026",
      "New Arrival Borka Collection",
      product.name,
    ],
    images: defaultImages,
    sizes: defaultSizes,
    packageOptions: defaultPackageOptions,
    colors: isBag
      ? [
          { name: "Tan Brown", hex: "#92400e", inStock: true },
          { name: "Classic Black", hex: "#111827", inStock: true },
        ]
      : [
          { name: "Classic Black", hex: "#111827", inStock: true },
          { name: "Rose Mauve", hex: "#9d6574", inStock: true },
          { name: "Coffee", hex: "#4a332d", inStock: true },
        ],
    reviews: product.reviews || [
      {
        id: "rev-1",
        userName: "Sumaiya Rahman",
        rating: 5,
        date: "২ দিন আগে",
        comment:
          "মাশাআল্লাহ! বোরকার কাপড়ের মান অনেক ভালো এবং সেলাই একদম নিখুঁত। সাইজ ৫৪ আমার একদম পারফেক্ট হয়েছে।",
        verified: true,
      },
      {
        id: "rev-2",
        userName: "Farhana Yasmin",
        rating: 5,
        date: "১ সপ্তাহ আগে",
        comment:
          "দুবাই চেরি কাপড়টা খুবই সফট আর গরমে আরামদায়ক। হিজাব সহ অর্ডার করেছিলাম, ম্যাচিং একদম দারুণ হয়েছে।",
        verified: true,
      },
    ],
  };
}

export function getRelatedProducts(
  currentId: string,
  category?: string,
  limit = 4
): Product[] {
  const filtered = ALL_PRODUCTS.filter(
    (p) =>
      p.id !== currentId &&
      (!category || p.category.toLowerCase() === category.toLowerCase())
  );
  const remaining = ALL_PRODUCTS.filter(
    (p) => p.id !== currentId && !filtered.some((f) => f.id === p.id)
  );
  return [...filtered, ...remaining].slice(0, limit);
}

export const BLOG_POSTS: BlogPost[] = [
  {
    id: "blog-1",
    title: "দুবাই চেরি ও প্রিমিয়াম নিদা বোরকার যত্ন নেওয়ার সহজ উপায়",
    excerpt:
      "আপনার প্রিয় বোরকার রঙ ও ফেব্রিকের কোমলতা দীর্ঘদিন অটুট রাখতে ওয়াশিং এবং আয়রনিং টিপস জেনে নিন।",
    image: IMG_BLACK_HIJAB_ABAYA,
    date: "12 Nov 2026",
    author: "Shokher Editorial",
    readTime: "4 min read",
    category: "Fabric Care",
  },
  {
    id: "blog-2",
    title: "২০২৬ সালের জনপ্রিয় ৬টি এমব্রয়ডারি ও গাউন বোরকা ট্রেন্ড",
    excerpt:
      "সাবিহা গাউন থেকে শুরু করে পার্টি ওয়েডিং কাফতান—সব ঋতুতে আরামদায়ক ও মার্জিত বোরকা ডিজাইন।",
    image: IMG_BOUTIQUE_DISPLAY,
    date: "08 Nov 2026",
    author: "Style Guide",
    readTime: "5 min read",
    category: "Modest Trends",
  },
];
