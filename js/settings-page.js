// Điều khiển settings.html — nhắc chạy/push, sao lưu/khôi phục dữ liệu và nhập
// lịch sử từ file activities.csv của Strava (js/strava.js).
(function () {
  'use strict';
  var C = window.Core, B = window.Backup;
  var el = function (id) { return document.getElementById(id); };
  var on = function (id, ev, fn) { var n = el(id); if (n) n.addEventListener(ev, fn); };

  var pending = null;   // dữ liệu đã đọc từ file, đang chờ bấm xác nhận

  function status(msg) { var n = el('bk-status'); if (n) n.textContent = msg || ''; }
  function busy(v) {
    ['bk-export', 'bk-import', 'bk-confirm'].forEach(function (id) {
      var n = el(id); if (n) n.disabled = !!v;
    });
  }
  function num1(v) { return C.dec(Math.round(v * 10) / 10); }
  function fmtSize(bytes) {
    if (bytes < 1024) return Math.round(bytes) + ' B';
    if (bytes < 1048576) return num1(bytes / 1024) + ' KB';
    if (bytes < 1073741824) return num1(bytes / 1048576) + ' MB';
    return num1(bytes / 1073741824) + ' GB';
  }
  function clearPending() {
    pending = null;
    var n = el('bk-confirm'); if (n) n.hidden = true;
    var f = el('bk-file'); if (f) f.value = '';
  }

  /* ---------- giao diện sáng/tối ---------- */
  // Không có thuộc tính data-theme nghĩa là để trình duyệt tự quyết theo cài
  // đặt máy; đặt "light"/"dark" thì CSS khoá cứng theo lựa chọn đó.
  function currentTheme() {
    var t = C.store.get('app-theme');
    return (t === 'light' || t === 'dark') ? t : 'auto';
  }
  function renderTheme() {
    var seg = el('th-seg');
    if (!seg) return;
    var cur = currentTheme();
    [].forEach.call(seg.querySelectorAll('[data-theme-set]'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-theme-set') === cur ? 'true' : 'false');
    });
  }
  function setTheme(t) {
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
    else { document.documentElement.removeAttribute('data-theme'); t = 'auto'; }
    C.store.set('app-theme', t);
    renderTheme();
  }

  /* ---------- đọc ảnh bằng Gemini ---------- */
  function vsStatus(msg, cls) {
    var n = el('vs-status');
    if (!n) return;
    n.textContent = msg || '';
    n.className = 'hint' + (cls ? ' ' + cls : '');
  }
  function renderVision() {
    var k = el('vs-key'), m = el('vs-model'), V = window.Vision;
    if (!k || !V) return;
    k.value = V.getKey();
    m.value = V.getModel();
    vsStatus(V.hasKey() ? 'Đã có API key.' : 'Chưa có API key — tab Nhập nhanh vẫn dùng được, chỉ không tự điền từ ảnh.');
  }
  function saveVision() {
    var V = window.Vision;
    V.setKey(el('vs-key').value);
    V.setModel(el('vs-model').value === V.DEFAULT_MODEL ? '' : el('vs-model').value);
    el('vs-model').value = V.getModel();
    vsStatus(V.hasKey() ? 'Đã lưu.' : 'Đã lưu, nhưng chưa có API key.');
  }
  function testVision() {
    saveVision();
    if (!window.Vision.hasKey()) { vsStatus('Nhập API key trước.', 'err'); return; }
    vsStatus('Đang thử kết nối...');
    window.Vision.test().then(function (ms) {
      vsStatus('Kết nối tốt: Gemini trả lời sau ' + ms + ' ms.', 'ok');
    }).catch(function (e) { vsStatus(e.message || 'Không kết nối được.', 'err'); });
  }

  /* ---------- thời tiết lúc chạy ---------- */
  var wxRuns = null, wxBusy = false, wxFound = [];   // nhật ký (để đếm buổi thiếu thời tiết), kết quả tìm
  function wxStatus(msg, cls) {
    var n = el('wx-status');
    if (!n) return;
    n.textContent = msg || '';
    n.className = 'hint' + (cls ? ' ' + cls : '');
  }
  function renderWeather() {
    var Wx = window.Weather, c = Wx.cfg(), sel = el('wx-hour');
    if (!sel) return;
    if (!sel.options.length) {
      var opts = '';
      for (var i = 4; i <= 21; i++) opts += '<option value="' + i + '">' + i + ' giờ</option>';
      sel.innerHTML = opts;
    }
    sel.value = String(Wx.hour());
    el('wx-off').hidden = !c;
    el('wx-push-wrap').hidden = !c;
    el('wx-push').checked = Wx.pushOn();
    if (!wxBusy) {
      wxStatus(c ? 'Đang dùng: ' + c.place + ' (' + C.fmtNum(c.lat, 1) + '; ' + C.fmtNum(c.lon, 1) + '), lấy số liệu lúc ' + Wx.hour() + ' giờ (giờ địa phương).'
                 : 'Đang tắt. Tìm thành phố hoặc dùng vị trí hiện tại để bật.');
    }
    renderWxFill();
  }
  function renderWxFill() {
    var Wx = window.Weather, wrap = el('wx-fill-wrap');
    if (!wrap) return;
    if (!Wx.enabled() || !wxRuns) { wrap.hidden = true; return; }
    var todo = wxRuns.filter(function (r) { return Wx.needs(r, true); });
    var redo = todo.filter(function (r) { return !!r.wx; }).length;
    wrap.hidden = !todo.length;
    el('wx-fill').textContent = 'Lấy thời tiết cho ' + todo.length + ' buổi' + (redo ? ' (' + redo + ' buổi lấy lại theo giờ mới)' : ' chưa có');
    el('wx-fill').disabled = wxBusy;
  }
  function choosePlace(p) {
    window.Weather.setPlace(p);
    el('wx-results').hidden = true;
    el('wx-results').innerHTML = '';
    renderWeather();
    C.toast('Đã bật thời tiết', p.place);
  }
  function searchPlace() {
    var q = el('wx-q').value.trim();
    if (q.length < 2) { wxStatus('Nhập tên thành phố, ví dụ Hà Nội.', 'err'); return; }
    wxStatus('Đang tìm...', 'busy');
    window.Weather.search(q).then(function (list) {
      var box = el('wx-results');
      wxFound = list;
      if (!list.length) { box.hidden = true; wxStatus('Không tìm thấy "' + q + '". Thử tên khác, có dấu hoặc không dấu.', 'err'); return; }
      box.innerHTML = list.map(function (p, i) {
        return '<button type="button" class="btn-sm" data-wx="' + i + '">' + C.esc(p.place) + '</button>';
      }).join('');
      box.hidden = false;
      wxStatus('Chọn đúng nơi bạn hay chạy.');
    }).catch(function (e) { wxStatus(e.message, 'err'); });
  }
  function usePosition() {
    wxStatus('Đang lấy vị trí...', 'busy');
    window.Weather.locate().then(choosePlace).catch(function (e) { wxStatus(e.message, 'err'); });
  }
  // Ghi lần lượt từng buổi: ghi song song nhiều giao dịch IndexedDB trên điện thoại dễ nghẽn.
  function fillWeather() {
    if (!wxRuns || wxBusy) return;
    wxBusy = true;
    renderWxFill();
    wxStatus('Đang lấy thời tiết...', 'busy');
    window.Weather.attach(wxRuns, true, function (i, n) {
      wxStatus('Đang lấy thời tiết ' + i + '/' + n + '...', 'busy');
    }).then(function (res) {
      return res.done.reduce(function (p, r) {
        return p.then(function () { return window.RunLog.saveRun(r); });
      }, Promise.resolve()).then(function () { return res; });
    }).then(function (res) {
      wxBusy = false;
      wxStatus('Đã gắn thời tiết cho ' + res.done.length + ' buổi.' + (res.failed ? ' ' + res.failed + ' lần hỏi bị lỗi: ' + res.error : ''),
               res.failed ? 'err' : 'ok');
      renderWxFill();
    }).catch(function () {
      wxBusy = false;
      wxStatus('Không lấy được thời tiết. Thử lại sau.', 'err');
      renderWxFill();
    });
  }

  /* ---------- dung lượng ---------- */
  // Ảnh chạy nằm trong IndexedDB nên cộng thẳng kích thước từng blob cho
  // chính xác; phần còn lại (vỏ app, font, bộ nhớ đệm) suy ra từ tổng mà
  // trình duyệt báo. Hạn mức là con số trình duyệt cấp cho tên miền này,
  // không phải dung lượng trống của máy.
  function renderStorage() {
    var head = el('sg-head'), meter = el('sg-meter'), legend = el('sg-legend'), note = el('sg-note');
    if (!head || !meter) return;

    function giveUp(msg) {
      head.textContent = msg;
      meter.hidden = true;
      if (legend) legend.innerHTML = '';
      if (note) note.textContent = '';
    }
    if (!navigator.storage || !navigator.storage.estimate) {
      giveUp('Trình duyệt này không cho biết dung lượng còn lại.');
      return;
    }

    Promise.all([
      navigator.storage.estimate().catch(function () { return null; }),
      window.RunLog.loadRuns().catch(function () { return []; }),
      navigator.storage.persisted ? navigator.storage.persisted().catch(function () { return false; }) : Promise.resolve(false)
    ]).then(function (r) {
      var est = r[0], runs = r[1] || [], persisted = r[2];
      var photoBytes = 0;
      runs.forEach(function (x) {
        if (x.blob) photoBytes += x.blob.size || 0;
        if (x.url) { try { URL.revokeObjectURL(x.url); } catch (e) {} }
      });
      if (!est || !est.quota) { giveUp('Trình duyệt này không cho biết dung lượng còn lại.'); return; }

      var quota = est.quota, used = est.usage || 0;
      if (photoBytes > used) photoBytes = used;        // ước lượng của trình duyệt có thể lệch chút
      var appBytes = Math.max(0, used - photoBytes);
      var free = Math.max(0, quota - used);

      head.textContent = 'Đã dùng ' + fmtSize(used) + ' trong khoảng ' + fmtSize(quota) + ' trình duyệt cho phép.';
      meter.hidden = false;
      meter.innerHTML =
        (photoBytes > 0 ? '<i class="m-photo" style="width:' + (photoBytes / quota * 100).toFixed(3) + '%"></i>' : '') +
        (appBytes > 0 ? '<i class="m-app" style="width:' + (appBytes / quota * 100).toFixed(3) + '%"></i>' : '');
      meter.setAttribute('aria-label',
        'Đã dùng ' + fmtSize(used) + ' trên ' + fmtSize(quota) + ', còn trống ' + fmtSize(free));

      legend.innerHTML =
        '<span><i class="meter-dot m-photo"></i>Ảnh chạy ' + fmtSize(photoBytes) + '</span>' +
        '<span><i class="meter-dot m-app"></i>App &amp; bộ nhớ đệm ' + fmtSize(appBytes) + '</span>' +
        '<span><i class="meter-dot m-free"></i>Còn trống ' + fmtSize(free) + '</span>';

      var avg = (runs.length && photoBytes) ? photoBytes / runs.length : 250 * 1024;
      var more = Math.floor(free / avg);
      var avgText = runs.length ? ' (ảnh của bạn trung bình ' + fmtSize(avg) + ').' : ' (tính theo cỡ ảnh thường gặp, khoảng 250 KB).';
      note.textContent = (more >= 10000 ? 'Còn rất nhiều chỗ cho ảnh' : 'Còn đủ chỗ cho khoảng ' + more.toLocaleString(C.LOCALE) + ' ảnh nữa') + avgText
        + (persisted
            ? ' Dữ liệu đã được đánh dấu lưu bền.'
            : ' Dữ liệu chưa được đánh dấu lưu bền — trình duyệt có thể tự xoá khi máy đầy, nên thỉnh thoảng xuất file sao lưu ở dưới.');
    }).catch(function () {
      giveUp('Không đọc được dung lượng.');
    });
  }

  /* ---------- xuất ---------- */
  function doExport() {
    busy(true);
    status('Đang gói dữ liệu...');
    B.exportAll(function (done, total) {
      if (total) status('Đang gói ảnh ' + done + '/' + total + '...');
    }).then(function (r) {
      busy(false);
      if (r.how === 'cancelled') { status('Đã huỷ.'); return; }
      status('Xong: ' + r.name + ' · ' + r.runs + ' bản ghi · ' + fmtSize(r.bytes)
        + (r.how === 'shared' ? '. Chọn "Lưu vào Tệp" để giữ lại.' : '.'));
      C.toast('Đã xuất dữ liệu', fmtSize(r.bytes));
    }).catch(function () {
      busy(false);
      status('Không xuất được dữ liệu. Thử lại hoặc kiểm tra dung lượng máy.');
    });
  }

  /* ---------- nhập ---------- */
  function readFile(file) {
    if (!file) return;
    busy(true);
    status('Đang đọc file...');
    var fr = new FileReader();
    fr.onload = function () {
      busy(false);
      try {
        pending = B.parse(String(fr.result));
      } catch (e) {
        clearPending();
        status('File không đúng định dạng sao lưu của app.');
        return;
      }
      var s = B.summary(pending);
      var when = '';
      try { when = new Date(s.exportedAt).toLocaleDateString(C.LOCALE); } catch (e) {}
      status('File' + (when ? ' ngày ' + when : '') + ': ' + s.races + ' giải · ' + s.blocks
        + ' giáo án · ' + s.done + ' buổi đã đánh dấu · ' + s.goals + ' mục tiêu · '
        + s.runs + ' buổi chạy (' + s.photos + ' có ảnh). Bấm "Xác nhận khôi phục" để gộp vào dữ liệu hiện có.');
      el('bk-confirm').hidden = false;
    };
    fr.onerror = function () { busy(false); clearPending(); status('Không đọc được file.'); };
    fr.readAsText(file);
  }

  function doImport() {
    if (!pending) return;
    busy(true);
    status('Đang khôi phục...');
    B.apply(pending).then(function () {
      status('Đã khôi phục xong. Đang tải lại app...');
      C.toast('Đã khôi phục dữ liệu', 'App sẽ tải lại');
      setTimeout(function () { window.location.reload(); }, 1200);
    }).catch(function () {
      busy(false);
      clearPending();
      status('Khôi phục thất bại. Dữ liệu cũ vẫn còn nguyên.');
    });
  }

  /* ---------- nhập từ Strava ---------- */
  // Đọc activities.csv, bỏ những buổi đã có rồi mới lưu. Đọc và lọc xong mới
  // hiện nút xác nhận, để không bao giờ ghi vào nhật ký mà chưa ai nhìn thấy
  // trước là sẽ thêm bao nhiêu buổi.
  var imReady = null;   // { add, dup, parsed } đang chờ bấm xác nhận
  var IM_SHOW = 8;      // số dòng xem trước

  function imStatus(msg) { var n = el('im-status'); if (n) n.textContent = msg || ''; }
  function imBusy(v) {
    ['im-pick', 'im-confirm'].forEach(function (id) { var n = el(id); if (n) n.disabled = !!v; });
  }
  function imClear() {
    imReady = null;
    var n = el('im-confirm'); if (n) n.hidden = true;
    var r = el('im-rows'); if (r) r.innerHTML = '';
    var f = el('im-file'); if (f) f.value = '';
  }
  function imDate(iso) { var d = C.fromIso(iso); return C.fmt(d) + '/' + d.getFullYear(); }
  function imKind(k) { return k === 'bike' ? 'Đạp xe' : k === 'walk' ? 'Đi bộ' : 'Chạy'; }
  function imPreview(rows, more) {
    var RL = window.RunLog;
    return rows.map(function (r) {
      return '<div class="r"><span class="k">' + imDate(r.date) + ' · ' + imKind(r.kind) + '</span>'
        + '<b class="num">' + (r.km > 0 ? C.fmtKm(r.km) + ' km' : '—') + '</b>'
        + '<span class="num">' + (r.sec > 0 ? RL.formatTime(r.sec) : '—') + '</span></div>';
    }).join('') + (more > 0 ? '<div class="more">… và ' + more + ' buổi nữa</div>' : '');
  }

  function imRead(file) {
    if (!file) return;
    imBusy(true);
    imStatus('Đang đọc file...');
    var fr = new FileReader();
    fr.onload = function () {
      var res;
      try { res = window.Strava.parse(String(fr.result)); } catch (e) { res = { error: 'bad' }; }
      if (res.error === 'no_columns') {
        imBusy(false); imClear();
        imStatus('Không thấy cột ngày và quãng đường. Hãy chọn đúng file activities.csv trong bản lưu trữ Strava.');
        return;
      }
      if (res.error || !res.rows.length) {
        imBusy(false); imClear();
        imStatus(res.error ? 'File không đọc được. Hãy chọn đúng file activities.csv.'
          : 'Không có buổi chạy, đi bộ hay đạp xe nào trong file.');
        return;
      }
      // So với nhật ký hiện có ngay lúc này, không dùng bản đã nạp từ trước.
      window.RunLog.loadRuns().then(function (all) {
        all.forEach(function (r) { if (r.url) { try { URL.revokeObjectURL(r.url); } catch (e) {} } });
        var plan = window.Strava.plan(res.rows, all);
        imBusy(false);
        imReady = plan;
        if (!plan.add.length) {
          imClear();
          imStatus('Đã đọc ' + res.rows.length + ' buổi, tất cả đều đã có trong nhật ký. Không cần nhập thêm.');
          return;
        }
        var first = plan.add[0].date, last = plan.add[plan.add.length - 1].date;
        imStatus('Sẽ thêm ' + plan.add.length + ' buổi, từ ' + imDate(first) + ' đến ' + imDate(last) + '.'
          + (plan.dup ? ' Bỏ qua ' + plan.dup + ' buổi đã có.' : '')
          + (res.other ? ' Bỏ qua ' + res.other + ' hoạt động không phải chạy, đi bộ hay đạp xe.' : '')
          + (res.noDate ? ' Bỏ qua ' + res.noDate + ' dòng không đọc được ngày.' : '')
          + ' Bấm "Xác nhận nhập" để lưu vào nhật ký.');
        el('im-rows').innerHTML = imPreview(plan.add.slice(0, IM_SHOW), plan.add.length - IM_SHOW);
        el('im-confirm').hidden = false;
      }).catch(function () {
        imBusy(false); imClear();
        imStatus('Không đọc được nhật ký hiện có. Thử lại sau.');
      });
    };
    fr.onerror = function () { imBusy(false); imClear(); imStatus('Không đọc được file.'); };
    fr.readAsText(file);
  }

  function imSave() {
    if (!imReady || !imReady.add.length) return;
    var total = imReady.add.length;
    imBusy(true);
    imStatus('Đang lưu 0/' + total + '...');
    window.Strava.save(imReady.add, function (done) {
      imStatus('Đang lưu ' + done + '/' + total + '...');
    }).then(function (done) {
      imStatus('Đã thêm ' + done + ' buổi vào nhật ký. Đang tải lại app...');
      C.toast('Đã nhập từ Strava', done + ' buổi');
      setTimeout(function () { window.location.reload(); }, 1200);
    }).catch(function () {
      imBusy(false);
      imClear();
      imStatus('Nhập thất bại. Những buổi đã lưu vẫn còn, chọn lại file để nhập tiếp phần còn thiếu.');
    });
  }

  function boot() {
    var d = new Date();
    el('se-eyebrow').textContent = C.WD[(d.getDay() + 6) % 7] + ', ' + C.fmt(d) + '/' + d.getFullYear();

    on('nt-toggle', 'click', function () { window.Notify.toggle(); });
    on('nt-time', 'change', function (e) { window.Notify.setTime(e.target.value); });
    on('nt-test', 'click', function () { window.Notify.test(); });
    on('nt-health', 'click', function () { window.Notify.health(); });

    renderTheme();
    renderStorage();
    renderVision();
    on('vs-save', 'click', saveVision);
    on('vs-test', 'click', testVision);
    on('vs-clear', 'click', function () { el('vs-key').value = ''; saveVision(); });

    renderWeather();
    on('wx-search', 'click', searchPlace);
    on('wx-q', 'keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); searchPlace(); } });
    on('wx-gps', 'click', usePosition);
    on('wx-off', 'click', function () { window.Weather.disable(); window.Notify.resync(); renderWeather(); C.toast('Đã tắt thời tiết', 'Số liệu đã gắn vẫn được giữ'); });
    on('wx-hour', 'change', function (e) { window.Weather.setHour(e.target.value); renderWeather(); });
    on('wx-fill', 'click', fillWeather);
    on('wx-push', 'change', function (e) {
      window.Weather.setPush(e.target.checked);
      window.Notify.resync();
      C.toast(e.target.checked ? 'Thông báo sáng sẽ kèm thời tiết' : 'Thông báo sáng không kèm thời tiết', e.target.checked ? 'Cần đang bật nhắc chạy bằng push' : '');
    });
    on('wx-results', 'click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-wx]') : null, p = b && wxFound[Number(b.getAttribute('data-wx'))];
      if (p) choosePlace(p);
    });
    window.RunLog.loadRuns().then(function (all) {
      all.forEach(function (r) { if (r.url) { try { URL.revokeObjectURL(r.url); } catch (e) {} } });
      wxRuns = all;
      renderWxFill();
    }).catch(function () {});

    // Ngôn ngữ: đổi xong tải lại trang để mọi chữ (kể cả số, ngày) theo ngôn ngữ mới.
    var ls = el('lang-seg'), cur = window.I18n && window.I18n.isEn() ? 'en' : 'vi';
    if (ls) {
      [].forEach.call(ls.querySelectorAll('[data-lang-set]'), function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-lang-set') === cur ? 'true' : 'false');
      });
      ls.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('[data-lang-set]') : null;
        if (b && window.I18n) window.I18n.choose(b.getAttribute('data-lang-set'));
      });
    }

    var seg = el('th-seg');
    if (seg) seg.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-theme-set]') : null;
      if (b) setTheme(b.getAttribute('data-theme-set'));
    });

    on('bk-export', 'click', doExport);
    on('bk-import', 'click', function () { clearPending(); status(''); el('bk-file').click(); });
    on('bk-file', 'change', function (e) { readFile(e.target.files && e.target.files[0]); });
    on('bk-confirm', 'click', doImport);

    on('im-pick', 'click', function () { imClear(); imStatus(''); el('im-file').click(); });
    on('im-file', 'change', function (e) { imRead(e.target.files && e.target.files[0]); });
    on('im-confirm', 'click', imSave);

    window.Notify.init();
    C.registerSW();
    C.lockOrientation();
  }

  boot();
})();
