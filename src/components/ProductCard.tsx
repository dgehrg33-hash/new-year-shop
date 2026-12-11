import { useState } from 'react';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import type { Language, Product } from '../types/ecommerce';
import { formatUZS, getEffectiveUnitPrice } from '../utils/commerce';

interface ProductCardProps {
  product: Product;
  lang: Language;
  isWishlisted: boolean;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  labels: {
    addToCart: string;
    outOfStock: string;
    wishlist: string;
    wishlisted: string;
  };
}

export function ProductCard({
  product,
  lang,
  isWishlisted,
  onOpenProduct,
  onAddToCart,
  onToggleWishlist,
  labels,
}: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const effectivePrice = getEffectiveUnitPrice(product);
  const hasDiscount = effectivePrice < product.price;
  const inStock = product.stock > 0;

  return (
    <article className="group flex flex-col justify-between bg-white border border-[#123C2D]/12 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div>
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5EFE4]">
          <button
            type="button"
            onClick={() => onOpenProduct(product)}
            className="block h-full w-full text-left focus-visible:outline-2 focus-visible:outline-[#123C2D]"
            aria-label={product.name[lang]}
          >
            {!imgError && product.images[0] ? (
              <img
                src={product.images[0]}
                alt={product.name[lang]}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#123C2D] to-[#101B19] p-4 text-center text-[#FFF8EC]">
                <span className="font-display text-lg font-semibold">{product.name[lang]}</span>
                <span className="mt-1 text-xs text-[#D4AF37]">{product.sku}</span>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            aria-label={`${isWishlisted ? labels.wishlisted : labels.wishlist}: ${product.name[lang]}`}
            className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center bg-white/90 text-[#123C2D] shadow-sm transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-[#123C2D]"
          >
            <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-[#B32632] text-[#B32632]' : ''}`} />
          </button>
        </div>

        <div className="p-4 pb-2">
          <div className="flex items-center gap-2 text-xs text-[#123C2D]/70">
            <span className="truncate">{product.categoryName[lang]}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-mono tabular-nums">
              <Star className="h-3 w-3 fill-[#D4AF37] text-[#D4AF37]" aria-hidden="true" />
              {product.rating.toFixed(1)}
            </span>
            {hasDiscount && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#B32632]">-{product.discountPercent}%</span>
              </>
            )}
          </div>

          <h3 className="mt-1.5 line-clamp-2 min-h-[2.75rem] text-base font-semibold leading-snug text-[#101B19]">
            <button
              type="button"
              onClick={() => onOpenProduct(product)}
              className="text-left hover:text-[#123C2D] hover:underline focus-visible:outline-2 focus-visible:outline-[#123C2D]"
            >
              {product.name[lang]}
            </button>
          </h3>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-[#123C2D]/8 px-4 py-3">
        <div className="flex flex-col font-mono tabular-nums">
          <span className="text-[15px] font-semibold text-[#101B19]">{formatUZS(effectivePrice, lang)}</span>
          {hasDiscount && (
            <span className="text-xs text-[#101B19]/45 line-through">{formatUZS(product.price, lang)}</span>
          )}
        </div>

        <button
          type="button"
          disabled={!inStock}
          onClick={() => onAddToCart(product)}
          className={`inline-flex shrink-0 items-center gap-1.5 px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[#123C2D] ${
            inStock
              ? 'bg-[#123C2D] text-[#FFF8EC] hover:bg-[#0D2C21]'
              : 'cursor-not-allowed bg-[#101B19]/10 text-[#101B19]/45'
          }`}
        >
          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{inStock ? labels.addToCart : labels.outOfStock}</span>
        </button>
      </div>
    </article>
  );
}
