import { CheckCircle2, CreditCard, ShieldCheck, Truck } from 'lucide-react';
import { useState } from 'react';
import type {
  CartCalculation,
  CartItemInput,
  Language,
  OrderRecord,
  PaymentMethod,
} from '../types/ecommerce';
import { formatUZS } from '../utils/commerce';

interface CheckoutViewProps {
  lang: Language;
  authToken: string | null;
  cartItems: CartItemInput[];
  calculation: CartCalculation;
  couponCode: string | null;
  deliveryMethod: 'courier' | 'express' | 'pickup';
  giftWrapSelected: boolean;
  defaultName?: string;
  defaultPhone?: string;
  defaultCity?: string;
  defaultDistrict?: string;
  defaultAddress?: string;
  onChangeDeliveryMethod: (method: 'courier' | 'express' | 'pickup') => void;
  onOrderSuccess: (order: OrderRecord) => void;
  onGoToGame: () => void;
  onGoToAccount: () => void;
  onBackToCatalog: () => void;
  labels: {
    title: string;
    customerInfo: string;
    fullName: string;
    phone: string;
    city: string;
    district: string;
    address: string;
    notes: string;
    deliveryMethod: string;
    courier: string;
    express: string;
    pickup: string;
    paymentMethod: string;
    demoCard: string;
    paymeAdapter: string;
    clickAdapter: string;
    cod: string;
    demoPaymentNotice: string;
    placeOrder: string;
    processing: string;
    orderSuccessTitle: string;
    orderSuccessSubtitle: string;
    orderNumber: string;
    pointsEarned: string;
    trackOrder: string;
    viewTreeGame: string;
  };
}

export function CheckoutView({
  lang,
  authToken,
  cartItems,
  calculation,
  couponCode,
  deliveryMethod,
  giftWrapSelected,
  defaultName = '',
  defaultPhone = '+998 90 ',
  defaultCity = 'Toshkent',
  defaultDistrict = 'Yunusobod',
  defaultAddress = '',
  onChangeDeliveryMethod,
  onOrderSuccess,
  onGoToGame,
  onGoToAccount,
  onBackToCatalog,
  labels,
}: CheckoutViewProps) {
  const [fullName, setFullName] = useState(defaultName);
  const [phone, setPhone] = useState(defaultPhone);
  const [city, setCity] = useState(defaultCity);
  const [district, setDistrict] = useState(defaultDistrict);
  const [address, setAddress] = useState(defaultAddress);
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('demo_card');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          items: cartItems,
          couponCode,
          deliveryMethod,
          giftWrapSelected,
          paymentMethod,
          paymentConfirmation: paymentMethod === 'cod' ? undefined : 'DEMO_CONFIRMED',
          customer: { fullName, phone, city, district, address, notes },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Order submission failed.');
        return;
      }
      setConfirmedOrder(data.order);
      onOrderSuccess(data.order);
    } catch {
      setError('Network error while confirming order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-14">
        <div className="border border-[#123C2D]/20 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3 text-[#123C2D]">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            <div>
              <h1 className="font-display text-3xl font-bold text-[#101B19]">{labels.orderSuccessTitle}</h1>
              <p className="text-sm text-[#101B19]/70">{labels.orderSuccessSubtitle}</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 border-y border-[#123C2D]/12 py-5 sm:grid-cols-3">
            <div>
              <span className="text-xs text-[#101B19]/60">{labels.orderNumber}</span>
              <p className="mt-1 font-mono text-lg font-bold text-[#101B19]" data-testid="confirmed-order-id">
                {confirmedOrder.id}
              </p>
            </div>
            <div>
              <span className="text-xs text-[#101B19]/60">Total</span>
              <p className="mt-1 font-mono text-lg font-bold text-[#101B19] tabular-nums">
                {formatUZS(confirmedOrder.grandTotal, lang)}
              </p>
            </div>
            <div>
              <span className="text-xs text-[#101B19]/60">{labels.pointsEarned}</span>
              <p className="mt-1 font-mono text-lg font-bold text-[#123C2D] tabular-nums">
                +{confirmedOrder.pointsAwarded} pts
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-2 text-sm">
            {confirmedOrder.items.map((item) => (
              <div key={item.productId} className="flex justify-between">
                <span>
                  {item.name[lang]} × {item.quantity}
                </span>
                <span className="font-mono tabular-nums">{formatUZS(item.lineTotal, lang)}</span>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onGoToGame}
              className="bg-[#123C2D] px-5 py-3 text-sm font-semibold text-[#FFF8EC] hover:bg-[#0D2C21]"
            >
              {labels.viewTreeGame}
            </button>
            <button
              type="button"
              onClick={onGoToAccount}
              className="border border-[#123C2D]/25 px-5 py-3 text-sm font-semibold text-[#123C2D] hover:bg-[#123C2D]/5"
            >
              {labels.trackOrder}
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (calculation.items.length === 0) {
    return (
      <section className="mx-auto max-w-2xl px-6 py-16 text-center">
        <p className="text-base text-[#101B19]/75">Savatcha bo‘sh / Cart is empty.</p>
        <button
          type="button"
          onClick={onBackToCatalog}
          className="mt-5 bg-[#123C2D] px-6 py-3 text-sm font-semibold text-[#FFF8EC]"
        >
          Katalog / Catalog
        </button>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-6 py-10">
      <h1 className="font-display text-4xl font-bold text-[#101B19]">{labels.title}</h1>

      <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="border border-[#123C2D]/15 bg-white p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#101B19]">{labels.customerInfo}</h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="checkout-name" className="block text-xs font-semibold text-[#101B19]/75">
                  {labels.fullName}
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Azizbek Rahimov"
                  className="mt-1 w-full border border-[#123C2D]/20 px-3 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="checkout-phone" className="block text-xs font-semibold text-[#101B19]/75">
                  {labels.phone}
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+998 90 123 45 67"
                  className="mt-1 w-full border border-[#123C2D]/20 px-3 py-2.5 text-sm font-mono"
                />
              </div>

              <div>
                <label htmlFor="checkout-city" className="block text-xs font-semibold text-[#101B19]/75">
                  {labels.city}
                </label>
                <select
                  id="checkout-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 w-full border border-[#123C2D]/20 bg-white px-3 py-2.5 text-sm"
                >
                  {['Toshkent', 'Samarqand', 'Buxoro', 'Farg‘ona', 'Andijon', 'Namangan', 'Xorazm'].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="checkout-district" className="block text-xs font-semibold text-[#101B19]/75">
                  {labels.district}
                </label>
                <input
                  id="checkout-district"
                  type="text"
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="Mirzo Ulug‘bek"
                  className="mt-1 w-full border border-[#123C2D]/20 px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="checkout-address" className="block text-xs font-semibold text-[#101B19]/75">
                {labels.address}
              </label>
              <input
                id="checkout-address"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Amir Temur shoh ko‘chasi, 42-uy, 15-xonadon"
                className="mt-1 w-full border border-[#123C2D]/20 px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="checkout-notes" className="block text-xs font-semibold text-[#101B19]/75">
                {labels.notes}
              </label>
              <input
                id="checkout-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1 w-full border border-[#123C2D]/20 px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="border border-[#123C2D]/15 bg-white p-6 space-y-3">
            <div className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-[#123C2D]" aria-hidden="true" />
              <h2 className="font-display text-2xl font-semibold text-[#101B19]">{labels.deliveryMethod}</h2>
            </div>

            {(['courier', 'express', 'pickup'] as const).map((m) => (
              <label
                key={m}
                className={`flex cursor-pointer items-center gap-3 border p-3.5 text-sm ${
                  deliveryMethod === m ? 'border-[#123C2D] bg-[#FFF8EC]' : 'border-[#123C2D]/15'
                }`}
              >
                <input
                  type="radio"
                  name="deliveryMethod"
                  checked={deliveryMethod === m}
                  onChange={() => onChangeDeliveryMethod(m)}
                  className="accent-[#123C2D]"
                />
                <span className="font-medium">{labels[m]}</span>
              </label>
            ))}
          </div>

          <div className="border border-[#123C2D]/15 bg-white p-6 space-y-3">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-[#123C2D]" aria-hidden="true" />
              <h2 className="font-display text-2xl font-semibold text-[#101B19]">{labels.paymentMethod}</h2>
            </div>

            {(
              [
                ['demo_card', labels.demoCard],
                ['payme_adapter', labels.paymeAdapter],
                ['click_adapter', labels.clickAdapter],
                ['cod', labels.cod],
              ] as [PaymentMethod, string][]
            ).map(([method, title]) => (
              <label
                key={method}
                className={`flex cursor-pointer items-center gap-3 border p-3.5 text-sm ${
                  paymentMethod === method ? 'border-[#123C2D] bg-[#FFF8EC]' : 'border-[#123C2D]/15'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === method}
                  onChange={() => setPaymentMethod(method)}
                  className="accent-[#123C2D]"
                />
                <span className="font-medium">{title}</span>
              </label>
            ))}

            <p className="flex items-center gap-2 pt-1 text-xs text-[#123C2D]">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{labels.demoPaymentNotice}</span>
            </p>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 border border-[#123C2D]/15 bg-white p-6">
            <h2 className="font-display text-2xl font-semibold text-[#101B19]">
              {lang === 'uz' ? 'Buyurtma xulosasi' : lang === 'ru' ? 'Итог заказа' : 'Order Summary'}
            </h2>
            <div className="mt-4 max-h-64 space-y-3 overflow-y-auto border-b border-[#123C2D]/10 pb-4 text-sm">
              {calculation.items.map((item) => (
                <div key={item.productId} className="flex justify-between gap-3">
                  <span className="text-[#101B19]/85">
                    {item.name[lang]} × {item.quantity}
                  </span>
                  <span className="shrink-0 font-mono tabular-nums">{formatUZS(item.lineTotal, lang)}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-[#101B19]/75">
                <span>{lang === 'uz' ? 'Mahsulotlar' : lang === 'ru' ? 'Товары' : 'Subtotal'}</span>
                <span className="font-mono tabular-nums">{formatUZS(calculation.subtotal, lang)}</span>
              </div>
              {calculation.couponDiscount > 0 && (
                <div className="flex justify-between text-[#B32632]">
                  <span>{calculation.couponCode}</span>
                  <span className="font-mono tabular-nums">-{formatUZS(calculation.couponDiscount, lang)}</span>
                </div>
              )}
              {calculation.giftWrapFee > 0 && (
                <div className="flex justify-between text-[#101B19]/75">
                  <span>{lang === 'uz' ? 'Bayram o‘rashi' : lang === 'ru' ? 'Упаковка' : 'Gift Wrap'}</span>
                  <span className="font-mono tabular-nums">{formatUZS(calculation.giftWrapFee, lang)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#101B19]/75">
                <span>{lang === 'uz' ? 'Yetkazib berish' : lang === 'ru' ? 'Доставка' : 'Delivery'}</span>
                <span className="font-mono tabular-nums">
                  {calculation.deliveryFee === 0
                    ? lang === 'uz'
                      ? 'Bepul'
                      : lang === 'ru'
                        ? 'Бесплатно'
                        : 'Free'
                    : formatUZS(calculation.deliveryFee, lang)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#123C2D]/12 pt-3 text-lg font-bold text-[#101B19]">
                <span>{lang === 'uz' ? 'Jami' : lang === 'ru' ? 'Итого' : 'Total'}</span>
                <span className="font-mono tabular-nums">{formatUZS(calculation.grandTotal, lang)}</span>
              </div>
              <p className="text-xs font-medium text-[#123C2D]">
                +{calculation.estimatedPoints} pts → {lang === 'uz' ? 'Archa o‘yini' : lang === 'ru' ? 'Игра Ёлка' : 'Tree Rewards'}
              </p>
            </div>

            {error && (
              <p className="mt-4 border border-[#B32632]/30 bg-[#B32632]/10 p-3 text-xs font-semibold text-[#B32632]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 w-full bg-[#B32632] py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#941D28] disabled:opacity-50"
            >
              {submitting ? labels.processing : labels.placeOrder}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
