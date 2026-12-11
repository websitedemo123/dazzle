import { useMemo, useState } from 'react';
import { CheckCircle2, Minus, Plus, Printer, Receipt, Search, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Order } from '../types/store';
import { formatShortDate, formatTaka } from '../utils/format';
import { ProductVisual } from './ProductVisual';

export function PosTerminal() {
  const { products, categories, placeOrder, settings, showToast } = useStore();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [posCart, setPosCart] = useState<{ productId: string; quantity: number }[]>([]);
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [customerPhone, setCustomerPhone] = useState('+8801700000000');
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'cash_pos' | 'card' | 'bkash' | 'nagad'>('cash_pos');
  const [lastReceipt, setLastReceipt] = useState<Order | null>(null);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat = catFilter === 'All' || p.category === catFilter;
      const q = search.trim().toLowerCase();
      const matchesQ =
        !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [products, catFilter, search]);

  const subtotal = useMemo(() => {
    return posCart.reduce((sum, item) => {
      const prod = products.find((p) => p.id === item.productId);
      return sum + (prod ? prod.price * item.quantity : 0);
    }, 0);
  }, [posCart, products]);

  const netTotal = Math.max(0, subtotal - Math.max(0, discount));

  const addItem = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod || prod.stock <= 0) {
      showToast('Item out of stock');
      return;
    }
    setPosCart((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (existing) {
        if (existing.quantity >= prod.stock) return prev;
        return prev.map((i) => (i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { productId, quantity: 1 }];
    });
  };

  const updateQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      setPosCart((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    const prod = products.find((p) => p.id === productId);
    const max = prod ? prod.stock : 99;
    setPosCart((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(max, qty) } : i)),
    );
  };

  const handleCompleteSale = () => {
    if (posCart.length === 0) return;
    const order = placeOrder({
      customerName: customerName.trim() || 'Walk-in Customer',
      customerPhone: customerPhone.trim() || settings.hotline,
      shippingAddress: `POS Counter — ${settings.address}`,
      deliveryZone: 'store_pickup',
      paymentMethod,
      source: 'pos',
      items: posCart,
      manualDiscount: Math.max(0, discount),
    });
    setLastReceipt(order);
    setPosCart([]);
    setDiscount(0);
    showToast(`POS Sale ${order.orderNumber} completed!`);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* Left: Catalog Picker */}
      <div className="xl:col-span-7 space-y-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU by product name or brand..."
              className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {['All', ...categories.map((c) => c.name)].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  catFilter === cat
                    ? 'bg-[#FF6B00] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {filteredProducts.map((prod) => (
            <button
              key={prod.id}
              type="button"
              onClick={() => addItem(prod.id)}
              disabled={prod.stock <= 0}
              className="text-left bg-white border border-slate-200 hover:border-[#FF6B00] rounded-xl p-3 transition-all flex flex-col justify-between disabled:opacity-45"
            >
              <div>
                <div className="aspect-[4/3] bg-slate-50 rounded-lg p-2 mb-2 flex items-center justify-center">
                  <ProductVisual
                    variant={prod.visualVariant}
                    imageSrc={prod.imageSrc}
                    alt={prod.name}
                  />
                </div>
                <div className="text-[11px] font-medium text-slate-500">{prod.brand}</div>
                <div className="text-xs font-semibold text-slate-900 line-clamp-2 mb-1.5">{prod.name}</div>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100">
                <span className="font-mono text-xs font-bold text-[#FF6B00] tabular-nums">
                  {formatTaka(prod.price)}
                </span>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                  Stock: {prod.stock}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right: Billing Terminal */}
      <div className="xl:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 sticky top-20">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
            <Receipt className="w-4.5 h-4.5 text-[#FF6B00]" />
            <span>POS Billing Cart</span>
          </div>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {posCart.reduce((s, c) => s + c.quantity, 0)} items
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">Customer Name</label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#FF6B00]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">Phone</label>
            <input
              type="text"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs font-mono focus:outline-none focus:border-[#FF6B00]"
            />
          </div>
        </div>

        <div className="max-h-[260px] overflow-y-auto divide-y divide-slate-100">
          {posCart.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              <ShoppingBag className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              Click any product on the left to add to POS bill
            </div>
          ) : (
            posCart.map((entry) => {
              const p = products.find((x) => x.id === entry.productId);
              if (!p) return null;
              return (
                <div key={p.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-slate-900 truncate">{p.name}</div>
                    <div className="font-mono text-[11px] text-slate-500 tabular-nums">
                      {formatTaka(p.price)} × {entry.quantity}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateQty(p.id, entry.quantity - 1)}
                      className="w-6 h-6 rounded border border-slate-200 flex items-center justify-center hover:bg-slate-50"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center font-mono text-xs font-bold tabular-nums">
                      {entry.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(p.id, entry.quantity + 1)}
                      className="w-6 h-6 rounded border border-slate-200 flex items-center justify-center hover:bg-slate-50"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateQty(p.id, 0)}
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="border-t border-slate-100 pt-3 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Discount (৳)</span>
            <input
              type="number"
              min={0}
              value={discount}
              onChange={(e) => setDiscount(Number(e.target.value) || 0)}
              className="w-28 h-8 px-2.5 rounded-lg border border-slate-200 text-right font-mono font-semibold"
            />
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {[
              { id: 'cash_pos', label: 'Cash' },
              { id: 'card', label: 'Card' },
              { id: 'bkash', label: 'bKash' },
              { id: 'nagad', label: 'Nagad' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setPaymentMethod(m.id as typeof paymentMethod)}
                className={`h-8 rounded-lg text-[11px] font-semibold border transition-colors ${
                  paymentMethod === m.id
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-100">
            <span>Net Total</span>
            <span className="font-mono text-lg text-[#FF6B00] tabular-nums">{formatTaka(netTotal)}</span>
          </div>

          <button
            type="button"
            disabled={posCart.length === 0}
            onClick={handleCompleteSale}
            className="w-full h-11 rounded-xl bg-[#FF6B00] hover:bg-[#E05E00] text-white text-xs font-bold transition-colors disabled:opacity-40"
          >
            Complete Sale & Generate Invoice
          </button>
        </div>

        {lastReceipt && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-emerald-800 inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Invoice #{lastReceipt.orderNumber} Paid
              </span>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-emerald-300 text-emerald-800 font-semibold"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
            </div>
            <div className="text-emerald-700">
              {lastReceipt.customerName} · {formatShortDate(lastReceipt.createdAt)} ·{' '}
              <strong className="font-mono">{formatTaka(lastReceipt.total)}</strong>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
