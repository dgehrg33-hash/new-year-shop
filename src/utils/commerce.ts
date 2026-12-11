import type {
  CalculatedCartItem,
  CartCalculation,
  CartItemInput,
  Coupon,
  OrderRecord,
  Product,
} from '../types/ecommerce';

export const FREE_DELIVERY_THRESHOLD_UZS = 1_000_000;
export const STANDARD_COURIER_FEE_UZS = 35_000;
export const EXPRESS_COURIER_FEE_UZS = 75_000;
export const GIFT_WRAP_FEE_UZS = 25_000;
export const UZS_PER_REWARD_POINT = 10_000;

export const DEFAULT_COUPONS: Coupon[] = [
  {
    code: 'YANGIYIL2026',
    type: 'percent',
    value: 12,
    minOrder: 300_000,
    active: true,
    label: {
      uz: '12% Yangi Yil chegirmasi',
      ru: 'Скидка 12% к Новому Году',
      en: '12% New Year Seasonal Discount',
    },
  },
  {
    code: 'ARCHA15',
    type: 'percent',
    value: 15,
    minOrder: 800_000,
    active: true,
    label: {
      uz: '15% Katta Archa chegirmasi',
      ru: 'Скидка 15% на большой заказ',
      en: '15% Grand Tree Celebration',
    },
  },
  {
    code: 'QORBOBO10',
    type: 'fixed',
    value: 50_000,
    minOrder: 250_000,
    active: true,
    label: {
      uz: '50 000 so‘m sovg‘a kuponi',
      ru: 'Купон на 50 000 сум',
      en: '50,000 UZS Gift Voucher',
    },
  },
];

export function formatUZS(amount: number, lang: 'uz' | 'ru' | 'en' = 'uz'): string {
  const rounded = Math.max(0, Math.round(amount));
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  if (lang === 'ru') return `${formatted} сум`;
  if (lang === 'en') return `${formatted} UZS`;
  return `${formatted} so'm`;
}

export function getEffectiveUnitPrice(product: Pick<Product, 'price' | 'discountPrice'>): number {
  if (product.discountPrice !== null && product.discountPrice > 0 && product.discountPrice < product.price) {
    return product.discountPrice;
  }
  return product.price;
}

export function validateCoupon(
  codeRaw: string | null | undefined,
  subtotal: number,
  coupons: Coupon[] = DEFAULT_COUPONS,
): { valid: boolean; coupon: Coupon | null; discount: number; reason?: string } {
  if (!codeRaw || !codeRaw.trim()) {
    return { valid: false, coupon: null, discount: 0 };
  }
  const normalized = codeRaw.trim().toUpperCase();
  const coupon = coupons.find((c) => c.code.toUpperCase() === normalized && c.active);
  if (!coupon) {
    return { valid: false, coupon: null, discount: 0, reason: 'COUPON_NOT_FOUND' };
  }
  if (subtotal < coupon.minOrder) {
    return { valid: false, coupon, discount: 0, reason: 'MIN_ORDER_NOT_MET' };
  }
  const discount =
    coupon.type === 'percent'
      ? Math.round((subtotal * coupon.value) / 100)
      : Math.min(subtotal, coupon.value);
  return { valid: true, coupon, discount };
}

export function calculateDeliveryFee(
  subtotalAfterCoupon: number,
  method: 'courier' | 'express' | 'pickup',
  freeDeliveryUnlocked = false,
): number {
  if (method === 'pickup') return 0;
  if (subtotalAfterCoupon === 0) return 0;
  if (method === 'express') return EXPRESS_COURIER_FEE_UZS;
  if (freeDeliveryUnlocked || subtotalAfterCoupon >= FREE_DELIVERY_THRESHOLD_UZS) return 0;
  return STANDARD_COURIER_FEE_UZS;
}

export function calculatePointsForAmount(grandTotal: number): number {
  if (grandTotal <= 0) return 0;
  return Math.floor(grandTotal / UZS_PER_REWARD_POINT);
}

export function calculateCartSummary(params: {
  cartItems: CartItemInput[];
  productCatalog: Map<string, Product>;
  couponCode?: string | null;
  coupons?: Coupon[];
  deliveryMethod?: 'courier' | 'express' | 'pickup';
  giftWrapSelected?: boolean;
  freeGiftWrapUnlocked?: boolean;
  freeDeliveryUnlocked?: boolean;
}): { calculation: CartCalculation; stockErrors: { productId: string; available: number; requested: number }[] } {
  const {
    cartItems,
    productCatalog,
    couponCode = null,
    coupons = DEFAULT_COUPONS,
    deliveryMethod = 'courier',
    giftWrapSelected = false,
    freeGiftWrapUnlocked = false,
    freeDeliveryUnlocked = false,
  } = params;

  const calculatedItems: CalculatedCartItem[] = [];
  const stockErrors: { productId: string; available: number; requested: number }[] = [];

  let subtotal = 0;
  let productDiscountTotal = 0;
  let itemCount = 0;

  // Merge duplicate productIds safely
  const mergedQty = new Map<string, number>();
  for (const entry of cartItems) {
    if (!entry || typeof entry.productId !== 'string') continue;
    const qty = Math.max(1, Math.min(99, Math.floor(Number(entry.quantity) || 0)));
    if (qty <= 0) continue;
    mergedQty.set(entry.productId, (mergedQty.get(entry.productId) ?? 0) + qty);
  }

  for (const [productId, quantity] of mergedQty.entries()) {
    const product = productCatalog.get(productId);
    if (!product || !product.active) continue;

    if (quantity > product.stock) {
      stockErrors.push({ productId, available: product.stock, requested: quantity });
    }

    const effectiveQty = Math.min(quantity, Math.max(0, product.stock));
    if (effectiveQty <= 0) continue;

    const unitPrice = getEffectiveUnitPrice(product);
    const originalUnitPrice = product.price;
    const lineTotal = unitPrice * effectiveQty;
    const lineSavings = Math.max(0, originalUnitPrice - unitPrice) * effectiveQty;

    subtotal += lineTotal;
    productDiscountTotal += lineSavings;
    itemCount += effectiveQty;

    calculatedItems.push({
      productId: product.id,
      sku: product.sku,
      name: product.name,
      image: product.images[0] ?? '/src/assets/images/product_luxury_gift_box_1797005075088.jpg',
      unitPrice,
      originalUnitPrice,
      quantity: effectiveQty,
      lineTotal,
      lineSavings,
      stock: product.stock,
    });
  }

  const couponEval = validateCoupon(couponCode, subtotal, coupons);
  const couponDiscount = couponEval.valid ? couponEval.discount : 0;
  const subtotalAfterCoupon = Math.max(0, subtotal - couponDiscount);

  const giftWrapFee =
    giftWrapSelected && calculatedItems.length > 0 && !freeGiftWrapUnlocked ? GIFT_WRAP_FEE_UZS : 0;

  const deliveryFee = calculateDeliveryFee(subtotalAfterCoupon, deliveryMethod, freeDeliveryUnlocked);
  const grandTotal = subtotalAfterCoupon + giftWrapFee + deliveryFee;
  const estimatedPoints = calculatePointsForAmount(grandTotal);

  return {
    calculation: {
      items: calculatedItems,
      itemCount,
      subtotal,
      productDiscountTotal,
      couponCode: couponEval.valid && couponEval.coupon ? couponEval.coupon.code : null,
      couponDiscount,
      couponLabel: couponEval.valid && couponEval.coupon ? couponEval.coupon.label : null,
      giftWrapSelected: Boolean(giftWrapSelected && calculatedItems.length > 0),
      giftWrapFee,
      deliveryMethod,
      deliveryFee,
      freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD_UZS,
      grandTotal,
      estimatedPoints,
    },
    stockErrors,
  };
}

export function isOrderEligibleForRewards(order: Pick<OrderRecord, 'status' | 'paymentStatus'>): boolean {
  if (order.status === 'cancelled' || order.status === 'refunded') return false;
  if (order.paymentStatus === 'refunded') return false;
  return true;
}
