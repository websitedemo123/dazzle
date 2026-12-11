import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';

interface ShopViewProps {
  initialCategory?: string;
  initialBrand?: string;
  initialSearch?: string;
  initialFilterType?: 'new' | 'hot' | 'all';
}

export function ShopView({
  initialCategory,
  initialBrand,
  initialSearch,
  initialFilterType,
}: ShopViewProps) {
  const { navigate, products, categories } = useStore();

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory ?? '');
  const [selectedBrand, setSelectedBrand] = useState<string>(initialBrand ?? '');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [appliedMin, setAppliedMin] = useState<number>(0);
  const [appliedMax, setAppliedMax] = useState<number>(Infinity);
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc' | 'savings'>('default');
  const [limitCount, setLimitCount] = useState<number>(16);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setSelectedCategory(initialCategory ?? '');
    setSelectedBrand(initialBrand ?? '');
  }, [initialCategory, initialBrand]);

  const activeCategoryObj = categories.find(
    (c) => c.name.toLowerCase() === selectedCategory.toLowerCase(),
  );

  const brandChips = useMemo(() => {
    if (activeCategoryObj) {
      return activeCategoryObj.subBrands;
    }
    const set = new Set<string>();
    products.forEach((p) => set.add(p.brand));
    return Array.from(set);
  }, [activeCategoryObj, products]);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (initialFilterType === 'hot') {
      list = list.filter((p) => p.isHotDeal);
    } else if (initialFilterType === 'new') {
      list = list.filter((p) => p.isNewArrival);
    }

    if (initialSearch) {
      const q = initialSearch.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q),
      );
    }

    if (selectedCategory) {
      list = list.filter((p) => p.category.toLowerCase() === selectedCategory.toLowerCase());
    }

    if (selectedBrand) {
      const sb = selectedBrand.toLowerCase();
      list = list.filter(
        (p) =>
          p.brand.toLowerCase() === sb ||
          (p.subBrand && p.subBrand.toLowerCase() === sb) ||
          p.name.toLowerCase().includes(sb.split(' ')[0]),
      );
    }

    list = list.filter((p) => p.price >= appliedMin && p.price <= appliedMax);

    if (sortBy === 'price_asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'savings') {
      list.sort((a, b) => (b.regularPrice - b.price) - (a.regularPrice - a.price));
    }

    return list;
  }, [
    products,
    initialFilterType,
    initialSearch,
    selectedCategory,
    selectedBrand,
    appliedMin,
    appliedMax,
    sortBy,
  ]);

  const visibleProducts = filteredProducts.slice(0, limitCount);

  const applyBudgetFilter = () => {
    const min = Number(minPrice);
    const max = Number(maxPrice);
    setAppliedMin(Number.isFinite(min) && min > 0 ? min : 0);
    setAppliedMax(Number.isFinite(max) && max > 0 ? max : Infinity);
  };

  const resetAllFilters = () => {
    setSelectedCategory('');
    setSelectedBrand('');
    setMinPrice('');
    setMaxPrice('');
    setAppliedMin(0);
    setAppliedMax(Infinity);
    navigate({ page: 'shop' });
  };

  const sidebarContent = (
    <div className="space-y-4">
      {/* Budgets */}
      <div className="bg-white border border-[#EAE5DC] rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#F2EFE9]">
          <span className="text-sm font-bold text-[#17130E]">Budgets</span>
          <ChevronDown className="w-4 h-4 text-[#7D7466]" />
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <label className="block text-[10px] text-[#7D7466] mb-1">Minimum</label>
            <input
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="৳0"
              className="w-full h-9 px-2.5 rounded-lg border border-[#E2DDD4] text-xs font-mono focus:outline-none focus:border-[#9A6F22]"
            />
          </div>
          <span className="text-[#8C7F6D] mt-4">–</span>
          <div className="flex-1">
            <label className="block text-[10px] text-[#7D7466] mb-1">Maximum</label>
            <input
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Any"
              className="w-full h-9 px-2.5 rounded-lg border border-[#E2DDD4] text-xs font-mono focus:outline-none focus:border-[#9A6F22]"
            />
          </div>
          <button
            type="button"
            onClick={applyBudgetFilter}
            aria-label="Apply budget range"
            className="mt-4 w-9 h-9 rounded-lg bg-[#6B4A1E] hover:bg-[#140D05] text-white flex items-center justify-center shrink-0 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Category Tree */}
      <div className="bg-white border border-[#EAE5DC] rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#F2EFE9]">
          <span className="text-sm font-bold text-[#17130E]">Category</span>
          {(selectedCategory || selectedBrand || appliedMin > 0 || appliedMax < Infinity) && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-[11px] font-semibold text-[#C83E2B] hover:underline"
            >
              Reset
            </button>
          )}
        </div>
        <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
          {categories.map((cat) => {
            const catChecked = selectedCategory.toLowerCase() === cat.name.toLowerCase();
            return (
              <div key={cat.id} className="space-y-1.5">
                <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-[#17130E]">
                  <input
                    type="checkbox"
                    checked={catChecked}
                    onChange={() => {
                      setSelectedCategory(catChecked ? '' : cat.name);
                      setSelectedBrand('');
                    }}
                    className="rounded border-[#C8BFB0] accent-[#6B4A1E]"
                  />
                  <span>{cat.name}</span>
                </label>
                <div className="pl-5 space-y-1">
                  {cat.subBrands.slice(0, 6).map((sb) => {
                    const sbChecked = selectedBrand.toLowerCase() === sb.toLowerCase();
                    return (
                      <label
                        key={sb}
                        className="flex items-center gap-2 cursor-pointer text-xs text-[#6B6153] hover:text-[#17130E]"
                      >
                        <input
                          type="checkbox"
                          checked={sbChecked}
                          onChange={() => {
                            if (sbChecked) {
                              setSelectedBrand('');
                            } else {
                              setSelectedCategory(cat.name);
                              setSelectedBrand(sb);
                            }
                          }}
                          className="rounded border-[#D5CEC2] accent-[#6B4A1E]"
                        />
                        <span>{sb}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <main className="max-w-[1320px] mx-auto px-4 lg:px-6 pt-5 pb-20">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-[#7D7466] mb-4">
        <button type="button" onClick={() => navigate({ page: 'home' })} className="hover:text-[#140D05]">
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <button type="button" onClick={resetAllFilters} className="hover:text-[#140D05]">
          {selectedCategory ? 'Categories' : 'Shop'}
        </button>
        {selectedCategory && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-[#17130E]">{selectedCategory}</span>
          </>
        )}
      </nav>

      {/* Brand Interactive Filter Row */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-5">
        <button
          type="button"
          onClick={() => setSelectedBrand('')}
          className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
            !selectedBrand
              ? 'bg-[#6B4A1E] border-[#6B4A1E] text-white'
              : 'bg-white border-[#E4DFD6] text-[#3B3328] hover:border-[#6B4A1E]'
          }`}
        >
          All
        </button>
        {brandChips.map((brandName) => (
          <button
            key={brandName}
            type="button"
            onClick={() => setSelectedBrand(selectedBrand === brandName ? '' : brandName)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              selectedBrand.toLowerCase() === brandName.toLowerCase()
                ? 'bg-[#6B4A1E] border-[#6B4A1E] text-white'
                : 'bg-white border-[#E4DFD6] text-[#3B3328] hover:border-[#6B4A1E]'
            }`}
          >
            {brandName}
          </button>
        ))}
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-28">{sidebarContent}</aside>

        {/* Product Listing Column */}
        <div className="lg:col-span-9">
          {/* Header Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#17130E]">
                {initialSearch
                  ? `Search: "${initialSearch}"`
                  : selectedCategory
                    ? selectedCategory
                    : initialFilterType === 'new'
                      ? 'New Arrivals'
                      : 'Shop'}
              </h1>
              <p className="text-xs text-[#7D7466] tabular-nums">
                {filteredProducts.length} products found
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden h-9 px-3.5 rounded-xl bg-white border border-[#E2DDD4] text-xs font-semibold text-[#17130E] flex items-center gap-1.5"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters</span>
              </button>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                aria-label="Sort products"
                className="h-9 px-3 rounded-xl bg-white border border-[#E2DDD4] text-xs font-medium text-[#17130E] focus:outline-none"
              >
                <option value="default">Default</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="savings">Biggest Savings</option>
              </select>

              <select
                value={limitCount}
                onChange={(e) => setLimitCount(Number(e.target.value))}
                aria-label="Products per page"
                className="h-9 px-3 rounded-xl bg-white border border-[#E2DDD4] text-xs font-mono font-medium text-[#17130E] focus:outline-none"
              >
                <option value={12}>12</option>
                <option value={16}>16</option>
                <option value={32}>32</option>
              </select>
            </div>
          </div>

          {visibleProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-5">
              {visibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-[#EAE5DC] rounded-2xl p-12 text-center">
              <p className="font-display text-lg font-semibold text-[#17130E] mb-2">
                No products match your selected filters
              </p>
              <p className="text-sm text-[#7D7466] mb-5">
                Try clearing your budget range or choosing another category.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-5 py-2.5 rounded-xl bg-[#140D05] text-white text-xs font-semibold"
              >
                Show All Products
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative z-10 w-[85%] max-w-[340px] bg-[#F8F7F4] h-full p-4 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <span className="font-display text-base font-bold text-[#17130E]">Filters</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-8 h-8 rounded-lg bg-white border border-[#E2DDD4] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {sidebarContent}
          </div>
        </div>
      )}
    </main>
  );
}
