import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_BRANDS,
  INITIAL_CATEGORIES,
  INITIAL_COUPONS,
  INITIAL_EXPENSES,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_SETTINGS,
  INITIAL_SLIDERS,
} from '../data/seedData';
import type {
  AppView,
  BrandItem,
  CartItem,
  CategoryItem,
  Coupon,
  Expense,
  HeroSlide,
  Order,
  OrderStatus,
  Product,
  ReviewItem,
  StoreSettings,
} from '../types/store';

const STORAGE_KEY = 'dazzle_store_state_v1';

interface PersistedState {
  products: Product[];
  categories: CategoryItem[];
  brands: BrandItem[];
  orders: Order[];
  coupons: Coupon[];
  expenses: Expense[];
  reviews: ReviewItem[];
  sliders: HeroSlide[];
  settings: StoreSettings;
  cart: CartItem[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (Array.isArray(parsed.products) && parsed.products.length > 0) {
        const seedImageById = new Map(INITIAL_PRODUCTS.map((p) => [p.id, p.imageSrc]));
        const seedSliderImageById = new Map(INITIAL_SLIDERS.map((s) => [s.id, s.imageSrc]));

        const needsImageUpgrade = (src?: string) => !src || src.startsWith('/src/assets/images/');

        const products = parsed.products.map((p) => {
          const seedImg = seedImageById.get(p.id);
          if (seedImg && needsImageUpgrade(p.imageSrc)) {
            return { ...p, imageSrc: seedImg };
          }
          return p;
        });

        const sliders = (parsed.sliders ?? INITIAL_SLIDERS).map((s) => {
          const seedImg = seedSliderImageById.get(s.id);
          if (seedImg && needsImageUpgrade(s.imageSrc)) {
            return { ...s, imageSrc: seedImg };
          }
          return s;
        });

        const orders = (parsed.orders ?? INITIAL_ORDERS).map((o) => ({
          ...o,
          items: o.items.map((item) => {
            const seedImg = seedImageById.get(item.productId);
            if (seedImg && needsImageUpgrade(item.imageSrc)) {
              return { ...item, imageSrc: seedImg };
            }
            return item;
          }),
        }));

        return {
          products,
          categories: parsed.categories ?? INITIAL_CATEGORIES,
          brands: parsed.brands ?? INITIAL_BRANDS,
          orders,
          coupons: parsed.coupons ?? INITIAL_COUPONS,
          expenses: parsed.expenses ?? INITIAL_EXPENSES,
          reviews: parsed.reviews ?? INITIAL_REVIEWS,
          sliders,
          settings: parsed.settings ?? INITIAL_SETTINGS,
          cart: parsed.cart ?? [],
        };
      }
    }
  } catch {
    // Fallback to seed data
  }
  return {
    products: INITIAL_PRODUCTS,
    categories: INITIAL_CATEGORIES,
    brands: INITIAL_BRANDS,
    orders: INITIAL_ORDERS,
    coupons: INITIAL_COUPONS,
    expenses: INITIAL_EXPENSES,
    reviews: INITIAL_REVIEWS,
    sliders: INITIAL_SLIDERS,
    settings: INITIAL_SETTINGS,
    cart: [],
  };
}

interface PlaceOrderPayload {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  shippingAddress: string;
  deliveryZone: 'inside_dhaka' | 'outside_dhaka' | 'store_pickup';
  paymentMethod: 'cod' | 'bkash' | 'nagad' | 'card' | 'cash_pos';
  source: 'online' | 'pos';
  items: { productId: string; quantity: number }[];
  couponCode?: string;
  manualDiscount?: number;
  note?: string;
}

interface StoreContextValue {
  view: AppView;
  navigate: (next: AppView) => void;
  products: Product[];
  categories: CategoryItem[];
  brands: BrandItem[];
  orders: Order[];
  coupons: Coupon[];
  expenses: Expense[];
  reviews: ReviewItem[];
  sliders: HeroSlide[];
  settings: StoreSettings;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  checkoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
  quickViewProductId: string | null;
  setQuickViewProductId: (id: string | null) => void;
  storeLocationsOpen: boolean;
  setStoreLocationsOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  addToCart: (productId: string, quantity?: number, openDrawer?: boolean) => void;
  updateCartQty: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  validateCoupon: (code: string, subtotal: number) => { valid: boolean; discount: number; message: string };
  placeOrder: (payload: PlaceOrderPayload) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'rating' | 'reviewCount'>) => Product;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addCategory: (name: string, subBrands: string[]) => void;
  deleteCategory: (id: string) => void;
  addBrand: (name: string, categories: string[]) => void;
  deleteBrand: (id: string) => void;
  addCoupon: (coupon: Omit<Coupon, 'id'>) => void;
  toggleCoupon: (id: string) => void;
  deleteCoupon: (id: string) => void;
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  deleteExpense: (id: string) => void;
  addReview: (productId: string, author: string, rating: number, comment: string) => void;
  updateSettings: (patch: Partial<StoreSettings>) => void;
  addSlider: (slide: Omit<HeroSlide, 'id'>) => void;
  deleteSlider: (id: string) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [view, setView] = useState<AppView>({ page: 'home' });
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [quickViewProductId, setQuickViewProductId] = useState<string | null>(null);
  const [storeLocationsOpen, setStoreLocationsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const navigate = (next: AppView) => {
    setView(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cartCount = useMemo(
    () => state.cart.reduce((sum, item) => sum + item.quantity, 0),
    [state.cart],
  );

  const cartSubtotal = useMemo(() => {
    return state.cart.reduce((sum, item) => {
      const prod = state.products.find((p) => p.id === item.productId);
      return sum + (prod ? prod.price * item.quantity : 0);
    }, 0);
  }, [state.cart, state.products]);

  const addToCart = (productId: string, quantity = 1, openDrawer = false) => {
    const product = state.products.find((p) => p.id === productId);
    if (!product || product.stock <= 0) {
      showToast('This item is currently out of stock.');
      return;
    }
    setState((prev) => {
      const existing = prev.cart.find((c) => c.productId === productId);
      const nextQty = Math.min(product.stock, (existing?.quantity ?? 0) + quantity);
      const nextCart = existing
        ? prev.cart.map((c) => (c.productId === productId ? { ...c, quantity: nextQty } : c))
        : [...prev.cart, { productId, quantity: nextQty }];
      return { ...prev, cart: nextCart };
    });
    showToast(`Added "${product.name.slice(0, 32)}..." to cart`);
    if (openDrawer) setCartOpen(true);
  };

  const updateCartQty = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const product = state.products.find((p) => p.id === productId);
    const maxStock = product ? Math.max(1, product.stock) : 99;
    setState((prev) => ({
      ...prev,
      cart: prev.cart.map((c) =>
        c.productId === productId ? { ...c, quantity: Math.min(maxStock, quantity) } : c,
      ),
    }));
  };

  const removeFromCart = (productId: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => c.productId !== productId),
    }));
  };

  const clearCart = () => {
    setState((prev) => ({ ...prev, cart: [] }));
  };

  const validateCoupon = (code: string, subtotal: number) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return { valid: false, discount: 0, message: 'Enter a coupon code' };
    const found = state.coupons.find((c) => c.code.toUpperCase() === clean && c.active);
    if (!found) return { valid: false, discount: 0, message: 'Invalid or expired coupon' };
    if (subtotal < found.minSpend) {
      return {
        valid: false,
        discount: 0,
        message: `Minimum spend ৳${found.minSpend.toLocaleString('en-IN')} required`,
      };
    }
    const discount =
      found.discountType === 'percent'
        ? Math.round((subtotal * found.value) / 100)
        : found.value;
    return {
      valid: true,
      discount: Math.min(subtotal, discount),
      message: `Applied ${found.code}! Saved ৳${Math.min(subtotal, discount).toLocaleString('en-IN')}`,
    };
  };

  const placeOrder = (payload: PlaceOrderPayload): Order => {
    const resolvedItems = payload.items
      .map((entry) => {
        const prod = state.products.find((p) => p.id === entry.productId);
        if (!prod) return null;
        return {
          productId: prod.id,
          name: prod.name,
          brand: prod.brand,
          price: prod.price,
          quantity: entry.quantity,
          visualVariant: prod.visualVariant,
          imageSrc: prod.imageSrc,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const subtotal = resolvedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    let discount = payload.manualDiscount ?? 0;
    if (payload.couponCode) {
      const check = validateCoupon(payload.couponCode, subtotal);
      if (check.valid) discount += check.discount;
    }
    discount = Math.min(subtotal, Math.max(0, discount));

    const deliveryCharge =
      payload.deliveryZone === 'inside_dhaka'
        ? state.settings.insideDhakaCharge
        : payload.deliveryZone === 'outside_dhaka'
          ? state.settings.outsideDhakaCharge
          : 0;

    const total = Math.max(0, subtotal - discount + deliveryCharge);
    const nextNum = 1041 + state.orders.length + 1;
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `DZ-${nextNum}`,
      customerName: payload.customerName.trim(),
      customerPhone: payload.customerPhone.trim(),
      customerEmail: payload.customerEmail?.trim() || undefined,
      shippingAddress: payload.shippingAddress.trim(),
      deliveryZone: payload.deliveryZone,
      deliveryCharge,
      paymentMethod: payload.paymentMethod,
      source: payload.source,
      items: resolvedItems,
      subtotal,
      discount,
      couponCode: payload.couponCode?.trim().toUpperCase() || undefined,
      total,
      status: payload.source === 'pos' ? 'delivered' : 'pending',
      createdAt: new Date().toISOString(),
      note: payload.note?.trim() || undefined,
    };

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      products: prev.products.map((prod) => {
        const sold = resolvedItems.find((i) => i.productId === prod.id);
        return sold ? { ...prod, stock: Math.max(0, prod.stock - sold.quantity) } : prod;
      }),
      cart: payload.source === 'online' ? [] : prev.cart,
    }));

    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
    }));
    showToast(`Order status updated to ${status.replace(/_/g, ' ')}`);
  };

  const addProduct = (product: Omit<Product, 'id' | 'createdAt' | 'rating' | 'reviewCount'>): Product => {
    const created: Product = {
      ...product,
      id: `prod-${Date.now()}`,
      rating: 5.0,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, products: [created, ...prev.products] }));
    showToast(`Added "${created.name}" to catalog`);
    return created;
  };

  const updateProduct = (id: string, patch: Partial<Product>) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
    showToast('Product updated');
  };

  const deleteProduct = (id: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
      cart: prev.cart.filter((c) => c.productId !== id),
    }));
    showToast('Product deleted');
  };

  const addCategory = (name: string, subBrands: string[]) => {
    const clean = name.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      categories: [
        ...prev.categories,
        {
          id: `cat-${Date.now()}`,
          name: clean,
          slug: clean.toLowerCase().replace(/\s+/g, '-'),
          subBrands,
          iconKey: 'cpu',
        },
      ],
    }));
    showToast(`Category "${clean}" added`);
  };

  const deleteCategory = (id: string) => {
    setState((prev) => ({ ...prev, categories: prev.categories.filter((c) => c.id !== id) }));
  };

  const addBrand = (name: string, categories: string[]) => {
    const clean = name.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      brands: [...prev.brands, { id: `br-${Date.now()}`, name: clean, categories }],
    }));
    showToast(`Brand "${clean}" added`);
  };

  const deleteBrand = (id: string) => {
    setState((prev) => ({ ...prev, brands: prev.brands.filter((b) => b.id !== id) }));
  };

  const addCoupon = (coupon: Omit<Coupon, 'id'>) => {
    setState((prev) => ({
      ...prev,
      coupons: [{ ...coupon, id: `cpn-${Date.now()}`, code: coupon.code.toUpperCase() }, ...prev.coupons],
    }));
    showToast(`Coupon ${coupon.code.toUpperCase()} created`);
  };

  const toggleCoupon = (id: string) => {
    setState((prev) => ({
      ...prev,
      coupons: prev.coupons.map((c) => (c.id === id ? { ...c, active: !c.active } : c)),
    }));
  };

  const deleteCoupon = (id: string) => {
    setState((prev) => ({ ...prev, coupons: prev.coupons.filter((c) => c.id !== id) }));
  };

  const addExpense = (expense: Omit<Expense, 'id'>) => {
    setState((prev) => ({
      ...prev,
      expenses: [{ ...expense, id: `exp-${Date.now()}` }, ...prev.expenses],
    }));
    showToast('Expense recorded');
  };

  const deleteExpense = (id: string) => {
    setState((prev) => ({ ...prev, expenses: prev.expenses.filter((e) => e.id !== id) }));
  };

  const addReview = (productId: string, author: string, rating: number, comment: string) => {
    const item: ReviewItem = {
      id: `rev-${Date.now()}`,
      productId,
      author: author.trim() || 'Verified Buyer',
      rating,
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
    };
    setState((prev) => {
      const nextReviews = [item, ...prev.reviews];
      const productReviews = nextReviews.filter((r) => r.productId === productId);
      const avg =
        productReviews.reduce((acc, r) => acc + r.rating, 0) / Math.max(1, productReviews.length);
      return {
        ...prev,
        reviews: nextReviews,
        products: prev.products.map((p) =>
          p.id === productId
            ? { ...p, reviewCount: productReviews.length, rating: Number(avg.toFixed(1)) }
            : p,
        ),
      };
    });
    showToast('Thank you! Your review has been published.');
  };

  const updateSettings = (patch: Partial<StoreSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
    showToast('Store settings saved');
  };

  const addSlider = (slide: Omit<HeroSlide, 'id'>) => {
    setState((prev) => ({
      ...prev,
      sliders: [...prev.sliders, { ...slide, id: `slide-${Date.now()}` }],
    }));
    showToast('Hero slider added');
  };

  const deleteSlider = (id: string) => {
    setState((prev) => ({
      ...prev,
      sliders: prev.sliders.filter((s) => s.id !== id),
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      products: INITIAL_PRODUCTS,
      categories: INITIAL_CATEGORIES,
      brands: INITIAL_BRANDS,
      orders: INITIAL_ORDERS,
      coupons: INITIAL_COUPONS,
      expenses: INITIAL_EXPENSES,
      reviews: INITIAL_REVIEWS,
      sliders: INITIAL_SLIDERS,
      settings: INITIAL_SETTINGS,
      cart: [],
    });
    showToast('Store demo data restored');
  };

  return (
    <StoreContext.Provider
      value={{
        view,
        navigate,
        products: state.products,
        categories: state.categories,
        brands: state.brands,
        orders: state.orders,
        coupons: state.coupons,
        expenses: state.expenses,
        reviews: state.reviews,
        sliders: state.sliders,
        settings: state.settings,
        cart: state.cart,
        cartCount,
        cartSubtotal,
        cartOpen,
        setCartOpen,
        checkoutOpen,
        setCheckoutOpen,
        quickViewProductId,
        setQuickViewProductId,
        storeLocationsOpen,
        setStoreLocationsOpen,
        toastMessage,
        showToast,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        validateCoupon,
        placeOrder,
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
        addReview,
        updateSettings,
        addSlider,
        deleteSlider,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
