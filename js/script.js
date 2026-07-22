/* =========================================================
   NEON RONIN — script.js
   Rendering, filters, countdown, persistent cart, modal, checkout
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- 0. COUNTDOWN TARGET ----------
     EDIT THIS before you submit: set it to a date/time a little
     after you expect your PM to check the live link, so it's
     still visibly counting down (not already at zero). */
  const DROP_END_DATE = '2026-08-05T23:59:59';

  /* ---------- 1. COUNTDOWN TIMER (mandatory mechanic) ---------- */
  function startCountdown(targetDate){
    const el = document.getElementById('countdown');
    const label = document.getElementById('countdownLabel');
    const timer = setInterval(() => {
      const diff = new Date(targetDate) - new Date();
      if(diff <= 0){
        el.textContent = 'DROP ENDED';
        label.textContent = 'This drop has closed';
        clearInterval(timer);
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
      const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
      el.textContent = (d > 0 ? d + 'd ' : '') + `${h}:${m}:${s}`;
    }, 1000);
  }
  startCountdown(DROP_END_DATE);

  /* ---------- 2. CART: localStorage helpers (mandatory mechanic) ---------- */
  function getCart(){
    try{ return JSON.parse(localStorage.getItem('neonRoninCart')) || []; }
    catch{ return []; }
  }
  function saveCart(cart){
    localStorage.setItem('neonRoninCart', JSON.stringify(cart));
  }

  /* Live stock = original stock minus whatever is currently in cart */
  function getLiveStock(product){
    const cart = getCart();
    const inCart = cart.find(i => i.id === product.id);
    const qty = inCart ? inCart.qty : 0;
    return Math.max(0, product.stock - qty);
  }

  /* ---------- 3. RENDER PRODUCT GRID (from data array, not hardcoded HTML) ---------- */
  const grid = document.getElementById('productGrid');
  const noResults = document.getElementById('noResults');

  function renderProducts(list){
    grid.innerHTML = '';
    if(list.length === 0){
      noResults.hidden = false;
      return;
    }
    noResults.hidden = true;

    list.forEach(p => {
      const liveStock = getLiveStock(p);
      const soldOut = liveStock === 0;
      const stockClass = soldOut ? 'out' : (liveStock <= 3 ? 'low' : 'ok');
      const stockText = soldOut ? 'Sold Out' : `Only ${liveStock} left`;

      const col = document.createElement('div');
      col.className = 'col-6 col-md-4 col-lg-3 product-col';
      col.innerHTML = `
        <div class="product-card" data-id="${p.id}">
          <div class="product-img-wrap" data-action="open-modal" data-id="${p.id}">
            <img src="${p.image}" alt="${p.name}" loading="lazy">
          </div>
          <div class="product-body">
            <p class="product-name">${p.name}</p>
            <span class="product-price">Rs ${p.price.toLocaleString()}</span>
            <span class="product-stock ${stockClass}">${stockText}</span>
            <span class="product-rating">★ ${p.rating}</span>
            <button class="btn-add" data-action="add-to-cart" data-id="${p.id}" ${soldOut ? 'disabled' : ''}>
              ${soldOut ? 'Sold Out' : 'Add to Cart'}
            </button>
          </div>
        </div>`;
      grid.appendChild(col);
    });
  }

  /* ---------- 4. SEARCH + CATEGORY + PRICE FILTER (combined, mandatory mechanic) ---------- */
  const searchInput = document.getElementById('search');
  const categoryFilter = document.getElementById('categoryFilter');
  const priceFilter = document.getElementById('priceFilter');
  const priceValueLabel = document.getElementById('priceValue');

  function applyFilters(){
    const query = searchInput.value.trim().toLowerCase();
    const category = categoryFilter.value;
    const maxPrice = Number(priceFilter.value);
    priceValueLabel.textContent = maxPrice.toLocaleString();

    const filtered = PRODUCTS.filter(p =>
      p.name.toLowerCase().includes(query) &&
      (category === 'all' || p.category === category) &&
      p.price <= maxPrice
    );
    renderProducts(filtered);
  }

  [searchInput, categoryFilter, priceFilter].forEach(el =>
    el.addEventListener('input', applyFilters)
  );

  /* ---------- 5. PRODUCT DETAIL MODAL (populated dynamically) ---------- */
  const modalEl = document.getElementById('productModal');
  const productModal = new bootstrap.Modal(modalEl);
  const modalTitle = document.getElementById('modalTitle');
  const modalImage = document.getElementById('modalImage');
  const modalDesc = document.getElementById('modalDesc');
  const modalPrice = document.getElementById('modalPrice');
  const modalStock = document.getElementById('modalStock');
  const modalAddBtn = document.getElementById('modalAddBtn');
  let currentModalProductId = null;

  function openProductModal(id){
    const product = PRODUCTS.find(p => p.id === id);
    if(!product) return;
    currentModalProductId = id;
    const liveStock = getLiveStock(product);

    modalTitle.textContent = product.name;
    modalImage.src = product.image;
    modalImage.alt = product.name;
    modalDesc.textContent = product.description;
    modalPrice.textContent = 'Rs ' + product.price.toLocaleString();
    modalStock.textContent = liveStock === 0 ? 'Sold Out' : `${liveStock} in stock`;
    modalAddBtn.disabled = liveStock === 0;
    modalAddBtn.textContent = liveStock === 0 ? 'Sold Out' : 'Add to Cart';

    productModal.show();
  }

  modalAddBtn.addEventListener('click', () => {
    if(currentModalProductId !== null){
      addToCart(currentModalProductId);
      openProductModal(currentModalProductId); // refresh modal stock display
    }
  });

  /* ---------- 6. EVENT DELEGATION: grid clicks (image → modal, button → add to cart) ---------- */
  grid.addEventListener('click', (e) => {
    const modalTrigger = e.target.closest('[data-action="open-modal"]');
    const addTrigger = e.target.closest('[data-action="add-to-cart"]');
    if(modalTrigger){
      openProductModal(Number(modalTrigger.dataset.id));
    } else if(addTrigger){
      addToCart(Number(addTrigger.dataset.id));
    }
  });

  /* ---------- 7. CART LOGIC ---------- */
  function addToCart(id){
    const product = PRODUCTS.find(p => p.id === id);
    if(!product || getLiveStock(product) <= 0) return;

    const cart = getCart();
    const existing = cart.find(item => item.id === id);
    if(existing){ existing.qty++; } else { cart.push({ id, qty: 1 }); }
    saveCart(cart);

    renderCart();
    applyFilters(); // re-render grid so stock label updates
  }

  function changeQty(id, delta){
    const cart = getCart();
    const item = cart.find(i => i.id === id);
    if(!item) return;

    const product = PRODUCTS.find(p => p.id === id);
    const maxAvailable = product.stock; // absolute stock ceiling

    if(delta > 0 && item.qty >= maxAvailable) return; // can't exceed real stock
    item.qty += delta;

    const updatedCart = item.qty <= 0 ? cart.filter(i => i.id !== id) : cart;
    saveCart(updatedCart);
    renderCart();
    applyFilters();
  }

  function removeFromCart(id){
    const cart = getCart().filter(i => i.id !== id);
    saveCart(cart);
    renderCart();
    applyFilters();
  }

  function renderCart(){
    const cart = getCart();
    const list = document.getElementById('cartItems');
    const emptyMsg = document.getElementById('cartEmptyMsg');
    const cartCount = document.getElementById('cartCount');
    const cartTotal = document.getElementById('cartTotal');

    list.innerHTML = '';
    let total = 0;
    let totalItems = 0;

    if(cart.length === 0){
      emptyMsg.hidden = false;
    } else {
      emptyMsg.hidden = true;
      cart.forEach(item => {
        const product = PRODUCTS.find(p => p.id === item.id);
        if(!product) return;
        const lineTotal = product.price * item.qty;
        total += lineTotal;
        totalItems += item.qty;

        const li = document.createElement('li');
        li.className = 'cart-item';
        li.innerHTML = `
          <div>
            <div class="cart-item-name">${product.name}</div>
            <div class="cart-item-meta">Rs ${product.price.toLocaleString()} × ${item.qty} = Rs ${lineTotal.toLocaleString()}</div>
          </div>
          <div class="cart-item-actions">
            <button class="qty-btn" data-action="dec" data-id="${product.id}">−</button>
            <span>${item.qty}</span>
            <button class="qty-btn" data-action="inc" data-id="${product.id}">+</button>
            <button class="remove-btn" data-action="remove" data-id="${product.id}">remove</button>
          </div>`;
        list.appendChild(li);
      });
    }

    cartCount.textContent = totalItems;
    cartTotal.textContent = 'Rs ' + total.toLocaleString();
  }

  document.getElementById('cartItems').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if(!btn) return;
    const id = Number(btn.dataset.id);
    const action = btn.dataset.action;
    if(action === 'inc') changeQty(id, 1);
    else if(action === 'dec') changeQty(id, -1);
    else if(action === 'remove') removeFromCart(id);
  });

  /* ---------- 8. CHECKOUT FORM VALIDATION (Bootstrap pattern) ---------- */
  const checkoutForm = document.getElementById('checkoutForm');
  const orderSuccess = document.getElementById('orderSuccess');

  checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    e.stopPropagation();

    if(!checkoutForm.checkValidity()){
      checkoutForm.classList.add('was-validated');
      return;
    }

    // No payment gateway / backend yet — that's Month 2. Simulate success:
    localStorage.removeItem('neonRoninCart');
    orderSuccess.classList.remove('d-none');
    checkoutForm.reset();
    checkoutForm.classList.remove('was-validated');
    renderCart();
    applyFilters();
  });

  /* ---------- 9. INITIAL RENDER (cart survives refresh) ---------- */
  renderProducts(PRODUCTS);
  renderCart();

});
