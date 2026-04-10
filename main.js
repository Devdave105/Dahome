// ===== AOS INIT =====
document.addEventListener('DOMContentLoaded', () => {
  AOS.init({ duration: 700, once: true, offset: 60, easing: 'ease-out-cubic' });

  initNavbar();
  initHeroSlider();
  initCountdown();
  initSizeBtns();
  initFilterTabs();
  initCart();
  initFAQ();
  initStarSelector();
  initVideoUnmute();
  initBackToTop();
  initScrollAnimations();
});

// ===== NAVBAR =====
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  function openMenu() {
    hamburger.classList.add('open');
    navLinks.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', (e) => {
    e.stopPropagation();
    hamburger.classList.contains('open') ? closeMenu() : openMenu();
  });

  // Close on nav link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close on click outside the menu (but not on hamburger)
  document.addEventListener('click', (e) => {
    if (navLinks.classList.contains('open') && !navLinks.contains(e.target) && !hamburger.contains(e.target)) {
      closeMenu();
    }
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
    document.getElementById('backToTop').classList.toggle('show', window.scrollY > 400);
  });
}

// ===== HERO BG SLIDER (2 images + 1 video) =====
function initHeroSlider() {
  const slides = document.querySelectorAll('.hero-slide, .hero-video-slide');
  let current = 0;
  const durations = [10000, 10000, 10000];

  function showSlide(index) {
    slides.forEach((s, i) => s.classList.toggle('active', i === index));
  }

  function nextSlide() {
    current = (current + 1) % slides.length;
    showSlide(current);
    scheduleNext();
  }

  function scheduleNext() {
    setTimeout(nextSlide, durations[current] || 10000);
  }

  showSlide(0);
  scheduleNext();
}

// ===== COUNTDOWN TIMER (12 hours from now) =====
function initCountdown() {
  const stored = localStorage.getItem('dahome_offer_end');
  let endTime;

  if (stored) {
    endTime = parseInt(stored);
  } else {
    endTime = Date.now() + 12 * 60 * 60 * 1000;
    localStorage.setItem('dahome_offer_end', endTime);
  }

  function update() {
    const remaining = endTime - Date.now();
    if (remaining <= 0) {
      document.getElementById('cd-hours').textContent = '00';
      document.getElementById('cd-minutes').textContent = '00';
      document.getElementById('cd-seconds').textContent = '00';
      return;
    }
    const h = Math.floor(remaining / 3600000);
    const m = Math.floor((remaining % 3600000) / 60000);
    const s = Math.floor((remaining % 60000) / 1000);
    document.getElementById('cd-hours').textContent = String(h).padStart(2, '0');
    document.getElementById('cd-minutes').textContent = String(m).padStart(2, '0');
    document.getElementById('cd-seconds').textContent = String(s).padStart(2, '0');
    setTimeout(update, 1000);
  }
  update();
}

// ===== SIZE BUTTONS =====
function initSizeBtns() {
  document.querySelectorAll('.product-card').forEach(card => {
    const sizeBtns = card.querySelectorAll('.size-btn');
    const priceEl = card.querySelector('.product-price');

    sizeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        sizeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (priceEl) {
          const price = parseInt(btn.dataset.price);
          priceEl.textContent = price.toLocaleString('en-NG');
        }
      });
    });
  });
}

// ===== FILTER TABS =====
function initFilterTabs() {
  const tabs = document.querySelectorAll('.filter-tab');
  const cards = document.querySelectorAll('.product-card');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.filter;

      cards.forEach(card => {
        if (filter === 'all' || card.dataset.category === filter) {
          card.classList.remove('hidden');
          card.style.animation = 'none';
          requestAnimationFrame(() => {
            card.style.animation = '';
          });
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

// ===== CART SYSTEM =====
let cart = [];

function initCart() {
  const cartToggleBtn = document.getElementById('cartToggleBtn');
  const cartClose = document.getElementById('cartClose');
  const cartBackdrop = document.getElementById('cartBackdrop');

  cartToggleBtn.addEventListener('click', openCart);
  cartClose.addEventListener('click', closeCart);
  cartBackdrop.addEventListener('click', closeCart);
}

function openCart() {
  document.getElementById('cartSidebar').classList.add('open');
  document.getElementById('cartBackdrop').classList.add('show');
  document.body.style.overflow = 'hidden';
  renderCart();
}

function closeCart() {
  document.getElementById('cartSidebar').classList.remove('open');
  document.getElementById('cartBackdrop').classList.remove('show');
  document.body.style.overflow = '';
}

function addToCartFromCard(btn) {
  const card = btn.closest('.product-card');
  const name = btn.dataset.name;
  const img = btn.dataset.img;
  const activeSize = card.querySelector('.size-btn.active');
  const size = activeSize ? activeSize.dataset.size : 'Standard';
  const price = activeSize ? parseInt(activeSize.dataset.price) : 0;

  const existing = cart.find(i => i.name === name && i.size === size);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ name, img, size, price, qty: 1 });
  }

  updateCartCount();
  showToast(`${name} (${size}) added to cart`);

  // Animate button
  btn.textContent = 'Added';
  btn.classList.add('added');
  setTimeout(() => {
    btn.textContent = 'Add to Cart';
    btn.classList.remove('added');
  }, 1500);
}

function renderCart() {
  const cartItemsEl = document.getElementById('cartItems');
  const cartEmptyEl = document.getElementById('cartEmpty');
  const cartFooterEl = document.getElementById('cartFooter');
  const cartTotalEl = document.getElementById('cartTotal');

  cartItemsEl.innerHTML = '';

  if (cart.length === 0) {
    cartItemsEl.appendChild(cartEmptyEl);
    cartEmptyEl.style.display = 'flex';
    cartFooterEl.style.display = 'none';
    return;
  }

  cartEmptyEl.style.display = 'none';
  cartFooterEl.style.display = 'block';

  let total = 0;

  cart.forEach((item, index) => {
    total += item.price * item.qty;
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <div class="cart-item-img"><img src="${item.img}" alt="${item.name}" /></div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-meta">${item.size}</div>
      </div>
      <div class="cart-item-controls">
        <button class="qty-btn" onclick="changeQty(${index}, -1)">-</button>
        <span class="qty-display">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty(${index}, 1)">+</button>
      </div>
      <span class="cart-item-price">${(item.price * item.qty).toLocaleString('en-NG')}</span>
      <button class="remove-item" onclick="removeItem(${index})">&#215;</button>
    `;
    cartItemsEl.appendChild(el);
  });

  cartTotalEl.textContent = 'N' + total.toLocaleString('en-NG');
}

function changeQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  updateCartCount();
  renderCart();
}

function removeItem(index) {
  cart.splice(index, 1);
  updateCartCount();
  renderCart();
}

function updateCartCount() {
  const total = cart.reduce((sum, i) => sum + i.qty, 0);
  document.getElementById('cartCount').textContent = total;
}

function proceedToCheckout() {
  if (cart.length === 0) return;
  closeCart();

  const checkoutItemsEl = document.getElementById('checkoutItems');
  const checkoutTotalEl = document.getElementById('checkoutTotal');

  checkoutItemsEl.innerHTML = '';
  let total = 0;

  cart.forEach(item => {
    total += item.price * item.qty;
    const row = document.createElement('div');
    row.className = 'checkout-item-row';
    row.innerHTML = `<span>${item.qty}x ${item.name} (${item.size})</span><span>N${(item.price * item.qty).toLocaleString('en-NG')}</span>`;
    checkoutItemsEl.appendChild(row);
  });

  checkoutTotalEl.textContent = 'N' + total.toLocaleString('en-NG');
  document.getElementById('checkoutModal').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeCheckout() {
  document.getElementById('checkoutModal').style.display = 'none';
  document.body.style.overflow = '';
}

function sendToWhatsApp() {
  const name = document.getElementById('buyerName').value.trim();
  const phone = document.getElementById('buyerPhone').value.trim();
  const address = document.getElementById('buyerAddress').value.trim();
  const city = document.getElementById('buyerCity').value.trim();
  const note = document.getElementById('buyerNote').value.trim();

  if (!name || !phone || !address || !city) {
    alert('Please fill in all required fields.');
    return;
  }

  let orderText = `Hello DaHome Essentials, I'd like to place an order:\n\n`;
  orderText += `*Customer Details*\n`;
  orderText += `Name: ${name}\n`;
  orderText += `Phone: ${phone}\n`;
  orderText += `Address: ${address}, ${city}\n\n`;
  orderText += `*Order Items*\n`;

  let total = 0;
  cart.forEach(item => {
    orderText += `- ${item.qty}x ${item.name} (${item.size}) = N${(item.price * item.qty).toLocaleString('en-NG')}\n`;
    total += item.price * item.qty;
  });

  orderText += `\n*Total: N${total.toLocaleString('en-NG')}*\n`;
  if (note) orderText += `\nNote: ${note}`;

  const url = `https://wa.me/2349031538922?text=${encodeURIComponent(orderText)}`;
  window.open(url, '_blank');
  closeCheckout();
}

function sendContactToWhatsApp() {
  const name = document.querySelector('.contact-form input:nth-child(1)').value.trim();
  const phone = document.querySelector('.contact-form input:nth-child(2)').value.trim();
  const msg = document.querySelector('.contact-form textarea').value.trim();

  if (!name || !msg) {
    alert('Please enter your name and message.');
    return;
  }
  const text = `Hello DaHome,\n\nName: ${name}\nPhone: ${phone}\n\nMessage: ${msg}`;
  window.open(`https://wa.me/2349031538922?text=${encodeURIComponent(text)}`, '_blank');
}

// ===== TOAST =====
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// ===== FAQ =====
function initFAQ() {
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
}

// ===== STAR SELECTOR =====
function initStarSelector() {
  const stars = document.querySelectorAll('#starSelector span');
  let selected = 0;

  stars.forEach((star, i) => {
    star.addEventListener('mouseover', () => {
      stars.forEach((s, j) => s.classList.toggle('active', j <= i));
    });
    star.addEventListener('mouseout', () => {
      stars.forEach((s, j) => s.classList.toggle('active', j < selected));
    });
    star.addEventListener('click', () => {
      selected = i + 1;
      stars.forEach((s, j) => s.classList.toggle('active', j < selected));
    });
  });
}

function submitReview() {
  const name = document.getElementById('reviewName').value.trim();
  const location = document.getElementById('reviewLocation').value.trim();
  const text = document.getElementById('reviewText').value.trim();
  const selectedStars = document.querySelectorAll('#starSelector span.active').length;

  if (!name || !text || selectedStars === 0) {
    showToast('Please fill in all fields and select a rating.');
    return;
  }

  const grid = document.getElementById('reviewsGrid');
  const card = document.createElement('div');
  card.className = 'review-card';

  const starsHTML = Array.from({ length: 5 }, (_, i) =>
    `<span style="color:${i < selectedStars ? 'var(--gold)' : '#ddd'}">&#9733;</span>`
  ).join('');

  const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  card.innerHTML = `
    <div class="review-top">
      <div style="width:44px;height:44px;border-radius:50%;background:var(--gold);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:0.9rem;flex-shrink:0">${initials}</div>
      <div>
        <strong>${name}</strong>
        <span class="review-location">${location || 'Nigeria'}</span>
        <div class="stars small">${starsHTML}</div>
      </div>
      <span class="google-badge">G</span>
    </div>
    <p>"${text}"</p>
    <span class="review-date">Just now</span>
  `;

  grid.insertBefore(card, grid.firstChild);

  document.getElementById('reviewName').value = '';
  document.getElementById('reviewLocation').value = '';
  document.getElementById('reviewText').value = '';
  document.querySelectorAll('#starSelector span').forEach(s => s.classList.remove('active'));

  showToast('Thank you for your review!');
  card.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// ===== VIDEO UNMUTE =====
function initVideoUnmute() {
  document.querySelectorAll('.video-unmute-btn').forEach(btn => {
    const video = btn.closest('.video-container').querySelector('.site-video');
    btn.addEventListener('click', () => {
      video.muted = !video.muted;
      const isMuted = video.muted;
      btn.innerHTML = isMuted
        ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg><span>Unmute</span>`
        : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07"/></svg><span>Mute</span>`;
    });
  });
}

// ===== BACK TO TOP =====
function initBackToTop() {
  document.getElementById('backToTop').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ===== SCROLL ANIMATIONS =====
function initScrollAnimations() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'none';
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.section-header').forEach(el => {
    observer.observe(el);
  });
}

// ===== CHECKOUT MODAL CLICK OUTSIDE =====
document.addEventListener('click', e => {
  const modal = document.getElementById('checkoutModal');
  if (modal && e.target === modal) closeCheckout();
});