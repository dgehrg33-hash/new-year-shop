import { LogOut, Package, Search, TreePine, User } from 'lucide-react';
import { useState } from 'react';
import type { Language, OrderRecord, Product, TreeProgress } from '../types/ecommerce';
import { formatUZS } from '../utils/commerce';
import { ChristmasTreeGame } from './ChristmasTreeGame';
import { ProductCard } from './ProductCard';

export interface AccountUser {
  id: string;
  email: string;
  name: string;
  isAdmin: boolean;
}

interface AccountViewProps {
  lang: Language;
  user: AccountUser | null;
  authToken: string | null;
  orders: OrderRecord[];
  wishlistProducts: Product[];
  wishlistIds: string[];
  addresses: {
    id: string;
    label: string;
    fullName: string;
    phone: string;
    city: string;
    district: string;
    address: string;
  }[];
  bonusHistory: { id: string; points: number; reason: string; createdAt: string }[];
  treeProgress: TreeProgress;
  reducedMotion: boolean;
  onGoogleLogin: () => Promise<void>;
  onLocalAuthSuccess: (token: string, user: AccountUser) => void;
  onLogout: () => void;
  onRefreshAccount: () => Promise<void>;
  onOpenProduct: (p: Product) => void;
  onAddToCart: (p: Product) => void;
  onToggleWishlist: (id: string) => void;
  labels: {
    title: string;
    signInGoogle: string;
    signOut: string;
    registerTab: string;
    loginTab: string;
    email: string;
    password: string;
    name: string;
    submitLogin: string;
    submitRegister: string;
    profileTab: string;
    ordersTab: string;
    wishlistTab: string;
    addressesTab: string;
    treeTab: string;
    bonusTab: string;
    noOrders: string;
    saveAddress: string;
  };
  gameLabels: {
    title: string;
    subtitle: string;
    currentLevel: string;
    earnedPoints: string;
    nextMilestone: string;
    allUnlocked: string;
    ornamentsTitle: string;
    rewardsTitle: string;
    unlockedLabel: string;
    lockedLabel: string;
    requiresPts: string;
    syncNotice: string;
    simulateHint: string;
    sparkleMsg: string;
  };
  cardLabels: {
    addToCart: string;
    outOfStock: string;
    wishlist: string;
    wishlisted: string;
  };
}

export function AccountView({
  lang,
  user,
  authToken,
  orders,
  wishlistProducts,
  wishlistIds,
  addresses,
  bonusHistory,
  treeProgress,
  reducedMotion,
  onGoogleLogin,
  onLocalAuthSuccess,
  onLogout,
  onRefreshAccount,
  onOpenProduct,
  onAddToCart,
  onToggleWishlist,
  labels,
  gameLabels,
  cardLabels,
}: AccountViewProps) {
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'orders' | 'tree' | 'wishlist' | 'addresses' | 'bonus' | 'profile'>('orders');

  // Public Order Lookup
  const [lookupId, setLookupId] = useState('');
  const [lookupResult, setLookupResult] = useState<Partial<OrderRecord> | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);

  // Address Form
  const [addrLabel, setAddrLabel] = useState('Uy');
  const [addrCity, setAddrCity] = useState('Toshkent');
  const [addrDistrict, setAddrDistrict] = useState('Yunusobod');
  const [addrPhone, setAddrPhone] = useState('+998 90 ');
  const [addrLine, setAddrLine] = useState('');

  // Profile Edit
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileSaved, setProfileSaved] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const endpoint = authTab === 'login' ? '/api/auth/login' : '/api/auth/register';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || 'Authentication failed.');
      return;
    }
    onLocalAuthSuccess(data.token, data.user);
  };

  const handleOrderLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookupResult(null);
    if (!lookupId.trim()) return;
    const headers: Record<string, string> = {};
    if (authToken) headers.Authorization = `Bearer ${authToken}`;
    const res = await fetch(`/api/orders/lookup/${encodeURIComponent(lookupId.trim())}`, { headers });
    const data = await res.json();
    if (!res.ok) {
      setLookupError(data.error || 'Order not found.');
      return;
    }
    setLookupResult(data.order);
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    const res = await fetch('/api/auth/addresses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        label: addrLabel,
        fullName: user?.name || '',
        phone: addrPhone,
        city: addrCity,
        district: addrDistrict,
        address: addrLine,
      }),
    });
    if (res.ok) {
      setAddrLine('');
      await onRefreshAccount();
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setProfileSaved(false);
    const res = await fetch('/api/auth/profile', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ name: profileName }),
    });
    if (res.ok) {
      setProfileSaved(true);
      await onRefreshAccount();
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-6 py-10">
      <div className="flex flex-col justify-between gap-4 border-b border-[#123C2D]/15 pb-6 md:flex-row md:items-center">
        <div>
          <h1 className="font-display text-4xl font-bold text-[#101B19]">{labels.title}</h1>
          {user && (
            <p className="mt-1 text-sm text-[#101B19]/70">
              {user.name} · <span className="font-mono">{user.email}</span>
            </p>
          )}
        </div>
        {user && (
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 border border-[#123C2D]/25 px-4 py-2 text-xs font-semibold text-[#101B19] hover:bg-[#123C2D]/5"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>{labels.signOut}</span>
          </button>
        )}
      </div>

      {/* Order Tracking Bar (accessible to both guests & logged-in customers) */}
      <div className="mt-6 border border-[#123C2D]/12 bg-white p-5">
        <form onSubmit={handleOrderLookup} className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#123C2D]">
            <Package className="h-4 w-4" aria-hidden="true" />
            <span>Buyurtma kuzatuvi / Order Tracking:</span>
          </div>
          <div className="flex flex-1 gap-2">
            <input
              type="text"
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              placeholder="QB-2026-1001"
              aria-label="Order tracking number"
              className="flex-1 border border-[#123C2D]/20 px-3 py-2 font-mono text-sm uppercase"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-[#123C2D] px-4 py-2 text-xs font-semibold text-[#FFF8EC]"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Track</span>
            </button>
          </div>
        </form>
        {lookupError && <p className="mt-2 text-xs text-[#B32632]">{lookupError}</p>}
        {lookupResult && (
          <div className="mt-3 flex flex-wrap items-center gap-6 border-t border-[#123C2D]/10 pt-3 text-sm font-mono tabular-nums">
            <span className="font-bold">{lookupResult.id}</span>
            <span>Status: {lookupResult.status}</span>
            <span>Payment: {lookupResult.paymentStatus}</span>
            {lookupResult.grandTotal !== undefined && <span>{formatUZS(lookupResult.grandTotal, lang)}</span>}
          </div>
        )}
      </div>

      {!user ? (
        <div className="mx-auto mt-10 max-w-md border border-[#123C2D]/15 bg-white p-7">
          <div className="flex border-b border-[#123C2D]/15">
            <button
              type="button"
              onClick={() => setAuthTab('login')}
              className={`flex-1 pb-3 text-sm font-semibold ${
                authTab === 'login' ? 'border-b-2 border-[#123C2D] text-[#123C2D]' : 'text-[#101B19]/60'
              }`}
            >
              {labels.loginTab}
            </button>
            <button
              type="button"
              onClick={() => setAuthTab('register')}
              className={`flex-1 pb-3 text-sm font-semibold ${
                authTab === 'register' ? 'border-b-2 border-[#123C2D] text-[#123C2D]' : 'text-[#101B19]/60'
              }`}
            >
              {labels.registerTab}
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
            {authTab === 'register' && (
              <div>
                <label htmlFor="acc-name" className="block text-xs font-semibold text-[#101B19]/75">
                  {labels.name}
                </label>
                <input
                  id="acc-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full border border-[#123C2D]/20 px-3 py-2.5 text-sm"
                />
              </div>
            )}

            <div>
              <label htmlFor="acc-email" className="block text-xs font-semibold text-[#101B19]/75">
                {labels.email}
              </label>
              <input
                id="acc-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full border border-[#123C2D]/20 px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="acc-pass" className="block text-xs font-semibold text-[#101B19]/75">
                {labels.password}
              </label>
              <input
                id="acc-pass"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full border border-[#123C2D]/20 px-3 py-2.5 text-sm"
              />
            </div>

            {authError && <p className="text-xs font-semibold text-[#B32632]">{authError}</p>}

            <button
              type="submit"
              className="w-full bg-[#123C2D] py-3 text-sm font-semibold text-[#FFF8EC] hover:bg-[#0D2C21]"
            >
              {authTab === 'login' ? labels.submitLogin : labels.submitRegister}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-[#101B19]/50">
            <span className="h-px flex-1 bg-[#123C2D]/15" />
            <span>OR</span>
            <span className="h-px flex-1 bg-[#123C2D]/15" />
          </div>

          <button
            type="button"
            onClick={onGoogleLogin}
            className="flex w-full items-center justify-center gap-2 border border-[#123C2D]/25 bg-[#FFF8EC] py-3 text-sm font-semibold text-[#101B19] hover:bg-[#F5EFE4]"
          >
            <User className="h-4 w-4 text-[#123C2D]" aria-hidden="true" />
            <span>{labels.signInGoogle}</span>
          </button>
        </div>
      ) : (
        <div className="mt-8">
          <div className="flex flex-wrap gap-2 border-b border-[#123C2D]/15 pb-3">
            {(
              [
                ['orders', labels.ordersTab],
                ['tree', labels.treeTab],
                ['wishlist', labels.wishlistTab],
                ['addresses', labels.addressesTab],
                ['bonus', labels.bonusTab],
                ['profile', labels.profileTab],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`px-4 py-2 text-xs font-semibold whitespace-nowrap ${
                  activeTab === key ? 'bg-[#123C2D] text-[#FFF8EC]' : 'bg-white text-[#101B19]/75 hover:bg-[#123C2D]/5'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {activeTab === 'orders' && (
            <div className="mt-6 space-y-4">
              {orders.length === 0 ? (
                <p className="border border-[#123C2D]/12 bg-white p-8 text-center text-sm text-[#101B19]/70">
                  {labels.noOrders}
                </p>
              ) : (
                orders.map((ord) => (
                  <div key={ord.id} className="border border-[#123C2D]/15 bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#123C2D]/10 pb-3">
                      <div className="font-mono text-sm font-bold text-[#101B19]">{ord.id}</div>
                      <div className="flex items-center gap-3 text-xs">
                        <span>{new Date(ord.createdAt).toLocaleDateString()}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#123C2D]">{ord.status}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono font-bold tabular-nums">{formatUZS(ord.grandTotal, lang)}</span>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap justify-between gap-3 text-xs text-[#101B19]/75">
                      <span>
                        {ord.items.map((i) => `${i.name[lang]} × ${i.quantity}`).join(', ')}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#123C2D]">
                        <TreePine className="h-3.5 w-3.5" aria-hidden="true" />+{ord.pointsAwarded} pts
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'tree' && (
            <div className="mt-4">
              <ChristmasTreeGame lang={lang} progress={treeProgress} reducedMotion={reducedMotion} labels={gameLabels} />
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {wishlistProducts.map((prod) => (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  lang={lang}
                  isWishlisted={wishlistIds.includes(prod.id)}
                  onOpenProduct={onOpenProduct}
                  onAddToCart={onAddToCart}
                  onToggleWishlist={onToggleWishlist}
                  labels={cardLabels}
                />
              ))}
              {wishlistProducts.length === 0 && (
                <p className="col-span-full border border-[#123C2D]/12 bg-white p-8 text-center text-sm text-[#101B19]/70">
                  —
                </p>
              )}
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
              <form onSubmit={handleSaveAddress} className="space-y-3 border border-[#123C2D]/15 bg-white p-5 lg:col-span-5">
                <input
                  type="text"
                  required
                  value={addrLabel}
                  onChange={(e) => setAddrLabel(e.target.value)}
                  placeholder="Uy / Ofis"
                  className="w-full border border-[#123C2D]/20 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  value={addrPhone}
                  onChange={(e) => setAddrPhone(e.target.value)}
                  placeholder="+998 90 123 45 67"
                  className="w-full border border-[#123C2D]/20 px-3 py-2 font-mono text-sm"
                />
                <input
                  type="text"
                  required
                  value={addrCity}
                  onChange={(e) => setAddrCity(e.target.value)}
                  placeholder="Toshkent"
                  className="w-full border border-[#123C2D]/20 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  value={addrDistrict}
                  onChange={(e) => setAddrDistrict(e.target.value)}
                  placeholder="Yunusobod"
                  className="w-full border border-[#123C2D]/20 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  value={addrLine}
                  onChange={(e) => setAddrLine(e.target.value)}
                  placeholder="Amir Temur ko‘chasi 42"
                  className="w-full border border-[#123C2D]/20 px-3 py-2 text-sm"
                />
                <button type="submit" className="bg-[#123C2D] px-5 py-2.5 text-xs font-semibold text-[#FFF8EC]">
                  {labels.saveAddress}
                </button>
              </form>

              <div className="space-y-3 lg:col-span-7">
                {addresses.map((a) => (
                  <div key={a.id} className="border border-[#123C2D]/12 bg-white p-4 text-sm">
                    <p className="font-semibold text-[#101B19]">
                      {a.label} · {a.city}, {a.district}
                    </p>
                    <p className="mt-1 text-[#101B19]/75">{a.address}</p>
                    <p className="mt-1 font-mono text-xs text-[#101B19]/60">{a.phone}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'bonus' && (
            <div className="mt-6 border border-[#123C2D]/15 bg-white p-5">
              <div className="space-y-3">
                {bonusHistory.map((b) => (
                  <div key={b.id} className="flex items-center justify-between border-b border-[#123C2D]/10 pb-2 text-sm">
                    <span>{b.reason}</span>
                    <span className="font-mono font-bold text-[#123C2D] tabular-nums">+{b.points} pts</span>
                  </div>
                ))}
                {bonusHistory.length === 0 && <p className="text-sm text-[#101B19]/65">—</p>}
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="mt-6 max-w-md space-y-4 border border-[#123C2D]/15 bg-white p-6">
              <div>
                <label htmlFor="prof-name" className="block text-xs font-semibold text-[#101B19]/75">
                  {labels.name}
                </label>
                <input
                  id="prof-name"
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="mt-1 w-full border border-[#123C2D]/20 px-3 py-2 text-sm"
                />
              </div>
              <button type="submit" className="bg-[#123C2D] px-5 py-2.5 text-xs font-semibold text-[#FFF8EC]">
                Save
              </button>
              {profileSaved && <span className="ml-3 text-xs font-semibold text-[#123C2D]">✓ Saved</span>}
            </form>
          )}
        </div>
      )}
    </section>
  );
}
