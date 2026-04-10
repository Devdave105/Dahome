/* DaHome Essentials — script.js */
document.addEventListener('DOMContentLoaded', () => {
  AOS.init({ duration:660, once:true, offset:50, easing:'ease-out-quad' });
  initHeader();
  initHero();
  initCountdown();
  initSizes();
  initFilters();
  initCart();
  initFAQ();
  initStars();
  initVideos();
  initBTT();
});

/* ---- HEADER ---- */
function initHeader() {
  const hdr    = document.getElementById('hdr');
  const ham    = document.getElementById('ham');
  const mDrawer= document.getElementById('mDrawer');
  const shade  = document.getElementById('mShade');

  // sticky
  window.addEventListener('scroll', () => {
    hdr.classList.toggle('stuck', window.scrollY > 50);
    document.getElementById('btt').classList.toggle('on', window.scrollY > 400);
  }, {passive:true});

  function openNav() {
    hdr.classList.add('nav-open');
    shade.classList.add('on');
    document.body.style.overflow = 'hidden';
  }
  function closeNav() {
    hdr.classList.remove('nav-open');
    shade.classList.remove('on');
    document.body.style.overflow = '';
  }

  ham.addEventListener('click', e => {
    e.stopPropagation();
    hdr.classList.contains('nav-open') ? closeNav() : openNav();
  });

  // close on nav link click
  document.querySelectorAll('.m-nav a').forEach(a => {
    a.addEventListener('click', closeNav);
  });

  // close on shade tap
  shade.addEventListener('click', closeNav);

  // escape key
  document.addEventListener('keydown', e => { if(e.key==='Escape') closeNav(); });
}

/* ---- HERO SLIDESHOW ---- */
function initHero() {
  const frames = document.querySelectorAll('.reel-frame');
  const dots   = document.querySelectorAll('.dot');
  let cur = 0;

  function go(n) {
    frames[cur].classList.remove('active');
    dots[cur].classList.remove('active');
    cur = n % frames.length;
    frames[cur].classList.add('active');
    dots[cur].classList.add('active');
  }

  // dot clicks
  dots.forEach((d,i) => d.addEventListener('click', () => { go(i); clearInterval(iv); iv = setInterval(() => go(cur+1), 10000); }));

  let iv = setInterval(() => go(cur+1), 10000);
}

/* ---- COUNTDOWN ---- */
function initCountdown() {
  let end = parseInt(localStorage.getItem('dh_end') || '0');
  if (!end || end < Date.now()) {
    end = Date.now() + 12*3600*1000;
    localStorage.setItem('dh_end', end);
  }
  const tick = () => {
    const r = Math.max(0, end - Date.now());
    document.getElementById('cdH').textContent = pad(Math.floor(r/3600000));
    document.getElementById('cdM').textContent = pad(Math.floor((r%3600000)/60000));
    document.getElementById('cdS').textContent = pad(Math.floor((r%60000)/1000));
    if(r>0) setTimeout(tick,1000);
  };
  tick();
  function pad(n){ return String(n).padStart(2,'0'); }
}

/* ---- SIZE BUTTONS ---- */
function initSizes() {
  document.querySelectorAll('.pc').forEach(card => {
    card.querySelectorAll('.sz').forEach(btn => {
      btn.addEventListener('click', () => {
        card.querySelectorAll('.sz').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const pid = card.querySelector('.ac-btn').dataset.pid;
        const el  = document.getElementById(pid);
        if(el) el.textContent = Number(btn.dataset.p).toLocaleString('en-NG');
      });
    });
  });
}

/* ---- FILTERS ---- */
function initFilters() {
  document.querySelectorAll('.ft').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.ft').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const f = tab.dataset.f;
      document.querySelectorAll('.pc').forEach(c => {
        c.classList.toggle('hidden', f!=='all' && c.dataset.f!==f);
      });
    });
  });
}

/* ---- CART ---- */
let cart = [];

function initCart() {
  document.getElementById('cartTrig').addEventListener('click', openCart);
  document.getElementById('cartClose').addEventListener('click', closeCart);
  document.getElementById('shade').addEventListener('click', closeCart);

  // add to cart via delegation
  document.getElementById('pgrid').addEventListener('click', e => {
    const btn = e.target.closest('.ac-btn');
    if(!btn) return;
    const card  = btn.closest('.pc');
    const name  = btn.dataset.name;
    const img   = btn.dataset.img;
    const szEl  = document.getElementById(btn.dataset.sid);
    const active= szEl ? szEl.querySelector('.sz.active') : null;
    const size  = active ? active.textContent.trim() : 'Standard';
    const price = active ? parseInt(active.dataset.p) : 0;

    const ex = cart.find(i => i.name===name && i.size===size);
    ex ? ex.qty++ : cart.push({name,img,size,price,qty:1});

    updateBadge();
    toast(`${name} added to cart`);
    btn.textContent='Added ✓';
    btn.classList.add('added');
    setTimeout(()=>{ btn.textContent='Add to Cart'; btn.classList.remove('added'); },1600);
  });
}

function openCart() {
  document.getElementById('cartDrawer').classList.add('open');
  document.getElementById('shade').classList.add('on');
  document.body.style.overflow='hidden';
  renderCart();
}
function closeCart() {
  document.getElementById('cartDrawer').classList.remove('open');
  document.getElementById('shade').classList.remove('on');
  document.body.style.overflow='';
}

function renderCart() {
  const body  = document.getElementById('cdBody');
  const empty = document.getElementById('cdEmpty');
  const foot  = document.getElementById('cdFoot');
  const totEl = document.getElementById('cdTot');

  // remove old items
  body.querySelectorAll('.ci2').forEach(e=>e.remove());

  if(!cart.length){ empty.style.display='flex'; foot.style.display='none'; return; }
  empty.style.display='none'; foot.style.display='block';

  let tot=0;
  cart.forEach((item,i)=>{
    tot += item.price*item.qty;
    const el=document.createElement('div');
    el.className='ci2';
    el.innerHTML=`
      <div class="ci2-img"><img src="${item.img}" alt="${item.name}"/></div>
      <div class="ci2-info">
        <div class="ci2-name">${item.name}</div>
        <div class="ci2-sz">${item.size}</div>
        <div class="qc">
          <button class="qb" onclick="adjQty(${i},-1)">−</button>
          <span class="qn">${item.qty}</span>
          <button class="qb" onclick="adjQty(${i},1)">+</button>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px">
        <span class="ci2-pr">₦${(item.price*item.qty).toLocaleString('en-NG')}</span>
        <button class="rm" onclick="rmItem(${i})" aria-label="Remove">✕</button>
      </div>
    `;
    body.appendChild(el);
  });
  totEl.textContent='₦'+tot.toLocaleString('en-NG');
}

function adjQty(i,d){ cart[i].qty+=d; if(cart[i].qty<=0) cart.splice(i,1); updateBadge(); renderCart(); }
function rmItem(i){ cart.splice(i,1); updateBadge(); renderCart(); }
function updateBadge(){ document.getElementById('cartNum').textContent=cart.reduce((s,i)=>s+i.qty,0); }

/* ---- CHECKOUT ---- */
function goCheckout() {
  if(!cart.length) return;
  closeCart();
  const itemsEl=document.getElementById('mitems');
  const totEl  =document.getElementById('mtot');
  itemsEl.innerHTML='';
  let tot=0;
  cart.forEach(item=>{
    tot+=item.price*item.qty;
    const r=document.createElement('div');
    r.className='mrow';
    r.innerHTML=`<span>${item.qty}× ${item.name} (${item.size})</span><span>₦${(item.price*item.qty).toLocaleString('en-NG')}</span>`;
    itemsEl.appendChild(r);
  });
  totEl.textContent='₦'+tot.toLocaleString('en-NG');
  document.getElementById('modal').style.display='flex';
  document.body.style.overflow='hidden';
}
function closeModal(){ document.getElementById('modal').style.display='none'; document.body.style.overflow=''; }
document.addEventListener('click', e=>{ const m=document.getElementById('modal'); if(m&&m.style.display==='flex'&&e.target===m) closeModal(); });

function sendWA() {
  const n=document.getElementById('moN').value.trim();
  const p=document.getElementById('moP').value.trim();
  const a=document.getElementById('moA').value.trim();
  const c=document.getElementById('moC').value.trim();
  const x=document.getElementById('moX').value.trim();
  if(!n||!p||!a||!c){ toast('Please fill all required fields'); return; }
  let msg=`Hello DaHome Essentials, I'd like to order:\n\n*Name:* ${n}\n*Phone:* ${p}\n*Address:* ${a}, ${c}\n\n*Items:*\n`;
  let tot=0;
  cart.forEach(i=>{ msg+=`- ${i.qty}× ${i.name} (${i.size}) = ₦${(i.price*i.qty).toLocaleString('en-NG')}\n`; tot+=i.price*i.qty; });
  msg+=`\n*Total: ₦${tot.toLocaleString('en-NG')}*`;
  if(x) msg+=`\n\n*Note:* ${x}`;
  window.open('https://wa.me/2349031538922?text='+encodeURIComponent(msg),'_blank');
  closeModal();
}

/* ---- CONTACT ---- */
function sendContact() {
  const n=document.getElementById('cfN').value.trim();
  const p=document.getElementById('cfP').value.trim();
  const m=document.getElementById('cfM').value.trim();
  if(!n||!m){ toast('Please enter your name and message'); return; }
  window.open('https://wa.me/2349031538922?text='+encodeURIComponent(`Hello DaHome,\n\nName: ${n}\nPhone: ${p}\n\nMessage: ${m}`),'_blank');
}

/* ---- FAQ ---- */
function initFAQ() {
  document.querySelectorAll('.fq').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const fi=btn.closest('.fi');
      const open=fi.classList.contains('open');
      document.querySelectorAll('.fi').forEach(f=>f.classList.remove('open'));
      if(!open) fi.classList.add('open');
    });
  });
}

/* ---- STAR PICKER ---- */
let selStars=0;
function initStars() {
  const stars=document.querySelectorAll('#spick span');
  stars.forEach((s,i)=>{
    s.addEventListener('mouseover',()=>stars.forEach((x,j)=>x.classList.toggle('lit',j<=i)));
    s.addEventListener('mouseout', ()=>stars.forEach((x,j)=>x.classList.toggle('lit',j<selStars)));
    s.addEventListener('click',   ()=>{ selStars=i+1; stars.forEach((x,j)=>x.classList.toggle('lit',j<selStars)); });
  });
}
function submitRev() {
  const n=document.getElementById('rvN').value.trim();
  const c=document.getElementById('rvC').value.trim();
  const t=document.getElementById('rvT').value.trim();
  if(!n||!t||!selStars){ toast('Please fill all fields and select a rating'); return; }
  const starsH=Array.from({length:5},(_,i)=>`<span style="color:${i<selStars?'var(--g)':'#DDD'}">★</span>`).join('');
  const init=n.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase();
  const el=document.createElement('div');
  el.className='rc';
  el.innerHTML=`
    <div class="rc-top">
      <div style="width:42px;height:42px;border-radius:50%;background:var(--g);color:#fff;font-weight:700;font-size:.85rem;display:flex;align-items:center;justify-content:center;flex-shrink:0">${init}</div>
      <div><strong>${n}</strong><span>${c||'Nigeria'}</span><div class="stars sm">${starsH}</div></div>
      <span class="gb">G</span>
    </div>
    <p>"${t}"</p>
    <em>Just now</em>
  `;
  const grid=document.getElementById('rgrid');
  grid.insertBefore(el,grid.firstChild);
  document.getElementById('rvN').value='';
  document.getElementById('rvC').value='';
  document.getElementById('rvT').value='';
  selStars=0;
  document.querySelectorAll('#spick span').forEach(s=>s.classList.remove('lit'));
  toast('Thank you for your review!');
  el.scrollIntoView({behavior:'smooth',block:'center'});
}

/* ---- VIDEOS ---- */
function initVideos() {
  document.querySelectorAll('.umute').forEach(btn=>{
    const vid=btn.closest('.vblock').querySelector('.vbg');
    btn.addEventListener('click',()=>{
      vid.muted=!vid.muted;
      btn.innerHTML=vid.muted
        ?`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg> Unmute`
        :`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07"/></svg> Mute`;
    });
  });
}

/* ---- BACK TO TOP ---- */
function initBTT() { document.getElementById('btt').addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'})); }

/* ---- TOAST ---- */
function toast(msg) {
  const t=document.getElementById('toast');
  t.textContent=msg; t.classList.add('on');
  clearTimeout(t._t); t._t=setTimeout(()=>t.classList.remove('on'),2800);
}