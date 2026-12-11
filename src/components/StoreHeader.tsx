import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  ChevronRight,
  Home,
  LayoutDashboard,
  LayoutGrid,
  MapPin,
  Menu,
  Phone,
  Receipt,
  Search,
  ShoppingBag,
  ShoppingCart,
  Truck,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatTaka } from '../utils/format';

export function StoreHeader() {
  const {
    view,
    navigate,
    categories,
    products,
    settings,
    cartCount,
    cartSubtotal,
    setCartOpen,
    setStoreLocationsOpen,
    showToast,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchPanelOpen, setSearchPanelOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [expandedMobileCat, setExpandedMobileCat] = useState<string | null>(null);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileAccountOpen, setMobileAccountOpen] = useState(false);
  const [cartPulseKey, setCartPulseKey] = useState(0);

  const searchRef = useRef<HTMLDivElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const headerSearchInputRef = useRef<HTMLInputElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (mobileSearchOpen) {
      window.setTimeout(() => mobileSearchInputRef.current?.focus(), 80);
    }
  }, [mobileSearchOpen]);

  useEffect(() => {
    if (searchPanelOpen) {
      window.setTimeout(() => headerSearchInputRef.current?.focus(), 60);
    }
  }, [searchPanelOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        searchRef.current &&
        !searchRef.current.contains(target) &&
        (!searchButtonRef.current || !searchButtonRef.current.contains(target))
      ) {
        setSearchFocused(false);
        setSearchPanelOpen(false);
      }
      if (navRef.current && !navRef.current.contains(target)) {
        setExploreOpen(false);
        setHoveredCategory(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchFocused(false);
        setSearchPanelOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const searchMatches = searchQuery.trim()
    ? products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.category.toLowerCase().includes(searchQuery.toLowerCase()),
        )
        .slice(0, 6)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    setSearchPanelOpen(false);
    navigate({ page: 'shop', search: searchQuery.trim() || undefined });
  };

  return (
    <>
      {/* Top Info Bar */}
      <div className="bg-white border-b border-[#EFECE6] text-xs text-[#3D352B] hidden md:block">
        <div className="max-w-[1320px] mx-auto px-4 lg:px-6 h-9 flex items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => navigate({ page: 'shop', filterType: 'new' })}
              className="font-medium hover:text-[#9A6F22] transition-colors whitespace-nowrap"
            >
              New Arrivals
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'track' })}
              className="font-semibold text-[#9A6F22] hover:underline whitespace-nowrap"
            >
              Track Your Order
            </button>
          </div>
          <div className="flex items-center gap-5 text-[#5A5043]">
            <a href={`tel:${settings.hotline}`} className="flex items-center gap-1.5 hover:text-[#140D05] whitespace-nowrap">
              <Phone className="w-3.5 h-3.5" />
              <span className="font-mono tabular-nums">{settings.hotline}</span>
            </a>
            <span className="flex items-center gap-1.5 truncate max-w-[300px]">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{settings.address}</span>
            </span>
            <button
              type="button"
              onClick={() => navigate({ page: 'admin', tab: 'dashboard' })}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#140D05] text-[#E5C585] hover:bg-[#2A1D0E] font-medium transition-colors whitespace-nowrap"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Admin & POS</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Dark Header */}
      <header className="sticky top-0 z-40 bg-[#140D05] text-white shadow-md">
        <div className="max-w-[1320px] mx-auto px-4 lg:px-6 py-2.5 flex items-center justify-between gap-3 md:gap-6">
          {/* Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="font-display text-2xl sm:text-[26px] font-extrabold tracking-tight text-white hover:text-[#E5C585] transition-colors whitespace-nowrap shrink-0"
            >
              {settings.storeName}
            </button>
          </div>

          {/* Primary Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#E8E2D7] shrink-0">
            <button
              type="button"
              onClick={() => navigate({ page: 'shop' })}
              className="hover:text-[#E5C585] transition-colors whitespace-nowrap shrink-0"
            >
              Shop
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'shop', filterType: 'new' })}
              className="hover:text-[#E5C585] transition-colors whitespace-nowrap shrink-0"
            >
              New Arrivals
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'track' })}
              className="px-3.5 py-1.5 rounded-lg border border-[#7A6136] text-[#F0D79E] hover:bg-[#2A1C0A] transition-colors whitespace-nowrap shrink-0"
            >
              Track Order
            </button>
          </nav>

          {/* Right Action Controls: Search + Account + Cart + Mobile Menu */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              ref={searchButtonRef}
              type="button"
              onClick={() => {
                setSearchPanelOpen((prev) => !prev);
                setSearchFocused(true);
              }}
              title="Search products"
              aria-label="Toggle product search"
              aria-expanded={searchPanelOpen}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                searchPanelOpen
                  ? 'bg-[#DEC087] text-[#140D05]'
                  : 'bg-white text-[#140D05] hover:bg-[#F5EFE4]'
              }`}
            >
              {searchPanelOpen ? <X className="w-4.5 h-4.5" /> : <Search className="w-4.5 h-4.5" />}
            </button>

            <button
              type="button"
              onClick={() => navigate({ page: 'admin', tab: 'dashboard' })}
              title="Open Admin Panel & POS"
              aria-label="Open Admin Panel"
              className="w-10 h-10 rounded-xl bg-white text-[#140D05] hover:bg-[#F5EFE4] flex items-center justify-center transition-colors"
            >
              <User className="w-4.5 h-4.5" />
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Open shopping cart"
              className="relative w-10 h-10 rounded-xl bg-white text-[#140D05] hover:bg-[#F5EFE4] flex items-center justify-center transition-colors"
            >
              <ShoppingCart className="w-4.5 h-4.5" />
              <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#D4A74A] text-[#140D05] font-mono text-[11px] font-bold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open mobile menu"
              className="md:hidden w-10 h-10 rounded-xl border border-[#4A3B28] text-white flex items-center justify-center"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Expandable Pop-out Search Bar when Search Icon is clicked */}
        <AnimatePresence>
          {searchPanelOpen && (
            <motion.div
              ref={searchRef}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="overflow-visible border-t border-[#2A1F12] bg-[#1A1107]"
            >
              <div className="max-w-[1320px] mx-auto px-4 lg:px-6 py-3 relative">
                <form onSubmit={handleSearchSubmit} className="relative max-w-2xl mx-auto flex items-center">
                  <Search className="w-4 h-4 text-[#7D7466] absolute left-3.5 pointer-events-none" />
                  <input
                    ref={headerSearchInputRef}
                    type="text"
                    value={searchQuery}
                    onFocus={() => setSearchFocused(true)}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSearchFocused(true);
                    }}
                    placeholder="Search for the item (phones, laptops, watches...)"
                    aria-label="Search for products"
                    className="w-full h-10 pl-10 pr-20 rounded-xl bg-white text-[#17130E] placeholder:text-[#8E8577] text-sm focus:outline-none focus:ring-2 focus:ring-[#D4B475]"
                  />
                  <div className="absolute right-2 flex items-center gap-1">
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          headerSearchInputRef.current?.focus();
                        }}
                        aria-label="Clear search"
                        className="p-1.5 text-[#7D7466] hover:text-[#17130E]"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="submit"
                      className="px-2.5 py-1 rounded-lg bg-[#140D05] text-[#E5C585] text-xs font-semibold hover:bg-[#2A1C0A] transition-colors"
                    >
                      Go
                    </button>
                  </div>
                </form>

                {searchFocused && searchQuery.trim().length > 0 && (
                  <div className="max-w-2xl mx-auto relative">
                    <div className="absolute left-0 right-0 top-2 bg-white text-[#17130E] rounded-2xl shadow-xl border border-[#EAE6DF] overflow-hidden z-50">
                      {searchMatches.length > 0 ? (
                        <div className="divide-y divide-[#F3EFE8]">
                          {searchMatches.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setSearchFocused(false);
                                setSearchPanelOpen(false);
                                navigate({ page: 'product', productId: item.id });
                              }}
                              className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAF7F2] transition-colors"
                            >
                              <div className="min-w-0">
                                <div className="text-sm font-semibold text-[#17130E] truncate">{item.name}</div>
                                <div className="text-xs text-[#7A6F60]">
                                  {item.brand} · {item.category}
                                </div>
                              </div>
                              <span className="font-mono text-sm font-bold text-[#9A6F22] tabular-nums shrink-0">
                                {formatTaka(item.price)}
                              </span>
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => {
                              setSearchFocused(false);
                              setSearchPanelOpen(false);
                              navigate({ page: 'shop', search: searchQuery.trim() });
                            }}
                            className="w-full px-4 py-2.5 text-center text-xs font-semibold text-[#9A6F22] bg-[#FAF7F2] hover:bg-[#F3EDE2]"
                          >
                            View all results for &ldquo;{searchQuery.trim()}&rdquo;
                          </button>
                        </div>
                      ) : (
                        <div className="p-4 text-sm text-[#7A6F60]">No matching products found.</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Desktop Category Nav Strip */}
        <div ref={navRef} className="hidden md:block bg-[#140D05] border-t border-[#2A1F12] pb-2.5">
          <div className="max-w-[1320px] mx-auto px-4 lg:px-6 relative">
            <div className="bg-white text-[#17130E] rounded-xl px-3 py-1.5 flex items-center justify-between gap-3">
              {/* EXPLORE ALL Mega Menu Trigger */}
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setExploreOpen((prev) => !prev);
                    setHoveredCategory(null);
                  }}
                  className="h-9 px-4 rounded-lg bg-[#DEC087] hover:bg-[#D2AE6B] text-[#140D05] text-xs font-bold tracking-wide flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>EXPLORE ALL</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${exploreOpen ? 'rotate-180' : ''}`} />
                </button>

                {exploreOpen && (
                  <div className="absolute left-0 top-12 w-[720px] max-w-[90vw] bg-white border border-[#E7E1D7] rounded-2xl shadow-2xl p-6 z-50 grid grid-cols-4 gap-6">
                    {categories.map((cat) => (
                      <div key={cat.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setExploreOpen(false);
                            navigate({ page: 'shop', category: cat.name });
                          }}
                          className="text-sm font-bold text-[#140D05] hover:text-[#9A6F22] mb-2.5 block text-left"
                        >
                          {cat.name}
                        </button>
                        <ul className="space-y-1.5">
                          {cat.subBrands.map((sb) => (
                            <li key={sb}>
                              <button
                                type="button"
                                onClick={() => {
                                  setExploreOpen(false);
                                  navigate({ page: 'shop', category: cat.name, brand: sb });
                                }}
                                className="text-xs text-[#5E5446] hover:text-[#140D05] hover:underline text-left"
                              >
                                {sb}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Horizontal Category Links */}
              <div className="flex items-center gap-1 lg:gap-2 overflow-visible flex-wrap">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="relative"
                    onMouseEnter={() => setHoveredCategory(cat.id)}
                    onMouseLeave={() => setHoveredCategory(null)}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setHoveredCategory(null);
                        navigate({ page: 'shop', category: cat.name });
                      }}
                      className="px-2.5 py-1.5 text-[13px] font-medium text-[#2A2218] hover:text-[#9A6F22] rounded-lg hover:bg-[#FAF6EE] flex items-center gap-1 transition-colors whitespace-nowrap"
                    >
                      <span>{cat.name}</span>
                      <ChevronDown className="w-3 h-3 text-[#8C7F6D]" />
                    </button>

                    {hoveredCategory === cat.id && cat.subBrands.length > 0 && (
                      <div className="absolute left-0 top-full pt-1 z-50">
                        <div className="w-48 bg-white border border-[#E7E1D7] rounded-xl shadow-xl py-2">
                          {cat.subBrands.map((sb) => (
                            <button
                              key={sb}
                              type="button"
                              onClick={() => {
                                setHoveredCategory(null);
                                navigate({ page: 'shop', category: cat.name, brand: sb });
                              }}
                              className="w-full px-4 py-1.5 text-left text-xs text-[#3C3327] hover:bg-[#FAF6EE] hover:text-[#9A6F22] transition-colors"
                            >
                              {sb}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <a
                href={`tel:${settings.hotline}`}
                onClick={(e) => {
                  e.preventDefault();
                  showToast(`Hotline: ${settings.hotline}`);
                }}
                className="hidden xl:flex items-center gap-1.5 text-xs text-[#5A5043] shrink-0 whitespace-nowrap"
              >
                <span>Hotline</span>
                <span className="font-mono font-bold text-[#140D05] tabular-nums">{settings.hotline}</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Bengali Trust Marquee Strip */}
      <div className="bg-white border-b border-[#EFECE6] overflow-hidden py-2 text-xs text-[#3B3328]">
        <div className="animate-marquee flex items-center gap-8 whitespace-nowrap">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 pr-8">
              <span>সারা দেশে হোম ডেলিভারি</span>
              <span aria-hidden="true" className="text-[#C9A55A]">·</span>
              <span>ক্যাশ অন ডেলিভারি সুবিধা</span>
              <span aria-hidden="true" className="text-[#C9A55A]">·</span>
              <span>১০০% অরিজিনাল প্রোডাক্ট</span>
              <span aria-hidden="true" className="text-[#C9A55A]">·</span>
              <span>সহজ রিটার্ন ও এক্সচেঞ্জ</span>
              <span aria-hidden="true" className="text-[#C9A55A]">·</span>
              <span>কেনার পরেও সার্ভিস সাপোর্ট</span>
              <span aria-hidden="true" className="text-[#C9A55A]">·</span>
              <span>অর্ডার করতে কল করুন {settings.hotline}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Slide-out Categories Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
              onClick={() => setMobileDrawerOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative w-[84%] max-w-[320px] bg-white h-full shadow-2xl flex flex-col z-10"
            >
              <div className="bg-[#140D05] text-white px-5 py-4 flex items-center justify-between">
                <span className="font-display text-lg font-bold">Menu & Categories</span>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close categories"
                  className="w-8 h-8 rounded-lg border border-[#3B2E1E] flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto divide-y divide-[#F2EFE9] p-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    navigate({ page: 'shop' });
                  }}
                  className="w-full px-3 py-3 text-left text-sm font-semibold text-[#17130E]"
                >
                  All Products
                </button>
                {categories.map((cat) => {
                  const isOpen = expandedMobileCat === cat.id;
                  return (
                    <div key={cat.id} className="py-1">
                      <div className="flex items-center justify-between px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            setMobileDrawerOpen(false);
                            navigate({ page: 'shop', category: cat.name });
                          }}
                          className="text-sm font-medium text-[#17130E] text-left flex-1"
                        >
                          {cat.name}
                        </button>
                        <button
                          type="button"
                          onClick={() => setExpandedMobileCat(isOpen ? null : cat.id)}
                          aria-label={`Toggle ${cat.name} sub-brands`}
                          className="p-1 text-[#7D7466]"
                        >
                          <ChevronRight className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                        </button>
                      </div>
                      {isOpen && (
                        <div className="pl-5 pb-2 space-y-1">
                          {cat.subBrands.map((sb) => (
                            <button
                              key={sb}
                              type="button"
                              onClick={() => {
                                setMobileDrawerOpen(false);
                                navigate({ page: 'shop', category: cat.name, brand: sb });
                              }}
                              className="block w-full text-left py-1 text-xs text-[#6B6153] hover:text-[#9A6F22]"
                            >
                              {sb}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    navigate({ page: 'track' });
                  }}
                  className="w-full px-3 py-3 text-left text-sm font-semibold text-[#9A6F22]"
                >
                  Track Order
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    navigate({ page: 'admin', tab: 'dashboard' });
                  }}
                  className="w-full px-3 py-3 text-left text-sm font-semibold text-[#140D05]"
                >
                  Admin Panel & POS
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Search Spotlight Sheet */}
      <AnimatePresence>
        {mobileSearchOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSearchOpen(false)}
              className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative z-10 bg-white rounded-t-3xl p-5 pb-8 shadow-2xl max-h-[82vh] flex flex-col"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-display text-base font-bold text-[#140D05]">Search Products</span>
                <button
                  type="button"
                  onClick={() => setMobileSearchOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#F5F2EB] flex items-center justify-center text-[#140D05]"
                  aria-label="Close search"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setMobileSearchOpen(false);
                  navigate({ page: 'shop', search: searchQuery.trim() || undefined });
                }}
                className="relative mb-3"
              >
                <Search className="w-4 h-4 text-[#7D7466] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  ref={mobileSearchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search phones, laptops, watches..."
                  className="w-full h-11 pl-10 pr-10 rounded-xl border border-[#DFD9CE] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#9A6F22]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7D7466]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </form>
              <div className="overflow-y-auto divide-y divide-[#F3EFE8]">
                {searchQuery.trim() ? (
                  searchMatches.length > 0 ? (
                    searchMatches.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setMobileSearchOpen(false);
                          navigate({ page: 'product', productId: item.id });
                        }}
                        className="w-full py-2.5 flex items-center justify-between gap-3 text-left"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#17130E] truncate">{item.name}</div>
                          <div className="text-[11px] text-[#7D7466]">
                            {item.brand} · {item.category}
                          </div>
                        </div>
                        <span className="font-mono text-xs font-bold text-[#9A6F22] tabular-nums shrink-0">
                          {formatTaka(item.price)}
                        </span>
                      </button>
                    ))
                  ) : (
                    <p className="py-6 text-center text-xs text-[#7D7466]">No matching products found.</p>
                  )
                ) : (
                  <div className="py-3 flex flex-wrap gap-2">
                    {['Laptop', 'Phones', 'Smart Watch', 'Sounds', 'Smart TV'].map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          setMobileSearchOpen(false);
                          navigate({ page: 'shop', category: tag });
                        }}
                        className="px-3 py-1.5 rounded-full bg-[#FAF6EE] border border-[#E6DFD1] text-xs font-semibold text-[#2B2113]"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Account Quick Sheet */}
      <AnimatePresence>
        {mobileAccountOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileAccountOpen(false)}
              className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative z-10 bg-white rounded-t-3xl p-5 pb-8 shadow-2xl space-y-3"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#F2EFE9]">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-[#140D05] text-[#E5C585] flex items-center justify-center">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-display text-sm font-bold text-[#140D05]">Account & Quick Access</div>
                    <div className="text-[11px] text-[#7D7466]">{settings.storeName} Member Portal</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileAccountOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#F5F2EB] flex items-center justify-center"
                  aria-label="Close account sheet"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setMobileAccountOpen(false);
                    navigate({ page: 'track' });
                  }}
                  className="p-3.5 rounded-2xl border border-[#EAE5DC] bg-[#FAF9F6] text-left flex items-center gap-2.5"
                >
                  <Truck className="w-4.5 h-4.5 text-[#9A6F22]" />
                  <div>
                    <div className="text-xs font-bold text-[#140D05]">Track Order</div>
                    <div className="text-[10px] text-[#7D7466]">Live status</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileAccountOpen(false);
                    setStoreLocationsOpen(true);
                  }}
                  className="p-3.5 rounded-2xl border border-[#EAE5DC] bg-[#FAF9F6] text-left flex items-center gap-2.5"
                >
                  <MapPin className="w-4.5 h-4.5 text-[#9A6F22]" />
                  <div>
                    <div className="text-xs font-bold text-[#140D05]">Outlets</div>
                    <div className="text-[10px] text-[#7D7466]">Dhaka stores</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileAccountOpen(false);
                    navigate({ page: 'admin', tab: 'dashboard' });
                  }}
                  className="p-3.5 rounded-2xl border border-[#2F2415] bg-[#140D05] text-white text-left flex items-center gap-2.5"
                >
                  <LayoutDashboard className="w-4.5 h-4.5 text-[#E5C585]" />
                  <div>
                    <div className="text-xs font-bold">Admin Panel</div>
                    <div className="text-[10px] text-[#C8BEB0]">Dashboard & Orders</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileAccountOpen(false);
                    navigate({ page: 'admin', tab: 'pos' });
                  }}
                  className="p-3.5 rounded-2xl border border-[#F2D59B] bg-[#F7E7C4] text-[#140D05] text-left flex items-center gap-2.5"
                >
                  <Receipt className="w-4.5 h-4.5 text-[#8A5F14]" />
                  <div>
                    <div className="text-xs font-bold">POS Billing</div>
                    <div className="text-[10px] text-[#6B4E1B]">Counter checkout</div>
                  </div>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Floating Bottom Navigation Dock: Home · Menu · Cart (Elevated & Larger) · Search · Account */}
      {view.page !== 'product' && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-2.5 left-3 right-3 z-40 bg-[#1B1712]/95 backdrop-blur-md text-[#C7BFB3] rounded-2xl border border-[#32291E] shadow-[0_12px_32px_rgba(0,0,0,0.35)] px-1.5 py-1.5 grid grid-cols-5 items-end"
        >
          {/* 1. Home */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.85, y: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 24 }}
            onClick={() => navigate({ page: 'home' })}
            className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-medium transition-colors ${
              view.page === 'home' && !mobileDrawerOpen && !mobileSearchOpen && !mobileAccountOpen
                ? 'text-[#E5C585]'
                : 'text-[#C7BFB3]'
            }`}
          >
            {view.page === 'home' && !mobileDrawerOpen && !mobileSearchOpen && !mobileAccountOpen && (
              <motion.span
                layoutId="mobileDockActiveBg"
                transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                className="absolute inset-0 rounded-xl bg-[#2C251D] -z-10"
              />
            )}
            <Home className="w-4.5 h-4.5 mb-0.5" />
            <span>Home</span>
          </motion.button>

          {/* 2. Menu */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.85, y: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 24 }}
            onClick={() => {
              setMobileSearchOpen(false);
              setMobileAccountOpen(false);
              setMobileDrawerOpen(true);
            }}
            className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-medium transition-colors ${
              mobileDrawerOpen ? 'text-[#E5C585]' : 'text-[#C7BFB3]'
            }`}
          >
            {mobileDrawerOpen && (
              <motion.span
                layoutId="mobileDockActiveBg"
                transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                className="absolute inset-0 rounded-xl bg-[#2C251D] -z-10"
              />
            )}
            <Menu className="w-4.5 h-4.5 mb-0.5" />
            <span>Menu</span>
          </motion.button>

          {/* 3. Cart (Larger elevated center action button with spring bounce) */}
          <div className="flex flex-col items-center justify-end relative">
            <motion.button
              key={cartPulseKey}
              type="button"
              initial={cartPulseKey > 0 ? { scale: 1.14 } : false}
              animate={{ scale: 1 }}
              whileTap={{ scale: 0.86, rotate: -6 }}
              whileHover={{ scale: 1.04 }}
              transition={{ type: 'spring', stiffness: 480, damping: 20 }}
              onClick={() => {
                setCartPulseKey((k) => k + 1);
                setMobileDrawerOpen(false);
                setMobileSearchOpen(false);
                setMobileAccountOpen(false);
                setCartOpen(true);
              }}
              aria-label={`Open cart (${cartCount} items, ${formatTaka(cartSubtotal)})`}
              className="relative -mt-6 w-14 h-14 rounded-full bg-gradient-to-br from-[#F0D395] via-[#DEC087] to-[#B98E43] text-[#140D05] shadow-[0_8px_22px_rgba(212,167,74,0.45)] border-[3px] border-[#1B1712] flex items-center justify-center"
            >
              <ShoppingBag className="w-6 h-6 stroke-[2.2]" />
              <motion.span
                key={cartCount}
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 520, damping: 18 }}
                className="absolute -top-1 -right-1 min-w-[21px] h-[21px] px-1 rounded-full bg-[#140D05] text-[#F4D99A] border border-[#C69C53] font-mono text-[10px] font-bold flex items-center justify-center tabular-nums"
              >
                {cartCount}
              </motion.span>
            </motion.button>
            <span className="text-[10px] font-semibold text-[#E5C585] mt-0.5 leading-none">
              Cart
            </span>
          </div>

          {/* 4. Search */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.85, y: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 24 }}
            onClick={() => {
              setMobileDrawerOpen(false);
              setMobileAccountOpen(false);
              setMobileSearchOpen(true);
            }}
            className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-medium transition-colors ${
              mobileSearchOpen ? 'text-[#E5C585]' : 'text-[#C7BFB3]'
            }`}
          >
            {mobileSearchOpen && (
              <motion.span
                layoutId="mobileDockActiveBg"
                transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                className="absolute inset-0 rounded-xl bg-[#2C251D] -z-10"
              />
            )}
            <Search className="w-4.5 h-4.5 mb-0.5" />
            <span>Search</span>
          </motion.button>

          {/* 5. Account */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.85, y: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 24 }}
            onClick={() => {
              setMobileDrawerOpen(false);
              setMobileSearchOpen(false);
              setMobileAccountOpen(true);
            }}
            className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-medium transition-colors ${
              mobileAccountOpen ? 'text-[#E5C585]' : 'text-[#C7BFB3]'
            }`}
          >
            {mobileAccountOpen && (
              <motion.span
                layoutId="mobileDockActiveBg"
                transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                className="absolute inset-0 rounded-xl bg-[#2C251D] -z-10"
              />
            )}
            <User className="w-4.5 h-4.5 mb-0.5" />
            <span>Account</span>
          </motion.button>
        </nav>
      )}
    </>
  );
}
