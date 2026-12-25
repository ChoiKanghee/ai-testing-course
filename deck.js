// Khung trình chiếu chung: chuyển slide bằng phím / vuốt, co slide 1280×720 theo màn hình,
// nền sáng / tối, toàn màn hình, xem dạng cuộn. Mỗi slide là một <div class="wrap" id="sN">.
{
const wraps = [...document.querySelectorAll('.wrap')];
const cnt = document.getElementById('cnt');
const navs = [...document.querySelectorAll('.top nav a')];
const navAt = navs.map(a => wraps.indexOf(document.querySelector(a.getAttribute('href'))));
const topBar = document.querySelector('.top');
const mainEl = document.querySelector('main');
const modeBtn = document.getElementById('mode');
const fsBtn = document.getElementById('fs');
const themeBtn = document.getElementById('theme');
const prog = document.getElementById('prog');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const store = {get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }};
let cur = 0, deck = false;

// phần đang xem = mục nav cuối cùng bắt đầu trước hoặc tại slide i
const part = i => navAt.reduce((p, at, n) => at >= 0 && at <= i ? n : p, -1);
const mark = i => {
  cur = i;
  cnt.textContent = (i + 1) + '/' + wraps.length;
  prog.style.width = ((i + 1) / wraps.length * 100) + '%';
  const p = part(i);
  navs.forEach((a, n) => a.classList.toggle('on', n === p));
};

const fit = () => {
  if (!deck) return;
  const fs = !!document.fullscreenElement, tb = fs ? 0 : topBar.offsetHeight, pad = fs ? 0 : 24;
  document.body.style.setProperty('--tb', tb + 'px');
  const W = innerWidth - 2 * pad, H = innerHeight - tb - 2 * pad;
  wraps.filter(w => w.classList.contains('cur')).forEach(w => w.style.setProperty('--k', Math.min(W / 1280, H / Math.max(720, w.querySelector('.slide').offsetHeight))));
};

const ease = 'cubic-bezier(.2,.7,.2,1)';
const anim = (el, kf, o) => el.animate(kf, Object.assign({duration: 520, easing: ease, fill: 'backwards'}, o));
// chữ hiện ngay cùng slide; chỉ thanh và các bước có hiệu ứng
const reveal = (w, d0 = 0) => {
  if (reduce.matches) return;
  const s = w.querySelector('.slide'), base = d0 + 200;
  s.querySelectorAll('.bar i').forEach((el, n) => anim(el, [{transform: 'scaleX(0)'}, {transform: 'none'}], {duration: 650, delay: base + n * 60}));
  s.querySelectorAll('.flow > div, .tline > div, .wk').forEach((el, n) => anim(el, [{opacity: 0, transform: 'translateY(10px)'}, {opacity: 1, transform: 'none'}], {duration: 380, delay: base + n * 45}));
};

const show = (i, animate) => {
  i = Math.max(0, Math.min(wraps.length - 1, i));
  if (!deck) { wraps[i].scrollIntoView({block: 'start'}); mark(i); return; }
  const old = wraps[cur], nw = wraps[i];
  if (old === nw && nw.classList.contains('cur')) return;
  const dir = i > cur ? 1 : -1;
  wraps.forEach(w => { if (w !== old && w !== nw) { w.classList.remove('cur'); w.style.zIndex = ''; } });
  nw.getAnimations({subtree: true}).forEach(a => a.cancel());
  nw.classList.add('cur'); nw.style.zIndex = 2;
  mark(i); fit();
  try { history.replaceState(null, '', '#s' + (i + 1)); } catch (e) {}
  if (old === nw) { if (animate) reveal(nw); return; }
  old.style.zIndex = 1;
  if (animate && !reduce.matches) {
    const drop = () => { clearTimeout(old._t); old.querySelector('.slide').getAnimations().forEach(a => a.cancel()); if (wraps[cur] !== old) { old.classList.remove('cur'); old.style.zIndex = ''; } };
    old.querySelector('.slide').animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: `translateX(${-90 * dir}px) scale(.96)`}], {duration: 300, easing: 'ease-in', fill: 'forwards'}).onfinish = drop;
    clearTimeout(old._t); old._t = setTimeout(drop, 420);
    anim(nw.querySelector('.slide'), [{opacity: 0, transform: `translateX(${90 * dir}px) scale(.96)`}, {opacity: 1, transform: 'none'}], {duration: 460, delay: 80});
    reveal(nw, 140);
  } else { old.classList.remove('cur'); old.style.zIndex = ''; }
};
const go = i => show(i, true);

// nền sáng / tối: mặc định theo máy, bấm để chọn
const darkMq = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => (document.documentElement.dataset.theme || (darkMq.matches ? 'dark' : 'light')) === 'dark';
const themeLabel = () => { themeBtn.textContent = isDark() ? 'Nền sáng' : 'Nền tối'; };
const toggleTheme = () => { const t = isDark() ? 'light' : 'dark'; document.documentElement.dataset.theme = t; store.set('theme', t); themeLabel(); fit(); };
themeBtn.addEventListener('click', toggleTheme);
darkMq.addEventListener('change', themeLabel);
themeLabel();

const setMode = d => {
  deck = d;
  document.body.classList.toggle('deck', d);
  modeBtn.textContent = d ? 'Xem dạng cuộn' : 'Trình chiếu';
  wraps.forEach(w => { w.classList.toggle('cur', d && w === wraps[cur]); w.style.zIndex = ''; });
  if (d) { scrollTo(0, 0); fit(); } else { document.body.style.removeProperty('--tb'); wraps[cur].scrollIntoView({block: 'start'}); }
};
const wantDeck = () => innerWidth > 760 && (store.get('viewMode') !== 'scroll' || !!document.fullscreenElement);
modeBtn.addEventListener('click', () => { store.set('viewMode', deck ? 'scroll' : 'deck'); setMode(!deck); if (deck) reveal(wraps[cur]); });

const toggleFs = () => {
  if (!document.fullscreenEnabled) return;
  if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {});
};
fsBtn.hidden = !document.fullscreenEnabled;
fsBtn.addEventListener('click', toggleFs);
document.addEventListener('fullscreenchange', () => {
  document.body.classList.toggle('fs', !!document.fullscreenElement);
  if (document.fullscreenElement && !deck) { setMode(true); reveal(wraps[cur]); }
  fit();
});
addEventListener('resize', () => { const d = wantDeck(); if (d !== deck) setMode(d); fit(); });

const io = new IntersectionObserver(es => { if (deck) return; es.forEach(e => { if (e.isIntersecting) mark(wraps.indexOf(e.target)); }); }, {rootMargin: '-45% 0px -50% 0px'});
wraps.forEach(w => io.observe(w));
document.getElementById('prev').addEventListener('click', () => go(cur - 1));
document.getElementById('next').addEventListener('click', () => go(cur + 1));
navs.forEach(a => a.addEventListener('click', e => { if (!deck) return; e.preventDefault(); go(wraps.indexOf(document.querySelector(a.getAttribute('href')))); }));
document.addEventListener('keydown', e => {
  if (e.target.closest('input,textarea,summary') || e.altKey || e.ctrlKey || e.metaKey) return;
  const onCtl = e.target.closest('button,a');
  if ((e.key === ' ' || e.key === 'Enter') && (onCtl || !deck)) return;
  if (['ArrowRight','PageDown','ArrowDown',' ','Enter'].includes(e.key)) { e.preventDefault(); go(cur + 1); }
  else if (['ArrowLeft','PageUp','ArrowUp'].includes(e.key)) { e.preventDefault(); go(cur - 1); }
  else if (e.key === 'Home') { e.preventDefault(); go(0); }
  else if (e.key === 'End') { e.preventDefault(); go(wraps.length - 1); }
  else if (e.key === 'f' || e.key === 'F') toggleFs();
  else if (e.key === 't' || e.key === 'T') toggleTheme();
});
let tx = null;
mainEl.addEventListener('touchstart', e => { tx = deck ? e.touches[0].clientX : null; }, {passive: true});
mainEl.addEventListener('touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1)); });

const h = location.hash && document.querySelector(location.hash);
mark(h && h.closest('.wrap') ? wraps.indexOf(h.closest('.wrap')) : 0);
setMode(wantDeck());
if (deck) reveal(wraps[cur]); else if (cur) wraps[cur].scrollIntoView({block: 'start'});
addEventListener('load', fit);
}
