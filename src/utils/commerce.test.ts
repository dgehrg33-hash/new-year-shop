import test from 'node:test';
import assert from 'node:assert/strict';
import type { Product } from '../types/ecommerce';
import {
  calculateCartSummary,
  calculateDeliveryFee,
  calculatePointsForAmount,
  formatUZS,
  validateCoupon,
} from './commerce';

const SAMPLE_PRODUCTS = new Map<string, Product>([
  [
    'NY-01-0001',
    {
      id: 'NY-01-0001',
      sku: 'QB-0001',
      categoryId: 'christmas-trees',
      categoryName: { uz: 'Yangi Yil Archalari', ru: 'Новогодние Ёлки', en: 'Christmas Trees' },
      name: { uz: 'Toshkent Nordmann Archasi', ru: 'Ель Нордманн', en: 'Tashkent Nordmann Fir' },
      description: { uz: 'Desc', ru: 'Desc', en: 'Desc' },
      price: 1_000_000,
      discountPrice: 850_000,
      discountPercent: 15,
      stock: 5,
      rating: 4.9,
      reviewCount: 40,
      salesCount: 120,
      images: ['/src/assets/images/product_christmas_tree_1797005074477.jpg'],
      specs: {},
      featured: true,
      bestseller: true,
      newArrival: true,
      giftWrapEligible: true,
      active: true,
    },
  ],
  [
    'NY-02-0002',
    {
      id: 'NY-02-0002',
      sku: 'QB-0002',
      categoryId: 'christmas-ornaments',
      categoryName: { uz: 'Archa O\'yinchoqlari', ru: 'Ёлочные Игрушки', en: 'Christmas Ornaments' },
      name: { uz: 'Shisha Shar', ru: 'Стеклянный Шар', en: 'Glass Bauble' },
      description: { uz: 'Desc', ru: 'Desc', en: 'Desc' },
      price: 150_000,
      discountPrice: null,
      discountPercent: 0,
      stock: 2,
      rating: 4.7,
      reviewCount: 12,
      salesCount: 30,
      images: ['/src/assets/images/product_glass_ornaments_1797005074864.jpg'],
      specs: {},
      featured: false,
      bestseller: false,
      newArrival: false,
      giftWrapEligible: true,
      active: true,
    },
  ],
]);

test('formatUZS formats integers cleanly by locale', () => {
  assert.equal(formatUZS(1250000, 'uz'), "1 250 000 so'm");
  assert.equal(formatUZS(1250000, 'ru'), '1 250 000 сум');
  assert.equal(formatUZS(1250000, 'en'), '1 250 000 UZS');
});

test('validateCoupon validates percentage, fixed, and minOrder thresholds', () => {
  const validPct = validateCoupon('yangiyil2026', 500_000);
  assert.equal(validPct.valid, true);
  assert.equal(validPct.discount, 60_000);

  const invalidMin = validateCoupon('ARCHA15', 500_000);
  assert.equal(invalidMin.valid, false);
  assert.equal(invalidMin.reason, 'MIN_ORDER_NOT_MET');

  const invalidMissing = validateCoupon('FAKECODE', 1_000_000);
  assert.equal(invalidMissing.valid, false);
  assert.equal(invalidMissing.reason, 'COUPON_NOT_FOUND');
});

test('calculateDeliveryFee respects free threshold, pickup, and express fees', () => {
  assert.equal(calculateDeliveryFee(999_000, 'courier', false), 35_000);
  assert.equal(calculateDeliveryFee(1_000_000, 'courier', false), 0);
  assert.equal(calculateDeliveryFee(400_000, 'courier', true), 0);
  assert.equal(calculateDeliveryFee(400_000, 'pickup', false), 0);
  assert.equal(calculateDeliveryFee(2_000_000, 'express', true), 75_000);
});

test('calculateCartSummary computes backend totals, clamps stock, and awards points', () => {
  const { calculation, stockErrors } = calculateCartSummary({
    cartItems: [
      { productId: 'NY-01-0001', quantity: 1 },
      { productId: 'NY-02-0002', quantity: 4 }, // exceeds stock 2
    ],
    productCatalog: SAMPLE_PRODUCTS,
    couponCode: 'YANGIYIL2026',
    deliveryMethod: 'courier',
    giftWrapSelected: true,
  });

  assert.equal(stockErrors.length, 1);
  assert.equal(stockErrors[0].available, 2);
  // Clamped qty: 1 * 850,000 + 2 * 150,000 = 1,150,000
  assert.equal(calculation.subtotal, 1_150_000);
  // 12% of 1,150,000 = 138,000
  assert.equal(calculation.couponDiscount, 138_000);
  // Subtotal after coupon = 1,012,000 (>= 1M free delivery)
  assert.equal(calculation.deliveryFee, 0);
  assert.equal(calculation.giftWrapFee, 25_000);
  assert.equal(calculation.grandTotal, 1_037_000);
  assert.equal(calculatePointsForAmount(calculation.grandTotal), 103);
});
