// ===================================
// SIR HUMPHREY'S — MAIN.JS
// Event Wiring & App Init
// ===================================

document.addEventListener('DOMContentLoaded', () => {

  // ====== LOADER ======
  setTimeout(() => {
    document.getElementById('loader').classList.add('hidden');
  }, 2000);

  // ====== INIT STATE ======
  Store.loadCart();
  Store.loadSession();
  UI.renderProducts();
  UI.renderCart();
  UI.renderAccountState();

  // ====== HEADER SCROLL ======
  window.addEventListener('scroll', () => {
    document.getElementById('header').classList.toggle('scrolled', window.scrollY > 20);
  });

  // ====== NAV GENDER FILTER ======
  document.querySelectorAll('.nav-link[data-filter]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      const filter = link.dataset.filter;
      if (filter === 'sale') {
        Store.activeCategory = 'sale';
        Store.activeGender = 'all';
      } else if (filter === 'men') {
        Store.activeGender = 'men';
        Store.activeCategory = 'all';
      } else if (filter === 'women') {
        Store.activeGender = 'women';
        Store.activeCategory = 'all';
      } else {
        Store.activeGender = 'all';
        Store.activeCategory = 'all';
      }
      UI.renderProducts();
      document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
    });
  });

  // ====== CATEGORY PILLS ======
  document.querySelectorAll('.pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      Store.activeCategory = pill.dataset.cat;
      UI.renderProducts();
    });
  });

  // ====== SORT ======
  document.getElementById('sortSelect').addEventListener('change', e => {
    Store.sortOrder = e.target.value;
    UI.renderProducts();
  });

  // ====== SEARCH ======
  const searchBtn = document.getElementById('searchBtn');
  const searchBar = document.getElementById('searchBar');
  const searchInput = document.getElementById('searchInput');
  const searchClose = document.getElementById('searchClose');

  searchBtn.addEventListener('click', () => {
    searchBar.classList.toggle('open');
    if (searchBar.classList.contains('open')) searchInput.focus();
  });

  searchClose.addEventListener('click', () => {
    searchBar.classList.remove('open');
    searchInput.value = '';
    Store.searchQuery = '';
    UI.renderProducts();
  });

  let searchTimer;
  searchInput.addEventListener('input', e => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      Store.searchQuery = e.target.value;
      UI.renderProducts();
      if (e.target.value) {
        document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
      }
    }, 300);
  });

  // ====== LOAD MORE ======
  document.getElementById('loadMoreBtn').addEventListener('click', () => {
    Store.loadMore();
    UI.renderProducts();
  });

  // ====== CART DRAWER ======
  document.getElementById('cartBtn').addEventListener('click', () => {
    document.getElementById('cartDrawer').classList.add('open');
    document.getElementById('overlay').classList.add('active');
  });

  document.getElementById('closeCart').addEventListener('click', closeCart);
  document.getElementById('overlay').addEventListener('click', closeCart);

  function closeCart() {
    document.getElementById('cartDrawer').classList.remove('open');
    document.getElementById('overlay').classList.remove('active');
  }

  // ====== COUPON ======
  document.getElementById('applyCoupon').addEventListener('click', () => {
    const code = document.getElementById('couponInput').value;
    if (!code) return;
    const result = Store.applyCoupon(code);
    UI.showToast(result.message, result.success ? 'success' : 'error');
    if (result.success) {
      UI.updateCartTotals();
      document.getElementById('couponInput').value = '';
    }
  });

  document.getElementById('couponInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('applyCoupon').click();
  });

  // ====== CHECKOUT ======
  document.getElementById('checkoutBtn').addEventListener('click', () => {
    closeCart();
    setTimeout(() => UI.openCheckout(), 300);
  });

  document.getElementById('closeCheckout').addEventListener('click', () => {
    document.getElementById('checkoutModal').classList.remove('open');
  });

  document.getElementById('toPaymentBtn').addEventListener('click', () => {
    const f = id => document.getElementById(id)?.value?.trim();
    if (!f('shipFirst') || !f('shipLast') || !f('shipEmail') || !f('shipAddr1') || !f('shipCity') || !f('shipZip')) {
      UI.showToast('Please fill in all required shipping fields', 'error');
      return;
    }
    // Get shipping method
    const selectedShipping = document.querySelector('input[name="shipping"]:checked');
    Store.shippingMethod = selectedShipping ? selectedShipping.value : 'standard';
    UI.goToCheckoutStep(2);
  });

  document.getElementById('backToShipping').addEventListener('click', () => UI.goToCheckoutStep(1));

  document.getElementById('toReviewBtn').addEventListener('click', () => {
    const method = document.querySelector('.pay-method.active')?.dataset.method;
    if (method === 'card') {
      const cardNum = document.getElementById('cardNumber')?.value?.replace(/\s/g, '');
      if (!cardNum || cardNum.length < 13) {
        UI.showToast('Please enter a valid card number', 'error');
        return;
      }
      if (!document.getElementById('cardName')?.value) {
        UI.showToast('Please enter cardholder name', 'error');
        return;
      }
      const expiry = document.getElementById('cardExpiry')?.value;
      if (!expiry || expiry.length < 5) {
        UI.showToast('Please enter valid expiry date', 'error');
        return;
      }
    }
    UI.renderReview();
    UI.goToCheckoutStep(3);
  });

  document.getElementById('backToPayment').addEventListener('click', () => UI.goToCheckoutStep(2));

  document.getElementById('placeOrderBtn').addEventListener('click', () => UI.placeOrder());

  document.getElementById('continueShopping').addEventListener('click', () => {
    document.getElementById('checkoutModal').classList.remove('open');
  });

  // ====== PAYMENT METHOD TABS ======
  document.querySelectorAll('.pay-method').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.pay-method').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const method = btn.dataset.method;
      document.getElementById('cardPayment').style.display = method === 'card' ? 'block' : 'none';
      document.getElementById('paypalPayment').style.display = method === 'paypal' ? 'block' : 'none';
      document.getElementById('applePayment').style.display = method === 'applepay' ? 'block' : 'none';
    });
  });

  // ====== CARD LIVE PREVIEW ======
  document.getElementById('cardNumber')?.addEventListener('input', e => {
    let val = e.target.value.replace(/\D/g, '').slice(0, 16);
    e.target.value = val.replace(/(.{4})/g, '$1 ').trim();
    const display = val.padEnd(16, '•').replace(/(.{4})/g, '$1 ').trim();
    document.getElementById('cardNumDisplay').textContent = display;
    // Detect brand
    const brand = val[0] === '4' ? 'VISA' : val[0] === '5' ? 'MASTERCARD' : val.startsWith('34') || val.startsWith('37') ? 'AMEX' : 'VISA';
    document.getElementById('cardBrand').textContent = brand;
  });

  document.getElementById('cardName')?.addEventListener('input', e => {
    document.getElementById('cardNameDisplay').textContent = e.target.value.toUpperCase() || 'YOUR NAME';
  });

  document.getElementById('cardExpiry')?.addEventListener('input', e => {
    let val = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (val.length >= 2) val = val.slice(0,2) + '/' + val.slice(2);
    e.target.value = val;
    document.getElementById('cardExpDisplay').textContent = val || 'MM/YY';
  });

  // ====== ACCOUNT MODAL ======
  document.getElementById('accountBtn').addEventListener('click', () => {
    UI.renderAccountState();
    document.getElementById('accountModal').classList.add('open');
  });

  document.getElementById('closeAccount').addEventListener('click', () => {
    document.getElementById('accountModal').classList.remove('open');
  });

  document.getElementById('accountModal').addEventListener('click', e => {
    if (e.target === document.getElementById('accountModal'))
      document.getElementById('accountModal').classList.remove('open');
  });

  document.getElementById('checkoutModal').addEventListener('click', e => {
    if (e.target === document.getElementById('checkoutModal'))
      document.getElementById('checkoutModal').classList.remove('open');
  });

  document.getElementById('productModal').addEventListener('click', e => {
    if (e.target === document.getElementById('productModal'))
      document.getElementById('productModal').classList.remove('open');
  });

  document.getElementById('closeProduct').addEventListener('click', () => {
    document.getElementById('productModal').classList.remove('open');
  });

  // ====== ACCOUNT TABS ======
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.dataset.tab;
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      document.getElementById(target + 'Panel').classList.add('active');
    });
  });

  document.querySelectorAll('.switch-tab').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const target = link.dataset.target;
      document.querySelectorAll('.tab-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.tab === target);
      });
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      document.getElementById(target + 'Panel').classList.add('active');
    });
  });

  // ====== LOGIN ======
  document.getElementById('loginBtn').addEventListener('click', () => {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    if (!email || !password) { UI.showToast('Please fill in all fields', 'error'); return; }
    const result = Store.login(email, password);
    if (result.success) {
      UI.renderAccountState();
      UI.showToast(`Welcome back, ${Store.user.firstName}! <img src="images/icons/Hello.png">`, 'success');
    } else {
      UI.showToast(result.message, 'error');
    }
  });

  // ====== REGISTER ======
  document.getElementById('registerBtn').addEventListener('click', () => {
    const first = document.getElementById('regFirst').value.trim();
    const last = document.getElementById('regLast').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    if (!first || !last || !email || !password) { UI.showToast('Please fill in all fields', 'error'); return; }
    const result = Store.register(first, last, email, password);
    if (result.success) {
      UI.renderAccountState();
      UI.showToast(`Welcome to Sir Humphrey's, ${first}! <img src="images/icons/Party-Popper.png">`, 'success');
      // Newsletter bonus
      if (document.getElementById('regNewsletter').checked) {
        setTimeout(() => UI.showToast('Check your email for your 10% welcome discount!'), 3500);
      }
    } else {
      UI.showToast(result.message, 'error');
    }
  });

  // ====== LOGOUT ======
  document.getElementById('logoutBtn').addEventListener('click', () => {
    Store.logout();
    UI.renderAccountState();
    document.getElementById('accountModal').classList.remove('open');
    // Reset to login tab
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === 'login'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    document.getElementById('loginPanel').classList.add('active');
    UI.showToast('You have been signed out');
  });

  // ====== ESC KEY ======
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'));
      document.getElementById('cartDrawer').classList.remove('open');
      document.getElementById('overlay').classList.remove('active');
      document.getElementById('searchBar').classList.remove('open');
    }
  });

});
