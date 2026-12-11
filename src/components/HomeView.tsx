import { useState } from 'react';
import {
  ArrowRight,
  Cpu,
  Headphones,
  Laptop,
  MessageCircle,
  Phone,
  Plug,
  Smartphone,
  Tablet,
  Tv,
  Watch,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';

function CategoryIcon({ iconKey }: { iconKey: string }) {
  const cls = 'w-6 h-6 text-[#2B2113]';
  switch (iconKey) {
    case 'smartphone':
      return <Smartphone className={cls} />;
    case 'tablet':
      return <Tablet className={cls} />;
    case 'laptop':
      return <Laptop className={cls} />;
    case 'watch':
      return <Watch className={cls} />;
    case 'headphones':
      return <Headphones className={cls} />;
    case 'tv':
      return <Tv className={cls} />;
    case 'plug':
      return <Plug className={cls} />;
    default:
      return <Cpu className={cls} />;
  }
}

export function HomeView() {
  const { navigate, sliders, categories, products, settings, showToast } = useStore();
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [arrivalTab, setArrivalTab] = useState<'newest' | 'best_value' | 'hot_deals'>('newest');

  const primarySlide = sliders[activeSlideIdx % Math.max(1, sliders.length)] ?? sliders[0];
  const secondarySlide = sliders[(activeSlideIdx + 1) % Math.max(1, sliders.length)] ?? sliders[1] ?? sliders[0];

  const arrivalProducts = [...products]
    .filter((p) => {
      if (arrivalTab === 'hot_deals') return p.isHotDeal;
      if (arrivalTab === 'best_value') return p.regularPrice - p.price >= 5000;
      return p.isNewArrival || true;
    })
    .sort((a, b) => {
      if (arrivalTab === 'best_value') return (b.regularPrice - b.price) - (a.regularPrice - a.price);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    })
    .slice(0, 8);

  const topSellingProducts = products.filter((p) => p.isTopSelling).slice(0, 4);

  return (
    <main className="pb-16 md:pb-8">
      {/* 1. Dual Hero Banner Section */}
      <section className="max-w-[1320px] mx-auto px-4 lg:px-6 pt-5 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Primary Wide Banner */}
          {primarySlide && (
            <div
              onClick={() =>
                primarySlide.targetProductId
                  ? navigate({ page: 'product', productId: primarySlide.targetProductId })
                  : navigate({ page: 'shop', category: primarySlide.targetCategory })
              }
              className="lg:col-span-7 relative rounded-2xl overflow-hidden bg-[#1A1206] text-white min-h-[250px] sm:min-h-[310px] flex items-center cursor-pointer group border border-[#2F2312]"
            >
              <img
                src={primarySlide.imageSrc}
                alt={primarySlide.title}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-right transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#120C04] via-[#120C04]/85 to-transparent" />
              <div className="relative z-10 p-6 sm:p-9 max-w-[390px]">
                <p className="text-xs sm:text-sm font-medium text-[#E5C585] mb-1.5">{primarySlide.eyebrow}</p>
                <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[#F5DC9F] tracking-tight leading-tight mb-2.5 text-balance">
                  {primarySlide.title}
                </h1>
                <p className="text-xs sm:text-sm text-[#D6CEC2] leading-relaxed mb-5">
                  {primarySlide.subtitle}
                </p>
                <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E8CC91] hover:bg-[#F3DCAB] text-[#140D05] text-xs sm:text-sm font-bold transition-colors">
                  {primarySlide.ctaText}
                </span>
              </div>
            </div>
          )}

          {/* Secondary Side Banner */}
          {secondarySlide && (
            <div
              onClick={() =>
                secondarySlide.targetProductId
                  ? navigate({ page: 'product', productId: secondarySlide.targetProductId })
                  : navigate({ page: 'shop', category: secondarySlide.targetCategory })
              }
              className="lg:col-span-5 relative rounded-2xl overflow-hidden bg-[#191512] text-white min-h-[230px] sm:min-h-[310px] flex items-center cursor-pointer group border border-[#2F271E]"
            >
              <img
                src={secondarySlide.imageSrc}
                alt={secondarySlide.title}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-right transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#14100C] via-[#14100C]/85 to-transparent" />
              <div className="relative z-10 p-6 sm:p-8 max-w-[330px]">
                <p className="text-xs sm:text-sm font-medium text-[#E5C585] mb-1.5">{secondarySlide.eyebrow}</p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#F5DC9F] tracking-tight leading-tight mb-2.5 text-balance">
                  {secondarySlide.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#D6CEC2] leading-relaxed mb-5">
                  {secondarySlide.subtitle}
                </p>
                <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E8CC91] hover:bg-[#F3DCAB] text-[#140D05] text-xs sm:text-sm font-bold transition-colors">
                  {secondarySlide.ctaText}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Carousel Indicators */}
        {sliders.length > 1 && (
          <div className="flex items-center justify-center gap-2 mt-4">
            {sliders.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Show banner ${idx + 1}`}
                onClick={() => setActiveSlideIdx(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === activeSlideIdx % sliders.length ? 'w-7 bg-[#9A6F22]' : 'w-2 bg-[#D6CEC2]'
                }`}
              />
            ))}
          </div>
        )}
      </section>

      {/* 2. Categories Strip */}
      <section className="max-w-[1320px] mx-auto px-4 lg:px-6 py-4">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#17130E]">
            Categories
          </h2>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop' })}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#DED8CE] bg-white hover:bg-[#FAF6EE] text-xs font-semibold text-[#17130E] transition-colors whitespace-nowrap"
          >
            <span>See All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate({ page: 'shop', category: cat.name })}
              className="group bg-white border border-[#ECE8E0] hover:border-[#C9A55A] rounded-2xl p-3.5 flex flex-col items-center justify-center gap-2.5 transition-all hover:-translate-y-0.5 hover:shadow-sm"
            >
              <div className="w-12 h-12 rounded-xl bg-[#F6F3EC] group-hover:bg-[#EFE5D1] flex items-center justify-center transition-colors">
                <CategoryIcon iconKey={cat.iconKey} />
              </div>
              <span className="text-xs font-semibold text-[#231D15] text-center whitespace-nowrap truncate max-w-full">
                {cat.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. New Arrivals Showcase (Warm Gold-Brown Surface matching screenshot) */}
      <section className="mt-4 bg-gradient-to-b from-[#6A481B] to-[#523612] py-10">
        <div className="max-w-[1320px] mx-auto px-4 lg:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-3">
                New Arrivals
              </h2>
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setArrivalTab('newest')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    arrivalTab === 'newest'
                      ? 'bg-[#C69C53] text-white'
                      : 'bg-white text-[#17130E] hover:bg-[#F5EFE4]'
                  }`}
                >
                  Newest
                </button>
                <button
                  type="button"
                  onClick={() => setArrivalTab('best_value')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    arrivalTab === 'best_value'
                      ? 'bg-[#C69C53] text-white'
                      : 'bg-white text-[#17130E] hover:bg-[#F5EFE4]'
                  }`}
                >
                  Best Value
                </button>
                <button
                  type="button"
                  onClick={() => setArrivalTab('hot_deals')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    arrivalTab === 'hot_deals'
                      ? 'bg-[#C69C53] text-white'
                      : 'bg-white text-[#17130E] hover:bg-[#F5EFE4]'
                  }`}
                >
                  Hot Deals
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate({ page: 'shop', filterType: 'new' })}
              className="px-4 py-2 rounded-full bg-white hover:bg-[#F6EFE2] text-[#17130E] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              See All
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {arrivalProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Top Selling Collection */}
      <section className="max-w-[1320px] mx-auto px-4 lg:px-6 pt-10 pb-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="font-display text-2xl font-bold text-[#17130E]">
            Top <span className="text-[#B8893A]">Selling</span>
          </h2>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop' })}
            className="text-xs font-semibold text-[#9A6F22] hover:underline flex items-center gap-1 whitespace-nowrap"
          >
            <span>Explore full catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {topSellingProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. Need Help With Your Order CTA Banner */}
      <section className="max-w-[1320px] mx-auto px-4 lg:px-6 pt-6">
        <div className="bg-white border border-[#E6E0D5] rounded-2xl p-6 sm:p-8 flex flex-col items-center text-center shadow-xs">
          <h3 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#140D05] mb-1">
            NEED HELP WITH YOUR ORDER?
          </h3>
          <p className="text-xs sm:text-sm text-[#6E6354] mb-5">
            Call or message us for price, stock and delivery. We reply every day.
          </p>
          <div className="w-full max-w-xl bg-[#FAF8F4] border border-[#EAE4D9] rounded-xl p-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 px-3 text-sm font-mono font-semibold text-[#17130E] tabular-nums">
              <Phone className="w-4 h-4 text-[#9A6F22]" />
              <span>{settings.hotline}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => showToast(`WhatsApp Support: ${settings.whatsapp}`)}
                className="px-4 py-2 rounded-lg border border-[#DCD5C9] bg-white hover:bg-[#F3EFE8] text-xs font-semibold text-[#17130E] flex items-center gap-1.5 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#16A34A]" />
                <span>WhatsApp</span>
              </button>
              <a
                href={`tel:${settings.hotline}`}
                onClick={(e) => {
                  e.preventDefault();
                  showToast(`Calling Hotline ${settings.hotline}`);
                }}
                className="px-4 py-2 rounded-lg bg-[#140D05] hover:bg-[#2B1D0B] text-white text-xs font-semibold transition-colors"
              >
                Call now
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
