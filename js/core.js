// Lõi dùng chung cho cả index.html (dashboard) và race.html (trang 1 giải):
// tiện ích ngày/giờ, store an toàn, pháo hoa canvas, toast.
window.Core = (function (I18n) {
  'use strict';

  /* ================= tiện ích ================= */
  // Ngôn ngữ chỉ đổi khi tải lại trang (js/i18n.js), nên chốt một lần ở đây.
  var EN = !!(I18n && I18n.isEn());
  var WD = EN ? ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    : ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];
  var WDS = EN ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  var MONTHS = EN ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    : ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
  // Tên tháng ngắn cho trục biểu đồ: T1..T12 hoặc Jan..Dec.
  function monthShort(i) { return EN ? MONTHS[i].slice(0, 3) : 'T' + (i + 1); }
  // Dấu thập phân: phẩy cho tiếng Việt, chấm cho tiếng Anh.
  function dec(s) { return EN ? String(s) : String(s).replace('.', ','); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fromIso(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function fmt(d) { return d.getDate() + '/' + (d.getMonth() + 1); }
  function today0() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  function addDays(d, n) { var r = new Date(d); r.setDate(r.getDate() + n); return r; }
  function fmtKm(x) { return dec(Math.round((Number(x) || 0) * 10) / 10); }
  // Số với tối đa `d` chữ số thập phân (mặc định 2), cắt số 0 vô nghĩa ở cuối.
  function fmtNum(x, d) {
    var s = (Number(x) || 0).toFixed(d == null ? 2 : d);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return dec(s);
  }
  function fmtDuration(secs) {
    var h = Math.floor(secs / 3600), m = Math.floor((secs % 3600) / 60);
    if (h === 0) return m + (EN ? ' min' : ' phút');
    return h + 'h ' + (m ? m + (EN ? 'm' : 'p') : '');
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function uid(prefix) { return (prefix || 'id') + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function qs(name) { return new URLSearchParams(location.search).get(name); }

  /* ================= store an toàn ================= */
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    getJSON: function (k, fallback) {
      try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? fallback : v; }
      catch (e) { return fallback; }
    },
    setJSON: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ================= toast ================= */
  function toast(title, sub) {
    var wrap = document.getElementById('toasts');
    if (!wrap) return;
    while (wrap.children.length > 1) wrap.removeChild(wrap.firstChild);
    var box = document.createElement('div');
    box.className = 'toast';
    box.innerHTML = '<strong>' + esc(title) + '</strong>' + (sub ? '<span>' + esc(sub) + '</span>' : '');
    wrap.appendChild(box);
    function close() {
      box.classList.add('out');
      setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 420);
    }
    var timer = setTimeout(close, 3600);
    box.addEventListener('click', function () { clearTimeout(timer); close(); });
  }

  /* ================= pháo hoa ăn mừng (canvas) ================= */
  var FX = (function () {
    var cvs = null, ctx = null, parts = [], raf = 0, w = 0, h = 0, dpr = 1, booted = false;
    var COLORS = ['#1366D6', '#FF7C1D', '#5B9DFF', '#FFC93C', '#FF5D8F', '#FFFFFF'];
    var TIER = {
      easy:      { spark: 26, conf: 16, ring: 1, rocket: 0, power: 4.2 },
      quality:   { spark: 38, conf: 26, ring: 1, rocket: 1, power: 5.0 },
      long:      { spark: 42, conf: 30, ring: 1, rocket: 1, power: 5.2 },
      week:      { spark: 58, conf: 44, ring: 2, rocket: 3, power: 6.0 },
      milestone: { spark: 68, conf: 58, ring: 2, rocket: 4, power: 6.4 },
      race:      { spark: 92, conf: 84, ring: 3, rocket: 6, power: 7.0 }
    };

    function reduced() {
      try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
    }
    function boot() {
      if (booted) return !!ctx;
      booted = true;
      cvs = document.getElementById('fx');
      if (!cvs || !cvs.getContext) return false;
      ctx = cvs.getContext('2d');
      if (!ctx) return false;
      resize();
      window.addEventListener('resize', resize);
      return true;
    }
    function resize() {
      if (!ctx) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth; h = window.innerHeight;
      cvs.width = Math.round(w * dpr); cvs.height = Math.round(h * dpr);
      cvs.style.width = w + 'px'; cvs.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function pick(a) { return a[(Math.random() * a.length) | 0]; }

    function spark(x, y, power) {
      var a = rnd(0, Math.PI * 2), sp = rnd(power * 0.25, power);
      return { k: 's', x: x, y: y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
               g: 0.085, drag: 0.975, delay: 0, life: 0, max: rnd(38, 70), c: pick(COLORS), r: rnd(1.4, 3) };
    }
    function conf(x, y, power) {
      var a = rnd(0, Math.PI * 2), sp = rnd(power * 0.3, power * 0.9);
      return { k: 'c', x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.4,
               g: 0.14, drag: 0.985, delay: 0, life: 0, max: rnd(70, 125), c: pick(COLORS),
               bw: rnd(5, 9), bh: rnd(8, 14), rot: rnd(0, Math.PI), vr: rnd(-0.22, 0.22), sway: rnd(0.02, 0.06), ph: rnd(0, 6) };
    }
    function ring(x, y, delay) {
      return { k: 'r', x: x, y: y, delay: delay || 0, life: 0, max: 26, c: pick(COLORS), r: 6, vr: 4.4 };
    }
    function rocket(power, delay) {
      var x = rnd(w * 0.15, w * 0.85);
      return { k: 'k', x: x, y: h + 10, px: x, py: h + 10, vx: rnd(-0.7, 0.7), vy: -rnd(9.5, 13.5),
               g: 0.16, drag: 0.995, delay: delay || 0, life: 0, max: rnd(32, 50), c: pick(COLORS), r: 2.2, power: power };
    }
    function explode(into, x, y, power, n) {
      for (var i = 0; i < n; i++) into.push(spark(x, y, power));
      into.push(ring(x, y, 0));
    }

    function tick() {
      raf = 0;
      ctx.clearRect(0, 0, w, h);
      var next = [], i, p;
      for (i = 0; i < parts.length; i++) {
        p = parts[i];
        if (p.delay > 0) { p.delay--; next.push(p); continue; }
        p.life++;
        var t = p.life / p.max;
        var fade = t > 0.65 ? Math.max(0, 1 - (t - 0.65) / 0.35) : 1;

        if (p.k === 's' || p.k === 'k') {
          p.px = p.x; p.py = p.y;
          p.vx *= p.drag; p.vy = p.vy * p.drag + p.g;
          p.x += p.vx; p.y += p.vy;
          ctx.globalAlpha = fade;
          ctx.strokeStyle = p.c; ctx.lineWidth = p.r; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
        } else if (p.k === 'c') {
          p.ph += p.sway;
          p.vx *= p.drag; p.vy = p.vy * p.drag + p.g;
          p.x += p.vx + Math.cos(p.ph) * 0.9; p.y += p.vy;
          p.rot += p.vr;
          ctx.globalAlpha = fade;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.fillStyle = p.c;
          ctx.fillRect(-p.bw / 2, -p.bh / 2, p.bw, Math.max(1, p.bh * Math.abs(Math.cos(p.ph))));
          ctx.restore();
        } else {
          p.r += p.vr; p.vr *= 0.93;
          ctx.globalAlpha = Math.max(0, 1 - t) * 0.6;
          ctx.strokeStyle = p.c; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.stroke();
        }

        var spent = p.life >= p.max;
        if (!spent && p.y < h + 90) next.push(p);
        else if (spent && p.k === 'k') explode(next, p.x, p.y, p.power, 26);
      }
      ctx.globalAlpha = 1;
      parts = next;
      if (parts.length) raf = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, w, h);
    }

    return {
      party: function (tier, el) {
        if (reduced() || !boot()) return;
        var cfg = TIER[tier] || TIER.easy;
        var x = w / 2, y = h * 0.4, r, i;
        if (el && el.getBoundingClientRect) {
          r = el.getBoundingClientRect();
          if (r.width || r.height) { x = r.left + r.width / 2; y = r.top + r.height / 2; }
        }
        for (i = 0; i < cfg.spark; i++) parts.push(spark(x, y, cfg.power));
        for (i = 0; i < cfg.conf; i++) parts.push(conf(x, y, cfg.power));
        for (i = 0; i < cfg.ring; i++) parts.push(ring(x, y, i * 7));
        for (i = 0; i < cfg.rocket; i++) parts.push(rocket(cfg.power, 8 + i * 13));
        if (parts.length > 1000) parts = parts.slice(parts.length - 1000);
        if (!raf) raf = requestAnimationFrame(tick);
      }
    };
  })();

  /* ================= nguyên tắc tập (chung cho mọi giải) ================= */
  var TRAINING_RULES = [
    'Khoảng 80% số buổi chạy ở pace nhẹ. Buổi chất lượng chỉ tốt khi hai buổi nhẹ đủ chậm để chân còn khỏe.',
    'Khối lượng tăng không quá 10% mỗi tuần. Các tuần giảm tải trong giáo án là có chủ ý.',
    'Đi bộ dài tính là buổi nhẹ. Không xếp ngay trước buổi chất lượng.',
    'Đau gân hoặc đau khớp quá 2–3 ngày thì bỏ buổi chất lượng tuần đó và chạy nhẹ lại. Bỏ một buổi không ảnh hưởng kết quả, chấn thương kéo dài thì có.',
    'Nếu bận, bỏ buổi chạy nhẹ chứ giữ buổi chất lượng và buổi dài.'
  ];

  var LABEL = { easy: 'Nhẹ', quality: 'Chất lượng', long: 'Dài', race: 'Thi đấu', rest: 'Nghỉ' };

  /* ================= khoá hướng màn hình ================= */
  // App chỉ thiết kế cho chiều dọc (xem "orientation" trong manifest.json).
  // screen.orientation.lock chỉ được hầu hết trình duyệt cho phép khi app chạy
  // như PWA đã cài (display-mode: standalone/fullscreen) — mở trong tab thường
  // hay trên iOS thì luôn bị từ chối, nên thất bại là bình thường, bỏ qua lặng lẽ.
  // Lớp phủ CSS .orient-lock (style.css) là lưới chắn cho mọi trường hợp còn lại.
  function lockOrientation() {
    try {
      if (screen.orientation && screen.orientation.lock) {
        screen.orientation.lock('portrait').catch(function () {});
      }
    } catch (e) {}
  }

  /* ================= chặn sao chép chữ của app ================= */
  // CSS user-select đã chặn bôi đen; đây chặn nốt Ctrl+C / Ctrl+X, Ctrl+A, menu
  // chuột phải và kéo thả. Ô nhập liệu được miễn để người dùng vẫn sửa, dán được.
  function editable(t) {
    return !!t && !!t.closest && !!t.closest('input, textarea, [contenteditable="true"]');
  }
  ['copy', 'cut', 'contextmenu', 'dragstart', 'selectstart'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (!editable(e.target)) e.preventDefault(); });
  });
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && /^[acx]$/i.test(e.key) && !editable(e.target)) e.preventDefault();
  });

  /* ================= service worker ================= */
  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').then(function (reg) {
        reg.update().catch(function () {});
        document.addEventListener('visibilitychange', function () {
          if (!document.hidden) reg.update().catch(function () {});
        });
      }).catch(function () {});
      var reloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (reloaded) return;
        reloaded = true;
        toast('Đã có bản mới', 'Đang tải lại trang...');
        setTimeout(function () { window.location.reload(); }, 1200);
      });
    });
  }

  /* ================= chuyển động dùng chung ================= */
  // Một chỗ duy nhất đọc prefers-reduced-motion để mọi hiệu ứng cùng tôn trọng nó.
  function reduced() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }
  // Hiệu ứng VÀO TRANG (thẻ so le, số đếm từ 0, vòng quét, đường tự vẽ) chỉ chạy ở
  // lần đầu mở mỗi trang trong phiên. Đổi qua lại giữa các tab mà lần nào nội dung
  // cũng phải chờ hiện dần thì người dùng thấy là lag, không phải là vui. Cờ nằm
  // ở sessionStorage nên mở app lại từ đầu thì được xem lại một lần. Số đổi NGAY
  // TRÊN TRANG (lưu buổi mới, đổi kỳ) vẫn đếm như thường — xem countUp.
  var SEEN = (function () {
    var k = 'fx-seen:' + ((location.pathname.split('/').pop() || 'index.html').toLowerCase());
    try {
      if (sessionStorage.getItem(k)) return true;
      sessionStorage.setItem(k, '1');
    } catch (e) {}
    return false;
  })();
  if (SEEN) document.documentElement.classList.add('fx-calm');
  function calm() { return SEEN || reduced(); }
  // Hai khung hình: khung đầu để trình duyệt ghi nhận trạng thái bắt đầu, khung sau
  // mới đổi sang trạng thái cuối. Thiếu bước này thì transition không chạy, vì cả hai
  // giá trị cùng được đặt trong một lần tính kiểu.
  function nextFrame(fn) {
    if (!window.requestAnimationFrame) { fn(); return; }
    requestAnimationFrame(function () { requestAnimationFrame(fn); });
  }
  // Vòng tiến độ: vẽ rỗng rồi quét lên giá trị thật. Transition stroke-dashoffset
  // nằm sẵn ở .ring-fill trong style.css nhưng trước đây không bao giờ chạy, vì
  // innerHTML ghi thẳng giá trị cuối nên không có gì để chuyển từ đó.
  function sweepRing(host, offset) {
    var c = host && host.querySelector ? host.querySelector('.ring-fill') : null;
    if (!c) return;
    if (calm()) { c.setAttribute('stroke-dashoffset', offset); return; }
    nextFrame(function () { c.setAttribute('stroke-dashoffset', offset); });
  }
  // Thẻ vào trang so le: đặt --i cho từng con để CSS tính animation-delay. Chặn ở
  // tham số cap để danh sách vài trăm buổi không phải chờ hàng chục giây mới hiện hết.
  function stagger(host, cap) {
    if (!host || !host.children || calm()) return;
    // Chỉ chạy ở lần vẽ đầu. Các trang vẽ lại cả danh sách sau mỗi thay đổi dữ liệu
    // (đánh dấu xong một buổi chẳng hạn), mà cho cả trang nhấp nháy vào lại ở đúng
    // lúc pháo hoa đang nổ thì rối mắt chứ không vui.
    if (host.getAttribute('data-staggered')) return;
    host.setAttribute('data-staggered', '1');
    var kids = host.children, n = cap == null ? 8 : cap, i;
    for (i = 0; i < kids.length; i++) kids[i].style.setProperty('--i', String(Math.min(i, n)));
    host.classList.add('stagger');
  }

  // Số lớn đếm lên. `fmt` nhận một Number và trả về chuỗi, nên số đang chạy vẫn
  // đúng dấu thập phân theo ngôn ngữ (truyền fmtKm / fmtNum / RunLog.formatTime).
  // Giá trị trước được nhớ ở data-count: lần vẽ đầu đếm từ 0, các lần sau đếm từ
  // số cũ sang số mới, và không chạy gì nếu số không đổi.
  // Phần tử đích phải có translate="no" — không thì MutationObserver của i18n.js
  // chạy lại ở từng khung hình. Số đã qua dec() nên vốn không cần dịch.
  // Chỉ ghi vào nút văn bản đầu tiên, không dùng textContent: nhiều số lớn có kèm
  // đơn vị nhỏ phía sau (<b>12,5<small>km</small></b>) mà textContent sẽ xoá mất.
  function setNum(node, text) {
    var t = node.firstChild;
    if (t && t.nodeType === 3) t.nodeValue = text; else node.textContent = text;
  }
  function countUp(node, to, fmt, dur) {
    if (!node) return;
    var f = fmt || function (v) { return dec(String(Math.round(v))); };
    to = Number(to) || 0;
    var had = node.getAttribute('data-count');
    var from = had == null ? 0 : (Number(had) || 0);
    node.setAttribute('data-count', to);
    if (from === to || reduced() || (had == null && SEEN) || !window.requestAnimationFrame) { setNum(node, f(to)); return; }
    var ms = dur == null ? 750 : dur, t0 = 0;
    setNum(node, f(from));
    requestAnimationFrame(function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / ms);
      // Cùng dáng với --ease-out: vọt nhanh lúc đầu rồi chậm dần về đích.
      var e = 1 - Math.pow(1 - k, 3);
      setNum(node, f(from + (to - from) * e));
      if (k < 1) requestAnimationFrame(step);
    });
  }

  return {
    WD: WD, WDS: WDS, MONTHS: MONTHS, monthShort: monthShort, dec: dec, EN: EN, LOCALE: EN ? 'en-GB' : 'vi-VN',
    LABEL: LABEL, TRAINING_RULES: TRAINING_RULES,
    pad: pad, iso: iso, fromIso: fromIso, fmt: fmt, today0: today0, addDays: addDays,
    fmtKm: fmtKm, fmtNum: fmtNum, fmtDuration: fmtDuration, esc: esc, uid: uid, qs: qs,
    store: store, toast: toast, FX: FX, registerSW: registerSW, lockOrientation: lockOrientation,
    reduced: reduced, calm: calm, nextFrame: nextFrame, sweepRing: sweepRing, stagger: stagger, countUp: countUp
  };
})(window.I18n);
