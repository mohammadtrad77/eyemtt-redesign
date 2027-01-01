import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createGlobe } from './globe.js';
import { dests, origins, regions, regionName, offers, services, steps, faqs, cities, en, WA_NUMBER } from './data.js';

gsap.registerPlugin(ScrollTrigger);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const asset = (p) => window.__EYE_ASSETS__?.[p] || p;
const safeGetLang = () => { try { return localStorage.getItem('eye-lang') || 'ar'; } catch { return 'ar'; } };
const safeSetLang = (l) => { try { localStorage.setItem('eye-lang', l); } catch {} };

let lang = safeGetLang();
const tr = (ar, e) => (lang === 'ar' ? ar : e);
const L = (o) => o[lang];
const pad = (n) => String(n).padStart(2, '0');
const ARROW = '<svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg>';

/* ------------------------------------------------------------------ *
 * Smooth scroll
 * ------------------------------------------------------------------ */
const lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95 });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
lenis.stop();
document.body.classList.add('is-loading');

function scrollToEl(target, opts = {}) {
  lenis.scrollTo(target, { duration: 1.5, easing: (t) => 1 - Math.pow(1 - t, 4), ...opts });
}

/* ------------------------------------------------------------------ *
 * Globe
 * ------------------------------------------------------------------ */
const glabelsEl = $('#glabels');
const labelDefs = [];
dests.forEach((d, i) => {
  const el = document.createElement('div');
  el.className = 'glabel';
  el.innerHTML = `<button type="button" data-i="${i}" data-cursor></button>`;
  glabelsEl.appendChild(el);
  labelDefs.push({ el, kind: 'dest', index: i });
});
origins.forEach((o, i) => {
  const el = document.createElement('div');
  el.className = 'glabel hub';
  el.innerHTML = `<span></span>`;
  glabelsEl.appendChild(el);
  labelDefs.push({ el, kind: 'hub', index: i });
});

const globe = createGlobe({
  canvas: $('#globe'),
  dests, origins,
  labels: labelDefs,
  rtl: lang === 'ar',
  mapUrl: asset('/img/earth-mask.jpg'),
});

glabelsEl.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-i]');
  if (b) selectWorldDest(+b.dataset.i);
});

/* ------------------------------------------------------------------ *
 * Dynamic content rendering (re-run on language change)
 * ------------------------------------------------------------------ */
const state = {
  dest: null, offer: '', from: '', flight: 'yes', n: 2, month: '', duration: '', name: '', phone: '',
  step: 0, acc: 0, wIdx: 0, destRegion: 'all', planRegion: 'all',
};

const islandPinDefs = [
  { key: 'switzerland', x: 42, y: 24 },
  { key: 'france', x: 27, y: 29 },
  { key: 'malaysia', x: 64, y: 21 },
  { key: 'turkey', x: 75, y: 41 },
  { key: 'georgia', x: 72, y: 63 },
  { key: 'indonesia', x: 29, y: 62 },
  { key: 'thailand', x: 49, y: 58 },
];

function filteredDests(reg) {
  return reg === 'all' ? dests : dests.filter((d) => d.region === reg);
}

function renderLabels() {
  labelDefs.forEach((l) => {
    if (l.kind === 'dest') {
      const d = dests[l.index];
      l.el.firstElementChild.innerHTML = `<b>${L(d).name}</b>`;
    } else {
      l.el.firstElementChild.textContent = tr(origins[l.index].ar, origins[l.index].en);
    }
  });
}

function renderIslandPins() {
  const el = $('#islandPins');
  if (!el) return;
  el.innerHTML = islandPinDefs.map((p) => {
    const d = dests.find((x) => x.key === p.key);
    if (!d) return '';
    return `<button type="button" class="island-pin" data-key="${p.key}" style="left:${p.x}%;top:${p.y}%" data-cursor><span>${L(d).name}</span><i></i></button>`;
  }).join('');
}

function renderQuickSearch() {
  const sel = $('#qsDest');
  if (sel) {
    const cur = sel.value;
    while (sel.options.length > 1) sel.remove(1);
    dests.forEach((d) => sel.add(new Option(`${L(d).name} — ${L(d).city}`, d.key)));
    sel.value = cur;
  }
  const mSel = $('#qsMonth');
  if (mSel) {
    const curM = mSel.value;
    while (mSel.options.length > 1) mSel.remove(1);
    const fmt = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-US', { month: 'long', year: 'numeric' });
    const now = new Date();
    for (let i = 1; i <= 10; i++) {
      const dt = new Date(now.getFullYear(), now.getMonth() + i, 1);
      const val = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      mSel.add(new Option(fmt.format(dt), val));
    }
    mSel.value = curM;
  }
}

function renderWorldPills() {
  const el = $('#worldPills');
  if (!el) return;
  el.innerHTML = dests.map((d, i) => `
    <button type="button" role="tab" class="world-pill${i === state.wIdx ? ' is-on' : ''}" aria-selected="${i === state.wIdx}" data-i="${i}" data-cursor>${L(d).name}</button>`).join('');
}

function renderMarquee() {
  const words = [tr('أوروبا', 'Europe'), ...dests.map((d) => L(d).name), tr('عمرة', 'Umrah'), tr('شهر العسل', 'Honeymoon')];
  const row = words.map((w) => `<span>${w}</span>`).join('');
  $('#marquee').innerHTML = row + row + row;
}

function renderRegionTabs(containerId, activeKey, showCounts = true) {
  const el = $(containerId);
  if (!el) return;
  el.innerHTML = regions.map((r) => {
    const cnt = r.key === 'all' ? dests.length : dests.filter((d) => d.region === r.key).length;
    return `<button type="button" role="tab" class="region-tab${activeKey === r.key ? ' is-on' : ''}" aria-selected="${activeKey === r.key}" data-reg="${r.key}" data-cursor>${tr(r.ar, r.en)}${showCounts ? `<small>${cnt}</small>` : ''}</button>`;
  }).join('');
}

function renderAcc() {
  renderRegionTabs('#destTabs', state.destRegion, true);
  const list = filteredDests(state.destRegion);
  if (state.acc >= list.length) state.acc = 0;
  $('#acc').innerHTML = list.map((d, i) => `
    <div class="acc-item${i === state.acc ? ' is-on' : ''}" data-i="${i}" tabindex="0" role="button" aria-label="${L(d).name}" data-cursor>
      <img src="${asset(d.img)}" alt="${L(d).name} — ${L(d).city}" />
      <div class="acc-vert"><i>${pad(i + 1)}</i><b>${L(d).name}</b></div>
      <div class="acc-body">
        <small>${L(regionName[d.region])} · ${L(d).city}</small>
        <h3>${L(d).name}</h3>
        <p>${L(d).desc}</p>
        <div class="acc-meta">${L(d).tags.slice(0, 4).map((t) => `<span>${t}</span>`).join('')}</div>
        <button class="btn btn-gold btn-sm" type="button" data-plan="${d.key}">${tr('احجز رحلتك', 'Book this trip')}</button>
      </div>
    </div>`).join('');
}

function renderOffers() {
  $('#offerGrid').innerHTML = offers.map((o, i) => `
    <a class="offer" href="#plan" data-dest="${o.dest}" data-offer="${L(o).t}" data-cursor data-cursor-text="✦">
      <div class="offer-card">
        <img src="${asset(o.img)}" alt="${L(o).t}" />
        <div class="offer-glare"></div>
        <span class="offer-badge">${L(o.tag)}</span>
        <div class="offer-txt"><small>0${i + 1}</small><h3>${L(o).t}</h3><p>${L(o).d}</p></div>
        <span class="offer-go">${ARROW}</span>
      </div>
    </a>`).join('');
}

function renderServices() {
  $('#svcList').innerHTML = services.map((s) => `
    <li><span class="svc-n">${s.n}</span><h3>${L(s).t}</h3><span class="svc-ar">${ARROW}</span><p>${L(s).d}</p></li>`).join('');
}

function renderSteps() {
  $('#steps').innerHTML = steps.map((s, i) => `<li class="step"><div class="step-n">${pad(i + 1)}</div><h3>${L(s).t}</h3><p>${L(s).d}</p></li>`).join('');
}

function renderFaq() {
  $('#faqList').innerHTML = faqs.map((f) => `
    <div class="faq-item">
      <button class="faq-q" type="button" aria-expanded="false" data-cursor><span>${L(f).q}</span><i></i></button>
      <div class="faq-a"><p>${L(f).a}</p></div>
    </div>`).join('');
}

function renderPlanner() {
  renderRegionTabs('#planTabs', state.planRegion, false);
  const list = filteredDests(state.planRegion);
  $('#pickDest').innerHTML = list.map((d) => `
    <button type="button" class="pick-item${state.dest === d.key ? ' on' : ''}" data-k="${d.key}" role="radio" aria-checked="${state.dest === d.key}" data-cursor>
      <img src="${asset(d.img)}" alt="" />
      <small>${L(regionName[d.region])}</small>
      <b>${L(d).name}</b>
      <span class="ck"><svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg></span>
    </button>`).join('');
  const sel = $('#fFrom');
  while (sel.options.length > 1) sel.remove(1);
  cities.forEach(([a, e]) => sel.add(new Option(tr(a, e), a)));
  sel.value = state.from;
  updateTicket();
}

/* ------------------------------------------------------------------ *
 * i18n
 * ------------------------------------------------------------------ */
function applyStatic() {
  $$('[data-i18n]').forEach((el) => {
    if (el.dataset.ar === undefined) el.dataset.ar = el.textContent;
    el.textContent = lang === 'ar' ? el.dataset.ar : en[el.dataset.i18n] ?? el.dataset.ar;
  });
  $$('[data-i18n-html]').forEach((el) => {
    if (el.dataset.ar === undefined) el.dataset.ar = el.innerHTML;
    el.innerHTML = lang === 'ar' ? el.dataset.ar : en[el.dataset.i18nHtml] ?? el.dataset.ar;
  });
}

function renderAll() {
  renderLabels(); renderIslandPins(); renderQuickSearch(); renderWorldPills(); renderMarquee(); renderAcc(); renderOffers(); renderServices(); renderSteps(); renderFaq(); renderPlanner();
  selectWorldDest(state.wIdx, false, false);
  bindTilt();
  updateNextLabel();
  $('#langBtn span').textContent = lang === 'ar' ? 'EN' : 'ع';
  $('#waFab').href = waLink(tr('السلام عليكم، أرغب بالاستفسار عن رحلات أوروبا وآسيا', 'Hello, I would like to enquire about Europe & Asia trips'));
  $('#ctaWa').href = $('#waFab').href;
  $('#ringScene').setAttribute('aria-label', tr('معرض آراء العملاء', 'Client reviews gallery'));
  buildMarqueeTween();
}

function setLang(l, first = false) {
  lang = l;
  safeSetLang(l);
  html.lang = l; html.dir = l === 'ar' ? 'rtl' : 'ltr';
  document.title = l === 'ar'
    ? 'عين ترافل | مجموعة عين للسياحة والسفر — رحلات أوروبا وآسيا الفاخرة'
    : 'Eye Travel | Eye Travel Group — Luxury Europe & Asia Voyages';
  applyStatic();
  renderAll();
  globe.setRtl(l === 'ar');
  if (!first) ScrollTrigger.refresh();
}

$('#langBtn').addEventListener('click', () => setLang(lang === 'ar' ? 'en' : 'ar'));

function waLink(text) { return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`; }

/* ------------------------------------------------------------------ *
 * Hero island pins + mouse parallax + Quick-Search booking bar
 * ------------------------------------------------------------------ */
$('#islandPins')?.addEventListener('click', (e) => {
  const b = e.target.closest('.island-pin');
  if (!b) return;
  const idx = dests.findIndex((d) => d.key === b.dataset.key);
  if (idx >= 0) {
    selectWorldDest(idx);
    scrollToEl('#world', { offset: -56 });
  }
});

if (finePointer && !reduced) {
  const isl = $('#heroIsland');
  const heroEl = $('#hero');
  if (isl && heroEl) {
    heroEl.addEventListener('pointermove', (e) => {
      const r = heroEl.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(isl, { x: nx * 16, y: ny * 12, duration: 1.1, ease: 'power3.out', overwrite: 'auto' });
    });
    heroEl.addEventListener('pointerleave', () => {
      gsap.to(isl, { x: 0, y: 0, duration: 1.2, ease: 'power3.out', overwrite: 'auto' });
    });
  }
}

$('#quickSearch')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const destKey = $('#qsDest').value;
  const month = $('#qsMonth').value;
  const durEl = $('#qsDur');
  const trav = +$('#qsTrav').value || 2;
  state.n = trav;
  $('#cVal').textContent = trav;
  if (month) { state.month = month; $('#fMonth').value = month; }
  state.duration = durEl.value ? durEl.options[durEl.selectedIndex].text : '';
  if (destKey) {
    state.dest = destKey;
    state.planRegion = 'all';
    gotoStep(1);
  } else {
    gotoStep(0);
  }
  renderPlanner();
  scrollToEl('#plan', { offset: -72 });
  if (!reduced) gsap.fromTo('#ticket', { scale: 0.96 }, { scale: 1, duration: 0.75, ease: 'elastic.out(1, 0.45)', delay: 0.35 });
});

/* ------------------------------------------------------------------ *
 * Dedicated #world interactive 3D globe
 * ------------------------------------------------------------------ */
const wSwap = ['#wRegion', '#wName', '#wEn', '#wDesc', '.w-facts', '#wTags', '#wPlan'].map((s) => $(s));
function selectWorldDest(i, animate = true, focusGlobe = true) {
  state.wIdx = Math.max(0, Math.min(dests.length - 1, i));
  const d = dests[state.wIdx];
  if (focusGlobe) globe.setFocus(state.wIdx);
  $('#wRegion').textContent = L(regionName[d.region]);
  $('#wName').textContent = L(d).name;
  $('#wEn').textContent = lang === 'ar' ? `${d.en.name} · ${L(d).city}` : L(d).city;
  $('#wDesc').textContent = L(d).desc;
  $('#wFlight').textContent = L(d).flight;
  $('#wSeason').textContent = L(d).season;
  $('#wStay').textContent = L(d).stay;
  $('#wTags').innerHTML = L(d).tags.map((t) => `<span>${t}</span>`).join('');
  $('#wPlanTxt').textContent = tr(`اكتشف رحلات ${L(d).name}`, `Explore ${L(d).name} trips`);
  $$('#worldPills .world-pill').forEach((b, k) => {
    const on = k === state.wIdx && focusGlobe;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-selected', on);
  });
  if (animate && !reduced) {
    gsap.fromTo(wSwap.filter(Boolean), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.04, ease: 'power3.out', overwrite: true });
  }
}

$('#worldPills')?.addEventListener('click', (e) => {
  const b = e.target.closest('.world-pill');
  if (b) selectWorldDest(+b.dataset.i);
});
$('#wPlan')?.addEventListener('click', () => planFor(dests[state.wIdx].key));
$('#worldReset')?.addEventListener('click', () => {
  const svg = $('#worldReset svg');
  if (!reduced && svg) gsap.fromTo(svg, { rotate: 0 }, { rotate: -360, duration: 0.75, ease: 'power3.out' });
  globe.resetView();
  $$('#worldPills .world-pill').forEach((b) => { b.classList.remove('is-on'); b.setAttribute('aria-selected', 'false'); });
});

function initWorld() {
  selectWorldDest(0, false, true);
  ScrollTrigger.create({
    trigger: '#world',
    start: 'top bottom+=150',
    end: 'bottom top-=150',
    onToggle: (s) => globe.setActive(s.isActive),
  });
}

/* ------------------------------------------------------------------ *
 * Destinations accordion + Region filter tabs
 * ------------------------------------------------------------------ */
function setAcc(i) {
  state.acc = i;
  $$('.acc-item').forEach((el, k) => el.classList.toggle('is-on', k === i));
}
$('#destTabs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-reg]');
  if (!b || b.dataset.reg === state.destRegion) return;
  state.destRegion = b.dataset.reg;
  state.acc = 0;
  renderAcc();
  if (!reduced) gsap.fromTo('#acc .acc-item', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, stagger: 0.06, ease: 'power3.out' });
});
$('#acc').addEventListener('click', (e) => {
  const plan = e.target.closest('[data-plan]');
  if (plan) { planFor(plan.dataset.plan); return; }
  const it = e.target.closest('.acc-item');
  if (it) setAcc(+it.dataset.i);
});
$('#acc').addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.acc-item')) { e.preventDefault(); setAcc(+e.target.dataset.i); } });
if (finePointer) $('#acc').addEventListener('pointerover', (e) => { const it = e.target.closest('.acc-item'); if (it && !it.classList.contains('is-on')) setAcc(+it.dataset.i); });

/* ------------------------------------------------------------------ *
 * Offers 3D tilt + ticket tilt
 * ------------------------------------------------------------------ */
function bindTilt() {
  $$('.offer').forEach((o) => {
    const card = $('.offer-card', o);
    o.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = o.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
      o.classList.add('is-tilt');
      card.style.transform = `rotateY(${(nx - 0.5) * 18}deg) rotateX(${(0.5 - ny) * 18}deg) translateZ(14px)`;
      card.style.setProperty('--mx', nx); card.style.setProperty('--my', ny);
      card.style.setProperty('--px', nx - 0.5); card.style.setProperty('--py', ny - 0.5);
    });
    o.addEventListener('pointerleave', () => { o.classList.remove('is-tilt'); card.style.transform = ''; card.style.setProperty('--px', 0); card.style.setProperty('--py', 0); });
  });
}
$('#offerGrid').addEventListener('click', (e) => {
  const a = e.target.closest('.offer');
  if (!a) return;
  e.preventDefault();
  state.offer = a.dataset.offer;
  state.dest = a.dataset.dest;
  state.planRegion = 'all';
  gotoStep(1);
  renderPlanner();
  scrollToEl('#plan', { offset: -72 });
});

const ticket = $('#ticket');
const tilt = { x: 0, y: 0, tx: 0, ty: 0, inside: false };
$('.plan-ticket-wrap').addEventListener('pointermove', (e) => {
  const r = ticket.getBoundingClientRect();
  tilt.inside = true;
  tilt.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
  tilt.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
});
$('.plan-ticket-wrap').addEventListener('pointerleave', () => { tilt.inside = false; });
gsap.ticker.add((t) => {
  if (!tilt.inside) { tilt.tx = Math.sin(t * 0.7) * 0.6; tilt.ty = Math.cos(t * 0.5) * 0.35; }
  tilt.x += (tilt.tx - tilt.x) * 0.08; tilt.y += (tilt.ty - tilt.y) * 0.08;
  const k = window.innerWidth < 760 ? 0.28 : 1;
  ticket.style.transform = `rotateY(${tilt.x * 14 * k}deg) rotateX(${-tilt.y * 12 * k}deg) translateY(${Math.sin(t * 1.2) * 4 * k}px)`;
  ticket.style.setProperty('--mx', (tilt.x + 1) / 2); ticket.style.setProperty('--my', (tilt.y + 1) / 2);
});

/* ------------------------------------------------------------------ *
 * Planner
 * ------------------------------------------------------------------ */
const fieldsets = $$('.fs');
function gotoStep(i) {
  state.step = Math.max(0, Math.min(3, i));
  fieldsets.forEach((f, k) => f.classList.toggle('is-on', k === state.step));
  $$('#stepper i').forEach((b, k) => b.classList.toggle('done', k <= state.step));
  $('#pBack').disabled = state.step === 0;
  updateNextLabel();
  const fs = fieldsets[state.step];
  gsap.fromTo(fs, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' });
}
function updateNextLabel() {
  const last = state.step === 3;
  const b = $('#pNextTxt');
  b.removeAttribute('data-i18n');
  b.textContent = last ? tr('أرسل عبر واتساب', en['plan.send']) : tr('التالي', en['plan.next']);
}
function updateTicket() {
  const d = dests.find((x) => x.key === state.dest);
  $('#tTo').textContent = d ? `${L(d).name} · ${L(d).city}` : '—';
  $('#tImg').style.backgroundImage = d ? `url(${asset(d.img)})` : 'none';
  $('#tFrom').textContent = state.from ? (lang === 'ar' ? state.from : cities.find((c) => c[0] === state.from)?.[1] || state.from) : '—';
  $('#tName').textContent = state.name || '—';
  $('#tN').textContent = state.n;
  $('#tDate').textContent = state.month || '—';
  $('#tFl').textContent = state.flight === 'yes' ? tr('نعم', 'Yes') : tr('لا', 'No');
  const filled = [state.dest, state.from, state.month, state.name, state.phone].filter(Boolean).length;
  $('#tBar').parentElement.style.setProperty('--f', filled / 5);
  $('#tBar').style.transform = `scaleX(${1 - filled / 5})`;
}
function planFor(key) {
  state.dest = key;
  state.offer = '';
  state.planRegion = 'all';
  gotoStep(1);
  renderPlanner();
  scrollToEl('#plan', { offset: -72 });
}

$('#planTabs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-reg]');
  if (!b || b.dataset.reg === state.planRegion) return;
  state.planRegion = b.dataset.reg;
  renderPlanner();
});
$('#pickDest').addEventListener('click', (e) => {
  const b = e.target.closest('.pick-item'); if (!b) return;
  state.dest = b.dataset.k; state.offer = '';
  renderPlanner();
});
$('#fFrom').addEventListener('change', (e) => { state.from = e.target.value; updateTicket(); });
['change', 'input'].forEach((ev) => $('#fMonth').addEventListener(ev, (e) => { state.month = e.target.value; updateTicket(); }));
$('#fName').addEventListener('input', (e) => { state.name = e.target.value.trim(); updateTicket(); });
$('#fPhone').addEventListener('input', (e) => { state.phone = e.target.value.trim(); updateTicket(); });
$('#segFlight').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  state.flight = b.dataset.v;
  $$('#segFlight button').forEach((x) => x.classList.toggle('on', x === b));
  updateTicket();
});
$('#cMinus').addEventListener('click', () => { state.n = Math.max(1, state.n - 1); $('#cVal').textContent = state.n; updateTicket(); });
$('#cPlus').addEventListener('click', () => { state.n = Math.min(30, state.n + 1); $('#cVal').textContent = state.n; updateTicket(); });
$('#pBack').addEventListener('click', () => gotoStep(state.step - 1));

function shake(el) { gsap.fromTo(el, { x: -8 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.25)' }); }
function validate(step) {
  const err = $('#planErr'); err.textContent = '';
  if (step === 0 && !state.dest) { err.textContent = tr('اختر وجهتك أولاً.', 'Please choose a destination.'); shake($('#pickDest')); return false; }
  if (step === 1 && !state.from) { err.textContent = tr('اختر مدينة الانطلاق.', en['plan.errFrom']); shake($('#fFrom')); return false; }
  if (step === 3) {
    if (state.name.length < 2) { err.textContent = tr('الرجاء إدخال اسمك.', en['plan.errName']); shake($('#fName')); $('#fName').focus(); return false; }
    if (state.phone.replace(/\D/g, '').length < 8) { err.textContent = tr('الرجاء إدخال رقم جوال صحيح.', en['plan.errPhone']); shake($('#fPhone')); $('#fPhone').focus(); return false; }
  }
  return true;
}
$('#pNext').addEventListener('click', () => {
  if (!validate(state.step)) return;
  if (state.step < 3) { gotoStep(state.step + 1); return; }
  sendWhatsApp();
});
$('#planForm').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); $('#pNext').click(); } });

function sendWhatsApp() {
  const d = dests.find((x) => x.key === state.dest);
  const cityEn = cities.find((c) => c[0] === state.from)?.[1] || state.from;
  const msg = lang === 'ar'
    ? [`السلام عليكم، أرغب بحجز رحلة عبر موقع عين ترافل:`, state.offer && `• الباقة: ${state.offer}`, `• الوجهة: ${L(d).name} (${L(regionName[d.region])})`, `• الانطلاق من: ${state.from}`, `• عدد المسافرين: ${state.n}`, state.duration && `• مدة الرحلة: ${state.duration}`, state.month && `• الموعد المتوقع: ${state.month}`, `• حجز طيران: ${state.flight === 'yes' ? 'نعم' : 'لا'}`, `• الاسم: ${state.name}`, `• الجوال: ${state.phone}`]
    : [`Hello, I'd like to book a trip via the Eye Travel website:`, state.offer && `• Package: ${state.offer}`, `• Destination: ${L(d).name} (${L(regionName[d.region])})`, `• Departing from: ${cityEn}`, `• Travellers: ${state.n}`, state.duration && `• Duration: ${state.duration}`, state.month && `• Expected date: ${state.month}`, `• Flight booked: ${state.flight === 'yes' ? 'Yes' : 'No'}`, `• Name: ${state.name}`, `• Mobile: ${state.phone}`];
  window.open(waLink(msg.filter(Boolean).join('\n')), '_blank', 'noopener');
  gsap.fromTo(ticket, { scale: 0.96 }, { scale: 1, duration: 0.9, ease: 'elastic.out(1,0.4)' });
}

/* ------------------------------------------------------------------ *
 * Reviews: 3D ring
 * ------------------------------------------------------------------ */
const ring = $('#ring');
const N = 12, RAD = 480;
const phones = [];
for (let i = 0; i < N; i++) {
  const p = document.createElement('div');
  p.className = 'phone';
  p.style.transform = `rotateY(${(360 / N) * i}deg) translateZ(${RAD}px)`;
  p.style.backfaceVisibility = 'hidden';
  p.innerHTML = `<img src="${asset(`/img/t/${i + 1}.jpg`)}" alt="${tr('رسالة من أحد عملائنا', 'Message from a client')} ${i + 1}" draggable="false" />`;
  ring.appendChild(p); phones.push(p);
}
const rs = { ry: 0, vel: 0.12, drag: false, last: 0, hover: false };
const scene = $('#ringScene');
scene.addEventListener('pointerdown', (e) => { rs.drag = true; rs.last = e.clientX; scene.setPointerCapture(e.pointerId); });
scene.addEventListener('pointermove', (e) => { if (!rs.drag) return; const dx = e.clientX - rs.last; rs.last = e.clientX; rs.ry += dx * 0.28; rs.vel = dx * 0.28; });
['pointerup', 'pointercancel'].forEach((ev) => scene.addEventListener(ev, () => { rs.drag = false; }));
scene.addEventListener('pointerenter', () => { rs.hover = true; });
scene.addEventListener('pointerleave', () => { rs.hover = false; });
let ringVisible = false;
ScrollTrigger.create({ trigger: scene, start: 'top bottom', end: 'bottom top', onToggle: (s) => { ringVisible = s.isActive; } });
gsap.ticker.add(() => {
  if (!ringVisible) return;
  if (!rs.drag) { const base = rs.hover ? 0.03 : 0.12; rs.vel += (base - rs.vel) * 0.04; rs.ry += rs.vel; }
  ring.style.transform = `translateZ(-${RAD}px) rotateX(-4deg) rotateY(${rs.ry}deg)`;
  phones.forEach((p, i) => {
    let a = ((((360 / N) * i + rs.ry) % 360) + 540) % 360 - 180;
    const f = Math.cos((a * Math.PI) / 180);
    p.style.opacity = Math.max(0, 0.25 + 0.75 * f).toFixed(2);
  });
});

/* ------------------------------------------------------------------ *
 * FAQ
 * ------------------------------------------------------------------ */
$('#faqList').addEventListener('click', (e) => {
  const q = e.target.closest('.faq-q'); if (!q) return;
  const item = q.parentElement; const a = $('.faq-a', item);
  const open = item.classList.toggle('is-on');
  q.setAttribute('aria-expanded', open);
  gsap.to(a, { height: open ? 'auto' : 0, duration: 0.7, ease: 'power3.out', onComplete: () => ScrollTrigger.refresh() });
  if (open) $$('.faq-item.is-on', $('#faqList')).filter((x) => x !== item).forEach((x) => { x.classList.remove('is-on'); gsap.to($('.faq-a', x), { height: 0, duration: 0.5 }); $('.faq-q', x).setAttribute('aria-expanded', false); });
});

/* ------------------------------------------------------------------ *
 * Nav, anchors, cursor, progress
 * ------------------------------------------------------------------ */
const nav = $('#nav');
let lastY = 0;
lenis.on('scroll', ({ scroll, limit, velocity }) => {
  nav.classList.toggle('is-stuck', scroll > 40);
  nav.classList.toggle('is-hidden', scroll > lastY && scroll > 600 && !$('#navLinks').classList.contains('is-open'));
  lastY = scroll;
  $('#progressBar').style.transform = `scaleX(${limit ? scroll / limit : 0})`;
  if (marqueeTween) gsap.to(marqueeTween, { timeScale: 1 + Math.min(Math.abs(velocity) * 0.6, 7) * (velocity < 0 ? -0.4 : 1), duration: 0.4, overwrite: true });
});
const burger = $('#burger');
burger.addEventListener('click', () => {
  const open = !$('#navLinks').classList.contains('is-open');
  $('#navLinks').classList.toggle('is-open', open); burger.setAttribute('aria-expanded', open);
  open ? lenis.stop() : lenis.start();
});
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.matches('.offer')) return;
  const id = a.getAttribute('href');
  if (id.length < 2) return;
  const t = id === '#top' ? 0 : $(id);
  if (t === null) return;
  e.preventDefault();
  if (a.dataset.regionJump) {
    state.destRegion = a.dataset.regionJump;
    state.acc = 0;
    renderAcc();
  } else if (id === '#destinations') {
    state.destRegion = 'all';
    state.acc = 0;
    renderAcc();
  }
  if ($('#navLinks').classList.contains('is-open')) { $('#navLinks').classList.remove('is-open'); burger.setAttribute('aria-expanded', false); lenis.start(); }
  scrollToEl(t, { offset: id === '#top' ? 0 : id === '#world' ? -56 : -72 });
});
$('#toTop').addEventListener('click', () => scrollToEl(0));

['hero', 'world', 'destinations', 'offers', 'services', 'reviews'].forEach((id) => {
  const link = id === 'destinations'
    ? $('.nav-links a[href="#destinations"]:not([data-region-jump])')
    : ($(`.nav-links a[href="#${id}"]`) || (id === 'hero' ? $('.nav-links a[href="#top"]') : null));
  if (!link) return;
  ScrollTrigger.create({ trigger: `#${id}`, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => link.classList.toggle('is-on', s.isActive) });
});

// Cursor
if (finePointer) {
  document.body.classList.add('has-cursor');
  const dot = $('#cursorDot'), ringEl = $('#cursorRing'), label = $('#cursorLabel');
  let mx = -100, my = -100, rx = -100, ry = -100;
  window.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; });
  gsap.ticker.add(() => {
    rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
    dot.style.transform = `translate(${mx}px, ${my}px)`;
    ringEl.style.transform = `translate(${rx}px, ${ry}px)`;
  });
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-cursor], a, button');
    ringEl.classList.toggle('is-hover', !!t);
    const txt = t?.dataset?.cursorText;
    ringEl.classList.toggle('has-text', !!txt); label.textContent = txt || '';
  });
}

/* ------------------------------------------------------------------ *
 * Marquee
 * ------------------------------------------------------------------ */
let marqueeTween;
function buildMarqueeTween() {
  marqueeTween?.kill();
  gsap.set('#marquee', { x: 0 });
  marqueeTween = gsap.to('#marquee', { xPercent: -33.333, duration: 36, ease: 'none', repeat: -1 });
}

/* ------------------------------------------------------------------ *
 * Reveals + intro
 * ------------------------------------------------------------------ */
function initReveals() {
  if (reduced) return;
  $$('[data-reveal]').forEach((el) => {
    gsap.from(el, { y: 50, opacity: 0, duration: 1.05, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
  });
  ScrollTrigger.batch('.offer', { start: 'top 90%', once: true, onEnter: (els) => gsap.from(els, { y: 70, opacity: 0, rotateX: -10, duration: 1.05, stagger: 0.1, ease: 'power3.out', clearProps: 'transform,opacity' }) });
  ScrollTrigger.batch('.svc-list li', { start: 'top 90%', once: true, onEnter: (els) => gsap.from(els, { y: 40, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out' }) });
  ScrollTrigger.batch('.step', { start: 'top 88%', once: true, onEnter: (els) => gsap.from(els, { y: 50, opacity: 0, duration: 0.9, stagger: 0.14, ease: 'power3.out' }) });
  gsap.from('.cta-big', { y: 80, opacity: 0, scale: 0.94, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: '.cta', start: 'top 70%', once: true } });
  gsap.from('.foot-giant', { yPercent: 40, opacity: 0, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.foot-giant', start: 'top 100%', once: true } });
}

function intro() {
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  tl.to('#preloader', { yPercent: -100, duration: 1.25, ease: 'power4.inOut' })
    .to('#heroTitle .line > span', { yPercent: 0, duration: 1.35, stagger: 0.14 }, '-=0.6')
    .to(['.eyebrow', '.hero-sub', '.hero-cta', '.hero-visual', '.quick-search'], { y: 0, opacity: 1, duration: 1.05, stagger: 0.08, clearProps: 'transform' }, '-=1.05')
    .fromTo('.nav', { yPercent: -100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.95, clearProps: 'transform' }, '-=1.1')
    .add(() => { document.body.classList.remove('is-loading'); lenis.start(); $('#preloader').style.display = 'none'; });
}

function preload() {
  const eye = $('.pre-eye');
  const goldWrap = document.createElement('div');
  goldWrap.className = 'pre-gold';
  goldWrap.innerHTML = `<img src="${asset('/img/logo.svg')}" alt="" width="112" height="112" />`;
  eye.appendChild(goldWrap);
  $('.pre-eye-fill').remove();
  gsap.set('#heroTitle .line > span', { yPercent: 115 });
  gsap.set(['.eyebrow', '.hero-sub', '.hero-cta', '.hero-visual', '.quick-search'], { y: 28, opacity: 0 });

  const o = { v: 0 };
  const count = $('#preCount');
  const minTime = new Promise((res) => gsap.to(o, { v: 100, duration: 1.6, ease: 'power2.inOut', onUpdate: () => { count.textContent = Math.round(o.v); goldWrap.style.clipPath = `inset(${100 - o.v}% 0 0 0)`; }, onComplete: res }));
  const readyGuard = Promise.race([
    Promise.all([globe.ready, document.fonts?.ready].filter(Boolean)).catch(() => {}),
    new Promise((res) => setTimeout(res, 2500)),
  ]);
  Promise.all([readyGuard, minTime]).then(() => setTimeout(intro, 120));
}

/* ------------------------------------------------------------------ *
 * Boot
 * ------------------------------------------------------------------ */
setLang(lang, true);
initWorld();
initReveals();
preload();
window.addEventListener('load', () => ScrollTrigger.refresh());
