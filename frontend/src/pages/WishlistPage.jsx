import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/common/ProductCard';
import SectionHeader from '../components/common/SectionHeader';
import { useStore } from '../context/StoreContext';

export default function WishlistPage() {
  const { wishlistProducts } = useStore();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 animate-fade-up">
      <SectionHeader
        eyebrow="Saved Inspiration"
        title="Your Wishlist"
        subtitle="Keep your favorite everlasting arrangements close for birthdays, anniversaries, or home refreshes."
        align="left"
      />

      {wishlistProducts.length === 0 ? (
        <div className="rounded-3xl border border-ivory-border bg-ivory-dark/50 px-6 py-16 text-center">
          <Heart className="mx-auto h-10 w-10 text-blush-dark" />
          <h2 className="mt-4 font-serif text-3xl text-charcoal">No saved blooms yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-charcoal-muted">
            Tap the heart icon on any arrangement while browsing to bookmark it here.
          </p>
          <Link to="/shop" className="btn-primary mt-6">
            Browse Arrangements
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {wishlistProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
