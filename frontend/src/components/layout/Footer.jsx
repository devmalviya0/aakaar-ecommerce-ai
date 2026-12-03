import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-ivory-border bg-forest text-ivory">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div>
              <Link to="/" className="inline-flex items-baseline gap-1.5 font-serif text-3xl font-medium text-ivory">
                <span>Aakaar</span>
                <span className="h-1.5 w-1.5 rounded-full bg-blush" />
              </Link>
              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.26em] text-ivory/65">
                by Sidhi
              </p>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-ivory/75">
              Artisanal handmade pipe cleaner flowers, floral lamps, and everlasting botanical keepsakes, sculpted stem by stem.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-ivory/20 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-ivory/85">
              <Sparkles className="h-3.5 w-3.5 text-blush" />
              Phase 2 Frontend Build
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-sage-light">
              Shop
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/80">
              <li><Link to="/shop" className="transition-colors hover:text-blush">Shop All Blooms</Link></li>
              <li><Link to="/categories" className="transition-colors hover:text-blush">Collections & Categories</Link></li>
              <li><Link to="/wishlist" className="transition-colors hover:text-blush">Saved Wishlist</Link></li>
              <li><Link to="/cart" className="transition-colors hover:text-blush">Shopping Bag</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-sage-light">
              Customer Care
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/80">
              <li><Link to="/account" className="transition-colors hover:text-blush">Customer Profile</Link></li>
              <li><Link to="/orders" className="transition-colors hover:text-blush">My Orders</Link></li>
              <li><Link to="/track-order" className="transition-colors hover:text-blush">Track an Order</Link></li>
              <li><Link to="/faq" className="transition-colors hover:text-blush">Care & FAQ</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-sage-light">
              Atelier
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/80">
              <li><Link to="/about" className="transition-colors hover:text-blush">Our Handmade Story</Link></li>
              <li><Link to="/contact" className="transition-colors hover:text-blush">Custom Orders & Contact</Link></li>
              <li><Link to="/auth" className="transition-colors hover:text-blush">Sign In / Create Account</Link></li>
              <li><Link to="/admin" className="transition-colors hover:text-blush">Admin Studio Panel</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-ivory/15 pt-8 text-xs text-ivory/65 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Aakaar by Sidhi. Crafted for longevity, never wilted.</p>
          <p>Warm Ivory · Soft Sage · Forest Green · Blush Pink</p>
        </div>
      </div>
    </footer>
  );
}
