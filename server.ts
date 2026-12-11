import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { createServer as createViteServer } from 'vite';
import firebaseConfig from './firebase-applet-config.json';
import type {
  AuditLogEntry,
  BannerConfig,
  CartItemInput,
  Category,
  Coupon,
  OrderCustomerInfo,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  ReviewItem,
  TreeOrnament,
} from './src/types/ecommerce.ts';
import {
  calculateCartSummary,
  calculatePointsForAmount,
  DEFAULT_COUPONS,
  isOrderEligibleForRewards,
  validateCoupon,
} from './src/utils/commerce.ts';
import {
  computeTreeProgressFromOrders,
  DEFAULT_ORNAMENTS,
} from './src/utils/treeGame.ts';

// Initialize Firebase Admin for verifying client ID tokens (no IAM required)
if (getApps().length === 0) {
  initializeApp({ projectId: firebaseConfig.projectId });
}
const adminAuth = getAdminAuth();

const ROOT_DIR = process.cwd();
const CATALOG_PATH = path.resolve(ROOT_DIR, 'data', 'catalog.json');
const STORE_PATH = path.resolve(ROOT_DIR, 'data', 'store.json');
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const BOOTSTRAP_ADMIN_EMAIL = 'dgehrg33@gmail.com';

interface StoredCustomer {
  id: string;
  email: string;
  name: string;
  passwordHash?: string;
  authProvider: 'local' | 'google';
  phone?: string;
  city?: string;
  district?: string;
  address?: string;
  wishlist: string[];
  addresses: {
    id: string;
    label: string;
    fullName: string;
    phone: string;
    city: string;
    district: string;
    address: string;
  }[];
  bonusAdjustmentPoints: number;
  bonusHistory: {
    id: string;
    points: number;
    reason: string;
    createdAt: string;
  }[];
  createdAt: string;
}

interface PersistedStore {
  adminPasscodeHash: string | null;
  orders: OrderRecord[];
  customers: StoredCustomer[];
  coupons: Coupon[];
  ornaments: TreeOrnament[];
  banners: BannerConfig[];
  reviews: ReviewItem[];
  newsletter: { email: string; lang: string; createdAt: string }[];
  auditLogs: AuditLogEntry[];
  customProducts: Product[];
  productOverrides: Record<string, Partial<Product>>;
  deletedProductIds: string[];
}

interface CatalogFile {
  categories: Category[];
  products: Product[];
}

function loadCatalogBase(): CatalogFile {
  const raw = fs.readFileSync(CATALOG_PATH, 'utf-8');
  return JSON.parse(raw) as CatalogFile;
}

const DEFAULT_BANNERS: BannerConfig[] = [
  {
    id: 'banner-main',
    title: {
      uz: "Qishki Hashamat · 2026–2027 Kolleksiya",
      ru: "Зимняя Роскошь · Коллекция 2026–2027",
      en: "Winter Atelier · 2026–2027 Collection",
    },
    subtitle: {
      uz: "Har 10 000 so'm xaridga 1 Archa balli · YANGIYIL2026 bilan 12% chegirma",
      ru: "1 балл на Ёлку за каждые 10 000 сум · Скидка 12% по коду YANGIYIL2026",
      en: "Earn 1 Tree point per 10,000 UZS · 12% off with code YANGIYIL2026",
    },
    ctaText: {
      uz: "Katalogga o'tish",
      ru: "Перейти в каталог",
      en: "Explore Catalog",
    },
    active: true,
  },
];

const DEFAULT_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    productId: 'NY-01-0001',
    authorName: 'Dilnoza Karimova',
    rating: 5,
    comment: "Toshkentdagi xonadonimiz uchun 210 sm Nordmann archasini oldik — juda tabiiy ko'rinadi va 4 soatda yetkazib berishdi.",
    createdAt: '2026-12-02T14:20:00Z',
  },
  {
    id: 'rev-2',
    productId: 'NY-02-0065',
    authorName: 'Rustam Alimov',
    rating: 5,
    comment: "Baxmal qutidagi shisha o'yinchoqlar oilaviy sovg'a uchun ajoyib tanlov bo'ldi. Sifati va qadoqlanishi yuqori darajada.",
    createdAt: '2026-12-05T11:05:00Z',
  },
  {
    id: 'rev-3',
    productId: 'NY-09-0513',
    authorName: 'Malika Usmanova',
    rating: 5,
    comment: "VIP sovg'a qutisini hamkorlarimizga buyurtma qildik, Archa o'yinida birdan 3-darajaga chiqib bepul yetkazish oldik!",
    createdAt: '2026-12-08T17:45:00Z',
  },
];

function loadStore(): PersistedStore {
  if (!fs.existsSync(STORE_PATH)) {
    const initial: PersistedStore = {
      adminPasscodeHash: null,
      orders: [],
      customers: [],
      coupons: DEFAULT_COUPONS,
      ornaments: DEFAULT_ORNAMENTS,
      banners: DEFAULT_BANNERS,
      reviews: DEFAULT_REVIEWS,
      newsletter: [],
      auditLogs: [],
      customProducts: [],
      productOverrides: {},
      deletedProductIds: [],
    };
    fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  const raw = fs.readFileSync(STORE_PATH, 'utf-8');
  return JSON.parse(raw) as PersistedStore;
}

const catalogBase = loadCatalogBase();
const store = loadStore();

function persistStore() {
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function getAllProducts(): Product[] {
  const deleted = new Set(store.deletedProductIds);
  const merged: Product[] = [];
  for (const base of catalogBase.products) {
    if (deleted.has(base.id)) continue;
    const override = store.productOverrides[base.id];
    merged.push(override ? { ...base, ...override } : base);
  }
  for (const custom of store.customProducts) {
    if (deleted.has(custom.id)) continue;
    const override = store.productOverrides[custom.id];
    merged.push(override ? { ...custom, ...override } : custom);
  }
  return merged;
}

function getProductMap(): Map<string, Product> {
  const map = new Map<string, Product>();
  for (const p of getAllProducts()) {
    map.set(p.id, p);
  }
  return map;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function signToken(payload: Record<string, unknown>, ttlMs = 7 * 24 * 60 * 60 * 1000): string {
  const body = { ...payload, exp: Date.now() + ttlMs };
  const encoded = Buffer.from(JSON.stringify(body), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySignedToken<T extends Record<string, unknown>>(token: string): T | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  if (sig.length !== expectedSig.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as T & { exp?: number };
    if (typeof parsed.exp !== 'number' || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

// Simple in-memory rate limiter
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function rateLimit(maxHits: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || 'local';
    const key = `${req.path}:${ip}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || bucket.resetAt < now) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    bucket.count += 1;
    if (bucket.count > maxHits) {
      return res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
    }
    return next();
  };
}

interface AuthContext {
  userId: string;
  email: string;
  name: string;
  isAdmin: boolean;
}

async function resolveUser(req: Request): Promise<AuthContext | null> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  if (!token) return null;

  // Check local HMAC token first
  const local = verifySignedToken<{ userId?: string; email?: string; name?: string; role?: string }>(token);
  if (local && local.userId && local.role !== 'admin_only') {
    return {
      userId: local.userId,
      email: local.email || '',
      name: local.name || 'Customer',
      isAdmin: local.role === 'admin',
    };
  }

  // Verify Firebase ID token via firebase-admin
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const email = decoded.email || '';
    const isAdmin = email === BOOTSTRAP_ADMIN_EMAIL && decoded.email_verified === true;
    const name = decoded.name || email.split('@')[0] || 'Mijoz';

    // Ensure customer record exists in store
    let customer = store.customers.find((c) => c.id === decoded.uid);
    if (!customer) {
      customer = {
        id: decoded.uid,
        email,
        name,
        authProvider: 'google',
        wishlist: [],
        addresses: [],
        bonusAdjustmentPoints: 0,
        bonusHistory: [],
        createdAt: new Date().toISOString(),
      };
      store.customers.push(customer);
      persistStore();
    }

    return { userId: decoded.uid, email, name, isAdmin };
  } catch {
    return null;
  }
}

async function resolveAdmin(req: Request): Promise<{ actor: string } | null> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  if (!token) return null;

  const local = verifySignedToken<{ role?: string; actor?: string }>(token);
  if (local && local.role === 'admin') {
    return { actor: local.actor || 'admin' };
  }

  const user = await resolveUser(req);
  if (user && user.isAdmin) {
    return { actor: user.email };
  }
  return null;
}

function logAudit(actor: string, action: string, target: string) {
  store.auditLogs.unshift({
    id: `AUD-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`,
    actor,
    action,
    target,
    timestamp: new Date().toISOString(),
  });
  if (store.auditLogs.length > 200) {
    store.auditLogs = store.auditLogs.slice(0, 200);
  }
}

function getCustomerTreeProgress(customerId: string | null) {
  const customer = customerId ? store.customers.find((c) => c.id === customerId) : undefined;
  const orders = customerId ? store.orders.filter((o) => o.userId === customerId) : [];
  return computeTreeProgressFromOrders(orders, customer?.bonusAdjustmentPoints ?? 0, store.ornaments);
}

// Payment Provider Adapter Abstraction (safe demo / cash-on-delivery / future Payme & Click adapters)
function processPaymentAdapter(
  method: PaymentMethod,
  grandTotal: number,
  paymentConfirmedToken?: string,
): { status: PaymentStatus; transactionRef: string } {
  const txId = `TX-${Date.now().toString(36).toUpperCase()}`;
  if (method === 'cod') {
    return { status: 'cod_pending', transactionRef: txId };
  }
  if (method === 'demo_card' || method === 'payme_adapter' || method === 'click_adapter') {
    // Only mark paid when explicit demo confirmation token is sent by checkout UI
    if (paymentConfirmedToken === 'DEMO_CONFIRMED' && grandTotal >= 0) {
      return { status: 'paid', transactionRef: txId };
    }
    return { status: 'pending', transactionRef: txId };
  }
  return { status: 'pending', transactionRef: txId };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, productCount: getAllProducts().length, categories: catalogBase.categories.length });
  });

  // Public storefront payload
  app.get('/api/storefront', (_req, res) => {
    const all = getAllProducts().filter((p) => p.active);
    res.json({
      categories: catalogBase.categories,
      featured: all.filter((p) => p.featured).slice(0, 9),
      bestsellers: [...all].sort((a, b) => b.salesCount - a.salesCount).slice(0, 6),
      newArrivals: all.filter((p) => p.newArrival).slice(0, 6),
      banners: store.banners.filter((b) => b.active),
      reviews: store.reviews.slice(0, 6),
      totalProducts: all.length,
    });
  });

  // Paginated, searchable, filterable 1,000+ product catalog
  app.get('/api/products', (req, res) => {
    const search = String(req.query.q || '').trim().toLowerCase();
    const category = String(req.query.category || '').trim();
    const minPrice = Number(req.query.minPrice || 0);
    const maxPrice = Number(req.query.maxPrice || 100_000_000);
    const onlyDiscount = req.query.discount === 'true';
    const inStockOnly = req.query.inStock === 'true';
    const minRating = Number(req.query.minRating || 0);
    const sort = String(req.query.sort || 'featured');
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(48, Math.max(1, Number(req.query.limit || 24)));

    let items = getAllProducts().filter((p) => p.active);

    if (category && category !== 'all') {
      items = items.filter((p) => p.categoryId === category);
    }
    if (search) {
      items = items.filter(
        (p) =>
          p.name.uz.toLowerCase().includes(search) ||
          p.name.ru.toLowerCase().includes(search) ||
          p.name.en.toLowerCase().includes(search) ||
          p.sku.toLowerCase().includes(search) ||
          p.categoryName.uz.toLowerCase().includes(search) ||
          p.categoryName.ru.toLowerCase().includes(search) ||
          p.categoryName.en.toLowerCase().includes(search),
      );
    }
    if (onlyDiscount) {
      items = items.filter((p) => p.discountPrice !== null && p.discountPrice < p.price);
    }
    if (inStockOnly) {
      items = items.filter((p) => p.stock > 0);
    }
    if (minRating > 0) {
      items = items.filter((p) => p.rating >= minRating);
    }
    items = items.filter((p) => {
      const effective = p.discountPrice ?? p.price;
      return effective >= minPrice && effective <= maxPrice;
    });

    if (sort === 'price_asc') {
      items.sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
    } else if (sort === 'price_desc') {
      items.sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price));
    } else if (sort === 'rating') {
      items.sort((a, b) => b.rating - a.rating);
    } else if (sort === 'bestseller') {
      items.sort((a, b) => b.salesCount - a.salesCount);
    } else {
      items.sort((a, b) => Number(b.featured) - Number(a.featured) || b.salesCount - a.salesCount);
    }

    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;
    const paged = items.slice(start, start + limit);

    res.json({
      items: paged,
      total,
      page: safePage,
      limit,
      totalPages,
    });
  });

  app.get('/api/products/:id', (req, res) => {
    const productMap = getProductMap();
    const product = productMap.get(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    const related = getAllProducts()
      .filter((p) => p.active && p.categoryId === product.categoryId && p.id !== product.id)
      .slice(0, 4);
    const reviews = store.reviews.filter((r) => r.productId === product.id);
    res.json({ product, related, reviews });
  });

  app.post('/api/products/:id/reviews', rateLimit(10, 60_000), (req, res) => {
    const productMap = getProductMap();
    const product = productMap.get(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    const authorName = String(req.body?.authorName || '').trim().slice(0, 60);
    const comment = String(req.body?.comment || '').trim().slice(0, 800);
    const rating = Math.min(5, Math.max(1, Math.round(Number(req.body?.rating || 5))));

    if (authorName.length < 2 || comment.length < 3) {
      return res.status(400).json({ error: 'Please provide your name and review comment.' });
    }

    const review: ReviewItem = {
      id: `rev-${Date.now().toString(36)}`,
      productId: product.id,
      authorName,
      rating,
      comment,
      createdAt: new Date().toISOString(),
    };
    store.reviews.unshift(review);
    persistStore();
    res.status(201).json({ review });
  });

  // Backend-authoritative cart & coupon calculation
  app.post('/api/cart/calculate', async (req, res) => {
    const items = Array.isArray(req.body?.items) ? (req.body.items as CartItemInput[]) : [];
    const couponCode = typeof req.body?.couponCode === 'string' ? req.body.couponCode : null;
    const deliveryMethod =
      req.body?.deliveryMethod === 'express' || req.body?.deliveryMethod === 'pickup'
        ? req.body.deliveryMethod
        : 'courier';
    const giftWrapSelected = Boolean(req.body?.giftWrapSelected);

    const authUser = await resolveUser(req);
    const treeProgress = getCustomerTreeProgress(authUser?.userId ?? null);
    const freeGiftWrapUnlocked = treeProgress.availableRewards.some((r) => r.code === 'FREE_WRAP' && r.unlocked);
    const freeDeliveryUnlocked = treeProgress.availableRewards.some((r) => r.code === 'FREE_DELIVERY' && r.unlocked);

    const productMap = getProductMap();
    const result = calculateCartSummary({
      cartItems: items,
      productCatalog: productMap,
      couponCode,
      coupons: store.coupons,
      deliveryMethod,
      giftWrapSelected,
      freeGiftWrapUnlocked,
      freeDeliveryUnlocked,
    });

    const couponCheck = couponCode
      ? validateCoupon(couponCode, result.calculation.subtotal, store.coupons)
      : { valid: false, reason: undefined };

    res.json({
      ...result,
      couponError: couponCode && !couponCheck.valid ? couponCheck.reason || 'INVALID' : null,
    });
  });

  // Place Order with server-side validation, stock lock & decrement, and Tree Rewards sync
  app.post('/api/orders', rateLimit(15, 60_000), async (req, res) => {
    const items = Array.isArray(req.body?.items) ? (req.body.items as CartItemInput[]) : [];
    const customer = req.body?.customer as Partial<OrderCustomerInfo> | undefined;
    const couponCode = typeof req.body?.couponCode === 'string' ? req.body.couponCode : null;
    const deliveryMethod =
      req.body?.deliveryMethod === 'express' || req.body?.deliveryMethod === 'pickup'
        ? req.body.deliveryMethod
        : 'courier';
    const giftWrapSelected = Boolean(req.body?.giftWrapSelected);
    const paymentMethod: PaymentMethod =
      req.body?.paymentMethod === 'demo_card' ||
      req.body?.paymentMethod === 'payme_adapter' ||
      req.body?.paymentMethod === 'click_adapter' ||
      req.body?.paymentMethod === 'cod'
        ? req.body.paymentMethod
        : 'cod';
    const paymentConfirmation = typeof req.body?.paymentConfirmation === 'string' ? req.body.paymentConfirmation : undefined;

    if (!items.length) {
      return res.status(400).json({ error: 'Cart is empty.' });
    }
    if (
      !customer ||
      !customer.fullName?.trim() ||
      !customer.phone?.trim() ||
      !customer.city?.trim() ||
      !customer.address?.trim()
    ) {
      return res.status(400).json({ error: 'Full name, phone, city, and address are required.' });
    }

    const authUser = await resolveUser(req);
    const treeProgressBefore = getCustomerTreeProgress(authUser?.userId ?? null);
    const freeGiftWrapUnlocked = treeProgressBefore.availableRewards.some((r) => r.code === 'FREE_WRAP' && r.unlocked);
    const freeDeliveryUnlocked = treeProgressBefore.availableRewards.some((r) => r.code === 'FREE_DELIVERY' && r.unlocked);

    const productMap = getProductMap();
    const { calculation, stockErrors } = calculateCartSummary({
      cartItems: items,
      productCatalog: productMap,
      couponCode,
      coupons: store.coupons,
      deliveryMethod,
      giftWrapSelected,
      freeGiftWrapUnlocked,
      freeDeliveryUnlocked,
    });

    if (stockErrors.length > 0) {
      return res.status(409).json({
        error: 'Some items exceed available stock.',
        stockErrors,
      });
    }
    if (calculation.items.length === 0) {
      return res.status(400).json({ error: 'No valid in-stock items in cart.' });
    }

    const paymentResult = processPaymentAdapter(paymentMethod, calculation.grandTotal, paymentConfirmation);
    if (paymentMethod !== 'cod' && paymentResult.status !== 'paid') {
      return res.status(402).json({ error: 'Payment was not confirmed by payment provider.' });
    }

    // Atomic stock decrement & sales increment
    for (const line of calculation.items) {
      const prod = productMap.get(line.productId);
      if (!prod) continue;
      const existingOverride = store.productOverrides[line.productId] || {};
      store.productOverrides[line.productId] = {
        ...existingOverride,
        stock: Math.max(0, prod.stock - line.quantity),
        salesCount: prod.salesCount + line.quantity,
      };
    }

    const orderId = `QB-${new Date().getFullYear()}-${String(store.orders.length + 1001)}`;
    const now = new Date().toISOString();
    const status: OrderStatus = paymentResult.status === 'paid' ? 'confirmed' : 'pending';
    const pointsAwarded = calculatePointsForAmount(calculation.grandTotal);

    const order: OrderRecord = {
      id: orderId,
      userId: authUser?.userId ?? null,
      customerEmail: authUser?.email ?? null,
      customer: {
        fullName: customer.fullName.trim().slice(0, 120),
        phone: customer.phone.trim().slice(0, 40),
        city: customer.city.trim().slice(0, 80),
        district: (customer.district || 'Markaz').trim().slice(0, 80),
        address: customer.address.trim().slice(0, 240),
        notes: customer.notes?.trim().slice(0, 300),
      },
      items: calculation.items,
      subtotal: calculation.subtotal,
      couponCode: calculation.couponCode,
      couponDiscount: calculation.couponDiscount,
      giftWrapSelected: calculation.giftWrapSelected,
      giftWrapFee: calculation.giftWrapFee,
      deliveryMethod: calculation.deliveryMethod,
      deliveryFee: calculation.deliveryFee,
      grandTotal: calculation.grandTotal,
      paymentMethod,
      paymentStatus: paymentResult.status,
      status,
      pointsAwarded,
      createdAt: now,
      updatedAt: now,
    };

    store.orders.unshift(order);

    if (authUser) {
      const cust = store.customers.find((c) => c.id === authUser.userId);
      if (cust) {
        cust.bonusHistory.unshift({
          id: `BON-${Date.now().toString(36)}`,
          points: pointsAwarded,
          reason: `Buyurtma ${orderId}`,
          createdAt: now,
        });
      }
    }

    persistStore();
    const updatedTree = getCustomerTreeProgress(authUser?.userId ?? null);

    res.status(201).json({
      order,
      transactionRef: paymentResult.transactionRef,
      treeProgress: updatedTree,
    });
  });

  app.get('/api/orders/lookup/:id', async (req, res) => {
    const order = store.orders.find((o) => o.id.toUpperCase() === req.params.id.toUpperCase());
    if (!order) return res.status(404).json({ error: 'Order not found.' });

    const user = await resolveUser(req);
    const phoneQuery = String(req.query.phone || '').replace(/\D/g, '');
    const orderPhone = order.customer.phone.replace(/\D/g, '');

    if ((user && (user.userId === order.userId || user.isAdmin)) || (phoneQuery && orderPhone.endsWith(phoneQuery.slice(-7)))) {
      return res.json({ order });
    }
    // Public minimal tracking summary without PII
    return res.json({
      order: {
        id: order.id,
        status: order.status,
        paymentStatus: order.paymentStatus,
        grandTotal: order.grandTotal,
        pointsAwarded: order.pointsAwarded,
        createdAt: order.createdAt,
        deliveryMethod: order.deliveryMethod,
      },
    });
  });

  // Customer Authentication (Local + Firebase Hybrid)
  app.post('/api/auth/register', rateLimit(10, 60_000), (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const name = String(req.body?.name || '').trim().slice(0, 100);
    const password = String(req.body?.password || '');

    if (!email.includes('@') || name.length < 2 || password.length < 6) {
      return res.status(400).json({ error: 'Valid name, email, and password (6+ chars) required.' });
    }
    if (store.customers.some((c) => c.email === email)) {
      return res.status(409).json({ error: 'Email is already registered.' });
    }

    const id = `cust_${crypto.randomBytes(8).toString('hex')}`;
    const customer: StoredCustomer = {
      id,
      email,
      name,
      passwordHash: hashPassword(password),
      authProvider: 'local',
      wishlist: [],
      addresses: [],
      bonusAdjustmentPoints: 0,
      bonusHistory: [],
      createdAt: new Date().toISOString(),
    };
    store.customers.push(customer);
    persistStore();

    const token = signToken({ userId: id, email, name, role: 'customer' });
    res.status(201).json({
      token,
      user: { id, email, name, isAdmin: false },
      treeProgress: getCustomerTreeProgress(id),
    });
  });

  app.post('/api/auth/login', rateLimit(15, 60_000), (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    const customer = store.customers.find((c) => c.email === email && c.authProvider === 'local');
    if (!customer || !customer.passwordHash || !verifyPassword(password, customer.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken({ userId: customer.id, email: customer.email, name: customer.name, role: 'customer' });
    res.json({
      token,
      user: { id: customer.id, email: customer.email, name: customer.name, isAdmin: false },
      treeProgress: getCustomerTreeProgress(customer.id),
    });
  });

  app.get('/api/auth/me', async (req, res) => {
    const user = await resolveUser(req);
    if (!user) return res.status(401).json({ error: 'Authentication required' });

    const customer = store.customers.find((c) => c.id === user.userId);
    const orders = store.orders.filter((o) => o.userId === user.userId);
    const treeProgress = getCustomerTreeProgress(user.userId);

    res.json({
      user,
      profile: customer
        ? {
            phone: customer.phone || '',
            city: customer.city || 'Toshkent',
            district: customer.district || '',
            address: customer.address || '',
            wishlist: customer.wishlist,
            addresses: customer.addresses,
            bonusHistory: customer.bonusHistory,
          }
        : null,
      orders,
      treeProgress,
    });
  });

  app.patch('/api/auth/profile', async (req, res) => {
    const user = await resolveUser(req);
    if (!user) return res.status(401).json({ error: 'Authentication required' });

    const customer = store.customers.find((c) => c.id === user.userId);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });

    if (typeof req.body?.name === 'string' && req.body.name.trim().length >= 2) {
      customer.name = req.body.name.trim().slice(0, 100);
    }
    if (typeof req.body?.phone === 'string') customer.phone = req.body.phone.trim().slice(0, 40);
    if (typeof req.body?.city === 'string') customer.city = req.body.city.trim().slice(0, 80);
    if (typeof req.body?.district === 'string') customer.district = req.body.district.trim().slice(0, 80);
    if (typeof req.body?.address === 'string') customer.address = req.body.address.trim().slice(0, 240);
    persistStore();
    res.json({ ok: true, name: customer.name });
  });

  app.post('/api/auth/wishlist', async (req, res) => {
    const user = await resolveUser(req);
    if (!user) return res.status(401).json({ error: 'Authentication required' });
    const customer = store.customers.find((c) => c.id === user.userId);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });
    const productId = String(req.body?.productId || '');
    if (!productId) return res.status(400).json({ error: 'Missing productId' });

    if (customer.wishlist.includes(productId)) {
      customer.wishlist = customer.wishlist.filter((id) => id !== productId);
    } else {
      customer.wishlist.push(productId);
    }
    persistStore();
    res.json({ wishlist: customer.wishlist });
  });

  app.post('/api/auth/addresses', async (req, res) => {
    const user = await resolveUser(req);
    if (!user) return res.status(401).json({ error: 'Authentication required' });
    const customer = store.customers.find((c) => c.id === user.userId);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });

    const addr = {
      id: `ADDR-${Date.now().toString(36)}`,
      label: String(req.body?.label || 'Uy').slice(0, 40),
      fullName: String(req.body?.fullName || customer.name).slice(0, 120),
      phone: String(req.body?.phone || '').slice(0, 40),
      city: String(req.body?.city || 'Toshkent').slice(0, 80),
      district: String(req.body?.district || '').slice(0, 80),
      address: String(req.body?.address || '').slice(0, 240),
    };
    if (!addr.address) return res.status(400).json({ error: 'Address is required' });
    customer.addresses.push(addr);
    persistStore();
    res.status(201).json({ addresses: customer.addresses });
  });

  // Christmas Tree Rewards Game endpoint
  app.get('/api/game/state', async (req, res) => {
    const user = await resolveUser(req);
    const treeProgress = getCustomerTreeProgress(user?.userId ?? null);
    res.json({
      treeProgress,
      ornaments: store.ornaments,
      authenticated: Boolean(user),
    });
  });

  // Newsletter Subscription
  app.post('/api/newsletter', rateLimit(10, 60_000), (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const lang = String(req.body?.lang || 'uz').slice(0, 4);
    if (!email.includes('@') || email.length > 160) {
      return res.status(400).json({ error: 'Valid email address is required.' });
    }
    if (!store.newsletter.some((n) => n.email === email)) {
      store.newsletter.push({ email, lang, createdAt: new Date().toISOString() });
      persistStore();
    }
    res.status(201).json({ subscribed: true });
  });

  // Admin Authentication (supports env ADMIN_PASSCODE, first-run claim, and Google Admin email)
  app.get('/api/admin/bootstrap-status', (_req, res) => {
    const envPasscodeSet = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    const claimed = envPasscodeSet || Boolean(store.adminPasscodeHash);
    res.json({ claimed, envManaged: envPasscodeSet });
  });

  app.post('/api/admin/claim', rateLimit(5, 60_000), (req, res) => {
    const envPasscodeSet = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    if (envPasscodeSet || store.adminPasscodeHash) {
      return res.status(409).json({ error: 'Admin passcode is already configured.' });
    }
    const passcode = String(req.body?.passcode || '');
    if (passcode.length < 6) {
      return res.status(400).json({ error: 'Passcode must be at least 6 characters.' });
    }
    store.adminPasscodeHash = hashPassword(passcode);
    logAudit('bootstrap', 'ADMIN_CLAIMED', 'admin_passcode');
    persistStore();
    const token = signToken({ role: 'admin', actor: 'store-admin' }, 12 * 60 * 60 * 1000);
    res.json({ token });
  });

  app.post('/api/admin/login', rateLimit(10, 60_000), (req, res) => {
    const passcode = String(req.body?.passcode || '');
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();

    let ok = false;
    if (envPasscode) {
      const a = Buffer.from(passcode);
      const b = Buffer.from(envPasscode);
      ok = a.length === b.length && crypto.timingSafeEqual(a, b);
    } else if (store.adminPasscodeHash) {
      ok = verifyPassword(passcode, store.adminPasscodeHash);
    }

    if (!ok) {
      return res.status(401).json({ error: 'Invalid administrator passcode.' });
    }
    logAudit('store-admin', 'ADMIN_LOGIN', 'console');
    persistStore();
    const token = signToken({ role: 'admin', actor: 'store-admin' }, 12 * 60 * 60 * 1000);
    res.json({ token });
  });

  // Protected Admin Endpoints
  app.get('/api/admin/dashboard', async (req, res) => {
    const admin = await resolveAdmin(req);
    if (!admin) return res.status(403).json({ error: 'Administrator permission required.' });

    const allProducts = getAllProducts();
    const validOrders = store.orders.filter(isOrderEligibleForRewards);
    const totalSales = validOrders.reduce((sum, o) => sum + o.grandTotal, 0);
    const lowStockProducts = allProducts.filter((p) => p.stock > 0 && p.stock <= 5).slice(0, 20);
    const outOfStockCount = allProducts.filter((p) => p.stock === 0).length;
    const bestSelling = [...allProducts].sort((a, b) => b.salesCount - a.salesCount).slice(0, 8);

    res.json({
      stats: {
        totalSales,
        totalOrders: store.orders.length,
        pendingOrders: store.orders.filter((o) => o.status === 'pending').length,
        completedOrders: store.orders.filter((o) => o.status === 'delivered' || o.status === 'confirmed').length,
        totalCustomers: store.customers.length,
        totalProducts: allProducts.length,
        lowStockCount: allProducts.filter((p) => p.stock <= 5).length,
        outOfStockCount,
        newsletterCount: store.newsletter.length,
      },
      lowStockProducts,
      bestSelling,
      orders: store.orders,
      customers: store.customers.map((c) => ({
        id: c.id,
        name: c.name,
        email: c.email,
        phone: c.phone || '',
        createdAt: c.createdAt,
        ordersCount: store.orders.filter((o) => o.userId === c.id).length,
        treeProgress: getCustomerTreeProgress(c.id),
      })),
      coupons: store.coupons,
      ornaments: store.ornaments,
      banners: store.banners,
      auditLogs: store.auditLogs,
    });
  });

  app.post('/api/admin/products', async (req, res) => {
    const admin = await resolveAdmin(req);
    if (!admin) return res.status(403).json({ error: 'Administrator permission required.' });

    const nameUz = String(req.body?.nameUz || '').trim();
    const nameRu = String(req.body?.nameRu || nameUz).trim();
    const nameEn = String(req.body?.nameEn || nameUz).trim();
    const categoryId = String(req.body?.categoryId || 'new-year-gifts');
    const price = Math.max(1000, Math.round(Number(req.body?.price || 100000)));
    const discountPrice = req.body?.discountPrice ? Math.max(1000, Math.round(Number(req.body.discountPrice))) : null;
    const stock = Math.max(0, Math.round(Number(req.body?.stock || 10)));

    if (!nameUz) return res.status(400).json({ error: 'Product name is required.' });
    const cat = catalogBase.categories.find((c) => c.id === categoryId) || catalogBase.categories[0];

    const id = `NY-CUSTOM-${Date.now().toString(36).toUpperCase()}`;
    const newProduct: Product = {
      id,
      sku: `QB-C-${store.customProducts.length + 1}`,
      categoryId: cat.id,
      categoryName: { uz: cat.uz, ru: cat.ru, en: cat.en },
      name: { uz: nameUz, ru: nameRu, en: nameEn },
      description: {
        uz: String(req.body?.descriptionUz || `${nameUz} — Yangi Yil kolleksiyasi.`),
        ru: String(req.body?.descriptionRu || `${nameRu} — Новогодняя коллекция.`),
        en: String(req.body?.descriptionEn || `${nameEn} — New Year seasonal edition.`),
      },
      price,
      discountPrice: discountPrice && discountPrice < price ? discountPrice : null,
      discountPercent: discountPrice && discountPrice < price ? Math.round(((price - discountPrice) / price) * 100) : 0,
      stock,
      rating: 5.0,
      reviewCount: 0,
      salesCount: 0,
      images: ['/src/assets/images/product_luxury_gift_box_1797005075088.jpg'],
      specs: { Origin: 'QorBobo Atelier' },
      featured: Boolean(req.body?.featured),
      bestseller: false,
      newArrival: true,
      giftWrapEligible: true,
      active: true,
    };

    store.customProducts.unshift(newProduct);
    logAudit(admin.actor, 'CREATE_PRODUCT', id);
    persistStore();
    res.status(201).json({ product: newProduct });
  });

  app.patch('/api/admin/products/:id', async (req, res) => {
    const admin = await resolveAdmin(req);
    if (!admin) return res.status(403).json({ error: 'Administrator permission required.' });

    const productMap = getProductMap();
    const existing = productMap.get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Product not found.' });

    const patch: Partial<Product> = { ...(store.productOverrides[existing.id] || {}) };
    if (req.body?.price !== undefined) patch.price = Math.max(1000, Math.round(Number(req.body.price)));
    if (req.body?.discountPrice !== undefined) {
      patch.discountPrice = req.body.discountPrice ? Math.max(1000, Math.round(Number(req.body.discountPrice))) : null;
    }
    if (req.body?.stock !== undefined) patch.stock = Math.max(0, Math.round(Number(req.body.stock)));
    if (req.body?.active !== undefined) patch.active = Boolean(req.body.active);
    if (req.body?.featured !== undefined) patch.featured = Boolean(req.body.featured);

    store.productOverrides[existing.id] = patch;
    logAudit(admin.actor, 'UPDATE_PRODUCT', existing.id);
    persistStore();
    res.json({ product: { ...existing, ...patch } });
  });

  app.delete('/api/admin/products/:id', async (req, res) => {
    const admin = await resolveAdmin(req);
    if (!admin) return res.status(403).json({ error: 'Administrator permission required.' });
    if (!store.deletedProductIds.includes(req.params.id)) {
      store.deletedProductIds.push(req.params.id);
    }
    logAudit(admin.actor, 'DELETE_PRODUCT', req.params.id);
    persistStore();
    res.json({ deleted: true });
  });

  app.patch('/api/admin/orders/:id', async (req, res) => {
    const admin = await resolveAdmin(req);
    if (!admin) return res.status(403).json({ error: 'Administrator permission required.' });

    const order = store.orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found.' });

    const allowedStatuses: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled', 'refunded'];
    if (req.body?.status && allowedStatuses.includes(req.body.status)) {
      order.status = req.body.status;
    }
    const allowedPayments: PaymentStatus[] = ['pending', 'paid', 'cod_pending', 'refunded'];
    if (req.body?.paymentStatus && allowedPayments.includes(req.body.paymentStatus)) {
      order.paymentStatus = req.body.paymentStatus;
    }
    order.updatedAt = new Date().toISOString();
    logAudit(admin.actor, `ORDER_STATUS_${order.status.toUpperCase()}`, order.id);
    persistStore();

    res.json({
      order,
      treeProgress: order.userId ? getCustomerTreeProgress(order.userId) : null,
    });
  });

  app.post('/api/admin/coupons', async (req, res) => {
    const admin = await resolveAdmin(req);
    if (!admin) return res.status(403).json({ error: 'Administrator permission required.' });

    const code = String(req.body?.code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    const type = req.body?.type === 'fixed' ? 'fixed' : 'percent';
    const value = Math.max(1, Math.round(Number(req.body?.value || 10)));
    const minOrder = Math.max(0, Math.round(Number(req.body?.minOrder || 0)));
    if (!code) return res.status(400).json({ error: 'Coupon code is required.' });

    const coupon: Coupon = {
      code,
      type,
      value,
      minOrder,
      active: true,
      label: {
        uz: `${value}${type === 'percent' ? '%' : " so'm"} chegirma`,
        ru: `Скидка ${value}${type === 'percent' ? '%' : ' сум'}`,
        en: `${value}${type === 'percent' ? '%' : ' UZS'} off`,
      },
    };
    store.coupons = [coupon, ...store.coupons.filter((c) => c.code !== code)];
    logAudit(admin.actor, 'UPSERT_COUPON', code);
    persistStore();
    res.status(201).json({ coupons: store.coupons });
  });

  app.patch('/api/admin/ornaments/:id', async (req, res) => {
    const admin = await resolveAdmin(req);
    if (!admin) return res.status(403).json({ error: 'Administrator permission required.' });

    const orn = store.ornaments.find((o) => o.id === req.params.id);
    if (!orn) return res.status(404).json({ error: 'Ornament not found.' });
    if (req.body?.requiredPoints !== undefined) {
      orn.requiredPoints = Math.max(0, Math.round(Number(req.body.requiredPoints)));
    }
    logAudit(admin.actor, 'UPDATE_MILESTONE', orn.id);
    persistStore();
    res.json({ ornaments: store.ornaments });
  });

  app.patch('/api/admin/banners/:id', async (req, res) => {
    const admin = await resolveAdmin(req);
    if (!admin) return res.status(403).json({ error: 'Administrator permission required.' });
    const banner = store.banners.find((b) => b.id === req.params.id);
    if (!banner) return res.status(404).json({ error: 'Banner not found.' });

    if (typeof req.body?.titleUz === 'string') banner.title.uz = req.body.titleUz;
    if (typeof req.body?.subtitleUz === 'string') banner.subtitle.uz = req.body.subtitleUz;
    if (typeof req.body?.active === 'boolean') banner.active = req.body.active;
    logAudit(admin.actor, 'UPDATE_BANNER', banner.id);
    persistStore();
    res.json({ banners: store.banners });
  });

  // Vite dev middleware or static dist serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`QorBobo server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
