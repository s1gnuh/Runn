// Song ngữ Việt / Anh. Giao diện và code viết bằng tiếng Việt; khi người dùng
// chọn tiếng Anh, module này dịch NGAY TRÊN DOM: mỗi nút chữ và vài thuộc tính
// (placeholder, title, aria-label...) được tra trong từ điển (js/lang-en.js),
// cả lúc trang mới mở lẫn mỗi lần trang vẽ lại (MutationObserver chạy trước
// khi trình duyệt kịp vẽ, nên không nháy chữ Việt).
//
// Vì chỉ dịch lớp hiển thị, logic bên trong (thông báo lỗi, so khớp chuỗi...)
// vẫn chạy bằng tiếng Việt như cũ. Chuỗi không nằm trên DOM (thông báo hệ
// thống, lời nhắc cho Gemini) thì gọi I18n.t() trực tiếp.
//
// Từ điển gồm:
//   - cặp chính xác: 'Trang chủ' → 'Home' (so sau khi gộp khoảng trắng)
//   - mẫu có chỗ trống: 'Còn {n} ngày' → 'In {n} {n|day|days}'. Chỗ trống bắt
//     được giá trị nào thì chép sang, giá trị có chữ Việt được dịch tiếp;
//     {n|một|nhiều} chọn dạng số ít / số nhiều theo giá trị của n.
// Câu dài ghép từ nhiều mảnh (" · " hoặc nhiều câu) được tách ra dịch từng mảnh.
// Nội dung của người dùng (ghi chú, tên giải, câu trả lời AI) nằm trong vùng
// translate="no" để không bị đụng tới.
window.I18n = (function () {
  'use strict';
  var KEY = 'app-lang';
  var VI = /[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i;
  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt', 'data-queue'];
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1, NOSCRIPT: 1 };

  function read() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  var chosen = read();
  var lang = chosen === 'en' ? 'en' : 'vi';

  var dict = {}, pats = [], started = false;

  /* ================= từ điển ================= */
  function norm(s) { return String(s).replace(/\s+/g, ' ').trim(); }
  var NUM = { n: 1, k: 1, p: 1 };
  function escRe(s) { return s.replace(/[.*+?^$()|[\]\\]/g, '\\$&'); }
  function compile(vi, en) {
    var names = [];
    // {n}, {k}, {p} (số đếm, km, phần trăm) chỉ nhận số, để "{n} ngày" không khớp nhầm "hằng ngày".
    var src = escRe(vi).replace(/\{(\w+)\}/g, function (_, n) {
      names.push(n);
      return NUM[n] ? '([-+−]?\\d[\\d.,:/–\\-]*)' : '([\\s\\S]+?)';
    });
    return { re: new RegExp('^' + src + '$'), names: names, en: en, lit: vi.replace(/\{\w+\}/g, '').length, i: pats.length };
  }
  // dict: { 'tiếng Việt': 'English' } — khoá có {chỗ trống} thì thành mẫu.
  function add(table) {
    for (var k in table) {
      if (!table.hasOwnProperty(k)) continue;
      if (/\{\w+\}/.test(k)) pats.push(compile(norm(k), table[k]));
      else dict[norm(k)] = table[k];
    }
    // Mẫu nhiều chữ cố định hơn (cụ thể hơn) được thử trước; bằng nhau thì theo thứ tự khai báo.
    pats.sort(function (a, b) { return b.lit - a.lit || a.i - b.i; });
    if (lang === 'en') start();
  }

  // Điền giá trị vào bản dịch của mẫu. Giá trị dịch được trọn vẹn thì dùng bản
  // dịch, còn lại (tên giày, tên giải của người dùng...) giữ nguyên.
  function fill(p, m) {
    var vals = {};
    p.names.forEach(function (n, i) { vals[n] = m[i + 1]; });
    return p.en.replace(/\{(\w+)(?:\|([^|}]*)\|([^}]*))?\}/g, function (_, n, one, many) {
      var v = vals[n];
      if (v == null) return '';
      if (one != null) return Number(String(v).replace(',', '.')) === 1 ? one : many;
      var tr = piece(norm(v)); // cả chữ không dấu như "cao", "vừa"
      return tr != null && !VI.test(tr) ? tr : v;
    });
  }
  function lowerFirst(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function upperFirst(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // Dịch một mảnh đã gộp khoảng trắng; null nếu không biết. Kết quả không còn
  // chữ Việt được ưu tiên: một mẫu chung như "{k} km/tuần" khớp được cả câu ghép
  // nhưng để sót chữ, khi đó tách câu ra dịch từng mảnh sẽ tốt hơn.
  var memo = {}, memoN = 0;
  function piece(c) {
    if (!c) return null;
    if (dict.hasOwnProperty(c)) return dict[c];
    if (!VI.test(c)) return null;
    if (memo.hasOwnProperty(c)) return memo[c];
    var fallback = null, r = null;
    // Câu ghép bằng " · ": dịch từng mảnh trước, mẫu chung dễ nuốt cả câu.
    if (c.indexOf(' · ') >= 0) {
      r = splitOn(c, ' · ');
      if (r != null && VI.test(r)) r = null;
    }
    for (var i = 0; r == null && i < pats.length; i++) {
      var m = pats[i].re.exec(c);
      if (!m) continue;
      r = fill(pats[i], m);
      if (!VI.test(r)) break;
      if (fallback == null) fallback = r;
      r = null;
    }
    if (r == null) {
      var r2 = other(c);
      r = r2 != null && !VI.test(r2) ? r2 : fallback != null ? fallback : r2;
    }
    if (++memoN > 4000) { memo = {}; memoN = 0; }
    memo[c] = r;
    return r;
  }
  // Các cách dự phòng, theo thứ tự; cách nào cho kết quả sạch thì dùng ngay,
  // không thì lấy kết quả dở đầu tiên.
  function other(c) {
    var first = null;
    function take(r) { if (r == null) return false; if (!VI.test(r)) return true; if (first == null) first = r; return false; }
    // Chữ đầu viết thường của một mục có sẵn (vd. nhãn .toLowerCase()).
    var up = upperFirst(c);
    if (up !== c && dict.hasOwnProperty(up)) return lowerFirst(dict[up]);
    // Ký hiệu ở đầu (" · trung bình", "(đã nghỉ", "▲ chậm hơn"): dịch phần chữ rồi gắn lại.
    var lead = /^([·•—–+(\-:,.✓●←→▲▼\s]+)([\s\S]+)$/.exec(c), r;
    if (lead) { r = piece(lead[2]); if (r != null) { r = lead[1] + r; if (take(r)) return r; } }
    // Dấu câu cuối: thử giữ ")" lại trước (cho "X (Y)."), rồi mới bóc cả ")".
    var tails = [/^([\s\S]*?)([\s.:,;!?…→←●]+)$/, /^([\s\S]*?)([\s.:,;!?…)→←●]+)$/];
    for (var k = 0; k < tails.length; k++) {
      var tail = tails[k].exec(c);
      if (tail && tail[1]) { r = piece(tail[1]); if (r != null) { r = r + tail[2]; if (take(r)) return r; } }
    }
    // Ngoặc ở cuối: "X (Y)".
    var par = /^([\s\S]*?) \(([^()]*)\)$/.exec(c);
    if (par) {
      var x = piece(par[1]), y = piece(par[2]);
      if (x != null || y != null) { r = (x != null ? x : par[1]) + ' (' + (y != null ? y : par[2]) + ')'; if (take(r)) return r; }
    }
    r = split(c);
    if (take(r)) return r;
    return first;
  }
  function splitOn(c, sep) {
    if (c.indexOf(sep) < 0) return null;
    var hit = false;
    var out = c.split(sep).map(function (p) { var t = piece(p); if (t != null) hit = true; return t != null ? t : p; });
    return hit ? out.join(sep) : null;
  }
  // Chuỗi nhiều câu: dịch từng câu. Chỉ tách ở dấu câu có khoảng trắng phía
  // sau, để không cắt số thập phân "348.7".
  function bySentence(c) {
    var sentences = c.match(/(?:[^.!?]|[.!?](?=\S))+(?:[.!?]+|$)/g);
    if (!sentences || sentences.length < 2) return null;
    var any = false;
    var res = sentences.map(function (s) {
      var lead = /^\s*/.exec(s)[0], body = s.trim(), t = piece(body);
      if (t != null) any = true;
      return lead + (t != null ? t : body);
    });
    return any ? res.join('') : null;
  }
  // Câu ghép: tách theo " · ", theo câu, rồi "; ", " — ", ", ". Cách nào dịch
  // trọn vẹn thì dùng, không thì lấy kết quả dở đầu tiên.
  function split(c) {
    var ways = [' · ', '.', '; ', ' — ', ', '], first = null;
    for (var i = 0; i < ways.length; i++) {
      var r = ways[i] === '.' ? bySentence(c) : splitOn(c, ways[i]);
      if (r == null) continue;
      if (!VI.test(r)) return r;
      if (first == null) first = r;
    }
    return first;
  }

  // Dịch một chuỗi bất kỳ, giữ khoảng trắng hai đầu. Tiếng Việt thì trả nguyên.
  function t(s) {
    if (lang !== 'en' || s == null) return s;
    s = String(s);
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), core = norm(m[2]);
    if (!core) return s;
    var r = piece(core);
    return r == null ? s : m[1] + r + m[3];
  }

  /* ================= dịch trên DOM ================= */
  // SKIP chặn NỘI DUNG của thẻ (chữ người dùng gõ trong <textarea>, mã trong
  // <script>), nhưng thuộc tính của chính thẻ đó — placeholder, title — vẫn phải
  // dịch, nên khi xét chính nó thì chỉ translate="no" mới chặn. Nút chữ bên
  // trong luôn đi vào đây với e = thẻ cha nên vẫn bị chặn như cũ.
  function blocked(node) {
    for (var e = node.nodeType === 1 ? node : node.parentNode; e && e.nodeType === 1; e = e.parentNode) {
      if (e.getAttribute('translate') === 'no' || e.isContentEditable) return true;
      if (SKIP[e.tagName] && e !== node) return true;
    }
    return false;
  }
  function doText(n) {
    var v = n.nodeValue;
    if (!v || !/\S/.test(v)) return;
    var r = t(v);
    if (r !== v && !blocked(n)) n.nodeValue = r;
  }
  function doAttrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var a = el.getAttribute(ATTRS[i]);
      if (!a) continue;
      var r = t(a);
      if (r !== a && !blocked(el)) el.setAttribute(ATTRS[i], r);
    }
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9) return;
    if (root.nodeType === 1) { if (blocked(root)) return; doAttrs(root); }
    var tw = document.createTreeWalker(root, 5 /* element + text */, {
      acceptNode: function (n) {
        if (n.nodeType !== 1) return 1;
        if (n.getAttribute('translate') === 'no') return 2;                 // bỏ cả nhánh
        if (SKIP[n.tagName]) { doAttrs(n); return 2; }                     // nội dung thì bỏ, thuộc tính vẫn dịch
        return 1;
      }
    });
    for (var n = tw.nextNode(); n; n = tw.nextNode()) {
      if (n.nodeType === 3) doText(n); else doAttrs(n);
    }
  }

  function start() {
    if (started || !document.documentElement) return;
    started = true;
    document.documentElement.lang = 'en';
    walk(document.documentElement);
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === 'childList') for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
        else if (m.type === 'characterData') doText(m.target);
        else if (m.type === 'attributes') doAttrs(m.target);
      }
    }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    document.documentElement.classList.remove('i18n-wait');
  }

  // Hộp thoại của trình duyệt không nằm trên DOM: dịch trước khi hiện.
  ['alert', 'confirm', 'prompt'].forEach(function (fn) {
    var orig = window[fn];
    if (typeof orig !== 'function') return;
    window[fn] = function (msg, def) { return orig.call(window, t(msg), def); };
  });

  /* ================= đổi ngôn ngữ ================= */
  function set(l) {
    try { localStorage.setItem(KEY, l === 'en' ? 'en' : 'vi'); } catch (e) {}
  }
  function choose(l) {
    set(l);
    if ((l === 'en') !== (lang === 'en')) location.reload();
  }

  /* ================= màn hình chào đón: chọn ngôn ngữ lần đầu ================= */
  function welcome() {
    if (chosen || !document.body || document.getElementById('lang-welcome')) return;
    var guessEn = !/^vi\b/i.test(navigator.language || '');
    var box = document.createElement('div');
    box.id = 'lang-welcome';
    box.className = 'lw';
    box.setAttribute('translate', 'no');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', 'lw-title');
    box.innerHTML =
      '<div class="lw-card">'
      + '<img class="lw-icon" src="icons/icon-192.png" width="72" height="72" alt="">'
      + '<h1 id="lw-title" class="lw-title">Xin chào<span>Hello</span></h1>'
      + '<p class="lw-sub">Chọn ngôn ngữ để bắt đầu<br><span>Choose your language to get started</span></p>'
      + '<div class="lw-opts">'
      + opt('vi', '🇻🇳', 'Tiếng Việt', 'Giao diện tiếng Việt', !guessEn)
      + opt('en', '🇬🇧', 'English', 'English interface', guessEn)
      + '</div>'
      + '<p class="lw-foot">Đổi lại bất cứ lúc nào trong Cài đặt<br><span>You can change this anytime in Settings</span></p>'
      + '</div>';
    document.body.appendChild(box);
    document.documentElement.classList.add('lw-on');
    box.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-lang]');
      if (!b) return;
      var l = b.getAttribute('data-lang');
      set(l);
      if (l === 'en') { location.reload(); return; }
      chosen = l;
      box.classList.add('lw-out');
      document.documentElement.classList.remove('lw-on');
      setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 260);
    });
    var first = box.querySelector('.lw-opt.sug');
    if (first) try { first.focus({ preventScroll: true }); } catch (e) { first.focus(); }
  }
  function opt(l, flag, name, sub, sug) {
    return '<button type="button" class="lw-opt' + (sug ? ' sug' : '') + '" data-lang="' + l + '" lang="' + l + '">'
      + '<span class="lw-flag" aria-hidden="true">' + flag + '</span>'
      + '<span class="lw-name">' + name + '<small>' + sub + '</small></span>'
      + '<span class="lw-go" aria-hidden="true">→</span></button>';
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', welcome);
  else welcome();

  return {
    get lang() { return lang; },
    isEn: function () { return lang === 'en'; },
    chosen: function () { return !!chosen; },
    locale: lang === 'en' ? 'en-GB' : 'vi-VN',
    t: t, add: add, set: set, choose: choose
  };
})();
