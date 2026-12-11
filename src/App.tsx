import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { Gift, ShoppingBag, Snowflake, Sparkles, Star, TreePine } from 'lucide-react';
import { motion } from 'motion/react';
import { Component, type ErrorInfo, type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { AccountView, type AccountUser } from './components/AccountView';
import { AdminDashboard } from './components/AdminDashboard';
import { CartDrawer } from './components/CartDrawer';
import { CatalogView } from './components/CatalogView';
import { CheckoutView } from './components/CheckoutView';
import { ChristmasTreeGame } from './components/ChristmasTreeGame';
import { CountdownTimer } from './components/CountdownTimer';
import { GiftFinderView } from './components/GiftFinderView';
import { type InfoPageKey, InfoPages } from './components/InfoPages';
import { ProductCard } from './components/ProductCard';
import { ProductDetailView } from './components/ProductDetailView';
import { SnowfallCanvas } from './components/SnowfallCanvas';
import { UI_COPY } from './i18n/translations';
import { auth, googleProvider, testConnection } from './lib/firebase';
import type {
  BannerConfig,
  CartCalculation,
  CartItemInput,
  Category,
  Language,
  OrderRecord,
  Product,
  ReviewItem,
  TreeProgress,
} from './types/ecommerce';
import { computeTreeProgressFromPoints } from './utils/treeGame';

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App ErrorBoundary:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-xl px-6 py-20 text-center">
          <h1 className="font-display text-3xl font-bold text-[#101B19]">QorBobo</h1>
          <p className="mt-3 text-sm text-[#101B19]/75">Something went wrong. Please refresh the page.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 bg-[#123C2D] px-5 py-2.5 text-xs font-semibold text-[#FFF8EC]"
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

type RouteState =
  | { view: 'home' }
  | { view: 'catalog'; category?: string; search?: string }
  | { view: 'product'; productId: string }
  | { view: 'gift-finder' }
  | { view: 'game' }
  | { view: 'checkout' }
  | { view: 'account' }
  | { view: 'admin' }
  | { view: 'info'; page: InfoPageKey };

function parseRouteFromPath(pathname: string): RouteState {
  if (pathname === '/' || pathname === '') return { view: 'home' };
  if (pathname === '/catalog') return { view: 'catalog' };
  if (pathname.startsWith('/product/')) {
    return { view: 'product', productId: decodeURIComponent(pathname.slice('/product/'.length)) };
  }
  if (pathname === '/gift-finder') return { view: 'gift-finder' };
  if (pathname === '/game') return { view: 'game' };
  if (pathname === '/checkout') return { view: 'checkout' };
  if (pathname === '/account') return { view: 'account' };
  if (pathname === '/admin') return { view: 'admin' };
  const infoPages: InfoPageKey[] = ['about', 'delivery', 'returns', 'faq', 'contact', 'privacy', 'terms'];
  const slug = pathname.slice(1) as InfoPageKey;
  if (infoPages.includes(slug)) return { view: 'info', page: slug };
  return { view: 'info', page: 'not-found' };
}

const EMPTY_CART: CartCalculation = {
  items: [],
  itemCount: 0,
  subtotal: 0,
  productDiscountTotal: 0,
  couponCode: null,
  couponDiscount: 0,
  couponLabel: null,
  giftWrapSelected: false,
  giftWrapFee: 0,
  deliveryMethod: 'courier',
  deliveryFee: 0,
  freeDeliveryThreshold: 1_000_000,
  grandTotal: 0,
  estimatedPoints: 0,
};

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => parseRouteFromPath(window.location.pathname));
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('qb_lang');
    return saved === 'ru' || saved === 'en' ? saved : 'uz';
  });
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    const saved = localStorage.getItem('qb_reduced_motion');
    if (saved !== null) return saved === 'true';
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });

  // Storefront data
  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [banners, setBanners] = useState<BannerConfig[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [totalProducts, setTotalProducts] = useState(1024);

  // Cart state (items persisted safely in localStorage; prices always verified by backend)
  const [cartItems, setCartItems] = useState<CartItemInput[]>(() => {
    try {
      const raw = localStorage.getItem('qb_cart');
      return raw ? (JSON.parse(raw) as CartItemInput[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [couponCode, setCouponCode] = useState<string>('');
  const [couponError, setCouponError] = useState<string | null>(null);
  const [deliveryMethod, setDeliveryMethod] = useState<'courier' | 'express' | 'pickup'>('courier');
  const [giftWrapSelected, setGiftWrapSelected] = useState(false);
  const [calculation, setCalculation] = useState<CartCalculation>(EMPTY_CART);

  // Recently viewed & Wishlist
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>(() => {
    try {
      const raw = localStorage.getItem('qb_recent');
      return raw ? (JSON.parse(raw) as Product[]) : [];
    } catch {
      return [];
    }
  });
  const [guestWishlist, setGuestWishlist] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('qb_wishlist');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  // Auth & Customer Dashboard state (tokens kept in React memory only)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<AccountUser | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [accountWishlist, setAccountWishlist] = useState<string[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [addresses, setAddresses] = useState<
    { id: string; label: string; fullName: string; phone: string; city: string; district: string; address: string }[]
  >([]);
  const [bonusHistory, setBonusHistory] = useState<{ id: string; points: number; reason: string; createdAt: string }[]>([]);
  const [guestTreePoints, setGuestTreePoints] = useState<number>(() => {
    return Number(localStorage.getItem('qb_guest_points') || 0);
  });
  const [treeProgress, setTreeProgress] = useState<TreeProgress>(() => computeTreeProgressFromPoints(0, 0, 0));

  // Newsletter
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Toast feedback
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const copy = UI_COPY[lang];

  const navigate = useCallback((next: RouteState, path: string) => {
    setRoute(next);
    setMobileMenuOpen(false);
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPop = () => setRoute(parseRouteFromPath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    localStorage.setItem('qb_lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('qb_reduced_motion', String(reducedMotion));
    document.documentElement.classList.toggle('reduced-motion', reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    localStorage.setItem('qb_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem('qb_wishlist', JSON.stringify(guestWishlist));
  }, [guestWishlist]);

  useEffect(() => {
    localStorage.setItem('qb_recent', JSON.stringify(recentlyViewed.slice(0, 6)));
  }, [recentlyViewed]);

  // Initial Storefront Load & Firestore Connection Check
  useEffect(() => {
    testConnection();
    fetch('/api/storefront')
      .then((res) => res.json())
      .then((data) => {
        setCategories(data.categories || []);
        setFeatured(data.featured || []);
        setBanners(data.banners || []);
        setReviews(data.reviews || []);
        setTotalProducts(data.totalProducts || 1024);
      })
      .catch(() => {});
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const idToken = await fbUser.getIdToken();
        setAuthToken(idToken);
      }
    });
    return unsub;
  }, []);

  const refreshAccount = useCallback(async () => {
    if (!authToken) {
      setTreeProgress(computeTreeProgressFromPoints(guestTreePoints, guestTreePoints * 10_000, guestTreePoints > 0 ? 1 : 0));
      return;
    }
    const res = await fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (!res.ok) return;
    const data = await res.json();
    setUser(data.user);
    setOrders(data.orders || []);
    setTreeProgress(data.treeProgress);
    if (data.profile) {
      setAccountWishlist(data.profile.wishlist || []);
      setAddresses(data.profile.addresses || []);
      setBonusHistory(data.profile.bonusHistory || []);
    }
  }, [authToken, guestTreePoints]);

  useEffect(() => {
    refreshAccount();
  }, [refreshAccount]);

  // Fetch wishlist product details when needed
  const activeWishlistIds = user ? accountWishlist : guestWishlist;
  useEffect(() => {
    if (route.view !== 'account' || activeWishlistIds.length === 0) {
      setWishlistProducts([]);
      return;
    }
    Promise.all(
      activeWishlistIds.slice(0, 12).map((id) =>
        fetch(`/api/products/${encodeURIComponent(id)}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => d?.product || null),
      ),
    ).then((prods) => setWishlistProducts(prods.filter(Boolean)));
  }, [route.view, activeWishlistIds]);

  // Backend-authoritative Cart Calculation
  useEffect(() => {
    if (cartItems.length === 0) {
      setCalculation(EMPTY_CART);
      setCouponError(null);
      return;
    }
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authToken) headers.Authorization = `Bearer ${authToken}`;

    fetch('/api/cart/calculate', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        items: cartItems,
        couponCode: couponCode || null,
        deliveryMethod,
        giftWrapSelected,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.calculation) setCalculation(data.calculation);
        setCouponError(data.couponError || null);
      })
      .catch(() => {});
  }, [cartItems, couponCode, deliveryMethod, giftWrapSelected, authToken]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((prev) => (prev === msg ? null : prev)), 1800);
  };

  const handleOpenProduct = (product: Product) => {
    setRecentlyViewed((prev) => [product, ...prev.filter((p) => p.id !== product.id)].slice(0, 6));
    navigate({ view: 'product', productId: product.id }, `/product/${encodeURIComponent(product.id)}`);
  };

  const handleAddToCart = (product: Product, qty = 1) => {
    if (product.stock <= 0) return;
    setCartItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: Math.min(product.stock, i.quantity + qty) } : i,
        );
      }
      return [...prev, { productId: product.id, quantity: Math.min(product.stock, qty) }];
    });
    showToast(`${product.name[lang]} — ${copy.catalog.added}`);
  };

  const handleBuyNow = (product: Product, qty = 1) => {
    handleAddToCart(product, qty);
    navigate({ view: 'checkout' }, '/checkout');
  };

  const handleUpdateQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      setCartItems((prev) => prev.filter((i) => i.productId !== productId));
    } else {
      setCartItems((prev) => prev.map((i) => (i.productId === productId ? { ...i, quantity: qty } : i)));
    }
  };

  const handleToggleWishlist = async (productId: string) => {
    if (user && authToken) {
      const res = await fetch('/api/auth/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ productId }),
      });
      if (res.ok) {
        const d = await res.json();
        setAccountWishlist(d.wishlist || []);
      }
    } else {
      setGuestWishlist((prev) =>
        prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
      );
    }
  };

  const handleOrderSuccess = (order: OrderRecord) => {
    setCartItems([]);
    setCouponCode('');
    setGiftWrapSelected(false);
    if (!authToken) {
      const nextPts = guestTreePoints + order.pointsAwarded;
      setGuestTreePoints(nextPts);
      localStorage.setItem('qb_guest_points', String(nextPts));
      setTreeProgress(computeTreeProgressFromPoints(nextPts, nextPts * 10_000, 1));
    } else {
      refreshAccount();
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const token = await cred.user.getIdToken();
      setAuthToken(token);
    } catch (err) {
      console.error('Google Sign-In error:', err);
    }
  };

  const handleLogout = async () => {
    await signOut(auth).catch(() => {});
    setAuthToken(null);
    setUser(null);
    setOrders([]);
    setAccountWishlist([]);
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: newsletterEmail, lang }),
    });
    if (res.ok) {
      setNewsletterEmail('');
      setNewsletterSubscribed(true);
    }
  };

  const activeBanner = banners[0];

  const cardLabels = useMemo(
    () => ({
      addToCart: copy.catalog.addToCart,
      outOfStock: copy.catalog.outOfStock,
      wishlist: copy.catalog.wishlist,
      wishlisted: copy.catalog.wishlisted,
    }),
    [copy],
  );

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col overflow-x-hidden bg-[#FFF8EC] text-[#101B19]">
        {/* Slim Promo & Locale Utility Bar (<= 32px) */}
        <div className="border-b border-[#D4AF37]/20 bg-[#101B19] text-[#FFF8EC]">
          <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-4 text-[11px] sm:px-6">
            <span className="truncate pr-3 text-[#FFF8EC]/85">
              {activeBanner ? activeBanner.subtitle[lang] : copy.promoStrip}
            </span>

            <div className="flex shrink-0 items-center gap-4">
              <div className="flex items-center gap-1.5" role="group" aria-label="Language">
                {(['uz', 'ru', 'en'] as Language[]).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setLang(l)}
                    className={`px-1.5 py-0.5 font-mono uppercase transition-colors ${
                      lang === l ? 'text-[#D4AF37] font-bold underline underline-offset-4' : 'text-[#FFF8EC]/70 hover:text-[#FFF8EC]'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setReducedMotion((m) => !m)}
                className="hidden items-center gap-1 text-[#FFF8EC]/75 hover:text-[#FFF8EC] sm:inline-flex whitespace-nowrap"
              >
                <Snowflake className="h-3 w-3 text-[#D4AF37]" aria-hidden="true" />
                <span>{reducedMotion ? copy.reducedMotionOn : copy.reducedMotionOff}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Strict 3-Zone Top Navigation Bar */}
        <header className="sticky top-0 z-40 border-b border-[#123C2D]/12 bg-[#FFF8EC]/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 md:gap-8">
            {/* Zone 1: Wordmark */}
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate({ view: 'home' }, '/');
              }}
              className="font-display text-2xl font-bold tracking-tight text-[#123C2D] whitespace-nowrap shrink-0"
            >
              {copy.brand}
            </a>

            {/* Zone 2: 5 Concise Single-Line Nav Links */}
            <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#101B19]/80" aria-label="Main">
              <button
                type="button"
                onClick={() => navigate({ view: 'home' }, '/')}
                className={`whitespace-nowrap shrink-0 hover:text-[#123C2D] hover:underline underline-offset-4 ${
                  route.view === 'home' ? 'font-semibold text-[#123C2D] underline' : ''
                }`}
              >
                {copy.nav.home}
              </button>
              <button
                type="button"
                onClick={() => navigate({ view: 'catalog' }, '/catalog')}
                className={`whitespace-nowrap shrink-0 hover:text-[#123C2D] hover:underline underline-offset-4 ${
                  route.view === 'catalog' ? 'font-semibold text-[#123C2D] underline' : ''
                }`}
              >
                {copy.nav.catalog}
              </button>
              <button
                type="button"
                onClick={() => navigate({ view: 'gift-finder' }, '/gift-finder')}
                className={`whitespace-nowrap shrink-0 hover:text-[#123C2D] hover:underline underline-offset-4 ${
                  route.view === 'gift-finder' ? 'font-semibold text-[#123C2D] underline' : ''
                }`}
              >
                {copy.nav.giftFinder}
              </button>
              <button
                type="button"
                onClick={() => navigate({ view: 'game' }, '/game')}
                className={`whitespace-nowrap shrink-0 hover:text-[#123C2D] hover:underline underline-offset-4 ${
                  route.view === 'game' ? 'font-semibold text-[#123C2D] underline' : ''
                }`}
              >
                {copy.nav.treeGame}
              </button>
              <button
                type="button"
                onClick={() => navigate({ view: 'account' }, '/account')}
                className={`whitespace-nowrap shrink-0 hover:text-[#123C2D] hover:underline underline-offset-4 ${
                  route.view === 'account' ? 'font-semibold text-[#123C2D] underline' : ''
                }`}
              >
                {copy.nav.account}
              </button>
            </nav>

            {/* Zone 3: 1 Primary Action CTA */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((o) => !o)}
                aria-expanded={mobileMenuOpen}
                aria-label="Menu"
                className="border border-[#123C2D]/20 px-3 py-2 text-xs font-semibold text-[#123C2D] md:hidden whitespace-nowrap"
              >
                Menu
              </button>
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                data-testid="open-cart-button"
                className="inline-flex items-center gap-2 bg-[#123C2D] px-4 py-2 text-xs font-semibold text-[#FFF8EC] transition-colors hover:bg-[#0D2C21] whitespace-nowrap shrink-0"
              >
                <ShoppingBag className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
                <span>{copy.nav.cart}</span>
                <span className="font-mono tabular-nums" data-testid="cart-badge-count">
                  · {calculation.itemCount}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Drawer Nav */}
          {mobileMenuOpen && (
            <nav className="flex flex-wrap gap-3 border-t border-[#123C2D]/12 bg-white px-4 py-3 text-xs font-semibold md:hidden">
              <button type="button" onClick={() => navigate({ view: 'home' }, '/')} className="px-2 py-1">
                {copy.nav.home}
              </button>
              <button type="button" onClick={() => navigate({ view: 'catalog' }, '/catalog')} className="px-2 py-1">
                {copy.nav.catalog}
              </button>
              <button type="button" onClick={() => navigate({ view: 'gift-finder' }, '/gift-finder')} className="px-2 py-1">
                {copy.nav.giftFinder}
              </button>
              <button type="button" onClick={() => navigate({ view: 'game' }, '/game')} className="px-2 py-1">
                {copy.nav.treeGame}
              </button>
              <button type="button" onClick={() => navigate({ view: 'account' }, '/account')} className="px-2 py-1">
                {copy.nav.account}
              </button>
              <button type="button" onClick={() => navigate({ view: 'admin' }, '/admin')} className="px-2 py-1 text-[#B32632]">
                {copy.nav.admin}
              </button>
            </nav>
          )}
        </header>

        {/* Subtle Add-to-Cart Feedback Banner */}
        {toastMsg && (
          <div className="fixed bottom-5 right-5 z-50 border border-[#D4AF37] bg-[#123C2D] px-5 py-3 text-xs font-semibold text-[#FFF8EC] shadow-lg">
            {toastMsg}
          </div>
        )}

        <main className="flex-1">
          {route.view === 'home' && (
            <>
              {/* 1. Full-Bleed Festive Hero */}
              <section className="relative overflow-hidden bg-[#101B19] text-[#FFF8EC]">
                <img
                  src="/src/assets/images/hero_new_year_showcase_1797005074493.jpg"
                  alt="QorBobo New Year Showroom"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover opacity-55"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#101B19]/92 via-[#101B19]/70 to-[#101B19]/35" />
                <SnowfallCanvas reducedMotion={reducedMotion} density={56} />

                <div className="relative mx-auto max-w-7xl px-6 py-20 md:py-28">
                  <div className="max-w-2xl">
                    <p className="text-xs font-semibold tracking-widest uppercase text-[#D4AF37]">{copy.hero.kicker}</p>
                    <motion.h1
                      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45 }}
                      className="mt-3 font-display text-4xl font-bold leading-[1.08] text-balance sm:text-6xl"
                    >
                      {copy.hero.headline}
                    </motion.h1>
                    <p className="mt-5 max-w-xl text-base leading-relaxed text-[#FFF8EC]/85">
                      {copy.hero.subheadline}
                    </p>

                    <div className="mt-7">
                      <CountdownTimer labels={copy.hero} />
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-3.5">
                      <button
                        type="button"
                        onClick={() => navigate({ view: 'catalog' }, '/catalog')}
                        className="bg-[#B32632] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#941D28]"
                      >
                        {copy.hero.shopNow}
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate({ view: 'gift-finder' }, '/gift-finder')}
                        className="border border-[#FFF8EC]/35 bg-[#101B19]/60 px-6 py-3.5 text-sm font-semibold text-[#FFF8EC] hover:bg-[#FFF8EC]/10"
                      >
                        {copy.hero.exploreGifts}
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate({ view: 'game' }, '/game')}
                        className="inline-flex items-center gap-2 border border-[#D4AF37]/60 bg-[#123C2D]/85 px-5 py-3.5 text-sm font-semibold text-[#D4AF37] hover:bg-[#123C2D]"
                      >
                        <TreePine className="h-4 w-4" aria-hidden="true" />
                        <span>{copy.hero.playGame}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              {/* 2. Featured Collection & 16 Categories Gateway */}
              <section className="mx-auto max-w-7xl px-6 py-16">
                <div className="flex flex-col justify-between gap-4 border-b border-[#123C2D]/15 pb-6 md:flex-row md:items-end">
                  <div>
                    <h2 className="font-display text-3xl font-bold text-[#101B19] sm:text-4xl">
                      {copy.sections.featuredTitle}
                    </h2>
                    <p className="mt-1.5 text-sm text-[#101B19]/70">{copy.sections.featuredSubtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate({ view: 'catalog' }, '/catalog')}
                    className="shrink-0 bg-[#123C2D] px-5 py-2.5 text-xs font-semibold text-[#FFF8EC] hover:bg-[#0D2C21]"
                  >
                    {copy.sections.viewAllCatalog} ({totalProducts.toLocaleString()})
                  </button>
                </div>

                {/* 16 Categories Quick Links */}
                <div className="mt-6 flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => navigate({ view: 'catalog', category: cat.id }, '/catalog')}
                      className="border border-[#123C2D]/15 bg-white px-3.5 py-2 text-xs font-medium text-[#101B19] transition-colors hover:border-[#123C2D] hover:bg-[#123C2D] hover:text-[#FFF8EC]"
                    >
                      {cat[lang]}
                    </button>
                  ))}
                </div>

                <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {featured.slice(0, 6).map((prod) => (
                    <ProductCard
                      key={prod.id}
                      product={prod}
                      lang={lang}
                      isWishlisted={activeWishlistIds.includes(prod.id)}
                      onOpenProduct={handleOpenProduct}
                      onAddToCart={(p) => handleAddToCart(p, 1)}
                      onToggleWishlist={handleToggleWishlist}
                      labels={cardLabels}
                    />
                  ))}
                </div>
              </section>

              {/* 3. Christmas Tree Rewards Game Spotlight + Brand Benefits & Reviews */}
              <section className="border-y border-[#123C2D]/12 bg-[#123C2D] text-[#FFF8EC]">
                <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-6 py-16 lg:grid-cols-12">
                  <div className="lg:col-span-6">
                    <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {lang === 'uz'
                          ? '5 daraja · 10 bezak'
                          : lang === 'ru'
                            ? '5 уровней · 10 украшений'
                            : '5 Levels · 10 Ornaments'}
                      </span>
                    </div>
                    <h2 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-4xl">
                      {copy.sections.gameTitle}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[#FFF8EC]/80">{copy.sections.gameSubtitle}</p>

                    <div className="mt-6 flex flex-wrap items-center gap-6 border-y border-[#FFF8EC]/15 py-4 font-mono text-sm tabular-nums">
                      <div>
                        <span className="block text-[11px] text-[#D4AF37]">{copy.game.earnedPoints}</span>
                        <span className="text-xl font-bold">{treeProgress.points} pts</span>
                      </div>
                      <div>
                        <span className="block text-[11px] text-[#D4AF37]">{copy.game.currentLevel}</span>
                        <span className="text-xl font-bold">{treeProgress.level.level} / 5</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate({ view: 'game' }, '/game')}
                      className="mt-7 inline-flex items-center gap-2 bg-[#D4AF37] px-6 py-3.5 text-sm font-semibold text-[#101B19] hover:bg-[#C39E2B]"
                    >
                      <Gift className="h-4 w-4" aria-hidden="true" />
                      <span>{copy.sections.gameCta}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-6">
                    {copy.sections.benefits.map((b) => (
                      <div key={b.title} className="border border-[#FFF8EC]/15 bg-[#101B19]/45 p-5">
                        <h3 className="font-display text-xl font-semibold text-[#D4AF37]">{b.title}</h3>
                        <p className="mt-2 text-xs leading-relaxed text-[#FFF8EC]/80">{b.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Verified Customer Reviews & Newsletter */}
              <section className="mx-auto max-w-7xl px-6 py-16">
                <h2 className="font-display text-3xl font-bold text-[#101B19]">{copy.sections.reviewsTitle}</h2>
                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
                  {reviews.slice(0, 3).map((r) => (
                    <blockquote key={r.id} className="border border-[#123C2D]/12 bg-white p-6">
                      <div className="flex items-center gap-1 text-[#D4AF37]">
                        {Array.from({ length: r.rating }).map((_, idx) => (
                          <Star key={idx} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        ))}
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-[#101B19]/85">"{r.comment}"</p>
                      <footer className="mt-4 text-xs font-semibold text-[#123C2D]">{r.authorName} · Toshkent</footer>
                    </blockquote>
                  ))}
                </div>

                {/* Newsletter */}
                <div className="mt-14 border border-[#123C2D]/15 bg-white p-8">
                  <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-[#101B19]">{copy.sections.newsletterTitle}</h2>
                      <p className="mt-1 text-sm text-[#101B19]/70">{copy.sections.newsletterSubtitle}</p>
                    </div>
                    <form onSubmit={handleNewsletterSubmit} className="flex w-full max-w-md gap-2">
                      <label htmlFor="newsletter-email" className="sr-only">
                        {copy.sections.newsletterPlaceholder}
                      </label>
                      <input
                        id="newsletter-email"
                        type="email"
                        required
                        value={newsletterEmail}
                        onChange={(e) => setNewsletterEmail(e.target.value)}
                        placeholder={copy.sections.newsletterPlaceholder}
                        className="flex-1 border border-[#123C2D]/20 px-4 py-2.5 text-sm"
                      />
                      <button
                        type="submit"
                        className="bg-[#123C2D] px-5 py-2.5 text-xs font-semibold text-[#FFF8EC] whitespace-nowrap hover:bg-[#0D2C21]"
                      >
                        {copy.sections.newsletterBtn}
                      </button>
                    </form>
                  </div>
                  {newsletterSubscribed && (
                    <p className="mt-3 text-xs font-semibold text-[#123C2D]">{copy.sections.newsletterSuccess}</p>
                  )}
                </div>
              </section>
            </>
          )}

          {route.view === 'catalog' && (
            <CatalogView
              lang={lang}
              categories={categories}
              initialCategory={route.category}
              initialSearch={route.search}
              wishlistIds={activeWishlistIds}
              onOpenProduct={handleOpenProduct}
              onAddToCart={(p) => handleAddToCart(p, 1)}
              onToggleWishlist={handleToggleWishlist}
              labels={copy.catalog}
            />
          )}

          {route.view === 'product' && (
            <ProductDetailView
              productId={route.productId}
              lang={lang}
              wishlistIds={activeWishlistIds}
              recentlyViewed={recentlyViewed}
              onBack={() => navigate({ view: 'catalog' }, '/catalog')}
              onOpenProduct={handleOpenProduct}
              onAddToCart={handleAddToCart}
              onBuyNow={handleBuyNow}
              onToggleWishlist={handleToggleWishlist}
              labels={{
                ...copy.product,
                inStock: copy.catalog.inStock,
                outOfStock: copy.catalog.outOfStock,
                wishlist: copy.catalog.wishlist,
                wishlisted: copy.catalog.wishlisted,
              }}
            />
          )}

          {route.view === 'gift-finder' && (
            <GiftFinderView
              lang={lang}
              wishlistIds={activeWishlistIds}
              onOpenProduct={handleOpenProduct}
              onAddToCart={(p) => handleAddToCart(p, 1)}
              onToggleWishlist={handleToggleWishlist}
              cardLabels={cardLabels}
            />
          )}

          {route.view === 'game' && (
            <ChristmasTreeGame
              lang={lang}
              progress={treeProgress}
              reducedMotion={reducedMotion}
              onGoToCatalog={() => navigate({ view: 'catalog' }, '/catalog')}
              labels={copy.game}
            />
          )}

          {route.view === 'checkout' && (
            <CheckoutView
              lang={lang}
              authToken={authToken}
              cartItems={cartItems}
              calculation={calculation}
              couponCode={couponCode || null}
              deliveryMethod={deliveryMethod}
              giftWrapSelected={giftWrapSelected}
              defaultName={user?.name}
              onChangeDeliveryMethod={setDeliveryMethod}
              onOrderSuccess={handleOrderSuccess}
              onGoToGame={() => navigate({ view: 'game' }, '/game')}
              onGoToAccount={() => navigate({ view: 'account' }, '/account')}
              onBackToCatalog={() => navigate({ view: 'catalog' }, '/catalog')}
              labels={copy.checkout}
            />
          )}

          {route.view === 'account' && (
            <AccountView
              lang={lang}
              user={user}
              authToken={authToken}
              orders={orders}
              wishlistProducts={wishlistProducts}
              wishlistIds={activeWishlistIds}
              addresses={addresses}
              bonusHistory={bonusHistory}
              treeProgress={treeProgress}
              reducedMotion={reducedMotion}
              onGoogleLogin={handleGoogleLogin}
              onLocalAuthSuccess={(token, u) => {
                setAuthToken(token);
                setUser(u);
              }}
              onLogout={handleLogout}
              onRefreshAccount={refreshAccount}
              onOpenProduct={handleOpenProduct}
              onAddToCart={(p) => handleAddToCart(p, 1)}
              onToggleWishlist={handleToggleWishlist}
              labels={copy.account}
              gameLabels={copy.game}
              cardLabels={cardLabels}
            />
          )}

          {route.view === 'admin' && (
            <AdminDashboard
              lang={lang}
              categories={categories}
              firebaseAdminToken={user?.isAdmin ? authToken : null}
              labels={copy.admin}
            />
          )}

          {route.view === 'info' && (
            <InfoPages
              page={route.page}
              lang={lang}
              onGoHome={() => navigate({ view: 'home' }, '/')}
              onGoCatalog={() => navigate({ view: 'catalog' }, '/catalog')}
            />
          )}
        </main>

        {/* Full Storefront Footer */}
        <footer className="border-t border-[#123C2D]/15 bg-[#101B19] text-[#FFF8EC]">
          <div className="mx-auto max-w-7xl px-6 py-12">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
              <div>
                <p className="font-display text-2xl font-bold text-[#D4AF37]">{copy.brand}</p>
                <p className="mt-2 text-xs leading-relaxed text-[#FFF8EC]/70">
                  Amir Temur shoh ko‘chasi 42, Toshkent · +998 71 200 20 26
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <button type="button" onClick={() => navigate({ view: 'catalog' }, '/catalog')} className="block hover:text-[#D4AF37]">
                  {copy.nav.catalog}
                </button>
                <button type="button" onClick={() => navigate({ view: 'gift-finder' }, '/gift-finder')} className="block hover:text-[#D4AF37]">
                  {copy.nav.giftFinder}
                </button>
                <button type="button" onClick={() => navigate({ view: 'game' }, '/game')} className="block hover:text-[#D4AF37]">
                  {copy.nav.treeGame}
                </button>
                <button type="button" onClick={() => navigate({ view: 'account' }, '/account')} className="block hover:text-[#D4AF37]">
                  {copy.nav.account}
                </button>
              </div>

              <div className="space-y-2 text-xs">
                <button type="button" onClick={() => navigate({ view: 'info', page: 'about' }, '/about')} className="block hover:text-[#D4AF37]">
                  {copy.footer.about}
                </button>
                <button type="button" onClick={() => navigate({ view: 'info', page: 'delivery' }, '/delivery')} className="block hover:text-[#D4AF37]">
                  {copy.footer.delivery}
                </button>
                <button type="button" onClick={() => navigate({ view: 'info', page: 'returns' }, '/returns')} className="block hover:text-[#D4AF37]">
                  {copy.footer.returns}
                </button>
                <button type="button" onClick={() => navigate({ view: 'info', page: 'faq' }, '/faq')} className="block hover:text-[#D4AF37]">
                  {copy.footer.faq}
                </button>
              </div>

              <div className="space-y-2 text-xs">
                <button type="button" onClick={() => navigate({ view: 'info', page: 'contact' }, '/contact')} className="block hover:text-[#D4AF37]">
                  {copy.footer.contact}
                </button>
                <button type="button" onClick={() => navigate({ view: 'info', page: 'privacy' }, '/privacy')} className="block hover:text-[#D4AF37]">
                  {copy.footer.privacy}
                </button>
                <button type="button" onClick={() => navigate({ view: 'info', page: 'terms' }, '/terms')} className="block hover:text-[#D4AF37]">
                  {copy.footer.terms}
                </button>
                <button type="button" onClick={() => navigate({ view: 'admin' }, '/admin')} className="block text-[#D4AF37] hover:underline">
                  {copy.nav.admin}
                </button>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#FFF8EC]/12 pt-6 text-xs text-[#FFF8EC]/60">
              <span>{copy.footer.copyright}</span>
              <span>UZS · 16 Categories · {totalProducts.toLocaleString()} Items</span>
            </div>
          </div>
        </footer>

        <CartDrawer
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          lang={lang}
          calculation={calculation}
          couponInput={couponCode}
          couponError={couponError}
          giftWrapSelected={giftWrapSelected}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={(id) => setCartItems((prev) => prev.filter((i) => i.productId !== id))}
          onApplyCoupon={(code) => setCouponCode(code.trim().toUpperCase())}
          onToggleGiftWrap={setGiftWrapSelected}
          onClearCart={() => setCartItems([])}
          onCheckout={() => navigate({ view: 'checkout' }, '/checkout')}
          onBrowseCatalog={() => navigate({ view: 'catalog' }, '/catalog')}
          labels={copy.cart}
        />
      </div>
    </ErrorBoundary>
  );
}
