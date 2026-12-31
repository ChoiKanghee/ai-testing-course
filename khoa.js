// Mở khóa buổi học bằng câu hỏi. Nội dung buổi 2 trở đi trên site được mã hóa AES-GCM (build-public.mjs);
// chìa khóa chỉ mở được bằng đáp án đúng. Trang chạy từ slides/ (không có khoa/index.json) thì mở hết.
const KHOA = (() => {
  const enc = new TextEncoder(), dec = new TextDecoder();
  const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const b64 = (u8) => btoa(String.fromCharCode(...u8));
  // phải giống hệt norm() trong build-public.mjs
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/đ/g, 'd').replace(/[^a-z0-9]/g, '');
  const ITER = 300000;

  const load = () => { try { return JSON.parse(localStorage.getItem('mo-khoa')) || {}; } catch (e) { return {}; } };
  const save = (k, raw) => { const all = load(); all[k] = raw; try { localStorage.setItem('mo-khoa', JSON.stringify(all)); } catch (e) {} };
  const forget = (k) => { const all = load(); delete all[k]; try { localStorage.setItem('mo-khoa', JSON.stringify(all)); } catch (e) {} };
  const aes = (raw) => crypto.subtle.importKey('raw', bytes(raw), 'AES-GCM', false, ['decrypt']);
  const open = async (raw, box) => dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(box.i) }, await aes(raw), bytes(box.c)));

  // thử đáp án với từng cách viết được chấp nhận; đúng thì trả về chìa khóa nội dung (base64), sai thì null
  async function unwrap(wraps, answer) {
    const pass = await crypto.subtle.importKey('raw', enc.encode(norm(answer)), 'PBKDF2', false, ['deriveKey']);
    for (const w of wraps) {
      const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: bytes(w.s), iterations: ITER, hash: 'SHA-256' }, pass, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      try { return b64(new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(w.i) }, key, bytes(w.c)))); } catch (e) { /* cách viết khác */ }
    }
    return null;
  }

  // trang buoi-NN.html trên site: giải mã rồi thay cả trang bằng slide thật
  async function slide(k) {
    const raw = load()[k];
    if (raw) {
      try {
        const html = await open(raw, await (await fetch(`khoa/buoi-${String(k).padStart(2, '0')}.json`, { cache: 'no-cache' })).json());
        document.open(); document.write(html); document.close();
        return;
      } catch (e) { forget(k); } // chìa khóa cũ không còn khớp (đáp án đã đổi)
    }
    location.replace(`index.html#mo-khoa-${k}`);
  }

  // trang chủ: thẻ khóa, hộp trả lời, tài liệu đã mở
  async function index() {
    let quiz, master;
    try { ({ buoi: quiz, master } = await (await fetch('khoa/index.json', { cache: 'no-cache' })).json()); } catch (e) { return; }
    // chìa khóa đã lưu mà không còn mở được (đáp án đổi, hoặc build tăng RESET) thì xóa, để buổi đó khóa lại
    for (const [k, raw] of Object.entries(load())) if (quiz[k]) await open(raw, quiz[k].explain).catch(() => forget(k));
    const isOpen = (k) => !quiz[k] || load()[k];
    // buổi thường mở bằng câu hỏi cuối buổi trước; buổi có `from` (ví dụ buổi chữa bài) mở bằng mã giảng viên gửi
    const from = (k) => quiz[k]?.from;
    const dlg = document.createElement('dialog');
    dlg.className = 'quiz';
    dlg.innerHTML = '<form><p class="kick"></p><h2></h2><p class="q"></p><input name="a" autocomplete="off" aria-label="Câu trả lời"><p class="msg" aria-live="polite"></p><div class="row"><button type="submit">Trả lời</button><button type="button" value="x">Đóng</button></div></form>';
    document.body.append(dlg);
    const $ = (s) => dlg.querySelector(s);
    $('[value=x]').onclick = () => dlg.close();

    function ask(k) {
      const q = quiz[k];
      $('.kick').textContent = from(k) ? `Nhập ${from(k)}` : `Câu hỏi cuối buổi ${k - 1}`;
      $('h2').textContent = `Mở khóa buổi ${k}`;
      $('.q').innerHTML = q.q;
      $('.msg').textContent = '';
      $('input').value = ''; $('input').disabled = false; $('[type=submit]').hidden = false;
      $('form').onsubmit = async (ev) => {
        ev.preventDefault();
        const a = $('input').value.trim();
        if (!a) return;
        $('.msg').textContent = 'Đang kiểm tra…';
        const raw = await unwrap(q.wraps, a);
        if (!raw && (await unlockAll(a))) {
          $('input').disabled = true; $('[type=submit]').hidden = true;
          $('.msg').innerHTML = '<b>Đã mở toàn bộ khóa học.</b>';
          return;
        }
        if (!raw) {
          $('.msg').innerHTML = `Chưa đúng. Gợi ý: <a href="${q.href}">${q.hint}</a>`;
          return;
        }
        save(k, raw);
        $('input').disabled = true; $('[type=submit]').hidden = true;
        $('.msg').innerHTML = `<b>Đúng rồi!</b> ${await open(raw, q.explain)}<br><a class="go" href="buoi-${String(k).padStart(2, '0')}.html">Vào buổi ${k} →</a>`;
        render();
      };
      dlg.showModal();
      $('input').focus();
    }

    async function render() {
      // lộ trình: chấm luôn giữ số buổi (tô kín = đã mở); buổi mở cao nhất là "đang học", còn lại khóa
      const links = [...document.querySelectorAll('.path a[href^="buoi-"]')];
      const ks = links.map((a) => Number(a.getAttribute('href').slice(5, 7)));
      const n = ks.filter(isOpen).length, now = Math.max(...ks.filter(isOpen));
      links.forEach((a, idx) => {
        const k = ks[idx], li = a.parentElement, prevOpen = isOpen(k - 1);
        const state = !isOpen(k) ? 'locked' : k === now ? 'now' : 'done';
        li.className = state;
        a.querySelector('.dot').textContent = k;
        a.querySelector('.st').textContent = state === 'locked' ? `🔒 ${!prevOpen ? `Mở buổi ${k - 1} trước` : from(k) ? `Nhập ${from(k)} để mở` : `Trả lời câu hỏi cuối buổi ${k - 1} để mở`}` : state === 'now' ? 'Đang học' : 'Đã mở';
        a.onclick = state === 'locked' ? (ev) => { ev.preventDefault(); if (prevOpen) ask(k); } : null;
      });
      progress(ks, links, n, now);
      for (const li of document.querySelectorAll('aside li[data-buoi]')) {
        const k = Number(li.dataset.buoi);
        const locked = !isOpen(k);
        li.classList.toggle('locked', locked);
        li.querySelector('.lk')?.remove();
        for (const a of li.querySelectorAll('a[href^="tai-lieu"]')) {
          if (locked) { a.tabIndex = -1; a.setAttribute('aria-disabled', 'true'); } else { a.removeAttribute('tabindex'); a.removeAttribute('aria-disabled'); }
        }
        if (locked) li.querySelector('span').insertAdjacentHTML('afterbegin', '<span class="lk" aria-label="Đang khóa">🔒 </span>');
      }
    }

    // thẻ tiến trình: vòng mỗi buổi một đoạn (buổi có gate tô hồng), 4 mốc gate, bước tiếp theo.
    // Buổi mới mở so với lần xem trước thì vòng tô dần từng đoạn, số đếm chạy lên và bắn pháo giấy.
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let shown = null; // số buổi đang hiện trên vòng
    function progress(ks, links, n, now) {
      const T = ks.length, R = 50, C = 2 * Math.PI * R, seg = C / T, gap = 2.6;
      const name = (k) => links[ks.indexOf(k)]?.querySelector('.txt b')?.firstChild?.textContent.trim() || '';
      const gateK = new Set([...document.querySelectorAll('.gates li')].map((li) => Number(li.dataset.k)));
      let before = shown;
      if (before === null) { try { before = Number(localStorage.getItem('tien-trinh')); } catch (e) { before = 0; } before = Number.isFinite(before) && before > 0 && before <= n ? before : 0; }
      const svg = document.querySelector('.ring');
      svg.innerHTML = ks.map((k, i) => `<circle r="${R}" cx="60" cy="60" transform="rotate(-90 60 60)" stroke-dasharray="${seg - gap} ${C - seg + gap}" stroke-dashoffset="${-i * seg}" data-k="${k}" class="${gateK.has(k) ? 'gk' : ''}"><title>Buổi ${k} · ${name(k)}${isOpen(k) ? '' : ' · 🔒'}</title></circle>`).join('');
      const circles = [...svg.querySelectorAll('circle')];
      circles.forEach((c, i) => {
        const k = ks[i];
        c.onclick = () => { if (isOpen(k)) location.href = `buoi-${String(k).padStart(2, '0')}.html`; else if (isOpen(k - 1)) ask(k); };
        if (!isOpen(k)) return;
        const late = !reduce && i >= before;
        if (late) setTimeout(() => c.classList.add('on'), 120 + (i - before) * 90); else c.classList.add('on');
        if (k === now && n < T) c.classList.add('now');
      });
      document.querySelectorAll('.gates li').forEach((li) => li.classList.toggle('on', !!isOpen(Number(li.dataset.k))));
      document.getElementById('so-tong').textContent = `/ ${T} buổi`;
      document.getElementById('tien-trinh').textContent = n === T ? 'Đã mở trọn khóa học 🎓' : `Đã mở ${n}/${T} buổi · ${Math.round((n / T) * 100)}%`;
      // con số chạy từ lần trước lên bây giờ
      const num = document.getElementById('so-mo');
      if (reduce || before === n) num.textContent = n;
      else { const t0 = performance.now(), d = 300 + (n - before) * 90; const step = (t) => { const p = Math.min(1, (t - t0) / d); num.textContent = Math.round(before + (n - before) * p); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
      // bước tiếp theo
      const next = ks.find((k) => !isOpen(k)), tiep = document.getElementById('tiep'), btn = document.getElementById('tiep-btn');
      if (!next) { tiep.textContent = 'Xem lại bất kỳ buổi nào, hoặc tra từ điển khi gặp từ lạ.'; btn.hidden = true; }
      else {
        tiep.innerHTML = `Tiếp theo: <b>Buổi ${next} · ${name(next).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</b>`;
        btn.hidden = !isOpen(next - 1);
        btn.textContent = from(next) ? 'Nhập mã để mở →' : 'Trả lời để mở →';
        btn.onclick = () => ask(next);
      }
      // mở thêm buổi so với lần trước (không tính lần đầu vào trang) thì ăn mừng, sau khi hộp câu hỏi đóng
      if (shown !== null && n > shown && !reduce) { if (dlg.open) dlg.addEventListener('close', burst, { once: true }); else burst(); }
      shown = n;
      try { localStorage.setItem('tien-trinh', n); } catch (e) {}
    }
    function burst() {
      const wrap = document.querySelector('.ring-wrap'), colors = ['var(--blue)', 'var(--pink)', 'var(--teal)', 'var(--green)', '#ffc93c'];
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * 2 * Math.PI + Math.random() * 0.3, dist = 70 + Math.random() * 70;
        const p = Object.assign(document.createElement('i'), { className: 'phao' });
        p.style.cssText = `--x:${Math.cos(a) * dist}px;--y:${Math.sin(a) * dist}px;--r:${Math.random() * 720 - 360}deg;background:${colors[i % colors.length]};animation-delay:${Math.random() * 120}ms`;
        wrap.append(p);
        setTimeout(() => p.remove(), 1700);
      }
    }

    // mã tổng của người dạy: đúng thì lưu chìa khóa của mọi buổi
    async function unlockAll(code) {
      const all = await unwrap(master, code);
      if (!all) return false;
      for (const [n, key] of Object.entries(JSON.parse(atob(all)))) save(n, key);
      await render();
      return true;
    }
    function toast(text) {
      const t = Object.assign(document.createElement('div'), { className: 'toast', textContent: text });
      t.setAttribute('role', 'status');
      document.querySelector('.toast')?.remove();
      document.body.append(t);
      setTimeout(() => t.remove(), 5000);
    }
    // gõ lệnh ngay trên trang chủ, không cần ô nhập: ngừng gõ 0,7 giây thì xét cả chuỗi vừa gõ.
    // Chỉ thử một lần mỗi lần ngừng, vì mỗi lần thử mã tổng tốn một lượt PBKDF2.
    let typed = '', timer;
    addEventListener('keydown', (ev) => {
      if (dlg.open || ev.ctrlKey || ev.metaKey || ev.altKey || ev.key.length !== 1 || ev.target.closest?.('input,textarea')) return;
      typed = (typed + ev.key).slice(-24);
      clearTimeout(timer);
      timer = setTimeout(async () => {
        const code = typed; typed = '';
        if (norm(code) === 'bigsmoke') { // xóa tiến trình (lệnh này không cần giấu)
          try { localStorage.removeItem('mo-khoa'); } catch (e) {}
          await render();
          toast('Đã xóa toàn bộ tiến trình');
        } else if (norm(code).length >= 4 && (await unlockAll(code))) toast('🎉 Đã mở toàn bộ khóa học');
      }, 700);
    });

    await render();
    const m = location.hash.match(/^#mo-khoa-(\d+)$/);
    if (m && quiz[m[1]] && !isOpen(+m[1]) && isOpen(m[1] - 1)) ask(+m[1]);
  }

  // trang tai-lieu.html: nội dung một tài liệu của buổi k; buổi đó còn khóa thì trả về null.
  // Không có khoa/index.json (bản slides/ hoặc LOCK = false) thì tài liệu nằm dạng thường trong tai-lieu/.
  async function doc(k, name) {
    let quiz = {};
    try { ({ buoi: quiz } = await (await fetch('khoa/index.json', { cache: 'no-cache' })).json()); } catch (e) { /* không khóa */ }
    if (quiz[k]?.docs) {
      const raw = load()[k];
      if (!raw) return null;
      try { return JSON.parse(await open(raw, await (await fetch(`khoa/tai-lieu-${k}.json`, { cache: 'no-cache' })).json()))[name] ?? null; }
      catch (e) { forget(k); return null; } // chìa khóa cũ không còn khớp
    }
    const r = await fetch(`tai-lieu/${name}`, { cache: 'no-cache' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.text();
  }

  return { slide, index, doc, unwrap, open }; // unwrap, open: build-public.mjs dùng để tự kiểm đáp án
})();
