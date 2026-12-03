from typing import Optional
from fastapi import APIRouter, HTTPException, Query, status

from app.schemas.catalog import CategoryOut, ProductOut, ReviewCreate, ReviewOut
from app.services.store import store

router = APIRouter(prefix="/api", tags=["Catalog & Reviews"])


@router.get("/categories", response_model=list[CategoryOut])
def get_categories():
    """Return all floral & decor categories with live arrangement counts."""
    return store.list_categories()


@router.get("/products", response_model=list[ProductOut])
def list_products(
    category: Optional[str] = Query(default=None),
    q: Optional[str] = Query(default=None),
    sort: Optional[str] = Query(default="featured"),
    featured: Optional[bool] = Query(default=None),
):
    """List products with optional category, search keyword, featured flag, and sorting."""
    items = list(store.products)

    if category and category != "all":
        items = [p for p in items if p["category"] == category]

    if featured is not None:
        items = [p for p in items if p["isFeatured"] is featured]

    if q and q.strip():
        needle = q.strip().lower()
        items = [
            p
            for p in items
            if needle in p["name"].lower()
            or needle in p["shortDescription"].lower()
            or needle in p["categoryLabel"].lower()
        ]

    if sort == "price-asc":
        items.sort(key=lambda p: p["price"])
    elif sort == "price-desc":
        items.sort(key=lambda p: p["price"], reverse=True)
    elif sort == "popular":
        items.sort(key=lambda p: p["reviewCount"], reverse=True)
    else:
        items.sort(key=lambda p: p["isFeatured"], reverse=True)

    return items


@router.get("/products/{slug}", response_model=ProductOut)
def get_product_detail(slug: str):
    """Fetch a single product by its URL slug."""
    product = store.get_product_by_slug(slug)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product '{slug}' not found.",
        )
    return product


@router.get("/products/{product_id}/reviews", response_model=list[ReviewOut])
def get_product_reviews(product_id: str):
    """Fetch customer reviews for a specific product."""
    if not store.get_product_by_id(product_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    return store.list_reviews_for_product(product_id)


@router.post(
    "/products/{product_id}/reviews",
    response_model=ReviewOut,
    status_code=status.HTTP_201_CREATED,
)
def add_product_review(product_id: str, payload: ReviewCreate):
    """Publish a customer review and recalculate the product's average rating."""
    product = store.get_product_by_id(product_id)
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")

    review = {
        "id": f"rev-{len(store.reviews) + 1}",
        "productId": product_id,
        "author": payload.author.strip(),
        "location": payload.location.strip(),
        "product": product["name"],
        "rating": payload.rating,
        "quote": payload.quote.strip(),
    }
    store.reviews.insert(0, review)

    prev_count = product["reviewCount"]
    new_count = prev_count + 1
    new_avg = round((product["rating"] * prev_count + payload.rating) / new_count, 1)
    product["reviewCount"] = new_count
    product["rating"] = new_avg
    return review
