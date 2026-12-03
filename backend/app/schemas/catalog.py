from typing import Optional
from pydantic import BaseModel, Field


class VariantSchema(BaseModel):
    id: str
    label: str
    priceDelta: int = 0


class CategoryOut(BaseModel):
    id: str
    name: str
    slug: str
    tagline: str
    description: str
    image: str
    itemCount: int


class CategoryCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=80)
    tagline: str = Field(..., min_length=4, max_length=160)
    description: str = Field(default="", max_length=400)
    image: str = Field(default="/images/pink-lotus-led-lamp.jpg")


class ProductOut(BaseModel):
    id: str
    slug: str
    name: str
    category: str
    categoryLabel: str
    price: int = Field(..., gt=0)
    compareAtPrice: Optional[int] = None
    rating: float
    reviewCount: int
    isFeatured: bool
    isBestSeller: bool
    badge: Optional[str] = None
    stock: int = Field(..., ge=0)
    craftTime: str
    dimensions: str
    shortDescription: str
    description: str
    image: str
    gallery: list[str]
    variants: list[VariantSchema]
    colors: list[str]
    careNotes: list[str]


class ProductCreate(BaseModel):
    name: str = Field(..., min_length=3, max_length=140)
    category: str = Field(..., min_length=2, max_length=80)
    price: int = Field(..., gt=0)
    compareAtPrice: Optional[int] = Field(default=None, gt=0)
    stock: int = Field(default=10, ge=0)
    shortDescription: str = Field(..., min_length=6, max_length=300)
    description: Optional[str] = Field(default=None, max_length=1200)
    image: str = Field(default="/images/plush-kitty-lily-pink.jpg")
    badge: Optional[str] = Field(default="New Studio Drop", max_length=40)
    isFeatured: bool = False
    craftTime: str = Field(default="3 hours per arrangement", max_length=80)
    dimensions: str = Field(default="Height 30 cm · Width 22 cm", max_length=80)


class ProductUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=3, max_length=140)
    price: Optional[int] = Field(default=None, gt=0)
    stock: Optional[int] = Field(default=None, ge=0)
    isFeatured: Optional[bool] = None
    shortDescription: Optional[str] = Field(default=None, min_length=6, max_length=300)
    badge: Optional[str] = None


class ReviewCreate(BaseModel):
    author: str = Field(..., min_length=2, max_length=80)
    location: str = Field(default="India", max_length=80)
    rating: int = Field(..., ge=1, le=5)
    quote: str = Field(..., min_length=5, max_length=600)


class ReviewOut(BaseModel):
    id: str
    productId: str
    author: str
    location: str
    product: str
    rating: int
    quote: str
