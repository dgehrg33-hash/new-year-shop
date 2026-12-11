import { ArrowLeft, Check, Heart, Minus, Plus, ShoppingBag, Star, Truck, ZoomIn } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Language, Product, ReviewItem } from '../types/ecommerce';
import { formatUZS, getEffectiveUnitPrice } from '../utils/commerce';
import { ProductCard } from './ProductCard';

interface ProductDetailViewProps {
  productId: string;
  lang: Language;
  wishlistIds: string[];
  recentlyViewed: Product[];
  onBack: () => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product, qty: number) => void;
  onBuyNow: (product: Product, qty: number) => void;
  onToggleWishlist: (productId: string) => void;
  labels: {
    backToCatalog: string;
    sku: string;
    reviews: string;
    specs: string;
    quantity: string;
    addToCart: string;
    buyNow: string;
    deliveryInfo: string;
    deliveryDesc: string;
    related: string;
    recentlyViewed: string;
    zoomHint: string;
    writeReview: string;
    reviewAuthor: string;
    reviewComment: string;
    submitReview: string;
    inStock: string;
    outOfStock: string;
    wishlist: string;
    wishlisted: string;
  };
}

export function ProductDetailView({
  productId,
  lang,
  wishlistIds,
  recentlyViewed,
  onBack,
  onOpenProduct,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  labels,
}: ProductDetailViewProps) {
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [activeImage, setActiveImage] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewStatus, setReviewStatus] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setActiveImage(0);
    setZoomed(false);
    setQty(1);
    fetch(`/api/products/${encodeURIComponent(productId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setProduct(data.product);
        setRelated(data.related || []);
        setReviews(data.reviews || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productId]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setReviewStatus(null);
    const res = await fetch(`/api/products/${encodeURIComponent(product.id)}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        authorName: reviewAuthor,
        rating: reviewRating,
        comment: reviewComment,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setReviews((prev) => [data.review, ...prev]);
      setReviewAuthor('');
      setReviewComment('');
      setReviewStatus('OK');
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="h-96 animate-pulse bg-white/80" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-16 text-center">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-sm font-semibold text-[#123C2D]">
          <ArrowLeft className="h-4 w-4" />
          {labels.backToCatalog}
        </button>
      </div>
    );
  }

  const effectivePrice = getEffectiveUnitPrice(product);
  const hasDiscount = effectivePrice < product.price;
  const inStock = product.stock > 0;
  const isWishlisted = wishlistIds.includes(product.id);

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#123C2D] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>{labels.backToCatalog}</span>
      </button>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Sticky Gallery Left */}
        <div className="lg:col-span-7">
          <div className="relative aspect-[4/3] overflow-hidden border border-[#123C2D]/12 bg-[#F5EFE4]">
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              aria-label={labels.zoomHint}
              className="h-full w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-[#123C2D]"
            >
              <img
                src={product.images[activeImage] || product.images[0]}
                alt={product.name[lang]}
                referrerPolicy="no-referrer"
                className={`h-full w-full object-cover transition-transform duration-300 ${
                  zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
                }`}
              />
            </button>
            <div className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 bg-[#101B19]/75 px-3 py-1.5 text-xs text-[#FFF8EC]">
              <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{labels.zoomHint}</span>
            </div>
          </div>

          <div className="mt-3 flex gap-3">
            {product.images.map((img, i) => (
              <button
                key={`${img}-${i}`}
                type="button"
                onClick={() => setActiveImage(i)}
                className={`h-20 w-24 overflow-hidden border-2 transition-colors ${
                  activeImage === i ? 'border-[#123C2D]' : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img src={img} alt={`${product.name[lang]} ${i + 1}`} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Sticky Purchase Module Right */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 border border-[#123C2D]/12 bg-white p-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#123C2D]/75">
              <span>{product.categoryName[lang]}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{labels.sku}: {product.sku}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                <Star className="h-3.5 w-3.5 fill-[#D4AF37] text-[#D4AF37]" aria-hidden="true" />
                {product.rating.toFixed(1)} ({product.reviewCount} {labels.reviews})
              </span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold leading-tight text-[#101B19]">
              {product.name[lang]}
            </h1>

            <div className="mt-4 flex items-baseline gap-3 font-mono tabular-nums">
              <span className="text-2xl font-bold text-[#101B19]">{formatUZS(effectivePrice, lang)}</span>
              {hasDiscount && (
                <span className="text-sm text-[#101B19]/45 line-through">{formatUZS(product.price, lang)}</span>
              )}
              {hasDiscount && (
                <span className="text-xs font-bold text-[#B32632]">-{product.discountPercent}%</span>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#101B19]/80">{product.description[lang]}</p>

            <div className="mt-4 flex items-center gap-2 text-xs font-semibold">
              <Check className={`h-4 w-4 ${inStock ? 'text-[#123C2D]' : 'text-[#B32632]'}`} aria-hidden="true" />
              <span className={inStock ? 'text-[#123C2D]' : 'text-[#B32632]'}>
                {inStock ? `${labels.inStock} (${product.stock})` : labels.outOfStock}
              </span>
            </div>

            <div className="mt-6 flex items-center gap-4">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#101B19]/70">{labels.quantity}</span>
              <div className="inline-flex items-center border border-[#123C2D]/20">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-10 w-10 items-center justify-center hover:bg-[#123C2D]/10"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center font-mono text-sm font-semibold tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  aria-label="Increase quantity"
                  className="flex h-10 w-10 items-center justify-center hover:bg-[#123C2D]/10"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={!inStock}
                onClick={() => onAddToCart(product, qty)}
                className="flex flex-1 items-center justify-center gap-2 bg-[#123C2D] px-5 py-3.5 text-sm font-semibold text-[#FFF8EC] hover:bg-[#0D2C21] disabled:opacity-40"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>{labels.addToCart}</span>
              </button>

              <button
                type="button"
                disabled={!inStock}
                onClick={() => onBuyNow(product, qty)}
                className="flex-1 bg-[#B32632] px-5 py-3.5 text-sm font-semibold text-white hover:bg-[#941D28] disabled:opacity-40"
              >
                {labels.buyNow}
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? labels.wishlisted : labels.wishlist}
                className="flex h-12 w-12 items-center justify-center border border-[#123C2D]/20 hover:bg-[#123C2D]/5"
              >
                <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-[#B32632] text-[#B32632]' : 'text-[#123C2D]'}`} />
              </button>
            </div>

            <div className="mt-6 border-t border-[#123C2D]/10 pt-4">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-[#101B19]/70">{labels.specs}</h2>
              <dl className="mt-2 space-y-1.5 text-sm">
                {Object.entries(product.specs).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b border-[#123C2D]/6 py-1">
                    <dt className="text-[#101B19]/65">{k}</dt>
                    <dd className="font-medium text-[#101B19]">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-5 flex items-start gap-3 bg-[#FFF8EC] p-4 text-xs text-[#101B19]/80">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#123C2D]" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#101B19]">{labels.deliveryInfo}</p>
                <p className="mt-1 leading-relaxed">{labels.deliveryDesc}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-14 border-t border-[#123C2D]/15 pt-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-bold text-[#101B19]">{labels.writeReview}</h2>
            <form onSubmit={handleSubmitReview} className="mt-4 space-y-3 border border-[#123C2D]/12 bg-white p-5">
              <div>
                <label htmlFor="review-author" className="block text-xs font-medium text-[#101B19]/75">
                  {labels.reviewAuthor}
                </label>
                <input
                  id="review-author"
                  type="text"
                  required
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  className="mt-1 w-full border border-[#123C2D]/20 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="review-rating" className="block text-xs font-medium text-[#101B19]/75">
                  Rating
                </label>
                <select
                  id="review-rating"
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="mt-1 w-full border border-[#123C2D]/20 px-3 py-2 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} / 5
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="review-comment" className="block text-xs font-medium text-[#101B19]/75">
                  {labels.reviewComment}
                </label>
                <textarea
                  id="review-comment"
                  required
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="mt-1 w-full border border-[#123C2D]/20 px-3 py-2 text-sm"
                />
              </div>
              <button type="submit" className="bg-[#123C2D] px-5 py-2.5 text-xs font-semibold text-[#FFF8EC]">
                {labels.submitReview}
              </button>
              {reviewStatus && <p className="text-xs font-semibold text-[#123C2D]">✓</p>}
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#101B19]">
              {reviews.length} {labels.reviews}
            </h2>
            {reviews.length === 0 ? (
              <p className="text-sm text-[#101B19]/65">—</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="border border-[#123C2D]/12 bg-white p-4">
                  <div className="flex items-center justify-between text-xs text-[#101B19]/70">
                    <span className="font-semibold text-[#101B19]">{rev.authorName}</span>
                    <span className="font-mono">{rev.rating}/5</span>
                  </div>
                  <p className="mt-2 text-sm text-[#101B19]/85">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-14 border-t border-[#123C2D]/15 pt-10">
          <h2 className="font-display text-2xl font-bold text-[#101B19]">{labels.related}</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                lang={lang}
                isWishlisted={wishlistIds.includes(item.id)}
                onOpenProduct={onOpenProduct}
                onAddToCart={(p) => onAddToCart(p, 1)}
                onToggleWishlist={onToggleWishlist}
                labels={labels}
              />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentlyViewed.filter((r) => r.id !== product.id).length > 0 && (
        <section className="mt-12 border-t border-[#123C2D]/15 pt-10">
          <h2 className="font-display text-2xl font-bold text-[#101B19]">{labels.recentlyViewed}</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recentlyViewed
              .filter((r) => r.id !== product.id)
              .slice(0, 4)
              .map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  lang={lang}
                  isWishlisted={wishlistIds.includes(item.id)}
                  onOpenProduct={onOpenProduct}
                  onAddToCart={(p) => onAddToCart(p, 1)}
                  onToggleWishlist={onToggleWishlist}
                  labels={labels}
                />
              ))}
          </div>
        </section>
      )}
    </div>
  );
}
