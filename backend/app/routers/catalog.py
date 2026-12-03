from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.catalog import Category, Product, Review
from app.schemas.catalog import CategoryOut, ProductOut, ReviewCreate, ReviewOut
from app.services.ml_models import recommend_similar_products

router = APIRouter(prefix="/api", tags=["Catalog & Reviews"])


@router.get("/categories", response_model=list[CategoryOut])
def get_categories(db: Session = Depends(get_db)):
    """Return all floral & decor categories with live SQL product counts."""
    counts = dict(
        db.query(Product.category_slug, func.count(Product.id))
        .group_by(Product.category_slug)
        .all()
    )
    categories = db.query(Category).all()
    return [cat.to_dict(item_count=counts.get(cat.slug, 0)) for cat in categories]


@router.get("/products", response_model=list[ProductOut])
def list_products(
    category: Optional[str] = Query(default=None),
    q: Optional[str] = Query(default=None),
    sort: Optional[str] = Query(default="featured"),
    featured: Optional[bool] = Query(default=None),
    limit: int = Query(default=100, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    """Query products using SQL filtering, search, sorting, and pagination."""
    query = db.query(Product)

    if category and category != "all":
        query = query.filter(Product.category_slug == category)

    if featured is not None:
        query = query.filter(Product.is_featured.is_(featured))

    if q and q.strip():
        pattern = f"%{q.strip()}%"
        query = query.filter(
            or_(
                Product.name.ilike(pattern),
                Product.short_description.ilike(pattern),
                Product.category_label.ilike(pattern),
            )
        )

    if sort == "price-asc":
        query = query.order_by(Product.price.asc())
    elif sort == "price-desc":
        query = query.order_by(Product.price.desc())
    elif sort == "popular":
        query = query.order_by(Product.review_count.desc())
    else:
        query = query.order_by(Product.is_featured.desc(), Product.id.asc())

    rows = query.offset(offset).limit(limit).all()
    return [row.to_dict() for row in rows]


@router.get("/products/{slug}", response_model=ProductOut)
def get_product_detail(slug: str, db: Session = Depends(get_db)):
    """Fetch a single product by its URL slug."""
    product = db.query(Product).filter(Product.slug == slug).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product '{slug}' not found.",
        )
    return product.to_dict()


@router.get("/products/{slug_or_id}/recommendations")
def get_product_recommendations(
    slug_or_id: str,
    limit: int = Query(default=3, ge=1, le=12),
    db: Session = Depends(get_db),
):
    """Recommend similar handmade creations via TF-IDF + Cosine Similarity."""
    result = recommend_similar_products(db, slug_or_id, limit=limit)
    if not result["recommendations"] and not (
        db.query(Product)
        .filter((Product.id == slug_or_id) | (Product.slug == slug_or_id))
        .first()
    ):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product '{slug_or_id}' not found.",
        )
    return result


@router.get("/reviews", response_model=list[ReviewOut])
def list_recent_reviews(
    limit: int = Query(default=12, ge=1, le=50), db: Session = Depends(get_db)
):
    """Fetch recent customer reviews across all products for homepage & showcase."""
    reviews = db.query(Review).limit(limit).all()
    return [r.to_dict() for r in reviews]


@router.get("/products/{product_id}/reviews", response_model=list[ReviewOut])
def get_product_reviews(product_id: str, db: Session = Depends(get_db)):
    """Fetch customer reviews for a specific product."""
    if not db.query(Product).filter(Product.id == product_id).first():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    reviews = db.query(Review).filter(Review.product_id == product_id).all()
    return [r.to_dict() for r in reviews]


@router.post(
    "/products/{product_id}/reviews",
    response_model=ReviewOut,
    status_code=status.HTTP_201_CREATED,
)
def add_product_review(
    product_id: str, payload: ReviewCreate, db: Session = Depends(get_db)
):
    """Persist a customer review and atomically update the product's rating."""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")

    review = Review(
        id=f"rev-{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        product_id=product_id,
        author=payload.author.strip(),
        location=payload.location.strip(),
        product_name=product.name,
        rating=payload.rating,
        quote=payload.quote.strip(),
    )
    db.add(review)

    prev_count = product.review_count
    new_count = prev_count + 1
    product.review_count = new_count
    product.rating = round((product.rating * prev_count + payload.rating) / new_count, 1)

    db.commit()
    db.refresh(review)
    return review.to_dict()
