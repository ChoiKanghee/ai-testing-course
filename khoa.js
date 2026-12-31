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
      document.getElementById('tien-trinh').textContent = `Tiến trình: đã mở ${n}/${ks.length} buổi`;
      document.querySelector('.segs').style.gridTemplateColumns = `repeat(${ks.length},1fr)`;
    document.querySelector('.segs').innerHTML = ks.map((k) => `<i class="${isOpen(k) ? 'on' : ''}"></i>`).join('');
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
