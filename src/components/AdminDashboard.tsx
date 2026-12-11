import { Lock, Plus, Shield, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type {
  AuditLogEntry,
  BannerConfig,
  Category,
  Coupon,
  Language,
  OrderRecord,
  OrderStatus,
  Product,
  TreeOrnament,
} from '../types/ecommerce';
import { formatUZS } from '../utils/commerce';

interface AdminDashboardProps {
  lang: Language;
  categories: Category[];
  firebaseAdminToken: string | null;
  labels: {
    title: string;
    claimTitle: string;
    claimSubtitle: string;
    loginSubtitle: string;
    passcodeLabel: string;
    claimBtn: string;
    loginBtn: string;
    overviewTab: string;
    productsTab: string;
    ordersTab: string;
    customersTab: string;
    gameTab: string;
    marketingTab: string;
    logsTab: string;
    totalSales: string;
    totalOrders: string;
    totalProducts: string;
    lowStock: string;
    addProduct: string;
    save: string;
    delete: string;
  };
}

interface DashboardData {
  stats: {
    totalSales: number;
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    totalCustomers: number;
    totalProducts: number;
    lowStockCount: number;
    outOfStockCount: number;
    newsletterCount: number;
  };
  lowStockProducts: Product[];
  bestSelling: Product[];
  orders: OrderRecord[];
  customers: {
    id: string;
    name: string;
    email: string;
    phone: string;
    createdAt: string;
    ordersCount: number;
    treeProgress: { points: number; level: { level: number } };
  }[];
  coupons: Coupon[];
  ornaments: TreeOrnament[];
  banners: BannerConfig[];
  auditLogs: AuditLogEntry[];
}

export function AdminDashboard({ lang, categories, firebaseAdminToken, labels }: AdminDashboardProps) {
  const [adminToken, setAdminToken] = useState<string | null>(firebaseAdminToken);
  const [bootClaimed, setBootClaimed] = useState<boolean | null>(null);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [tab, setTab] = useState<'overview' | 'products' | 'orders' | 'customers' | 'game' | 'marketing' | 'logs'>('overview');

  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [prodSearch, setProdSearch] = useState('');

  // New Product Form
  const [newNameUz, setNewNameUz] = useState('');
  const [newCategory, setNewCategory] = useState(categories[0]?.id || 'new-year-gifts');
  const [newPrice, setNewPrice] = useState('450000');
  const [newStock, setNewStock] = useState('25');

  // New Coupon Form
  const [couponCode, setCouponCode] = useState('');
  const [couponValue, setCouponValue] = useState('10');

  useEffect(() => {
    if (firebaseAdminToken) setAdminToken(firebaseAdminToken);
  }, [firebaseAdminToken]);

  useEffect(() => {
    fetch('/api/admin/bootstrap-status')
      .then((r) => r.json())
      .then((d) => setBootClaimed(Boolean(d.claimed)))
      .catch(() => setBootClaimed(true));
  }, []);

  const loadDashboard = async (token: string) => {
    const res = await fetch('/api/admin/dashboard', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 403 || res.status === 401) {
      setAdminToken(null);
      return;
    }
    const data = await res.json();
    setDashboard(data);
  };

  const loadProducts = async () => {
    const res = await fetch(`/api/products?q=${encodeURIComponent(prodSearch)}&limit=30`);
    const data = await res.json();
    setProducts(data.items || []);
  };

  useEffect(() => {
    if (adminToken) {
      loadDashboard(adminToken);
      loadProducts();
    }
  }, [adminToken, prodSearch]);

  const handlePasscodeAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const endpoint = bootClaimed ? '/api/admin/login' : '/api/admin/claim';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || 'Authentication failed.');
      return;
    }
    setBootClaimed(true);
    setPasscode('');
    setAdminToken(data.token);
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !newNameUz.trim()) return;
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        nameUz: newNameUz,
        categoryId: newCategory,
        price: Number(newPrice),
        stock: Number(newStock),
      }),
    });
    if (res.ok) {
      setNewNameUz('');
      await loadProducts();
      await loadDashboard(adminToken);
    }
  };

  const handleQuickStockAdjust = async (prod: Product, nextStock: number) => {
    if (!adminToken) return;
    await fetch(`/api/admin/products/${encodeURIComponent(prod.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ stock: Math.max(0, nextStock) }),
    });
    await loadProducts();
    await loadDashboard(adminToken);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!adminToken) return;
    await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    await loadProducts();
    await loadDashboard(adminToken);
  };

  const handleOrderStatus = async (orderId: string, status: OrderStatus) => {
    if (!adminToken) return;
    await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        status,
        paymentStatus: status === 'refunded' ? 'refunded' : undefined,
      }),
    });
    await loadDashboard(adminToken);
  };

  const handleUpsertCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !couponCode.trim()) return;
    await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ code: couponCode, type: 'percent', value: Number(couponValue), minOrder: 200000 }),
    });
    setCouponCode('');
    await loadDashboard(adminToken);
  };

  const handleUpdateMilestone = async (ornId: string, requiredPoints: number) => {
    if (!adminToken) return;
    await fetch(`/api/admin/ornaments/${encodeURIComponent(ornId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ requiredPoints }),
    });
    await loadDashboard(adminToken);
  };

  if (!adminToken) {
    return (
      <section className="mx-auto max-w-md px-6 py-16">
        <div className="border border-[#123C2D]/15 bg-white p-7">
          <div className="flex items-center gap-2.5 text-[#123C2D]">
            <Shield className="h-5 w-5" aria-hidden="true" />
            <h1 className="font-display text-2xl font-bold text-[#101B19]">
              {bootClaimed === false ? labels.claimTitle : labels.title}
            </h1>
          </div>
          <p className="mt-2 text-sm text-[#101B19]/75">
            {bootClaimed === false ? labels.claimSubtitle : labels.loginSubtitle}
          </p>

          <form onSubmit={handlePasscodeAuth} className="mt-5 space-y-4">
            <div>
              <label htmlFor="admin-passcode" className="block text-xs font-semibold text-[#101B19]/75">
                {labels.passcodeLabel}
              </label>
              <input
                id="admin-passcode"
                type="password"
                required
                minLength={6}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="mt-1 w-full border border-[#123C2D]/20 px-3 py-2.5 text-sm"
              />
            </div>

            {authError && <p className="text-xs font-semibold text-[#B32632]">{authError}</p>}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 bg-[#123C2D] py-3 text-sm font-semibold text-[#FFF8EC]"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>{bootClaimed === false ? labels.claimBtn : labels.loginBtn}</span>
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-6 py-10" data-testid="admin-console">
      <div className="flex flex-col justify-between gap-4 border-b border-[#123C2D]/15 pb-6 md:flex-row md:items-center">
        <h1 className="font-display text-4xl font-bold text-[#101B19]">{labels.title}</h1>
        <button
          type="button"
          onClick={() => setAdminToken(null)}
          className="border border-[#123C2D]/25 px-4 py-2 text-xs font-semibold text-[#101B19]"
        >
          {lang === 'uz' ? 'Chiqish' : lang === 'ru' ? 'Закрыть панель' : 'Lock Console'}
        </button>
      </div>

      <div className="mt-6 flex flex-wrap gap-2 border-b border-[#123C2D]/15 pb-3">
        {(
          [
            ['overview', labels.overviewTab],
            ['products', labels.productsTab],
            ['orders', labels.ordersTab],
            ['customers', labels.customersTab],
            ['game', labels.gameTab],
            ['marketing', labels.marketingTab],
            ['logs', labels.logsTab],
          ] as const
        ).map(([key, title]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-2 text-xs font-semibold whitespace-nowrap ${
              tab === key ? 'bg-[#123C2D] text-[#FFF8EC]' : 'bg-white text-[#101B19]/75 hover:bg-[#123C2D]/5'
            }`}
          >
            {title}
          </button>
        ))}
      </div>

      {dashboard && tab === 'overview' && (
        <div className="mt-8 space-y-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border border-[#123C2D]/15 bg-white p-5">
              <span className="text-xs text-[#101B19]/60">{labels.totalSales}</span>
              <p className="mt-2 font-mono text-2xl font-bold text-[#123C2D] tabular-nums">
                {formatUZS(dashboard.stats.totalSales, lang)}
              </p>
            </div>
            <div className="border border-[#123C2D]/15 bg-white p-5">
              <span className="text-xs text-[#101B19]/60">{labels.totalOrders}</span>
              <p className="mt-2 font-mono text-2xl font-bold text-[#101B19] tabular-nums">
                {dashboard.stats.totalOrders}
              </p>
            </div>
            <div className="border border-[#123C2D]/15 bg-white p-5">
              <span className="text-xs text-[#101B19]/60">{labels.totalProducts}</span>
              <p className="mt-2 font-mono text-2xl font-bold text-[#101B19] tabular-nums">
                {dashboard.stats.totalProducts.toLocaleString()}
              </p>
            </div>
            <div className="border border-[#123C2D]/15 bg-white p-5">
              <span className="text-xs text-[#101B19]/60">{labels.lowStock}</span>
              <p className="mt-2 font-mono text-2xl font-bold text-[#B32632] tabular-nums">
                {dashboard.stats.lowStockCount}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="border border-[#123C2D]/15 bg-white p-6">
              <h2 className="font-display text-xl font-bold text-[#101B19]">
                {lang === 'uz' ? 'Eng ko‘p sotilgan mahsulotlar' : lang === 'ru' ? 'Лидеры продаж' : 'Top Selling Products'}
              </h2>
              <div className="mt-4 space-y-2.5 text-sm">
                {dashboard.bestSelling.map((p) => (
                  <div key={p.id} className="flex justify-between border-b border-[#123C2D]/8 pb-2">
                    <span className="truncate pr-3">{p.name[lang]}</span>
                    <span className="shrink-0 font-mono text-xs tabular-nums text-[#123C2D]">
                      {p.salesCount} {lang === 'uz' ? 'ta' : lang === 'ru' ? 'шт' : 'sold'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-[#123C2D]/15 bg-white p-6">
              <h2 className="font-display text-xl font-bold text-[#101B19]">
                {lang === 'uz' ? 'Kam qolgan mahsulotlar' : lang === 'ru' ? 'Товары с малым остатком' : 'Low Stock Products'}
              </h2>
              <div className="mt-4 space-y-2.5 text-sm">
                {dashboard.lowStockProducts.slice(0, 8).map((p) => (
                  <div key={p.id} className="flex justify-between border-b border-[#123C2D]/8 pb-2">
                    <span className="truncate pr-3">{p.name[lang]}</span>
                    <span className="shrink-0 font-mono text-xs font-bold text-[#B32632] tabular-nums">
                      {p.stock} {lang === 'uz' ? 'qoldi' : lang === 'ru' ? 'ост.' : 'left'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="mt-8 space-y-6">
          <form onSubmit={handleCreateProduct} className="grid grid-cols-1 gap-3 border border-[#123C2D]/15 bg-white p-5 sm:grid-cols-5">
            <input
              type="text"
              required
              value={newNameUz}
              onChange={(e) => setNewNameUz(e.target.value)}
              placeholder="Mahsulot nomi (UZ)"
              className="border border-[#123C2D]/20 px-3 py-2 text-sm sm:col-span-2"
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="border border-[#123C2D]/20 bg-white px-3 py-2 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c[lang]}
                </option>
              ))}
            </select>
            <input
              type="number"
              required
              min={1000}
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              placeholder="Price UZS"
              className="border border-[#123C2D]/20 px-3 py-2 font-mono text-sm"
            />
            <button type="submit" className="inline-flex items-center justify-center gap-1.5 bg-[#123C2D] px-4 py-2 text-xs font-semibold text-[#FFF8EC]">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{labels.addProduct}</span>
            </button>
          </form>

          <div className="flex items-center justify-between gap-4">
            <input
              type="search"
              value={prodSearch}
              onChange={(e) => setProdSearch(e.target.value)}
              placeholder="Search SKU or product name..."
              className="w-full max-w-sm border border-[#123C2D]/20 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div className="overflow-x-auto border border-[#123C2D]/15 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#123C2D]/15 bg-[#FFF8EC] text-xs uppercase text-[#101B19]/70">
                <tr>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#123C2D]/10">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-mono text-xs">{p.sku}</td>
                    <td className="px-4 py-3 font-medium">{p.name[lang]}</td>
                    <td className="px-4 py-3 font-mono tabular-nums">{formatUZS(p.discountPrice ?? p.price, lang)}</td>
                    <td className="px-4 py-3 font-mono tabular-nums">
                      <div className="flex items-center gap-2">
                        <span>{p.stock}</span>
                        <button
                          type="button"
                          onClick={() => handleQuickStockAdjust(p, p.stock + 5)}
                          className="border border-[#123C2D]/20 px-2 py-0.5 text-xs hover:bg-[#FFF8EC]"
                        >
                          +5
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        aria-label={`${labels.delete} ${p.name[lang]}`}
                        className="text-[#B32632] hover:underline"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {dashboard && tab === 'orders' && (
        <div className="mt-8 space-y-4">
          {dashboard.orders.length === 0 ? (
            <p className="border border-[#123C2D]/15 bg-white p-8 text-center text-sm text-[#101B19]/65">
              No orders placed yet.
            </p>
          ) : (
            dashboard.orders.map((ord) => (
              <div key={ord.id} className="border border-[#123C2D]/15 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-base font-bold text-[#101B19]">{ord.id}</p>
                    <p className="text-xs text-[#101B19]/70">
                      {ord.customer.fullName} · {ord.customer.phone} · {ord.customer.city}, {ord.customer.address}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold tabular-nums">{formatUZS(ord.grandTotal, lang)}</span>
                    <select
                      aria-label={`Status for ${ord.id}`}
                      value={ord.status}
                      onChange={(e) => handleOrderStatus(ord.id, e.target.value as OrderStatus)}
                      className="border border-[#123C2D]/25 bg-white px-3 py-1.5 text-xs font-semibold"
                    >
                      {(['pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled', 'refunded'] as const).map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {dashboard && tab === 'customers' && (
        <div className="mt-8 overflow-x-auto border border-[#123C2D]/15 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#123C2D]/15 bg-[#FFF8EC] text-xs uppercase text-[#101B19]/70">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Tree Level</th>
                <th className="px-4 py-3">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#123C2D]/10">
              {dashboard.customers.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-medium">{c.name}</td>
                  <td className="px-4 py-3 font-mono text-xs">{c.email}</td>
                  <td className="px-4 py-3 font-mono tabular-nums">{c.ordersCount}</td>
                  <td className="px-4 py-3 font-mono tabular-nums">L{c.treeProgress.level.level}</td>
                  <td className="px-4 py-3 font-mono tabular-nums">{c.treeProgress.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {dashboard && tab === 'game' && (
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          {dashboard.ornaments.map((orn) => (
            <div key={orn.id} className="flex items-center justify-between gap-4 border border-[#123C2D]/15 bg-white p-4">
              <div>
                <p className="font-semibold text-[#101B19]">{orn.name[lang]}</p>
                <p className="text-xs text-[#101B19]/65">{orn.rewardText[lang]}</p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  defaultValue={orn.requiredPoints}
                  aria-label={`Points for ${orn.name[lang]}`}
                  onBlur={(e) => handleUpdateMilestone(orn.id, Number(e.target.value))}
                  className="w-20 border border-[#123C2D]/20 px-2 py-1 text-right font-mono text-sm tabular-nums"
                />
                <span className="text-xs text-[#101B19]/60">pts</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {dashboard && tab === 'marketing' && (
        <div className="mt-8 space-y-6">
          <form onSubmit={handleUpsertCoupon} className="flex flex-wrap gap-3 border border-[#123C2D]/15 bg-white p-5">
            <input
              type="text"
              required
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="NEWYEAR20"
              className="border border-[#123C2D]/20 px-3 py-2 font-mono text-sm uppercase"
            />
            <input
              type="number"
              required
              min={1}
              max={80}
              value={couponValue}
              onChange={(e) => setCouponValue(e.target.value)}
              className="w-24 border border-[#123C2D]/20 px-3 py-2 font-mono text-sm"
            />
            <button type="submit" className="bg-[#123C2D] px-4 py-2 text-xs font-semibold text-[#FFF8EC]">
              Save % Coupon
            </button>
          </form>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {dashboard.coupons.map((c) => (
              <div key={c.code} className="border border-[#123C2D]/15 bg-white p-4">
                <p className="font-mono text-base font-bold text-[#123C2D]">{c.code}</p>
                <p className="mt-1 text-xs text-[#101B19]/75">{c.label[lang]}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {dashboard && tab === 'logs' && (
        <div className="mt-8 border border-[#123C2D]/15 bg-white p-5 space-y-2">
          {dashboard.auditLogs.map((log) => (
            <div key={log.id} className="flex flex-wrap justify-between gap-2 border-b border-[#123C2D]/8 pb-2 font-mono text-xs">
              <span>{log.action}</span>
              <span className="text-[#101B19]/65">
                {log.actor} · {log.target} · {new Date(log.timestamp).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
