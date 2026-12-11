import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  ExternalLink,
  MapPin,
  MessageCircle,
  Minus,
  PackageCheck,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Star,
  Trash2,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Order } from '../types/store';
import { formatShortDate, formatTaka } from '../utils/format';
import { ProductVisual } from './ProductVisual';

function WhatsAppGlyph({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2Zm5.8 14.1c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.14.11-1.84-.11-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07s.77-2.18 1.04-2.48c.27-.3.59-.38.79-.38.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.83 2.03.9 2.18.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.53-.15.15-.31.31-.13.61.18.3.79 1.3 1.7 2.11 1.17 1.04 2.15 1.37 2.45 1.52.3.15.48.13.66-.08.18-.2.76-.88.96-1.19.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.23.57.35.08.13.08.73-.16 1.41Z" />
    </svg>
  );
}

function FacebookGlyph({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.5 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.25-1.52 1.54-1.52h1.64V4.6c-.28-.04-1.26-.12-2.4-.12-2.37 0-4 1.45-4 4.1v2.32H7.6V14h2.68v8h3.22Z" />
    </svg>
  );
}

function MessengerGlyph({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.14 2 11.25c0 2.9 1.44 5.49 3.7 7.18V22l3.38-1.86c.91.25 1.89.39 2.92.39 5.52 0 10-4.14 10-9.25S17.52 2 12 2Zm1.02 12.43-2.55-2.72-4.97 2.72 5.47-5.8 2.61 2.72 4.91-2.72-5.47 5.8Z" />
    </svg>
  );
}

export function FloatingSideCart() {
  const { view, cartCount, cartSubtotal, setCartOpen, settings, showToast } = useStore();
  const [socialOpen, setSocialOpen] = useState(false);
  const socialMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!socialOpen) return;
    const onOutsideClick = (e: MouseEvent) => {
      if (socialMenuRef.current && !socialMenuRef.current.contains(e.target as Node)) {
        setSocialOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutsideClick);
    return () => document.removeEventListener('mousedown', onOutsideClick);
  }, [socialOpen]);

  if (view.page === 'admin') return null;

  const cleanPhone = settings.whatsapp.replace(/[^\d]/g, '');

  const socialItems = [
    {
      id: 'facebook',
      label: 'Facebook',
      href: 'https://www.facebook.com/',
      bgClass: 'bg-[#1877F2] hover:bg-[#1465D1]',
      icon: <FacebookGlyph className="w-5 h-5" />,
      delay: 0.08,
      onAction: () => showToast(`${settings.storeName} Facebook Page`),
    },
    {
      id: 'messenger',
      label: 'Messenger',
      href: 'https://m.me/',
      bgClass: 'bg-gradient-to-tr from-[#006AFF] via-[#A033FF] to-[#FF5280] hover:opacity-95',
      icon: <MessengerGlyph className="w-5 h-5" />,
      delay: 0.04,
      onAction: () => showToast(`Messenger Chat · ${settings.storeName}`),
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      href: cleanPhone ? `https://wa.me/${cleanPhone}` : 'https://wa.me/',
      bgClass: 'bg-[#25D366] hover:bg-[#1EBE5D]',
      icon: <WhatsAppGlyph className="w-5 h-5" />,
      delay: 0,
      onAction: () => showToast(`WhatsApp Support: ${settings.whatsapp}`),
    },
  ];

  return (
    <>
      {/* Right-Edge Floating Cart Pill (matches desktop screenshots) */}
      <button
        type="button"
        onClick={() => setCartOpen(true)}
        aria-label="Open Cart Summary"
        className="hidden sm:flex fixed right-0 top-1/2 -translate-y-1/2 z-30 flex-col items-center rounded-l-xl overflow-hidden shadow-lg border border-r-0 border-[#3A2B18] transition-transform hover:-translate-x-0.5"
      >
        <div className="bg-[#1C140A] text-white px-3 py-2 flex flex-col items-center gap-1">
          <ShoppingCart className="w-4 h-4 text-[#E5C585]" />
          <span className="font-mono text-[10px] font-bold tracking-wider tabular-nums">
            {cartCount} ITEMS
          </span>
        </div>
        <div className="w-full bg-[#C69C53] text-[#140D05] px-2 py-1 font-mono text-[11px] font-extrabold text-center tabular-nums">
          {formatTaka(cartSubtotal)}
        </div>
      </button>

      {/* Bottom-Right Expandable Social Speed-Dial (WhatsApp -> Facebook, Messenger, WhatsApp) */}
      <div
        ref={socialMenuRef}
        className="fixed bottom-20 md:bottom-16 right-4 z-[35] flex flex-col items-end gap-2.5"
      >
        <AnimatePresence>
          {socialOpen && (
            <div className="flex flex-col items-end gap-2.5">
              {socialItems.map((item) => (
                <motion.a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    item.onAction();
                    setSocialOpen(false);
                  }}
                  initial={{ opacity: 0, y: 18, scale: 0.45 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 14, scale: 0.45 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 24, delay: item.delay }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.92 }}
                  className="group flex items-center gap-2.5"
                >
                  <span className="px-2.5 py-1 rounded-lg bg-[#140D05] text-[#F5E4BA] border border-[#3E301B] text-[11px] font-semibold shadow-md whitespace-nowrap">
                    {item.label}
                  </span>
                  <span
                    className={`w-11 h-11 rounded-full ${item.bgClass} text-white shadow-lg flex items-center justify-center`}
                  >
                    {item.icon}
                  </span>
                </motion.a>
              ))}
            </div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={() => setSocialOpen((prev) => !prev)}
          aria-label={socialOpen ? 'Close contact options' : 'Open WhatsApp, Messenger & Facebook'}
          aria-expanded={socialOpen}
          className={`w-12 h-12 rounded-full text-white shadow-lg flex items-center justify-center transition-colors ${
            socialOpen
              ? 'bg-[#140D05] border border-[#C69C53] hover:bg-[#2A1C0A]'
              : 'bg-[#25D366] hover:bg-[#1EBE5D]'
          }`}
        >
          {socialOpen ? <X className="w-5 h-5 text-[#E5C585]" /> : <WhatsAppGlyph className="w-6 h-6" />}
        </motion.button>
      </div>
    </>
  );
}

export function CartDrawer() {
  const {
    cart,
    products,
    cartOpen,
    setCartOpen,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    setCheckoutOpen,
    navigate,
  } = useStore();

  const enriched = cart
    .map((c) => {
      const product = products.find((p) => p.id === c.productId);
      return product ? { ...c, product } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return (
    <AnimatePresence>
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setCartOpen(false)}
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
          >
        <div className="bg-[#140D05] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#E5C585]" />
            <span className="font-display text-base font-bold">Shopping Cart ({enriched.length})</span>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close cart"
            className="w-8 h-8 rounded-lg border border-[#3B2E1E] flex items-center justify-center hover:bg-[#2A1C0A]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {enriched.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <ShoppingCart className="w-12 h-12 text-[#C8BFB0] mb-3" />
              <p className="font-display text-base font-semibold text-[#17130E] mb-1">Your cart is empty</p>
              <p className="text-xs text-[#7D7466] mb-5">Browse our laptops, phones, audio, and gadgets.</p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate({ page: 'shop' });
                }}
                className="px-5 py-2.5 rounded-xl bg-[#140D05] text-white text-xs font-bold"
              >
                Explore Shop
              </button>
            </div>
          ) : (
            enriched.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="flex gap-3 p-3 rounded-2xl border border-[#ECE8E0] bg-[#FAF9F6]"
              >
                <div className="w-20 h-20 rounded-xl bg-white border border-[#EFECE6] p-1.5 shrink-0 flex items-center justify-center">
                  <ProductVisual
                    variant={product.visualVariant}
                    imageSrc={product.imageSrc}
                    alt={product.name}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-[#17130E] line-clamp-2 mb-1">{product.name}</h4>
                  <div className="font-mono text-xs font-bold text-[#9A6F22] tabular-nums mb-2">
                    {formatTaka(product.price)}
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#DFD9CE] rounded-lg bg-white">
                      <button
                        type="button"
                        onClick={() => updateCartQty(product.id, quantity - 1)}
                        className="w-7 h-7 flex items-center justify-center hover:bg-[#FAF6EE]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center font-mono text-xs font-bold tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(product.id, quantity + 1)}
                        className="w-7 h-7 flex items-center justify-center hover:bg-[#FAF6EE]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      aria-label={`Remove ${product.name}`}
                      className="p-1.5 text-[#9C9284] hover:text-[#C83E2B]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {enriched.length > 0 && (
          <div className="border-t border-[#ECE8E0] p-5 bg-[#FAF9F6] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6E6354] font-medium">Subtotal</span>
              <span className="font-mono text-lg font-extrabold text-[#140D05] tabular-nums">
                {formatTaka(cartSubtotal)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                setCheckoutOpen(true);
              }}
              className="w-full h-11 rounded-xl bg-[#140D05] hover:bg-[#2B1D0B] text-white text-sm font-bold transition-colors"
            >
              Proceed to Checkout (অর্ডার করুন)
            </button>
          </div>
        )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

export function CheckoutModal() {
  const {
    checkoutOpen,
    setCheckoutOpen,
    cart,
    products,
    cartSubtotal,
    settings,
    validateCoupon,
    placeOrder,
    navigate,
  } = useStore();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [zone, setZone] = useState<'inside_dhaka' | 'outside_dhaka'>('inside_dhaka');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bkash' | 'nagad' | 'card'>('cod');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number; msg: string } | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  if (!checkoutOpen) return null;

  const deliveryFee = zone === 'inside_dhaka' ? settings.insideDhakaCharge : settings.outsideDhakaCharge;
  const discount = appliedCoupon?.discount ?? 0;
  const grandTotal = Math.max(0, cartSubtotal - discount + deliveryFee);

  const handleApplyCoupon = () => {
    const res = validateCoupon(couponInput, cartSubtotal);
    if (res.valid) {
      setAppliedCoupon({ code: couponInput.trim().toUpperCase(), discount: res.discount, msg: res.message });
    } else {
      setAppliedCoupon({ code: '', discount: 0, msg: res.message });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    const created = placeOrder({
      customerName: name,
      customerPhone: phone,
      shippingAddress: address,
      deliveryZone: zone,
      paymentMethod,
      source: 'online',
      items: cart,
      couponCode: appliedCoupon?.code || undefined,
    });
    setConfirmedOrder(created);
  };

  const closeAll = () => {
    setConfirmedOrder(null);
    setAppliedCoupon(null);
    setCouponInput('');
    setCheckoutOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={closeAll} />
      <div className="relative z-10 w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[#EAE5DC] overflow-hidden max-h-[92vh] flex flex-col">
        <div className="bg-[#140D05] text-white px-6 py-4 flex items-center justify-between">
          <span className="font-display text-base font-bold">
            {confirmedOrder ? `Order Confirmed — ${confirmedOrder.orderNumber}` : 'Express Checkout'}
          </span>
          <button
            type="button"
            onClick={closeAll}
            className="w-8 h-8 rounded-lg border border-[#3B2E1E] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="p-6 sm:p-8 text-center space-y-4 overflow-y-auto">
            <div className="w-14 h-14 rounded-full bg-[#EAF7EF] text-[#15803D] mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-display text-2xl font-bold text-[#140D05]">
                Order #{confirmedOrder.orderNumber} Confirmed!
              </h3>
              <p className="text-sm text-[#6E6354] mt-1">
                Thank you, {confirmedOrder.customerName}. Our team will verify your order shortly.
              </p>
            </div>
            <div className="bg-[#FAF9F6] border border-[#ECE8E0] rounded-xl p-4 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-[#7D7466]">Phone</span>
                <span className="font-mono font-semibold">{confirmedOrder.customerPhone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7D7466]">Delivery Address</span>
                <span className="font-medium text-right max-w-[260px]">{confirmedOrder.shippingAddress}</span>
              </div>
              <div className="flex justify-between border-t border-[#ECE8E0] pt-2">
                <span className="font-bold text-[#140D05]">Total Payable</span>
                <span className="font-mono font-extrabold text-[#9A6F22] tabular-nums">
                  {formatTaka(confirmedOrder.total)}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  const num = confirmedOrder.orderNumber;
                  closeAll();
                  navigate({ page: 'track', orderNumber: num });
                }}
                className="px-5 py-2.5 rounded-xl bg-[#140D05] text-white text-xs font-bold"
              >
                Track This Order
              </button>
              <button
                type="button"
                onClick={closeAll}
                className="px-5 py-2.5 rounded-xl border border-[#DED8CE] text-xs font-semibold text-[#17130E]"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#3B3328] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="আপনার নাম লিখুন"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#DFD9CE] text-sm focus:outline-none focus:border-[#9A6F22]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3B3328] mb-1">Mobile Number *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+8801XXXXXXXXX"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#DFD9CE] text-sm font-mono focus:outline-none focus:border-[#9A6F22]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3B3328] mb-1">Delivery Address *</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House, Road, Area, District"
                className="w-full h-10 px-3.5 rounded-xl border border-[#DFD9CE] text-sm focus:outline-none focus:border-[#9A6F22]"
              />
            </div>

            {/* Delivery Zone */}
            <div>
              <label className="block text-xs font-semibold text-[#3B3328] mb-2">Delivery Zone</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setZone('inside_dhaka')}
                  className={`p-3 rounded-xl border text-left text-xs ${
                    zone === 'inside_dhaka'
                      ? 'border-[#9A6F22] bg-[#FDF9F1] font-bold'
                      : 'border-[#E6E1D8]'
                  }`}
                >
                  <div>Inside Dhaka</div>
                  <div className="font-mono text-[#9A6F22] mt-0.5 tabular-nums">
                    {formatTaka(settings.insideDhakaCharge)} (1–2 Days)
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setZone('outside_dhaka')}
                  className={`p-3 rounded-xl border text-left text-xs ${
                    zone === 'outside_dhaka'
                      ? 'border-[#9A6F22] bg-[#FDF9F1] font-bold'
                      : 'border-[#E6E1D8]'
                  }`}
                >
                  <div>Outside Dhaka</div>
                  <div className="font-mono text-[#9A6F22] mt-0.5 tabular-nums">
                    {formatTaka(settings.outsideDhakaCharge)} (3–5 Days)
                  </div>
                </button>
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-xs font-semibold text-[#3B3328] mb-2">Payment Method</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'cod', label: 'Cash on Delivery' },
                  { id: 'bkash', label: 'bKash' },
                  { id: 'nagad', label: 'Nagad' },
                  { id: 'card', label: 'Card / SSL' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id as typeof paymentMethod)}
                    className={`h-9 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                      paymentMethod === m.id
                        ? 'bg-[#140D05] border-[#140D05] text-white'
                        : 'bg-white border-[#E2DDD4] text-[#3B3328]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Coupon */}
            <div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon code (try DAZZLE1000 or TECH5)"
                  className="flex-1 h-9 px-3 rounded-xl border border-[#DFD9CE] text-xs uppercase font-mono focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="h-9 px-4 rounded-xl bg-[#EFE2C8] text-[#140D05] text-xs font-bold"
                >
                  Apply
                </button>
              </div>
              {appliedCoupon && (
                <p
                  className={`text-xs mt-1.5 ${
                    appliedCoupon.discount > 0 ? 'text-[#15803D]' : 'text-[#C83E2B]'
                  }`}
                >
                  {appliedCoupon.msg}
                </p>
              )}
            </div>

            {/* Order Summary */}
            <div className="bg-[#FAF9F6] border border-[#ECE8E0] rounded-xl p-4 space-y-2 text-xs">
              {cart.map((c) => {
                const p = products.find((x) => x.id === c.productId);
                if (!p) return null;
                return (
                  <div key={p.id} className="flex justify-between gap-2 text-[#3B3328]">
                    <span className="truncate">
                      {p.name} × {c.quantity}
                    </span>
                    <span className="font-mono font-semibold tabular-nums shrink-0">
                      {formatTaka(p.price * c.quantity)}
                    </span>
                  </div>
                );
              })}
              <div className="border-t border-[#E6E0D5] pt-2 space-y-1">
                <div className="flex justify-between text-[#6E6354]">
                  <span>Delivery Charge</span>
                  <span className="font-mono tabular-nums">{formatTaka(deliveryFee)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#15803D]">
                    <span>Coupon Discount</span>
                    <span className="font-mono tabular-nums">-{formatTaka(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-bold text-[#140D05] pt-1">
                  <span>Grand Total</span>
                  <span className="font-mono text-[#9A6F22] tabular-nums">{formatTaka(grandTotal)}</span>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={cart.length === 0}
              className="w-full h-11 rounded-xl bg-[#140D05] hover:bg-[#2B1D0B] text-white text-sm font-bold transition-colors disabled:opacity-40"
            >
              Confirm Order · {formatTaka(grandTotal)}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function QuickViewModal() {
  const {
    quickViewProductId,
    setQuickViewProductId,
    products,
    reviews,
    settings,
    addToCart,
    clearCart,
    setCheckoutOpen,
    navigate,
    showToast,
  } = useStore();

  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<'overview' | 'specs' | 'reviews'>('overview');

  const product = products.find((p) => p.id === quickViewProductId);

  useEffect(() => {
    setQty(1);
    setActiveTab('overview');
  }, [quickViewProductId]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setQuickViewProductId(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [product, setQuickViewProductId]);

  if (!product) return null;

  const productReviews = reviews.filter((r) => r.productId === product.id);
  const savings = Math.max(0, product.regularPrice - product.price);
  const discountPct =
    product.regularPrice > product.price
      ? Math.round(((product.regularPrice - product.price) / product.regularPrice) * 100)
      : 0;
  const cleanWhatsapp = settings.whatsapp.replace(/[^\d]/g, '');

  const handleDirectOrder = () => {
    if (product.stock <= 0) return;
    clearCart();
    addToCart(product.id, qty, false);
    setQuickViewProductId(null);
    setCheckoutOpen(true);
  };

  const handleAddToCart = () => {
    if (product.stock <= 0) return;
    addToCart(product.id, qty, true);
    setQuickViewProductId(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        onClick={() => setQuickViewProductId(null)}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        className="relative z-10 w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-[#EAE5DC] overflow-hidden max-h-[92vh] flex flex-col"
      >
        {/* Top Modal Header */}
        <div className="bg-[#140D05] text-white px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs text-[#E5C585] min-w-0">
            <span className="font-semibold truncate">
              {product.brand} · {product.category}
              {product.subBrand ? ` · ${product.subBrand}` : ''}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setQuickViewProductId(null);
                navigate({ page: 'product', productId: product.id });
              }}
              className="h-8 px-3 rounded-lg border border-[#3B2E1E] text-[11px] font-semibold text-[#F5E4BA] hover:bg-[#2A1C0A] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Full Page</span>
            </button>
            <button
              type="button"
              onClick={() => setQuickViewProductId(null)}
              aria-label="Close product preview"
              className="w-8 h-8 rounded-lg border border-[#3B2E1E] flex items-center justify-center hover:bg-[#2A1C0A] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-12">
          {/* Left Showcase Column */}
          <div className="md:col-span-5 bg-[#FAF9F6] border-b md:border-b-0 md:border-r border-[#EFECE6] p-4 sm:p-6 flex flex-col justify-between gap-4">
            <div className="relative aspect-[4/3] md:aspect-square bg-white rounded-2xl border border-[#EFECE6] p-5 flex items-center justify-center overflow-hidden">
              <ProductVisual variant={product.visualVariant} imageSrc={product.imageSrc} alt={product.name} />
              {product.isHotDeal && (
                <span className="absolute top-3 left-3 text-[11px] font-semibold text-[#5C3D0E] bg-[#F6E9CE] px-2.5 py-0.5 rounded-md">
                  Hot Deal
                </span>
              )}
              {discountPct > 0 && (
                <span className="absolute top-3 right-3 font-mono text-xs font-bold text-white bg-[#C83E2B] px-2 py-0.5 rounded-md tabular-nums">
                  -{discountPct}%
                </span>
              )}
            </div>

            {/* Delivery & Direct Support Summary */}
            <div className="space-y-2.5 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded-xl bg-white border border-[#EAE5DC]">
                  <div className="text-[11px] text-[#7D7466]">Inside Dhaka</div>
                  <div className="font-mono font-bold text-[#9A6F22] tabular-nums">
                    {formatTaka(settings.insideDhakaCharge)} (1–2 Days)
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-[#EAE5DC]">
                  <div className="text-[11px] text-[#7D7466]">Outside Dhaka</div>
                  <div className="font-mono font-bold text-[#15803D] tabular-nums">
                    {formatTaka(settings.outsideDhakaCharge)} (3–5 Days)
                  </div>
                </div>
              </div>

              {product.warranty && (
                <div className="px-3 py-2 rounded-xl bg-[#F2FBF6] border border-[#D4EFE0] text-[#15803D] font-semibold flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>{product.warranty}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <a
                  href={cleanWhatsapp ? `https://wa.me/${cleanWhatsapp}` : 'https://wa.me/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => showToast(`WhatsApp Order Desk: ${settings.whatsapp}`)}
                  className="h-9 px-3 rounded-xl bg-[#EAF7EF] hover:bg-[#D9F0E2] text-[#157A3D] font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={`tel:${settings.hotline.replace(/[^\d+]/g, '')}`}
                  onClick={() => showToast(`Hotline: ${settings.hotline}`)}
                  className="h-9 px-3 rounded-xl bg-[#FFF4EC] hover:bg-[#FFE7D6] text-[#C2410C] font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Order</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Complete Details Column */}
          <div className="md:col-span-7 p-4 sm:p-6 flex flex-col gap-4">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#140D05] leading-snug mb-2 text-balance">
                {product.name}
              </h2>

              <div className="flex flex-wrap items-center gap-3 text-xs text-[#6E6354]">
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
                  <span className="ml-1 font-mono font-semibold text-[#17130E] tabular-nums">
                    {product.rating.toFixed(1)}
                  </span>
                  <span>({productReviews.length} reviews)</span>
                </div>
                <span aria-hidden="true">·</span>
                {product.stock > 0 ? (
                  <span className="text-[#15803D] font-semibold inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    In Stock ({product.stock})
                  </span>
                ) : (
                  <span className="text-[#B91C1C] font-semibold">Out of Stock</span>
                )}
              </div>
            </div>

            {/* Price & Quantity Selector */}
            <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#ECE8E0] flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-2xl font-extrabold text-[#140D05] tabular-nums">
                    {formatTaka(product.price)}
                  </span>
                  {product.regularPrice > product.price && (
                    <span className="font-mono text-xs text-[#9C9284] line-through tabular-nums">
                      {formatTaka(product.regularPrice)}
                    </span>
                  )}
                </div>
                {savings > 0 && (
                  <div className="text-[11px] font-semibold text-[#15803D] tabular-nums">
                    Save {formatTaka(savings)} per unit · Cash on Delivery available
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                <span className="text-xs font-semibold text-[#5E5446]">Qty:</span>
                <div className="inline-flex items-center border border-[#DFD9CE] rounded-xl bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-9 h-9 flex items-center justify-center hover:bg-[#FAF6EE]"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-9 text-center font-mono text-sm font-bold tabular-nums">{qty}</span>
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

            {/* Detail Section Tabs */}
            <div className="flex items-center gap-1.5 border-b border-[#EFECE6] pb-2.5">
              {[
                { id: 'overview', label: 'Overview & Highlights' },
                { id: 'specs', label: 'Full Specifications' },
                { id: 'reviews', label: `Reviews (${productReviews.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === tab.id
                      ? 'bg-[#140D05] text-[#F5E4BA]'
                      : 'bg-[#FAF8F4] text-[#5E5446] hover:bg-[#F1ECE2]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
              <div className="space-y-4">
                <p className="text-xs sm:text-[13px] text-[#3B3328] leading-relaxed">
                  {product.description}
                </p>

                {product.quickSpecs.length > 0 && (
                  <div className="rounded-xl border border-[#ECE8E0] overflow-hidden">
                    <div className="bg-[#FAF8F4] px-3.5 py-2 border-b border-[#ECE8E0] text-xs font-bold text-[#140D05]">
                      Key Highlights
                    </div>
                    <div className="divide-y divide-[#F4F1EA]">
                      {product.quickSpecs.map((spec) => (
                        <div key={spec.label} className="grid grid-cols-12 px-3.5 py-2 text-xs gap-2">
                          <span className="col-span-4 text-[#7D7466] font-medium">{spec.label}</span>
                          <span className="col-span-8 text-[#17130E] font-semibold">{spec.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'specs' && (
              <div className="space-y-3">
                {product.specificationGroups.length > 0 ? (
                  product.specificationGroups.map((group) => (
                    <div
                      key={group.groupName}
                      className="rounded-xl border border-[#ECE8E0] overflow-hidden"
                    >
                      <div className="bg-[#FAF8F4] px-3.5 py-2 border-b border-[#ECE8E0] text-xs font-bold text-[#140D05]">
                        {group.groupName}
                      </div>
                      <div className="divide-y divide-[#F4F1EA]">
                        {group.rows.map((row) => (
                          <div key={row.label} className="grid grid-cols-12 px-3.5 py-2 text-xs gap-2">
                            <span className="col-span-4 text-[#7D7466] font-medium">{row.label}</span>
                            <span className="col-span-8 text-[#17130E] font-medium">{row.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-[#7D7466]">No detailed specification groups added yet.</p>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-2.5">
                {productReviews.length > 0 ? (
                  productReviews.map((r) => (
                    <div
                      key={r.id}
                      className="p-3 rounded-xl bg-[#FAF9F6] border border-[#ECE8E0] space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#17130E]">{r.author}</span>
                        <span className="text-[11px] text-[#8C7F6D]">{formatShortDate(r.createdAt)}</span>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3 h-3 ${
                              s <= r.rating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-[#D6CEC2]'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-xs text-[#3B3328]">{r.comment}</p>
                    </div>
                  ))
                ) : (
                  <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#ECE8E0] text-xs text-[#7D7466]">
                    No customer reviews yet for this product.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Sticky Modal Footer: Total & Direct Order / Add to Cart */}
        <div className="border-t border-[#EAE5DC] bg-[#FAF9F6] px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <div className="text-[11px] text-[#7D7466]">
              Subtotal ({qty} {qty === 1 ? 'item' : 'items'})
            </div>
            <div className="font-mono text-lg font-extrabold text-[#140D05] tabular-nums">
              {formatTaka(product.price * qty)}
            </div>
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleAddToCart}
              className="h-10 px-4 sm:px-5 rounded-xl border border-[#DFD9CE] bg-white hover:bg-[#FAF6EE] text-[#140D05] text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap disabled:opacity-40"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Add to Cart</span>
            </button>
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleDirectOrder}
              className="h-10 px-5 sm:px-6 rounded-xl bg-[#140D05] hover:bg-[#2B1D0B] text-[#F5E4BA] text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap disabled:opacity-40"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>অর্ডার করুন (Order Now)</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function StoreLocationsModal() {
  const { storeLocationsOpen, setStoreLocationsOpen, settings } = useStore();
  if (!storeLocationsOpen) return null;

  const outlets = [
    { name: 'Dhanmondi Flagship Outlet', addr: settings.address, hours: '10:00 AM – 9:30 PM (Open Daily)' },
    { name: 'Bashundhara City Level 5', addr: 'Block B, Shop 42, Panthapath, Dhaka', hours: '10:30 AM – 8:30 PM (Closed Tuesday)' },
    { name: 'Jamuna Future Park Zone A', addr: 'Level 4, Shop 4A-018, Kuril, Dhaka', hours: '11:00 AM – 9:30 PM (Closed Wednesday)' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={() => setStoreLocationsOpen(false)} />
      <div className="relative z-10 w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-[#EAE5DC] overflow-hidden">
        <div className="bg-[#140D05] text-white px-5 py-4 flex items-center justify-between">
          <span className="font-display text-base font-bold">Our Store Outlets</span>
          <button
            type="button"
            onClick={() => setStoreLocationsOpen(false)}
            className="w-8 h-8 rounded-lg border border-[#3B2E1E] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 space-y-3">
          {outlets.map((o) => (
            <div key={o.name} className="p-4 rounded-xl border border-[#ECE8E0] bg-[#FAF9F6]">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-[#140D05]">
                <MapPin className="w-4 h-4 text-[#9A6F22]" />
                <span>{o.name}</span>
              </div>
              <p className="text-xs text-[#4B4237] mt-1">{o.addr}</p>
              <p className="text-[11px] text-[#7D7466] mt-1">{o.hours}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TrackOrderView({ initialOrderNumber }: { initialOrderNumber?: string }) {
  const { orders, navigate } = useStore();
  const [query, setQuery] = useState(initialOrderNumber ?? 'DZ-1042');
  const [searched, setSearched] = useState(query);

  const match = orders.find(
    (o) =>
      o.orderNumber.toLowerCase() === searched.trim().toLowerCase() ||
      o.customerPhone.replace(/\D/g, '').endsWith(searched.replace(/\D/g, '') || '___'),
  );

  const steps: { key: Order['status']; label: string }[] = [
    { key: 'pending', label: 'Order Placed' },
    { key: 'confirmed', label: 'Confirmed' },
    { key: 'on_the_way', label: 'On The Way' },
    { key: 'delivered', label: 'Delivered' },
  ];

  const activeIdx = match ? steps.findIndex((s) => s.key === match.status) : -1;

  return (
    <main className="max-w-[880px] mx-auto px-4 lg:px-6 py-10 pb-24">
      <div className="text-center mb-7">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#140D05] mb-2">
          Track Your Order
        </h1>
        <p className="text-sm text-[#6E6354]">
          Enter your Order ID (e.g. DZ-1041, DZ-1042, DZ-1043) or phone number to check live status.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSearched(query);
        }}
        className="flex gap-2 mb-8"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8C7F6D] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Order Number (e.g. DZ-1042) or Phone"
            className="w-full h-12 pl-11 pr-4 rounded-xl bg-white border border-[#DED8CE] text-sm font-mono focus:outline-none focus:border-[#9A6F22]"
          />
        </div>
        <button
          type="submit"
          className="h-12 px-6 rounded-xl bg-[#140D05] hover:bg-[#2B1D0B] text-white text-sm font-bold transition-colors"
        >
          Track
        </button>
      </form>

      {match ? (
        <div className="bg-white border border-[#EAE5DC] rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F2EFE9] pb-4">
            <div>
              <div className="text-xs text-[#7D7466]">Order Number</div>
              <div className="font-mono text-xl font-extrabold text-[#140D05]">{match.orderNumber}</div>
            </div>
            <div className="text-right">
              <div className="text-xs text-[#7D7466]">Placed on {formatShortDate(match.createdAt)}</div>
              <div className="font-mono text-lg font-bold text-[#9A6F22] tabular-nums">
                {formatTaka(match.total)}
              </div>
            </div>
          </div>

          {match.status === 'cancelled' ? (
            <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-sm font-semibold text-[#B91C1C]">
              This order has been cancelled.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {steps.map((st, idx) => {
                const done = idx <= activeIdx;
                return (
                  <div
                    key={st.key}
                    className={`p-3.5 rounded-xl border ${
                      done
                        ? 'bg-[#FDF9EF] border-[#D4B475] text-[#140D05]'
                        : 'bg-[#FAF9F6] border-[#ECE8E0] text-[#9C9284]'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-bold">
                      {done ? (
                        <PackageCheck className="w-4 h-4 text-[#15803D]" />
                      ) : (
                        <Truck className="w-4 h-4" />
                      )}
                      <span>{st.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-[#5E5446]">Items in this Order</h3>
            {match.items.map((item, idx) => (
              <div
                key={`${item.productId}-${idx}`}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FAF9F6] border border-[#EFECE6]"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#17130E] truncate">{item.name}</div>
                  <div className="text-[11px] text-[#7D7466]">Qty: {item.quantity}</div>
                </div>
                <span className="font-mono text-xs font-bold tabular-nums">
                  {formatTaka(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#EAE5DC] rounded-2xl p-10 text-center">
          <p className="text-sm font-semibold text-[#17130E] mb-2">
            No order found for &ldquo;{searched}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop' })}
            className="text-xs font-semibold text-[#9A6F22] hover:underline"
          >
            Back to Shop
          </button>
        </div>
      )}
    </main>
  );
}

export function StoreFooter() {
  const { settings, categories, navigate, setStoreLocationsOpen } = useStore();

  return (
    <footer className="bg-[#140D05] text-[#C9C1B5] pt-12 pb-24 md:pb-10 mt-10">
      <div className="max-w-[1320px] mx-auto px-4 lg:px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-[#291E12]">
        <div className="lg:col-span-4 space-y-3">
          <div className="font-display text-2xl font-extrabold text-white">{settings.storeName}</div>
          <p className="text-xs text-[#9C9284]">{settings.address}</p>
          <p className="text-xs text-[#D4B475] font-medium">{settings.tagline}</p>
        </div>

        <div className="lg:col-span-2 space-y-2 text-xs">
          <h4 className="font-display text-sm font-bold text-white mb-3">Company</h4>
          <button type="button" onClick={() => navigate({ page: 'home' })} className="block hover:text-white">
            Home
          </button>
          <button type="button" onClick={() => navigate({ page: 'shop' })} className="block hover:text-white">
            All Products
          </button>
          <button
            type="button"
            onClick={() => navigate({ page: 'admin', tab: 'dashboard' })}
            className="block hover:text-[#E5C585]"
          >
            Admin & POS Portal
          </button>
        </div>

        <div className="lg:col-span-2 space-y-2 text-xs">
          <h4 className="font-display text-sm font-bold text-white mb-3">Help Center</h4>
          <button type="button" onClick={() => setStoreLocationsOpen(true)} className="block hover:text-white">
            Store Locations
          </button>
          <button type="button" onClick={() => navigate({ page: 'track' })} className="block hover:text-white">
            Track Order
          </button>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop', filterType: 'hot' })}
            className="block hover:text-white"
          >
            Hot Deals
          </button>
        </div>

        <div className="lg:col-span-2 space-y-2 text-xs">
          <h4 className="font-display text-sm font-bold text-white mb-3">Categories</h4>
          {categories.slice(0, 6).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => navigate({ page: 'shop', category: c.name })}
              className="block hover:text-white"
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="lg:col-span-2 space-y-2 text-xs">
          <h4 className="font-display text-sm font-bold text-white mb-3">Contact</h4>
          <p>
            <strong className="text-white">Hotline:</strong>{' '}
            <span className="font-mono">{settings.hotline}</span>
          </p>
          <p>
            <strong className="text-white">WhatsApp:</strong>{' '}
            <span className="font-mono">{settings.whatsapp}</span>
          </p>
          <p>
            <strong className="text-white">Email:</strong> {settings.email}
          </p>
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto px-4 lg:px-6 pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#7D7466]">
        <span>© {new Date().getFullYear()} {settings.storeName} All rights reserved.</span>
        <span>Inside Dhaka {formatTaka(settings.insideDhakaCharge)} · Outside Dhaka {formatTaka(settings.outsideDhakaCharge)}</span>
      </div>
    </footer>
  );
}
