export type Language = 'uz' | 'ru' | 'en';

export interface LocalizedText {
  uz: string;
  ru: string;
  en: string;
}

export interface Category {
  id: string;
  uz: string;
  ru: string;
  en: string;
  img_key: string;
  price_range: [number, number];
}

export interface Product {
  id: string;
  sku: string;
  categoryId: string;
  categoryName: LocalizedText;
  name: LocalizedText;
  description: LocalizedText;
  price: number;
  discountPrice: number | null;
  discountPercent: number;
  stock: number;
  rating: number;
  reviewCount: number;
  salesCount: number;
  images: string[];
  specs: Record<string, string>;
  featured: boolean;
  bestseller: boolean;
  newArrival: boolean;
  giftWrapEligible: boolean;
  active: boolean;
}

export interface CartItemInput {
  productId: string;
  quantity: number;
}

export interface CalculatedCartItem {
  productId: string;
  sku: string;
  name: LocalizedText;
  image: string;
  unitPrice: number;
  originalUnitPrice: number;
  quantity: number;
  lineTotal: number;
  lineSavings: number;
  stock: number;
}

export interface CartCalculation {
  items: CalculatedCartItem[];
  itemCount: number;
  subtotal: number;
  productDiscountTotal: number;
  couponCode: string | null;
  couponDiscount: number;
  couponLabel: LocalizedText | null;
  giftWrapSelected: boolean;
  giftWrapFee: number;
  deliveryMethod: 'courier' | 'express' | 'pickup';
  deliveryFee: number;
  freeDeliveryThreshold: number;
  grandTotal: number;
  estimatedPoints: number;
}

export interface Coupon {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minOrder: number;
  active: boolean;
  label: LocalizedText;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export type PaymentStatus = 'pending' | 'paid' | 'cod_pending' | 'refunded';
export type PaymentMethod = 'demo_card' | 'payme_adapter' | 'click_adapter' | 'cod';

export interface OrderCustomerInfo {
  fullName: string;
  phone: string;
  city: string;
  district: string;
  address: string;
  notes?: string;
}

export interface OrderRecord {
  id: string;
  userId: string | null;
  customerEmail: string | null;
  customer: OrderCustomerInfo;
  items: CalculatedCartItem[];
  subtotal: number;
  couponCode: string | null;
  couponDiscount: number;
  giftWrapSelected: boolean;
  giftWrapFee: number;
  deliveryMethod: 'courier' | 'express' | 'pickup';
  deliveryFee: number;
  grandTotal: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  pointsAwarded: number;
  createdAt: string;
  updatedAt: string;
}

export interface TreeOrnament {
  id: string;
  slot: number;
  x: number;
  y: number;
  type: 'ball_red' | 'ball_gold' | 'ribbon' | 'bell' | 'lights' | 'gift' | 'snowflake' | 'garland' | 'angel' | 'star_top';
  requiredPoints: number;
  levelRequired: number;
  name: LocalizedText;
  description: LocalizedText;
  rewardText: LocalizedText;
}

export interface TreeLevel {
  level: number;
  minPoints: number;
  name: LocalizedText;
  badge: LocalizedText;
  perks: LocalizedText;
}

export interface TreeProgress {
  points: number;
  lifetimeSpent: number;
  eligibleOrderCount: number;
  level: TreeLevel;
  nextLevel: TreeLevel | null;
  unlockedOrnaments: TreeOrnament[];
  lockedOrnaments: TreeOrnament[];
  nextOrnament: TreeOrnament | null;
  progressToNextLevelPct: number;
  availableRewards: BonusReward[];
}

export interface BonusReward {
  id: string;
  requiredPoints: number;
  code: string;
  title: LocalizedText;
  description: LocalizedText;
  unlocked: boolean;
}

export interface ReviewItem {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface BannerConfig {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  ctaText: LocalizedText;
  active: boolean;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}
