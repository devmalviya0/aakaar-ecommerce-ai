# Phase 1 — BloomCraft UI/UX Prototype & Design System

## 1. Brand Personality & Aesthetic Direction
BloomCraft positions handmade chenille-stem (pipe cleaner) florals as lasting botanical art rather than craft-fair novelties. The visual language borrows from luxury floral ateliers and editorial magazines:
- Generous whitespace (warm ivory `#FAF8F3` surfaces instead of stark `#FFFFFF`)
- High-contrast, thin-stroke editorial serif headlines (`Cormorant Garamond`) paired with crisp geometric sans-serif UI labels (`Plus Jakarta Sans`)
- Muted botanical accents (`#344E41` Forest Green, `#A3B18A` Soft Sage, `#E8B4B8` Blush Pink)
- Subtle micro-interactions (image scale `1.04` on hover, soft drawer transitions, clean border shifts)

## 2. Color Tokens
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `ivory` | `#FAF8F3` | Page background, studio image backdrop |
| `ivory-dark` | `#F2EEE4` | Secondary cards, subtle section alternation |
| `forest` | `#344E41` | Primary CTA buttons, active states, footer |
| `sage` | `#A3B18A` | Tags, botanical badges, borders |
| `blush` | `#E8B4B8` | Floral highlights, wishlist accents, soft callouts |
| `charcoal` | `#292929` | Primary headings and body copy |
| `muted` | `#63615C` | Captions, metadata, helper copy |

## 3. Customer-Facing Pages in Phase 1 Prototype
1. **Home (`/`)**: Navbar, editorial Hero with Shop Now CTA, Flower Categories, Featured Products, Best Sellers, Why Choose Us, Handmade Story, Customer Reviews, Newsletter, Footer
2. **Shop All (`/shop`)**: Live search, category filter, price range filter, sorting, responsive product grid, empty states
3. **Product Details (`/product/:slug`)**: Gallery, variant selector (stem count / wrap style / color palette), quantity picker, add-to-cart, wishlist toggle, care instructions, customer reviews, related products
4. **Categories (`/categories`)**: Curated collections with stem counts and direct shop links
5. **About Us (`/about`)**: Atelier story, craft philosophy, sustainability & everlasting value
6. **Contact Us (`/contact`)**: Custom bouquet inquiry form with validation and feedback state
7. **Shopping Cart (`/cart`)** & **Slide-Over Cart Drawer**: Quantity adjustments, item removal, gift note, subtotal & shipping estimate
8. **Checkout (`/checkout`)**: Delivery details, order summary, secure payment gateway placeholder notice (no card data stored)
9. **Login & Signup (`/auth`)**: Clean toggleable sign-in / create-account UI prototype
10. **Customer Account (`/account`)**: Profile overview, **My Orders**, and interactive **Order Tracking** timeline
11. **Wishlist (`/wishlist`)**: Saved blooms with quick move-to-cart
12. **FAQ (`/faq`)**: Accordion answers covering care, shipping, custom orders, and durability
