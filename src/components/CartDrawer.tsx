import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { CartCalculation, Language } from '../types/ecommerce';
import { formatUZS } from '../utils/commerce';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  calculation: CartCalculation;
  couponInput: string;
  couponError: string | null;
  giftWrapSelected: boolean;
  onUpdateQty: (productId: string, qty: number) => void;
  onRemoveItem: (productId: string) => void;
  onApplyCoupon: (code: string) => void;
  onToggleGiftWrap: (checked: boolean) => void;
  onClearCart: () => void;
  onCheckout: () => void;
  onBrowseCatalog: () => void;
  labels: {
    title: string;
    emptyTitle: string;
    emptyDesc: string;
    continueShopping: string;
    subtotal: string;
    productSavings: string;
    couponLabel: string;
    couponPlaceholder: string;
    applyCoupon: string;
    couponApplied: string;
    couponInvalid: string;
    giftWrap: string;
    delivery: string;
    free: string;
    total: string;
    estimatedPoints: string;
    checkoutBtn: string;
    clearCart: string;
    remove: string;
  };
}

export function CartDrawer({
  open,
  onClose,
  lang,
  calculation,
  couponInput,
  couponError,
  giftWrapSelected,
  onUpdateQty,
  onRemoveItem,
  onApplyCoupon,
  onToggleGiftWrap,
  onClearCart,
  onCheckout,
  onBrowseCatalog,
  labels,
}: CartDrawerProps) {
  const [draftCoupon, setDraftCoupon] = useState(couponInput);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#101B19]/60 backdrop-blur-xs" role="dialog" aria-modal="true" aria-label={labels.title}>
      <div className="flex h-full w-full max-w-md flex-col bg-[#FFF8EC] text-[#101B19] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#123C2D]/15 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#123C2D]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-[#101B19]">{labels.title}</h2>
            <span className="font-mono text-sm text-[#123C2D]/70 tabular-nums">({calculation.itemCount})</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="flex h-10 w-10 items-center justify-center text-[#101B19]/70 hover:bg-[#123C2D]/8 hover:text-[#101B19]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {calculation.items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center border border-[#123C2D]/15 bg-white text-[#123C2D]">
              <ShoppingBag className="h-7 w-7" aria-hidden="true" />
            </div>
            <h3 className="mt-5 font-display text-2xl font-semibold text-[#101B19]">{labels.emptyTitle}</h3>
            <p className="mt-2 text-sm text-[#101B19]/70">{labels.emptyDesc}</p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBrowseCatalog();
              }}
              className="mt-6 bg-[#123C2D] px-6 py-3 text-sm font-semibold text-[#FFF8EC] hover:bg-[#0D2C21]"
            >
              {labels.continueShopping}
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
              {calculation.items.map((item) => (
                <div key={item.productId} className="flex gap-4 border-b border-[#123C2D]/10 pb-4">
                  <img
                    src={item.image}
                    alt={item.name[lang]}
                    referrerPolicy="no-referrer"
                    className="h-20 w-24 shrink-0 bg-[#F5EFE4] object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold leading-snug text-[#101B19]">{item.name[lang]}</p>
                        <p className="mt-0.5 font-mono text-xs text-[#101B19]/65 tabular-nums">
                          {formatUZS(item.unitPrice, lang)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId)}
                        aria-label={`${labels.remove} ${item.name[lang]}`}
                        className="p-1.5 text-[#101B19]/50 hover:text-[#B32632]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#123C2D]/20 bg-white">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.productId, item.quantity - 1)}
                          aria-label={`Decrease quantity for ${item.name[lang]}`}
                          className="flex h-8 w-8 items-center justify-center hover:bg-[#123C2D]/10"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.productId, Math.min(item.stock, item.quantity + 1))}
                          aria-label={`Increase quantity for ${item.name[lang]}`}
                          className="flex h-8 w-8 items-center justify-center hover:bg-[#123C2D]/10"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="font-mono text-sm font-semibold text-[#101B19] tabular-nums">
                        {formatUZS(item.lineTotal, lang)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              <div className="border-t border-[#123C2D]/10 pt-3">
                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#101B19]">
                  <input
                    type="checkbox"
                    checked={giftWrapSelected}
                    onChange={(e) => onToggleGiftWrap(e.target.checked)}
                    className="h-4 w-4 accent-[#123C2D]"
                  />
                  <span>{labels.giftWrap}</span>
                </label>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onApplyCoupon(draftCoupon);
                }}
                className="space-y-2 pt-2"
              >
                <label htmlFor="cart-coupon-input" className="block text-xs font-medium text-[#101B19]/75">
                  {labels.couponLabel}
                </label>
                <div className="flex gap-2">
                  <input
                    id="cart-coupon-input"
                    type="text"
                    value={draftCoupon}
                    onChange={(e) => setDraftCoupon(e.target.value)}
                    placeholder={labels.couponPlaceholder}
                    className="flex-1 border border-[#123C2D]/20 bg-white px-3 py-2 text-sm uppercase focus:border-[#123C2D] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-[#123C2D] px-4 py-2 text-xs font-semibold text-[#FFF8EC] hover:bg-[#0D2C21]"
                  >
                    {labels.applyCoupon}
                  </button>
                </div>
                {calculation.couponCode && (
                  <p className="text-xs font-medium text-[#123C2D]">
                    {labels.couponApplied}: {calculation.couponCode} (-{formatUZS(calculation.couponDiscount, lang)})
                  </p>
                )}
                {couponError && <p className="text-xs font-medium text-[#B32632]">{labels.couponInvalid}</p>}
              </form>
            </div>

            <div className="border-t border-[#123C2D]/15 bg-white px-6 py-4 space-y-2 text-sm">
              <div className="flex justify-between text-[#101B19]/75">
                <span>{labels.subtotal}</span>
                <span className="font-mono tabular-nums">{formatUZS(calculation.subtotal, lang)}</span>
              </div>
              {calculation.productDiscountTotal > 0 && (
                <div className="flex justify-between text-[#123C2D]">
                  <span>{labels.productSavings}</span>
                  <span className="font-mono tabular-nums">-{formatUZS(calculation.productDiscountTotal, lang)}</span>
                </div>
              )}
              {calculation.couponDiscount > 0 && (
                <div className="flex justify-between text-[#B32632]">
                  <span>{calculation.couponCode}</span>
                  <span className="font-mono tabular-nums">-{formatUZS(calculation.couponDiscount, lang)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#101B19]/75">
                <span>{labels.delivery}</span>
                <span className="font-mono tabular-nums">
                  {calculation.deliveryFee === 0 ? labels.free : formatUZS(calculation.deliveryFee, lang)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#123C2D]/10 pt-2 text-base font-bold text-[#101B19]">
                <span>{labels.total}</span>
                <span className="font-mono tabular-nums">{formatUZS(calculation.grandTotal, lang)}</span>
              </div>
              <p className="text-xs text-[#123C2D] font-medium">
                +{calculation.estimatedPoints} pts · {labels.estimatedPoints}
              </p>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClearCart}
                  className="border border-[#123C2D]/20 px-4 py-3 text-xs font-semibold text-[#101B19]/80 hover:bg-[#123C2D]/5"
                >
                  {labels.clearCart}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onCheckout();
                  }}
                  className="flex-1 bg-[#B32632] px-5 py-3 text-sm font-semibold text-white hover:bg-[#941D28]"
                >
                  {labels.checkoutBtn}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
