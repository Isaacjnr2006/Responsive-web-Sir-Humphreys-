// ===================================
// SIR HUMPHREY'S — UI.JS
// Rendering & DOM Updates
// ===================================

const UI = (() => {

  // ======= TOAST =======
  let toastTimer;
  function showToast(msg, type = "") {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.className = `toast show ${type}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
  }

  // ======= IMAGE HELPER =======
  // Shows image if available, falls back to emoji if image fails to load
  function productImage(p, cssClass, extraStyle = "") {
    if (p.image) {
      return `<img class="${cssClass}" src="${p.image}" alt="${p.name}"
                style="width:100%;height:100%;object-fit:cover;${extraStyle}"
                onerror="this.style.display='none';this.nextElementSibling.style.display='flex'" />
              <div class="${cssClass}" style="display:none;align-items:center;justify-content:center;font-size:60px;">${p.emoji || '👕'}</div>`;
    }
    return `<div class="${cssClass}" style="display:flex;align-items:center;justify-content:center;font-size:60px;">${p.emoji || '👕'}</div>`;
  }

  function cartImage(item) {
    if (item.image) {
      return `<img src="${item.image}" alt="${item.name}"
                style="width:100%;height:100%;object-fit:cover;border-radius:4px;"
                onerror="this.style.display='none';this.nextElementSibling.style.display='flex'" />
              <div style="display:none;align-items:center;justify-content:center;font-size:32px;width:100%;height:100%;">${item.emoji || '👕'}</div>`;
    }
    return `<div style="display:flex;align-items:center;justify-content:center;font-size:32px;width:100%;height:100%;">${item.emoji || '👕'}</div>`;
  }

  // ======= RENDER PRODUCTS =======
  function renderProducts() {
    const grid = document.getElementById('productsGrid');
    const list = Store.getFilteredProducts();
    const visible = list.slice(0, Store.visibleCount);
    const loadBtn = document.getElementById('loadMoreBtn');

    if (visible.length === 0) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px 0;color:var(--gray-mid)">
        <div style="font-size:48px;margin-bottom:12px"><img src="images/icons/Search.png"></div>
        <p style="font-size:18px;font-weight:500">No items found</p>
        <small>Try a different search or category</small>
      </div>`;
      loadBtn.style.display = 'none';
      return;
    }

    grid.innerHTML = visible.map((p, i) => renderProductCard(p, i)).join('');
    loadBtn.style.display = list.length > Store.visibleCount ? 'inline-block' : 'none';
  }

  function renderProductCard(p, idx) {
    const badgeHtml = p.badge ? `<div class="card-badge badge-${p.badge}">${p.badge === 'sale' ? `-${p.discount}%` : p.badge}</div>` : '';
    const priceHtml = p.originalPrice
      ? `<span class="price-current">$${p.price.toFixed(2)}</span>
         <span class="price-original">$${p.originalPrice.toFixed(2)}</span>
         <span class="price-discount">-${p.discount}%</span>`
      : `<span class="price-current">$${p.price.toFixed(2)}</span>`;
    const stars = '★'.repeat(Math.round(p.rating)) + '☆'.repeat(5 - Math.round(p.rating));

    return `
    <div class="product-card" style="animation-delay:${idx * 0.05}s"
         onclick="UI.openProductModal(${p.id})">
      <div class="card-image-wrap">
        ${productImage(p, 'card-img')}
        ${badgeHtml}
        <div class="card-actions" onclick="event.stopPropagation()">
          <button class="btn-add-cart" onclick="UI.quickAddToCart(${p.id})">Add to Cart</button>
          <button class="btn-wishlist" onclick="UI.wishlist(${p.id})">♡</button>
        </div>
      </div>
      <div class="card-info">
        <div class="card-category">${p.category.toUpperCase()}</div>
        <div class="card-name">${p.name}</div>
        <div class="card-price-row">${priceHtml}</div>
        <div class="card-rating">
          <span class="stars">${stars}</span>
          <span>${p.rating} (${p.reviews})</span>
        </div>
      </div>
    </div>`;
  }

  // ======= RENDER CART =======
  function renderCart() {
    const container = document.getElementById('cartItems');
    const footer = document.getElementById('cartFooter');
    const count = Store.getCartCount();

    const badge = document.getElementById('cartCount');
    badge.textContent = count;
    badge.classList.toggle('visible', count > 0);

    if (Store.cart.length === 0) {
      container.innerHTML = `<div class="empty-cart">
        <div class="empty-icon"><img src="images/icons/Shopping-Cart.png"></div>
        <p>Your cart is empty</p>
        <small>Add some items to get started</small>
      </div>`;
      footer.style.display = 'none';
      return;
    }

    container.innerHTML = Store.cart.map(item => `
      <div class="cart-item" id="ci-${item.key.replace(/[^a-zA-Z0-9]/g,'_')}">
        <div class="cart-item-img">${cartImage(item)}</div>
        <div class="cart-item-details">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-meta">${item.category}${item.size ? ' · Size ' + item.size : ''}</div>
          <div class="cart-item-controls">
            <div class="qty-controls">
              <button class="qty-btn" onclick="UI.changeQty('${item.key}', -1)">−</button>
              <span class="qty-display">${item.qty}</span>
              <button class="qty-btn" onclick="UI.changeQty('${item.key}', 1)">+</button>
            </div>
            <div class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</div>
          </div>
          <button class="remove-item" onclick="UI.removeItem('${item.key}')">Remove</button>
        </div>
      </div>`).join('');

    footer.style.display = 'block';
    updateCartTotals();
  }

  function updateCartTotals() {
    const sub = Store.getSubtotal();
    const disc = Store.getDiscount();
    const ship = Store.getShipping();
    const total = Store.getTotal();

    document.getElementById('subtotalVal').textContent = `$${sub.toFixed(2)}`;
    document.getElementById('shippingVal').textContent = ship === 0 ? '🎉 Free' : `$${ship.toFixed(2)}`;
    document.getElementById('totalVal').textContent = `$${total.toFixed(2)}`;

    const discRow = document.getElementById('discountRow');
    if (disc > 0) {
      discRow.style.display = 'flex';
      document.getElementById('discountVal').textContent = `-$${disc.toFixed(2)}`;
    } else {
      discRow.style.display = 'none';
    }
  }

  function changeQty(key, delta) {
    Store.updateQty(key, delta);
    renderCart();
  }

  function removeItem(key) {
    Store.removeFromCart(key);
    renderCart();
    showToast("Item removed from cart");
  }

  function quickAddToCart(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;
    const defaultSize = product.sizes[Math.floor(product.sizes.length / 2)] || null;
    Store.addToCart(productId, defaultSize);
    renderCart();
    showToast(`✓ ${product.name} added to cart!`, "success");
    animateCartBtn();
  }

  function animateCartBtn() {
    const btn = document.getElementById('cartBtn');
    btn.style.transform = 'scale(1.3)';
    setTimeout(() => btn.style.transform = '', 300);
  }

  function wishlist(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    showToast(`♡ ${product.name} saved to wishlist`);
  }

  // ======= PRODUCT MODAL =======
  function openProductModal(productId) {
    const p = PRODUCTS.find(prod => prod.id === productId);
    if (!p) return;

    const priceHtml = p.originalPrice
      ? `<span class="detail-price">$${p.price.toFixed(2)}</span>
         <span class="detail-original">$${p.originalPrice.toFixed(2)}</span>
         <span class="detail-badge">-${p.discount}%</span>`
      : `<span class="detail-price">$${p.price.toFixed(2)}</span>`;

    const sizesHtml = p.sizes.map((s, i) =>
      `<button class="size-btn${i === 0 ? ' selected' : ''}" onclick="UI.selectSize(this, '${s}')">${s}</button>`
    ).join('');

    document.getElementById('productDetailInner').innerHTML = `
      <div class="detail-image" style="overflow:hidden;background:var(--cream);">
        ${productImage(p, 'detail-img', 'border-radius:0;min-height:400px;')}
      </div>
      <div class="detail-info">
        <div class="detail-category">${p.category.toUpperCase()} · ${p.gender.toUpperCase()}</div>
        <div class="detail-name">${p.name}</div>
        <div class="detail-price-row">${priceHtml}</div>
        <div class="detail-desc">${p.description}</div>
        <div class="size-label">Select Size</div>
        <div class="size-grid" id="sizeGrid">${sizesHtml}</div>
        <button class="detail-add-btn" onclick="UI.addFromModal(${p.id})">
          Add to Cart — $${p.price.toFixed(2)}
        </button>
      </div>`;

    document.getElementById('productModal').classList.add('open');
  }

  function selectSize(btn, size) {
    document.querySelectorAll('#sizeGrid .size-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
  }

  function addFromModal(productId) {
    const selectedBtn = document.querySelector('#sizeGrid .size-btn.selected');
    const size = selectedBtn ? selectedBtn.textContent : null;
    Store.addToCart(productId, size);
    renderCart();
    const p = PRODUCTS.find(prod => prod.id === productId);
    showToast(`✓ ${p.name} (${size}) added!`, "success");
    animateCartBtn();
    document.getElementById('productModal').classList.remove('open');
  }

  // ======= ACCOUNT UI =======
  function renderAccountState() {
    const { user } = Store;
    const loginPanel = document.getElementById('loginPanel');
    const registerPanel = document.getElementById('registerPanel');
    const loggedInPanel = document.getElementById('loggedInPanel');

    if (user) {
      loginPanel.classList.remove('active');
      registerPanel.classList.remove('active');
      loggedInPanel.classList.add('active');
      document.getElementById('userGreeting').textContent = `Hello, ${user.firstName}! <img src="images/icons/Hello.png">`;
      document.getElementById('userAvatar').textContent = user.firstName[0].toUpperCase();
    } else {
      loggedInPanel.classList.remove('active');
    }
  }

  // ======= CHECKOUT UI =======
  function openCheckout() {
    if (Store.cart.length === 0) { showToast("Your cart is empty!", "error"); return; }
    document.getElementById('checkoutModal').classList.add('open');
    goToCheckoutStep(1);
    if (Store.user) {
      const first = document.getElementById('shipFirst');
      const last = document.getElementById('shipLast');
      const email = document.getElementById('shipEmail');
      if (first && !first.value) first.value = Store.user.firstName || '';
      if (last && !last.value) last.value = Store.user.lastName || '';
      if (email && !email.value) email.value = Store.user.email || '';
    }
  }

  function goToCheckoutStep(step) {
    document.querySelectorAll('.checkout-panel').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.step').forEach((s, i) => {
      s.classList.remove('active', 'done');
      if (i + 1 < step) s.classList.add('done');
      if (i + 1 === step) s.classList.add('active');
    });
    const panelId = step <= 3 ? `checkoutStep${step}` : 'checkoutSuccess';
    const panel = document.getElementById(panelId);
    if (panel) panel.classList.add('active');
  }

  function renderReview() {
    const reviewItems = document.getElementById('reviewItems');
    reviewItems.innerHTML = Store.cart.map(item => `
      <div class="review-item">
        <span>
          ${item.image
            ? `<img src="${item.image}" style="width:28px;height:28px;object-fit:cover;border-radius:3px;vertical-align:middle;margin-right:6px;" />`
            : `<span style="margin-right:6px;">${item.emoji || ''}</span>`
          }
          ${item.name}${item.size ? ` (${item.size})` : ''} × ${item.qty}
        </span>
        <span>$${(item.price * item.qty).toFixed(2)}</span>
      </div>`).join('');

    const f = v => document.getElementById(v)?.value || '';
    const ship = `${f('shipFirst')} ${f('shipLast')}<br>${f('shipAddr1')}${f('shipAddr2') ? ', ' + f('shipAddr2') : ''}<br>${f('shipCity')}, ${f('shipZip')}<br>${f('shipCountry')}`;
    document.getElementById('reviewShipping').innerHTML = ship;

    const method = document.querySelector('.pay-method.active')?.dataset.method || 'card';
    const paymentInfo = method === 'card'
      ? `<img src="images/icons/Card.png"> Card ending in ${(f('cardNumber') || '0000').slice(-4) || '••••'}`
      : method === 'paypal' ? '<img src="images/icons/PayPal.png"> PayPal (demo@paypal.com)' : '<img src="images/icons/Apple.png"> Apple Pay';
    document.getElementById('reviewPayment').textContent = paymentInfo;

    const sub = Store.getSubtotal();
    const disc = Store.getDiscount();
    const ship2 = Store.getShipping();
    const total = Store.getTotal();
    document.getElementById('reviewTotals').innerHTML = `
      <div class="review-total-row"><span>Subtotal</span><span>$${sub.toFixed(2)}</span></div>
      ${disc > 0 ? `<div class="review-total-row" style="color:var(--green)"><span>Discount</span><span>-$${disc.toFixed(2)}</span></div>` : ''}
      <div class="review-total-row"><span>Shipping</span><span>${ship2 === 0 ? 'Free' : '$' + ship2.toFixed(2)}</span></div>
      <div class="review-total-row grand"><span>Total</span><span>$${total.toFixed(2)}</span></div>`;
  }

  function placeOrder() {
    const btn = document.getElementById('placeOrderBtn');
    btn.textContent = '<img src="images/icons/Hour-glass.png"> Processing…';
    btn.disabled = true;

    setTimeout(() => {
      const orderNum = 'SH-' + Math.random().toString(36).toUpperCase().slice(2, 8);
      const today = new Date();
      const eta = new Date(today.setDate(today.getDate() + (Store.shippingMethod === 'overnight' ? 1 : Store.shippingMethod === 'express' ? 3 : 7)));
      const etaStr = eta.toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric' });
      const email = document.getElementById('shipEmail')?.value || (Store.user?.email || 'your email');
      const total = Store.getTotal();

      document.getElementById('orderNum').textContent = orderNum;
      document.getElementById('orderETA').textContent = etaStr;
      document.getElementById('orderPaid').textContent = `$${total.toFixed(2)}`;
      document.getElementById('confirmEmail').textContent = email;

      goToCheckoutStep(4);
      document.querySelectorAll('.step').forEach(s => s.classList.add('done'));
      Store.clearCart();
      renderCart();
      btn.textContent = ' <img src="images/icons/Shopping-Cart.png"> Place Order';
      btn.disabled = false;
    }, 2200);
  }

  return {
    showToast, renderProducts, renderCart, updateCartTotals,
    changeQty, removeItem, quickAddToCart, wishlist,
    openProductModal, selectSize, addFromModal,
    renderAccountState, openCheckout,
    goToCheckoutStep, renderReview, placeOrder,
  };
})();

// Expose globally for inline handlers
window.UI = UI;
window.filterByCategory = (cat) => {
  Store.activeCategory = cat;
  document.querySelectorAll('.pill').forEach(p => p.classList.toggle('active', p.dataset.cat === cat));
  UI.renderProducts();
  document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
};