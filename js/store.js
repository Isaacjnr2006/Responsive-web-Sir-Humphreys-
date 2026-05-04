// ===================================
// SIR HUMPHREY'S — STORE.JS
// State Management
// ===================================

const Store = (() => {
  let state = {
    cart: [],
    user: null,
    appliedCoupon: null,
    activeCategory: "all",
    activeGender: "all",
    searchQuery: "",
    sortOrder: "default",
    visibleCount: 12,
    selectedSizes: {},
    shippingMethod: "standard",
  };

  // ======= CART =======
  function addToCart(productId, size = null) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return false;

    const key = `${productId}-${size || 'default'}`;
    const existing = state.cart.find(item => item.key === key);

    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        key,
        id: productId,
        size,
        name: product.name,
        price: product.price,
        image: product.image || null,   // ← image path from data.js
        emoji: product.emoji || '👕',   // ← fallback only
        category: product.category,
        qty: 1
      });
    }
    saveCart();
    return true;
  }

  function removeFromCart(key) {
    state.cart = state.cart.filter(item => item.key !== key);
    saveCart();
  }

  function updateQty(key, delta) {
    const item = state.cart.find(i => i.key === key);
    if (!item) return;
    item.qty = Math.max(1, item.qty + delta);
    saveCart();
  }

  function clearCart() {
    state.cart = [];
    state.appliedCoupon = null;
    saveCart();
  }

  function getCartCount() {
    return state.cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function getSubtotal() {
    return state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  function getDiscount() {
    if (!state.appliedCoupon) return 0;
    const coupon = COUPONS[state.appliedCoupon];
    if (!coupon) return 0;
    if (coupon.type === "percent") return getSubtotal() * coupon.value / 100;
    if (coupon.type === "fixed") return Math.min(coupon.value, getSubtotal());
    if (coupon.type === "shipping") return getShipping();
    return 0;
  }

  function getShipping() {
    const sub = getSubtotal() - getDiscount();
    const rate = SHIPPING_RATES[state.shippingMethod] || 9.99;
    if (state.appliedCoupon) {
      const coupon = COUPONS[state.appliedCoupon];
      if (coupon && coupon.type === "shipping") return 0;
    }
    if (sub >= 75 && state.shippingMethod === "standard") return 0;
    return rate;
  }

  function getTotal() {
    return Math.max(0, getSubtotal() - getDiscount() + getShipping());
  }

  function applyCoupon(code) {
    const upper = code.toUpperCase().trim();
    if (COUPONS[upper]) {
      state.appliedCoupon = upper;
      return { success: true, message: `✓ ${COUPONS[upper].desc} applied!` };
    }
    return { success: false, message: "Invalid promo code. Try WELCOME20 or SUMMER15" };
  }

  function saveCart() {
    try { localStorage.setItem('sh_cart', JSON.stringify(state.cart)); } catch(e) {}
  }

  function loadCart() {
    try {
      const saved = localStorage.getItem('sh_cart');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Re-sync image from PRODUCTS in case paths changed
        state.cart = parsed.map(item => {
          const product = PRODUCTS.find(p => p.id === item.id);
          return {
            ...item,
            image: product ? product.image : item.image,
            emoji: product ? (product.emoji || '👕') : (item.emoji || '👕'),
          };
        });
      }
    } catch(e) {}
  }

  // ======= USER =======
  function login(email, password) {
    try {
      const users = JSON.parse(localStorage.getItem('sh_users') || '[]');
      const user = users.find(u => u.email === email && u.password === btoa(password));
      if (user) {
        state.user = { firstName: user.firstName, lastName: user.lastName, email: user.email };
        localStorage.setItem('sh_session', JSON.stringify(state.user));
        return { success: true };
      }
      return { success: false, message: "Invalid email or password" };
    } catch(e) {
      return { success: false, message: "An error occurred. Please try again." };
    }
  }

  function register(firstName, lastName, email, password) {
    try {
      const users = JSON.parse(localStorage.getItem('sh_users') || '[]');
      if (users.find(u => u.email === email)) {
        return { success: false, message: "An account with this email already exists" };
      }
      if (password.length < 6) {
        return { success: false, message: "Password must be at least 6 characters" };
      }
      const newUser = { firstName, lastName, email, password: btoa(password), createdAt: new Date().toISOString() };
      users.push(newUser);
      localStorage.setItem('sh_users', JSON.stringify(users));
      state.user = { firstName, lastName, email };
      localStorage.setItem('sh_session', JSON.stringify(state.user));
      return { success: true };
    } catch(e) {
      return { success: false, message: "Registration failed. Please try again." };
    }
  }

  function logout() {
    state.user = null;
    localStorage.removeItem('sh_session');
  }

  function loadSession() {
    try {
      const session = localStorage.getItem('sh_session');
      if (session) state.user = JSON.parse(session);
    } catch(e) {}
  }

  // ======= FILTERS =======
  function getFilteredProducts() {
    let list = [...PRODUCTS];

    if (state.activeCategory !== "all") {
      if (state.activeCategory === "sale") {
        list = list.filter(p => p.isSale);
      } else {
        list = list.filter(p => p.category === state.activeCategory);
      }
    }

    if (state.activeGender !== "all") {
      list = list.filter(p => p.gender === state.activeGender || p.gender === "unisex");
    }

    if (state.searchQuery) {
      const q = state.searchQuery.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }

    switch (state.sortOrder) {
      case "price-asc": list.sort((a,b) => a.price - b.price); break;
      case "price-desc": list.sort((a,b) => b.price - a.price); break;
      case "discount": list.sort((a,b) => b.discount - a.discount); break;
      case "newest": list.sort((a,b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0)); break;
    }

    return list;
  }

  // ======= EXPOSE =======
  return {
    get cart() { return state.cart; },
    get user() { return state.user; },
    get appliedCoupon() { return state.appliedCoupon; },
    get visibleCount() { return state.visibleCount; },
    get shippingMethod() { return state.shippingMethod; },
    set activeCategory(v) { state.activeCategory = v; state.visibleCount = 12; },
    set activeGender(v) { state.activeGender = v; },
    set searchQuery(v) { state.searchQuery = v; },
    set sortOrder(v) { state.sortOrder = v; },
    set shippingMethod(v) { state.shippingMethod = v; },
    loadMore() { state.visibleCount += 8; },
    addToCart, removeFromCart, updateQty, clearCart,
    getCartCount, getSubtotal, getDiscount, getShipping, getTotal,
    applyCoupon,
    login, register, logout,
    loadCart, loadSession,
    getFilteredProducts,
  };
})();