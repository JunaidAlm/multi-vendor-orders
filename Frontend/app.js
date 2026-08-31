/* ================================================================
   CRATE — configuration
   ================================================================ */
const API_BASE = 'http://127.0.0.1:8000/api';
const TOKEN_KEY = 'crate_token';
const USER_KEY = 'crate_user';
const CURRENCY = '₹'; // change to match your locale/backend currency

// NOTE: the API examples only show user_type values "customer" and
// "vendor" explicitly. "delivery_partner" is assumed for the third
// role — if your backend uses a different slug (e.g. "delivery" or
// "rider"), just update the value below in one place.
const USER_TYPES = [
  { value: 'customer', label: 'Customer' },
  { value: 'vendor', label: 'Vendor' },
  { value: 'delivery_partner', label: 'Delivery Partner' },
];

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const DELIVERY_STATUS_OPTIONS = [
  { value: 'preparing', label: 'Preparing' },
  { value: 'ready', label: 'Ready' },
  { value: 'picked_up', label: 'Picked up' },
  { value: 'delivered', label: 'Delivered' },
];
/* ================================================================
   API layer
   ================================================================ */
async function apiRequest(path, { method = 'GET', body = null } = {}) {
  const headers = { Accept: 'application/json' };
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (body !== null) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== null ? JSON.stringify(body) : undefined,
    });
  } catch (networkErr) {
    const err = new Error(
      `Could not reach the API at ${API_BASE}. Is the server running and is CORS enabled for this origin?`
    );
    err.network = true;
    throw err;
  }

  let data = {};
  try { data = await res.json(); } catch (e) { /* empty body */ }

  if (res.status === 401) {
    handleUnauthenticated();
    const err = new Error(data.message || 'Unauthenticated.');
    err.status = 401;
    err.data = data;
    throw err;
  }

  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status}).`);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

const Api = {
  signup: (payload) => apiRequest('/auth/signup', { method: 'POST', body: payload }),
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: payload }),
  profile: () => apiRequest('/auth/profile'),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),

  vendorList: () => apiRequest('/vendor'),
  vendorGet: (id) => apiRequest(`/vendor/${id}`),
  vendorCreate: (payload) => apiRequest('/vendor', { method: 'POST', body: payload }),
  vendorUpdate: (id, payload) => apiRequest(`/vendor/${id}`, { method: 'PUT', body: payload }),
  vendorDelete: (id) => apiRequest(`/vendor/${id}`, { method: 'DELETE' }),

  productsByVendor: (vendorId) => apiRequest(`/products/vendor/${vendorId}`),
  productGet: (id) => apiRequest(`/products/${id}`),
  productCreate: (payload) => apiRequest('/products', { method: 'POST', body: payload }),
  productUpdate: (id, payload) => apiRequest(`/products/${id}`, { method: 'PUT', body: payload }),
  productDelete: (id) => apiRequest(`/products/${id}`, { method: 'DELETE' }),

  customerActiveVendors: () => apiRequest('/customer/activeVendors'),
  customerProductsByVendor: (vendorId) => apiRequest(`/customer/getProductsByVendor/${vendorId}`),
  createOrder: (payload) => apiRequest('/orders', { method: 'POST', body: payload }),
  getOrders: () => apiRequest('/getOrders'),
  cancelOrder: (id) => apiRequest(`/${id}/cancel`, { method: 'POST' }),

  deliveryAvailableOrders: () => apiRequest('/delivery-partner/orders/available'),
  deliveryAcceptOrder: (id) => apiRequest(`/delivery-partner/orders/${id}/accept`, { method: 'POST' }),
  deliveryAssignedOrders: () => apiRequest('/delivery-partner/orders/assigned'),
  deliveryUpdateStatus: (id, status) => apiRequest(`/delivery-partner/orders/${id}/status`, { method: 'PATCH', body: { status } }),
};

/* ================================================================
   Session state
   ================================================================ */
const state = { user: null };

function loadUserFromStorage() {
  const token = localStorage.getItem(TOKEN_KEY);
  const userJson = localStorage.getItem(USER_KEY);
  if (token && userJson) {
    try { state.user = JSON.parse(userJson); } catch (e) { state.user = null; }
  } else {
    state.user = null;
  }
}

function persistSession(user, token) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  state.user = user;
}

function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  state.user = null;
}

let handlingAuthLoss = false;
function handleUnauthenticated() {
  if (!state.user || handlingAuthLoss) return;
  handlingAuthLoss = true;
  clearSession();
  toast('Session expired — please log in again.', 'error');
  navigate('/login');
  render();
  handlingAuthLoss = false;
}

/* ================================================================
   Small helpers
   ================================================================ */
function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}
function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}
function formatPrice(value) {
  const n = Number(value);
  return `${CURRENCY}${isNaN(n) ? value : n.toFixed(2)}`;
}
function labelForType(type) {
  return USER_TYPES.find((t) => t.value === type)?.label || type;
}
function toast(message, type = 'info') {
  const root = document.getElementById('toast-root');
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.textContent = message;
  root.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 300);
  }, 3200);
}

/* ================================================================
   Router
   ================================================================ */
const routes = {
  '/': pageHome,
  '/login': pageLogin,
  '/signup': pageSignup,
  '/dashboard': pageDashboard,
};

function currentPath() {
  const hash = location.hash.replace(/^#/, '');
  return hash || '/';
}
function navigate(path) { location.hash = path; }

function render() {
  const path = currentPath();

  if ((path === '/login' || path === '/signup') && state.user) { navigate('/dashboard'); return; }
  if (path === '/dashboard' && !state.user) { navigate('/login'); return; }

  updateHeader();
  updateNav(path);

  const app = document.getElementById('app');
  const renderFn = routes[path] || pageNotFound;
  vendorView.mode = 'shops'; // reset nested vendor view whenever we (re)land on a top-level route
  customerView.tab = 'shops'; customerView.mode = 'vendors'; // same for the customer view
  deliveryView.tab = 'available'; // same for the delivery-partner view
  renderFn(app);
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}

function updateNav(path) {
  document.querySelectorAll('.main-nav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.path === path);
  });
  const dashLink = document.getElementById('nav-dashboard');
  dashLink.hidden = !state.user;
}

function updateHeader() {
  const box = document.getElementById('auth-area');
  if (state.user) {
    box.innerHTML = `
      <span class="role-chip role-${escapeHtml(state.user.user_type)}">${escapeHtml(labelForType(state.user.user_type))}</span>
      <span class="user-name">${escapeHtml(state.user.name)}</span>
      <button class="btn btn-outline btn-sm" id="logout-btn" type="button">Log out</button>
    `;
    box.querySelector('#logout-btn').onclick = doLogout;
  } else {
    box.innerHTML = `
      <a href="#/login" class="btn btn-text">Log in</a>
      <a href="#/signup" class="btn btn-primary btn-sm">Sign up</a>
    `;
  }
}

async function doLogout() {
  const btn = document.getElementById('logout-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Logging out…'; }
  try { await Api.logout(); } catch (e) { /* proceed regardless */ }
  clearSession();
  toast('Logged out.', 'success');
  navigate('/');
  render();
}

/* ================================================================
   PAGE: Home
   ================================================================ */
function pageHome(root) {
  const loggedIn = !!state.user;
  root.innerHTML = `
    <section class="hero">
      <span class="eyebrow">Vendors · Customers · Delivery partners</span>
      <h1>One manifest for<br><span>every shop &amp; every route.</span></h1>
      <p class="lede">Crate is the shared ledger that keeps vendor shops, product stock and
        delivery hand-offs on the same page — whichever seat you sit in.</p>
      <div class="hero-actions">
        ${loggedIn
          ? `<a href="#/dashboard" class="btn btn-primary">Go to your dashboard</a>`
          : `<a href="#/signup" class="btn btn-primary">Create an account</a>
             <a href="#/login" class="btn btn-outline">Log in</a>`}
      </div>
    </section>

    <div class="role-grid">
      <article class="role-card for-vendor">
        <div class="role-card__mark">V</div>
        <h3>Vendors</h3>
        <p>Open one or more shops, keep each product's price and stock current, and
          flip a shop or listing active or inactive in a click.</p>
      </article>
      <article class="role-card for-customer">
        <div class="role-card__mark">C</div>
        <h3>Customers</h3>
        <p>One account, one profile — everything you order runs through the same
          manifest the vendor and driver are reading.</p>
      </article>
      <article class="role-card for-delivery">
        <div class="role-card__mark">D</div>
        <h3>Delivery partners</h3>
        <p>See what's ready for pickup and where it's headed, without digging
          through separate spreadsheets per shop.</p>
      </article>
    </div>
  `;
}

function pageNotFound(root) {
  root.innerHTML = `
    <div class="container">
      <div class="empty-state">
        <h3>Route not found</h3>
        <p>That page doesn't exist. <a href="#/">Back to home</a>.</p>
      </div>
    </div>`;
}

/* ================================================================
   PAGE: Login
   ================================================================ */
function pageLogin(root) {
  root.innerHTML = `
    <div class="container container--narrow">
      <div class="card">
        <span class="eyebrow">Welcome back</span>
        <h2 style="text-transform:none;font-size:24px;margin-bottom:20px;">Log in</h2>
        <div class="form-errors" id="form-errors" hidden></div>
        <form id="login-form" novalidate>
          <div class="field">
            <label for="email">Email</label>
            <input id="email" name="email" type="email" required autocomplete="email">
          </div>
          <div class="field">
            <label for="password">Password</label>
            <input id="password" name="password" type="password" required autocomplete="current-password">
          </div>
          <button type="submit" class="btn btn-primary btn-block" id="login-submit">Log in</button>
        </form>
        <p class="form-foot">New to Crate? <a href="#/signup">Create an account</a></p>
      </div>
    </div>
  `;

  const form = root.querySelector('#login-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = root.querySelector('#login-submit');
    submitBtn.disabled = true; submitBtn.textContent = 'Logging in…';
    hideFormErrors(root);
    try {
      const res = await Api.login({
        email: form.email.value.trim(),
        password: form.password.value,
      });
      persistSession(res.data.user, res.data.token);
      toast(`Welcome back, ${res.data.user.name.split(' ')[0]}.`, 'success');
      navigate('/dashboard');
      render();
    } catch (err) {
      showFormErrors(root, err);
      submitBtn.disabled = false; submitBtn.textContent = 'Log in';
    }
  });
}

/* ================================================================
   PAGE: Signup
   ================================================================ */
function pageSignup(root) {
  root.innerHTML = `
    <div class="container container--narrow">
      <div class="card">
        <span class="eyebrow">Get started</span>
        <h2 style="text-transform:none;font-size:24px;margin-bottom:20px;">Create an account</h2>
        <div class="form-errors" id="form-errors" hidden></div>
        <form id="signup-form" novalidate>
          <div class="field">
            <label for="name">Full name</label>
            <input id="name" name="name" type="text" required autocomplete="name">
          </div>
          <div class="field">
            <label for="email">Email</label>
            <input id="email" name="email" type="email" required autocomplete="email">
          </div>
          <div class="field">
            <label for="user_type">I am a…</label>
            <select id="user_type" name="user_type" required>
              ${USER_TYPES.map((t) => `<option value="${t.value}">${t.label}</option>`).join('')}
            </select>
          </div>
          <div class="field-row">
            <div class="field">
              <label for="password">Password</label>
              <input id="password" name="password" type="password" required autocomplete="new-password">
            </div>
            <div class="field">
              <label for="confirm_password">Confirm password</label>
              <input id="confirm_password" name="confirm_password" type="password" required autocomplete="new-password">
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-block" id="signup-submit">Sign up</button>
        </form>
        <p class="form-foot">Already have an account? <a href="#/login">Log in</a></p>
      </div>
    </div>
  `;

  const form = root.querySelector('#signup-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = root.querySelector('#signup-submit');
    hideFormErrors(root);

    if (form.password.value !== form.confirm_password.value) {
      showFormErrors(root, { data: { errors: { confirm_password: ['Passwords do not match.'] } } });
      return;
    }

    submitBtn.disabled = true; submitBtn.textContent = 'Creating account…';
    try {
      const res = await Api.signup({
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        password: form.password.value,
        confirm_password: form.confirm_password.value,
        user_type: form.user_type.value,
      });
      persistSession(res.data.user, res.data.token);
      toast(`Account created — welcome, ${res.data.user.name.split(' ')[0]}.`, 'success');
      navigate('/dashboard');
      render();
    } catch (err) {
      showFormErrors(root, err);
      submitBtn.disabled = false; submitBtn.textContent = 'Sign up';
    }
  });
}

function showFormErrors(root, err) {
  const box = root.querySelector('#form-errors');
  const msgs = [];
  if (err.data && err.data.errors) {
    Object.values(err.data.errors).forEach((arr) => msgs.push(...arr));
  } else if (err.message) {
    msgs.push(err.message);
  }
  box.innerHTML = msgs.map((m) => `<div>${escapeHtml(m)}</div>`).join('');
  box.hidden = msgs.length === 0;
}
function hideFormErrors(root) {
  const box = root.querySelector('#form-errors');
  box.hidden = true; box.innerHTML = '';
}

/* ================================================================
   PAGE: Dashboard (role dispatch)
   ================================================================ */
function pageDashboard(root) {
  if (!state.user) { navigate('/login'); return; }
  if (state.user.user_type === 'vendor') return renderVendorDashboard(root);
  if (state.user.user_type === 'customer') return renderCustomerDashboard(root);
  if (state.user.user_type === 'delivery_partner') return renderDeliveryDashboard(root);
  root.innerHTML = `<div class="container"><div class="empty-state"><h3>Unknown account type</h3><p>Your account type "${escapeHtml(state.user.user_type)}" isn't recognised by this app yet.</p></div></div>`;
}

const customerView = { tab: 'shops', mode: 'vendors', vendorId: null, vendorName: '' };
let activeVendorsCache = [];
let vendorProductsCache = [];
let ordersCache = [];
const cart = {}; // productId -> { product, quantity }

function renderCustomerDashboard(root) {
  root.innerHTML = `
    <div class="container">
      <div class="page-head">
        <div>
          <span class="eyebrow">Customer dashboard</span>
          <h2>Hi, ${escapeHtml(state.user.name.split(' ')[0])}.</h2>
        </div>
      </div>
      <div class="tab-bar">
        <button class="btn btn-outline ${customerView.tab === 'shops' ? 'is-active' : ''}" type="button" data-tab="shops">Shops</button>
        <button class="btn btn-outline ${customerView.tab === 'orders' ? 'is-active' : ''}" type="button" data-tab="orders">My orders</button>
      </div>
      <div id="customer-content"></div>
    </div>
  `;

  root.querySelector('.tab-bar').onclick = (e) => {
    const btn = e.target.closest('button[data-tab]');
    if (!btn) return;
    customerView.tab = btn.dataset.tab;
    if (customerView.tab === 'shops') customerView.mode = 'vendors';
    renderCustomerDashboard(root);
  };

  const content = root.querySelector('#customer-content');
  if (customerView.tab === 'orders') {
    renderCustomerOrdersTab(content);
  } else if (customerView.mode === 'products' && customerView.vendorId) {
    renderCustomerProductsTab(content);
  } else {
    renderCustomerVendorsTab(content);
  }
}

/* ---- Shops: browse active vendors ---- */
async function renderCustomerVendorsTab(slot) {
  slot.innerHTML = `<div class="spinner-row"><span class="spinner"></span> Loading shops…</div>`;
  try {
    const res = await Api.customerActiveVendors();
    activeVendorsCache = res.data || [];
    if (activeVendorsCache.length === 0) {
      slot.innerHTML = `<div class="empty-state"><h3>No shops are open right now</h3><p>Check back later.</p></div>`;
      return;
    }
    slot.innerHTML = `<div class="grid">${activeVendorsCache.map(vendorBrowseTicket).join('')}</div>`;
    const grid = slot.querySelector('.grid');
    grid.onclick = (e) => {
      const btn = e.target.closest('button[data-action="view-products"]');
      if (!btn) return;
      const id = btn.dataset.id;
      const vendor = activeVendorsCache.find((v) => String(v.id) === String(id));
      customerView.mode = 'products';
      customerView.vendorId = id;
      customerView.vendorName = vendor ? vendor.store_name : `Shop #${id}`;
      for (const key in cart) delete cart[key]; // cart is per-shop; start fresh
      renderCustomerDashboard(document.getElementById('app'));
    };
  } catch (err) {
    if (err.status !== 401) {
      slot.innerHTML = `<div class="empty-state"><h3>Couldn't load shops</h3><p>${escapeHtml(err.message)}</p></div>`;
    }
  }
}

function vendorBrowseTicket(vendor) {
  return `
    <div class="ticket">
      <span class="ticket-stamp status-${(vendor.status || '').toLowerCase()}">${escapeHtml(vendor.status)}</span>
      <span class="ticket-code">SHOP-${vendor.id}</span>
      <h3>${escapeHtml(vendor.store_name)}</h3>
      <p class="ticket-meta">Open since ${formatDate(vendor.created_at)}</p>
      <div class="ticket-actions">
        <button class="btn btn-primary btn-sm" type="button" data-action="view-products" data-id="${vendor.id}">View products</button>
      </div>
    </div>`;
}

/* ---- Shops: products of the selected vendor + cart ---- */
async function renderCustomerProductsTab(slot) {
  slot.innerHTML = `
    <button class="crumb" type="button" id="back-to-vendors">&larr; All shops</button>
    <h3 style="text-transform:none;font-size:20px;margin-bottom:16px;">${escapeHtml(customerView.vendorName)}</h3>
    <div id="cart-slot"></div>
    <div id="products-slot"><div class="spinner-row"><span class="spinner"></span> Loading products…</div></div>
  `;
  slot.querySelector('#back-to-vendors').onclick = () => {
    customerView.mode = 'vendors';
    renderCustomerDashboard(document.getElementById('app'));
  };

  renderCartPanel(slot.querySelector('#cart-slot'));

  const productsSlot = slot.querySelector('#products-slot');
  try {
    const res = await Api.customerProductsByVendor(customerView.vendorId);
    vendorProductsCache = res.data || [];
    if (vendorProductsCache.length === 0) {
      productsSlot.innerHTML = `<div class="empty-state"><h3>No products listed</h3><p>This shop hasn't added any products yet.</p></div>`;
      return;
    }
    productsSlot.innerHTML = `<div class="grid">${vendorProductsCache.map(productBrowseTicket).join('')}</div>`;

    const grid = productsSlot.querySelector('.grid');
    grid.onclick = (e) => {
      const btn = e.target.closest('button[data-action="add-to-cart"]');
      if (!btn) return;
      const id = btn.dataset.id;
      const product = vendorProductsCache.find((p) => String(p.id) === String(id));
      const input = productsSlot.querySelector(`#qty-${id}`);
      let qty = Math.floor(Number(input.value)) || 1;
      qty = Math.max(1, qty);
      input.value = qty;
      cart[id] = { product, quantity: qty };
      btn.textContent = 'Update cart';
      renderCartPanel(slot.querySelector('#cart-slot'));
    };
  } catch (err) {
    if (err.status !== 401) {
      productsSlot.innerHTML = `<div class="empty-state"><h3>Couldn't load products</h3><p>${escapeHtml(err.message)}</p></div>`;
    }
  }
}

function productBrowseTicket(product) {
  const stock = Number(product.stock);
  const inCart = cart[product.id];
  return `
    <div class="ticket">
      <span class="ticket-stamp status-${(product.status || '').toLowerCase()}">${escapeHtml(product.status)}</span>
      <span class="ticket-code">SKU-${product.id}</span>
      <h3>${escapeHtml(product.name)}</h3>
      <div class="ticket-price">${formatPrice(product.price)}</div>
      <p class="ticket-stat">${stock > 0 ? `${stock} in stock` : 'Out of stock'}</p>
      ${stock > 0 ? `
        <div class="qty-field">
          <input type="number" id="qty-${product.id}" min="1" value="${inCart ? inCart.quantity : 1}" aria-label="Quantity">
        </div>
        <div class="ticket-actions" style="border-top:none;padding-top:0;margin-top:0;">
          <button class="btn btn-primary btn-sm btn-block" type="button" data-action="add-to-cart" data-id="${product.id}">${inCart ? 'Update cart' : 'Add to cart'}</button>
        </div>` : ''}
    </div>`;
}

function renderCartPanel(slot) {
  const items = Object.values(cart);
  if (items.length === 0) {
    slot.innerHTML = `
      <div class="cart-panel">
        <div class="cart-panel__head"><strong>Your cart</strong></div>
        <p class="cart-empty">No items added yet — set a quantity and add a product below.</p>
      </div>`;
    return;
  }
  const total = items.reduce((sum, it) => sum + Number(it.product.price) * it.quantity, 0);
  slot.innerHTML = `
    <div class="cart-panel">
      <div class="cart-panel__head">
        <strong>Your cart · ${items.length} item${items.length > 1 ? 's' : ''}</strong>
        <button class="btn btn-primary btn-sm" type="button" id="place-order-btn">Place order · ${formatPrice(total)}</button>
      </div>
      ${items.map((it) => `
        <div class="cart-row">
          <span>${escapeHtml(it.product.name)} × ${it.quantity}</span>
          <span style="display:flex;align-items:center;gap:10px;">
            ${formatPrice(Number(it.product.price) * it.quantity)}
            <button class="btn btn-text" style="color:var(--danger);text-decoration:none;padding:2px 4px;" type="button" data-action="remove-from-cart" data-id="${it.product.id}" aria-label="Remove">&times;</button>
          </span>
        </div>`).join('')}
    </div>`;

  slot.onclick = (e) => {
    const removeBtn = e.target.closest('button[data-action="remove-from-cart"]');
    if (removeBtn) {
      delete cart[removeBtn.dataset.id];
      renderCartPanel(slot);
      const app = document.getElementById('app');
      const qtyBtn = app.querySelector(`#products-slot [data-id="${removeBtn.dataset.id}"]`);
      if (qtyBtn) qtyBtn.textContent = 'Add to cart';
      return;
    }
    if (e.target.closest('#place-order-btn')) placeOrder(slot);
  };
}

async function placeOrder(cartSlot) {
  const items = Object.values(cart);
  if (items.length === 0) return;
  const btn = cartSlot.querySelector('#place-order-btn');
  btn.disabled = true;
  const originalLabel = btn.textContent;
  btn.textContent = 'Placing order…';
  try {
    await Api.createOrder({
      vendor_id: Number(customerView.vendorId),
      items: items.map((it) => ({ product_id: Number(it.product.id), quantity: it.quantity })),
    });
    toast('Order placed.', 'success');
    for (const key in cart) delete cart[key];
    renderCustomerProductsTab(document.getElementById('app').querySelector('#customer-content'));
  } catch (err) {
    if (err.status !== 401) {
      const msgs = [];
      if (err.data && err.data.errors) Object.values(err.data.errors).forEach((arr) => msgs.push(...arr));
      toast(msgs[0] || err.message, 'error');
    }
    btn.disabled = false;
    btn.textContent = originalLabel;
  }
}

/* ---- My orders ---- */
async function renderCustomerOrdersTab(slot) {
  slot.innerHTML = `<div class="spinner-row"><span class="spinner"></span> Loading orders…</div>`;
  try {
    const res = await Api.getOrders();
    ordersCache = res.data || [];
    if (ordersCache.length === 0) {
      slot.innerHTML = `<div class="empty-state"><h3>No orders yet</h3><p>Browse a shop and place your first order.</p></div>`;
      return;
    }
    slot.innerHTML = `<div class="grid">${ordersCache.map(orderTicket).join('')}</div>`;
    slot.querySelector('.grid').onclick = (e) => {
      const btn = e.target.closest('button[data-action="cancel-order"]');
      if (!btn) return;
      cancelOrder(btn.dataset.id, slot);
    };
  } catch (err) {
    if (err.status !== 401) {
      slot.innerHTML = `<div class="empty-state"><h3>Couldn't load orders</h3><p>${escapeHtml(err.message)}</p></div>`;
    }
  }
}

async function cancelOrder(id, slot) {
  if (!confirm('Cancel this order? Stock will be restored.')) return;
  try {
    await Api.cancelOrder(id);
    toast('Order cancelled.', 'success');
    renderCustomerOrdersTab(slot);
  } catch (err) {
    if (err.status !== 401) toast(err.message, 'error');
  }
}

function orderTicket(order) {
  const status = (order.status || '').toLowerCase();
  const vendorName = order.vendor?.store_name || `Shop #${order.vendor_id}`;
  const items = order.items || [];
  return `
    <div class="ticket order-ticket">
      <span class="ticket-stamp status-${status}">${escapeHtml(order.status)}</span>
      <span class="ticket-code">ORDER-${order.id}</span>
      <h3>${escapeHtml(vendorName)}</h3>
      <p class="ticket-meta">Placed ${formatDate(order.created_at)}</p>
      <ul class="order-items">
        ${items.map((it) => `
          <li class="cart-row">
            <span>${escapeHtml(it.product?.name || `Product #${it.product_id}`)} × ${it.quantity}</span>
            <span>${formatPrice(it.price)}</span>
          </li>`).join('')}
      </ul>
      <div class="ticket-price" style="margin-top:12px;">${formatPrice(order.total_amount)}</div>
      ${!['cancelled', 'canceled', 'delivered'].includes(status) ? `
      <div class="ticket-actions">
        <button class="btn btn-danger btn-sm" type="button" data-action="cancel-order" data-id="${order.id}">Cancel order</button>
      </div>` : ''}
    </div>`;
}

const deliveryView = { tab: 'available' };
let availableOrdersCache = [];
let assignedOrdersCache = [];

function renderDeliveryDashboard(root) {
  root.innerHTML = `
    <div class="container">
      <div class="page-head">
        <div>
          <span class="eyebrow">Delivery dashboard</span>
          <h2>Hi, ${escapeHtml(state.user.name.split(' ')[0])}.</h2>
        </div>
      </div>
      <div class="tab-bar">
        <button class="btn btn-outline ${deliveryView.tab === 'available' ? 'is-active' : ''}" type="button" data-tab="available">Available orders</button>
        <button class="btn btn-outline ${deliveryView.tab === 'assigned' ? 'is-active' : ''}" type="button" data-tab="assigned">My deliveries</button>
      </div>
      <div id="delivery-content"></div>
    </div>
  `;

  root.querySelector('.tab-bar').onclick = (e) => {
    const btn = e.target.closest('button[data-tab]');
    if (!btn) return;
    deliveryView.tab = btn.dataset.tab;
    renderDeliveryDashboard(root);
  };

  const content = root.querySelector('#delivery-content');
  if (deliveryView.tab === 'assigned') {
    renderAssignedOrdersTab(content);
  } else {
    renderAvailableOrdersTab(content);
  }
}

async function renderAvailableOrdersTab(slot) {
  slot.innerHTML = `<div class="spinner-row"><span class="spinner"></span> Loading available orders…</div>`;
  try {
    const res = await Api.deliveryAvailableOrders();
    availableOrdersCache = res.data || [];
    if (availableOrdersCache.length === 0) {
      slot.innerHTML = `<div class="empty-state"><h3>No orders waiting right now</h3><p>Check back soon.</p></div>`;
      return;
    }
    slot.innerHTML = `<div class="grid">${availableOrdersCache.map((o) => deliveryOrderTicket(o, { showAccept: true })).join('')}</div>`;
    slot.querySelector('.grid').onclick = (e) => {
      const btn = e.target.closest('button[data-action="accept-order"]');
      if (!btn) return;
      acceptOrder(btn.dataset.id, slot);
    };
  } catch (err) {
    if (err.status !== 401) {
      slot.innerHTML = `<div class="empty-state"><h3>Couldn't load orders</h3><p>${escapeHtml(err.message)}</p></div>`;
    }
  }
}

async function acceptOrder(id, slot) {
  try {
    await Api.deliveryAcceptOrder(id);
    toast('Order accepted.', 'success');
    renderAvailableOrdersTab(slot);
  } catch (err) {
    if (err.status !== 401) {
      const msgs = [];
      if (err.data && err.data.errors) Object.values(err.data.errors).forEach((arr) => msgs.push(...arr));
      toast(msgs[0] || err.message, 'error');
    }
  }
}

async function renderAssignedOrdersTab(slot) {
  slot.innerHTML = `<div class="spinner-row"><span class="spinner"></span> Loading your deliveries…</div>`;
  try {
    const res = await Api.deliveryAssignedOrders();
    assignedOrdersCache = res.data || [];
    if (assignedOrdersCache.length === 0) {
      slot.innerHTML = `<div class="empty-state"><h3>No deliveries assigned yet</h3><p>Accept an order from the "Available orders" tab.</p></div>`;
      return;
    }
    slot.innerHTML = `<div class="grid">${assignedOrdersCache.map((o) => deliveryOrderTicket(o, { showStatusControl: true })).join('')}</div>`;
    const grid = slot.querySelector('.grid');
    grid.onclick = (e) => {
      const btn = e.target.closest('button[data-action="update-status"]');
      if (!btn) return;
      const select = grid.querySelector(`#status-${btn.dataset.id}`);
      updateOrderStatus(btn.dataset.id, select.value, slot);
    };
  } catch (err) {
    if (err.status !== 401) {
      slot.innerHTML = `<div class="empty-state"><h3>Couldn't load your deliveries</h3><p>${escapeHtml(err.message)}</p></div>`;
    }
  }
}

async function updateOrderStatus(id, status, slot) {
  try {
    await Api.deliveryUpdateStatus(id, status);
    toast('Order status updated.', 'success');
    renderAssignedOrdersTab(slot);
  } catch (err) {
    if (err.status !== 401) {
      const msgs = [];
      if (err.data && err.data.errors) Object.values(err.data.errors).forEach((arr) => msgs.push(...arr));
      toast(msgs[0] || err.message, 'error');
    }
  }
}

function deliveryOrderTicket(order, { showAccept = false, showStatusControl = false } = {}) {
  const status = (order.status || '').toLowerCase();
  return `
    <div class="ticket">
      <span class="ticket-stamp status-${status}">${escapeHtml(order.status)}</span>
      <span class="ticket-code">ORDER-${order.id}</span>
      <h3>Vendor ${order.vendor?.store_name}</h3>
      <p class="ticket-meta">Placed ${formatDate(order.created_at)} · Customer #${order.customer_id}</p>
      <div class="ticket-price">${formatPrice(order.total_amount)}</div>
      ${showAccept ? `
        <div class="ticket-actions">
          <button class="btn btn-primary btn-sm" type="button" data-action="accept-order" data-id="${order.id}">Accept order</button>
        </div>` : ''}
      ${showStatusControl ? `
        <div class="qty-field">
          <select id="status-${order.id}">
            ${DELIVERY_STATUS_OPTIONS.map((o) => `<option value="${o.value}" ${o.value === status ? 'selected' : ''}>${o.label}</option>`).join('')}
          </select>
        </div>
        <div class="ticket-actions">
          <button class="btn btn-primary btn-sm" type="button" data-action="update-status" data-id="${order.id}">Update status</button>
        </div>` : ''}
    </div>`;
}

/* ================================================================
   PAGE: Vendor dashboard — shops & products
   ================================================================ */
const vendorView = { mode: 'shops', vendorId: null, vendorName: '' };
let shopsCache = [];

function renderVendorDashboard(root) {
  if (vendorView.mode === 'products' && vendorView.vendorId) {
    return renderProductsView(root);
  }
  return renderShopsView(root);
}

async function renderShopsView(root) {
  root.innerHTML = `
    <div class="container">
      <div class="page-head">
        <div>
          <span class="eyebrow">Vendor dashboard</span>
          <h2>Your shops</h2>
        </div>
        <button class="btn btn-primary" type="button" id="new-shop-btn">+ New shop</button>
      </div>
      <div id="shops-slot"><div class="spinner-row"><span class="spinner"></span> Loading shops…</div></div>
    </div>
  `;
  root.querySelector('#new-shop-btn').onclick = openCreateShopModal;

  const slot = root.querySelector('#shops-slot');
  try {
    const res = await Api.vendorList();
    shopsCache = res.data || [];
    renderShopsGrid(slot);
  } catch (err) {
    if (err.status !== 401) {
      slot.innerHTML = `<div class="empty-state"><h3>Couldn't load shops</h3><p>${escapeHtml(err.message)}</p></div>`;
    }
  }
}

function renderShopsGrid(slot) {
  if (shopsCache.length === 0) {
    slot.innerHTML = `
      <div class="empty-state">
        <h3>No shops yet</h3>
        <p>Create your first shop to start listing products.</p>
      </div>`;
    return;
  }
  slot.innerHTML = `<div class="grid">${shopsCache.map(shopTicket).join('')}</div>`;

  const grid = slot.querySelector('.grid');
  grid.onclick = (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const id = btn.dataset.id;
    const shop = shopsCache.find((s) => String(s.id) === String(id));
    if (btn.dataset.action === 'manage-products') {
      vendorView.mode = 'products';
      vendorView.vendorId = id;
      vendorView.vendorName = shop ? shop.store_name : `Shop #${id}`;
      renderVendorDashboard(document.getElementById('app'));
    }
    if (btn.dataset.action === 'edit-shop') openEditShopModal(id);
    if (btn.dataset.action === 'delete-shop') deleteShop(id);
  };
}

function shopTicket(shop) {
  const status = (shop.status || '').toLowerCase();
  return `
    <div class="ticket">
      <span class="ticket-stamp status-${status}">${escapeHtml(shop.status)}</span>
      <span class="ticket-code">SHOP-${shop.id}</span>
      <h3>${escapeHtml(shop.store_name)}</h3>
      <p class="ticket-meta">Created ${formatDate(shop.created_at)}</p>
      <div class="ticket-actions">
        <button class="btn btn-outline btn-sm" type="button" data-action="manage-products" data-id="${shop.id}">Manage products</button>
        <button class="btn btn-outline btn-sm" type="button" data-action="edit-shop" data-id="${shop.id}">Edit</button>
        <button class="btn btn-danger btn-sm" type="button" data-action="delete-shop" data-id="${shop.id}">Delete</button>
      </div>
    </div>`;
}

function openCreateShopModal() {
  openModal({
    title: 'New shop',
    submitLabel: 'Create shop',
    fields: [
      { name: 'store_name', label: 'Store name', type: 'text', required: true },
      { name: 'status', label: 'Status', type: 'select', options: STATUS_OPTIONS, value: 'active' },
    ],
    onSubmit: async (data) => {
      await Api.vendorCreate(data);
      toast('Shop created.', 'success');
      renderVendorDashboard(document.getElementById('app'));
    },
  });
}

async function openEditShopModal(id) {
  try {
    const res = await Api.vendorGet(id);
    const shop = res.data;
    openModal({
      title: `Edit ${shop.store_name}`,
      submitLabel: 'Save changes',
      fields: [
        { name: 'store_name', label: 'Store name', type: 'text', required: true, value: shop.store_name },
        { name: 'status', label: 'Status', type: 'select', options: STATUS_OPTIONS, value: shop.status },
      ],
      onSubmit: async (data) => {
        await Api.vendorUpdate(id, data);
        toast('Shop updated.', 'success');
        renderVendorDashboard(document.getElementById('app'));
      },
    });
  } catch (err) {
    if (err.status !== 401) toast(err.message, 'error');
  }
}

async function deleteShop(id) {
  const shop = shopsCache.find((s) => String(s.id) === String(id));
  if (!confirm(`Delete "${shop ? shop.store_name : 'this shop'}"? This cannot be undone.`)) return;
  try {
    await Api.vendorDelete(id);
    toast('Shop deleted.', 'success');
    renderVendorDashboard(document.getElementById('app'));
  } catch (err) {
    if (err.status !== 401) toast(err.message, 'error');
  }
}

/* ---- Products (nested inside a shop) ---- */
let productsCache = [];

async function renderProductsView(root) {
  root.innerHTML = `
    <div class="container">
      <button class="crumb" type="button" id="back-to-shops">&larr; All shops</button>
      <div class="page-head">
        <div>
          <span class="eyebrow">SHOP-${escapeHtml(vendorView.vendorId)}</span>
          <h2>${escapeHtml(vendorView.vendorName)} — products</h2>
        </div>
        <button class="btn btn-primary" type="button" id="new-product-btn">+ New product</button>
      </div>
      <div id="products-slot"><div class="spinner-row"><span class="spinner"></span> Loading products…</div></div>
    </div>
  `;
  root.querySelector('#back-to-shops').onclick = () => {
    vendorView.mode = 'shops';
    renderVendorDashboard(root);
  };
  root.querySelector('#new-product-btn').onclick = openCreateProductModal;

  const slot = root.querySelector('#products-slot');
  try {
    const res = await Api.productsByVendor(vendorView.vendorId);
    productsCache = res.data || [];
    renderProductsGrid(slot);
  } catch (err) {
    if (err.status !== 401) {
      slot.innerHTML = `<div class="empty-state"><h3>Couldn't load products</h3><p>${escapeHtml(err.message)}</p></div>`;
    }
  }
}

function renderProductsGrid(slot) {
  if (productsCache.length === 0) {
    slot.innerHTML = `
      <div class="empty-state">
        <h3>No products in this shop yet</h3>
        <p>Add your first product to start tracking price and stock.</p>
      </div>`;
    return;
  }
  slot.innerHTML = `<div class="grid">${productsCache.map(productTicket).join('')}</div>`;

  const grid = slot.querySelector('.grid');
  grid.onclick = (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const id = btn.dataset.id;
    if (btn.dataset.action === 'edit-product') openEditProductModal(id);
    if (btn.dataset.action === 'delete-product') deleteProduct(id);
  };
}

function productTicket(product) {
  const status = (product.status || '').toLowerCase();
  return `
    <div class="ticket">
      <span class="ticket-stamp status-${status}">${escapeHtml(product.status)}</span>
      <span class="ticket-code">SKU-${product.id}</span>
      <h3>${escapeHtml(product.name)}</h3>
      <div class="ticket-price">${formatPrice(product.price)}</div>
      <p class="ticket-stat">Stock <strong>${escapeHtml(product.stock)}</strong></p>
      <div class="ticket-actions">
        <button class="btn btn-outline btn-sm" type="button" data-action="edit-product" data-id="${product.id}">Edit</button>
        <button class="btn btn-danger btn-sm" type="button" data-action="delete-product" data-id="${product.id}">Delete</button>
      </div>
    </div>`;
}

function openCreateProductModal() {
  openModal({
    title: 'New product',
    submitLabel: 'Create product',
    fields: [
      { name: 'name', label: 'Product name', type: 'text', required: true },
      { name: 'price', label: `Price (${CURRENCY})`, type: 'number', required: true, step: '0.01', min: '0' },
      { name: 'stock', label: 'Stock', type: 'number', required: true, step: '1', min: '0', value: '0' },
      { name: 'status', label: 'Status', type: 'select', options: STATUS_OPTIONS, value: 'active' },
    ],
    onSubmit: async (data) => {
      await Api.productCreate({ ...data, vendor_id: Number(vendorView.vendorId) });
      toast('Product created.', 'success');
      renderVendorDashboard(document.getElementById('app'));
    },
  });
}

async function openEditProductModal(id) {
  try {
    const res = await Api.productGet(id);
    const p = res.data;
    openModal({
      title: `Edit ${p.name}`,
      submitLabel: 'Save changes',
      fields: [
        { name: 'name', label: 'Product name', type: 'text', required: true, value: p.name },
        { name: 'price', label: `Price (${CURRENCY})`, type: 'number', required: true, step: '0.01', min: '0', value: p.price },
        { name: 'stock', label: 'Stock', type: 'number', required: true, step: '1', min: '0', value: p.stock },
        { name: 'status', label: 'Status', type: 'select', options: STATUS_OPTIONS, value: p.status },
      ],
      onSubmit: async (data) => {
        await Api.productUpdate(id, data);
        toast('Product updated.', 'success');
        renderVendorDashboard(document.getElementById('app'));
      },
    });
  } catch (err) {
    if (err.status !== 401) toast(err.message, 'error');
  }
}

async function deleteProduct(id) {
  const p = productsCache.find((x) => String(x.id) === String(id));
  if (!confirm(`Delete "${p ? p.name : 'this product'}"? This cannot be undone.`)) return;
  try {
    await Api.productDelete(id);
    toast('Product deleted.', 'success');
    renderVendorDashboard(document.getElementById('app'));
  } catch (err) {
    if (err.status !== 401) toast(err.message, 'error');
  }
}

/* ================================================================
   Generic modal (used for shop & product create/edit)
   ================================================================ */
function renderField(f) {
  if (f.type === 'select') {
    return `
      <div class="field">
        <label for="field-${f.name}">${f.label}</label>
        <select id="field-${f.name}" name="${f.name}" ${f.required ? 'required' : ''}>
          ${f.options.map((o) => `<option value="${o.value}" ${o.value === f.value ? 'selected' : ''}>${o.label}</option>`).join('')}
        </select>
      </div>`;
  }
  return `
    <div class="field">
      <label for="field-${f.name}">${f.label}</label>
      <input id="field-${f.name}" name="${f.name}" type="${f.type}"
        value="${escapeHtml(f.value ?? '')}"
        ${f.required ? 'required' : ''}
        ${f.step ? `step="${f.step}"` : ''}
        ${f.min !== undefined ? `min="${f.min}"` : ''}>
    </div>`;
}

function openModal({ title, fields, submitLabel = 'Save', onSubmit }) {
  const root = document.getElementById('modal-root');
  root.innerHTML = `
    <div class="modal-overlay" id="modal-overlay">
      <div class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-head">
          <h3 id="modal-title">${escapeHtml(title)}</h3>
          <button class="modal-close" id="modal-close" type="button" aria-label="Close">&times;</button>
        </div>
        <div class="form-errors" id="modal-errors" hidden></div>
        <form id="modal-form" novalidate>
          ${fields.map(renderField).join('')}
          <div class="modal-actions">
            <button type="button" class="btn btn-outline" id="modal-cancel">Cancel</button>
            <button type="submit" class="btn btn-primary" id="modal-submit">${escapeHtml(submitLabel)}</button>
          </div>
        </form>
      </div>
    </div>`;

  const overlay = root.querySelector('#modal-overlay');
  const close = () => { root.innerHTML = ''; };
  root.querySelector('#modal-close').onclick = close;
  root.querySelector('#modal-cancel').onclick = close;
  overlay.onclick = (e) => { if (e.target === overlay) close(); };
  document.addEventListener('keydown', function escHandler(e) {
    if (e.key === 'Escape') { close(); document.removeEventListener('keydown', escHandler); }
  });

  root.querySelector('#modal-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = root.querySelector('#modal-submit');
    submitBtn.disabled = true;
    const originalLabel = submitBtn.textContent;
    submitBtn.textContent = 'Saving…';

    const data = {};
    fields.forEach((f) => {
      const el = document.getElementById(`field-${f.name}`);
      data[f.name] = f.type === 'number' ? Number(el.value) : el.value;
    });

    try {
      await onSubmit(data);
      close();
    } catch (err) {
      if (err.status === 401) { close(); return; }
      const errBox = root.querySelector('#modal-errors');
      const msgs = [];
      if (err.data && err.data.errors) {
        Object.values(err.data.errors).forEach((arr) => msgs.push(...arr));
      } else if (err.message) {
        msgs.push(err.message);
      }
      errBox.innerHTML = msgs.map((m) => `<div>${escapeHtml(m)}</div>`).join('');
      errBox.hidden = msgs.length === 0;
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
    }
  });
}

/* ================================================================
   Init
   ================================================================ */
async function init() {
  loadUserFromStorage();
  render();

  if (state.user) {
    try {
      const res = await Api.profile();
      state.user = res.data;
      localStorage.setItem(USER_KEY, JSON.stringify(state.user));
      updateHeader();
    } catch (err) {
      // handleUnauthenticated() already ran via apiRequest on a 401
    }
  }
}

window.addEventListener('hashchange', render);
window.addEventListener('DOMContentLoaded', init);
