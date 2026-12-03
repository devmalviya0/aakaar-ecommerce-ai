import { Heart, ShoppingBag, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../utils/currency';
import Badge from './Badge';

export default function ProductCard({ product }) {
  const { addToCart, wishlistIds, toggleWishlist } = useStore();
  const isWishlisted = wishlistIds.includes(product.id);
  const outOfStock = product.stock <= 0;

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-square overflow-hidden rounded-2xl border border-ivory-border/70 bg-ivory-dark">
        <Link to={`/product/${product.slug}`} className="block h-full w-full">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.04]"
          />
        </Link>

        <div className="pointer-events-none absolute left-3.5 top-3.5 flex flex-col gap-1.5">
          {outOfStock ? (
            <Badge tone="blush" className="backdrop-blur-sm">
              Sold Out
            </Badge>
          ) : (
            product.badge && (
              <Badge tone="ivory" className="backdrop-blur-sm">
                {product.badge}
              </Badge>
            )
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition-all duration-300 ${
            isWishlisted
              ? 'border-blush bg-blush-light text-forest'
              : 'border-ivory-border/80 bg-ivory/90 text-charcoal hover:border-blush hover:bg-blush-light/80'
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-forest text-forest' : ''}`} />
        </button>

        <div className="absolute inset-x-3.5 bottom-3.5 translate-y-2 opacity-0 transition-all duration-300 ease-editorial group-hover:translate-y-0 group-hover:opacity-100">
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToCart(product)}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-forest/95 px-4 py-2.5 text-xs font-medium tracking-wide text-ivory shadow-soft backdrop-blur-sm transition hover:bg-forest disabled:cursor-not-allowed disabled:bg-charcoal-muted"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {outOfStock ? 'Currently Sold Out' : `Quick Add · ${formatINR(product.price)}`}
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-1 flex-col justify-between gap-1.5 px-0.5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-charcoal-muted">
            <span>{product.categoryLabel}</span>
            <span className="inline-flex items-center gap-1 font-medium text-charcoal">
              <Star className="h-3.5 w-3.5 fill-blush-dark text-blush-dark" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <Link
            to={`/product/${product.slug}`}
            className="mt-1 block font-serif text-xl font-medium leading-snug text-charcoal transition-colors hover:text-forest"
          >
            {product.name}
          </Link>

          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-charcoal-muted">
            {product.shortDescription}
          </p>
        </div>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-sm font-semibold text-charcoal">{formatINR(product.price)}</span>
          {product.compareAtPrice && (
            <span className="text-xs text-charcoal-soft line-through">
              {formatINR(product.compareAtPrice)}
            </span>
          )}
          <span className="ml-auto text-[11px] text-sage-dark">
            {product.stock > 0 && product.stock <= 6
              ? `Only ${product.stock} left`
              : product.variants[0]?.label}
          </span>
        </div>
      </div>
    </article>
  );
}
