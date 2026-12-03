import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { formatINR, FREE_SHIPPING_THRESHOLD } from '../../utils/currency';

export default function CartDrawer() {
  const {
    cart,
    cartSubtotal,
    shippingCost,
    isCartOpen,
    setIsCartOpen,
    updateCartQty,
    removeCartItem,
  } = useStore();

  if (!isCartOpen) return null;

  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-charcoal/35 backdrop-blur-[2px]"
        onClick={() => setIsCartOpen(false)}
        aria-hidden="true"
      />

      <aside
        aria-label="Shopping bag"
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-ivory shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-ivory-border px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-forest" />
            <h2 className="font-serif text-2xl font-medium text-charcoal">Your Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close bag"
            className="rounded-full p-2 text-charcoal-muted transition hover:bg-ivory-dark hover:text-charcoal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-ivory-border bg-ivory-dark/70 px-6 py-3 text-xs text-charcoal-muted">
          {cartSubtotal === 0 ? (
            `Add handmade arrangements for complimentary studio shipping over ${formatINR(FREE_SHIPPING_THRESHOLD)}.`
          ) : freeShippingRemaining > 0 ? (
            <span>
              Add <strong className="text-forest">{formatINR(freeShippingRemaining)}</strong> more for complimentary shipping.
            </span>
          ) : (
            <span className="font-medium text-forest">
              Complimentary studio shipping unlocked.
            </span>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-ivory-dark text-forest">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <h3 className="mt-4 font-serif text-2xl text-charcoal">Your bag is empty</h3>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-charcoal-muted">
                Explore everlasting chenille bouquets, floral lamps, and keepsake gifts.
              </p>
              <Link
                to="/shop"
                onClick={() => setIsCartOpen(false)}
                className="btn-primary mt-6 text-xs"
              >
                Explore Blooms
              </Link>
            </div>
          ) : (
            <ul className="space-y-5">
              {cart.map((item, idx) => (
                <li
                  key={`${item.productId}-${item.variantLabel}-${item.color}`}
                  className="flex gap-4 border-b border-ivory-border/70 pb-5 last:border-b-0"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-20 w-20 shrink-0 rounded-xl border border-ivory-border object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/product/${item.slug}`}
                          onClick={() => setIsCartOpen(false)}
                          className="font-serif text-lg font-medium leading-snug text-charcoal hover:text-forest"
                        >
                          {item.name}
                        </Link>
                        <p className="text-[11px] text-charcoal-muted">
                          {item.variantLabel} · {item.color}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCartItem(idx)}
                        aria-label={`Remove ${item.name}`}
                        className="p-1 text-charcoal-soft hover:text-charcoal"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-ivory-border bg-white/80">
                        <button
                          type="button"
                          onClick={() => updateCartQty(idx, -1)}
                          aria-label="Decrease quantity"
                          className="p-1.5 text-charcoal-muted hover:text-charcoal"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-[1.75rem] text-center text-xs font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(idx, 1)}
                          aria-label="Increase quantity"
                          className="p-1.5 text-charcoal-muted hover:text-charcoal"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold text-charcoal">
                        {formatINR(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-ivory-border bg-white/75 px-6 py-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-charcoal-muted">
                <span>Subtotal</span>
                <span>{formatINR(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-charcoal-muted">
                <span>Shipping</span>
                <span>{shippingCost === 0 ? 'Complimentary' : formatINR(shippingCost)}</span>
              </div>
              <div className="flex justify-between border-t border-ivory-border pt-2 font-semibold text-charcoal">
                <span>Estimated Total</span>
                <span>{formatINR(cartSubtotal + shippingCost)}</span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <Link
                to="/cart"
                onClick={() => setIsCartOpen(false)}
                className="btn-secondary px-4 py-3 text-xs"
              >
                View Bag
              </Link>
              <Link
                to="/checkout"
                onClick={() => setIsCartOpen(false)}
                className="btn-primary px-4 py-3 text-xs"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
