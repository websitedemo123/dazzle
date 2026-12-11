export type ProductVisualVariant =
  | 'gaming_laptop'
  | 'ultrabook'
  | 'flagship_phone'
  | 'smart_watch'
  | 'wireless_audio'
  | 'tablet_svg'
  | 'smart_tv_svg'
  | 'party_speaker_svg'
  | 'earbuds_svg'
  | 'smart_glasses_svg';

export interface SpecificationRow {
  label: string;
  value: string;
}

export interface SpecificationGroup {
  groupName: string;
  rows: SpecificationRow[];
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  subBrand?: string;
  price: number;
  regularPrice: number;
  stock: number;
  isHotDeal?: boolean;
  isNewArrival?: boolean;
  isTopSelling?: boolean;
  imageSrc?: string;
  visualVariant: ProductVisualVariant;
  rating: number;
  reviewCount: number;
  warranty?: string;
  quickSpecs: { label: string; value: string }[];
  specificationGroups: SpecificationGroup[];
  description: string;
  createdAt: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  subBrands: string[];
  iconKey: string;
}

export interface BrandItem {
  id: string;
  name: string;
  categories: string[];
}

export interface ReviewItem {
  id: string;
  productId: string;
  author: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type OrderStatus = 'pending' | 'confirmed' | 'on_the_way' | 'delivered' | 'cancelled';

export interface OrderItem {
  productId: string;
  name: string;
  brand: string;
  price: number;
  quantity: number;
  visualVariant: ProductVisualVariant;
  imageSrc?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  shippingAddress: string;
  deliveryZone: 'inside_dhaka' | 'outside_dhaka' | 'store_pickup';
  deliveryCharge: number;
  paymentMethod: 'cod' | 'bkash' | 'nagad' | 'card' | 'cash_pos';
  source: 'online' | 'pos';
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  total: number;
  status: OrderStatus;
  createdAt: string;
  note?: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'percent' | 'fixed';
  value: number;
  minSpend: number;
  active: boolean;
}

export interface Expense {
  id: string;
  title: string;
  category: string;
  amount: number;
  date: string;
}

export interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaText: string;
  targetCategory: string;
  targetProductId?: string;
  imageSrc: string;
  tone: 'dark-gold' | 'espresso-silver';
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  hotline: string;
  whatsapp: string;
  email: string;
  address: string;
  insideDhakaCharge: number;
  outsideDhakaCharge: number;
}

export type AppView =
  | { page: 'home' }
  | { page: 'shop'; category?: string; brand?: string; search?: string; filterType?: 'new' | 'hot' | 'all' }
  | { page: 'product'; productId: string }
  | { page: 'track'; orderNumber?: string }
  | { page: 'admin'; tab: AdminTab };

export type AdminTab =
  | 'dashboard'
  | 'pos'
  | 'products'
  | 'add_product'
  | 'inventory'
  | 'orders'
  | 'categories'
  | 'brands'
  | 'customers'
  | 'coupons'
  | 'expenses'
  | 'reports'
  | 'reviews'
  | 'sliders'
  | 'settings';
