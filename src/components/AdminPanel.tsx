import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Boxes,
  ChevronDown,
  DollarSign,
  Globe,
  Image,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Receipt,
  RefreshCw,
  Settings,
  ShoppingCart,
  Star,
  Tag,
  Ticket,
  Trash2,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { AdminTab, OrderStatus } from '../types/store';
import { formatShortDate, formatTaka, slugify } from '../utils/format';
import { PosTerminal } from './PosTerminal';
import { ProductVisual } from './ProductVisual';

export function AdminPanel({ activeTab }: { activeTab: AdminTab }) {
  const {
    navigate,
    products,
    categories,
    brands,
    orders,
    coupons,
    expenses,
    reviews,
    sliders,
    settings,
    updateOrderStatus,
    addProduct,
    updateProduct,
    deleteProduct,
    addCategory,
    deleteCategory,
    addBrand,
    deleteBrand,
    addCoupon,
    toggleCoupon,
    deleteCoupon,
    addExpense,
    deleteExpense,
    updateSettings,
    deleteSlider,
    resetDemoData,
    showToast,
  } = useStore();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [productsMenuOpen, setProductsMenuOpen] = useState(true);

  // Date filter state for Dashboard
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Order status filter
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | 'all'>('all');

  // Add Product form state
  const [pName, setPName] = useState('');
  const [pBrand, setPBrand] = useState(brands[0]?.name ?? 'Apple');
  const [pCategory, setPCategory] = useState(categories[0]?.name ?? 'Laptop');
  const [pPrice, setPPrice] = useState('');
  const [pRegularPrice, setPRegularPrice] = useState('');
  const [pStock, setPStock] = useState('10');
  const [pImageSrc, setPImageSrc] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pHot, setPHot] = useState(false);

  // Category / Brand / Coupon / Expense quick forms
  const [newCatName, setNewCatName] = useState('');
  const [newCatSub, setNewCatSub] = useState('');
  const [newBrandName, setNewBrandName] = useState('');
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponVal, setNewCouponVal] = useState('500');
  const [newExpTitle, setNewExpTitle] = useState('');
  const [newExpAmount, setNewExpAmount] = useState('');

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const d = o.createdAt.slice(0, 10);
      if (dateFrom && d < dateFrom) return false;
      if (dateTo && d > dateTo) return false;
      return true;
    });
  }, [orders, dateFrom, dateTo]);

  const kpis = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const nonCancelled = filteredOrders.filter((o) => o.status !== 'cancelled');
    const todaySales = orders
      .filter((o) => o.createdAt.slice(0, 10) === todayStr && o.status !== 'cancelled')
      .reduce((s, o) => s + o.total, 0);
    const totalRevenue = nonCancelled.reduce((s, o) => s + o.total, 0);
    const uniqueCustomers = new Set(filteredOrders.map((o) => o.customerPhone)).size;
    const lowStockCount = products.filter((p) => p.stock <= 5).length;

    const counts: Record<OrderStatus, number> = {
      pending: 0,
      confirmed: 0,
      on_the_way: 0,
      delivered: 0,
      cancelled: 0,
    };
    filteredOrders.forEach((o) => {
      counts[o.status] += 1;
    });

    return {
      todaySales,
      periodOrders: filteredOrders.length,
      totalRevenue,
      uniqueCustomers,
      lowStockCount,
      counts,
    };
  }, [filteredOrders, orders, products]);

  // 7-bucket sales series for chart
  const chartPoints = useMemo(() => {
    const days: { label: string; value: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const dt = new Date();
      dt.setDate(dt.getDate() - i);
      const iso = dt.toISOString().slice(0, 10);
      const val = orders
        .filter((o) => o.createdAt.slice(0, 10) === iso && o.status !== 'cancelled')
        .reduce((s, o) => s + o.total, 0);
      days.push({
        label: dt.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit' }),
        value: val,
      });
    }
    return days;
  }, [orders]);

  const maxChartVal = Math.max(10000, ...chartPoints.map((d) => d.value));

  const customerSummaries = useMemo(() => {
    const map = new Map<string, { name: string; phone: string; count: number; spent: number; lastOrder: string }>();
    orders.forEach((o) => {
      const prev = map.get(o.customerPhone);
      if (prev) {
        prev.count += 1;
        prev.spent += o.status !== 'cancelled' ? o.total : 0;
        if (o.createdAt > prev.lastOrder) prev.lastOrder = o.createdAt;
      } else {
        map.set(o.customerPhone, {
          name: o.customerName,
          phone: o.customerPhone,
          count: 1,
          spent: o.status !== 'cancelled' ? o.total : 0,
          lastOrder: o.createdAt,
        });
      }
    });
    return Array.from(map.values());
  }, [orders]);

  const setTab = (tab: AdminTab) => {
    setMobileSidebarOpen(false);
    navigate({ page: 'admin', tab });
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(pPrice);
    const regular = Number(pRegularPrice) || price;
    if (!pName.trim() || !price) return;
    const defaultImageByCategory: Record<string, string> = {
      Phones: 'assets/images/galaxy-s26-ultra.jpg',
      Laptop: 'assets/images/slim-ultrabook.jpg',
      'Smart Watch': 'assets/images/zeblaze-smart-watch.jpg',
      Sounds: 'assets/images/sony-wh1000xm5.jpg',
      'Smart TV': 'assets/images/xiaomi-tv-mini-led.jpg',
      Tablet: 'assets/images/galaxy-tab-s10-ultra.jpg',
      Gadget: 'assets/images/vision-smart-glasses.jpg',
      Accessories: 'assets/images/mibro-earbuds-5.jpg',
    };
    const resolvedImage = pImageSrc.trim() || defaultImageByCategory[pCategory] || 'assets/images/galaxy-s26-ultra.jpg';

    addProduct({
      slug: slugify(pName),
      name: pName.trim(),
      brand: pBrand,
      category: pCategory,
      price,
      regularPrice: Math.max(price, regular),
      stock: Number(pStock) || 0,
      isHotDeal: pHot,
      isNewArrival: true,
      isTopSelling: false,
      imageSrc: resolvedImage,
      visualVariant:
        pCategory === 'Laptop'
          ? 'ultrabook'
          : pCategory === 'Smart Watch'
            ? 'smart_watch'
            : pCategory === 'Sounds'
              ? 'wireless_audio'
              : pCategory === 'Smart TV'
                ? 'smart_tv_svg'
                : pCategory === 'Tablet'
                  ? 'tablet_svg'
                  : 'flagship_phone',
      quickSpecs: [{ label: 'Brand', value: pBrand }, { label: 'Category', value: pCategory }],
      specificationGroups: [
        {
          groupName: 'General',
          rows: [
            { label: 'Brand', value: pBrand },
            { label: 'Category', value: pCategory },
          ],
        },
      ],
      description: pDesc.trim() || `${pName} — 100% original product with official warranty.`,
    });
    setPName('');
    setPPrice('');
    setPRegularPrice('');
    setPImageSrc('');
    setPDesc('');
    setTab('products');
  };

  const navButtonCls = (isActive: boolean) =>
    `w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors ${
      isActive
        ? 'bg-[#FF6B00] text-white font-semibold shadow-sm'
        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
    }`;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0C1322] text-slate-200 w-64 shrink-0 select-none">
      <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between">
        <span className="font-display text-lg font-bold text-white tracking-tight">Admin Panel</span>
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(false)}
          className="lg:hidden p-1 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        <button type="button" onClick={() => setTab('dashboard')} className={navButtonCls(activeTab === 'dashboard')}>
          <LayoutDashboard className="w-4 h-4 shrink-0" />
          <span>Dashboard</span>
        </button>

        <button type="button" onClick={() => setTab('pos')} className={navButtonCls(activeTab === 'pos')}>
          <Receipt className="w-4 h-4 shrink-0" />
          <span>POS</span>
        </button>

        <button type="button" onClick={() => setTab('brands')} className={navButtonCls(activeTab === 'brands')}>
          <Tag className="w-4 h-4 shrink-0" />
          <span>Brands</span>
        </button>

        <button type="button" onClick={() => setTab('categories')} className={navButtonCls(activeTab === 'categories')}>
          <Layers className="w-4 h-4 shrink-0" />
          <span>Categories</span>
        </button>

        {/* Collapsible Products group */}
        <div>
          <button
            type="button"
            onClick={() => setProductsMenuOpen((o) => !o)}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800/80 hover:text-white"
          >
            <span className="flex items-center gap-3">
              <Package className="w-4 h-4" />
              <span>Products</span>
            </span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${productsMenuOpen ? 'rotate-180' : ''}`} />
          </button>
          {productsMenuOpen && (
            <div className="pl-9 pr-2 py-1 space-y-1">
              <button
                type="button"
                onClick={() => setTab('products')}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-xs ${
                  activeTab === 'products' ? 'text-[#FF6B00] font-semibold bg-slate-800/60' : 'text-slate-400 hover:text-white'
                }`}
              >
                All Products
              </button>
              <button
                type="button"
                onClick={() => setTab('add_product')}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-xs ${
                  activeTab === 'add_product' ? 'text-[#FF6B00] font-semibold bg-slate-800/60' : 'text-slate-400 hover:text-white'
                }`}
              >
                Add New
              </button>
            </div>
          )}
        </div>

        <button type="button" onClick={() => setTab('inventory')} className={navButtonCls(activeTab === 'inventory')}>
          <Boxes className="w-4 h-4 shrink-0" />
          <span>Inventory</span>
        </button>

        <button type="button" onClick={() => setTab('orders')} className={navButtonCls(activeTab === 'orders')}>
          <ShoppingCart className="w-4 h-4 shrink-0" />
          <span>Online Orders</span>
        </button>

        <button type="button" onClick={() => setTab('customers')} className={navButtonCls(activeTab === 'customers')}>
          <Users className="w-4 h-4 shrink-0" />
          <span>Customers</span>
        </button>

        <button type="button" onClick={() => setTab('expenses')} className={navButtonCls(activeTab === 'expenses')}>
          <DollarSign className="w-4 h-4 shrink-0" />
          <span>Expenses</span>
        </button>

        <button type="button" onClick={() => setTab('reports')} className={navButtonCls(activeTab === 'reports')}>
          <BarChart3 className="w-4 h-4 shrink-0" />
          <span>Reports</span>
        </button>

        <button type="button" onClick={() => setTab('coupons')} className={navButtonCls(activeTab === 'coupons')}>
          <Ticket className="w-4 h-4 shrink-0" />
          <span>Coupons</span>
        </button>

        <button type="button" onClick={() => setTab('reviews')} className={navButtonCls(activeTab === 'reviews')}>
          <Star className="w-4 h-4 shrink-0" />
          <span>Product Reviews</span>
        </button>

        <button type="button" onClick={() => setTab('sliders')} className={navButtonCls(activeTab === 'sliders')}>
          <Image className="w-4 h-4 shrink-0" />
          <span>Sliders</span>
        </button>

        <button type="button" onClick={() => setTab('settings')} className={navButtonCls(activeTab === 'settings')}>
          <Settings className="w-4 h-4 shrink-0" />
          <span>Settings</span>
        </button>
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block sticky top-0 h-screen">{sidebarContent}</aside>

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileSidebarOpen(false)} />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar matching screenshot 1 */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 lg:px-7 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
              aria-label="Open admin menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-slate-100 text-xs font-semibold text-slate-700"
            >
              <Globe className="w-4 h-4 text-slate-500" />
              <span>Web</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('pos')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                activeTab === 'pos' ? 'bg-orange-50 text-[#FF6B00]' : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              <Receipt className="w-4 h-4" />
              <span>POS</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setTab('orders')}
              aria-label="Pending orders notification"
              className="relative p-2 rounded-lg hover:bg-slate-100 text-slate-600"
            >
              <Bell className="w-4 h-4" />
              {kpis.counts.pending > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#FF6B00]" />
              )}
            </button>
            <div className="hidden sm:block text-right leading-tight">
              <div className="text-xs font-bold text-slate-900">Admin</div>
              <div className="text-[10px] text-slate-400">Store Manager</div>
            </div>
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Exit</span>
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="p-4 lg:p-7 flex-1 space-y-6 max-w-[1440px] w-full mx-auto">
          {activeTab === 'dashboard' && (
            <>
              {/* Title + Date Filter */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold text-slate-900">Dashboard</h1>
                  <p className="text-xs text-slate-500">Live store metrics across Web & POS channels</p>
                </div>

                <div className="flex flex-wrap items-end gap-2.5">
                  <div>
                    <label className="block text-[10px] font-medium text-slate-500 mb-1">From</label>
                    <input
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                      className="h-9 px-3 rounded-lg bg-white border border-slate-200 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-medium text-slate-500 mb-1">To</label>
                    <input
                      type="date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                      className="h-9 px-3 rounded-lg bg-white border border-slate-200 text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDateFrom('');
                      setDateTo('');
                    }}
                    className="h-9 px-4 rounded-lg bg-[#FF6B00] hover:bg-[#E05E00] text-white text-xs font-bold"
                  >
                    {dateFrom || dateTo ? 'Reset' : 'Filter'}
                  </button>
                </div>
              </div>

              {/* 5 Top KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                      Today&apos;s Sales
                    </div>
                    <div className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                      {formatTaka(kpis.todaySales)}
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                    <ShoppingCart className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                      Orders (Period)
                    </div>
                    <div className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                      {kpis.periodOrders}
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                      Revenue (Period)
                    </div>
                    <div className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                      {formatTaka(kpis.totalRevenue)}
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                      Customers
                    </div>
                    <div className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                      {kpis.uniqueCustomers}
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                      Low Stock
                    </div>
                    <div className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                      {kpis.lowStockCount}
                    </div>
                  </div>
                </div>
              </div>

              {/* 5 Order Status Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                {[
                  { key: 'pending' as OrderStatus, label: 'Pending Orders', bg: 'bg-amber-50/90 border-amber-200', txt: 'text-amber-700' },
                  { key: 'confirmed' as OrderStatus, label: 'Confirmed', bg: 'bg-blue-50/90 border-blue-200', txt: 'text-blue-700' },
                  { key: 'on_the_way' as OrderStatus, label: 'On The Way', bg: 'bg-indigo-50/90 border-indigo-200', txt: 'text-indigo-700' },
                  { key: 'delivered' as OrderStatus, label: 'Delivered', bg: 'bg-emerald-50/90 border-emerald-200', txt: 'text-emerald-700' },
                  { key: 'cancelled' as OrderStatus, label: 'Cancelled', bg: 'bg-rose-50/90 border-rose-200', txt: 'text-rose-700' },
                ].map((card) => (
                  <button
                    key={card.key}
                    type="button"
                    onClick={() => {
                      setOrderStatusFilter(card.key);
                      setTab('orders');
                    }}
                    className={`text-left border rounded-xl p-4 transition-transform hover:-translate-y-0.5 ${card.bg}`}
                  >
                    <div className={`font-mono text-2xl font-extrabold tabular-nums ${card.txt}`}>
                      {kpis.counts[card.key]}
                    </div>
                    <div className={`text-xs font-medium mt-1 ${card.txt}`}>{card.label}</div>
                  </button>
                ))}
              </div>

              {/* Chart + Recent Orders Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-sm font-bold text-slate-900">Sales Last 7 Days</h2>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      Total: {formatTaka(kpis.totalRevenue)}
                    </span>
                  </div>
                  <div className="h-56 flex items-end justify-between gap-3 pt-4 border-b border-slate-100 pb-2">
                    {chartPoints.map((pt) => {
                      const pct = Math.max(4, Math.round((pt.value / maxChartVal) * 100));
                      return (
                        <div key={pt.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                          <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                            {pt.value > 0 ? formatTaka(pt.value) : ''}
                          </span>
                          <div className="w-full max-w-[40px] bg-slate-100 rounded-t-lg h-40 flex items-end overflow-hidden">
                            <div
                              style={{ height: `${pct}%` }}
                              className="w-full bg-gradient-to-t from-[#FF6B00] to-[#FFA24C] rounded-t-lg transition-all"
                            />
                          </div>
                          <span className="font-mono text-[10px] text-slate-500 tabular-nums">{pt.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-sm font-bold text-slate-900">Recent Orders</h2>
                    <button
                      type="button"
                      onClick={() => setTab('orders')}
                      className="text-xs font-semibold text-[#FF6B00] hover:underline"
                    >
                      View all
                    </button>
                  </div>
                  <div className="overflow-x-auto flex-1">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 text-[10px] text-slate-400 uppercase">
                          <th className="py-2 pr-2">#</th>
                          <th className="py-2 pr-2">Customer</th>
                          <th className="py-2 pr-2 text-right">Total</th>
                          <th className="py-2 pr-2">Status</th>
                          <th className="py-2 text-right">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredOrders.slice(0, 6).map((o) => (
                          <tr key={o.id} className="hover:bg-slate-50">
                            <td className="py-2.5 pr-2 font-mono font-semibold text-slate-900">{o.orderNumber}</td>
                            <td className="py-2.5 pr-2 truncate max-w-[110px]">{o.customerName}</td>
                            <td className="py-2.5 pr-2 text-right font-mono font-bold tabular-nums">
                              {formatTaka(o.total)}
                            </td>
                            <td className="py-2.5 pr-2 capitalize text-slate-600">{o.status.replace(/_/g, ' ')}</td>
                            <td className="py-2.5 text-right font-mono text-[11px] text-slate-500">
                              {formatShortDate(o.createdAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'pos' && <PosTerminal />}

          {activeTab === 'products' && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-display text-lg font-bold text-slate-900">
                  All Products ({products.length})
                </h1>
                <button
                  type="button"
                  onClick={() => setTab('add_product')}
                  className="h-9 px-4 rounded-lg bg-[#FF6B00] text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Product</span>
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                      <th className="py-2.5 pr-3">Product</th>
                      <th className="py-2.5 pr-3">Category</th>
                      <th className="py-2.5 pr-3 text-right">Offer Price</th>
                      <th className="py-2.5 pr-3 text-right">Stock</th>
                      <th className="py-2.5 pr-3">Hot Deal</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {products.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="py-3 pr-3 flex items-center gap-3 min-w-[240px]">
                          <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 p-1 shrink-0">
                            <ProductVisual variant={p.visualVariant} imageSrc={p.imageSrc} alt={p.name} />
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900 line-clamp-1">{p.name}</div>
                            <div className="text-[11px] text-slate-500">{p.brand}</div>
                          </div>
                        </td>
                        <td className="py-3 pr-3 text-slate-600">{p.category}</td>
                        <td className="py-3 pr-3 text-right font-mono font-bold tabular-nums">
                          {formatTaka(p.price)}
                        </td>
                        <td className="py-3 pr-3 text-right font-mono tabular-nums">{p.stock}</td>
                        <td className="py-3 pr-3">
                          <button
                            type="button"
                            onClick={() => updateProduct(p.id, { isHotDeal: !p.isHotDeal })}
                            className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                              p.isHotDeal ? 'bg-orange-100 text-orange-800' : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {p.isHotDeal ? 'Active' : 'Off'}
                          </button>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => deleteProduct(p.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600"
                            aria-label={`Delete ${p.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'add_product' && (
            <form
              onSubmit={handleCreateProduct}
              className="max-w-2xl bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <h1 className="font-display text-lg font-bold text-slate-900">Add New Product</h1>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="e.g. Apple iPhone 17 Pro Max 256GB"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Brand</label>
                  <select
                    value={pBrand}
                    onChange={(e) => setPBrand(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.name}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Offer Price (৳) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Regular Price (৳)</label>
                  <input
                    type="number"
                    min={1}
                    value={pRegularPrice}
                    onChange={(e) => setPRegularPrice(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Initial Stock</label>
                  <input
                    type="number"
                    min={0}
                    value={pStock}
                    onChange={(e) => setPStock(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Product Image Path (starts with assets/images/)
                </label>
                <input
                  type="text"
                  value={pImageSrc}
                  onChange={(e) => setPImageSrc(e.target.value)}
                  placeholder="assets/images/galaxy-s26-ultra.jpg (optional)"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  className="w-full p-3 rounded-lg border border-slate-200 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input type="checkbox" checked={pHot} onChange={(e) => setPHot(e.target.checked)} />
                <span>Mark as Hot Deal</span>
              </label>
              <button
                type="submit"
                className="h-10 px-6 rounded-lg bg-[#FF6B00] hover:bg-[#E05E00] text-white text-xs font-bold"
              >
                Publish Product to Storefront
              </button>
            </form>
          )}

          {activeTab === 'inventory' && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <h1 className="font-display text-lg font-bold text-slate-900">Inventory Stock Control</h1>
              <div className="divide-y divide-slate-100">
                {products.map((p) => (
                  <div key={p.id} className="py-3 flex flex-wrap items-center justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-slate-900 truncate">{p.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {p.brand} · {p.category} ·{' '}
                        <span className={p.stock <= 5 ? 'text-rose-600 font-bold' : 'text-emerald-600'}>
                          {p.stock <= 5 ? 'Low Stock' : 'Healthy'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateProduct(p.id, { stock: Math.max(0, p.stock - 1) })}
                        className="w-8 h-8 rounded-lg border border-slate-200 font-bold"
                      >
                        -
                      </button>
                      <span className="w-10 text-center font-mono text-sm font-bold tabular-nums">{p.stock}</span>
                      <button
                        type="button"
                        onClick={() => updateProduct(p.id, { stock: p.stock + 5 })}
                        className="px-2.5 h-8 rounded-lg bg-slate-900 text-white text-xs font-bold"
                      >
                        +5
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-display text-lg font-bold text-slate-900">Orders Management</h1>
                <div className="flex flex-wrap gap-1.5">
                  {(['all', 'pending', 'confirmed', 'on_the_way', 'delivered', 'cancelled'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setOrderStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize ${
                        orderStatusFilter === st
                          ? 'bg-[#FF6B00] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {st.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                      <th className="py-2.5 pr-3">Order #</th>
                      <th className="py-2.5 pr-3">Customer</th>
                      <th className="py-2.5 pr-3">Channel</th>
                      <th className="py-2.5 pr-3">Items</th>
                      <th className="py-2.5 pr-3 text-right">Total</th>
                      <th className="py-2.5 pr-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders
                      .filter((o) => orderStatusFilter === 'all' || o.status === orderStatusFilter)
                      .map((o) => (
                        <tr key={o.id} className="hover:bg-slate-50">
                          <td className="py-3 pr-3 font-mono font-bold text-slate-900">{o.orderNumber}</td>
                          <td className="py-3 pr-3">
                            <div className="font-semibold text-slate-900">{o.customerName}</div>
                            <div className="font-mono text-[11px] text-slate-500">{o.customerPhone}</div>
                          </td>
                          <td className="py-3 pr-3 uppercase font-mono text-[11px] text-slate-600">{o.source}</td>
                          <td className="py-3 pr-3 text-slate-600 max-w-[240px] truncate">
                            {o.items.map((i) => `${i.name} (×${i.quantity})`).join(', ')}
                          </td>
                          <td className="py-3 pr-3 text-right font-mono font-bold tabular-nums">
                            {formatTaka(o.total)}
                          </td>
                          <td className="py-3 pr-3">
                            <select
                              value={o.status}
                              onChange={(e) => updateOrderStatus(o.id, e.target.value as OrderStatus)}
                              className="h-8 px-2 rounded-lg border border-slate-200 text-xs font-semibold capitalize bg-white"
                            >
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="on_the_way">On The Way</option>
                              <option value="delivered">Delivered</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'categories' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <h1 className="font-display text-lg font-bold text-slate-900">Categories</h1>
                <div className="divide-y divide-slate-100">
                  {categories.map((c) => (
                    <div key={c.id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-bold text-slate-900">{c.name}</div>
                        <div className="text-xs text-slate-500">{c.subBrands.join(' · ')}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteCategory(c.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addCategory(
                    newCatName,
                    newCatSub.split(',').map((s) => s.trim()).filter(Boolean),
                  );
                  setNewCatName('');
                  setNewCatSub('');
                }}
                className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-3 h-fit"
              >
                <h2 className="font-display text-base font-bold">Add Category</h2>
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Category Name (e.g. Cameras)"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  value={newCatSub}
                  onChange={(e) => setNewCatSub(e.target.value)}
                  placeholder="Sub-brands comma separated (Sony, Canon)"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs"
                />
                <button type="submit" className="h-9 px-4 rounded-lg bg-[#FF6B00] text-white text-xs font-bold">
                  Save Category
                </button>
              </form>
            </div>
          )}

          {activeTab === 'brands' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <h1 className="font-display text-lg font-bold text-slate-900">Brands</h1>
                <div className="divide-y divide-slate-100">
                  {brands.map((b) => (
                    <div key={b.id} className="py-2.5 flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-900">{b.name}</span>
                      <button
                        type="button"
                        onClick={() => deleteBrand(b.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addBrand(newBrandName, ['Laptop']);
                  setNewBrandName('');
                }}
                className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-3 h-fit"
              >
                <h2 className="font-display text-base font-bold">Add Brand</h2>
                <input
                  type="text"
                  required
                  value={newBrandName}
                  onChange={(e) => setNewBrandName(e.target.value)}
                  placeholder="Brand Name"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs"
                />
                <button type="submit" className="h-9 px-4 rounded-lg bg-[#FF6B00] text-white text-xs font-bold">
                  Add Brand
                </button>
              </form>
            </div>
          )}

          {activeTab === 'customers' && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <h1 className="font-display text-lg font-bold text-slate-900">Customers ({customerSummaries.length})</h1>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                      <th className="py-2 pr-3">Name</th>
                      <th className="py-2 pr-3">Phone</th>
                      <th className="py-2 pr-3 text-right">Orders</th>
                      <th className="py-2 pr-3 text-right">Total Spent</th>
                      <th className="py-2 text-right">Last Order</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customerSummaries.map((c) => (
                      <tr key={c.phone}>
                        <td className="py-2.5 pr-3 font-semibold text-slate-900">{c.name}</td>
                        <td className="py-2.5 pr-3 font-mono text-slate-600">{c.phone}</td>
                        <td className="py-2.5 pr-3 text-right font-mono tabular-nums">{c.count}</td>
                        <td className="py-2.5 pr-3 text-right font-mono font-bold tabular-nums">
                          {formatTaka(c.spent)}
                        </td>
                        <td className="py-2.5 text-right font-mono text-slate-500">
                          {formatShortDate(c.lastOrder)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'coupons' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <h1 className="font-display text-lg font-bold text-slate-900">Active Coupons</h1>
                <div className="divide-y divide-slate-100">
                  {coupons.map((c) => (
                    <div key={c.id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <div className="font-mono text-sm font-bold text-slate-900">{c.code}</div>
                        <div className="text-xs text-slate-500">
                          {c.discountType === 'percent' ? `${c.value}% off` : `${formatTaka(c.value)} off`} · Min spend{' '}
                          {formatTaka(c.minSpend)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleCoupon(c.id)}
                          className={`px-2.5 py-1 rounded text-xs font-semibold ${
                            c.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {c.active ? 'Active' : 'Paused'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCoupon(c.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addCoupon({
                    code: newCouponCode,
                    discountType: 'fixed',
                    value: Number(newCouponVal) || 500,
                    minSpend: 3000,
                    active: true,
                  });
                  setNewCouponCode('');
                }}
                className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-3 h-fit"
              >
                <h2 className="font-display text-base font-bold">Create Coupon</h2>
                <input
                  type="text"
                  required
                  value={newCouponCode}
                  onChange={(e) => setNewCouponCode(e.target.value)}
                  placeholder="Code (e.g. EID2000)"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs font-mono uppercase"
                />
                <input
                  type="number"
                  required
                  min={50}
                  value={newCouponVal}
                  onChange={(e) => setNewCouponVal(e.target.value)}
                  placeholder="Discount Amount (৳)"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs font-mono"
                />
                <button type="submit" className="h-9 px-4 rounded-lg bg-[#FF6B00] text-white text-xs font-bold">
                  Create Coupon
                </button>
              </form>
            </div>
          )}

          {(activeTab === 'expenses' || activeTab === 'reports') && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <h1 className="font-display text-lg font-bold text-slate-900">
                  {activeTab === 'reports' ? 'Financial Report & Expenses' : 'Store Expenses'}
                </h1>
                <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                  <div>
                    <div className="text-slate-500">Gross Revenue</div>
                    <div className="font-mono text-base font-bold text-slate-900 tabular-nums">
                      {formatTaka(kpis.totalRevenue)}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Total Expenses</div>
                    <div className="font-mono text-base font-bold text-rose-600 tabular-nums">
                      {formatTaka(expenses.reduce((s, e) => s + e.amount, 0))}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Net Balance</div>
                    <div className="font-mono text-base font-bold text-emerald-700 tabular-nums">
                      {formatTaka(kpis.totalRevenue - expenses.reduce((s, e) => s + e.amount, 0))}
                    </div>
                  </div>
                </div>
                <div className="divide-y divide-slate-100">
                  {expenses.map((ex) => (
                    <div key={ex.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-semibold text-slate-900">{ex.title}</div>
                        <div className="text-slate-500">{ex.category} · {ex.date}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-rose-600 tabular-nums">
                          -{formatTaka(ex.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteExpense(ex.id)}
                          className="p-1 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addExpense({
                    title: newExpTitle,
                    category: 'Operations',
                    amount: Number(newExpAmount) || 0,
                    date: new Date().toISOString().slice(0, 10),
                  });
                  setNewExpTitle('');
                  setNewExpAmount('');
                }}
                className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-3 h-fit"
              >
                <h2 className="font-display text-base font-bold">Record Expense</h2>
                <input
                  type="text"
                  required
                  value={newExpTitle}
                  onChange={(e) => setNewExpTitle(e.target.value)}
                  placeholder="Expense Title"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs"
                />
                <input
                  type="number"
                  required
                  min={1}
                  value={newExpAmount}
                  onChange={(e) => setNewExpAmount(e.target.value)}
                  placeholder="Amount (৳)"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs font-mono"
                />
                <button type="submit" className="h-9 px-4 rounded-lg bg-[#FF6B00] text-white text-xs font-bold">
                  Add Expense
                </button>
              </form>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h1 className="font-display text-lg font-bold text-slate-900">Customer Reviews ({reviews.length})</h1>
              <div className="divide-y divide-slate-100">
                {reviews.map((r) => {
                  const prod = products.find((p) => p.id === r.productId);
                  return (
                    <div key={r.id} className="py-3 text-xs">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-slate-900">{r.author} · {r.rating}/5</span>
                        <span className="text-slate-400">{formatShortDate(r.createdAt)}</span>
                      </div>
                      <div className="text-[#FF6B00] font-medium mb-1">{prod?.name ?? 'Product'}</div>
                      <p className="text-slate-600">{r.comment}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'sliders' && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <h1 className="font-display text-lg font-bold text-slate-900">Hero Sliders ({sliders.length})</h1>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sliders.map((s) => (
                  <div key={s.id} className="border border-slate-200 rounded-xl overflow-hidden">
                    <img src={s.imageSrc} alt={s.title} className="w-full h-36 object-cover" />
                    <div className="p-4 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-slate-900">{s.title}</div>
                        <div className="text-[11px] text-slate-500">{s.eyebrow}</div>
                      </div>
                      {sliders.length > 1 && (
                        <button
                          type="button"
                          onClick={() => deleteSlider(s.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-2xl bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h1 className="font-display text-lg font-bold text-slate-900">Store Settings</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Store Name</label>
                  <input
                    type="text"
                    value={settings.storeName}
                    onChange={(e) => updateSettings({ storeName: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Hotline</label>
                  <input
                    type="text"
                    value={settings.hotline}
                    onChange={(e) => updateSettings({ hotline: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Inside Dhaka Delivery (৳)</label>
                  <input
                    type="number"
                    value={settings.insideDhakaCharge}
                    onChange={(e) => updateSettings({ insideDhakaCharge: Number(e.target.value) || 0 })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Outside Dhaka Delivery (৳)</label>
                  <input
                    type="number"
                    value={settings.outsideDhakaCharge}
                    onChange={(e) => updateSettings({ outsideDhakaCharge: Number(e.target.value) || 0 })}
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs font-mono"
                  />
                </div>
              </div>
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => showToast('Settings saved automatically')}
                  className="h-9 px-4 rounded-lg bg-[#FF6B00] text-white text-xs font-bold"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={resetDemoData}
                  className="h-9 px-4 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reset Demo Data</span>
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
