import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Heart, LayoutDashboard, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop All', to: '/shop' },
  { label: 'Categories', to: '/categories' },
  { label: 'About Us', to: '/about' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const { cartCount, wishlistIds, setIsCartOpen, currentUser } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
    setSearchOpen(false);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-ivory-border/80 bg-ivory/90 backdrop-blur-md">
      <div className="bg-forest px-4 py-1.5 text-center text-[11px] font-medium tracking-[0.14em] text-ivory/95">
        HAND-TWISTED CHENILLE BOTANICALS · COMPLIMENTARY SHIPPING OVER ₹1,499
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="rounded-full p-2 text-charcoal transition hover:bg-ivory-dark"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <Link
          to="/"
          className="flex items-baseline gap-1.5 font-serif text-2xl font-semibold tracking-tight text-forest sm:text-[1.85rem]"
        >
          <span>Aakaar</span>
          <span className="h-1.5 w-1.5 rounded-full bg-blush-dark" aria-hidden="true" />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                  isActive
                    ? 'text-forest underline decoration-blush decoration-2 underline-offset-8'
                    : 'text-charcoal-muted hover:text-forest'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {currentUser?.role === 'admin' && (
            <Link
              to="/admin"
              className="hidden items-center gap-1.5 rounded-full border border-sage bg-sage-light/40 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-forest transition hover:bg-sage-light sm:inline-flex"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}

          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Search blooms"
            className="rounded-full p-2 text-charcoal transition hover:bg-ivory-dark hover:text-forest"
          >
            <Search className="h-[18px] w-[18px]" />
          </button>

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative rounded-full p-2 text-charcoal transition hover:bg-ivory-dark hover:text-forest"
          >
            <Heart className="h-[18px] w-[18px]" />
            {wishlistIds.length > 0 && (
              <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-blush text-[10px] font-semibold text-charcoal">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <Link
            to={currentUser ? '/account' : '/auth'}
            aria-label={currentUser ? `Account (${currentUser.name})` : 'Sign in'}
            className="hidden rounded-full p-2 text-charcoal transition hover:bg-ivory-dark hover:text-forest sm:inline-flex"
          >
            <User className="h-[18px] w-[18px]" />
          </Link>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label="Open shopping bag"
            className="relative inline-flex items-center gap-1.5 rounded-full border border-ivory-border bg-white/75 px-3.5 py-2 text-xs font-medium text-charcoal transition hover:border-forest hover:bg-white"
          >
            <ShoppingBag className="h-4 w-4 text-forest" />
            <span className="hidden sm:inline">Bag</span>
            <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-forest px-1.5 text-[10px] font-semibold text-ivory">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-ivory-border bg-ivory px-4 py-3.5 sm:px-6">
          <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-2xl items-center gap-2">
            <Search className="h-4 w-4 shrink-0 text-charcoal-soft" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tulips, peonies, lavender bud vases..."
              autoFocus
              className="w-full bg-transparent text-sm text-charcoal placeholder:text-charcoal-soft focus:outline-none"
            />
            <button type="submit" className="btn-primary px-4 py-2 text-xs">
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="p-1.5 text-charcoal-muted hover:text-charcoal"
              aria-label="Close search"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {mobileOpen && (
        <div className="border-t border-ivory-border bg-ivory px-4 pb-6 pt-4 lg:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2 text-sm font-medium ${
                    isActive ? 'bg-ivory-dark text-forest' : 'text-charcoal hover:bg-ivory-dark/60'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="my-1 flex flex-wrap gap-2 border-t border-ivory-border pt-3">
              <Link
                to="/account"
                onClick={() => setMobileOpen(false)}
                className="btn-secondary px-4 py-2 text-xs"
              >
                My Account
              </Link>
              <Link
                to="/track-order"
                onClick={() => setMobileOpen(false)}
                className="btn-secondary px-4 py-2 text-xs"
              >
                Track Order
              </Link>
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="btn-secondary px-4 py-2 text-xs"
              >
                Admin Studio
              </Link>
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="btn-primary px-4 py-2 text-xs"
              >
                {currentUser ? 'Switch User' : 'Sign In'}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
