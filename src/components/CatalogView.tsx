import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Category, Language, Product } from '../types/ecommerce';
import { ProductCard } from './ProductCard';

interface CatalogViewProps {
  lang: Language;
  categories: Category[];
  initialCategory?: string;
  initialSearch?: string;
  wishlistIds: string[];
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  labels: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allCategories: string;
    onlyDiscount: string;
    inStockOnly: string;
    minRating: string;
    sortLabel: string;
    sortFeatured: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    sortRating: string;
    sortBestseller: string;
    showing: string;
    outOfStock: string;
    inStock: string;
    addToCart: string;
    wishlist: string;
    wishlisted: string;
    noResults: string;
    resetFilters: string;
    prevPage: string;
    nextPage: string;
  };
}

export function CatalogView({
  lang,
  categories,
  initialCategory = 'all',
  initialSearch = '',
  wishlistIds,
  onOpenProduct,
  onAddToCart,
  onToggleWishlist,
  labels,
}: CatalogViewProps) {
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [onlyDiscount, setOnlyDiscount] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [maxPrice, setMaxPrice] = useState(6_000_000);
  const [sort, setSort] = useState('featured');
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCategory(initialCategory);
    setPage(1);
  }, [initialCategory]);

  useEffect(() => {
    setSearch(initialSearch);
    setPage(1);
  }, [initialSearch]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams({
      q: search,
      category,
      discount: String(onlyDiscount),
      inStock: String(inStockOnly),
      minRating: String(minRating),
      maxPrice: String(maxPrice),
      sort,
      page: String(page),
      limit: '24',
    });

    fetch(`/api/products?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setItems(data.items || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, onlyDiscount, inStockOnly, minRating, maxPrice, sort, page]);

  const resetAll = () => {
    setSearch('');
    setCategory('all');
    setOnlyDiscount(false);
    setInStockOnly(false);
    setMinRating(0);
    setMaxPrice(6_000_000);
    setSort('featured');
    setPage(1);
  };

  return (
    <section className="mx-auto max-w-7xl px-6 py-10">
      <div className="flex flex-col justify-between gap-4 border-b border-[#123C2D]/15 pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-4xl font-bold text-[#101B19]">{labels.title}</h1>
          <p className="mt-1.5 text-sm text-[#101B19]/70">{labels.subtitle}</p>
        </div>
        <p className="font-mono text-sm text-[#123C2D] tabular-nums" data-testid="catalog-count">
          {labels.showing}: {total.toLocaleString()}
        </p>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="mt-6 grid grid-cols-1 gap-4 border border-[#123C2D]/12 bg-white p-4 lg:grid-cols-12">
        <div className="relative lg:col-span-4">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#101B19]/45" aria-hidden="true" />
          <label htmlFor="catalog-search" className="sr-only">
            {labels.searchPlaceholder}
          </label>
          <input
            id="catalog-search"
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={labels.searchPlaceholder}
            className="w-full border border-[#123C2D]/20 bg-[#FFF8EC]/40 py-2.5 pl-9 pr-3 text-sm focus:border-[#123C2D] focus:outline-none"
          />
        </div>

        <div className="lg:col-span-3">
          <label htmlFor="catalog-category" className="sr-only">
            {labels.allCategories}
          </label>
          <select
            id="catalog-category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="w-full border border-[#123C2D]/20 bg-white px-3 py-2.5 text-sm focus:border-[#123C2D] focus:outline-none"
          >
            <option value="all">{labels.allCategories}</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat[lang]}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-3">
          <label htmlFor="catalog-sort" className="sr-only">
            {labels.sortLabel}
          </label>
          <select
            id="catalog-sort"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="w-full border border-[#123C2D]/20 bg-white px-3 py-2.5 text-sm focus:border-[#123C2D] focus:outline-none"
          >
            <option value="featured">{labels.sortFeatured}</option>
            <option value="bestseller">{labels.sortBestseller}</option>
            <option value="price_asc">{labels.sortPriceAsc}</option>
            <option value="price_desc">{labels.sortPriceDesc}</option>
            <option value="rating">{labels.sortRating}</option>
          </select>
        </div>

        <div className="flex items-center gap-4 lg:col-span-2">
          <label htmlFor="catalog-rating" className="sr-only">
            {labels.minRating}
          </label>
          <select
            id="catalog-rating"
            value={minRating}
            onChange={(e) => {
              setMinRating(Number(e.target.value));
              setPage(1);
            }}
            className="w-full border border-[#123C2D]/20 bg-white px-3 py-2.5 text-sm focus:border-[#123C2D] focus:outline-none"
          >
            <option value={0}>{labels.minRating}: 0+</option>
            <option value={4.5}>{labels.minRating}: 4.5+</option>
            <option value={4.8}>{labels.minRating}: 4.8+</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#123C2D]/10 pt-3 lg:col-span-12">
          <div className="flex flex-wrap items-center gap-5 text-sm">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={onlyDiscount}
                onChange={(e) => {
                  setOnlyDiscount(e.target.checked);
                  setPage(1);
                }}
                className="h-4 w-4 accent-[#B32632]"
              />
              <span>{labels.onlyDiscount}</span>
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => {
                  setInStockOnly(e.target.checked);
                  setPage(1);
                }}
                className="h-4 w-4 accent-[#123C2D]"
              />
              <span>{labels.inStockOnly}</span>
            </label>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <label htmlFor="price-range" className="font-mono tabular-nums text-[#101B19]/75">
              Max: {(maxPrice / 1_000_000).toFixed(1)}M
            </label>
            <input
              id="price-range"
              type="range"
              min={200_000}
              max={6_000_000}
              step={200_000}
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(Number(e.target.value));
                setPage(1);
              }}
              className="w-36 accent-[#123C2D]"
            />
            <button
              type="button"
              onClick={resetAll}
              className="text-xs font-semibold text-[#B32632] hover:underline"
            >
              {labels.resetFilters}
            </button>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-80 animate-pulse border border-[#123C2D]/10 bg-white/70" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-12 border border-[#123C2D]/15 bg-white p-12 text-center">
          <p className="text-base text-[#101B19]/75">{labels.noResults}</p>
          <button
            type="button"
            onClick={resetAll}
            className="mt-4 bg-[#123C2D] px-5 py-2.5 text-sm font-semibold text-[#FFF8EC]"
          >
            {labels.resetFilters}
          </button>
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((prod) => (
              <ProductCard
                key={prod.id}
                product={prod}
                lang={lang}
                isWishlisted={wishlistIds.includes(prod.id)}
                onOpenProduct={onOpenProduct}
                onAddToCart={onAddToCart}
                onToggleWishlist={onToggleWishlist}
                labels={labels}
              />
            ))}
          </div>

          {/* Pagination */}
          <div className="mt-10 flex items-center justify-between border-t border-[#123C2D]/15 pt-6">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="border border-[#123C2D]/20 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40"
            >
              {labels.prevPage}
            </button>

            <span className="font-mono text-sm tabular-nums text-[#101B19]/80">
              {page} / {totalPages}
            </span>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="border border-[#123C2D]/20 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40"
            >
              {labels.nextPage}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
