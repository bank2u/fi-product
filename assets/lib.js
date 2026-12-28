/* Shared helpers for every page of the product library. */
window.Lib = (() => {
  const PAGES = [
    { id: 'tvm', pre: [], file: 'tvm.html', g: 0, name: 'ดอกเบี้ยและมูลค่าเงินตามเวลา', blurb: 'เงินวันนี้กับเงินวันหน้ามีค่าไม่เท่ากัน' },
    { id: 'stock', pre: [], file: 'stock.html', g: 0, name: 'หุ้นและปันผล', blurb: 'ความเป็นเจ้าของ กำไร และความเสี่ยงของราคา' },
    { id: 'bond', pre: ['tvm'], file: 'bond.html', g: 0, name: 'พันธบัตรและหุ้นกู้', blurb: 'ราคา yield และ duration' },
    { id: 'fund', pre: ['stock', 'bond'], file: 'fund.html', g: 0, name: 'กองทุนรวม', blurb: 'NAV ค่าธรรมเนียม feeder fund และ unit-linked' },
    { id: 'fx', pre: [], file: 'fx.html', g: 0, name: 'อัตราแลกเปลี่ยน', blurb: 'ค่าเงินบาทกระทบเงินลงทุนต่างประเทศอย่างไร' },
    { id: 'forward', pre: ['tvm'], file: 'forward.html', g: 1, name: 'Forward และ Futures', blurb: 'ล็อกราคาวันนี้ ส่งมอบวันหน้า' },
    { id: 'option', pre: ['stock'], file: 'option.html', g: 1, name: 'Option', blurb: 'สิทธิ ไม่ใช่ภาระ และราคาของสิทธินั้น' },
    { id: 'swap', pre: ['bond'], file: 'swap.html', g: 1, name: 'Swap', blurb: 'แลกกระแสเงินสดสองชุดระหว่างกัน' },
    { id: 'etf', pre: ['fund'], file: 'etf.html', g: 2, name: 'ETF', blurb: 'กองทุนที่ซื้อขายเหมือนหุ้น' },
    { id: 'dr', pre: ['stock', 'fx'], file: 'dr.html', g: 2, name: 'DR / DRx', blurb: 'หุ้นต่างประเทศในรูปเงินบาท' },
    { id: 'dw', pre: ['option'], file: 'dw.html', g: 2, name: 'DW', blurb: 'Option ที่ broker เป็นผู้ออก' },
    { id: 'tfex', pre: ['forward'], file: 'tfex.html', g: 2, name: 'SET50 Futures', blurb: 'Margin, mark-to-market และการ hedge พอร์ต' },
    { id: 'fxfwd', pre: ['fx', 'forward'], file: 'fxfwd.html', g: 3, name: 'FX Forward และ FX Swap', blurb: 'เครื่องมือ hedge ค่าเงินของผู้นำเข้าส่งออก' },
    { id: 'irs', pre: ['swap', 'bond'], file: 'irs.html', g: 3, name: 'Interest Rate Swap', blurb: 'เปลี่ยนดอกเบี้ยลอยตัวเป็นคงที่' },
    { id: 'autocall', pre: ['option', 'bond'], file: 'autocallable.html', g: 3, name: 'Autocallable note', blurb: 'coupon สูงแลกกับการขาย put' },
    { id: 'ppn', pre: ['bond', 'option'], file: 'ppn.html', g: 3, name: 'Principal Protected Note', blurb: 'พันธบัตร + call option' },
    { id: 'perp', pre: ['bond'], file: 'perp.html', g: 3, name: 'Perpetual bond', blurb: 'หุ้นกู้ไม่มีวันครบกำหนด' }
  ];
  const READY = new Set(['autocall', 'option', 'tvm', 'stock', 'bond', 'fund', 'fx', 'forward', 'swap', 'etf', 'dr', 'dw', 'tfex', 'fxfwd', 'irs', 'ppn', 'perp']);
  const GROUPS = [
    ['ระดับ 1 · พื้นฐาน', 'ภาษากลางที่ทุก product ใช้'],
    ['ระดับ 2 · Building blocks', 'ชิ้นส่วนที่นำไปประกอบเป็น product'],
    ['ระดับ 3 · ซื้อขายในตลาด', 'เข้าถึงผ่านแอปหุ้นหรือ TFEX'],
    ['ระดับ 4 · ธนาคารและ wealth', 'OTC และ structured note']
  ];
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- reading progress (localStorage, optional) ---------- */
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem('fl.' + k)); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('fl.' + k, JSON.stringify(v)); } catch (e) { /* storage blocked: progress just isn't kept */ } }
  };
  const readSet = () => new Set(store.get('read', []));
  const markRead = id => { const r = readSet(); if (!r.has(id)) { r.add(id); store.set('read', [...r]); } };
  const CHECK = '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- inline glossary: terms in dl.gl become tappable where they appear in labels ---------- */
  let TERMS = null;
  function terms() {
    if (TERMS) return TERMS;
    TERMS = [];
    document.querySelectorAll('dl.gl > div').forEach(d => {
      const t = d.querySelector('dt'), dd = d.querySelector('dd'); if (!t || !dd) return;
      const full = t.textContent.trim(), keys = new Set();
      full.split(/\s*[()/]\s*/).forEach(k => { k = k.trim(); if (k.length >= 2) keys.add(k); });
      keys.forEach(k => TERMS.push({ k, full, def: dd.textContent.trim() }));
    });
    TERMS.sort((a, b) => b.k.length - a.k.length);
    return TERMS;
  }
  function findTerm(text) {
    for (const t of terms()) {
      const latin = /^[A-Za-z0-9 .\-]+$/.test(t.k);
      if (latin) {
        const re = new RegExp('(^|[^A-Za-z])(' + t.k.replace(/[.\-]/g, '\\$&') + ')(?![A-Za-z])', t.k.length <= 3 ? '' : 'i');
        const m = re.exec(text); if (m) return { t, at: m.index + m[1].length, len: m[2].length };
      } else { const i = text.indexOf(t.k); if (i >= 0) return { t, at: i, len: t.k.length }; }
    }
    return null;
  }
  function linkify(root) {
    if (!root || !terms().length) return;
    const els = root.matches && root.matches('.f label, .kv small, .stats small, table.t th') ? [root] : root.querySelectorAll('.f label, .kv small, .stats small, table.t th');
    els.forEach(el => {
      if (el.querySelector('.term')) return;
      if (el.tagName === 'LABEL') { // keep label text in one flex item so the term stays inline
        const sp = document.createElement('span');
        for (const n of [...el.childNodes]) { if (n.nodeType === 1 && n.matches('output, input, .num')) break; sp.appendChild(n); }
        el.insertBefore(sp, el.firstChild); el = sp;
      }
      for (const n of [...el.childNodes]) {
        if (n.nodeType !== 3) continue;
        const hit = findTerm(n.nodeValue); if (!hit) continue;
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'term'; b.textContent = n.nodeValue.substr(hit.at, hit.len);
        b.dataset.full = hit.t.full; b.dataset.def = hit.t.def; b.setAttribute('aria-expanded', 'false');
        const after = n.splitText(hit.at); after.nodeValue = after.nodeValue.slice(hit.len);
        el.insertBefore(b, after); break;
      }
    });
  }
  function tipSetup() {
    if (document.getElementById('tip')) return;
    const tip = document.createElement('div'); tip.id = 'tip'; tip.setAttribute('role', 'status'); tip.hidden = true; document.body.appendChild(tip);
    let cur = null;
    const close = () => { if (cur) cur.setAttribute('aria-expanded', 'false'); cur = null; tip.hidden = true; };
    document.addEventListener('click', e => {
      const b = e.target.closest('.term');
      if (!b) { if (!e.target.closest('#tip')) close(); return; }
      e.preventDefault(); e.stopPropagation();
      if (cur === b) { close(); return; }
      close(); cur = b; b.setAttribute('aria-expanded', 'true');
      tip.innerHTML = `<b>${esc(b.dataset.full)}</b><span>${esc(b.dataset.def)}</span><a href="#check">คำศัพท์ทั้งหมด</a>`;
      tip.hidden = false;
      const r = b.getBoundingClientRect(), w = Math.min(300, innerWidth - 24);
      tip.style.width = w + 'px';
      tip.style.left = Math.max(12, Math.min(r.left, innerWidth - w - 12)) + scrollX + 'px';
      tip.style.top = r.bottom + scrollY + 8 + 'px';
    }, true);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && cur) { const b = cur; close(); b.focus(); } });
  }

  /* ---------- formatting ---------- */
  const fmt = (x, d = 1) => (isFinite(x) ? x : 0).toLocaleString('th-TH', { minimumFractionDigits: d, maximumFractionDigits: d });
  const pct = (x, d = 1) => fmt(x * 100, d) + '%';
  const sgn = (x, d = 2) => (x > 0 ? '+' : x < 0 ? '−' : '') + fmt(Math.abs(x), d);

  /* ---------- math ---------- */
  function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function gauss(u) { let spare = null; return () => { if (spare !== null) { const v = spare; spare = null; return v; } let a, b, s; do { a = u() * 2 - 1; b = u() * 2 - 1; s = a * a + b * b; } while (s >= 1 || s === 0); const m = Math.sqrt(-2 * Math.log(s) / s); spare = b * m; return a * m; }; }
  // Normal CDF, Abramowitz-Stegun 7.1.26 on erf (abs error < 1.5e-7)
  function N(x) { const z = Math.abs(x) / Math.SQRT2, t = 1 / (1 + 0.3275911 * z); const e = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z); return x >= 0 ? 0.5 * (1 + e) : 0.5 * (1 - e); }
  const npdf = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  /* Black-Scholes-Merton. S spot, K strike, T years, r and q continuous rates, v vol (decimals). */
  function bs(type, S, K, T, r, q, v) {
    if (T <= 0 || v <= 0) {
      const iv = type === 'call' ? Math.max(S - K, 0) : Math.max(K - S, 0);
      return { price: iv, delta: type === 'call' ? (S > K ? 1 : 0) : (S < K ? -1 : 0), gamma: 0, vega: 0, theta: 0 };
    }
    const sq = v * Math.sqrt(T), d1 = (Math.log(S / K) + (r - q + v * v / 2) * T) / sq, d2 = d1 - sq;
    const dq = Math.exp(-q * T), dr = Math.exp(-r * T);
    const call = type === 'call';
    const price = call ? S * dq * N(d1) - K * dr * N(d2) : K * dr * N(-d2) - S * dq * N(-d1);
    const delta = call ? dq * N(d1) : dq * (N(d1) - 1);
    const gamma = dq * npdf(d1) / (S * sq);
    const vega = S * dq * npdf(d1) * Math.sqrt(T) / 100; // per 1 vol point
    const th = -S * dq * npdf(d1) * v / (2 * Math.sqrt(T));
    const theta = (call ? th - r * K * dr * N(d2) + q * S * dq * N(d1) : th + r * K * dr * N(-d2) - q * S * dq * N(-d1)) / 365; // per calendar day
    return { price, delta, gamma, vega, theta, d1, d2 };
  }

  /* ---------- form binding ---------- */
  // Every input/select with an id inside the form is a parameter. <output id="{id}v"> shows its value + data-unit.
  // Values that differ from the defaults are mirrored into the URL (?id=value) so a scenario survives reload and can be shared.
  const URLQ = new URLSearchParams(typeof location === 'undefined' ? '' : location.search);
  const syncURL = () => { try { const q = URLQ.toString(); history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + location.hash); } catch (e) { /* sandboxed: keep state in memory only */ } };
  function form(formId, onChange, delay = 40) {
    const f = $(formId), els = [...f.querySelectorAll('input[id],select[id]')];
    const defaults = Object.fromEntries(els.map(e => [e.id, e.value]));
    for (const e of els) if (URLQ.has(e.id)) {
      const v = URLQ.get(e.id);
      if (e.tagName === 'SELECT' ? [...e.options].some(o => o.value === v) : isFinite(+v)) e.value = v;
    }
    const read = () => Object.fromEntries(els.map(e => [e.id, e.type === 'range' || e.type === 'number' || /^-?[\d.]+$/.test(e.value) ? +e.value : e.value]));
    const show = e => (e.dataset.sign && +e.value > 0 ? '+' : '') + (e.dataset.d ? fmt(+e.value, +e.dataset.d) : e.value) + (e.dataset.unit || '');
    const label = () => {
      for (const e of els) {
        const o = $(e.id + 'v'); if (o && !o.hidden) o.textContent = show(e);
        f.querySelectorAll(`[data-for="${e.id}"] button`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === e.value));
      }
    };
    const remember = () => { for (const e of els) { if (e.value === defaults[e.id]) URLQ.delete(e.id); else URLQ.set(e.id, e.value); } syncURL(); };
    let t = 0;
    const fire = () => { label(); clearTimeout(t); t = setTimeout(() => { remember(); onChange(read()); }, delay); };
    f.addEventListener('input', e => { if (!e.target.classList.contains('num')) fire(); });
    f.addEventListener('change', e => { if (!e.target.classList.contains('num')) fire(); });
    f.addEventListener('submit', e => e.preventDefault());
    f.querySelectorAll('[data-for] button').forEach(b => b.addEventListener('click', () => {
      const e = $(b.closest('[data-for]').dataset.for); e.value = b.dataset.v; e.dispatchEvent(new Event('input', { bubbles: true }));
    }));
    // Type an exact value: the slider's readout becomes an editable field on tap or Enter.
    for (const e of els) {
      const o = $(e.id + 'v'); if (!o || e.type !== 'range') continue;
      const name = (o.closest('label') || {}).firstChild?.textContent?.trim() || e.id;
      o.tabIndex = 0; o.setAttribute('role', 'button'); o.classList.add('editable');
      o.setAttribute('aria-label', name + ' แตะเพื่อพิมพ์ค่า');
      const edit = ev => {
        ev.preventDefault(); ev.stopPropagation();
        const n = document.createElement('input');
        Object.assign(n, { type: 'number', className: 'num', min: e.min, max: e.max, step: e.step, value: e.value });
        n.setAttribute('inputmode', 'decimal'); n.setAttribute('aria-label', name + (e.dataset.unit ? ' (' + e.dataset.unit.trim() + ')' : ''));
        o.hidden = true; o.after(n); n.focus(); n.select();
        let done = false;
        const finish = ok => {
          if (done) return; done = true;
          if (ok && n.value !== '' && isFinite(+n.value)) {
            const lo = +e.min, hi = +e.max, st = +e.step || 1;
            let v = Math.min(hi, Math.max(lo, +n.value)); v = lo + Math.round((v - lo) / st) * st;
            e.value = +v.toFixed(6); e.dispatchEvent(new Event('input', { bubbles: true }));
          }
          n.remove(); o.hidden = false; label(); o.focus();
        };
        n.addEventListener('keydown', k => { if (k.key === 'Enter') { k.preventDefault(); finish(true); } if (k.key === 'Escape') { k.preventDefault(); k.stopPropagation(); finish(false); } });
        n.addEventListener('blur', () => finish(true));
      };
      o.addEventListener('click', edit);
      o.addEventListener('keydown', k => { if (k.key === 'Enter' || k.key === ' ') edit(k); });
    }
    const rs = f.querySelector('[data-reset]');
    if (rs) {
      rs.addEventListener('click', () => { for (const e of els) e.value = defaults[e.id]; fire(); });
      const cp = document.createElement('button'); cp.type = 'button'; cp.className = 'copy'; cp.textContent = 'คัดลอกลิงก์';
      cp.title = 'คัดลอกลิงก์ที่จำค่าที่ตั้งไว้ตอนนี้';
      cp.addEventListener('click', async () => {
        remember(); let ok = false;
        try { await navigator.clipboard.writeText(location.href); ok = true; } catch (e) {
          const ta = document.createElement('textarea'); ta.value = location.href; document.body.appendChild(ta); ta.select();
          try { ok = document.execCommand('copy'); } catch (x) { ok = false; } ta.remove();
        }
        cp.textContent = ok ? 'คัดลอกแล้ว' : 'คัดลอกไม่ได้'; setTimeout(() => { cp.textContent = 'คัดลอกลิงก์'; }, 1800);
      });
      const wrap = document.createElement('span'); wrap.className = 'hdb'; rs.replaceWith(wrap); wrap.append(cp, rs);
    }
    // Secondary sliders live in <details class="adv">; open it when a shared link changed one of them.
    f.querySelectorAll('details.adv').forEach(d => { if ([...d.querySelectorAll('input[id],select[id]')].some(e => e.value !== defaults[e.id])) d.open = true; });
    label();
    // set({id: value}): move controls to a scenario, everything not named goes back to its default.
    const set = vals => { for (const e of els) e.value = e.id in vals ? String(vals[e.id]) : defaults[e.id]; fire(); };
    return { read, fire, set, now: () => { label(); onChange(read()); } };
  }

  /* ---------- predict, then see: scenario cards above a lab ----------
     list = [{t: chip label, q: question, o: [options], a: index of the right option, v: {control: value}, why: explanation}]
     apply(v) moves the lab to the scenario. The lab only changes after the reader commits to a guess. */
  function scenes(host, list, apply) {
    const el = typeof host === 'string' ? $(host) : host; if (!el || !list.length) return;
    el.classList.add('scn');
    el.innerHTML = `<div class="scn-hd"><b>ลองทายก่อน</b><span>เลือกสถานการณ์ ตอบในใจหรือกดตอบ แล้วดูผลในห้องทดลอง</span></div>
      <div class="scn-list" role="group" aria-label="สถานการณ์ให้ลองทาย">${list.map((s, i) => `<button type="button" data-i="${i}" aria-pressed="false"><small>${i + 1}</small>${esc(s.t)}</button>`).join('')}</div>
      <div class="scn-card" hidden></div>`;
    const card = el.querySelector('.scn-card'), chips = [...el.querySelectorAll('.scn-list button')];
    const open = i => {
      const s = list[i];
      chips.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
      card.hidden = false;
      card.innerHTML = `<p class="scn-q">${esc(s.q)}</p><div class="scn-o">${s.o.map((o, j) => `<button type="button" data-j="${j}">${esc(o)}</button>`).join('')}</div>
        <button type="button" class="scn-skip">ไม่ทาย ดูผลเลย</button><div class="scn-why" role="status" hidden></div>`;
      const opts = [...card.querySelectorAll('.scn-o button')], why = card.querySelector('.scn-why'), skip = card.querySelector('.scn-skip');
      const reveal = j => {
        opts.forEach((b, k) => { b.disabled = true; b.classList.toggle('ok', k === s.a); b.classList.toggle('no', k === j && j !== s.a); if (k === j) b.setAttribute('aria-pressed', 'true'); });
        skip.hidden = true;
        const head = j == null ? 'คำตอบ' : j === s.a ? 'ถูกต้อง' : 'ยังไม่ใช่';
        why.innerHTML = `<b class="${j == null ? '' : j === s.a ? 'ok' : 'no'}">${head}: ${esc(s.o[s.a])}</b><span>${esc(s.why)}</span><small>ห้องทดลองตั้งค่าตามสถานการณ์นี้แล้ว ลองเลื่อนต่อเองได้</small>`;
        why.hidden = false;
        apply(s.v);
      };
      opts.forEach((b, j) => b.addEventListener('click', () => reveal(j)));
      skip.addEventListener('click', () => reveal(null));
    };
    chips.forEach((b, i) => b.addEventListener('click', () => open(i)));
  }

  /* ---------- step-through player: replay a process one step at a time ----------
     o = {n, min, unit, ms, at(i, all)}: draw step i, or everything when all is true.
     Returns {reset(n)}: call it whenever the lab is rebuilt; it goes back to showing everything. */
  function player(host, o) {
    const el = typeof host === 'string' ? $(host) : host;
    const unit = o.unit || 'ขั้น', min = o.min == null ? 1 : o.min;
    let n = o.n, i = n, all = true, tm = 0;
    el.classList.add('player');
    el.innerHTML = `<button type="button" class="pri" data-a="play" aria-pressed="false">เล่นทีละ${unit}</button><button type="button" data-a="prev">ย้อน</button><button type="button" data-a="next">ถัดไป</button><button type="button" data-a="all">ดูทั้งหมด</button><span class="pos"></span>`;
    const btn = a => el.querySelector(`[data-a="${a}"]`), pos = el.querySelector('.pos');
    const ui = () => {
      pos.textContent = all ? `ทั้งหมด ${n} ${unit}` : `${unit}ที่ ${i} จาก ${n}`;
      btn('prev').disabled = !all && i <= min; btn('next').disabled = !all && i >= n; btn('all').disabled = all;
      btn('play').textContent = tm ? 'หยุด' : !all && i < n ? 'เล่นต่อ' : `เล่นทีละ${unit}`; btn('play').setAttribute('aria-pressed', !!tm);
    };
    const stop = () => { clearInterval(tm); tm = 0; ui(); };
    const go = (k, a = false) => { all = a; i = a ? n : Math.max(min, Math.min(n, k)); ui(); o.at(i, all); };
    btn('play').addEventListener('click', () => {
      if (tm) { stop(); return; }
      if (all || i >= n) go(min);
      tm = setInterval(() => { if (i >= n) { stop(); return; } go(i + 1); if (i >= n) stop(); }, o.ms || 500); ui();
    });
    btn('prev').addEventListener('click', () => { stop(); go(all ? n - 1 : i - 1); });
    btn('next').addEventListener('click', () => { stop(); go(all ? min : i + 1); });
    btn('all').addEventListener('click', () => { stop(); go(n, true); });
    const reset = m => { clearInterval(tm); tm = 0; n = m; i = n; all = true; ui(); };
    reset(n);
    return { reset, stop, get i() { return i; }, get all() { return all; } };
  }

  /* ---------- small renderers ---------- */
  function rows(el, items, max) {
    el.innerHTML = items.map(r => `<div class="row${r.sep ? ' sep' : ''}"><span>${r.l}</span><div class="bar"><i class="${r.cls || ''}" style="width:${Math.max(0, Math.min(100, r.v / max * 100))}%"></i></div><em>${r.t}</em></div>`).join('');
  }
  const stats = (el, arr) => { el.innerHTML = arr.map(s => `<div class="${s[2] || ''}"><small>${s[0]}</small><b>${s[1]}</b></div>`).join(''); linkify(el); };

  /* ---------- line chart (SVG, drawn at its own width) ----------
     o = {x:[min,max], y:[min,max], xfmt, yfmt, xstep, ystep,
          bands:[{y0,y1,fill}], hl:[{y,color,dash,label,below}], vl:[{x,color,dash,label}],
          series:[{pts:[[x,y]..], color, w, dash, op}], dots:[{x,y,color,r}], zero:true} */
  function chart(svg, o) {
    const W = svg.clientWidth || 600, H = svg.clientHeight || 300, L = o.L || 46, R = 10, T = 10, B = 26;
    const [x0, x1] = o.x, [y0, y1] = o.y;
    const X = v => L + (W - L - R) * (v - x0) / (x1 - x0), Y = v => T + (H - T - B) * (1 - (v - y0) / (y1 - y0));
    const nice = (span, px) => { const raw = span / Math.max(2, px); const p = 10 ** Math.floor(Math.log10(raw)); return [1, 2, 5, 10].map(m => m * p).find(s => s >= raw); };
    const xs = o.xstep || nice(x1 - x0, (W - L - R) / 70), ys = o.ystep || nice(y1 - y0, (H - T - B) / 44);
    const xf = o.xfmt || (v => fmt(v, xs < 1 ? 1 : 0)), yf = o.yfmt || (v => fmt(v, ys < 1 ? 1 : 0));
    let h = '';
    for (const b of o.bands || []) { const a = Y(Math.min(y1, Math.max(b.y0, b.y1))), c = Y(Math.max(y0, Math.min(b.y0, b.y1))); if (c > a) h += `<rect x="${L}" y="${a}" width="${W - L - R}" height="${c - a}" fill="${b.fill}" opacity="${b.op || .8}"/>`; }
    for (let v = Math.ceil(y0 / ys) * ys; v <= y1 + 1e-9; v += ys) h += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--rule)"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" fill="var(--mute)">${yf(v)}</text>`;
    let last = -1e9;
    for (let v = Math.ceil(x0 / xs) * xs; v <= x1 + 1e-9; v += xs) { const px = X(v); if (px - last < 40) continue; last = px; h += `<text x="${px}" y="${H - 7}" text-anchor="${px > W - 30 ? 'end' : 'middle'}" fill="var(--mute)">${xf(v)}</text>`; }
    if (o.zero && y0 < 0 && y1 > 0) h += `<line x1="${L}" x2="${W - R}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--mute)" stroke-width="1.2"/>`;
    (o.vl || []).forEach((v, i) => { h += `<line x1="${X(v.x)}" x2="${X(v.x)}" y1="${T}" y2="${H - B}" stroke="${v.color || 'var(--mute)'}" stroke-dasharray="${v.dash || '3 4'}" stroke-width="1.5"/>` + (v.label ? `<text x="${X(v.x) + (X(v.x) > W - 120 ? -6 : 6)}" y="${T + 14 + i * 17}" text-anchor="${X(v.x) > W - 120 ? 'end' : 'start'}" fill="${v.color || 'var(--mute)'}" font-weight="600">${v.label}</text>` : '') });
    const clipY = v => Math.max(T, Math.min(H - B, Y(v)));
    for (const s of o.series || []) h += `<path d="${s.pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + clipY(p[1]).toFixed(1)).join('')}" fill="none" stroke="${s.color || 'var(--ink)'}" stroke-width="${s.w || 2}" stroke-dasharray="${s.dash || ''}" opacity="${s.op || 1}" stroke-linejoin="round"/>`;
    for (const l of o.hl || []) h += `<line x1="${L}" x2="${W - R}" y1="${Y(l.y)}" y2="${Y(l.y)}" stroke="${l.color}" stroke-width="2" stroke-dasharray="${l.dash || ''}"/>` + (l.label ? `<text x="${W - R - 4}" y="${Y(l.y) + (l.below ? 16 : -6)}" text-anchor="end" fill="${l.color}" font-weight="700">${l.label}</text>` : '');
    for (const d of o.dots || []) h += `<circle cx="${X(d.x)}" cy="${clipY(d.y)}" r="${d.r || 6}" fill="${d.color || 'var(--ink)'}" stroke="var(--bg)" stroke-width="2.5"/>`;
    svg.innerHTML = h;
    svg._g = { o, X, Y, clipY, W, H, L, R, T, B, xf, yf };
    readoutBind(svg);
    if (svg._rv != null) readout(svg, svg._rv);
    summary(svg);
  }

  /* ---------- chart readout: pointer, touch-drag or arrow keys show exact values at one x ---------- */
  const lines = o => (o.series || []).filter(s => (s.op || 1) >= .9 && s.pts.length >= 2).slice(-4);
  function yAt(pts, v) {
    let best = null, bd = Infinity;
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, ya] = pts[i], [b, yb] = pts[i + 1];
      if (b > a && v >= a && v <= b) return ya + (yb - ya) * (v - a) / (b - a);
    }
    for (const p of pts) { const d = Math.abs(p[0] - v); if (d < bd) { bd = d; best = p[1]; } }
    return best;
  }
  function readout(svg, v) {
    const g = svg._g; if (!g) return;
    const { o, X, clipY, W, H, T, B, xf, yf } = g, [x0, x1] = o.x;
    v = Math.min(x1, Math.max(x0, v)); svg._rv = v;
    svg.querySelector('.ro')?.remove();
    const px = X(v), ls = lines(o), vals = ls.map(s => [s, yAt(s.pts, v)]).filter(a => a[1] != null && isFinite(a[1]));
    const NS = 'http://www.w3.org/2000/svg', gr = document.createElementNS(NS, 'g'); gr.setAttribute('class', 'ro');
    let h = `<line x1="${px}" x2="${px}" y1="${T}" y2="${H - B}" stroke="var(--ink)" stroke-width="1" opacity=".55"/>`;
    for (const [s, y] of vals) h += `<circle cx="${px}" cy="${clipY(y)}" r="4.5" fill="${s.color || 'var(--ink)'}" stroke="var(--bg)" stroke-width="2"/>`;
    h += `<rect class="rob" rx="8" fill="var(--bg)" stroke="var(--rule)"/><text class="rot" x="0" y="0"><tspan font-weight="700" x="0" dy="0">${esc(xf(v))}</tspan>${vals.map(([s, y]) => `<tspan x="14" dy="17">${esc(yf(y))}</tspan>`).join('')}</text>`;
    vals.forEach(([s], i) => { h += `<rect class="rsw" width="8" height="8" rx="2" fill="${s.color || 'var(--ink)'}" data-i="${i}"/>`; });
    gr.innerHTML = h; svg.appendChild(gr);
    const tx = gr.querySelector('.rot'), bb = tx.getBBox(), bw = bb.width + 20, bh = bb.height + 12;
    const left = px + 12 + bw > W - 6 ? px - 12 - bw : px + 12, top = T + 4;
    tx.setAttribute('transform', `translate(${left + 10},${top + 18})`);
    tx.querySelectorAll('tspan').forEach((t, i) => { if (i) t.setAttribute('x', 14); });
    const r = gr.querySelector('.rob'); r.setAttribute('x', left); r.setAttribute('y', top); r.setAttribute('width', bw); r.setAttribute('height', bh);
    gr.querySelectorAll('.rsw').forEach((q, i) => { q.setAttribute('x', left + 10); q.setAttribute('y', top + 18 + 17 * (i + 1) - 8); });
  }
  function readoutBind(svg) {
    if (svg._bound) return; svg._bound = true;
    svg.tabIndex = 0;
    const hide = () => { svg._rv = null; svg.querySelector('.ro')?.remove(); };
    const at = e => { const g = svg._g; if (!g) return; const r = svg.getBoundingClientRect(), [x0, x1] = g.o.x; readout(svg, x0 + (e.clientX - r.left - g.L) / (g.W - g.L - g.R) * (x1 - x0)); };
    svg.addEventListener('pointermove', at);
    svg.addEventListener('pointerdown', at);
    svg.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hide(); });
    svg.addEventListener('blur', hide);
    svg.addEventListener('focus', () => { const g = svg._g; if (g && svg._rv == null) readout(svg, ((g.o.dots || [])[0] || {}).x ?? (g.o.x[0] + g.o.x[1]) / 2); });
    svg.addEventListener('keydown', e => {
      const g = svg._g; if (!g) return; const st = (g.o.x[1] - g.o.x[0]) / 40;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); readout(svg, (svg._rv ?? g.o.x[0]) + (e.key === 'ArrowRight' ? st : -st)); }
      if (e.key === 'Escape') hide();
    });
  }
  // Text alternative for screen readers, rebuilt on every draw.
  function summary(svg) {
    const g = svg._g; let p = svg.nextElementSibling;
    if (!p || !p.classList.contains('sr')) { p = document.createElement('p'); p.className = 'sr'; p.id = (svg.id || 'chart') + '-sum'; svg.after(p); svg.setAttribute('aria-describedby', p.id); }
    const { o, xf, yf } = g, parts = [`แกนนอนจาก ${xf(o.x[0])} ถึง ${xf(o.x[1])}`];
    lines(o).forEach((s, i) => { const ys = s.pts.map(q => q[1]); parts.push(`${s.name || 'เส้นที่ ' + (i + 1)}: เริ่ม ${yf(ys[0])} จบ ${yf(ys[ys.length - 1])} ต่ำสุด ${yf(Math.min(...ys))} สูงสุด ${yf(Math.max(...ys))}`); });
    (o.dots || []).slice(0, 2).forEach(d => parts.push(`จุดที่เลือก ${xf(d.x)} ค่า ${yf(d.y)}`));
    p.textContent = parts.join('. ') + '. ใช้ปุ่มลูกศรซ้ายขวาบนกราฟเพื่ออ่านค่าแต่ละจุด';
  }

  /* ---------- page chrome ---------- */
  function chrome(current) {
    const top = $('top');
    if (top) {
      const me = PAGES.find(p => p.id === current);
      const crumb = me ? `${GROUPS[me.g][0]} › ${me.name}` : 'ระดับ 1 ถึง 4';
      const link = p => READY.has(p.id)
        ? `<a href="${p.file}"${p.id === current ? ' class="on" aria-current="page"' : ''}>${p.name}${p.id === current ? ' <small>หน้านี้</small>' : ''}</a>`
        : `<a aria-disabled="true">${p.name} <small>เร็วๆ นี้</small></a>`;
      top.innerHTML = `<a class="brand" href="index.html">ห้องสมุด Product</a><span class="crumb">${crumb}</span>
        <details class="menu" id="menu"><summary>ทุก product</summary><div class="sheet">${GROUPS.map((g, i) => `<div><h4>${g[0]}</h4><p>${g[1]}</p>${PAGES.filter(p => p.g === i).map(link).join('')}</div>`).join('')}</div></details>`;
      document.addEventListener('click', e => { const m = $('menu'); if (m && !m.contains(e.target)) m.open = false; });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('menu')) $('menu').open = false; });
    }
    const pn = $('pn');
    if (pn && current) {
      const i = PAGES.findIndex(p => p.id === current), ready = PAGES.filter(p => READY.has(p.id));
      const prev = [...PAGES.slice(0, i)].reverse().find(p => READY.has(p.id)), next = PAGES.slice(i + 1).find(p => READY.has(p.id));
      pn.innerHTML = (prev ? `<a href="${prev.file}"><small>ก่อนหน้า</small><b>${prev.name}</b></a>` : `<a href="index.html"><small>กลับไป</small><b>หน้าห้องสมุด</b></a>`) +
        (next ? `<a href="${next.file}" class="nx"><small>ถัดไป</small><b>${next.name}</b></a>` : `<a href="index.html" class="nx"><small>ดูทั้งหมด</small><b>หน้าห้องสมุด</b></a>`);
      void ready;
    }
    const links = [...document.querySelectorAll('#secnav a')];
    if (links.length) {
      const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id)); }, { rootMargin: '-30% 0px -60% 0px' });
      links.forEach(a => { const s = document.querySelector(a.hash); if (s) io.observe(s); });
    }
    // Prerequisite chip links to the pages it names; read ones carry a check.
    const me = PAGES.find(p => p.id === current);
    if (me) {
      store.set('last', current);
      const chip = [...document.querySelectorAll('.chips span')].find(c => c.textContent.includes('ควรรู้ก่อน'));
      if (chip && me.pre.length) {
        const r = readSet();
        chip.innerHTML = 'ควรรู้ก่อน ' + me.pre.map(id => { const p = PAGES.find(q => q.id === id); return `<a href="${p.file}">${r.has(id) ? CHECK : ''}${p.name}</a>`; }).join(' ');
      }
      const end = $('check');
      if (end) new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)) { markRead(current); io.disconnect(); } }).observe(end);
    }
    const ft = document.querySelector('body > footer'); if (ft) ft.classList.add('deep');
    document.querySelectorAll('#why .cols h3').forEach(h => {
      if (h.querySelector('.who')) return;
      const t = h.textContent, i = t.indexOf(': ');
      if (i > 0 && i < 24) h.innerHTML = `<span class="who">${esc(t.slice(0, i))}</span>${esc(t.slice(i + 2))}`;
      else if (t.length < 24) { h.classList.add('solo'); h.innerHTML = `<span class="who">${esc(t)}</span>`; }
    });
    linkify(document); tipSetup();
    document.querySelectorAll('[role=tablist]').forEach(tl => {
      const tabs = [...tl.querySelectorAll('[role=tab]')];
      const pick = t => tabs.forEach(b => { const on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $(b.getAttribute('aria-controls')).hidden = !on; });
      tabs.forEach((b, i) => { b.addEventListener('click', () => pick(b)); b.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const t = tabs[(i + d + tabs.length) % tabs.length]; pick(t); t.focus(); } }); });
    });
  }

  return { PAGES, READY, GROUPS, $, esc, fmt, pct, sgn, rng, gauss, N, npdf, bs, form, scenes, player, rows, stats, chart, chrome, readSet, store, CHECK };
})();
