// Điều khiển log.html — trang Nhập nhanh: điền km / pace / thời gian cho một
// buổi chạy (hoặc chọn ảnh Strava để Gemini tự điền), lưu vào nhật ký, và
// sửa/xoá các buổi đã nhập. Hai trong ba số km / pace / thời gian suy ra được
// số còn lại nên chỉ cần nhập hai.
(function () {
  'use strict';
  var C = window.Core, RL = window.RunLog, B = window.Blocks, V = window.Vision, S = window.Shoes, W = window.Weather;
  var el = function (id) { return document.getElementById(id); };
  var on = function (id, ev, fn) { var n = el(id); if (n) n.addEventListener(ev, fn); };
  var NUM = ['km', 'pace', 'time'];
  var PAGE = 15;

  var runs = [];
  var editing = null;        // run đang sửa, null khi nhập mới
  var photo = null;          // { url, blobP, changed, own } — ảnh đang gắn vào form
  var auto = {};             // trường nào đang là số tự tính (không phải người dùng gõ)
  var seq = 0, aiBusy = false, shown = PAGE, armed = '', linkTarget = null;
  var dateTouched = false;   // đã tự chọn ngày thì AI không đè ngày đọc từ ảnh lên

  /* ================= trường nhập ================= */
  function field(f) { return el('qe-' + f); }
  function val(f) { var n = field(f); return n ? n.value.trim() : ''; }
  function setVal(f, v) { var n = field(f); if (n) n.value = v == null ? '' : v; }

  /* ================= ô thứ hai: pace hoặc tốc độ ================= */
  // Chạy, đi bộ, môn khác nhập pace phút/km; đạp xe nhập tốc độ km/h. Mọi phép
  // tính dùng giây/km, chỉ lúc đọc/ghi ô mới đổi đơn vị. Bản ghi luôn lưu pace
  // phút/km nên dữ liệu và file sao lưu không đổi định dạng.
  var KIND_NOTE = { walk: 'đi bộ', bike: 'đạp xe', other: 'hoạt động khác' };
  var paceUnit = 'pace';     // đơn vị ô pace của form đơn đang thể hiện: 'pace' | 'kmh'
  function unitOf(kind) { return kind === 'bike' ? 'kmh' : 'pace'; }
  function secFrom(text, unit) {
    if (unit === 'kmh') { var v = Number(String(text || '').replace(',', '.')); return v > 0 ? 3600 / v : 0; }
    return RL.parseTime(text);
  }
  function textFrom(sec, unit) {
    if (!(sec > 0)) return '';
    return unit === 'kmh' ? RL.speedText(3600 / sec) : RL.formatTime(sec);
  }
  // Ô tốc độ chỉ nhận số km/h hợp lý; trả về pace phút/km để lưu.
  function paceToStore(text, unit) {
    if (!text || unit !== 'kmh') return { pace: text, err: '' };
    var v = Number(String(text).replace(',', '.'));
    if (!(v >= 2 && v <= 120)) return { pace: '', err: 'Tốc độ nhập theo km/h, từ 2 đến 120, ví dụ 24,5' };
    return { pace: textFrom(3600 / v, 'pace'), err: '' };
  }
  // Đổi loại giữa đạp xe và môn khác thì đổi luôn nhãn và số trong ô thứ hai.
  function syncPaceUnit() {
    var unit = unitOf(el('qe-kind').value);
    if (unit === paceUnit) return;
    var v = val('pace');
    if (v) setVal('pace', textFrom(secFrom(v, paceUnit), unit));
    paceUnit = unit;
    var kmh = unit === 'kmh';
    el('qe-pace-l').textContent = kmh ? 'Tốc độ km/h' : 'Pace /km';
    field('pace').placeholder = kmh ? '0,0' : '–:––';
    field('pace').setAttribute('inputmode', kmh ? 'decimal' : 'numeric');
  }

  // Có đúng hai trường do người dùng (hoặc AI) điền thì tính trường còn lại.
  // Trường đang là "tự tính" luôn được tính lại khi hai trường kia đổi.
  function recalc() {
    var user = NUM.filter(function (f) { return val(f) && !auto[f]; });
    if (user.length < 2) {
      NUM.forEach(function (f) { if (auto[f]) setVal(f, ''); });
      auto = {};
    } else if (user.length === 2) {
      var miss = NUM.filter(function (f) { return user.indexOf(f) < 0; })[0];
      var km = Number(val('km').replace(',', '.')), p = secFrom(val('pace'), paceUnit), t = RL.parseTime(val('time'));
      var out = '';
      if (miss === 'pace') out = km > 0 && t > 0 ? textFrom(t / km, paceUnit) : '';
      else if (miss === 'time') out = km > 0 && p > 0 ? RL.formatTime(km * p) : '';
      else out = t > 0 && p > 0 ? String(Math.round(t / p * 100) / 100) : '';
      setVal(miss, out);
      if (out) auto[miss] = true; else delete auto[miss];
    }
    var names = { km: 'khoảng cách', pace: paceUnit === 'kmh' ? 'tốc độ' : 'pace', time: 'thời gian' };
    var hint = NUM.filter(function (f) { return auto[f]; }).map(function (f) { return names[f]; });
    calcHint(hint.length ? 'Đã tự tính ' + hint.join(', ') + ' từ hai số còn lại.' : '');
    NUM.forEach(function (f) { field(f).classList.toggle('is-auto', !!auto[f]); });
  }
  function calcHint(text) {
    var n = el('qe-calc');
    n.textContent = text || 'Nhập 2 trong 3 số, số còn lại tự tính.';
    n.className = 'hint qe-calc' + (text ? ' ok' : '');
  }

  /* ================= loại hoạt động + chọn nhanh ngày ================= */
  function syncChips() {
    var kind = el('qe-kind').value, date = val('date'), t0 = C.today0();
    [].forEach.call(el('qe-kind-seg').querySelectorAll('[data-kind]'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-kind') === kind ? 'true' : 'false');
    });
    [].forEach.call(el('qe-days').querySelectorAll('[data-ago]'), function (b) {
      var on = date === C.iso(C.addDays(t0, -Number(b.getAttribute('data-ago'))));
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  /* ================= API key Gemini ================= */
  // Ô dán key là việc làm một lần, nên chỉ hiện đúng lúc cần: đã chọn ảnh mà chưa có key.
  function renderKey() { el('qe-key').hidden = V.hasKey() || !photo; }
  function saveKey() {
    var v = el('qe-key-in').value.trim();
    if (!v) { C.toast('Chưa lưu được', 'Dán API key vào ô trước'); return; }
    V.setKey(v);
    el('qe-key-in').value = '';
    renderKey();
    C.toast('Đã lưu API key', 'Chọn ảnh Strava để tự điền');
    // đã chọn ảnh trước khi có key thì đọc luôn, khỏi chọn lại
    if (photo && photo.file) pickFile(photo.file);
  }

  /* ================= ảnh + Gemini ================= */
  function setAi(html, cls) {
    var n = el('qe-ai');
    n.innerHTML = html;
    n.className = 'hint' + (cls ? ' ' + cls : '');
  }
  function showPhoto() {
    el('qe-photo').hidden = !photo;
    el('qe-drop').hidden = !!photo;
    if (photo) el('qe-img').src = photo.url;
    renderKey();
  }
  function dropPhoto() {
    if (photo && photo.own) { try { URL.revokeObjectURL(photo.url); } catch (e) {} }
    photo = null; seq++; aiBusy = false;
    el('qe').classList.remove('reading');
    setAi('');
    showPhoto();
    updateSave();
  }

  function fillFromAi(d) {
    NUM.forEach(function (f) {
      var v = d[f];
      if (!v) return;
      if (f === 'pace') v = textFrom(RL.parseTime(v), paceUnit);   // AI luôn trả pace phút/km
      if (!v) return;
      // đừng đè lên số người dùng đã gõ tay trong lúc chờ
      if (!val(f) || auto[f]) { setVal(f, v); delete auto[f]; }
    });
    recalc();
  }

  function pickFile(file) {
    if (!file || !/^image\//.test(file.type)) return;
    if (photo && photo.own) { try { URL.revokeObjectURL(photo.url); } catch (e) {} }
    var mine = ++seq, t0 = Date.now();
    var url = URL.createObjectURL(file);
    var read = V.hasKey();
    var a = V.analyze(file, read);
    photo = { url: url, blobP: a.blob, changed: true, own: true, file: file };
    showPhoto();
    if (!read) {
      setAi('Chưa có API key Gemini nên chưa tự điền được. Dán key vào ô phía trên, hoặc nhập tay bên dưới.');
      updateSave();
      return;
    }
    aiBusy = true;
    el('qe').classList.add('reading');
    setAi('Đang đọc ảnh...', 'busy');
    updateSave();
    a.data.then(function (d) {
      if (mine !== seq) return;
      var got = NUM.filter(function (f) { return d[f]; }).length;
      fillFromAi(d);
      if (d.date && !dateTouched && d.date !== val('date')) { setVal('date', d.date); refreshLink(); }
      if (d.kind && el('qe-kind').value !== d.kind) { el('qe-kind').value = d.kind; kindChanged(); }
      var s = Math.round((Date.now() - t0) / 100) / 10;
      var kindNote = KIND_NOTE[d.kind] ? ' Nhận diện: ' + KIND_NOTE[d.kind] + '.' : '';
      setAi(got ? 'Đã tự điền trong ' + C.dec(s) + ' giây.' + kindNote + ' Kiểm tra lại số liệu trước khi lưu.'
                : 'Không đọc được số liệu nào trong ảnh. Nhập tay bên dưới.', got ? 'ok' : 'err');
    }).catch(function (e) {
      if (mine !== seq) return;
      photo.netFail = netErr(e);
      setAi(C.esc(e.message || 'Không đọc được ảnh.') + (photo.netFail ? ' Lưu buổi này thì app sẽ tự đọc lại khi có mạng.' : ''), 'err');
    }).then(function () {
      if (mine !== seq) return;
      aiBusy = false;
      el('qe').classList.remove('reading');
      updateSave();
    });
  }

  /* ================= liên kết với buổi trong Lịch tập ================= */
  // Buổi chưa đánh dấu của ngày `date`, ưu tiên giáo án đang chạy.
  function candidateFor(date) {
    var blocks = B.list().sort(function (a, b) { return (B.isActive(b) ? 1 : 0) - (B.isActive(a) ? 1 : 0); });
    for (var i = 0; i < blocks.length; i++) {
      var list = B.sessionsOf(blocks[i]).list;
      for (var j = 0; j < list.length; j++) {
        var x = list[j];
        if (x.s.type !== 'rest' && C.iso(x.date) === date && !blocks[i].done[x.id]) return { b: blocks[i], x: x };
      }
    }
    return null;
  }

  function refreshLink() {
    var box = el('qe-link');
    var date = val('date');
    linkTarget = !editing && date && el('qe-kind').value === 'run' ? candidateFor(date) : null;
    box.hidden = !linkTarget;
    if (linkTarget) el('qe-link-t').textContent = 'Đánh dấu xong buổi "' + linkTarget.x.s.title + '" trong Lịch tập';
    syncChips();
  }

  /* ================= giày ================= */
  // Ô chọn giày chỉ hiện khi đã có ít nhất một đôi; chưa có thì gợi ý nơi thêm.
  function renderShoe(selected) {
    var has = S.list().length > 0, kind = el('qe-kind').value;
    el('qe-shoe-wrap').hidden = !has;
    el('qe-shoe').disabled = !RL.usesShoes(kind);
    if (selected !== undefined) el('qe-shoe').innerHTML = S.optionsHtml(selected, 'Không chọn');
    shoeHint();
  }
  function shoeHint() {
    var n = el('qe-shoe-hint'), id = el('qe-shoe').value;
    if (!S.list().length) { n.innerHTML = 'Muốn theo dõi độ mòn giày? Thêm đôi giày ở tab <a href="stats.html#shoes">Thống kê</a>.'; return; }
    var shoe = id && S.get(id);
    if (!shoe || !RL.usesShoes(el('qe-kind').value)) { n.textContent = ''; return; }
    var st = S.stat(shoe, S.usage(runs)[id]);
    n.textContent = shoe.name + ': ' + C.fmtKm(st.total) + '/' + C.fmtKm(st.retire) + ' km'
      + (st.level === 'ok' ? '' : st.level === 'warn' ? ' · sắp đến lúc thay' : ' · đã quá ngưỡng nên thay');
  }
  // Báo khi buổi vừa lưu làm đôi giày chạm mốc cảnh báo.
  function shoeAlert(r) {
    var shoe = r.shoeId && S.get(r.shoeId);
    if (!shoe) return '';
    var hit = S.crossed(shoe, S.usage(runs)[r.shoeId], Number(r.km) || 0);
    if (!hit) return '';
    return shoe.name + (hit.level === 'over' ? ' đã vượt ' : ' đã đạt 80% của ') + C.fmtKm(hit.retire) + ' km, nên cân nhắc thay giày';
  }

  /* ================= hàng chờ khi mất mạng ================= */
  // Việc cần mạng sau khi lưu một buổi (đọc ảnh bằng Gemini, gắn thời tiết) mà
  // lúc đó không làm được thì ghi vào hàng chờ: { id, ai, wx }. Có mạng lại, hoặc
  // lần mở trang sau, app tự làm nốt. Chỉ xử lý ở trang này.
  var Q_KEY = 'app-pending';
  function pending() { var q = C.store.getJSON(Q_KEY, []); return Array.isArray(q) ? q : []; }
  function enqueue(id, what) {
    var q = pending(), it = null;
    for (var i = 0; i < q.length; i++) if (q[i].id === id) it = q[i];
    if (!it) { it = { id: id }; q.push(it); }
    if (what.ai) it.ai = true;
    if (what.wx) it.wx = true;
    C.store.setJSON(Q_KEY, q);
    renderQueue();
  }
  function dequeue(id, what) {
    var q = pending().map(function (it) {
      if (it.id !== id) return it;
      if (what.ai) delete it.ai;
      if (what.wx) delete it.wx;
      return it;
    }).filter(function (it) { return it.ai || it.wx; });
    C.store.setJSON(Q_KEY, q);
    renderQueue();
  }
  function renderQueue() {
    var n = el('log-storage'), q = pending();
    if (!n) return;
    n.setAttribute('data-queue', q.length ? q.length + ' buổi đang chờ có mạng để đọc ảnh / lấy thời tiết' : '');
  }
  function offline() { return typeof navigator.onLine === 'boolean' && !navigator.onLine; }
  function netErr(e) { return !!e && /kết nối|không trả lời|quá lâu/i.test(e.message || ''); }
  var draining = false;
  function drain() {
    var q = pending();
    if (draining || !q.length || offline()) return;
    draining = true;
    var done = 0;
    q.reduce(function (p, it) {
      return p.then(function () {
        var r = findRun(it.id);
        if (!r) { dequeue(it.id, { ai: true, wx: true }); return null; }
        var step = Promise.resolve();
        if (it.ai && r.blob && V.hasKey()) {
          step = step.then(function () { return V.analyze(r.blob, true).data; }).then(function (d) {
            var got = false;
            NUM.forEach(function (f) { if (d[f] && !r[f]) { r[f] = d[f]; got = true; } });
            if (d.kind && got) r.kind = d.kind;
            if (got) r.cat = 'strava';
            return RL.saveRun(r).then(function () { dequeue(it.id, { ai: true }); if (got) done++; });
          }).catch(function (e) { if (!netErr(e)) dequeue(it.id, { ai: true }); });
        } else if (it.ai) dequeue(it.id, { ai: true });
        if (it.wx) {
          step = step.then(function () {
            if (!W || !W.enabled()) { dequeue(it.id, { wx: true }); return null; }
            return W.attach([r]).then(function (res) {
              if (res.done.length) return RL.saveRun(r).then(function () { dequeue(it.id, { wx: true }); done++; });
              if (!res.failed) dequeue(it.id, { wx: true });
            });
          });
        }
        return step;
      });
    }, Promise.resolve()).then(function () {
      draining = false;
      if (done) { renderRecent(); C.toast('Đã bổ sung ' + done + ' buổi đang chờ', 'Đọc ảnh / thời tiết sau khi có mạng'); }
    });
  }

  /* ================= ảnh được chia sẻ từ app khác ================= */
  // Service worker cất ảnh vào cache "bn27-share" rồi mở trang này với ?share=1.
  function takeShared() {
    if (!C.qs('share') || !('caches' in window)) return;
    try { history.replaceState(null, '', 'log.html'); } catch (e) {}
    caches.open('bn27-share').then(function (c) {
      return c.keys().then(function (keys) {
        keys.sort(function (a, b) { return a.url.localeCompare(b.url); });
        return Promise.all(keys.map(function (k) {
          return c.match(k).then(function (res) {
            return res.blob().then(function (b) {
              var name = decodeURIComponent(res.headers.get('X-Name') || '') || 'strava.jpg';
              try { return new File([b], name, { type: b.type || 'image/jpeg', lastModified: Number(res.headers.get('X-Modified')) || Date.now() }); }
              catch (e) { return b; }
            });
          });
        })).then(function (files) {
          return Promise.all(keys.map(function (k) { return c.delete(k); })).then(function () { return files; });
        });
      });
    }).then(function (files) {
      if (files.length) { pickFiles(files); C.toast('Đã nhận ' + files.length + ' ảnh được chia sẻ', ''); }
    }).catch(function () {});
  }

  /* ================= thời tiết ================= */
  // Lưu buổi trước, gắn thời tiết sau: mạng chậm hay lỗi không làm chậm hay
  // hỏng việc lưu. Buổi nào lấy được thời tiết thì lưu lại lần nữa.
  function addWeather(list) {
    if (!W || !W.enabled() || !list.length) return;
    if (offline()) { list.forEach(function (r) { if (W.needs(r)) enqueue(r.id, { wx: true }); }); return; }
    W.attach(list).then(function (res) {
      if (res.failed) list.forEach(function (r) { if (W.needs(r)) enqueue(r.id, { wx: true }); });
      return res.done.reduce(function (p, r) { return p.then(function () { return RL.saveRun(r); }); }, Promise.resolve())
        .then(function () { if (res.done.length) renderRecent(); });
    }).catch(function () {});
  }

  function wxLine(l) {
    if (!l.wx || !W) return '';
    var h = W.heat(l.wx), bits = [W.text(l.wx)];
    if (h) bits.push(h.label);
    var km = Number(l.km), sec = RL.parseTime(l.time), pace = km > 0 && sec > 0 ? sec / km : RL.parseTime(l.pace);
    var adj = (l.kind || 'run') === 'run' && h && h.pct >= 1 && pace > 0
      ? ' · <span class="num">≈ ' + RL.formatTime(W.adjust(pace, l.wx)) + '/km</span> khi trời mát' : '';
    return '<p class="rc-wx">' + C.esc(bits.join(' · ')) + adj + '</p>';
  }

  /* ================= form ================= */
  function updateSave() {
    var b = el('qe-save');
    b.disabled = aiBusy;
    b.textContent = aiBusy ? 'Đang đọc ảnh...' : editing ? 'Cập nhật'
      : el('qe-kind').value === 'bike' ? 'Lưu buổi đạp xe' : 'Lưu buổi chạy';
  }
  // Mọi chỗ đổi loại hoạt động (bấm chọn, AI nhận diện, mở sửa) đi qua đây.
  function kindChanged() { syncPaceUnit(); refreshLink(); renderShoe(); updateSave(); }

  function resetForm(keepDate) {
    var d = keepDate ? val('date') : '';
    editing = null;
    auto = {};
    dateTouched = false;
    ['km', 'pace', 'time', 'note'].forEach(function (f) { setVal(f, ''); });
    el('qe-kind').value = 'run';
    syncPaceUnit();
    renderShoe(S.defaultId());
    setVal('date', d || C.iso(C.today0()));
    el('qe-file').value = '';
    dropPhoto();
    el('qe-title').textContent = 'Buổi chạy mới';
    el('qe-cancel').hidden = true;
    calcHint('');
    NUM.forEach(function (f) { field(f).classList.remove('is-auto'); });
    refreshLink();
    updateSave();
  }

  function startEdit(r) {
    resetForm(false);
    editing = r;
    dateTouched = true;
    setVal('date', r.date);
    el('qe-kind').value = r.kind || 'run';
    syncPaceUnit();
    renderShoe(r.shoeId || '');
    setVal('km', r.km); setVal('time', r.time); setVal('note', r.note);
    setVal('pace', paceUnit === 'kmh' ? RL.speedText(RL.speedOf(r)) : r.pace);
    if (r.url) {
      photo = { url: r.url, blobP: Promise.resolve(r.blob), changed: false, own: false };
      showPhoto();
    }
    el('qe-title').textContent = 'Sửa buổi chạy';
    el('qe-cancel').hidden = false;
    refreshLink();
    updateSave();
    el('qe').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ================= lưu ================= */
  function validate(km, pace, time, hasPhoto) {
    if (km && !(Number(km) > 0)) return 'Khoảng cách phải là số, ví dụ 5,2';
    if (pace && !/^\d{1,2}:\d{2}$/.test(pace)) return 'Pace nhập dạng phút:giây, ví dụ 6:30';
    if (time && !/^\d{1,2}:\d{2}(:\d{2})?$/.test(time)) return 'Thời gian nhập dạng 32:30 hoặc 1:05:30';
    if (!km && !time && !photo && !hasPhoto) return 'Nhập khoảng cách hoặc thời gian, hoặc chọn một ảnh';
    return '';
  }

  function celebrate(t, anchor) {
    var full = B.weekComplete(t.b, t.x.wi);
    var tier = t.x.s.type === 'race' ? 'race' : full ? 'week' : t.x.s.type === 'long' ? 'long'
             : t.x.s.type === 'quality' ? 'quality' : 'easy';
    C.FX.party(tier, anchor);
  }

  /* ---------- mốc đáng ăn mừng: kỷ lục mới và chuỗi ngày ---------- */
  var STREAK_MARKS = [7, 30, 100, 365];
  // Phải chụp TRƯỚC khi sửa bản ghi: lúc sửa một buổi cũ thì `editing` chính là
  // phần tử đang nằm trong mảng `runs`, sửa xong là không còn gì để so.
  function snapshot() { return { prs: RL.computePRs(runs), streak: RL.computeStreak(runs) }; }
  // Kỷ lục được xét trước vì hiếm hơn; mỗi lần lưu chỉ báo một mốc, không dồn.
  function milestoneOf(before) {
    var now = RL.computePRs(runs), i, k, old;
    for (i = 0; i < RL.PR_BUCKETS.length; i++) {
      k = RL.PR_BUCKETS[i].key; old = before.prs[k];
      if (now[k] && (!old || now[k].timeSeconds < old.timeSeconds)) {
        return { tier: 'milestone', head: 'Kỷ lục mới ' + now[k].label + '!',
                 sub: RL.formatTime(now[k].timeSeconds) + ' — nhanh nhất từ trước tới nay' };
      }
    }
    var st = RL.computeStreak(runs);
    for (i = 0; i < STREAK_MARKS.length; i++) {
      if (before.streak < STREAK_MARKS[i] && st >= STREAK_MARKS[i]) {
        return { tier: STREAK_MARKS[i] >= 100 ? 'race' : 'milestone',
                 head: 'Chuỗi ' + STREAK_MARKS[i] + ' ngày!',
                 sub: 'Ngày nào cũng ra đường được là giỏi' };
      }
    }
    return null;
  }

  function save() {
    if (aiBusy) return;
    var km = val('km').replace(',', '.'), time = val('time');
    var ps = paceToStore(val('pace'), paceUnit), pace = ps.pace;
    var err = ps.err || validate(km, pace, time);
    if (err) { C.toast('Chưa lưu được', err); return; }
    if (!val('date')) { C.toast('Chưa lưu được', 'Chọn ngày chạy'); return; }

    var btn = el('qe-save');
    btn.disabled = true;
    var wasNew = !editing;
    var before = snapshot();
    var blobP = photo ? photo.blobP : Promise.resolve(null);
    blobP.then(function (blob) {
      var r = editing || RL.newRun({ blob: blob });
      var oldDate = r.date;
      r.date = val('date');
      if (oldDate && oldDate !== r.date) r.wx = null;   // đổi ngày thì thời tiết cũ không còn đúng
      r.kind = el('qe-kind').value;
      r.km = km; r.pace = pace; r.time = time;
      r.note = val('note');
      r.shoeId = RL.usesShoes(r.kind) ? el('qe-shoe').value : '';
      r.cat = (km || pace || time) ? 'strava' : 'photo';
      if (!photo) {
        if (r.url && editing) { try { URL.revokeObjectURL(r.url); } catch (e) {} }
        r.blob = null; r.url = '';
      } else if (photo.changed) {
        if (editing && r.url) { try { URL.revokeObjectURL(r.url); } catch (e) {} }
        r.blob = blob; r.url = URL.createObjectURL(blob);
      }
      var t = wasNew && el('qe-link-cb').checked ? linkTarget : null;
      if (t) { r.sessionId = t.x.id; r.blockId = t.b.id; }
      return RL.saveRun(r).then(function (ok) {
        if (ok === null) { C.toast('Không lưu được', 'Kiểm tra dung lượng trình duyệt'); return; }
        if (wasNew) runs.unshift(r);
        if (photo && photo.netFail && !km && !time && V.hasKey()) enqueue(r.id, { ai: true });
        if (t) B.setDone(t.b, t.x.id, true);
        var base = (r.km ? r.km + ' km' : '') + (r.km && r.time ? ' · ' : '') + (r.time || '');
        var warn = wasNew ? shoeAlert(r) : '';
        // Một lần bắn pháo hoa thôi, lấy bậc cao nhất đang áp dụng: mốc kỷ lục /
        // chuỗi ngày ăn đứt bậc của buổi tập, nên có mốc thì bỏ qua celebrate().
        var mil = milestoneOf(before);
        if (mil) C.FX.party(mil.tier, btn);
        else if (t) celebrate(t, btn);
        if (mil) C.toast(mil.head, warn || mil.sub);
        else C.toast(wasNew ? (r.kind === 'bike' ? 'Đã lưu buổi đạp xe' : 'Đã lưu buổi chạy') : 'Đã cập nhật', warn || base);
        resetForm(true);
        renderRecent();
        showStorage();
        addWeather([r]);
      });
    }).then(function () { updateSave(); }, function () {
      C.toast('Không lưu được', 'Thử lại'); updateSave();
    });
  }

  /* ================= lọc & tìm trong nhật ký ================= */
  function blankFilter() { return { q: '', kind: '', from: '', to: '', kmin: '', kmax: '', shoe: '', photo: false, sort: 'new' }; }
  var filt = blankFilter(), qTimer = 0;

  // Số bộ lọc đang bật trong phần "Lọc" thu gọn (không tính ô tìm và loại).
  function moreCount() {
    return ['from', 'to', 'kmin', 'kmax', 'shoe'].filter(function (k) { return !!filt[k]; }).length
      + (filt.photo ? 1 : 0) + (filt.sort !== 'new' ? 1 : 0);
  }
  function filtering() { return !!(filt.q.trim() || filt.kind) || moreCount() > 0; }

  // Bỏ dấu tiếng Việt để "dau goi" tìm ra "đau gối".
  function norm(s) {
    s = String(s || '').toLowerCase();
    try { s = s.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (e) {}
    return s.replace(/đ/g, 'd');
  }
  function numOrNull(v) {
    var s = String(v || '').trim().replace(',', '.');
    if (!s) return null;
    var n = Number(s);
    return isFinite(n) ? n : null;
  }
  function paceSec(r) {
    var km = Number(r.km), sec = RL.parseTime(r.time);
    return km > 0 && sec > 0 ? sec / km : RL.parseTime(r.pace);
  }
  function haystack(r) {
    var d = r.date ? C.fromIso(r.date) : null, shoe = r.shoeId && S.get(r.shoeId), h = r.wx && W && W.heat(r.wx);
    return norm([r.note, r.title, RL.KIND[r.kind] || '', shoe ? shoe.name : '', r.cat === 'photo' ? 'ảnh chạy' : '',
      d ? d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear() : '', r.date || '',
      r.km ? String(r.km).replace('.', ',') + ' km' : '', r.time || '', r.pace || '', h ? h.label : ''].join(' | '));
  }

  function filtered() {
    var toks = norm(filt.q).split(/\s+/).filter(Boolean);
    var kmin = numOrNull(filt.kmin), kmax = numOrNull(filt.kmax);
    var list = runs.filter(function (r) {
      var km = Number(r.km) || 0;
      if (filt.kind && (r.kind || 'run') !== filt.kind) return false;
      if (filt.from && (!r.date || r.date < filt.from)) return false;
      if (filt.to && (!r.date || r.date > filt.to)) return false;
      if (kmin != null && km < kmin) return false;
      if (kmax != null && km > kmax) return false;
      if (filt.shoe === '-' && r.shoeId) return false;
      if (filt.shoe && filt.shoe !== '-' && r.shoeId !== filt.shoe) return false;
      if (filt.photo && !r.url) return false;
      if (toks.length) {
        var h = haystack(r);
        for (var i = 0; i < toks.length; i++) if (h.indexOf(toks[i]) < 0) return false;
      }
      return true;
    });
    function newest(a, b) { return (b.date || '').localeCompare(a.date || '') || (b.added || 0) - (a.added || 0); }
    var cmp = filt.sort === 'old' ? function (a, b) { return -newest(a, b); }
      : filt.sort === 'long' ? function (a, b) { return (Number(b.km) || 0) - (Number(a.km) || 0) || newest(a, b); }
      : filt.sort === 'fast' ? function (a, b) {
          // Buổi không có pace xếp cuối. Đạp xe xếp sau các môn chân, vì xe
          // nhanh hơn chạy nhiều lần nên trộn chung thì luôn đứng đầu.
          var pa = paceSec(a), pb = paceSec(b);
          return (pa > 0 ? 0 : 1) - (pb > 0 ? 0 : 1)
            || (a.kind === 'bike' ? 1 : 0) - (b.kind === 'bike' ? 1 : 0)
            || (pa - pb) || newest(a, b);
        }
      : newest;
    return list.sort(cmp);
  }

  function readFilter() {
    filt.q = el('lf-q').value;
    filt.from = el('lf-from').value; filt.to = el('lf-to').value;
    filt.kmin = el('lf-kmin').value.trim(); filt.kmax = el('lf-kmax').value.trim();
    filt.shoe = el('lf-shoe').value; filt.sort = el('lf-sort').value;
    filt.photo = el('lf-photo').checked;
  }
  function syncKind() {
    [].forEach.call(el('lf-kind').querySelectorAll('[data-k]'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-k') === filt.kind ? 'true' : 'false');
    });
  }
  function applyFilter() { shown = PAGE; armed = ''; renderRecent(); }
  function clearFilter() {
    filt = blankFilter();
    el('lf-q').value = ''; el('lf-from').value = ''; el('lf-to').value = '';
    el('lf-kmin').value = ''; el('lf-kmax').value = ''; el('lf-shoe').value = '';
    el('lf-sort').value = 'new'; el('lf-photo').checked = false;
    syncKind();
    applyFilter();
  }
  function renderShoeFilter() {
    var list = S.list();
    el('lf-shoe-wrap').hidden = !list.length;
    el('lf-shoe').innerHTML = '<option value="">Tất cả</option><option value="-">Chưa gắn giày</option>'
      + list.map(function (s) {
        return '<option value="' + C.esc(s.id) + '">' + C.esc(s.name) + (s.retired ? ' (đã nghỉ)' : '') + '</option>';
      }).join('');
    el('lf-shoe').value = filt.shoe;
  }
  function renderFilterSum(list, active) {
    var n = moreCount();
    el('lf-toggle').textContent = n ? 'Lọc (' + n + ')' : 'Lọc';
    el('lf-sum').hidden = !active;
    if (!active) return;
    var km = list.reduce(function (a, r) { return a + (Number(r.km) || 0); }, 0);
    el('lf-sum-t').textContent = list.length + '/' + runs.length + ' buổi khớp' + (km ? ' · ' + C.fmtKm(km) + ' km' : '');
  }

  /* ================= danh sách ================= */

  var SHORT = C.WDS;
  var KIND_CHIP = { run: 't-easy', walk: 't-long', bike: 't-quality', other: 't-rest' };

  function cardHtml(l) {
    var d = l.date ? C.fromIso(l.date) : null, kind = l.kind || 'run';
    var stats = [], sp = kind === 'bike' ? RL.speedOf(l) : 0;
    if (l.km) stats.push('<span><b class="num">' + C.esc(C.fmtNum(l.km, 2)) + '</b> km</span>');
    if (l.time) stats.push('<span><b class="num">' + C.esc(l.time) + '</b></span>');
    if (sp > 0) stats.push('<span><b class="num">' + C.esc(RL.speedText(sp)) + '</b> km/h</span>');
    else if (l.pace && kind !== 'bike') stats.push('<span><b class="num">' + C.esc(l.pace) + '</b>/km</span>');
    var shoe = l.shoeId && S.get(l.shoeId);
    return '<article class="rc rc-log' + (editing && editing.id === l.id ? ' editing' : '') + '" data-id="' + l.id + '">'
      + '<div class="rc-date" aria-hidden="true"><b class="num">' + (d ? d.getDate() : '?') + '</b><span>' + (d ? SHORT[(d.getDay() + 6) % 7] : '') + '</span></div>'
      + '<div class="rc-main">'
      + '<div class="rc-top"><span class="chip ' + (KIND_CHIP[kind] || 't-rest') + '">' + (RL.KIND[kind] || 'Chạy') + '</span>'
      + '<span class="hint">' + (d ? C.fmt(d) + '/' + d.getFullYear() : 'Không rõ ngày') + (shoe ? ' · ' + C.esc(shoe.name) : '')
      + (l.cat === 'photo' ? ' · Ảnh chạy' : '') + '</span></div>'
      + '<div class="rc-stats">' + (stats.length ? stats.join('') : '<span>—</span>') + '</div>'
      + wxLine(l)
      + (l.note ? '<p class="rc-note" translate="no">' + C.esc(l.note) + '</p>' : '')
      + '<div class="rc-acts">'
      + '<button type="button" class="btn-sm btn-xs" data-act="edit">Sửa</button>'
      + '<button type="button" class="btn-sm btn-xs"' + (armed === l.id ? ' data-armed="1"' : '') + ' data-act="del">'
      + (armed === l.id ? 'Chắc chắn?' : 'Xóa') + '</button>'
      + '</div></div>'
      + (l.url ? '<div class="rc-pic"><img src="' + l.url + '" loading="lazy" alt=""></div>' : '')
      + '</article>';
  }

  // Sắp theo ngày thì gom theo tuần (Thứ 2 – Chủ nhật), đầu mỗi nhóm có số
  // buổi và tổng km chạy của tuần trong danh sách đang hiển thị (đã lọc), kể cả
  // buổi chưa hiện vì phân trang. Sắp theo km/pace thì là một danh sách phẳng.
  function weekKey(r) { return r.date ? C.iso(RL.thisWeekRange(C.fromIso(r.date)).start) : ''; }
  // "4 buổi · 25 km · đạp xe 40 km": km chạy và km đạp xe tách riêng.
  function weekSum(sm) {
    var parts = [sm.n + ' buổi'];
    if (sm.km || !sm.bike) parts.push(C.fmtKm(sm.km) + ' km');
    if (sm.bike) parts.push('đạp xe ' + C.fmtKm(sm.bike) + ' km');
    return parts.join(' · ');
  }
  function renderRecent() {
    var all = filtered(), active = filtering(), byWeek = filt.sort === 'new' || filt.sort === 'old';
    var groups = [], cur = null, sums = {}, thisWk = C.iso(RL.thisWeekRange(C.today0()).start);
    el('qe-recent-wrap').hidden = !runs.length;
    el('qe-recent-n').textContent = runs.length ? runs.length + ' buổi' : '';
    renderFilterSum(all, active);
    el('lf-empty').hidden = !(active && !all.length);
    if (byWeek) {
      all.forEach(function (r) {
        var k = weekKey(r), s = sums[k] || (sums[k] = { n: 0, km: 0, bike: 0 });
        s.n++;
        if (r.kind === 'bike') s.bike += Number(r.km) || 0;
        else if (RL.countsKm(r)) s.km += Number(r.km) || 0;
      });
    }
    all.slice(0, shown).forEach(function (r) {
      var key = byWeek ? weekKey(r) : 'flat';
      if (!cur || cur.key !== key) { cur = { key: key, list: [] }; groups.push(cur); }
      cur.list.push(r);
    });
    el('qe-recent').innerHTML = groups.map(function (g) {
      if (!byWeek) return '<section class="rc-week">' + g.list.map(cardHtml).join('') + '</section>';
      var s = g.key ? C.fromIso(g.key) : null, sm = sums[g.key];
      var title = !s ? 'Không rõ ngày' : g.key === thisWk ? 'Tuần này' : C.fmt(s) + ' – ' + C.fmt(C.addDays(s, 6));
      return '<section class="rc-week"><div class="rc-week-h"><strong>' + title + '</strong>'
        + (s ? '<span class="num">' + weekSum(sm) + '</span>' : '') + '</div>'
        + g.list.map(cardHtml).join('') + '</section>';
    }).join('');
    C.stagger(el('qe-recent'), 5);
    el('qe-more').hidden = all.length <= shown;
  }

  function findRun(id) {
    for (var i = 0; i < runs.length; i++) if (runs[i].id === id) return runs[i];
    return null;
  }

  function onRecentClick(e) {
    var btn = e.target.closest ? e.target.closest('[data-act]') : null;
    var art = btn && btn.closest('[data-id]');
    var r = art && findRun(art.getAttribute('data-id'));
    if (!r) return;
    if (btn.getAttribute('data-act') === 'edit') { armed = ''; startEdit(r); renderRecent(); return; }
    if (armed !== r.id) { armed = r.id; renderRecent(); return; }
    RL.removeRun(r.id).then(function () {
      if (r.url) { try { URL.revokeObjectURL(r.url); } catch (x) {} }
      runs = runs.filter(function (q) { return q.id !== r.id; });
      armed = '';
      if (editing && editing.id === r.id) resetForm(true);
      renderRecent();
      showStorage();
      C.toast('Đã xóa', '');
    });
  }

  /* ================= lưu bền + dung lượng ================= */
  function askPersist() {
    try {
      if (navigator.storage && navigator.storage.persist) {
        navigator.storage.persisted().then(function (p) {
          if (!p) navigator.storage.persist().catch(function () {});
        });
      }
    } catch (e) {}
  }
  function showStorage() {
    var node = el('log-storage');
    if (!node) return;
    try {
      if (!navigator.storage || !navigator.storage.estimate) { node.textContent = ''; return; }
      navigator.storage.estimate().then(function (est) {
        var mb = (est.usage || 0) / 1048576;
        node.textContent = runs.length + ' buổi đã ghi · đang dùng ' + (Math.round(mb * 10) / 10) + ' MB';
      }).catch(function () { node.textContent = ''; });
    } catch (e) { node.textContent = ''; }
  }

  /* ================= nhập hàng loạt ================= */
  // Mỗi ảnh là một dòng với số liệu Gemini đọc được; người dùng soát lại rồi
  // lưu tất cả một lần. Chỉ đọc song song vài ảnh một lúc để khỏi dính giới
  // hạn tốc độ của Gemini và khỏi giải mã hàng chục ảnh lớn cùng lúc.
  var BULK_PAR = 3;
  var rows = [], queue = [], active = 0;

  function rowEl(id) { return el('qb-list').querySelector('[data-row="' + id + '"]'); }
  function rowIn(id, f) { var r = rowEl(id); return r ? r.querySelector('[data-f="' + f + '"]') : null; }
  function rowVal(id, f) { var n = rowIn(id, f); return n ? n.value.trim() : ''; }
  function rowSet(id, f, v) { var n = rowIn(id, f); if (n) n.value = v == null ? '' : v; }
  function rowStatus(row, text, cls) {
    var n = rowEl(row.id) && rowEl(row.id).querySelector('[data-st]');
    if (!n) return;
    n.textContent = text;
    n.className = 'qb-st' + (cls ? ' ' + cls : '');
  }
  function findRow(id) { for (var i = 0; i < rows.length; i++) if (rows[i].id === id) return rows[i]; return null; }
  function bulkOn() { return !el('qb').hidden; }

  function isoOf(ms) {
    var d = ms ? new Date(ms) : new Date();
    return isNaN(d) ? C.iso(C.today0()) : C.iso(d);
  }

  // Có đúng hai trong ba số thì tính số còn lại (cùng công thức như form đơn).
  function deriveRow(id) {
    var row = findRow(id), unit = row ? row.unit : 'pace';
    var km = rowVal(id, 'km').replace(',', '.'), pace = rowVal(id, 'pace'), time = rowVal(id, 'time');
    var have = (km ? 1 : 0) + (pace ? 1 : 0) + (time ? 1 : 0);
    if (have !== 2) return;
    var k = Number(km), p = secFrom(pace, unit), t = RL.parseTime(time);
    if (!km) { if (t > 0 && p > 0) rowSet(id, 'km', String(Math.round(t / p * 100) / 100)); }
    else if (!pace) { if (k > 0 && t > 0) rowSet(id, 'pace', textFrom(t / k, unit)); }
    else if (k > 0 && p > 0) rowSet(id, 'time', RL.formatTime(k * p));
  }
  // Dòng đổi sang / khỏi đạp xe thì đổi nhãn và số của ô pace, như form đơn.
  function syncRowUnit(row) {
    var unit = unitOf(rowVal(row.id, 'kind'));
    if (unit === row.unit) return;
    var v = rowVal(row.id, 'pace');
    if (v) rowSet(row.id, 'pace', textFrom(secFrom(v, row.unit), unit));
    row.unit = unit;
    var n = rowEl(row.id), l = n && n.querySelector('[data-pl]'), inp = rowIn(row.id, 'pace');
    if (l) l.textContent = unit === 'kmh' ? 'Km/h' : 'Pace';
    if (inp) inp.setAttribute('inputmode', unit === 'kmh' ? 'decimal' : 'numeric');
  }

  function dupOf(id) {
    var date = rowVal(id, 'date'), km = Number(rowVal(id, 'km').replace(',', '.'));
    if (!date || !(km > 0)) return false;
    return runs.some(function (r) { return r.date === date && Math.abs((Number(r.km) || 0) - km) <= 0.05; });
  }

  function rowHtml(row) {
    return '<article class="qb-row" data-row="' + row.id + '">'
      + '<div class="qb-thumb"><img src="' + row.url + '" alt=""></div>'
      + '<div class="qb-main">'
      + '<div class="qb-st busy" data-st>Chờ đọc...</div>'
      + '<div class="qb-fields">'
      + '<label class="fld"><span>Ngày</span><input type="date" data-f="date" value="' + row.date + '"></label>'
      + '<label class="fld"><span>Loại</span><select data-f="kind"><option value="run">Chạy</option><option value="walk">Đi bộ</option><option value="bike">Đạp xe</option><option value="other">Khác</option></select></label>'
      + '<label class="fld"><span>Km</span><input type="text" inputmode="decimal" data-f="km" autocomplete="off"></label>'
      + '<label class="fld"><span data-pl>Pace</span><input type="text" inputmode="numeric" data-f="pace" autocomplete="off"></label>'
      + '<label class="fld"><span>Thời gian</span><input type="text" inputmode="numeric" data-f="time" autocomplete="off"></label>'
      + '</div></div>'
      + '<div class="qb-side">'
      + '<label class="qb-use"><input type="checkbox" data-f="use" checked> Lưu</label>'
      + '<button type="button" class="btn-sm" data-act="rm">Bỏ</button>'
      + '</div></article>';
  }

  function bulkRefresh() {
    var pending = rows.filter(function (r) { return r.state === 'wait' || r.state === 'read'; }).length;
    var use = rows.filter(function (r) { return rowIn(r.id, 'use') && rowIn(r.id, 'use').checked; }).length;
    el('qb-sum').textContent = rows.length + ' ảnh' + (pending ? ' · đang đọc ' + pending : '') + ' · sẽ lưu ' + use;
    var b = el('qb-save');
    b.disabled = pending > 0 || !use;
    b.textContent = pending ? 'Đang đọc ảnh...' : 'Lưu ' + use + ' buổi';
  }

  function pump() {
    while (active < BULK_PAR && queue.length) {
      var row = queue.shift();
      if (!findRow(row.id)) continue;          // đã bị bỏ khi còn chờ
      active++;
      readRow(row).then(function () { active--; pump(); bulkRefresh(); });
    }
  }

  function readRow(row) {
    var read = V.hasKey();
    row.state = 'read';
    rowStatus(row, read ? 'Đang đọc ảnh...' : 'Chưa có API key, nhập tay', 'busy');
    var a = V.analyze(row.file, read);
    row.blobP = a.blob;
    if (!read) { row.state = 'ok'; rowStatus(row, 'Nhập tay số liệu', ''); return Promise.resolve(); }
    return a.data.then(function (d) {
      if (!findRow(row.id)) return;
      var got = NUM.filter(function (f) { return d[f]; }).length;
      // AI trả pace phút/km: ghi vào lúc ô còn là pace, rồi đổi loại thì ô tự quy ra km/h.
      NUM.forEach(function (f) { if (d[f]) rowSet(row.id, f, f === 'pace' ? textFrom(RL.parseTime(d[f]), row.unit) : d[f]); });
      if (d.date) rowSet(row.id, 'date', d.date);
      if (d.kind) { rowSet(row.id, 'kind', d.kind); syncRowUnit(row); }
      deriveRow(row.id);
      row.state = 'ok';
      var dup = dupOf(row.id);
      if (dup && rowIn(row.id, 'use')) rowIn(row.id, 'use').checked = false;
      var kindNote = KIND_NOTE[d.kind] ? ' · ' + KIND_NOTE[d.kind] : '';
      rowStatus(row, dup ? 'Có vẻ trùng với buổi đã lưu (cùng ngày, cùng km), đã bỏ tick'
                   : got ? (d.date ? 'Đã đọc xong' : 'Đã đọc, ngày lấy theo thời điểm chụp ảnh') + kindNote : 'Không đọc được số liệu, nhập tay',
                got ? (dup ? 'err' : 'ok') : 'err');
    }).catch(function (e) {
      if (!findRow(row.id)) return;
      row.state = 'ok';
      rowStatus(row, e.message || 'Không đọc được ảnh', 'err');
    });
  }

  function addBulk(files) {
    if (!files.length) return;
    if (!bulkOn()) {
      if (photo || val('km') || val('time') || val('pace')) {
        // đang dở một form đơn: giữ nguyên, người dùng tự lưu hoặc hủy trước
        C.toast('Đang nhập dở một buổi', 'Lưu hoặc hủy buổi đó trước khi nhập hàng loạt');
        return;
      }
      el('qe').hidden = true;
      el('qb').hidden = false;
      el('qb-shoe-wrap').hidden = !S.list().length;
      el('qb-shoe').innerHTML = S.optionsHtml(S.defaultId(), 'Không chọn');
      el('qb-note').textContent = V.hasKey() ? 'Gemini đọc từng ảnh. Soát lại số liệu rồi bấm lưu.'
        : 'Chưa có API key Gemini nên không tự đọc được. Thêm ở Cài đặt, hoặc nhập tay từng dòng.';
    }
    files.forEach(function (f) {
      var row = { id: C.uid('b'), file: f, url: URL.createObjectURL(f), date: isoOf(f.lastModified),
                  state: 'wait', blobP: null, unit: 'pace' };
      rows.push(row);
      el('qb-list').insertAdjacentHTML('beforeend', rowHtml(row));
      queue.push(row);
    });
    bulkRefresh();
    pump();
  }

  function closeBulk() {
    rows.forEach(function (r) { try { URL.revokeObjectURL(r.url); } catch (e) {} });
    rows = []; queue = [];
    el('qb-list').innerHTML = '';
    el('qb').hidden = true;
    el('qe').hidden = false;
    el('qe-file').value = ''; el('qb-file').value = '';
  }

  function removeRow(id) {
    var row = findRow(id);
    if (!row) return;
    try { URL.revokeObjectURL(row.url); } catch (e) {}
    rows = rows.filter(function (r) { return r.id !== id; });
    var n = rowEl(id); if (n && n.parentNode) n.parentNode.removeChild(n);
    if (!rows.length) closeBulk(); else bulkRefresh();
  }

  function saveBulk() {
    var btn = el('qb-save');
    var link = el('qb-link').checked;
    var todo = rows.filter(function (r) { return rowIn(r.id, 'use') && rowIn(r.id, 'use').checked; });
    var saved = 0, linked = 0, failed = 0, savedRuns = [];
    btn.disabled = true;
    todo.reduce(function (p, row) {
      return p.then(function () {
        var date = rowVal(row.id, 'date'), km = rowVal(row.id, 'km').replace(',', '.');
        var ps = paceToStore(rowVal(row.id, 'pace'), row.unit), pace = ps.pace, time = rowVal(row.id, 'time');
        var err = !date ? 'Thiếu ngày' : ps.err || validate(km, pace, time, true);
        if (err) { failed++; rowStatus(row, err, 'err'); return null; }
        return row.blobP.then(function (blob) {
          var r = RL.newRun({ blob: blob });
          r.date = date; r.kind = rowVal(row.id, 'kind') || 'run'; r.km = km; r.pace = pace; r.time = time;
          r.shoeId = RL.usesShoes(r.kind) ? el('qb-shoe').value : '';
          r.cat = (km || pace || time) ? 'strava' : 'photo';
          // đi bộ / môn khác không được tính là buổi trong giáo án chạy
          var t = link && r.cat === 'strava' && r.kind === 'run' ? candidateFor(date) : null;
          if (t) { r.sessionId = t.x.id; r.blockId = t.b.id; }
          return RL.saveRun(r).then(function (ok) {
            if (ok === null) { failed++; rowStatus(row, 'Không lưu được', 'err'); return; }
            runs.unshift(r); saved++; savedRuns.push(r);
            if (t) { B.setDone(t.b, t.x.id, true); linked++; }
            removeRowSilently(row.id);
          });
        });
      });
    }, Promise.resolve()).then(function () {
      if (saved) {
        var sid = el('qb-shoe').value, shoe = sid && S.get(sid), sst = shoe && S.stat(shoe, S.usage(runs)[sid]);
        var sw = sst && sst.level !== 'ok' ? shoe.name + (sst.level === 'over' ? ' đã vượt ' : ' đã đạt 80% của ') + C.fmtKm(sst.retire) + ' km' : '';
        C.toast('Đã lưu ' + saved + ' buổi chạy', [linked ? linked + ' buổi được đánh dấu trong Lịch tập' : '', failed ? failed + ' dòng lỗi' : '', sw].filter(Boolean).join(' · '));
        if (linked) C.FX.party(linked > 1 ? 'week' : 'easy', btn);
      }
      renderRecent(); showStorage();
      addWeather(savedRuns);
      if (!rows.length) closeBulk(); else bulkRefresh();
    });
  }
  function removeRowSilently(id) {
    var row = findRow(id);
    if (row) { try { URL.revokeObjectURL(row.url); } catch (e) {} }
    rows = rows.filter(function (r) { return r.id !== id; });
    var n = rowEl(id); if (n && n.parentNode) n.parentNode.removeChild(n);
  }

  function pickFiles(list) {
    var arr = Array.prototype.slice.call(list || []).filter(function (f) { return /^image\//.test(f.type); });
    if (!arr.length) return;
    if (arr.length > 1 || bulkOn()) addBulk(arr); else pickFile(arr[0]);
  }

  /* ================= boot ================= */
  function bind() {
    on('qe-file', 'change', function (e) { pickFiles(e.target.files); e.target.value = ''; });
    on('qb-file', 'change', function (e) { pickFiles(e.target.files); e.target.value = ''; });
    on('qb-save', 'click', saveBulk);
    on('qb-cancel', 'click', closeBulk);
    on('qb-list', 'click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-act="rm"]') : null;
      var art = b && b.closest('[data-row]');
      if (art) removeRow(art.getAttribute('data-row'));
    });
    on('qb-list', 'change', function (e) {
      var art = e.target.closest ? e.target.closest('[data-row]') : null;
      if (!art) return;
      var f = e.target.getAttribute('data-f'), row = findRow(art.getAttribute('data-row'));
      if (f === 'kind' && row) syncRowUnit(row);
      if (f === 'km' || f === 'pace' || f === 'time') deriveRow(art.getAttribute('data-row'));
      bulkRefresh();
    });
    on('qe-key-save', 'click', saveKey);
    on('qe-key-in', 'keydown', function (e) { if (e.key === 'Enter') { e.stopPropagation(); e.preventDefault(); saveKey(); } });
    on('qe-clear', 'click', function () { el('qe-file').value = ''; dropPhoto(); });
    // Kéo thả ảnh vào bất cứ đâu trong form (nút chọn ảnh giờ chỉ là một nút nhỏ).
    var drop = el('qe');
    drop.addEventListener('dragover', function (e) { e.preventDefault(); drop.classList.add('over'); });
    drop.addEventListener('dragleave', function (e) { if (!drop.contains(e.relatedTarget)) drop.classList.remove('over'); });
    drop.addEventListener('drop', function (e) {
      e.preventDefault(); drop.classList.remove('over');
      pickFiles(e.dataTransfer && e.dataTransfer.files);
    });
    document.addEventListener('paste', function (e) {
      var fs = e.clipboardData && e.clipboardData.files;
      if (fs && fs.length && /^image\//.test(fs[0].type)) { e.preventDefault(); pickFiles(fs); }
    });

    NUM.forEach(function (f) {
      field(f).addEventListener('input', function () { delete auto[f]; recalc(); });
    });
    on('qe-date', 'change', function () { dateTouched = true; refreshLink(); });
    on('qe-kind', 'change', kindChanged);
    on('qe-kind-seg', 'click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-kind]') : null;
      if (!b) return;
      el('qe-kind').value = b.getAttribute('data-kind');
      kindChanged();
    });
    on('qe-days', 'click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-ago]') : null;
      if (!b) return;
      setVal('date', C.iso(C.addDays(C.today0(), -Number(b.getAttribute('data-ago')))));
      dateTouched = true;
      refreshLink();
    });
    on('qe-shoe', 'change', shoeHint);
    on('qe-save', 'click', save);
    on('qe-cancel', 'click', function () { resetForm(true); renderRecent(); });
    on('qe-recent', 'click', onRecentClick);
    on('qe-more', 'click', function () { shown += PAGE; renderRecent(); });
    // Enter chỉ lưu khi đang gõ trong form nhập — không phải ô tìm/lọc hay bảng hàng loạt.
    document.addEventListener('keydown', function (e) {
      var t = e.target;
      if (e.key === 'Enter' && t && t.tagName === 'INPUT' && t.type !== 'file' && t.closest && t.closest('#qe')) {
        e.preventDefault(); save();
      }
    });

    on('lf-q', 'input', function () {
      clearTimeout(qTimer);
      qTimer = setTimeout(function () { readFilter(); applyFilter(); }, 150);
    });
    on('lf-q', 'keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });
    ['lf-from', 'lf-to', 'lf-shoe', 'lf-sort', 'lf-photo'].forEach(function (id) {
      on(id, 'change', function () { readFilter(); applyFilter(); });
    });
    ['lf-kmin', 'lf-kmax'].forEach(function (id) {
      on(id, 'input', function () {
        clearTimeout(qTimer);
        qTimer = setTimeout(function () { readFilter(); applyFilter(); }, 250);
      });
    });
    on('lf-kind', 'click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-k]') : null;
      if (!b) return;
      filt.kind = b.getAttribute('data-k');
      syncKind(); applyFilter();
    });
    on('lf-toggle', 'click', function () {
      var box = el('lf-more'), open = box.hidden;
      box.hidden = !open;
      el('lf-toggle').setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    on('lf-clear', 'click', clearFilter);
  }

  function boot() {
    C.registerSW();
    C.lockOrientation();
    var now = new Date();
    el('log-eyebrow').textContent = C.WD[(now.getDay() + 6) % 7] + ', ' + C.fmt(now) + '/' + now.getFullYear();
    askPersist();
    bind();
    renderKey();
    var want = C.qs('date');
    resetForm(false);
    if (want && /^\d{4}-\d{2}-\d{2}$/.test(want)) { setVal('date', want); dateTouched = true; refreshLink(); }

    RL.openDB().then(function () { return RL.loadRuns(); }).then(function (all) {
      runs = all;
      renderShoeFilter();
      renderRecent();
      showStorage();
      shoeHint();
      var id = C.qs('edit'), r = id && findRun(id);
      if (r) startEdit(r);
      renderQueue();
      takeShared();
      drain();
      window.addEventListener('online', drain);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
