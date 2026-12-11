import { useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Copy,
  Mail,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatShortDate, formatTaka } from '../utils/format';
import { ProductCard } from './ProductCard';
import { ProductVisual } from './ProductVisual';

export function ProductDetailView({ productId }: { productId: string }) {
  const {
    products,
    reviews,
    settings,
    navigate,
    addToCart,
    clearCart,
    setCheckoutOpen,
    setStoreLocationsOpen,
    addReview,
    showToast,
  } = useStore();

  const product = products.find((p) => p.id === productId) ?? products[0];
  const [qty, setQty] = useState(1);
  const [priceTier, setPriceTier] = useState<'offer' | 'regular'>('offer');
  const [activeTab, setActiveTab] = useState<'spec' | 'desc' | 'reviews'>('spec');
  const [activeThumb, setActiveThumb] = useState(0);

  // Review form state
  const [revAuthor, setRevAuthor] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');

  if (!product) return null;

  const productReviews = reviews.filter((r) => r.productId === product.id);
  const relatedProducts = products
    .filter((p) => p.id !== product.id && (p.category === product.category || p.brand === product.brand))
    .slice(0, 4);

  const savings = Math.max(0, product.regularPrice - product.price);

  const handleInstantOrder = () => {
    clearCart();
    addToCart(product.id, qty, false);
    setCheckoutOpen(true);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revComment.trim()) return;
    addReview(product.id, revAuthor, revRating, revComment);
    setRevAuthor('');
    setRevComment('');
    setRevRating(5);
  };

  return (
    <main className="pb-28">
      <div className="max-w-[1320px] mx-auto px-4 lg:px-6 pt-5">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#7D7466] mb-5 overflow-x-auto whitespace-nowrap">
          <button type="button" onClick={() => navigate({ page: 'home' })} className="hover:text-[#140D05]">
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <button
            type="button"
            onClick={() => navigate({ page: 'shop', category: product.category, brand: product.brand })}
            className="hover:text-[#140D05]"
          >
            {product.brand}
          </button>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span className="text-[#17130E] font-medium truncate">{product.name}</span>
        </nav>

        {/* Main 2-Column PDP Split */}
        <div className="bg-white border border-[#EAE5DC] rounded-2xl p-4 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Gallery + Also Order From */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="aspect-square bg-[#FAF9F6] border border-[#F0ECE4] rounded-2xl p-6 flex items-center justify-center mb-3.5 overflow-hidden">
              <ProductVisual
                variant={product.visualVariant}
                imageSrc={product.imageSrc}
                alt={product.name}
                className={activeThumb % 2 === 1 ? 'scale-105 transition-transform' : 'transition-transform'}
              />
            </div>

            {/* Thumbnail Strip */}
            <div className="grid grid-cols-4 gap-2.5 mb-5">
              {[0, 1, 2, 3].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveThumb(idx)}
                  className={`aspect-square rounded-xl border p-2 bg-[#FAF9F6] flex items-center justify-center transition-colors ${
                    activeThumb === idx ? 'border-[#9A6F22] ring-1 ring-[#9A6F22]' : 'border-[#EAE5DC]'
                  }`}
                >
                  <ProductVisual
                    variant={product.visualVariant}
                    imageSrc={product.imageSrc}
                    alt={`${product.name} view ${idx + 1}`}
                  />
                </button>
              ))}
            </div>

            {/* Also Order From */}
            <div className="pt-4 border-t border-[#F0ECE4]">
              <p className="text-xs font-semibold text-[#5E5446] mb-2.5">Also Order From</p>
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => showToast(`WhatsApp Order Desk: ${settings.whatsapp}`)}
                  className="py-2.5 px-2 rounded-xl bg-[#FAF6EE] hover:bg-[#F3E9D4] border border-[#EAE0CE] flex flex-col items-center gap-1 text-[11px] font-semibold text-[#231D15] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#16A34A]" />
                  <span>WhatsApp Us</span>
                </button>
                <button
                  type="button"
                  onClick={() => showToast(`Email us at ${settings.email}`)}
                  className="py-2.5 px-2 rounded-xl bg-[#FAF6EE] hover:bg-[#F3E9D4] border border-[#EAE0CE] flex flex-col items-center gap-1 text-[11px] font-semibold text-[#231D15] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#C69C53]" />
                  <span>Email Us</span>
                </button>
                <button
                  type="button"
                  onClick={() => showToast(`Call Hotline: ${settings.hotline}`)}
                  className="py-2.5 px-2 rounded-xl bg-[#FAF6EE] hover:bg-[#F3E9D4] border border-[#EAE0CE] flex flex-col items-center gap-1 text-[11px] font-semibold text-[#231D15] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#EA580C]" />
                  <span>Call Us</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="lg:col-span-7">
            <h1 className="font-display text-xl sm:text-2xl lg:text-[26px] font-bold text-[#140D05] leading-snug mb-2 text-balance">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-3 text-xs text-[#6E6354] pb-4 mb-4 border-b border-[#F2EFE9]">
              <span>
                By:{' '}
                <button
                  type="button"
                  onClick={() => navigate({ page: 'shop', brand: product.brand })}
                  className="font-semibold text-[#9A6F22] hover:underline"
                >
                  {product.brand}
                </button>
              </span>
              <span aria-hidden="true">·</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-3.5 h-3.5 ${
                      star <= Math.round(product.rating)
                        ? 'fill-[#F59E0B] text-[#F59E0B]'
                        : 'text-[#D6CEC2]'
                    }`}
                  />
                ))}
                <span className="ml-1 font-mono tabular-nums">
                  {product.rating.toFixed(1)} ({productReviews.length} reviews)
                </span>
              </div>
            </div>

            {/* Price & Quantity Stepper */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-2">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-2xl sm:text-3xl font-extrabold text-[#9A6F22] tabular-nums">
                  {formatTaka(product.price)}
                </span>
                {product.regularPrice > product.price && (
                  <span className="font-mono text-base text-[#E16B5C] line-through tabular-nums">
                    {formatTaka(product.regularPrice)}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-[#5E5446]">Quantity:</span>
                <div className="inline-flex items-center border border-[#E2DDD4] rounded-xl overflow-hidden bg-[#FAF9F6]">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-9 h-9 flex items-center justify-center hover:bg-[#EFECE6]"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center font-mono text-sm font-bold tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                    aria-label="Increase quantity"
                    className="w-9 h-9 bg-[#140D05] text-white flex items-center justify-center hover:bg-[#2E200E]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="text-xs font-semibold mb-4">
              {product.stock > 0 ? (
                <span className="text-[#15803D] inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  In Stock ({product.stock} units ready to ship)
                </span>
              ) : (
                <span className="text-[#B91C1C]">Currently Out of Stock</span>
              )}
            </div>

            {/* Quick Specs Bullets */}
            <ul className="space-y-1.5 text-xs sm:text-[13px] text-[#3B3328] mb-6">
              {product.quickSpecs.map((spec) => (
                <li key={spec.label} className="leading-relaxed">
                  <strong className="font-semibold text-[#140D05]">{spec.label}:</strong> {spec.value}
                </li>
              ))}
            </ul>

            {/* Action Buttons Row (Call / WhatsApp / Store Locations) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-5">
              <button
                type="button"
                onClick={() => showToast(`Order Hotline: ${settings.hotline}`)}
                className="h-10 px-4 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call For Order</span>
              </button>
              <button
                type="button"
                onClick={() => showToast(`WhatsApp Order Desk: ${settings.whatsapp}`)}
                className="h-10 px-4 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Order</span>
              </button>
              <button
                type="button"
                onClick={() => setStoreLocationsOpen(true)}
                className="h-10 px-4 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Store Locations</span>
              </button>
            </div>

            {/* Offer Price / Regular Price Selector Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              <button
                type="button"
                onClick={() => setPriceTier('offer')}
                className={`p-3.5 rounded-xl border text-left transition-colors flex items-start gap-2.5 ${
                  priceTier === 'offer'
                    ? 'border-[#C69C53] bg-[#FDF9F1]'
                    : 'border-[#E6E1D8] bg-white'
                }`}
              >
                <span
                  className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    priceTier === 'offer' ? 'border-[#9A6F22]' : 'border-[#C8BFB0]'
                  }`}
                >
                  {priceTier === 'offer' && <span className="w-2 h-2 rounded-full bg-[#9A6F22]" />}
                </span>
                <div>
                  <div className="text-xs font-bold text-[#140D05] tabular-nums">
                    Offer Price: <span className="text-[#9A6F22]">{formatTaka(product.price)}</span>
                  </div>
                  <div className="text-[11px] text-[#7D7466]">Cash on delivery available</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPriceTier('regular')}
                className={`p-3.5 rounded-xl border text-left transition-colors flex items-start gap-2.5 ${
                  priceTier === 'regular'
                    ? 'border-[#C69C53] bg-[#FDF9F1]'
                    : 'border-[#E6E1D8] bg-white'
                }`}
              >
                <span
                  className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    priceTier === 'regular' ? 'border-[#9A6F22]' : 'border-[#C8BFB0]'
                  }`}
                >
                  {priceTier === 'regular' && <span className="w-2 h-2 rounded-full bg-[#9A6F22]" />}
                </span>
                <div>
                  <div className="text-xs font-bold text-[#140D05] tabular-nums">
                    Regular Price: {formatTaka(product.regularPrice)}
                  </div>
                  <div className="text-[11px] text-[#15803D] font-medium tabular-nums">
                    You save {formatTaka(savings)} with Cash Offer
                  </div>
                </div>
              </button>
            </div>

            {/* Delivery & COD Info Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
              <div className="p-3 rounded-xl bg-[#FDF9EF] border border-[#F2E6C9] text-center">
                <div className="text-[11px] font-semibold text-[#7A6136]">Inside Dhaka</div>
                <div className="font-mono text-sm font-bold text-[#9A6F22] tabular-nums">
                  {formatTaka(settings.insideDhakaCharge)}
                </div>
                <div className="text-[10px] text-[#8A7D6A]">Delivery within 1–2 business days</div>
              </div>
              <div className="p-3 rounded-xl bg-[#F2FBF6] border border-[#D4EFE0] text-center">
                <div className="text-[11px] font-semibold text-[#166534]">Outside Dhaka</div>
                <div className="font-mono text-sm font-bold text-[#15803D] tabular-nums">
                  {formatTaka(settings.outsideDhakaCharge)}
                </div>
                <div className="text-[10px] text-[#5C7A68]">Delivery within 3–5 business days</div>
              </div>
              <div className="p-3 rounded-xl bg-[#F4F7FC] border border-[#DCE6F5] text-center">
                <div className="text-[11px] font-semibold text-[#1E40AF]">Payment</div>
                <div className="text-xs font-bold text-[#1E3A8A] my-0.5 flex items-center justify-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Cash on Delivery</span>
                </div>
                <div className="text-[10px] text-[#5E6E8A]">100% original product</div>
              </div>
            </div>

            {/* Share Row */}
            <div className="flex items-center gap-3 text-xs text-[#6E6354]">
              <span>Share:</span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(window.location.href);
                  showToast('Product link copied to clipboard');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2DDD4] hover:bg-[#FAF6EE] text-[#17130E] font-medium"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Link</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tabs: Specification / Description / Reviews */}
        <section className="mt-8">
          <div className="flex items-center gap-2 mb-4">
            <button
              type="button"
              onClick={() => setActiveTab('spec')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                activeTab === 'spec'
                  ? 'bg-[#DEC087] text-[#140D05]'
                  : 'bg-white border border-[#E4DFD6] text-[#4B4237] hover:bg-[#FAF6EE]'
              }`}
            >
              Specification
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('desc')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                activeTab === 'desc'
                  ? 'bg-[#DEC087] text-[#140D05]'
                  : 'bg-white border border-[#E4DFD6] text-[#4B4237] hover:bg-[#FAF6EE]'
              }`}
            >
              Description
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reviews')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                activeTab === 'reviews'
                  ? 'bg-[#DEC087] text-[#140D05]'
                  : 'bg-white border border-[#E4DFD6] text-[#4B4237] hover:bg-[#FAF6EE]'
              }`}
            >
              Reviews ({productReviews.length})
            </button>
          </div>

          {activeTab === 'spec' && (
            <div className="space-y-4">
              {product.specificationGroups.map((group) => (
                <div key={group.groupName} className="bg-white border border-[#EAE5DC] rounded-2xl overflow-hidden">
                  <div className="bg-[#FAF8F4] px-5 py-3 border-b border-[#EFECE6] text-xs font-bold text-[#140D05]">
                    {group.groupName}
                  </div>
                  <div className="divide-y divide-[#F4F1EA]">
                    {group.rows.map((row) => (
                      <div key={row.label} className="grid grid-cols-1 sm:grid-cols-12 px-5 py-3 text-xs">
                        <div className="sm:col-span-3 font-medium text-[#7D7466] mb-1 sm:mb-0">{row.label}</div>
                        <div className="sm:col-span-9 font-medium text-[#17130E]">{row.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'desc' && (
            <div className="bg-white border border-[#EAE5DC] rounded-2xl p-6 text-sm text-[#3B3328] leading-relaxed space-y-3">
              <p>{product.description}</p>
              {product.warranty && (
                <p className="font-semibold text-[#15803D]">Warranty: {product.warranty}</p>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-3">
                {productReviews.length > 0 ? (
                  productReviews.map((r) => (
                    <div key={r.id} className="bg-white border border-[#EAE5DC] rounded-2xl p-4">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-sm font-bold text-[#17130E]">{r.author}</span>
                        <span className="text-xs text-[#8C7F6D]">{formatShortDate(r.createdAt)}</span>
                      </div>
                      <div className="flex items-center gap-1 mb-2">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= r.rating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-[#D6CEC2]'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-xs sm:text-sm text-[#3B3328]">{r.comment}</p>
                    </div>
                  ))
                ) : (
                  <div className="bg-white border border-[#EAE5DC] rounded-2xl p-6 text-sm text-[#7D7466]">
                    No reviews yet. Be the first to review this product.
                  </div>
                )}
              </div>

              <form
                onSubmit={handleReviewSubmit}
                className="lg:col-span-5 bg-white border border-[#EAE5DC] rounded-2xl p-5 space-y-3 h-fit"
              >
                <h3 className="font-display text-base font-bold text-[#140D05]">Write a Review</h3>
                <div>
                  <label className="block text-xs font-medium text-[#5E5446] mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    value={revAuthor}
                    onChange={(e) => setRevAuthor(e.target.value)}
                    placeholder="e.g. Arifur Rahman"
                    className="w-full h-9 px-3 rounded-xl border border-[#E2DDD4] text-xs focus:outline-none focus:border-[#9A6F22]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E5446] mb-1">Rating</label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setRevRating(s)}
                        className="p-1"
                        aria-label={`Rate ${s} stars`}
                      >
                        <Star
                          className={`w-5 h-5 ${
                            s <= revRating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-[#D6CEC2]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E5446] mb-1">Review</label>
                  <textarea
                    required
                    rows={3}
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    placeholder="Share your experience with build quality and delivery..."
                    className="w-full p-3 rounded-xl border border-[#E2DDD4] text-xs focus:outline-none focus:border-[#9A6F22]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full h-10 rounded-xl bg-[#140D05] hover:bg-[#2E200E] text-white text-xs font-bold transition-colors"
                >
                  Submit Review
                </button>
              </form>
            </div>
          )}
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-[#140D05]">Related Products</h2>
              <button
                type="button"
                onClick={() => navigate({ page: 'shop', category: product.category })}
                className="px-3.5 py-1.5 rounded-full border border-[#E2DDD4] bg-white text-xs font-semibold text-[#17130E]"
              >
                See All
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky Bottom Purchase Bar (matching screenshots 7 & 10) */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E6E0D5] shadow-[0_-6px_24px_rgba(0,0,0,0.06)]">
        <div className="max-w-[1320px] mx-auto px-4 lg:px-6 py-2.5 flex items-center justify-between gap-4">
          <div className="hidden md:flex items-center gap-6">
            <button
              type="button"
              onClick={() => setStoreLocationsOpen(true)}
              className="flex items-center gap-2 text-left hover:opacity-80"
            >
              <MapPin className="w-4 h-4 text-[#5E5446]" />
              <div>
                <div className="text-xs font-bold text-[#140D05]">Store Locations</div>
                <div className="text-[11px] text-[#9A6F22]">View our outlets</div>
              </div>
            </button>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#5E5446]" />
              <div>
                <div className="text-xs font-bold text-[#140D05]">Home Delivery</div>
                <div className="text-[11px] text-[#9A6F22] tabular-nums">
                  Inside Dhaka: {formatTaka(settings.insideDhakaCharge)} · Outside: {formatTaka(settings.outsideDhakaCharge)}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 ml-auto w-full md:w-auto justify-between md:justify-end">
            <div>
              <div className="font-mono text-base sm:text-lg font-extrabold text-[#140D05] tabular-nums">
                {formatTaka(product.price * qty)}
              </div>
              {savings > 0 && (
                <div className="text-[11px] text-[#9A6F22] font-medium tabular-nums">
                  Save {formatTaka(savings * qty)}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => addToCart(product.id, qty, true)}
                className="h-10 px-4 sm:px-5 rounded-full bg-[#EFE2C8] hover:bg-[#E5CFA2] text-[#140D05] text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap disabled:opacity-40"
              >
                <ShoppingCart className="w-3.5 h-3.5 hidden sm:inline" />
                <span>Add to cart</span>
              </button>
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={handleInstantOrder}
                className="h-10 px-5 sm:px-6 rounded-full bg-[#140D05] hover:bg-[#2B1D0B] text-white text-xs font-bold transition-colors whitespace-nowrap disabled:opacity-40"
              >
                অর্ডার করুন
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
