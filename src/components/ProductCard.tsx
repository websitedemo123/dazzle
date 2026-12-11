import { Eye, ShoppingCart, Zap } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/store';
import { formatTaka } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { navigate, addToCart, setQuickViewProductId, setCheckoutOpen, clearCart } = useStore();

  const savings = Math.max(0, product.regularPrice - product.price);
  const discountPct =
    product.regularPrice > product.price
      ? Math.round(((product.regularPrice - product.price) / product.regularPrice) * 100)
      : 0;

  const handleInstantBuy = (e: React.MouseEvent) => {
    e.stopPropagation();
    clearCart();
    addToCart(product.id, 1, false);
    setCheckoutOpen(true);
  };

  return (
    <article
      onClick={() => navigate({ page: 'product', productId: product.id })}
      className="group cursor-pointer bg-white border border-[#EAE6DF] rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-12px_rgba(20,13,5,0.12)] hover:border-[#D4B475]"
    >
      <div>
        {/* Top Meta Line (clean unboxed text per design constitution + subtle percentage callout) */}
        <div className="flex items-center justify-between gap-2 text-xs mb-2.5 min-h-[20px]">
          <span className="text-[#786D5D] font-medium truncate">
            {product.brand} · {product.category}
          </span>
          {discountPct > 0 && (
            <span className="font-mono font-semibold text-[#C83E2B] tabular-nums shrink-0">
              -{discountPct}%
            </span>
          )}
        </div>

        {/* Product Image Canvas */}
        <div className="relative aspect-[4/3] w-full bg-[#FAF9F6] rounded-xl overflow-hidden flex items-center justify-center p-3 mb-3">
          <ProductVisual
            variant={product.visualVariant}
            imageSrc={product.imageSrc}
            alt={product.name}
            className="transition-transform duration-300 group-hover:scale-[1.04]"
          />
          {product.isHotDeal && (
            <span className="absolute top-2.5 right-2.5 text-[11px] font-semibold text-[#5C3D0E] bg-[#F6E9CE] px-2 py-0.5 rounded-md">
              Hot Deal
            </span>
          )}
        </div>

        {/* Savings & Quick Flash Order */}
        <div className="flex items-center justify-between gap-2 mb-2 min-h-[26px]">
          {savings > 0 ? (
            <span className="text-[11px] font-semibold text-[#157A3D] bg-[#EAF7EF] px-2.5 py-0.5 rounded-md tabular-nums">
              Save {formatTaka(savings)}
            </span>
          ) : (
            <span className="text-[11px] font-medium text-[#157A3D]">
              {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
            </span>
          )}

          <button
            type="button"
            onClick={handleInstantBuy}
            disabled={product.stock <= 0}
            title="Express Order Now"
            aria-label="Express Order Now"
            className="w-7 h-7 rounded-full border border-[#E5DFD5] bg-[#FAF8F4] text-[#5C4B32] hover:bg-[#140D05] hover:text-[#E5C585] hover:border-[#140D05] flex items-center justify-center transition-colors disabled:opacity-40"
          >
            <Zap className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Title */}
        <h3 className="font-display text-[14px] sm:text-[15px] font-semibold text-[#17130E] leading-snug line-clamp-2 min-h-[40px] mb-1.5 group-hover:text-[#9A6F22] transition-colors">
          {product.name}
        </h3>

        <div className="text-xs font-medium mb-2.5">
          {product.stock > 0 ? (
            <span className="text-[#15803D]">In Stock ({product.stock})</span>
          ) : (
            <span className="text-[#B91C1C]">Out of Stock</span>
          )}
        </div>
      </div>

      {/* Price & Actions */}
      <div className="pt-2 border-t border-[#F2EFE9]">
        <div className="flex items-baseline gap-2 mb-3">
          <span className="font-mono text-[16px] sm:text-[17px] font-bold text-[#140D05] tabular-nums">
            {formatTaka(product.price)}
          </span>
          {product.regularPrice > product.price && (
            <span className="font-mono text-xs text-[#9C9284] line-through tabular-nums">
              {formatTaka(product.regularPrice)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={(e) => {
              e.stopPropagation();
              addToCart(product.id, 1, false);
            }}
            className="flex-1 h-9 px-3 rounded-xl border border-[#E2D9C8] bg-[#FAF6EE] hover:bg-[#140D05] hover:text-[#F4DEAE] hover:border-[#140D05] text-[#2B2113] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 disabled:opacity-40"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Add to Cart</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setQuickViewProductId(product.id);
            }}
            aria-label={`Quick view ${product.name}`}
            className="w-9 h-9 rounded-xl border border-[#EAE6DF] bg-white hover:bg-[#F5F2EB] text-[#4B4237] flex items-center justify-center transition-colors shrink-0"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
