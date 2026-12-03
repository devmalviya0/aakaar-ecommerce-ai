import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import SectionHeader from '../components/common/SectionHeader';
import { useStore } from '../context/StoreContext';
import { formatINR, FREE_SHIPPING_THRESHOLD } from '../utils/currency';

export default function CartPage() {
  const { cart, cartSubtotal, shippingCost, updateCartQty, removeCartItem } = useStore();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 animate-fade-up">
      <SectionHeader
        eyebrow="Review Your Selection"
        title="Shopping Bag"
        align="left"
      />

      {cart.length === 0 ? (
        <div className="rounded-3xl border border-ivory-border bg-ivory-dark/50 px-6 py-16 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-forest" />
          <h2 className="mt-4 font-serif text-3xl text-charcoal">Your shopping bag is empty</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-charcoal-muted">
            Discover lasting chenille arrangements crafted to brighten desks, dining tables, and milestone gifts.
          </p>
          <Link to="/shop" className="btn-primary mt-6">
            Explore All Blooms
          </Link>
        </div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {cart.map((item, idx) => (
              <div
                key={`${item.productId}-${item.variantLabel}-${item.color}`}
                className="flex flex-col gap-4 rounded-2xl border border-ivory-border bg-white/80 p-5 sm:flex-row sm:items-center"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-24 w-24 shrink-0 rounded-xl border border-ivory-border object-cover"
                />

                <div className="flex-1 space-y-1">
                  <Link
                    to={`/product/${item.slug}`}
                    className="font-serif text-2xl font-medium text-charcoal hover:text-forest"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-charcoal-muted">
                    {item.variantLabel} · {item.color}
                  </p>
                  <p className="text-sm font-medium text-forest">{formatINR(item.unitPrice)} each</p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex items-center rounded-full border border-ivory-border bg-ivory">
                    <button
                      type="button"
                      onClick={() => updateCartQty(idx, -1)}
                      aria-label="Decrease quantity"
                      className="p-2 text-charcoal-muted hover:text-charcoal"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[2rem] text-center text-sm font-medium">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(idx, 1)}
                      aria-label="Increase quantity"
                      className="p-2 text-charcoal-muted hover:text-charcoal"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="min-w-[4.5rem] text-right text-base font-semibold text-charcoal">
                    {formatINR(item.unitPrice * item.quantity)}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeCartItem(idx)}
                    aria-label="Remove item"
                    className="rounded-full p-2 text-charcoal-soft hover:bg-ivory-dark hover:text-charcoal"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4">
            <div className="rounded-3xl border border-ivory-border bg-ivory-dark/70 p-7 space-y-5">
              <h2 className="font-serif text-2xl font-medium text-charcoal">Order Summary</h2>
              <div className="space-y-3 border-b border-ivory-border pb-4 text-sm">
                <div className="flex justify-between text-charcoal-muted">
                  <span>Subtotal</span>
                  <span>{formatINR(cartSubtotal)}</span>
                </div>
                <div className="flex justify-between text-charcoal-muted">
                  <span>Studio Shipping</span>
                  <span>{shippingCost === 0 ? 'Complimentary' : formatINR(shippingCost)}</span>
                </div>
              </div>
              <div className="flex justify-between text-base font-semibold text-charcoal">
                <span>Total</span>
                <span>{formatINR(cartSubtotal + shippingCost)}</span>
              </div>
              <Link to="/checkout" className="btn-primary w-full">
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
              <p className="text-center text-[11px] text-charcoal-muted">
                Complimentary shipping automatically applied on orders {formatINR(FREE_SHIPPING_THRESHOLD)}+.
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
