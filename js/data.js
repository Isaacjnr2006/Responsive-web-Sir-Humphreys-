// ===================================
// SIR HUMPHREY'S — PRODUCT DATA
// ===================================

const PRODUCTS = [
  // SHOES
  { id: 1, name: "Monaco Leather Oxford", category: "shoes", gender: "men",
    price: 189.99, originalPrice: 249.99, discount: 24, image: "images/clothing/Monaco-Leather-Oxford.jpg",
    badge: "sale", rating: 4.7, reviews: 234,
    sizes: ["7","7.5","8","8.5","9","9.5","10","10.5","11","12"],
    description: "Handcrafted full-grain leather with Goodyear welt construction. The gold standard of dress shoes, now available in cognac and black.",
    isNew: false, isSale: true },

  { id: 2, name: "Summit Trail Runner", category: "shoes", gender: "unisex",
    price: 134.99, originalPrice: null, discount: 0, image: "images/clothing/runner-shoes.jpg",
    badge: "new", rating: 4.5, reviews: 87,
    sizes: ["6","7","8","9","10","11","12"],
    description: "Lightweight mesh upper with responsive foam cushioning. Built for both the trail and the street.",
    isNew: true, isSale: false },

  { id: 3, name: "Chelsea Boot — Suede", category: "shoes", gender: "men",
    price: 159.99, originalPrice: 210.00, discount: 24, image: "images/clothing/chelsea-boot.jpg",
    badge: "sale", rating: 4.8, reviews: 312,
    sizes: ["7","8","9","10","11"],
    description: "Premium suede Chelsea boots with elastic side gussets and a stacked leather heel. A wardrobe essential.",
    isNew: false, isSale: true },

  { id: 4, name: "Lux Platform Sneaker", category: "shoes", gender: "women",
    price: 109.99, originalPrice: null, discount: 0, image: "images/clothing/lux-platinum-shoe.jpg",
    badge: "hot", rating: 4.6, reviews: 198,
    sizes: ["5","5.5","6","6.5","7","7.5","8","8.5","9"],
    description: "Elevated platform sole meets sleek minimalist upper. Fashion-forward comfort for every occasion.",
    isNew: false, isSale: false },

  { id: 5, name: "Desert Sand Loafer", category: "shoes", gender: "unisex",
    price: 89.99, originalPrice: 120.00, discount: 25, image: "images/clothing/desert-sand-loafer.jpg",
    badge: "sale", rating: 4.3, reviews: 145,
    sizes: ["6","7","8","9","10","11"],
    description: "Casual penny loafers in supple nubuck leather. Perfect for weekends and smart-casual settings.",
    isNew: false, isSale: true },

  // PANTS
  { id: 6, name: "Slim Tailor Trouser", category: "pants", gender: "men",
    price: 74.99, originalPrice: 99.00, discount: 24, image: "images/clothing/slim-tailor-trouser.jpg",
    badge: "sale", rating: 4.7, reviews: 407,
    sizes: ["28","30","32","34","36","38"],
    description: "Italian wool-blend slim-fit trousers with a high-rise waist and tapered leg. Machine washable.",
    isNew: false, isSale: true },

  { id: 7, name: "Wide Leg Palazzo", category: "pants", gender: "women",
    price: 64.99, originalPrice: null, discount: 0, image: "images/clothing/wide-leg-palazzo.jpg",
    badge: "new", rating: 4.5, reviews: 89,
    sizes: ["XS","S","M","L","XL"],
    description: "Flowing wide-leg trousers in premium crepe fabric. Effortlessly elegant for work or play.",
    isNew: true, isSale: false },

  { id: 8, name: "Cargo Tech Pants", category: "pants", gender: "men",
    price: 84.99, originalPrice: null, discount: 0, image: "images/clothing/cargo-tech-pants.jpg",
    badge: "hot", rating: 4.4, reviews: 256,
    sizes: ["28","30","32","34","36","38"],
    description: "Military-inspired cargo pants with multiple utility pockets and water-resistant finish.",
    isNew: false, isSale: false },

  { id: 9, name: "High Waist Straight Jeans", category: "pants", gender: "women",
    price: 89.99, originalPrice: 115.00, discount: 22, image: "images/clothing/high-waist-straight-jeans.jpg",
    badge: "sale", rating: 4.8, reviews: 532,
    sizes: ["24","25","26","27","28","29","30","31"],
    description: "Classic straight-leg jeans with a flattering high waist. Premium Japanese denim with just the right stretch.",
    isNew: false, isSale: true },

  // T-SHIRTS
  { id: 10, name: "Heavyweight Classic Tee", category: "tshirts", gender: "unisex",
    price: 39.99, originalPrice: null, discount: 0, image: "images/clothing/heavyweight-classic-tee.jpg",
    badge: "hot", rating: 4.9, reviews: 1203,
    sizes: ["XS","S","M","L","XL","XXL"],
    description: "280gsm organic cotton boxy tee. The perfect blank canvas — pre-washed to prevent shrinking.",
    isNew: false, isSale: false },

  { id: 11, name: "Graphic Print Tee", category: "tshirts", gender: "unisex",
    price: 44.99, originalPrice: 59.99, discount: 25, image: "images/clothing/graphic-print-tee.jpg",
    badge: "sale", rating: 4.5, reviews: 334,
    sizes: ["XS","S","M","L","XL"],
    description: "Artist collaboration tee with oversized graphic print. Limited run — once it's gone, it's gone.",
    isNew: false, isSale: true },

  { id: 12, name: "Ribbed Crop Top", category: "tshirts", gender: "women",
    price: 29.99, originalPrice: null, discount: 0, image: "images/clothing/ribbed-crop-top.jpg",
    badge: "new", rating: 4.6, reviews: 178,
    sizes: ["XS","S","M","L"],
    description: "Stretch ribbed cotton crop top with a flattering waist-baring length. Seamlessly pairs with high-rise bottoms.",
    isNew: true, isSale: false },

  { id: 13, name: "Longline Linen Tee", category: "tshirts", gender: "men",
    price: 54.99, originalPrice: null, discount: 0, image: "images/clothing/longline-linen-tee.jpg",
    badge: null, rating: 4.4, reviews: 91,
    sizes: ["S","M","L","XL","XXL"],
    description: "Premium linen blend for ultimate breathability. Curved hem, relaxed silhouette. Summer essentials.",
    isNew: false, isSale: false },

  // JACKETS
  { id: 14, name: "Washed Denim Jacket", category: "jackets", gender: "unisex",
    price: 119.99, originalPrice: 159.00, discount: 25, image: "images/clothing/washed-denim-jacket.jpg",
    badge: "sale", rating: 4.7, reviews: 289,
    sizes: ["XS","S","M","L","XL","XXL"],
    description: "Classic trucker jacket in acid-washed denim. Oversized fit, vintage-inspired hardware.",
    isNew: false, isSale: true },

  { id: 15, name: "Merino Wool Blazer", category: "jackets", gender: "men",
    price: 229.99, originalPrice: null, discount: 0, image: "images/clothing/merino-wool-blazer.jpg",
    badge: "new", rating: 4.8, reviews: 64,
    sizes: ["36","38","40","42","44","46"],
    description: "Italian merino wool single-breasted blazer with a slim modern cut. Fully lined. Machine washable.",
    isNew: true, isSale: false },

  { id: 16, name: "Puffer Bomber Jacket", category: "jackets", gender: "women",
    price: 149.99, originalPrice: 199.00, discount: 25, image: "images/clothing/puffer-bomber-jacket.jpg",
    badge: "sale", rating: 4.5, reviews: 167,
    sizes: ["XS","S","M","L","XL"],
    description: "Lightweight puffer in satin-finish nylon. Packable into its own pocket. Available in 6 colors.",
    isNew: false, isSale: true },

  // DRESSES
  { id: 17, name: "Asymmetric Slip Dress", category: "dresses", gender: "women",
    price: 94.99, originalPrice: null, discount: 0, image: "images/clothing/Asymmetric-Slip-Dress.jpg",
    badge: "new", rating: 4.7, reviews: 112,
    sizes: ["XS","S","M","L","XL"],
    description: "Satin-finish slip dress with asymmetric hem and adjustable spaghetti straps. Wear to dinner or layer over a tee.",
    isNew: true, isSale: false },

  { id: 18, name: "Linen Wrap Maxi Dress", category: "dresses", gender: "women",
    price: 79.99, originalPrice: 110.00, discount: 27, image: "images/clothing/linen-wrap-maxi-dress.jpg",
    badge: "sale", rating: 4.6, reviews: 234,
    sizes: ["XS","S","M","L","XL"],
    description: "Breezy linen wrap maxi with a floral pattern. The go-to summer dress.",
    isNew: false, isSale: true },

  // ACCESSORIES
  { id: 19, name: "Camel Wool Scarf", category: "accessories", gender: "unisex",
    price: 49.99, originalPrice: null, discount: 0, image: "images/clothing/camel-wool-scarf.jpg",
    badge: null, rating: 4.8, reviews: 156,
    sizes: ["One Size"],
    description: "100% cashmere blend scarf in a generous 200cm length. Ultra-soft, ultra-warm.",
    isNew: false, isSale: false },

  { id: 20, name: "Structured Tote Bag", category: "accessories", gender: "unisex",
    price: 139.99, originalPrice: 185.00, discount: 24, image: "images/clothing/structured-tote-bag.jpg",
    badge: "sale", rating: 4.7, reviews: 203,
    sizes: ["One Size"],
    description: "Full-grain leather structured tote with suede lining and brass hardware. Fits a 15\" laptop.",
    isNew: false, isSale: true },

  { id: 21, name: "Leather Belt — Braided", category: "accessories", gender: "unisex",
    price: 34.99, originalPrice: null, discount: 0, image: "images/clothing/leather-belt-braided.jpg",
    badge: null, rating: 4.5, reviews: 88,
    sizes: ["S (28-32)","M (32-36)","L (36-40)","XL (40-44)"],
    description: "Braided genuine leather belt with a burnished silver buckle. Available in tan and black.",
    isNew: false, isSale: false },

  { id: 22, name: "Baseball Cap — Logo", category: "accessories", gender: "unisex",
    price: 39.99, originalPrice: 55.00, discount: 27, image: "images/clothing/baseball-cap-logo.jpg",
    badge: "sale", rating: 4.6, reviews: 321,
    sizes: ["One Size"],
    description: "Six-panel structured cap in heavy brushed cotton with embroidered SH logo. Adjustable snap-back.",
    isNew: false, isSale: true },
];

const COUPONS = {
  "WELCOME20": { type: "percent", value: 20, desc: "20% off your order" },
  "SUMMER15": { type: "percent", value: 15, desc: "15% off summer styles" },
  "FREESHIP": { type: "shipping", value: 100, desc: "Free shipping on this order" },
  "SH10": { type: "fixed", value: 10, desc: "$10 off your order" },
  "SALE50": { type: "percent", value: 50, desc: "50% off everything" },
};

const SHIPPING_RATES = {
  "standard": 9.99,
  "express": 24.99,
  "overnight": 49.99,
};
