/* ============================================================
   DAHOME — main.js
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ============================================================
     AOS
  ============================================================ */
  AOS.init({ duration: 700, easing: 'ease-out-cubic', once: true, offset: 60 });

  /* ============================================================
     NAVBAR
  ============================================================ */
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
    document.getElementById('backToTop')?.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  /* ============================================================
     HAMBURGER
  ============================================================ */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  hamburger?.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
  });
  mobileMenu?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
  }));

  /* ============================================================
     HERO SLIDER
  ============================================================ */
  const slides      = document.querySelectorAll('.hero-slide');
  const dots        = document.querySelectorAll('.dot');
  const progressBar = document.getElementById('sliderProgressBar');
  const SLIDE_DUR   = 6000; // ms per slide

  let currentSlide  = 0;
  let sliderTimer   = null;
  let progressTimer = null;
  let progressStart = null;

  function goToSlide(idx, dir = 'next') {
    if (idx === currentSlide) return;
    const prev = currentSlide;
    currentSlide = (idx + slides.length) % slides.length;

    // Exit old slide
    slides[prev].classList.remove('active');
    slides[prev].classList.add('exit');
    setTimeout(() => slides[prev].classList.remove('exit'), 1200);

    // Enter new slide
    slides[currentSlide].classList.add('active');

    // Update dots
    dots.forEach((d, i) => d.classList.toggle('active', i === currentSlide));

    resetProgress();
  }

  function nextSlide() {
    goToSlide((currentSlide + 1) % slides.length);
  }

  function startAutoplay() {
    clearInterval(sliderTimer);
    sliderTimer = setInterval(nextSlide, SLIDE_DUR);
    resetProgress();
  }

  function resetProgress() {
    if (progressBar) {
      progressBar.style.transition = 'none';
      progressBar.style.width = '0%';
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          progressBar.style.transition = `width ${SLIDE_DUR}ms linear`;
          progressBar.style.width = '100%';
        });
      });
    }
  }

  // Arrow buttons
  document.getElementById('sliderPrev')?.addEventListener('click', () => {
    goToSlide((currentSlide - 1 + slides.length) % slides.length, 'prev');
    startAutoplay();
  });
  document.getElementById('sliderNext')?.addEventListener('click', () => {
    goToSlide((currentSlide + 1) % slides.length);
    startAutoplay();
  });

  // Dot buttons
  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      goToSlide(parseInt(dot.dataset.idx));
      startAutoplay();
    });
  });

  // Touch/swipe support
  let touchStartX = 0;
  document.querySelector('.hero')?.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  document.querySelector('.hero')?.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      diff > 0 ? nextSlide() : goToSlide((currentSlide - 1 + slides.length) % slides.length);
      startAutoplay();
    }
  }, { passive: true });

  // Kick off
  startAutoplay();

  /* ============================================================
     COUNTDOWN TIMER
  ============================================================ */
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + 3);
  endDate.setHours(23, 59, 59, 0);

  function pad(n) { return String(n).padStart(2, '0'); }

  function updateTimer() {
    const diff = endDate - new Date();
    if (diff <= 0) return;
    document.getElementById('tDays').textContent  = pad(Math.floor(diff / 86400000));
    document.getElementById('tHours').textContent = pad(Math.floor((diff % 86400000) / 3600000));
    document.getElementById('tMins').textContent  = pad(Math.floor((diff % 3600000) / 60000));
    document.getElementById('tSecs').textContent  = pad(Math.floor((diff % 60000) / 1000));
  }
  updateTimer();
  setInterval(updateTimer, 1000);

  /* ============================================================
     CATEGORY FILTER
  ============================================================ */
  document.querySelectorAll('.pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      const filter = pill.dataset.filter;
      document.querySelectorAll('.prod-card').forEach(card => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !show);
      });
    });
  });

  /* ============================================================
     SIZE SELECTION
  ============================================================ */
  document.querySelectorAll('.sz').forEach(btn => {
    btn.addEventListener('click', () => {
      const pid = btn.dataset.pid;
      document.querySelectorAll(`.sz[data-pid="${pid}"]`).forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const priceEl = document.getElementById(`pr-${pid}`);
      if (priceEl) priceEl.textContent = formatNaira(btn.dataset.price);
      const atc = document.querySelector(`.atc-btn[data-pid="${pid}"]`);
      if (atc) { atc.dataset.price = btn.dataset.price; atc.dataset.size = btn.dataset.size; }
    });
  });

  /* ============================================================
     QUANTITY BUTTONS
  ============================================================ */
  document.querySelectorAll('.q-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const pid = btn.dataset.pid;
      const qEl = document.getElementById(`qv-${pid}`);
      if (!qEl) return;
      let q = parseInt(qEl.textContent) + parseInt(btn.dataset.dir);
      qEl.textContent = Math.min(99, Math.max(1, q));
    });
  });

  /* ============================================================
     CART STATE
  ============================================================ */
  let cart = [];

  const cartCountEl = document.getElementById('cartCount');
  const cartItemsEl = document.getElementById('cartItems');
  const cartEmptyEl = document.getElementById('cartEmpty');
  const cartFooterEl = document.getElementById('cartFooter');
  const cartTotalEl = document.getElementById('cartTotal');

  function cartTotal() { return cart.reduce((s, i) => s + i.price * i.qty, 0); }
  function cartQty()   { return cart.reduce((s, i) => s + i.qty, 0); }

  function refreshCartCount() {
    const qty = cartQty();
    if (cartCountEl) {
      cartCountEl.textContent = qty;
      cartCountEl.classList.add('bump');
      setTimeout(() => cartCountEl.classList.remove('bump'), 300);
    }
  }

  function renderCart() {
    if (!cartItemsEl) return;
    cartItemsEl.querySelectorAll('.cart-item').forEach(el => el.remove());

    if (cart.length === 0) {
      if (cartEmptyEl) cartEmptyEl.style.display = 'flex';
      if (cartFooterEl) cartFooterEl.style.display = 'none';
      return;
    }

    if (cartEmptyEl) cartEmptyEl.style.display = 'none';
    if (cartFooterEl) cartFooterEl.style.display = 'flex';
    if (cartTotalEl) cartTotalEl.textContent = formatNaira(cartTotal());

    cart.forEach((item, idx) => {
      const el = document.createElement('div');
      el.className = 'cart-item';
      el.innerHTML = `
        <img class="ci-thumb" src="${item.img}" alt="${item.name}" style="width:56px;height:56px;object-fit:cover;border-radius:8px;flex-shrink:0;"/>
        <div class="ci-info">
          <div class="ci-name">${item.name}</div>
          <div class="ci-size">${item.size}</div>
          <div class="ci-bottom">
            <div class="ci-qty-row">
              <button class="ci-q-btn" data-idx="${idx}" data-dir="-1">−</button>
              <span class="ci-qty-num">${item.qty}</span>
              <button class="ci-q-btn" data-idx="${idx}" data-dir="1">+</button>
            </div>
            <span class="ci-price">${formatNaira(item.price * item.qty)}</span>
            <button class="ci-remove" data-idx="${idx}" title="Remove">✕</button>
          </div>
        </div>`;
      cartItemsEl.appendChild(el);
    });

    cartItemsEl.querySelectorAll('.ci-q-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.idx);
        cart[idx].qty += parseInt(btn.dataset.dir);
        if (cart[idx].qty <= 0) cart.splice(idx, 1);
        renderCart(); refreshCartCount();
      });
    });
    cartItemsEl.querySelectorAll('.ci-remove').forEach(btn => {
      btn.addEventListener('click', () => {
        cart.splice(parseInt(btn.dataset.idx), 1);
        renderCart(); refreshCartCount();
      });
    });
  }

  /* ============================================================
     ADD TO CART
  ============================================================ */
  // Map product IDs to their image URLs
  const productImages = {
    p1: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=120&q=70',
    p2: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=120&q=70',
    p3: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=120&q=70',
    p4: 'https://images.unsplash.com/photo-1585412727339-54e4bae3bbf9?w=120&q=70',
    p5: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=120&q=70',
    p6: 'https://images.unsplash.com/photo-1544457070-4cd773b4d71e?w=120&q=70',
    p7: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=120&q=70',
    p8: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=120&q=70',
  };

  document.querySelectorAll('.atc-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const pid   = btn.dataset.pid;
      const name  = btn.dataset.name;
      const price = parseInt(btn.dataset.price);
      const size  = btn.dataset.size;
      const img   = productImages[pid] || '';
      const qty   = parseInt(document.getElementById(`qv-${pid}`)?.textContent || 1);

      const existing = cart.find(i => i.pid === pid && i.size === size);
      if (existing) { existing.qty += qty; }
      else { cart.push({ pid, name, price, size, qty, img }); }

      refreshCartCount();
      renderCart();

      const orig = btn.textContent;
      btn.textContent = 'Added!';
      btn.classList.add('adding');
      setTimeout(() => { btn.textContent = orig; btn.classList.remove('adding'); }, 1400);

      const qEl = document.getElementById(`qv-${pid}`);
      if (qEl) qEl.textContent = '1';

      showToast(`<span class="t-gold">${name}</span> added to cart`);
    });
  });

  /* ============================================================
     CART DRAWER
  ============================================================ */
  const cartDrawer  = document.getElementById('cartDrawer');
  const cartOverlay = document.getElementById('cartOverlay');

  function openCart()  { cartDrawer?.classList.add('open'); cartOverlay?.classList.add('open'); document.body.style.overflow = 'hidden'; }
  function closeCart() { cartDrawer?.classList.remove('open'); cartOverlay?.classList.remove('open'); document.body.style.overflow = ''; }

  document.getElementById('cartToggle')?.addEventListener('click', openCart);
  document.getElementById('cartClose')?.addEventListener('click', closeCart);
  cartOverlay?.addEventListener('click', closeCart);
  document.getElementById('cartShopBtn')?.addEventListener('click', () => { closeCart(); document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' }); });

  /* ============================================================
     CHECKOUT MODAL
  ============================================================ */
  const checkoutOverlay = document.getElementById('checkoutOverlay');
  const orderSummaryEl  = document.getElementById('orderSummary');

  document.getElementById('checkoutBtn')?.addEventListener('click', () => {
    if (!cart.length) return;
    closeCart();

    // Build order summary
    if (orderSummaryEl) {
      let html = '';
      cart.forEach(i => {
        html += `<div class="os-row"><span>${i.name} (${i.size}) ×${i.qty}</span><span>${formatNaira(i.price * i.qty)}</span></div>`;
      });
      html += `<div class="os-row"><span class="os-total-label">Total</span><span class="os-total-val">${formatNaira(cartTotal())}</span></div>`;
      orderSummaryEl.innerHTML = html;
    }

    checkoutOverlay.style.display = 'flex';
    document.body.style.overflow  = 'hidden';
  });

  document.getElementById('checkoutClose')?.addEventListener('click', () => {
    checkoutOverlay.style.display = 'none';
    document.body.style.overflow  = '';
  });
  checkoutOverlay?.addEventListener('click', e => {
    if (e.target === checkoutOverlay) { checkoutOverlay.style.display = 'none'; document.body.style.overflow = ''; }
  });

  /* ============================================================
     WHATSAPP ORDER
  ============================================================ */
  document.getElementById('sendWhatsappBtn')?.addEventListener('click', () => {
    const name    = document.getElementById('coName').value.trim();
    const phone   = document.getElementById('coPhone').value.trim();
    const address = document.getElementById('coAddress').value.trim();
    const note    = document.getElementById('coNote').value.trim();

    if (!name)    return showToast('Please enter your full name');
    if (!phone)   return showToast('Please enter your phone number');
    if (!address) return showToast('Please enter your delivery address');

    let msg = `*New Order — Dahome*\n\n`;
    msg += `*Name:* ${name}\n*Phone:* ${phone}\n*Address:* ${address}\n`;
    if (note) msg += `*Note:* ${note}\n`;
    msg += `\n*Order:*\n`;
    cart.forEach(i => { msg += `• ${i.name} (${i.size}) ×${i.qty} = ${formatNaira(i.price * i.qty)}\n`; });
    msg += `\n*TOTAL: ${formatNaira(cartTotal())}*\n\nPlease confirm availability and send payment details. Thank you!`;

    window.open(`https://wa.me/2349031538922?text=${encodeURIComponent(msg)}`, '_blank');
    cart = []; refreshCartCount(); renderCart();
    checkoutOverlay.style.display = 'none';
    document.body.style.overflow  = '';
    showToast('Order sent! Check WhatsApp to complete payment.');
  });

  /* ============================================================
     CONTACT FORM → WHATSAPP
  ============================================================ */
  document.getElementById('contactWhatsappBtn')?.addEventListener('click', () => {
    const name    = document.getElementById('cfName').value.trim();
    const phone   = document.getElementById('cfPhone').value.trim();
    const subject = document.getElementById('cfSubject').value;
    const message = document.getElementById('cfMessage').value.trim();

    if (!name)    return showToast('Please enter your name');
    if (!phone)   return showToast('Please enter your phone number');
    if (!message) return showToast('Please enter a message');

    let msg = `*Message — Dahome Website*\n\n*Name:* ${name}\n*Phone:* ${phone}\n`;
    if (subject) msg += `*Subject:* ${subject}\n`;
    msg += `\n*Message:*\n${message}`;

    window.open(`https://wa.me/2349031538922?text=${encodeURIComponent(msg)}`, '_blank');
    ['cfName','cfPhone','cfMessage'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    document.getElementById('cfSubject').value = '';
    showToast('Message sent! Check WhatsApp.');
  });

  /* ============================================================
     FAQ ACCORDION
  ============================================================ */
  document.querySelectorAll('.faq-item').forEach(item => {
    item.querySelector('.faq-q')?.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });

  /* ============================================================
     STAR PICKER
  ============================================================ */
  const stars     = document.querySelectorAll('.sp-star');
  const ratingIn  = document.getElementById('lrRating');

  stars.forEach(s => {
    s.addEventListener('mouseover', () => {
      const v = parseInt(s.dataset.val);
      stars.forEach((st, i) => st.classList.toggle('active', i < v));
    });
    s.addEventListener('mouseleave', () => {
      const v = parseInt(ratingIn?.value || 0);
      stars.forEach((st, i) => st.classList.toggle('active', i < v));
    });
    s.addEventListener('click', () => {
      const v = parseInt(s.dataset.val);
      if (ratingIn) ratingIn.value = v;
      stars.forEach((st, i) => st.classList.toggle('active', i < v));
    });
  });

  /* ============================================================
     SUBMIT REVIEW
  ============================================================ */
  document.getElementById('submitReviewBtn')?.addEventListener('click', () => {
    const name     = document.getElementById('lrName').value.trim();
    const location = document.getElementById('lrLocation').value.trim();
    const rating   = parseInt(document.getElementById('lrRating').value);
    const text     = document.getElementById('lrText').value.trim();

    if (!name)     return showToast('Please enter your name');
    if (!rating)   return showToast('Please select a rating');
    if (!text)     return showToast('Please write your review');

    const grid = document.getElementById('reviewsGrid');
    if (grid) {
      const starStr = '★'.repeat(rating) + '☆'.repeat(5 - rating);
      const colors  = [['#c8a96e22','#c8a96e'],['#8fb8d422','#4a7a9b'],['#b8d4a022','#4a7a2a'],['#d4c8a022','#7a6a1e']];
      const c       = colors[Math.floor(Math.random() * colors.length)];
      const card    = document.createElement('div');
      card.className = 'review-card';
      card.innerHTML = `
        <div class="rv-top">
          <div class="rv-avatar" style="background:${c[0]};color:${c[1]}">${name.charAt(0).toUpperCase()}</div>
          <div class="rv-meta"><strong>${name}</strong><span>${location || 'Nigeria'}</span></div>
        </div>
        <div class="rv-stars">${starStr}</div>
        <p class="rv-text">"${text}"</p>
        <span class="rv-date">Just now</span>`;
      grid.prepend(card);
      AOS.refresh();
    }

    document.getElementById('lrSuccess').style.display = 'block';
    ['lrName','lrLocation','lrText'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    if (ratingIn) ratingIn.value = '0';
    stars.forEach(s => s.classList.remove('active'));
    showToast('Review submitted. Thank you!');
  });

  /* ============================================================
     BACK TO TOP
  ============================================================ */
  document.getElementById('backToTop')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ============================================================
     SMOOTH SCROLL
  ============================================================ */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' });
      }
    });
  });

  /* ============================================================
     ACTIVE NAV HIGHLIGHT
  ============================================================ */
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  window.addEventListener('scroll', () => {
    const pos = window.scrollY + 120;
    document.querySelectorAll('section[id]').forEach(sec => {
      const link = document.querySelector(`.nav-links a[href="#${sec.id}"]`);
      if (link) link.style.color = (pos >= sec.offsetTop && pos < sec.offsetTop + sec.offsetHeight) ? 'var(--gold)' : '';
    });
  }, { passive: true });

  /* ============================================================
     TOAST
  ============================================================ */
  function showToast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.innerHTML = msg;
    t.classList.add('show');
    clearTimeout(t._t);
    t._t = setTimeout(() => t.classList.remove('show'), 3000);
  }

  function formatNaira(n) {
    return '₦' + parseInt(n).toLocaleString('en-NG');
  }

});