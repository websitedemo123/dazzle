import { AdminPanel } from './components/AdminPanel';
import { HomeView } from './components/HomeView';
import { ProductDetailView } from './components/ProductDetailView';
import { ShopView } from './components/ShopView';
import { StoreHeader } from './components/StoreHeader';
import {
  CartDrawer,
  CheckoutModal,
  FloatingSideCart,
  QuickViewModal,
  StoreFooter,
  StoreLocationsModal,
  TrackOrderView,
} from './components/StoreOverlays';
import { StoreProvider, useStore } from './context/StoreContext';

function AppShell() {
  const { view, toastMessage } = useStore();

  return (
    <div className="min-h-screen flex flex-col">
      {view.page === 'admin' ? (
        <AdminPanel activeTab={view.tab} />
      ) : (
        <>
          <StoreHeader />
          <div className="flex-1">
            {view.page === 'home' && <HomeView />}
            {view.page === 'shop' && (
              <ShopView
                initialCategory={view.category}
                initialBrand={view.brand}
                initialSearch={view.search}
                initialFilterType={view.filterType}
              />
            )}
            {view.page === 'product' && <ProductDetailView productId={view.productId} />}
            {view.page === 'track' && <TrackOrderView initialOrderNumber={view.orderNumber} />}
          </div>
          <StoreFooter />
          <FloatingSideCart />
          <CartDrawer />
          <CheckoutModal />
          <QuickViewModal />
          <StoreLocationsModal />
        </>
      )}

      {/* Global Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-xl bg-[#140D05] text-[#F5DC9F] border border-[#4A381D] shadow-xl text-xs font-semibold whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
