import { useEffect, useState } from 'react';
import {
  Check,
  ChevronRight,
  Clock,
  Heart,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import Badge from '../components/common/Badge';
import ProductCard from '../components/common/ProductCard';
import { useStore } from '../context/StoreContext';
import { apiClient } from '../services/apiClient';
import { formatINR } from '../utils/currency';

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const { products, reviews, addToCart, wishlistIds, toggleWishlist, addProductReview, currentUser } =
    useStore();

  const product = products.find((p) => p.slug === slug) || products[0];

  const [activeImage, setActiveImage] = useState(product.gallery[0]);
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0]);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [quantity, setQuantity] = useState(1);

  const [reviewForm, setReviewForm] = useState({
    author: currentUser?.name || '',
    location: currentUser?.city || '',
    rating: 5,
    quote: '',
  });
  const [reviewError, setReviewError] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [mlRecs, setMlRecs] = useState([]);

  useEffect(() => {
    setActiveImage(product.gallery[0]);
    setSelectedVariant(product.variants[0]);
    setSelectedColor(product.colors[0]);
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    let active = true;
    apiClient
      .getProductRecommendations(product.slug, 3)
      .then((res) => {
        if (active && Array.isArray(res?.recommendations)) {
          setMlRecs(res.recommendations);
        }
      })
      .catch(() => {
        if (active) setMlRecs([]);
      });
    return () => {
      active = false;
    };
  }, [product]);

  const isWishlisted = wishlistIds.includes(product.id);
  const outOfStock = product.stock <= 0;
  const effectivePrice = product.price + (selectedVariant?.priceDelta || 0);
  const effectiveCompareAt = product.compareAtPrice
    ? product.compareAtPrice + (selectedVariant?.priceDelta || 0)
    : null;
  const related = products.filter((p) => p.id !== product.id).slice(0, 3);
  const productReviews = reviews.filter(
    (r) => r.productId === product.id || r.product === product.name
  );
  const displayedReviews = productReviews.length > 0 ? productReviews : reviews.slice(0, 3);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewForm.author.trim() || reviewForm.quote.trim().length < 5) {
      setReviewError('Please enter your name and at least 5 characters for your review.');
      return;
    }
    setReviewError('');
    setSubmittingReview(true);
    try {
      await addProductReview(product.id, reviewForm);
      setReviewForm({
        author: currentUser?.name || '',
        location: currentUser?.city || '',
        rating: 5,
        quote: '',
      });
    } catch (err) {
      setReviewError(err.message || 'Unable to publish review right now.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 animate-fade-up">
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-charcoal-muted">
        <Link to="/" className="hover:text-forest">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/shop" className="hover:text-forest">Shop All</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-charcoal">{product.name}</span>
      </nav>

      <div className="grid gap-12 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <div className="aspect-square overflow-hidden rounded-[2rem] border border-ivory-border bg-ivory-dark shadow-soft">
            <img
              src={activeImage}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            {product.gallery.map((imgUrl, idx) => (
              <button
                key={`${imgUrl}-${idx}`}
                type="button"
                onClick={() => setActiveImage(imgUrl)}
                className={`aspect-square overflow-hidden rounded-2xl border transition ${
                  activeImage === imgUrl
                    ? 'border-forest ring-2 ring-forest/20'
                    : 'border-ivory-border opacity-75 hover:opacity-100'
                }`}
              >
                <img src={imgUrl} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              {product.badge && <Badge tone="blush">{product.badge}</Badge>}
              <span className="inline-flex items-center gap-1 text-xs font-medium text-charcoal">
                <Star className="h-3.5 w-3.5 fill-blush-dark text-blush-dark" />
                {product.rating.toFixed(1)} ({product.reviewCount} reviews)
              </span>
              <span
                className={`text-xs font-medium ${
                  outOfStock ? 'text-blush-dark' : 'text-sage-dark'
                }`}
              >
                {outOfStock ? 'Out of Stock' : `In Stock · ${product.stock} ready`}
              </span>
            </div>

            <h1 className="font-serif text-4xl font-medium leading-tight text-charcoal sm:text-5xl">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-semibold text-forest">
                {formatINR(effectivePrice)}
              </span>
              {effectiveCompareAt && effectiveCompareAt > effectivePrice && (
                <span className="text-sm text-charcoal-soft line-through">
                  {formatINR(effectiveCompareAt)}
                </span>
              )}
            </div>

            <p className="text-sm leading-relaxed text-charcoal-muted sm:text-base">
              {product.description}
            </p>
          </div>

          <div className="space-y-5 border-y border-ivory-border py-6">
            <div>
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-charcoal">
                Arrangement Size & Vessel
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((variant) => {
                  const active = selectedVariant.id === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
                        active
                          ? 'border-forest bg-forest text-ivory'
                          : 'border-ivory-border bg-white/80 text-charcoal hover:border-forest'
                      }`}
                    >
                      {variant.label}
                      {variant.priceDelta !== 0 && (
                        <span className="ml-1 opacity-80">
                          ({variant.priceDelta > 0 ? `+${formatINR(variant.priceDelta)}` : `-${formatINR(Math.abs(variant.priceDelta))}`})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-charcoal">
                Color Palette: <span className="font-normal text-charcoal-muted">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((color) => {
                  const active = selectedColor === color;
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition ${
                        active
                          ? 'border-forest bg-sage-light/50 text-forest'
                          : 'border-ivory-border bg-white/80 text-charcoal-muted hover:border-forest'
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5" />}
                      {color}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="inline-flex items-center rounded-full border border-ivory-border bg-white px-2 py-1.5">
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2 text-charcoal-muted hover:text-charcoal disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[2.25rem] text-center text-sm font-medium">{quantity}</span>
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="Increase quantity"
                  className="p-2 text-charcoal-muted hover:text-charcoal disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() =>
                  addToCart(product, {
                    variant: selectedVariant,
                    color: selectedColor,
                    quantity,
                  })
                }
                className="btn-primary flex-1"
              >
                <ShoppingBag className="h-4 w-4" />
                {outOfStock
                  ? 'Currently Out of Stock'
                  : `Add to Bag · ${formatINR(effectivePrice * quantity)}`}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className={`flex h-12 w-12 items-center justify-center rounded-full border transition ${
                  isWishlisted
                    ? 'border-blush bg-blush-light text-forest'
                    : 'border-ivory-border bg-white text-charcoal hover:border-forest'
                }`}
              >
                <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-forest' : ''}`} />
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-ivory-border bg-ivory-dark/50 p-3.5 text-xs">
              <Clock className="h-4 w-4 text-forest" />
              <p className="mt-2 font-semibold text-charcoal">Craft Time</p>
              <p className="text-charcoal-muted">{product.craftTime}</p>
            </div>
            <div className="rounded-2xl border border-ivory-border bg-ivory-dark/50 p-3.5 text-xs">
              <Ruler className="h-4 w-4 text-forest" />
              <p className="mt-2 font-semibold text-charcoal">Dimensions</p>
              <p className="text-charcoal-muted">{product.dimensions}</p>
            </div>
            <div className="rounded-2xl border border-ivory-border bg-ivory-dark/50 p-3.5 text-xs">
              <ShieldCheck className="h-4 w-4 text-forest" />
              <p className="mt-2 font-semibold text-charcoal">Crush-Safe Box</p>
              <p className="text-charcoal-muted">Recyclable kraft wrap</p>
            </div>
          </div>

          <div className="rounded-2xl border border-ivory-border bg-white/70 p-5">
            <h2 className="font-serif text-xl font-medium text-charcoal">Care Instructions</h2>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-charcoal-muted">
              {product.careNotes.map((note) => (
                <li key={note} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sage-dark" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <section className="mt-20 border-t border-ivory-border pt-14">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h2 className="font-serif text-3xl font-medium text-charcoal">Customer Impressions</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {displayedReviews.map((review) => (
                <div key={review.id} className="rounded-2xl border border-ivory-border bg-white/75 p-6">
                  <div className="flex gap-1 text-blush-dark">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-blush-dark" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-charcoal">“{review.quote}”</p>
                  <p className="mt-4 text-xs font-medium text-charcoal-muted">
                    {review.author} · {review.location}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4">
            <form
              onSubmit={handleReviewSubmit}
              className="rounded-3xl border border-ivory-border bg-ivory-dark/60 p-6 space-y-4"
            >
              <h3 className="font-serif text-2xl font-medium text-charcoal">Leave a Review</h3>
              {reviewError && (
                <p className="rounded-xl bg-blush-light/70 px-3 py-2 text-xs text-charcoal">
                  {reviewError}
                </p>
              )}
              <div>
                <label className="mb-1 block text-xs font-medium text-charcoal">Your Name</label>
                <input
                  type="text"
                  value={reviewForm.author}
                  onChange={(e) => setReviewForm({ ...reviewForm, author: e.target.value })}
                  placeholder="Riya Sen"
                  className="editorial-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-charcoal">City</label>
                  <input
                    type="text"
                    value={reviewForm.location}
                    onChange={(e) => setReviewForm({ ...reviewForm, location: e.target.value })}
                    placeholder="Mumbai"
                    className="editorial-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-charcoal">Rating</label>
                  <select
                    value={reviewForm.rating}
                    onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                    className="editorial-input"
                  >
                    <option value={5}>5 Stars</option>
                    <option value={4}>4 Stars</option>
                    <option value={3}>3 Stars</option>
                    <option value={2}>2 Stars</option>
                    <option value={1}>1 Star</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-charcoal">Review</label>
                <textarea
                  rows={3}
                  value={reviewForm.quote}
                  onChange={(e) => setReviewForm({ ...reviewForm, quote: e.target.value })}
                  placeholder="Share how the bouquet looks in your space..."
                  className="editorial-input"
                />
              </div>
              <button type="submit" disabled={submittingReview} className="btn-primary w-full py-2.5 text-xs">
                {submittingReview ? 'Publishing...' : 'Publish Review'}
              </button>
            </form>
          </div>
        </div>
      </section>

      <section className="mt-20 border-t border-ivory-border pt-14">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            {mlRecs.length > 0 && (
              <span className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-sage-light/30 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-forest">
                <Sparkles className="h-3 w-3" />
                Recommended via TF-IDF Similarity
              </span>
            )}
            <h2 className="font-serif text-3xl font-medium text-charcoal">Pair With Other Blooms</h2>
          </div>
          <Link to="/shop" className="text-xs font-semibold uppercase tracking-[0.14em] text-forest hover:underline">
            Shop All →
          </Link>
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          {(mlRecs.length > 0 ? mlRecs : related.map((item) => ({ product: item, similarityScore: null }))).map(
            ({ product: item, similarityScore }) => (
              <div key={item.id} className="space-y-2">
                {similarityScore !== null && (
                  <p className="text-[11px] font-medium text-sage-dark">
                    {similarityScore}% style & craft match
                  </p>
                )}
                <ProductCard product={item} />
              </div>
            )
          )}
        </div>
      </section>
    </div>
  );
}
