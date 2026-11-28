/* ALMA Boutique — lógica compartida de todas las páginas (prototipo, sin servidor).
   Carrito, favoritos, cuenta y pedidos se guardan en el navegador (localStorage). */
(() => {
const { STORE, CATS, PRODUCTS, SLIDES, DEPTS, COUPONS, NEW_IMG, SALE_IMG } = window.ALMA;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const L = n => 'L ' + Number(n).toLocaleString('es-HN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const qs = k => new URLSearchParams(location.search).get(k);
const byId = id => PRODUCTS.find(p => p.id === +id);
const page = document.body.dataset.page;

/* ---------- almacenamiento ---------- */
const mem = {};
const get = (k, d) => { try { const v = localStorage.getItem('alma-' + k); return v ? JSON.parse(v) : d; } catch (e) { return k in mem ? mem[k] : d; } };
const set = (k, v) => { mem[k] = v; try { localStorage.setItem('alma-' + k, JSON.stringify(v)); } catch (e) {} };
let cart = get('cart', []), favs = get('favs', []), user = get('user', null);

/* ---------- íconos ---------- */
const I = {
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 7h12l-1 13H7L6 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  cash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="3"/></svg>',
  swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 9h13l-3-3M20 15H7l3 3"/></svg>',
  wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z"/></svg>',
  ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  fb: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H8v4h2v8h4v-8h3l1-4h-4V8Z"/></svg>',
  tt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 3c.3 2.2 1.7 3.6 4 3.8v3.3a7.5 7.5 0 0 1-4-1.2v6.3A6.2 6.2 0 1 1 9.8 9v3.4a2.9 2.9 0 1 0 2.9 2.9V3H16Z"/></svg>'
};

/* ---------- piezas reutilizables ---------- */
const ph = (src, n, cls = '', style = '') => `<div class="ph ${cls}" data-n="${esc(n)}"><img src="${src}" alt="${esc(n)}" loading="lazy" style="${style}" onerror="this.parentNode.classList.add('broken')"></div>`;
const tagHtml = p => p.t ? `<span class="tag ${p.t === 'Nuevo' ? 'new' : ''}">${p.t === 'Oferta' && p.o ? '-' + Math.round((1 - p.p / p.o) * 100) + '%' : p.t === 'Top' ? 'Más vendido' : p.t}</span>` : '';
const pUrl = p => `producto.html?id=${p.id}`;
const card = p => `<article class="pc">
  <a class="pi" href="${pUrl(p)}" aria-label="${esc(p.n)}">${tagHtml(p)}${ph(p.img, p.n)}</a>
  <button class="fav ${favs.includes(p.id) ? 'on' : ''}" data-fav="${p.id}" aria-label="Guardar en favoritos" aria-pressed="${favs.includes(p.id)}">${I.heart}</button>
  <div class="quick"><button class="btn white block sm" data-quick="${p.id}">${p.sizes || p.colors ? 'Elegir opciones' : 'Agregar rápido'}</button></div>
  <div class="k">${esc(CATS[p.c].n)} · ${esc(p.s)}</div>
  <h3><a href="${pUrl(p)}">${esc(p.n)}</a></h3>
  <div class="price">${L(p.p)}${p.o ? `<s>${L(p.o)}</s>` : ''}</div>
  ${p.colors ? `<div class="swatches">${p.colors.map(c => `<i style="background:${c[1]}" title="${esc(c[0])}"></i>`).join('')}</div>` : ''}
</article>`;
const navActive = h => (location.pathname.split('/').pop() || 'index.html') === h ? 'on' : '';

/* ---------- layout común ---------- */
function layout() {
  const catLinks = Object.entries(CATS);
  const header = `
  <a class="skip" href="#main">Saltar al contenido</a>
  <div class="demo">Prototipo de demostración · Los pagos y pedidos son simulados</div>
  <div class="topbar"><div class="wrap"><span>Envío gratis en compras desde ${L(STORE.freeShip)} · Todo Honduras</span><span class="hide-m"><a href="ayuda.html">Ayuda</a> · <a href="contacto.html">Contacto</a> · WhatsApp ${STORE.phone}</span></div></div>
  <header class="site"><div class="wrap hd">
    <button class="ib burger" id="bBurger" aria-label="Abrir menú">${I.menu}</button>
    <a class="logo" href="index.html" aria-label="ALMA Boutique, inicio">ALMA<small>BOUTIQUE</small></a>
    <nav class="mainnav" aria-label="Principal">
      <div><a class="nl ${navActive('index.html')}" href="index.html">Inicio</a></div>
      <div><a class="nl ${navActive('novedades.html')}" href="novedades.html">Novedades</a></div>
      ${catLinks.map(([k, c]) => `<div><a class="nl ${navActive(c.file)}" href="${c.file}">${c.n} <span aria-hidden="true">▾</span></a>
        <div class="mega"><div><div class="mt">${c.n}</div>${c.sub.map(s => `<a href="${c.file}?sub=${encodeURIComponent(s)}">${s}</a>`).join('')}<a href="${c.file}"><b>Ver todo</b></a></div><a href="${c.file}" tabindex="-1">${ph(c.img, c.n, 'nolabel')}</a></div></div>`).join('')}
      <div><a class="nl ${navActive('ofertas.html')}" href="ofertas.html" style="color:#c2410c">Ofertas</a></div>
    </nav>
    <div class="icons">
      <button class="ib" id="bSearch" aria-label="Buscar">${I.search}</button>
      <a class="ib hide-s" href="cuenta.html" aria-label="Mi cuenta">${I.user}</a>
      <a class="ib hide-s" href="favoritos.html" aria-label="Favoritos">${I.heart}<span class="badge" id="favCount"></span></a>
      <button class="ib" id="bCart" aria-label="Carrito">${I.bag}<span class="badge" id="cartCount"></span></button>
    </div>
  </div>
  <div class="searchbar" id="searchbar"><div class="wrap"><form action="buscar.html" role="search"><input name="q" type="search" placeholder="Buscar mascarillas, vestidos, bolsos…" aria-label="Buscar productos" required><button class="btn dark">Buscar</button></form></div></div>
  </header>
  <nav class="mnav" id="mnav" aria-label="Menú móvil">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><span class="logo" style="font-size:24px">ALMA</span><button class="ib" id="mClose" aria-label="Cerrar menú">✕</button></div>
    <a href="index.html">Inicio</a><a href="novedades.html">Novedades</a>
    ${catLinks.map(([k, c]) => `<details><summary>${c.n}<span>▾</span></summary>${c.sub.map(s => `<a href="${c.file}?sub=${encodeURIComponent(s)}">${s}</a>`).join('')}<a href="${c.file}"><b>Ver todo</b></a></details>`).join('')}
    <a href="ofertas.html">Ofertas</a><a href="favoritos.html">Favoritos</a><a href="cuenta.html">Mi cuenta</a><a href="nosotros.html">Nosotros</a><a href="ayuda.html">Ayuda y envíos</a><a href="contacto.html">Contacto</a>
  </nav>`;
  const footer = `
  <footer class="site"><div class="wrap">
    <div class="cols">
      <div><a class="logo" href="index.html">ALMA<small style="color:#e9cfd5">BOUTIQUE</small></a><p style="margin-top:16px;max-width:34ch">Belleza, moda y accesorios para la mujer hondureña. Productos originales con envío a todo el país.</p>
        <div class="social"><a href="#" aria-label="Instagram">${I.ig}</a><a href="#" aria-label="Facebook">${I.fb}</a><a href="#" aria-label="TikTok">${I.tt}</a><a href="https://wa.me/${STORE.wa}" aria-label="WhatsApp">${I.wa}</a></div></div>
      <div><h4>Tienda</h4><a href="novedades.html">Novedades</a>${Object.values(CATS).map(c => `<a href="${c.file}">${c.n}</a>`).join('')}<a href="ofertas.html">Ofertas</a></div>
      <div><h4>Ayuda</h4><a href="ayuda.html#envios">Envíos y entregas</a><a href="ayuda.html#pagos">Métodos de pago</a><a href="ayuda.html#cambios">Cambios y devoluciones</a><a href="ayuda.html#faq">Preguntas frecuentes</a><a href="cuenta.html">Rastrear mi pedido</a></div>
      <div><h4>ALMA</h4><a href="nosotros.html">Nosotros</a><a href="contacto.html">Contacto</a><a href="terminos.html">Términos y condiciones</a><a href="terminos.html#privacidad">Política de privacidad</a>
        <h4 style="margin-top:18px">Pagos seguros</h4><div class="pays"><span>VISA</span><span>MASTERCARD</span><span>TIGO MONEY</span><span>TRANSFERENCIA</span></div></div>
    </div>
    <div class="legal"><span>© ${new Date().getFullYear()} ${STORE.name} · ${STORE.address}</span><span>Sitio de demostración con datos de ejemplo</span></div>
  </div></footer>
  <a class="wa" href="https://wa.me/${STORE.wa}" aria-label="Escríbenos por WhatsApp">${I.wa}</a>
  <div class="shade" id="shade"></div>
  <aside class="drawer" id="drawer" aria-label="Carrito de compras"><div class="dh"><h2>Tu carrito</h2><button class="ib" id="dClose" aria-label="Cerrar carrito">✕</button></div><div class="ship-meter" id="meter"></div><div class="items" id="dItems"></div><div class="tot" id="dTot"></div></aside>
  <div class="toast" id="toast" role="status"></div>
  <div class="snack" id="snack" role="status"></div>
  <div class="cookie" id="cookie"><b>Usamos cookies</b><br>Para recordar tu carrito y mejorar tu experiencia. <a href="terminos.html#privacidad">Más información</a><div class="row"><button class="btn dark sm" data-cookie="1">Aceptar</button><button class="btn ghost sm" data-cookie="0">Solo necesarias</button></div></div>`;
  document.body.insertAdjacentHTML('afterbegin', header);
  document.body.insertAdjacentHTML('beforeend', footer);
  if (!get('cookie', null)) $('#cookie').classList.add('on');
}

/* ---------- carrito ---------- */
const keyOf = (id, size, color) => [id, size || '', color || ''].join('|');
const saveCart = () => { set('cart', cart); renderBadges(); renderDrawer(); if (page === 'cart') renderCartPage(); };
function addToCart(id, q = 1, size = null, color = null, silent = false) {
  const p = byId(id); if (!p) return;
  const k = keyOf(id, size, color), it = cart.find(x => x.k === k);
  it ? it.q += q : cart.push({ k, id: +id, q, size, color });
  saveCart(); if (!silent) toast(p, size, color);
}
function totals(dept) {
  const sub = cart.reduce((a, i) => a + (byId(i.id)?.p || 0) * i.q, 0);
  const cp = get('coupon', null), disc = cp && COUPONS[cp] ? Math.round(sub * COUPONS[cp].pct) / 100 : 0;
  const base = sub - disc;
  const ship = sub === 0 || base >= STORE.freeShip ? 0 : (!dept || dept === 'Francisco Morazán' || dept === 'Cortés' ? STORE.shipCost : STORE.shipCostOther);
  const total = base + ship;
  return { sub, disc, cp, ship, total, isv: base * STORE.isv / (1 + STORE.isv), count: cart.reduce((a, i) => a + i.q, 0) };
}
const variant = i => [i.size && 'Talla ' + i.size, i.color].filter(Boolean).join(' · ');
const lineItem = (i, compact) => { const p = byId(i.id); if (!p) return ''; return `<div class="it">${ph(p.img, p.n)}<div><h4><a href="${pUrl(p)}">${esc(p.n)}</a></h4>${variant(i) ? `<div class="var">${esc(variant(i))}</div>` : ''}${compact ? `<div class="var">Cant. ${i.q}</div>` : `<div class="qty"><button data-qk="${esc(i.k)}" data-d="-1" aria-label="Quitar uno">−</button><span>${i.q}</span><button data-qk="${esc(i.k)}" data-d="1" aria-label="Agregar uno">+</button></div><button class="rm" data-rk="${esc(i.k)}">Quitar</button>`}</div><div class="price">${L(p.p * i.q)}</div></div>`; };
const totalsHtml = (t, showShipNote = true) => `<div class="ln"><span>Subtotal</span><span>${L(t.sub)}</span></div>${t.disc ? `<div class="ln" style="color:var(--ok)"><span>Cupón ${esc(t.cp)}</span><span>− ${L(t.disc)}</span></div>` : ''}<div class="ln"><span>Envío${showShipNote && t.ship ? ' (estimado)' : ''}</span><span>${t.ship ? L(t.ship) : 'Gratis'}</span></div><div class="ln small muted"><span>ISV 15% incluido</span><span>${L(t.isv)}</span></div><div class="ln big"><span>Total</span><span>${L(t.total)}</span></div>`;
const meterHtml = t => { const left = STORE.freeShip - (t.sub - t.disc); return t.count ? (left > 0 ? `Te faltan <b>${L(left)}</b> para envío gratis` : '¡Tienes <b>envío gratis</b>!') + `<div class="meter"><i style="width:${Math.min(100, (t.sub - t.disc) / STORE.freeShip * 100)}%"></i></div>` : ''; };
function renderDrawer() {
  const t = totals();
  $('#meter').innerHTML = meterHtml(t); $('#meter').style.display = t.count ? '' : 'none';
  $('#dItems').innerHTML = cart.length ? cart.map(i => lineItem(i)).join('') : `<div class="empty" style="margin-top:20px">Tu carrito está vacío.<br><br><a class="btn dark" href="novedades.html">Ver novedades</a></div>`;
  $('#dTot').innerHTML = cart.length ? totalsHtml(t) + `<a class="btn block" href="checkout.html" style="margin-top:14px">Pagar pedido</a><a class="btn ghost block" href="carrito.html" style="margin-top:8px">Ver carrito completo</a>` : '';
  $('#dTot').style.display = cart.length ? '' : 'none';
}
function renderBadges() {
  const n = cart.reduce((a, i) => a + i.q, 0);
  $('#cartCount').textContent = n || ''; $('#favCount').textContent = favs.length || '';
}
const openCart = () => { $('#toast').classList.remove('on'); $('#drawer').classList.add('on'); $('#shade').classList.add('on'); };
const closeAll = () => { $$('#drawer,#shade,#mnav,#toast').forEach(e => e.classList.remove('on')); };
function toast(p, size, color) {
  const v = [size && 'Talla ' + size, color].filter(Boolean).join(' · ');
  $('#toast').innerHTML = `<div class="tt">${ph(p.img, p.n)}<div><b>Agregado al carrito</b><div class="small muted">${esc(p.n)}${v ? ' · ' + esc(v) : ''}</div></div></div><div class="row"><button class="btn ghost sm" data-open-cart>Ver carrito</button><a class="btn dark sm" href="checkout.html">Pagar pedido</a><button class="btn ghost sm" data-close>Seguir comprando</button></div>`;
  const t = $('#toast'); t.classList.remove('on'); void t.offsetWidth; t.classList.add('on');
  clearTimeout(toast.tm); toast.tm = setTimeout(() => t.classList.remove('on'), 6000);
}
function snack(msg) { const s = $('#snack'); s.textContent = msg; s.classList.add('on'); clearTimeout(snack.tm); snack.tm = setTimeout(() => s.classList.remove('on'), 2800); }
function toggleFav(id) {
  id = +id; favs = favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id]; set('favs', favs); renderBadges();
  $$(`[data-fav="${id}"]`).forEach(b => { b.classList.toggle('on', favs.includes(id)); b.setAttribute('aria-pressed', favs.includes(id)); });
  snack(favs.includes(id) ? 'Guardado en favoritos' : 'Quitado de favoritos');
  if (page === 'favorites') renderFavs();
}

/* ---------- eventos globales ---------- */
function bind() {
  document.addEventListener('click', e => {
    const t = e.target;
    const f = t.closest('[data-fav]'); if (f) { e.preventDefault(); toggleFav(f.dataset.fav); return; }
    const q = t.closest('[data-quick]'); if (q) { const p = byId(q.dataset.quick); if (p.sizes || p.colors) location.href = pUrl(p); else addToCart(p.id); return; }
    const qk = t.closest('[data-qk]'); if (qk) { const i = cart.find(x => x.k === qk.dataset.qk); if (i) { i.q += +qk.dataset.d; if (i.q < 1) cart = cart.filter(x => x !== i); saveCart(); } return; }
    const rk = t.closest('[data-rk]'); if (rk) { cart = cart.filter(x => x.k !== rk.dataset.rk); saveCart(); snack('Producto quitado'); return; }
    if (t.closest('[data-open-cart]')) { openCart(); return; }
    if (t.closest('[data-close]')) { closeAll(); return; }
    const ck = t.closest('[data-cookie]'); if (ck) { set('cookie', ck.dataset.cookie); $('#cookie').classList.remove('on'); }
  });
  $('#bCart').onclick = openCart; $('#dClose').onclick = closeAll; $('#shade').onclick = closeAll;
  $('#bSearch').onclick = () => { $('#searchbar').classList.toggle('on'); $('#searchbar input').focus(); };
  $('#bBurger').onclick = () => { $('#mnav').classList.add('on'); $('#shade').classList.add('on'); };
  $('#mClose').onclick = closeAll;
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
  $$('form[data-news]').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); f.innerHTML = '<p style="margin:0;font-weight:500">¡Listo! Te enviamos tu cupón <b>BIENVENIDA</b> (15% en tu primera compra).</p>'; }));
}

/* ======================= PÁGINAS ======================= */
const pages = {};

/* ----- inicio ----- */
pages.home = () => {
  const sl = $('#slides');
  sl.innerHTML = SLIDES.map((s, i) => `<div class="slide">${ph(s.img, s.t, 'nolabel')}<div class="tx"><div class="wrap"><div class="eyebrow">${s.eb}</div>${i ? `<h2 style="font-size:clamp(34px,5vw,54px);max-width:12ch">${s.t}</h2>` : `<h1>${s.t}</h1>`}<p>${s.d}</p><a class="btn" href="${s.href}">Comprar ahora</a></div></div></div>`).join('');
  let cur = 0; const go = i => { cur = (i + SLIDES.length) % SLIDES.length; sl.scrollTo({ left: sl.clientWidth * cur, behavior: 'smooth' }); };
  sl.addEventListener('scroll', () => { cur = Math.round(sl.scrollLeft / sl.clientWidth); $('#sc').textContent = `${cur + 1} / ${SLIDES.length}`; });
  $('#prev').onclick = () => go(cur - 1); $('#next').onclick = () => go(cur + 1);
  sl.tabIndex = 0; sl.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1); });
  let paused = false; sl.addEventListener('mouseenter', () => paused = true); sl.addEventListener('mouseleave', () => paused = false);
  const timer = setInterval(() => { if (!paused && !document.hidden) go(cur + 1); }, 6500);
  const count = c => PRODUCTS.filter(p => p.c === c).length;
  $('#cats').innerHTML = [['novedades.html', 'Novedades', NEW_IMG, 'Lo último en llegar', 'Ver ahora'], ...Object.entries(CATS).map(([k, c]) => [c.file, c.n, c.img, count(k) + ' productos', 'Comprar'])]
    .map(c => `<a class="cat" href="${c[0]}">${ph(c[2], c[1], 'nolabel')}<div class="ov"><h3>${c[1]}</h3><span class="c">${c[3]}</span><span class="pill">${c[4]}</span></div></a>`).join('');
  $('#best').innerHTML = PRODUCTS.filter(p => p.t === 'Top' || p.t === 'Oferta').slice(0, 4).map(card).join('');
  $('#news').innerHTML = PRODUCTS.filter(p => p.t === 'Nuevo').slice(0, 4).map(card).join('');
  $('#splitImg').innerHTML = ph(CATS.mascarillas.img, 'Rutina de mascarillas', 'nolabel');
};

/* ----- categoría (mascarillas, ropa, accesorios, novedades, ofertas) ----- */
pages.category = () => {
  const ck = document.body.dataset.cat, C = CATS[ck];
  const meta = C || (ck === 'new' ? { n: 'Novedades', lead: 'Lo último que llegó a la tienda en belleza, ropa y accesorios.', img: NEW_IMG } : { n: 'Ofertas', lead: 'Precios especiales por tiempo limitado. ¡Hasta agotar existencias!', img: SALE_IMG });
  const base = PRODUCTS.filter(p => C ? p.c === ck : ck === 'new' ? (p.t === 'Nuevo' || p.t === 'Top') : !!p.o);
  let sub = qs('sub') || '', price = '', sort = 'rel';
  const subs = C ? C.sub : [...new Set(base.map(p => CATS[p.c].n))];
  const subOf = p => C ? p.s : CATS[p.c].n;
  const ranges = [['', 'Todos los precios'], ['0-300', 'Hasta L 300'], ['300-800', 'L 300 – L 800'], ['800-1500', 'L 800 – L 1,500'], ['1500-99999', 'Más de L 1,500']];
  $('#catHero').innerHTML = `${ph(meta.img, meta.n, 'nolabel')}<div class="ov"><div class="wrap"><div class="crumbs"><a href="index.html">Inicio</a> / ${meta.n}</div><h1>${meta.n}</h1><p>${meta.lead}</p></div></div>`;
  document.title = meta.n + ' · ALMA Boutique';
  const draw = () => {
    let list = base.filter(p => (!sub || subOf(p) === sub) && (!price || (p.p >= +price.split('-')[0] && p.p < +price.split('-')[1])));
    if (sort === 'asc') list.sort((a, b) => a.p - b.p); if (sort === 'desc') list.sort((a, b) => b.p - a.p);
    if (sort === 'new') list.sort((a, b) => (b.t === 'Nuevo') - (a.t === 'Nuevo') || b.id - a.id);
    if (sort === 'az') list.sort((a, b) => a.n.localeCompare(b.n));
    $('#filters').innerHTML = `<div class="fg"><h4>${C ? 'Subcategoría' : 'Categoría'}</h4><button class="fl ${!sub ? 'on' : ''}" data-sub="">Todo <span>${base.length}</span></button>${subs.map(s => `<button class="fl ${sub === s ? 'on' : ''}" data-sub="${esc(s)}">${esc(s)} <span>${base.filter(p => subOf(p) === s).length}</span></button>`).join('')}</div>
      <div class="fg"><h4>Precio</h4>${ranges.map(r => `<button class="fl ${price === r[0] ? 'on' : ''}" data-price="${r[0]}">${r[1]}</button>`).join('')}</div>
      <div class="fg"><h4>¿Necesitas ayuda?</h4><p class="small muted" style="margin:0 0 10px">Te asesoramos por WhatsApp para elegir talla o producto.</p><a class="btn ghost sm" href="https://wa.me/${STORE.wa}">Escribir por WhatsApp</a></div>`;
    $('#mchips').innerHTML = [`<button class="chip ${!sub ? 'on' : ''}" data-sub="">Todo</button>`, ...subs.map(s => `<button class="chip ${sub === s ? 'on' : ''}" data-sub="${esc(s)}">${esc(s)}</button>`)].join('');
    $('#resCount').textContent = `${list.length} producto${list.length === 1 ? '' : 's'}${sub ? ' en ' + sub : ''}`;
    $('#grid').innerHTML = list.length ? list.map(card).join('') : `<div class="empty">No hay productos con estos filtros. <button class="link" data-sub="" data-price="">Quitar filtros</button></div>`;
  };
  document.addEventListener('click', e => {
    const s = e.target.closest('[data-sub]'); if (s) { sub = s.dataset.sub; if ('price' in s.dataset) price = s.dataset.price; const u = new URL(location); sub ? u.searchParams.set('sub', sub) : u.searchParams.delete('sub'); try { history.replaceState(null, '', u); } catch (er) {} draw(); return; }
    const pr = e.target.closest('[data-price]'); if (pr) { price = pr.dataset.price; draw(); }
  });
  $('#sort').onchange = e => { sort = e.target.value; draw(); };
  draw();
};

/* ----- ficha de producto ----- */
pages.product = () => {
  const p = byId(qs('id')) || PRODUCTS[0], C = CATS[p.c];
  document.title = p.n + ' · ALMA Boutique';
  let size = null, color = p.colors ? p.colors[0][0] : null, q = 1, img = 0;
  const views = ['center', 'top', 'bottom'];
  const recent = get('recent', []).filter(x => x !== p.id); set('recent', [p.id, ...recent].slice(0, 8));
  const sizeGuide = p.c === 'ropa' ? `<details><summary>Guía de tallas</summary><div style="overflow-x:auto"><table class="t" style="font-size:14px"><thead><tr><th>Talla</th><th class="r">Busto (cm)</th><th class="r">Cintura (cm)</th><th class="r">Cadera (cm)</th></tr></thead><tbody>${[['XS', 80, 62, 86], ['S', 84, 66, 90], ['M', 88, 70, 94], ['L', 94, 76, 100], ['XL', 100, 82, 106]].map(r => `<tr><td>${r[0]}</td><td class="r">${r[1]}</td><td class="r">${r[2]}</td><td class="r">${r[3]}</td></tr>`).join('')}</tbody></table></div></details>` : '';
  const draw = () => {
    $('#pdp').innerHTML = `
    <div class="gal"><div class="thumbs">${views.map((v, i) => `<button class="${i === img ? 'on' : ''}" data-img="${i}" aria-label="Vista ${i + 1}">${ph(p.img, p.n, '', `object-position:${v}`)}</button>`).join('')}</div>
      <div class="gmain" style="position:relative">${tagHtml(p)}${ph(p.img, p.n, '', `object-position:${views[img]}`)}<button class="fav ${favs.includes(p.id) ? 'on' : ''}" data-fav="${p.id}" aria-label="Guardar en favoritos">${I.heart}</button></div></div>
    <div class="info">
      <div class="crumbs"><a href="index.html">Inicio</a> / <a href="${C.file}">${C.n}</a> / <a href="${C.file}?sub=${encodeURIComponent(p.s)}">${p.s}</a></div>
      <h1>${esc(p.n)}</h1>
      <div class="price" style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;white-space:normal">${L(p.p)}${p.o ? `<s>${L(p.o)}</s> <span class="tag" style="position:static">Ahorras ${L(p.o - p.p)}</span>` : ''}</div>
      <p class="small muted" style="margin-top:6px">ISV incluido · ${p.stock <= 5 ? `<b style="color:var(--bad)">¡Solo quedan ${p.stock}!</b>` : 'Disponible'}</p>
      <p style="margin-top:16px">${esc(p.d)}</p>
      ${p.colors ? `<div class="opt"><b>Color: ${esc(color)}</b><div class="opts">${p.colors.map(c => `<button class="col ${color === c[0] ? 'on' : ''}" data-color="${esc(c[0])}" style="background:${c[1]}" aria-label="${esc(c[0])}" title="${esc(c[0])}"></button>`).join('')}</div></div>` : ''}
      ${p.sizes ? `<div class="opt"><b>Talla${size ? ': ' + size : ''}</b><div class="opts">${p.sizes.map(s => `<button class="${size === s ? 'on' : ''}" data-size="${s}">${s}</button>`).join('')}</div></div>` : ''}
      <div class="opt"><b>Cantidad</b><div class="qty"><button data-q="-1" aria-label="Menos">−</button><span>${q}</span><button data-q="1" aria-label="Más">+</button></div></div>
      <p class="err" id="pErr"></p>
      <div class="buy"><button class="btn dark" id="addBtn">Agregar al carrito · ${L(p.p * q)}</button><button class="btn" id="buyNow">Comprar ahora</button></div>
      <div class="perks"><div>${I.truck.replace('<svg', '<svg width="22" height="22"')}<span>Envío gratis desde ${L(STORE.freeShip)} · Entrega de 1 a 3 días hábiles en Tegucigalpa y San Pedro Sula</span></div><div>${I.lock.replace('<svg', '<svg width="22" height="22"')}<span>Pago seguro con tarjeta, transferencia, Tigo Money o contra entrega</span></div><div>${I.swap.replace('<svg', '<svg width="22" height="22"')}<span>${p.c === 'mascarillas' ? 'Producto original y sellado' : 'Cambios de talla o color hasta 15 días después'}</span></div></div>
      <div class="acc" style="margin-top:20px"><details open><summary>Detalles del producto</summary><div><ul>${p.det.map(d => `<li>${esc(d)}</li>`).join('')}</ul></div></details>${sizeGuide}
        <details><summary>Envíos y entregas</summary><div>Tegucigalpa y San Pedro Sula: 1 a 2 días hábiles (L ${STORE.shipCost}). Resto del país: 2 a 4 días hábiles por empresa de encomiendas (L ${STORE.shipCostOther}). <a href="ayuda.html#envios">Ver más</a></div></details>
        <details><summary>Cambios y devoluciones</summary><div>${p.c === 'mascarillas' ? 'Por higiene, los productos de cuidado facial solo se cambian si llegan dañados o con defecto de fábrica.' : 'Puedes cambiar la talla o el color dentro de 15 días, con etiquetas y sin uso.'} <a href="ayuda.html#cambios">Ver política</a></div></details></div>
    </div>`;
  };
  const need = () => { if (p.sizes && !size) { $('#pErr').textContent = 'Selecciona una talla.'; return false; } return true; };
  $('#pdp').addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-img]')) { img = +t.closest('[data-img]').dataset.img; draw(); }
    else if (t.closest('[data-size]')) { size = t.closest('[data-size]').dataset.size; draw(); }
    else if (t.closest('[data-color]')) { color = t.closest('[data-color]').dataset.color; draw(); }
    else if (t.closest('[data-q]')) { q = Math.max(1, Math.min(p.stock, q + +t.closest('[data-q]').dataset.q)); draw(); }
    else if (t.closest('#addBtn')) { if (need()) addToCart(p.id, q, size, color); }
    else if (t.closest('#buyNow')) { if (need()) { addToCart(p.id, q, size, color, true); location.href = 'checkout.html'; } }
  });
  draw();
  $('#related').innerHTML = PRODUCTS.filter(x => x.c === p.c && x.id !== p.id).sort((a, b) => (b.s === p.s) - (a.s === p.s)).slice(0, 4).map(card).join('');
  const rv = recent.map(byId).filter(Boolean).slice(0, 4);
  if (rv.length) { $('#recentWrap').hidden = false; $('#recent').innerHTML = rv.map(card).join(''); }
};

/* ----- búsqueda ----- */
pages.search = () => {
  const q = (qs('q') || '').trim(), norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const words = norm(q).split(/\s+/).filter(Boolean);
  const list = PRODUCTS.filter(p => words.every(w => norm(p.n + ' ' + p.s + ' ' + CATS[p.c].n + ' ' + p.d).includes(w)));
  $('#sq').value = q;
  $('#sTitle').textContent = q ? `Resultados para “${q}”` : 'Buscar productos';
  $('#sCount').textContent = q ? `${list.length} producto${list.length === 1 ? '' : 's'} encontrado${list.length === 1 ? '' : 's'}` : 'Escribe lo que buscas';
  const sugg = ['vestido', 'mascarilla', 'bolso', 'lentes', 'pijama', 'arcilla', 'collar'];
  $('#grid').innerHTML = q && list.length ? list.map(card).join('') : `<div class="empty">${q ? 'No encontramos resultados. ' : ''}Prueba con: ${sugg.map(s => `<a class="chip" style="margin:4px" href="buscar.html?q=${s}">${s}</a>`).join('')}</div>`;
};

/* ----- carrito ----- */
function renderCartPage() {
  const t = totals();
  $('#cartMain').innerHTML = cart.length ? `<div class="box"><div class="ship-meter" style="border-radius:10px;margin-bottom:6px">${meterHtml(t)}</div>${cart.map(i => lineItem(i)).join('')}<div style="margin-top:14px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px"><a class="btn ghost" href="index.html">← Seguir comprando</a><button class="btn ghost" id="clearCart">Vaciar carrito</button></div></div>`
    : `<div class="empty">Tu carrito está vacío.<br><br><a class="btn dark" href="novedades.html">Descubrir novedades</a></div>`;
  $('#cartSide').innerHTML = cart.length ? `<div class="box soft"><h3>Resumen</h3><div style="margin-top:10px">${totalsHtml(t)}</div>
    <label for="cp">Cupón de descuento</label><div class="coupon"><input id="cp" placeholder="Ej. ALMA10" value="${esc(t.cp || '')}"><button class="btn dark" id="applyCp">Aplicar</button></div><p class="err" id="cpErr"></p>
    <a class="btn block" href="checkout.html" style="margin-top:10px">Continuar al pago</a><div class="secure">${I.lock.replace('<svg', '<svg width="16" height="16"')} Pago 100% seguro · Datos cifrados</div><p class="hint">Cupones de prueba: ALMA10 y BIENVENIDA</p></div>` : '';
  if ($('#clearCart')) $('#clearCart').onclick = () => { cart = []; saveCart(); };
  if ($('#applyCp')) $('#applyCp').onclick = () => { const c = $('#cp').value.trim().toUpperCase(); if (!c) { set('coupon', null); renderCartPage(); renderDrawer(); return; } if (!COUPONS[c]) { $('#cpErr').textContent = 'Cupón no válido.'; return; } set('coupon', c); snack('Cupón aplicado: ' + COUPONS[c].label); renderCartPage(); renderDrawer(); };
}
pages.cart = renderCartPage;

/* ----- favoritos ----- */
function renderFavs() { const l = favs.map(byId).filter(Boolean); $('#grid').innerHTML = l.length ? l.map(card).join('') : `<div class="empty">Aún no tienes favoritos. Toca el corazón ♡ en cualquier producto para guardarlo.<br><br><a class="btn dark" href="novedades.html">Explorar la tienda</a></div>`; }
pages.favorites = renderFavs;

/* ----- checkout (pasarela simulada) ----- */
pages.checkout = () => {
  const root = $('#checkout');
  if (!cart.length) { root.innerHTML = `<div class="empty">No tienes productos en el carrito.<br><br><a class="btn dark" href="index.html">Ir a la tienda</a></div>`; return; }
  let ship = get('ship', user ? { nm: user.name, em: user.email } : {}), method = 'card';
  const summary = () => { const t = totals(ship.dp); return `<div class="box soft sum"><h3>Tu pedido (${t.count})</h3>${cart.map(i => lineItem(i, true)).join('')}<div style="margin-top:10px">${totalsHtml(t, false)}</div>${t.cp ? '' : '<p class="small muted" style="margin:8px 0 0">¿Tienes cupón? Aplícalo en el <a href="carrito.html">carrito</a>.</p>'}</div>`; };
  const steps = n => { window.scrollTo(0, 0); return `<div class="steps">${['1. Envío', '2. Pago', '3. Confirmación'].map((s, i) => `<span class="${i === n ? 'on' : i < n ? 'done' : ''}">${i < n ? '✓ ' : ''}${s}</span>`).join('')}</div>`; };
  function step1() {
    root.innerHTML = `<div class="co"><form id="f1" novalidate>${steps(0)}<h1 style="font-size:36px">Datos de envío</h1>
      ${user ? '' : `<p class="small muted" style="margin-top:8px">¿Ya tienes cuenta? <a href="cuenta.html">Inicia sesión</a> para comprar más rápido.</p>`}
      <div class="f2"><div><label for="nm">Nombre completo</label><input id="nm" autocomplete="name"></div><div><label for="tel">Teléfono / WhatsApp</label><input id="tel" inputmode="tel" placeholder="9999-9999" autocomplete="tel"></div></div>
      <label for="em">Correo electrónico</label><input id="em" type="email" autocomplete="email" placeholder="tucorreo@ejemplo.com">
      <div class="f2"><div><label for="dp">Departamento</label><select id="dp">${DEPTS.map(d => `<option>${d}</option>`).join('')}</select></div><div><label for="ci">Ciudad o municipio</label><input id="ci" placeholder="Tegucigalpa"></div></div>
      <label for="dir">Dirección exacta</label><input id="dir" placeholder="Colonia, calle, número de casa y punto de referencia">
      <label for="nt">Indicaciones para la entrega (opcional)</label><input id="nt" placeholder="Ej. entregar después de las 3 p.m.">
      <label for="rtn">RTN para factura (opcional)</label><input id="rtn" inputmode="numeric" placeholder="14 dígitos">
      <p class="err" id="e1"></p><button class="btn dark" style="margin-top:12px">Continuar al pago →</button></form><div id="sum">${summary()}</div></div>`;
    $('#dp').value = ship.dp || 'Francisco Morazán';
    ['nm', 'tel', 'em', 'ci', 'dir', 'nt', 'rtn'].forEach(k => { if (ship[k]) $('#' + k).value = ship[k]; });
    $('#dp').onchange = () => { ship.dp = $('#dp').value; $('#sum').innerHTML = summary(); };
    $('#f1').onsubmit = e => {
      e.preventDefault(); const v = {}; ['nm', 'tel', 'em', 'dp', 'ci', 'dir', 'nt', 'rtn'].forEach(k => v[k] = $('#' + k).value.trim());
      let bad = !v.nm || !v.tel || !v.em || !v.ci || !v.dir ? 'Completa los campos obligatorios.' : !/^\S+@\S+\.\S+$/.test(v.em) ? 'Revisa el correo electrónico.' : v.tel.replace(/\D/g, '').length < 8 ? 'El teléfono debe tener 8 dígitos.' : v.rtn && v.rtn.replace(/\D/g, '').length !== 14 ? 'El RTN debe tener 14 dígitos.' : '';
      if (bad) { $('#e1').textContent = bad; return; } ship = v; set('ship', v); step2();
    };
  }
  function step2() {
    const t = totals(ship.dp), cod = ship.dp === 'Francisco Morazán' || ship.dp === 'Cortés';
    root.innerHTML = `<div class="co"><div>${steps(1)}<h1 style="font-size:36px">Método de pago</h1><p class="muted small" style="margin:8px 0 18px">Envío a ${esc(ship.dir)}, ${esc(ship.ci)}, ${esc(ship.dp)} · <button class="link" id="edit">Cambiar</button></p>
      <div class="pm">${[['card', 'Tarjeta de crédito o débito', 'Visa · Mastercard · 3D Secure'], ['transfer', 'Transferencia bancaria', 'BAC, Atlántida, Ficohsa, Banpaís'], ['tigo', 'Tigo Money', 'Billetera móvil'], ['cod', 'Pago contra entrega', cod ? 'Efectivo o POS al recibir' : 'Solo Tegucigalpa y San Pedro Sula']].map(m => `<button type="button" data-m="${m[0]}" class="${method === m[0] ? 'on' : ''}" ${m[0] === 'cod' && !cod ? 'disabled style="opacity:.5"' : ''}><b>${m[1]}</b><small>${m[2]}</small></button>`).join('')}</div>
      <div id="pmBody"></div></div><div>${summary()}</div></div>`;
    $('#edit').onclick = step1;
    $$('[data-m]').forEach(b => b.onclick = () => { method = b.dataset.m; step2(); });
    const pb = $('#pmBody');
    if (method === 'card') {
      pb.innerHTML = `<div class="ccard" aria-hidden="true"><div class="r"><span class="chipc"></span><span id="brand">Tarjeta</span></div><div class="num" id="vNum">•••• •••• •••• ••••</div><div class="r"><span id="vName">NOMBRE DEL TITULAR</span><span id="vExp">MM/AA</span></div></div>
      <form id="f2" novalidate><label for="cn">Número de tarjeta</label><input id="cn" inputmode="numeric" autocomplete="cc-number" placeholder="0000 0000 0000 0000" maxlength="19">
      <label for="ch">Nombre en la tarjeta</label><input id="ch" autocomplete="cc-name">
      <div class="f2"><div><label for="ce">Vencimiento</label><input id="ce" inputmode="numeric" placeholder="MM/AA" maxlength="5" autocomplete="cc-exp"></div><div><label for="cv">CVV</label><input id="cv" inputmode="numeric" maxlength="4" placeholder="123" autocomplete="cc-csc"></div></div>
      <label for="cuotas">Pago en cuotas</label><select id="cuotas"><option value="1">Pago de contado</option>${t.total >= 1000 ? '<option value="3">3 cuotas sin intereses de ' + L(t.total / 3) + '</option><option value="6">6 cuotas sin intereses de ' + L(t.total / 6) + '</option>' : ''}</select>
      <p class="err" id="e2"></p><button class="btn block" style="margin-top:12px">Pagar ${L(t.total)}</button>
      <div class="secure">${I.lock.replace('<svg', '<svg width="16" height="16"')} Conexión segura · Verificación 3D Secure de tu banco</div>
      <div class="hint"><b>Tarjetas de prueba:</b> 4111 1111 1111 1111 (aprobada) · 4000 0000 0000 0002 (rechazada) · 5555 5555 5555 4444 (Mastercard aprobada). Cualquier fecha futura y CVV de 3 dígitos. Código 3D Secure: 123456.</div></form>`;
      const cn = $('#cn'), ce = $('#ce');
      cn.oninput = () => { const d = cn.value.replace(/\D/g, '').slice(0, 16); cn.value = d.replace(/(.{4})/g, '$1 ').trim(); $('#vNum').textContent = (d + '•'.repeat(16 - d.length)).replace(/(.{4})/g, '$1 ').trim(); $('#brand').textContent = /^4/.test(d) ? 'VISA' : /^(5[1-5]|2[2-7])/.test(d) ? 'MASTERCARD' : 'Tarjeta'; };
      $('#ch').oninput = e => $('#vName').textContent = e.target.value.toUpperCase() || 'NOMBRE DEL TITULAR';
      ce.oninput = () => { const d = ce.value.replace(/\D/g, '').slice(0, 4); ce.value = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d; $('#vExp').textContent = ce.value || 'MM/AA'; };
      $('#cv').oninput = e => e.target.value = e.target.value.replace(/\D/g, '');
      $('#f2').onsubmit = e => {
        e.preventDefault(); const d = cn.value.replace(/\D/g, ''), [mm, yy] = ce.value.split('/').map(Number);
        const bad = !luhn(d) ? 'El número de tarjeta no es válido.' : !$('#ch').value.trim() ? 'Escribe el nombre como aparece en la tarjeta.' : !mm || mm > 12 || !yy || new Date(2000 + yy, mm) <= new Date() ? 'La fecha de vencimiento no es válida.' : $('#cv').value.length < 3 ? 'El CVV debe tener 3 o 4 dígitos.' : '';
        if (bad) { $('#e2').textContent = bad; return; }
        const cu = +$('#cuotas').value; secure3d(d, cu);
      };
    } else if (method === 'transfer') {
      pb.innerHTML = `<div class="bank"><b>BAC Credomatic</b> · Cuenta de ahorro 7300-0000-00<br><b>Banco Atlántida</b> · Cuenta de ahorro 1200-000-000<br><b>Ficohsa</b> · Cuenta de cheques 0200-000-000<br>A nombre de: ALMA Boutique S. de R.L. · Monto: <b>${L(t.total)}</b></div>
        <label for="bk">Banco desde el que transferiste</label><select id="bk"><option>BAC Credomatic</option><option>Banco Atlántida</option><option>Ficohsa</option><option>Banpaís</option><option>Otro</option></select>
        <label for="ref">Número de referencia</label><input id="ref" placeholder="Ej. 0048213"><label for="cmp">Comprobante (foto o PDF)</label><input id="cmp" type="file" accept="image/*,.pdf">
        <p class="err" id="e2"></p><button class="btn block" style="margin-top:12px" id="go">Confirmar pedido</button><div class="hint">Validamos la transferencia en horario hábil y te confirmamos por WhatsApp.</div>`;
      $('#go').onclick = () => { if (!$('#ref').value.trim()) { $('#e2').textContent = 'Ingresa el número de referencia.'; return; } done(true, 'Transferencia ' + $('#bk').value, 'Pendiente de validación'); };
    } else if (method === 'tigo') {
      pb.innerHTML = `<label for="tg">Número Tigo Money</label><input id="tg" inputmode="tel" placeholder="9999-9999" value="${esc(ship.tel || '')}"><p class="err" id="e2"></p><button class="btn block" style="margin-top:12px" id="go">Enviar solicitud de pago · ${L(t.total)}</button><div class="hint">Recibirás una notificación en tu teléfono para aprobar el pago con tu PIN (simulado).</div>`;
      $('#go').onclick = () => { if ($('#tg').value.replace(/\D/g, '').length < 8) { $('#e2').textContent = 'Ingresa un número de 8 dígitos.'; return; } wait('Esperando que apruebes el pago en tu teléfono…', () => done(true, 'Tigo Money', 'Pagado')); };
    } else {
      pb.innerHTML = `<div class="bank">Pagas <b>${L(t.total)}</b> al recibir tu pedido, en efectivo o con tarjeta en POS. Te llamaremos para coordinar la entrega.</div><label for="cambio">¿Necesitas cambio? (opcional)</label><input id="cambio" inputmode="numeric" placeholder="Ej. pagaré con L 2,000"><button class="btn block" style="margin-top:14px" id="go">Confirmar pedido</button>`;
      $('#go').onclick = () => done(true, 'Contra entrega', 'Por pagar al recibir');
    }
  }
  const luhn = d => { if (d.length < 13) return false; let s = 0; for (let i = 0; i < d.length; i++) { let n = +d[d.length - 1 - i]; if (i % 2) { n *= 2; if (n > 9) n -= 9; } s += n; } return s % 10 === 0; };
  const wait = (msg, next) => { root.innerHTML = `<div class="center">${steps(1)}<div class="spin"></div><h2 style="font-size:28px">${msg}</h2><p class="muted">No cierres ni actualices esta página.</p></div>`; setTimeout(next, 2200); };
  function secure3d(d, cuotas) {
    wait('Conectando con tu banco…', () => {
      root.innerHTML = `<div class="center" style="max-width:440px"><div class="box" style="text-align:left"><div style="display:flex;justify-content:space-between;align-items:center"><b>Verificación segura</b><span class="small muted">${/^4/.test(d) ? 'Visa Secure' : 'Mastercard ID Check'}</span></div>
        <p class="small" style="margin-top:12px">Comercio: ALMA Boutique<br>Monto: <b>${L(totals(ship.dp).total)}</b><br>Tarjeta: •••• ${d.slice(-4)}</p>
        <p class="small">Enviamos un código de 6 dígitos por SMS al teléfono terminado en ${esc(ship.tel.slice(-4))}.</p>
        <label for="otp">Código de verificación</label><input id="otp" inputmode="numeric" maxlength="6" placeholder="••••••" autocomplete="one-time-code"><p class="err" id="e3"></p>
        <button class="btn dark block" id="vOtp" style="margin-top:10px">Verificar</button><button class="link" id="cancel" style="margin-top:12px">Cancelar</button></div></div>`;
      $('#otp').focus();
      $('#cancel').onclick = step2;
      $('#vOtp').onclick = () => { if ($('#otp').value !== '123456') { $('#e3').textContent = 'Código incorrecto. En esta demo usa 123456.'; return; } wait('Procesando el pago…', () => d === '4000000000000002' ? done(false) : done(true, (/^4/.test(d) ? 'Visa' : 'Mastercard') + ' •••• ' + d.slice(-4) + (cuotas > 1 ? ` · ${cuotas} cuotas` : ''), 'Pagado')); };
    });
  }
  function done(ok, how, status) {
    if (!ok) { root.innerHTML = `<div class="center">${steps(1)}<div class="ok no">✕</div><h1 style="font-size:34px">Pago rechazado</h1><p class="muted" style="margin-top:10px">Tu banco no autorizó la transacción (fondos insuficientes o tarjeta bloqueada). No se realizó ningún cargo.</p><button class="btn dark" id="retry">Intentar con otro método</button></div>`; $('#retry').onclick = step2; return; }
    const t = totals(ship.dp), ord = 'ALM-' + Math.floor(100000 + Math.random() * 900000);
    const order = { id: ord, date: new Date().toISOString(), items: cart.map(i => ({ ...i, n: byId(i.id).n, p: byId(i.id).p })), total: t.total, how, status, ship };
    set('orders', [order, ...get('orders', [])]);
    const eta = new Date(); eta.setDate(eta.getDate() + (ship.dp === 'Francisco Morazán' || ship.dp === 'Cortés' ? 2 : 4));
    root.innerHTML = `<div class="center">${steps(2)}<div class="ok">✓</div><h1 style="font-size:36px">¡Gracias por tu compra, ${esc(ship.nm.split(' ')[0])}!</h1><p class="muted" style="margin-top:10px">Te enviamos la confirmación a ${esc(ship.em)} y por WhatsApp al ${esc(ship.tel)}.</p>
      <div class="box" style="text-align:left;margin-top:20px"><div class="ln"><span>Número de pedido</span><b>${ord}</b></div><div class="ln"><span>Método de pago</span><span>${esc(how)}</span></div><div class="ln"><span>Estado</span><span class="status ${status === 'Pagado' ? '' : 'p'}">${status}</span></div><div class="ln"><span>Entrega estimada</span><span>${eta.toLocaleDateString('es-HN', { weekday: 'long', day: 'numeric', month: 'long' })}</span></div><div class="ln"><span>Envío a</span><span>${esc(ship.ci)}, ${esc(ship.dp)}</span></div><div class="ln big"><span>Total</span><span>${L(t.total)}</span></div></div>
      <div style="display:flex;gap:10px;justify-content:center;margin-top:20px;flex-wrap:wrap"><a class="btn dark" href="cuenta.html">Ver mis pedidos</a><a class="btn" href="index.html">Seguir comprando</a></div></div>`;
    cart = []; set('coupon', null); saveCart();
  }
  step1();
};

/* ----- cuenta ----- */
pages.account = () => {
  const root = $('#account');
  const draw = () => {
    if (!user) {
      root.innerHTML = `<div class="twocol"><div class="box"><div class="tabs"><button class="on" data-tab="in">Iniciar sesión</button><button data-tab="up">Crear cuenta</button></div>
        <form id="fIn"><label for="le">Correo electrónico</label><input id="le" type="email" autocomplete="email"><label for="lp">Contraseña</label><input id="lp" type="password" autocomplete="current-password"><p class="err" id="eIn"></p><button class="btn dark block" style="margin-top:10px">Entrar</button><p class="small muted" style="margin-top:12px"><button type="button" class="link" id="forgot">¿Olvidaste tu contraseña?</button></p></form>
        <form id="fUp" hidden><label for="rn">Nombre completo</label><input id="rn" autocomplete="name"><label for="re">Correo electrónico</label><input id="re" type="email" autocomplete="email"><label for="rp">Contraseña (mínimo 6 caracteres)</label><input id="rp" type="password" autocomplete="new-password"><label class="chk" style="margin-top:14px"><input type="checkbox" id="rt"> Acepto los <a href="terminos.html">términos y condiciones</a> y la <a href="terminos.html#privacidad">política de privacidad</a></label><label class="chk"><input type="checkbox" checked> Quiero recibir ofertas por correo</label><p class="err" id="eUp"></p><button class="btn dark block" style="margin-top:10px">Crear cuenta</button></form></div>
        <div class="box soft"><h3>Beneficios de tu cuenta</h3><ul style="padding-left:18px;margin:14px 0 0"><li>Sigue el estado de tus pedidos</li><li>Compra más rápido con tus datos guardados</li><li>Guarda tus productos favoritos</li><li>Recibe cupones y ofertas exclusivas</li></ul><p class="hint">Demo: cualquier correo y contraseña funcionan.</p></div></div>`;
      $$('[data-tab]').forEach(b => b.onclick = () => { $$('[data-tab]').forEach(x => x.classList.toggle('on', x === b)); $('#fIn').hidden = b.dataset.tab !== 'in'; $('#fUp').hidden = b.dataset.tab !== 'up'; });
      $('#forgot').onclick = () => snack('Te enviamos un enlace para restablecer tu contraseña');
      $('#fIn').onsubmit = e => { e.preventDefault(); const em = $('#le').value.trim(); if (!/^\S+@\S+\.\S+$/.test(em) || !$('#lp').value) { $('#eIn').textContent = 'Escribe tu correo y contraseña.'; return; } user = { name: em.split('@')[0], email: em }; set('user', user); draw(); };
      $('#fUp').onsubmit = e => { e.preventDefault(); const n = $('#rn').value.trim(), em = $('#re').value.trim(); const bad = !n ? 'Escribe tu nombre.' : !/^\S+@\S+\.\S+$/.test(em) ? 'Revisa el correo.' : $('#rp').value.length < 6 ? 'La contraseña debe tener al menos 6 caracteres.' : !$('#rt').checked ? 'Debes aceptar los términos.' : ''; if (bad) { $('#eUp').textContent = bad; return; } user = { name: n, email: em }; set('user', user); snack('¡Bienvenida a ALMA!'); draw(); };
      return;
    }
    const orders = get('orders', []);
    root.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:22px"><h2>Hola, ${esc(user.name.split(' ')[0])}</h2><button class="btn ghost" id="logout">Cerrar sesión</button></div>
      <div class="twocol"><div class="box"><h3>Mis pedidos</h3>${orders.length ? `<div class="scroll" style="overflow-x:auto;margin-top:12px"><table class="t"><thead><tr><th>Pedido</th><th>Fecha</th><th>Pago</th><th>Estado</th><th class="r">Total</th></tr></thead><tbody>${orders.map(o => `<tr><td><b>${esc(o.id)}</b><div class="small muted">${o.items.reduce((a, i) => a + i.q, 0)} artículo(s)</div></td><td>${new Date(o.date).toLocaleDateString('es-HN')}</td><td class="small">${esc(o.how)}</td><td><span class="status ${o.status === 'Pagado' ? '' : 'p'}">${esc(o.status)}</span></td><td class="r">${L(o.total)}</td></tr>`).join('')}</tbody></table></div>` : `<p class="muted" style="margin-top:12px">Aún no tienes pedidos. <a href="novedades.html">Empieza a comprar</a>.</p>`}</div>
      <div class="box soft"><h3>Mis datos</h3><p style="margin-top:12px">${esc(user.name)}<br>${esc(user.email)}</p><a class="btn ghost sm" href="favoritos.html">Mis favoritos (${favs.length})</a></div></div>`;
    $('#logout').onclick = () => { user = null; set('user', null); draw(); };
  };
  draw();
};

/* ----- contacto ----- */
pages.contact = () => {
  $('#cInfo').innerHTML = `<div class="box soft"><h3>Visítanos</h3><p style="margin-top:12px">${STORE.address}<br>${STORE.hours}</p><p><b>WhatsApp:</b> ${STORE.phone}<br><b>Correo:</b> ${STORE.email}</p><a class="btn dark" href="https://wa.me/${STORE.wa}">Escribir por WhatsApp</a> <a class="btn ghost" href="https://maps.google.com/?q=Colonia+Palmira+Tegucigalpa" style="margin-top:8px">Ver en el mapa</a></div>`;
  $('#cForm').onsubmit = e => {
    e.preventDefault(); const f = e.target; const n = f.cn.value.trim(), em = f.ce.value.trim(), m = f.cm.value.trim();
    const bad = !n || !m ? 'Completa tu nombre y mensaje.' : !/^\S+@\S+\.\S+$/.test(em) ? 'Revisa el correo.' : '';
    if (bad) { $('#cErr').textContent = bad; return; }
    f.innerHTML = `<div class="ok">✓</div><h3 style="text-align:center">¡Mensaje enviado!</h3><p class="muted" style="text-align:center;margin-top:8px">Gracias, ${esc(n.split(' ')[0])}. Te responderemos en menos de 24 horas hábiles.</p>`;
  };
};

/* ----- ayuda (pestañas por ancla) ----- */
pages.help = () => {
  const show = id => { $$('[data-sec]').forEach(s => s.hidden = s.dataset.sec !== id); $$('.tabs [data-go]').forEach(b => b.classList.toggle('on', b.dataset.go === id)); };
  $$('.tabs [data-go]').forEach(b => b.onclick = () => { show(b.dataset.go); try { history.replaceState(null, '', '#' + b.dataset.go); } catch (e) {} });
  const h = location.hash.slice(1); show(['envios', 'pagos', 'cambios', 'faq'].includes(h) ? h : 'envios');
};

/* ---------- arranque ---------- */
layout(); bind(); renderBadges(); renderDrawer();
(pages[page] || (() => {}))();
})();
