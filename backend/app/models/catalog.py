from typing import Optional
from sqlalchemy import Boolean, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Category(Base):
    __tablename__ = "categories"

    id: Mapped[str] = mapped_column(String(80), primary_key=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    slug: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    tagline: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    image: Mapped[str] = mapped_column(String(300), nullable=False)

    products = relationship("Product", back_populates="category_rel")

    def to_dict(self, item_count: int = 0) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "slug": self.slug,
            "tagline": self.tagline,
            "description": self.description,
            "image": self.image,
            "itemCount": item_count,
        }


class Product(Base):
    __tablename__ = "products"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    slug: Mapped[str] = mapped_column(String(160), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(180), nullable=False)
    category_slug: Mapped[str] = mapped_column(
        String(100), ForeignKey("categories.slug", ondelete="RESTRICT"), index=True, nullable=False
    )
    category_label: Mapped[str] = mapped_column(String(120), nullable=False)
    price: Mapped[int] = mapped_column(Integer, nullable=False)
    compare_at_price: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    rating: Mapped[float] = mapped_column(Float, default=5.0, nullable=False)
    review_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_best_seller: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    badge: Mapped[Optional[str]] = mapped_column(String(60), nullable=True)
    stock: Mapped[int] = mapped_column(Integer, default=10, nullable=False)
    craft_time: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    dimensions: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    short_description: Mapped[str] = mapped_column(Text, nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    image: Mapped[str] = mapped_column(String(300), nullable=False)
    gallery: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    variants: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    colors: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    care_notes: Mapped[list] = mapped_column(JSON, default=list, nullable=False)

    category_rel = relationship("Category", back_populates="products")
    reviews = relationship("Review", back_populates="product_rel", cascade="all, delete-orphan")

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "slug": self.slug,
            "name": self.name,
            "category": self.category_slug,
            "categoryLabel": self.category_label,
            "price": self.price,
            "compareAtPrice": self.compare_at_price,
            "rating": self.rating,
            "reviewCount": self.review_count,
            "isFeatured": self.is_featured,
            "isBestSeller": self.is_best_seller,
            "badge": self.badge,
            "stock": self.stock,
            "craftTime": self.craft_time,
            "dimensions": self.dimensions,
            "shortDescription": self.short_description,
            "description": self.description,
            "image": self.image,
            "gallery": self.gallery,
            "variants": self.variants,
            "colors": self.colors,
            "careNotes": self.care_notes,
        }


class Review(Base):
    __tablename__ = "reviews"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    product_id: Mapped[str] = mapped_column(
        String(64), ForeignKey("products.id", ondelete="CASCADE"), index=True, nullable=False
    )
    author: Mapped[str] = mapped_column(String(100), nullable=False)
    location: Mapped[str] = mapped_column(String(100), default="India", nullable=False)
    product_name: Mapped[str] = mapped_column(String(180), nullable=False)
    rating: Mapped[int] = mapped_column(Integer, nullable=False)
    quote: Mapped[str] = mapped_column(Text, nullable=False)

    product_rel = relationship("Product", back_populates="reviews")

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "productId": self.product_id,
            "author": self.author,
            "location": self.location,
            "product": self.product_name,
            "rating": self.rating,
            "quote": self.quote,
        }
