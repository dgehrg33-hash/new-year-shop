import { Gift } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Language, Product } from '../types/ecommerce';
import { ProductCard } from './ProductCard';

interface GiftFinderViewProps {
  lang: Language;
  wishlistIds: string[];
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  cardLabels: {
    addToCart: string;
    outOfStock: string;
    wishlist: string;
    wishlisted: string;
  };
}

const RECIPIENT_CATEGORIES: Record<string, string> = {
  children: 'gifts-for-children',
  family: 'gifts-for-family',
  friends: 'gifts-for-friends',
  vip: 'luxury-gift-boxes',
  personalized: 'personalized-gifts',
  decor: 'home-decorations',
};

export function GiftFinderView({
  lang,
  wishlistIds,
  onOpenProduct,
  onAddToCart,
  onToggleWishlist,
  cardLabels,
}: GiftFinderViewProps) {
  const [recipient, setRecipient] = useState<'children' | 'family' | 'friends' | 'vip' | 'personalized' | 'decor'>('family');
  const [maxBudget, setMaxBudget] = useState(1_500_000);
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const cat = RECIPIENT_CATEGORIES[recipient];
    fetch(`/api/products?category=${cat}&maxPrice=${maxBudget}&inStock=true&sort=rating&limit=6`)
      .then((res) => res.json())
      .then((data) => {
        if (active) setResults(data.items || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [recipient, maxBudget]);

  const headings = {
    uz: {
      title: "Aqlli Sovg'a Tanlash Ustasi",
      sub: "Kim uchun va qancha byudjetda izlayotganingizni belgilang — eng yaxshi variantlarni saralab beramiz.",
      who: "Kim uchun?",
      budget: "Maksimal byudjet",
      options: {
        family: 'Oila uchun',
        children: 'Bolalar uchun',
        friends: "Do'stlar uchun",
        vip: 'VIP Qutilar',
        personalized: 'Ismli sovg‘alar',
        decor: 'Uy bezaklari',
      },
    },
    ru: {
      title: 'Умный Подбор Подарков',
      sub: 'Выберите получателя и бюджет — мы мгновенно подберем лучшие новогодние варианты.',
      who: 'Кому подарок?',
      budget: 'Максимальный бюджет',
      options: {
        family: 'Для семьи',
        children: 'Для детей',
        friends: 'Для друзей',
        vip: 'VIP Боксы',
        personalized: 'Именные подарки',
        decor: 'Декор для дома',
      },
    },
    en: {
      title: 'Festive Gift Finder',
      sub: 'Choose your recipient and budget to surface top-rated in-stock New Year gifts.',
      who: 'Who is it for?',
      budget: 'Maximum Budget',
      options: {
        family: 'Family',
        children: 'Children',
        friends: 'Friends',
        vip: 'Luxury VIP Boxes',
        personalized: 'Personalized',
        decor: 'Home Decor',
      },
    },
  }[lang];

  return (
    <section className="mx-auto max-w-7xl px-6 py-10">
      <div className="border border-[#123C2D]/15 bg-[#123C2D] p-8 text-[#FFF8EC]">
        <div className="flex items-center gap-3 text-[#D4AF37]">
          <Gift className="h-5 w-5" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-wider">QorBobo Concierge</span>
        </div>
        <h1 className="mt-2 font-display text-4xl font-bold">{headings.title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#FFF8EC]/80">{headings.sub}</p>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#D4AF37]">{headings.who}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {(Object.keys(headings.options) as (keyof typeof headings.options)[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setRecipient(key)}
                  className={`px-3.5 py-2 text-xs font-semibold transition-colors ${
                    recipient === key
                      ? 'bg-[#D4AF37] text-[#101B19]'
                      : 'border border-[#FFF8EC]/25 text-[#FFF8EC] hover:bg-[#FFF8EC]/10'
                  }`}
                >
                  {headings.options[key]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#D4AF37]">{headings.budget}</p>
            <div className="mt-2 flex flex-wrap gap-2 font-mono">
              {[350_000, 800_000, 1_500_000, 3_000_000, 5_500_000].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setMaxBudget(val)}
                  className={`px-3.5 py-2 text-xs font-semibold tabular-nums transition-colors ${
                    maxBudget === val
                      ? 'bg-[#D4AF37] text-[#101B19]'
                      : 'border border-[#FFF8EC]/25 text-[#FFF8EC] hover:bg-[#FFF8EC]/10'
                  }`}
                >
                  ≤ {(val / 1_000_000).toFixed(2).replace(/\.00$/, '')}M
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-80 animate-pulse bg-white/70" />
          ))}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((prod) => (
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
        </div>
      )}
    </section>
  );
}
