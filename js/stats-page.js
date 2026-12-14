// Điều khiển stats.html — tổng quan tuần, số liệu so với kỳ trước, lịch hoạt
// động, khối lượng, tải tập luyện, xu hướng pace, phân bố cự ly, PR, dự đoán,
// mục tiêu, tổng kết năm, giày và báo cáo AI. Biểu đồ dựng bằng js/charts.js.
(function () {
  'use strict';
  var C = window.Core, B = window.Blocks, RL = window.RunLog, G = window.Goals, S = window.Shoes, CH = window.Charts;
  var W = window.Weather;
  var el = function (id) { return document.getElementById(id); };
  var on = function (id, ev, fn) { var n = el(id); if (n) n.addEventListener(ev, fn); };
  var runs = [];
  var SHORT = C.WDS;

  /* ================= tiện ích ================= */
  // Chữ nằm ngoài DOM (nhãn vẽ trên canvas) phải tự dịch, i18n không với tới.
  function T(x) { return window.I18n ? window.I18n.t(x) : x; }
  function wdName(d) { return C.WD[(d.getDay() + 6) % 7]; }
  function fullDate(d) { return C.fmt(d) + '/' + d.getFullYear(); }
  // Buổi tính vào km chạy (không gồm đi bộ, đạp xe); đạp xe có mục riêng.
  function isRun(r) { return RL.countsKm(r) && !!r.date && Number(r.km) > 0; }
  function isBike(r) { return r.kind === 'bike' && !!r.date && Number(r.km) > 0; }
  function between(r, a, b) { var d = C.fromIso(r.date); return d >= a && d <= b; }
  function countIn(a, b) { return runs.filter(function (r) { return isRun(r) && between(r, a, b); }).length; }
  function dayKm() {
    var m = {};
    runs.forEach(function (r) { if (isRun(r)) m[r.date] = (m[r.date] || 0) + Number(r.km); });
    return m;
  }
  function longestStreak(keys) {
    var best = 0, cur = 0, prev = null;
    keys.slice().sort().forEach(function (k) {
      var d = C.fromIso(k);
      cur = prev && Math.round((d - prev) / 864e5) === 1 ? cur + 1 : 1;
      if (cur > best) best = cur;
      prev = d;
    });
    return best;
  }
  // Pace trung bình (tổng giây / tổng km) của buổi chạy cách hôm nay [from, to) ngày.
  function paceAvg(from, to) {
    var t0 = C.today0(), km = 0, sec = 0;
    runs.forEach(function (r) {
      var k = Number(r.km), s = RL.parseTime(r.time);
      if (r.kind !== 'run' || !(k > 0) || !(s > 0) || !r.date) return;
      var age = Math.round((t0 - C.fromIso(r.date)) / 864e5);
      if (age >= from && age < to) { km += k; sec += s; }
    });
    return km ? Math.round(sec / km) : 0;
  }
  // good: true = tăng là tốt, false = giảm là tốt
  function delta(diff, text, basis, upIsGood) {
    if (!diff) return '<span class="delta flat"><b>Không đổi</b> ' + C.esc(basis) + '</span>';
    var good = diff > 0 === upIsGood;
    return '<span class="delta ' + (good ? 'good' : 'bad') + '"><b>' + (diff > 0 ? '▲ ' : '▼ ') + C.esc(text) + '</b> ' + C.esc(basis) + '</span>';
  }
  function pctText(v) { return Math.round(v) + '%'; }
  // fig(v, l): cách dùng cũ, v là chuỗi đã định dạng, có thể kèm <small>đơn vị</small>.
  // fig(v, l, n, fmt, u): con số đếm lên — v chỉ còn phần số, u là đơn vị tách riêng.
  // Đơn vị PHẢI nằm ngoài vùng translate="no", nếu không những chữ như "ngày" sẽ
  // không được dịch sang tiếng Anh. Còn translate="no" quanh con số là bắt buộc,
  // nếu không MutationObserver của i18n.js chạy lại ở từng khung hình.
  function fig(v, l, n, fmt, u) {
    var body = n == null ? v
      : '<span translate="no" data-n="' + n + '" data-fmt="' + (fmt || 'int') + '">' + v + '</span>'
        + (u ? '<small>' + u + '</small>' : '');
    return '<div class="fig"><b>' + body + '</b><span>' + C.esc(l) + '</span></div>';
  }
  var FIG_FMT = { km: C.fmtKm, pct: pctText, int: function (v) { return C.dec(String(Math.round(v))); } };
  function countAll(host) {
    if (!host || !host.querySelectorAll) return;
    var ns = host.querySelectorAll('[data-n]'), i, v;
    for (i = 0; i < ns.length; i++) {
      v = Number(ns[i].getAttribute('data-n'));
      // Số không hợp lệ thì giữ nguyên chuỗi nơi gọi đã dựng, đừng ghi đè bằng 0.
      if (!isFinite(v)) continue;
      C.countUp(ns[i], v, FIG_FMT[ns[i].getAttribute('data-fmt')] || FIG_FMT.int);
    }
  }

  function renderHeader() {
    var d = new Date();
    el('st-eyebrow').textContent = wdName(d) + ', ' + fullDate(d);
  }

  /* ================= tuần này ================= */
  // Mốc so sánh ưu tiên mục tiêu km/tuần người dùng đặt; chưa đặt thì lấy
  // trung bình 8 tuần trước làm chuẩn để vòng vẫn có ý nghĩa.
  function renderWeek() {
    var t0 = C.today0(), wk = RL.thisWeekRange(t0);
    var km = RL.kmBetween(runs, wk.start, wk.end), sessions = countIn(wk.start, wk.end);
    var lastKm = RL.kmBetween(runs, C.addDays(wk.start, -7), C.addDays(wk.end, -7));
    var goal = G.all().filter(function (g) { return g.type === 'weekly_km' && g.target > 0; })[0];
    var prev = RL.weeklyKmSeries(runs, 9).slice(0, 8);
    var avg = prev.reduce(function (a, w) { return a + w.km; }, 0) / (prev.length || 1);
    var target = goal ? Number(goal.target) : avg;
    var pctRaw = target > 0 ? Math.round(km / target * 100) : 0, pct = Math.min(100, pctRaw);

    el('week-range').textContent = C.fmt(wk.start) + ' – ' + C.fmt(wk.end);
    var R = 52, CIRC = 2 * Math.PI * R;
    el('week-ring').innerHTML =
      '<svg class="ring" viewBox="0 0 120 120" role="img" aria-label="Đã chạy ' + C.fmtKm(km) + ' km tuần này' + (target > 0 ? ', đạt ' + pctRaw + '%' : '') + '">' +
      '<defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">' +
      '<stop class="ring-g1" offset="0%"/><stop class="ring-g2" offset="100%"/></linearGradient></defs>' +
      '<circle class="ring-track" cx="60" cy="60" r="' + R + '"/>' +
      '<circle class="ring-fill" cx="60" cy="60" r="' + R + '" stroke-dasharray="' + CIRC.toFixed(1) + '"' +
      ' stroke-dashoffset="' + CIRC.toFixed(1) + '"/>' +
      '</svg>' +
      '<div class="ring-center"><div class="ring-v" translate="no">' + C.fmtKm(km) + '</div><div class="ring-l">km</div></div>';
    el('week-ring').classList.toggle('hit', pctRaw >= 100);
    C.sweepRing(el('week-ring'), (CIRC * (1 - pct / 100)).toFixed(1));
    C.countUp(el('week-ring').querySelector('.ring-v'), km, C.fmtKm);

    var basis = goal
      ? 'mục tiêu ' + C.fmtNum(goal.target) + ' km/tuần'
      : (avg > 0 ? 'so với trung bình 8 tuần (' + C.fmtKm(avg) + ' km)' : 'chưa có mốc so sánh, đặt mục tiêu ở dưới');
    el('week-side').innerHTML =
      '<div class="ring-stat lead"><b translate="no">' + (target > 0 ? pctRaw + '%' : '—') + '</b><span>' + C.esc(basis) + '</span></div>' +
      '<div class="ring-stat"><b>' + sessions + '</b><span>buổi chạy</span></div>' +
      '<div class="ring-stat"><b>' + C.fmtKm(lastKm) + '</b><span>km tuần trước</span></div>';
    if (target > 0) C.countUp(el('week-side').querySelector('.ring-stat.lead b'), pctRaw, pctText);

    var days = dayKm(), vals = [], max = 0, i;
    for (i = 0; i < 7; i++) { vals[i] = days[C.iso(C.addDays(wk.start, i))] || 0; if (vals[i] > max) max = vals[i]; }
    var box = el('week-days');
    box.innerHTML = vals.map(function (v, i) {
      var d = C.addDays(wk.start, i), fut = d > t0, today = d.getTime() === t0.getTime();
      return '<div class="wd' + (v ? ' on' : '') + (fut ? ' fut' : '') + (today ? ' today' : '') + '" tabindex="0"'
        + CH.tipAttrs(wdName(d) + ', ' + C.fmt(d), v ? C.fmtKm(v) + ' km|đã chạy' : fut ? '|chưa tới' : '|nghỉ') + '>'
        + '<div class="wd-track"><i style="height:' + (v ? Math.max(8, v / max * 100) : 0).toFixed(1) + '%"></i></div>'
        + '<b>' + SHORT[i] + '</b><span class="num">' + (v ? C.fmtKm(v) : fut ? '' : '·') + '</span></div>';
    }).join('');
    CH.bindTips(box);
  }

  /* ================= số liệu so với kỳ trước ================= */
  function renderTiles() {
    var t0 = C.today0(), P = window.Predict;
    var mS = new Date(t0.getFullYear(), t0.getMonth(), 1);
    var pmS = new Date(t0.getFullYear(), t0.getMonth() - 1, 1);
    var pmLast = new Date(t0.getFullYear(), t0.getMonth(), 0).getDate();
    var pmE = new Date(pmS.getFullYear(), pmS.getMonth(), Math.min(t0.getDate(), pmLast));
    var mKm = RL.kmBetween(runs, mS, t0), pmKm = RL.kmBetween(runs, pmS, pmE);
    var mN = countIn(mS, t0), pmN = countIn(pmS, pmE);
    var ws = G.weekStreak(runs);
    var a30 = paceAvg(0, 30), p30 = paceAvg(30, 60);
    var real = runs.filter(isRun);
    var totalKm = real.reduce(function (a, r) { return a + Number(r.km); }, 0);
    var first = real.reduce(function (a, r) { return !a || r.date < a ? r.date : a; }, '');
    var totalSec = RL.totalTimeSecs(runs);
    var timed = runs.filter(function (r) { return RL.parseTime(r.time) > 0; });
    var basis = 'so với cùng kỳ tháng trước';

    var kmD = !pmKm ? '<span class="delta flat">' + (mKm ? 'Cùng kỳ tháng trước chưa chạy' : 'Chưa có buổi nào tháng này') + '</span>'
      : delta(Math.round((mKm - pmKm) / pmKm * 100), Math.abs(Math.round((mKm - pmKm) / pmKm * 100)) + '%', basis, true);
    var nD = !pmN && !mN ? '<span class="delta flat">Chưa có buổi nào</span>' : delta(mN - pmN, Math.abs(mN - pmN) + ' buổi', basis, true);
    var pD = !a30 ? '<span class="delta flat">Cần buổi có ghi thời gian</span>'
      : !p30 ? '<span class="delta flat">Chưa có dữ liệu 30 ngày trước đó</span>'
      : delta(a30 - p30, (a30 < p30 ? 'nhanh hơn ' : 'chậm hơn ') + Math.abs(a30 - p30) + ' giây', 'so với 30 ngày trước', false);

    var tiles = [
      { l: 'Km tháng này', v: C.fmtKm(mKm), u: 'km', s: kmD },
      { l: 'Buổi chạy tháng này', v: mN, u: 'buổi', s: nD },
      { l: 'Chuỗi tuần đạt', v: ws.n, u: 'tuần',
        s: '<span class="tile-s">' + C.esc(G.weekProgressText(ws) + ' · dài nhất ' + ws.best + ' tuần') + '</span>' },
      { l: 'Pace trung bình 30 ngày', v: a30 ? P.paceText(a30) : '—', u: a30 ? '/km' : '', s: pD },
      { l: 'Tổng quãng đường', v: C.fmtKm(totalKm), u: 'km', s: '<span class="tile-s">' + real.length + ' buổi' + (first ? ' từ ' + fullDate(C.fromIso(first)) : '') + '</span>' },
      { l: 'Tổng thời gian', v: C.esc(C.fmtDuration(totalSec)), u: '', s: '<span class="tile-s">' + (timed.length ? 'Trung bình ' + Math.round(totalSec / timed.length / 60) + ' phút mỗi buổi' : 'Chưa có buổi ghi thời gian') + '</span>' }
    ];
    el('stat-grid').innerHTML = tiles.map(function (t) {
      return '<div class="tile"><div class="tile-l">' + C.esc(t.l) + '</div>'
        + '<div class="tile-v">' + t.v + (t.u ? '<small>' + t.u + '</small>' : '') + '</div>' + t.s + '</div>';
    }).join('');
  }

  /* ================= lịch hoạt động ================= */
  var hmWeeks = 0;
  function heatWeeks() {
    var w = el('hm-box').clientWidth || 300;
    return Math.max(12, Math.min(26, Math.floor((w - 28) / 19)));
  }
  function level(km) { return !km ? 0 : km < 5 ? 1 : km < 10 ? 2 : km < 15 ? 3 : 4; }
  function renderHeatmap() {
    var box = el('hm-box'), t0 = C.today0(), weeks = heatWeeks(), days = dayKm(), bike = {};
    runs.forEach(function (r) { if (isBike(r)) bike[r.date] = (bike[r.date] || 0) + Number(r.km); });
    hmWeeks = weeks;
    // Màu ô theo km chạy. Ngày chỉ đạp xe có viền riêng, vì nó vẫn giữ chuỗi ngày.
    box.innerHTML = CH.heatmap({
      days: days, weeks: weeks, today: t0, level: level,
      cls: function (d, km) { return !km && bike[C.iso(d)] ? 'bike' : ''; },
      tip: function (d, km) {
        var b = bike[C.iso(d)], rows = [];
        if (km) rows.push(C.fmtKm(km) + ' km|đã chạy');
        if (b) rows.push(C.fmtKm(b) + ' km|đạp xe');
        return [wdName(d) + ', ' + fullDate(d), rows.length ? rows.join('~') : '|nghỉ'];
      }
    });
    var start = C.addDays(t0, -((t0.getDay() + 6) % 7) - 7 * (weeks - 1));
    function inRange(k) { var d = C.fromIso(k); return d >= start && d <= t0; }
    var keys = Object.keys(days).filter(inRange);
    var active = Object.keys(RL.activeDays(runs)).filter(inRange);
    var km = keys.reduce(function (a, k) { return a + days[k]; }, 0);
    el('hm-range').textContent = weeks + ' tuần gần nhất';
    var curStreak = RL.computeStreak(runs), bestStreak = longestStreak(active);
    el('hm-figs').innerHTML = fig(keys.length, 'ngày có chạy', keys.length)
      + fig(C.fmtKm(km), 'tổng quãng đường', km, 'km', 'km')
      + fig(curStreak, 'chuỗi ngày hiện tại', curStreak, 'int', 'ngày')
      + fig(bestStreak, 'chuỗi ngày dài nhất', bestStreak, 'int', 'ngày');
    countAll(el('hm-figs'));
    var grid = box.querySelector('.hm-grid');
    grid.setAttribute('role', 'img');
    grid.setAttribute('aria-label', keys.length + ' ngày có chạy trong ' + weeks + ' tuần gần nhất, tổng ' + C.fmtKm(km) + ' km');
    CH.bindTips(box);
  }

  /* ================= khối lượng theo tuần / tháng ================= */
  var volMode = C.store.get('app-stats-vol') === 'month' ? 'month' : 'week';
  function syncVolSeg() {
    [].forEach.call(el('vol-seg').querySelectorAll('[data-vol]'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-vol') === volMode ? 'true' : 'false');
    });
  }
  function renderVolume() {
    var t0 = C.today0(), items = [], rows = [], week = volMode === 'week';
    function push(label, name, a, b, km, now) {
      var n = countIn(a, b), head = name + (now ? (week ? ' (tuần này)' : ' (tháng này)') : '');
      items.push({ label: label, value: km, now: now, head: head,
                   rows: C.fmtKm(km) + ' km|quãng đường~' + n + '|buổi chạy',
                   aria: head + ': ' + C.fmtKm(km) + ' km, ' + n + ' buổi' });
      rows.push([name, C.fmtKm(km), String(n)]);
    }
    if (week) {
      RL.weeklyKmSeries(runs, 12).forEach(function (w, i, all) {
        var now = i === all.length - 1;
        push(now ? 'Nay' : C.fmt(w.start), 'Tuần ' + C.fmt(w.start) + ' – ' + C.fmt(w.end), w.start, w.end, w.km, now);
      });
    } else {
      for (var i = 11; i >= 0; i--) {
        var s = new Date(t0.getFullYear(), t0.getMonth() - i, 1), e = new Date(s.getFullYear(), s.getMonth() + 1, 0);
        push(C.monthShort(s.getMonth()), 'Tháng ' + (s.getMonth() + 1) + '/' + s.getFullYear(), s, e, RL.kmBetween(runs, s, e), i === 0);
      }
    }
    // Trung bình chỉ tính các kỳ đã xong, kể từ kỳ đầu tiên có chạy.
    var past = items.slice(0, -1), firstIdx = -1;
    past.forEach(function (it, i) { if (firstIdx < 0 && it.value > 0) firstIdx = i; });
    var used = firstIdx < 0 ? [] : past.slice(firstIdx);
    var avg = used.length ? used.reduce(function (a, it) { return a + it.value; }, 0) / used.length : 0;
    var total = items.reduce(function (a, it) { return a + it.value; }, 0), peak = items[0];
    items.forEach(function (it) { if (it.value > peak.value) peak = it; });

    el('vol-chart').innerHTML = CH.columns({ items: items, avg: avg, fmt: function (v) { return C.fmtNum(v, 1); } });
    CH.bindTips(el('vol-chart'));
    var unit = week ? 'tuần' : 'tháng';
    el('vol-legend').innerHTML = '<span><i class="lk-bar"></i>Km mỗi ' + unit + '</span>'
      + '<span><i class="lk-bar now"></i>' + (week ? 'Tuần' : 'Tháng') + ' này, đang chạy</span>'
      + (avg ? '<span><i class="lk-ref"></i>Trung bình ' + used.length + ' ' + unit + ' trước</span>' : '');
    el('vol-sum').textContent = total
      ? 'Tổng ' + C.fmtKm(total) + ' km trong 12 ' + unit + ' gần nhất. Cao nhất ' + C.fmtKm(peak.value) + ' km (' + peak.head.replace(/ \(.*\)$/, '') + ').'
      : 'Chưa có buổi chạy nào trong 12 ' + unit + ' gần nhất.';
    el('vol-table').innerHTML = CH.table([week ? 'Tuần' : 'Tháng', 'Km', 'Buổi'], rows.slice().reverse());
  }

  /* ================= nhận xét xu hướng ================= */
  function renderInsights() {
    var series = RL.weeklyKmSeries(runs, 8), notes = [];
    var curWeek = series[series.length - 1].km;
    var prevAvg = series.slice(0, -1).reduce(function (a, w) { return a + w.km; }, 0) / Math.max(1, series.length - 1);
    if (prevAvg > 0 && curWeek > prevAvg * 1.1) {
      notes.push(['warn', 'Km tuần này (' + C.fmtKm(curWeek) + ') cao hơn trung bình 7 tuần trước (' + C.fmtKm(prevAvg) + ') hơn 10%. Nguyên tắc tăng tải không quá 10%/tuần, cân nhắc giữ nhịp hoặc thêm một buổi nghỉ.']);
    } else if (prevAvg > 0 && curWeek < prevAvg * 0.6) {
      notes.push(['info', 'Km tuần này thấp hơn nhiều so với trung bình gần đây. Nếu không phải tuần giảm tải chủ động, có thể bù nhẹ nhàng vào cuối tuần.']);
    }
    var activeBlocks = B.list().filter(B.isActive);
    if (activeBlocks.length) {
      var qTotal = 0, qDone = 0, lTotal = 0, lDone = 0, t0 = C.today0(), from = C.addDays(t0, -27);
      activeBlocks.forEach(function (b) {
        B.sessionsOf(b).list.forEach(function (x) {
          if (x.date < from || x.date > t0) return;
          if (x.s.type === 'quality') { qTotal++; if (b.done[x.id]) qDone++; }
          if (x.s.type === 'long') { lTotal++; if (b.done[x.id]) lDone++; }
        });
      });
      if (qTotal) notes.push([qDone / qTotal >= 0.8 ? 'ok' : 'warn', 'Buổi chất lượng 4 tuần gần đây: hoàn thành ' + qDone + '/' + qTotal + '.']);
      if (lTotal) notes.push([lDone / lTotal >= 0.8 ? 'ok' : 'warn', 'Buổi chạy dài 4 tuần gần đây: hoàn thành ' + lDone + '/' + lTotal + '.']);
    }
    if (!notes.length) notes.push(['info', 'Chưa đủ dữ liệu để đưa ra nhận xét, cứ tiếp tục ghi nhật ký đều đặn.']);
    el('analysis-notes').innerHTML = notes.slice(0, 3).map(function (n) {
      return '<li class="' + n[0] + '">' + C.esc(n[1]) + '</li>';
    }).join('');
  }

  /* ================= tải tập luyện ================= */
  var loadWidth = 0, loadData = null;
  var ZONE_NOTE = {
    low: ['info', 'Tải 7 ngày thấp hơn 80% mức quen thuộc. Hợp lý nếu đang tuần giảm tải, vừa ốm hay đi xa; kéo dài nhiều tuần thì thể lực sẽ giảm dần.'],
    ok: ['ok', 'Tải 7 ngày nằm trong vùng an toàn, 0,8–1,3 lần mức quen thuộc của 4 tuần trước.'],
    high: ['warn', 'Tải 7 ngày cao hơn 30% so với mức quen thuộc. Giữ nguyên khối lượng tuần tới thay vì tăng tiếp, và ưu tiên ngủ đủ.'],
    over: ['warn', 'Tải 7 ngày cao hơn 50% so với mức quen thuộc, kiểu tăng đột ngột hay đi kèm chấn thương. Cân nhắc đổi buổi chất lượng kế tiếp thành chạy nhẹ.']
  };
  function ratioText(v) { return C.fmtNum(v, 2); }

  function renderLoad() {
    var L = window.Load, box = el('load-chart'), t0 = C.today0();
    var d = loadData = L.compute(runs, 84), now = d.now, z = d.zone;
    loadWidth = box.clientWidth;

    var chip = el('load-zone');
    chip.hidden = !z;
    if (z) { chip.textContent = z.label; chip.className = 'chip lz-' + z.key; }
    el('load-figs').innerHTML = fig(C.fmtKm(now.acute) + '<small>km</small>', 'tải 7 ngày qua')
      + fig(C.fmtKm(now.chronic) + '<small>km</small>', 'TB tuần, 4 tuần trước')
      + fig(now.ratio != null ? ratioText(now.ratio) : '—', 'tỷ lệ');

    var pts = d.series.map(function (p) {
      return { t: p.date.getTime(), v: p.ratio, head: wdName(p.date) + ', ' + fullDate(p.date),
               rows: (p.ratio != null ? ratioText(p.ratio) + '|tỷ lệ~' : '') + C.fmtKm(p.acute) + ' km|tải 7 ngày~'
                 + C.fmtKm(p.chronic) + ' km|TB tuần, 4 tuần trước' };
    });
    if (pts.filter(function (p) { return p.v != null; }).length < 2) {
      box.innerHTML = '<div class="ch-empty">Cần khoảng 5 tuần nhật ký, trung bình từ ' + L.MIN_CHRONIC + ' km mỗi tuần, để tính tỷ lệ tải.</div>';
      el('load-legend').hidden = true;
      el('load-table').innerHTML = '';
    } else {
      CH.bandLine(box, { pts: pts, band: L.BAND, from: pts[0].t, to: t0.getTime(), fmt: ratioText,
                         aria: 'Tỷ lệ tải 12 tuần gần nhất' + (now.ratio != null ? ', hiện tại ' + ratioText(now.ratio) : '') });
      el('load-legend').hidden = false;
      var rows = [];
      for (var i = d.series.length - 1; i >= 0; i -= 7) {
        var p = d.series[i];
        rows.push([fullDate(p.date), C.fmtKm(p.acute), C.fmtKm(p.chronic), p.ratio != null ? ratioText(p.ratio) : '—']);
      }
      el('load-table').innerHTML = CH.table(['Ngày', 'Tải 7 ngày', 'TB 4 tuần', 'Tỷ lệ'], rows);
    }

    var total = d.mixKm;
    el('load-mix').innerHTML = total ? CH.hbars(L.ORDER.map(function (k) {
      var m = d.mix[k], pct = Math.round(m.km / total * 100);
      return { label: L.LABEL[k], value: m.km, text: pct + '%', head: L.LABEL[k] + ' · hệ số ' + C.fmtNum(L.FACTOR[k], 1),
               rows: m.n + '|buổi~' + C.fmtKm(m.km) + ' km|quãng đường~' + pct + '%|tổng km 28 ngày' };
    })) : '<p class="hint">Chưa có buổi chạy nào trong 28 ngày qua.</p>';
    CH.bindTips(el('load-mix'));

    var notes = [];
    if (z) notes.push(ZONE_NOTE[z.key]);
    if (total >= 20) {
      var share = Math.round((d.mix.easy.km + d.mix.long.km) / total * 100);
      notes.push(share >= 75
        ? ['ok', share + '% km 28 ngày qua ở cường độ nhẹ hoặc chạy dài, đúng tinh thần khoảng 80% chạy nhẹ.']
        : ['warn', 'Chỉ ' + share + '% km 28 ngày qua ở cường độ nhẹ hoặc chạy dài. Nguyên tắc là khoảng 80% chạy nhẹ để chân còn khỏe cho buổi chất lượng.']);
    }
    if (d.mixAuto) notes.push(['info', d.mixAuto + ' buổi chạy tự do trong 28 ngày được đoán cường độ theo pace và quãng đường. Buổi gắn với giáo án cho kết quả sát hơn.']);
    if (!notes.length) notes.push(['info', 'Chưa đủ dữ liệu để nhận xét về tải.']);
    el('load-notes').innerHTML = notes.map(function (n) { return '<li class="' + n[0] + '">' + C.esc(n[1]) + '</li>'; }).join('');
  }

  /* ================= xu hướng pace ================= */
  // Chế độ "quy đổi trời mát" chia thời gian mỗi buổi cho mức chậm đi do nóng
  // ẩm (js/weather.js), để mùa hè không che mất tiến bộ thật. Buổi không có
  // thời tiết giữ nguyên pace thực tế.
  var paceWidth = 0;
  var paceMode = C.store.get('app-stats-pace') === 'adj' ? 'adj' : 'raw';
  function syncPaceSeg() {
    [].forEach.call(el('pace-seg').querySelectorAll('[data-pm]'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-pm') === paceMode ? 'true' : 'false');
    });
  }
  function secOf(r, adj) { var s = RL.parseTime(r.time); return adj && r.wx ? W.adjust(s, r.wx) : s; }

  // "Buổi nóng ẩm chậm hơn buổi mát X giây/km" — chỉ khi mỗi bên có từ 3 buổi.
  function heatNote(list, P) {
    var hot = { km: 0, sec: 0, n: 0 }, cool = { km: 0, sec: 0, n: 0 };
    list.forEach(function (r) {
      var h = r.wx && W.heat(r.wx), g = h && (h.sum >= 150 ? hot : h.sum < 130 ? cool : null);
      if (g) { g.km += Number(r.km); g.sec += RL.parseTime(r.time); g.n++; }
    });
    if (hot.n < 3 || cool.n < 3) return '';
    var diff = Math.round(hot.sec / hot.km - cool.sec / cool.km);
    return ' Buổi nóng ẩm (' + hot.n + ' buổi) ' + (diff > 0 ? 'chậm hơn' : 'nhanh hơn') + ' buổi trời mát (' + cool.n + ' buổi) trung bình <b class="num">'
      + Math.abs(diff) + ' giây/km</b>, pace trung bình ' + P.paceText(Math.round(hot.sec / hot.km)) + ' so với ' + P.paceText(Math.round(cool.sec / cool.km)) + '/km.';
  }

  function renderPace() {
    var box = el('pace-chart'), P = window.Predict, t0 = C.today0(), from = C.addDays(t0, -119);
    paceWidth = box.clientWidth;
    var list = runs.filter(function (r) {
      if (r.kind !== 'run' || !r.date) return false;
      var km = Number(r.km), sec = RL.parseTime(r.time), d = C.fromIso(r.date), p = sec / km;
      return km >= 1 && sec > 0 && d >= from && d <= t0 && p >= 150 && p <= 720;
    }).sort(function (a, b) { return a.date.localeCompare(b.date) || (a.added || 0) - (b.added || 0); });
    var withWx = list.filter(function (r) { return !!r.wx; }).length;
    el('pace-seg').hidden = list.length < 3 || withWx < 3;
    var adj = paceMode === 'adj' && withWx >= 3;

    if (list.length < 3) {
      box.innerHTML = '<div class="ch-empty">Cần ít nhất 3 buổi chạy có ghi cả km lẫn thời gian trong 120 ngày qua để vẽ xu hướng.</div>';
      el('pace-legend').hidden = true; el('pace-sum').textContent = ''; el('pace-table').innerHTML = '';
      return;
    }
    var fastest = null;
    var pts = list.map(function (r, i) {
      var km = 0, sec = 0;
      list.slice(Math.max(0, i - 4), i + 1).forEach(function (x) { km += Number(x.km); sec += secOf(x, adj); });
      var d = C.fromIso(r.date), raw = RL.parseTime(r.time) / Number(r.km);
      var v = Math.round(secOf(r, adj) / Number(r.km)), avg = Math.round(sec / km), h = r.wx && W.heat(r.wx);
      if (!fastest || v < fastest.v) fastest = { v: v, d: d };
      var rows = P.paceText(Math.round(raw)) + '/km|pace thực tế';
      if (h) rows += '~' + W.text(r.wx) + '|' + h.label.toLowerCase() + '~' + P.paceText(Math.round(W.adjust(raw, r.wx))) + '/km|quy đổi trời mát';
      rows += '~' + C.fmtKm(r.km) + ' km|quãng đường~' + P.paceText(avg) + '/km|trung bình 5 buổi';
      return { t: d.getTime(), v: v, avg: avg, head: wdName(d) + ', ' + fullDate(d), rows: rows };
    });
    var last = pts[pts.length - 1].avg, base = pts[Math.min(4, pts.length - 1)].avg, diff = last - base;
    CH.paceLine(box, { pts: pts, from: from.getTime(), to: t0.getTime(), fmt: P.paceText,
                       aria: 'Biểu đồ pace ' + (adj ? 'quy đổi trời mát ' : '') + pts.length + ' buổi chạy trong 120 ngày, trung bình 5 buổi gần nhất ' + P.paceText(last) + ' mỗi km' });
    el('pace-legend').hidden = false;
    var trend = Math.abs(diff) < 3 ? 'gần như không đổi so với đầu giai đoạn'
      : (diff < 0 ? 'nhanh hơn ' : 'chậm hơn ') + Math.abs(diff) + ' giây/km so với đầu giai đoạn';
    el('pace-sum').innerHTML = (adj ? 'Đang xem pace quy đổi trời mát (buổi không có thời tiết giữ pace thực tế). ' : '')
      + 'Trung bình 5 buổi gần nhất <b class="num">' + P.paceText(last) + '/km</b>, ' + C.esc(trend)
      + '. Nhanh nhất <b class="num">' + P.paceText(fastest.v) + '/km</b> ngày ' + C.fmt(fastest.d) + '. Trục dọc đảo ngược: càng cao càng nhanh.'
      + heatNote(list, P);
    var head = ['Ngày', 'Km', 'Thời gian', adj ? 'Pace quy đổi' : 'Pace'];
    if (withWx) head.push('Nhiệt');
    el('pace-table').innerHTML = CH.table(head, list.slice(-12).reverse().map(function (r) {
      var row = [fullDate(C.fromIso(r.date)), C.fmtKm(r.km), r.time, P.paceText(Math.round(secOf(r, adj) / Number(r.km))) + '/km'];
      if (withWx) row.push(r.wx ? C.fmtNum(r.wx.t, 0) + '°C' : '—');
      return row;
    }));
  }

  /* ================= thể lực theo thời gian ================= */
  // Dự đoán 10K tính lại tại từng tuần (chỉ với các buổi tới tuần đó), rồi kéo
  // dài xu hướng 8 tuần gần nhất để ước ngày đạt mục tiêu của giải sắp tới.
  var fitWidth = 0, FIT_WEEKS = 26;
  function fitRuns() {
    // Chế độ "quy đổi trời mát" áp cho cả đường thể lực để mùa hè không kéo đường đi xuống.
    if (paceMode !== 'adj') return runs;
    return runs.map(function (r) {
      if (!r.wx || !RL.parseTime(r.time)) return r;
      var c = {}; Object.keys(r).forEach(function (k) { c[k] = r[k]; });
      c.time = RL.formatTime(W.adjust(RL.parseTime(r.time), r.wx));
      return c;
    });
  }
  function fitSeries() {
    var P = window.Predict, t0 = C.today0(), wk = RL.thisWeekRange(t0), src = fitRuns(), out = [];
    for (var i = FIT_WEEKS - 1; i >= 0; i--) {
      var day = i === 0 ? t0 : C.addDays(wk.end, -7 * i);
      var p = P.compute(src, day).preds['10'];
      out.push({ date: day, sec: p && p.timeSec ? p.timeSec : 0, low: !!(p && p.confidence === 'thấp') });
    }
    return out;
  }
  // Hồi quy tuyến tính giây/tuần trên các điểm có dữ liệu trong 8 tuần cuối.
  function fitTrend(series) {
    var pts = series.slice(-8).filter(function (p) { return p.sec > 0; });
    if (pts.length < 4) return null;
    var n = pts.length, sx = 0, sy = 0, sxy = 0, sxx = 0;
    pts.forEach(function (p, i) { sx += i; sy += p.sec; sxy += i * p.sec; sxx += i * i; });
    var slope = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    return { slope: slope, last: pts[pts.length - 1].sec, n: n };
  }
  function renderFitness() {
    var P = window.Predict, box = el('fit-chart'), series = fitSeries(), t0 = C.today0();
    fitWidth = box.clientWidth;
    var have = series.filter(function (p) { return p.sec > 0; });
    el('fit-goal').hidden = true;
    if (have.length < 3) {
      box.innerHTML = '<div class="ch-empty">Cần nhật ký trải qua ít nhất 3 tuần, có buổi ghi cả km lẫn thời gian, để vẽ đường thể lực.</div>';
      el('fit-legend').hidden = true; el('fit-sum').textContent = ''; el('fit-table').innerHTML = '';
      return;
    }
    var pts = [], rows = [];
    series.forEach(function (p, i) {
      if (!p.sec) return;
      var win = series.slice(Math.max(0, i - 2), i + 1).filter(function (q) { return q.sec > 0; });
      var avg = Math.round(win.reduce(function (a, q) { return a + q.sec; }, 0) / win.length);
      pts.push({ t: p.date.getTime(), v: p.sec, avg: avg, head: 'Tuần tới ' + fullDate(p.date),
                 rows: RL.formatTime(p.sec) + '|dự đoán 10K~' + P.paceText(Math.round(p.sec / 10)) + '/km|pace tương ứng~' + RL.formatTime(avg) + '|trung bình 3 tuần' + (p.low ? '~độ tin cậy thấp|' : '') });
      rows.push([fullDate(p.date), RL.formatTime(p.sec), P.paceText(Math.round(p.sec / 10)) + '/km']);
    });
    CH.paceLine(box, { pts: pts, from: series[0].date.getTime(), to: t0.getTime(), fmt: RL.formatTime,
                       aria: 'Dự đoán 10K qua ' + pts.length + ' tuần, hiện ' + RL.formatTime(pts[pts.length - 1].v) });
    el('fit-legend').hidden = false;
    var first = pts[0].avg, last = pts[pts.length - 1].avg, diff = last - first, tr = fitTrend(series);
    var s = 'Dự đoán 10K hiện <b class="num">' + RL.formatTime(pts[pts.length - 1].v) + '</b>, xu hướng trung bình 3 tuần ' + (Math.abs(diff) < 15 ? 'gần như không đổi' : (diff < 0 ? 'nhanh hơn ' : 'chậm hơn ') + RL.formatTime(Math.abs(diff)))
      + ' so với đầu giai đoạn.';
    if (tr) s += ' Xu hướng 8 tuần: ' + (Math.abs(tr.slope) < 3 ? 'đi ngang' : (tr.slope < 0 ? 'nhanh thêm ' : 'chậm đi ') + Math.round(Math.abs(tr.slope)) + ' giây mỗi tuần') + '.';
    if (paceMode === 'adj') s += ' Đang dùng pace quy đổi trời mát.';
    el('fit-sum').innerHTML = s;
    el('fit-table').innerHTML = CH.table(['Tuần tới', '10K dự đoán', 'Pace'], rows.slice(-12).reverse());

    // Mục tiêu của giải sắp tới (có cự ly khớp một mốc dự đoán và có mục tiêu A dạng thời gian).
    var R = window.Races, race = R.upcoming()[0];
    if (!race || !tr) return;
    var target = RL.parseTime(race.targetA), tk = P.TARGETS.filter(function (t) { return race.distanceKm && Math.abs(race.distanceKm - t.km) / t.km <= 0.05; })[0];
    if (!target || !tk) return;
    var full = P.compute(fitRuns()).preds[tk.key];
    if (!full || !full.timeSec) return;
    // slope theo 10K → quy về cự ly giải theo tỷ lệ thời gian hiện tại
    var slope = tr.slope * (full.timeSec / tr.last), weeksLeft = Math.max(0, (C.fromIso(race.date) - t0) / 6048e5);
    var atRace = Math.round(full.timeSec + slope * weeksLeft), gap = full.timeSec - target, g = el('fit-goal');
    var lines = ['Mục tiêu ' + C.esc(race.name) + ': <b class="num">' + RL.formatTime(target) + '</b> (' + tk.label + '). Hiện dự đoán <b class="num">' + RL.formatTime(full.timeSec) + '</b>, '
      + (gap <= 0 ? 'đã nhanh hơn mục tiêu ' + RL.formatTime(-gap) : 'còn cách ' + RL.formatTime(gap)) + '.'];
    if (gap > 0) {
      if (slope < -1) {
        var weeksNeed = gap / -slope, when = C.addDays(t0, Math.round(weeksNeed * 7));
        lines.push(weeksNeed <= weeksLeft
          ? 'Giữ nhịp này thì đạt mục tiêu vào khoảng <b>' + fullDate(when) + '</b>, trước ngày thi ' + Math.round(weeksLeft - weeksNeed) + ' tuần.'
          : 'Theo nhịp hiện tại thì đạt vào khoảng <b>' + fullDate(when) + '</b>, sau ngày thi. Dự đoán tới ngày thi: <b class="num">' + RL.formatTime(atRace) + '</b>. Cân nhắc mục tiêu B hoặc tăng buổi chất lượng.');
      } else {
        lines.push('Thể lực đang đi ngang hoặc giảm nên chưa ước được ngày đạt. Dự đoán tới ngày thi: <b class="num">' + RL.formatTime(atRace) + '</b>.');
      }
    } else {
      lines.push('Dự đoán tới ngày thi: <b class="num">' + RL.formatTime(atRace) + '</b>.');
    }
    g.innerHTML = lines.map(function (l) { return '<p>' + l + '</p>'; }).join('');
    g.hidden = false;
  }

  /* ================= hỏi AI về dữ liệu của mình ================= */
  var CHAT_KEY = 'app-ai-chat', chat = C.store.getJSON(CHAT_KEY, []), asking = false;
  if (!Array.isArray(chat)) chat = [];
  function renderChat() {
    var box = el('ai-chat');
    if (!box) return;
    box.innerHTML = chat.map(function (t) {
      return '<div class="ai-q">' + C.esc(t.q) + '</div><div class="ai-a" translate="no">' + mdHtml(t.a) + '</div>';
    }).join('') + (asking ? '<div class="ai-q">' + C.esc(asking) + '</div><div class="ai-a hint busy">Đang trả lời...</div>' : '')
      + (chat.length ? '<button type="button" class="lnk ai-clear" id="ai-clear">Xoá lịch sử hỏi đáp</button>' : '');
    box.hidden = !chat.length && !asking;
    var b = el('ai-clear');
    if (b) b.addEventListener('click', function () { chat = []; C.store.setJSON(CHAT_KEY, chat); renderChat(); });
    if (asking) box.lastElementChild.scrollIntoView({ block: 'nearest' });
  }
  function askAi(q) {
    var V = window.Vision, st = el('ai-status');
    q = String(q || '').trim();
    if (!q || asking) return;
    if (!V.hasKey()) { renderReport(); st.scrollIntoView({ block: 'center' }); return; }
    if (!runs.length) { st.textContent = 'Chưa có buổi chạy nào để hỏi.'; return; }
    asking = q; el('ai-q').value = ''; el('ai-send').disabled = true; renderChat();
    V.ask(aiPayload(), q, chat).then(function (a) {
      chat.push({ q: q, a: a, at: Date.now() });
      if (chat.length > 20) chat = chat.slice(-20);
      C.store.setJSON(CHAT_KEY, chat);
    }).catch(function (e) {
      chat.push({ q: q, a: '_Không trả lời được: ' + (e.message || 'lỗi không rõ') + '_', at: Date.now(), err: true });
    }).then(function () { asking = false; el('ai-send').disabled = false; renderChat(); });
  }

  /* ================= đạp xe ================= */
  // Km đạp xe tính riêng, không cộng vào km chạy. Tốc độ trung bình = tổng km ÷
  // tổng thời gian của các buổi có ghi thời gian (buổi thiếu thời gian không kéo lệch).
  var BIKE_WEEKS = 12;
  function bikeTotals(list) {
    var t = { km: 0, n: list.length, sec: 0, timedKm: 0, longest: null, fastest: null };
    list.forEach(function (r) {
      var k = Number(r.km), s = RL.parseTime(r.time);
      t.km += k;
      if (s > 0) { t.sec += s; t.timedKm += k; }
      if (!t.longest || k > Number(t.longest.km)) t.longest = r;
      // buổi nhanh nhất chỉ xét từ 5 km để một đoạn ngắn không đứng đầu
      if (k >= 5 && s > 0 && (!t.fastest || RL.speedOf(r) > RL.speedOf(t.fastest))) t.fastest = r;
    });
    t.speed = t.sec ? t.timedKm / t.sec * 3600 : 0;
    return t;
  }
  /* ---------- mục tiêu đạp xe tuần này ---------- */
  function bikeKmIn(a, b) { return RL.kmBetween(runs, a, b, RL.isBike); }
  // Gợi ý mục tiêu: trung bình các tuần có đạp xe trong 4 tuần trước, làm tròn 5 km.
  function bikeSuggest() {
    var wk = RL.thisWeekRange(C.today0()), list = [];
    for (var i = 1; i <= 4; i++) {
      var s = C.addDays(wk.start, -7 * i), k = bikeKmIn(s, C.addDays(s, 6));
      if (k > 0) list.push(k);
    }
    if (!list.length) return 0;
    var avg = list.reduce(function (a, k) { return a + k; }, 0) / list.length;
    return Math.max(5, Math.round(avg / 5) * 5);
  }
  function ringStat(cls, v, label) {
    return '<div class="ring-stat' + (cls ? ' ' + cls : '') + '"><b>' + C.esc(String(v)) + '</b><span>' + C.esc(label) + '</span></div>';
  }
  function renderBikeGoal() {
    var t0 = C.today0(), wk = RL.thisWeekRange(t0), goal = G.bikeGoal(), target = goal ? goal.target : 0;
    var km = bikeKmIn(wk.start, wk.end), lastKm = bikeKmIn(C.addDays(wk.start, -7), C.addDays(wk.end, -7));
    var n = runs.filter(function (r) { return isBike(r) && between(r, wk.start, wk.end); }).length;
    var pctRaw = target > 0 ? Math.round(km / target * 100) : 0, pct = Math.min(100, pctRaw);
    var met = target > 0 && km >= target - 1e-9;
    el('bg-range').textContent = C.fmt(wk.start) + ' – ' + C.fmt(wk.end);
    el('bg-chip').hidden = !met;

    var R = 52, CIRC = 2 * Math.PI * R;
    el('bg-ring').innerHTML =
      '<svg class="ring" viewBox="0 0 120 120" role="img" aria-label="Đã đạp ' + C.fmtKm(km) + ' km tuần này'
      + (target ? ', đạt ' + pctRaw + '% mục tiêu ' + C.fmtNum(target) + ' km' : '') + '">'
      + '<defs><linearGradient id="bikeGrad" x1="0" y1="0" x2="1" y2="1">'
      + '<stop class="bike-g1" offset="0%"/><stop class="bike-g2" offset="100%"/></linearGradient></defs>'
      + '<circle class="ring-track" cx="60" cy="60" r="' + R + '"/>'
      + '<circle class="ring-fill bike-fill" cx="60" cy="60" r="' + R + '" stroke-dasharray="' + CIRC.toFixed(1) + '"'
      + ' stroke-dashoffset="' + CIRC.toFixed(1) + '"/>'
      + '</svg>'
      + '<div class="ring-center"><div class="ring-v" translate="no">' + C.fmtKm(km) + '</div>'
      + '<div class="ring-l">' + (target ? '/ ' + C.fmtNum(target) + ' km' : 'km') + '</div></div>';
    el('bg-ring').classList.toggle('hit', met);
    C.sweepRing(el('bg-ring'), (CIRC * (1 - pct / 100)).toFixed(1));
    C.countUp(el('bg-ring').querySelector('.ring-v'), km, C.fmtKm);

    // Số ngày còn lại tính cả hôm nay: Thứ 2 còn 7, Chủ nhật còn 1.
    var daysLeft = 7 - Math.round((t0 - wk.start) / 864e5), left = Math.max(0, target - km), side = [];
    if (target) {
      var ws = G.bikeWeekStreak(runs, target);
      side.push(ringStat('lead', pctRaw + '%', 'của mục tiêu ' + C.fmtNum(target) + ' km/tuần'));
      side.push(met
        ? ringStat('', km - target >= 0.05 ? '+' + C.fmtKm(km - target) : '✓', km - target >= 0.05 ? 'km vượt mục tiêu' : 'vừa đủ mục tiêu')
        : ringStat('', C.fmtKm(left), 'km còn thiếu, khoảng ' + C.fmtKm(left / daysLeft) + ' km/ngày trong ' + daysLeft + ' ngày còn lại'));
      side.push(ringStat('', ws.n, 'tuần liên tiếp đạt · dài nhất ' + ws.best));
    } else {
      side.push(ringStat('lead', '—', 'chưa đặt mục tiêu km mỗi tuần'));
      side.push(ringStat('', n, 'buổi đạp xe tuần này'));
      side.push(ringStat('', C.fmtKm(lastKm), 'km tuần trước'));
    }
    el('bg-side').innerHTML = side.join('');

    // Km từng ngày trong tuần, cùng kiểu với vòng "Tuần này" của chạy bộ.
    var day = {}, vals = [], max = 0, i;
    runs.forEach(function (r) { if (isBike(r) && between(r, wk.start, wk.end)) day[r.date] = (day[r.date] || 0) + Number(r.km); });
    for (i = 0; i < 7; i++) { vals[i] = day[C.iso(C.addDays(wk.start, i))] || 0; if (vals[i] > max) max = vals[i]; }
    var box = el('bg-days');
    box.innerHTML = vals.map(function (v, i) {
      var d = C.addDays(wk.start, i), fut = d > t0, today = d.getTime() === t0.getTime();
      return '<div class="wd' + (v ? ' on' : '') + (fut ? ' fut' : '') + (today ? ' today' : '') + '" tabindex="0"'
        + CH.tipAttrs(wdName(d) + ', ' + C.fmt(d), v ? C.fmtKm(v) + ' km|đạp xe' : fut ? '|chưa tới' : '|nghỉ') + '>'
        + '<div class="wd-track"><i style="height:' + (v ? Math.max(8, v / max * 100) : 0).toFixed(1) + '%"></i></div>'
        + '<b>' + SHORT[i] + '</b><span class="num">' + (v ? C.fmtKm(v) : fut ? '' : '·') + '</span></div>';
    }).join('');
    CH.bindTips(box);

    el('bg-edit').textContent = target ? 'Sửa mục tiêu' : 'Đặt mục tiêu';
    el('bg-actions').hidden = !el('bg-form').hidden;
  }

  function bgChips() {
    var cur = Number(el('bg-target').value.replace(',', '.')) || 0, sug = bikeSuggest(), list = [30, 50, 80, 100, 150];
    if (sug && list.indexOf(sug) < 0) list.push(sug);
    list.sort(function (a, b) { return a - b; });
    el('bg-chips').innerHTML = list.map(function (v) {
      return '<button type="button" class="bg-chip" data-bg="' + v + '" aria-pressed="' + (v === cur ? 'true' : 'false') + '">'
        + C.fmtNum(v) + ' km' + (v === sug ? '<small>TB 4 tuần</small>' : '') + '</button>';
    }).join('');
  }
  function openBikeGoal() {
    var g = G.bikeGoal();
    el('bg-target').value = g ? C.fmtNum(g.target) : (bikeSuggest() ? String(bikeSuggest()) : '');
    el('bg-clear').hidden = !g;
    el('bg-form').hidden = false;
    el('bg-actions').hidden = true;
    bgChips();
    el('bg-target').focus();
  }
  function closeBikeGoal() { el('bg-form').hidden = true; el('bg-actions').hidden = false; }
  function afterGoalChange() { renderGoals(); renderWeek(); renderTiles(); renderBikeGoal(); renderBike(); }
  function saveBikeGoal(e) {
    e.preventDefault();
    var v = Number(el('bg-target').value.replace(',', '.'));
    if (!(v > 0 && v <= 2000)) { C.toast('Chưa lưu được', 'Nhập số km mỗi tuần, ví dụ 60'); return; }
    G.setBikeGoal(v);
    closeBikeGoal();
    afterGoalChange();
    C.toast('Đã đặt mục tiêu', C.fmtNum(v) + ' km đạp xe mỗi tuần');
  }

  function renderBike() {
    var all = runs.filter(isBike), chart = el('bike-chart');
    var goal = G.bikeGoal(), target = goal ? goal.target : 0;
    if (!all.length) {
      el('bike-sum').textContent = '';
      el('bike-figs').innerHTML = '';
      chart.innerHTML = '<div class="ch-empty">Chưa có buổi đạp xe nào. Ghi ở tab Nhập nhanh, chọn loại <b>Đạp xe</b>.</div>';
      el('bike-legend').innerHTML = '';
      el('bike-table').innerHTML = '';
      return;
    }
    var t = bikeTotals(all), first = all.reduce(function (a, r) { return !a || r.date < a ? r.date : a; }, '');
    el('bike-sum').textContent = 'Tổng ' + t.n + ' buổi từ ' + fullDate(C.fromIso(first)) + '.'
      + (t.speed ? ' Tốc độ trung bình ' + RL.speedText(t.speed) + ' km/h.' : ' Ghi thêm thời gian để có tốc độ trung bình.');
    el('bike-figs').innerHTML = fig(C.fmtKm(t.km) + '<small>km</small>', 'tổng quãng đường')
      + fig(t.speed ? RL.speedText(t.speed) + '<small>km/h</small>' : '—', 'tốc độ trung bình')
      + fig(C.fmtKm(t.longest.km) + '<small>km</small>', 'xa nhất, ' + C.fmt(C.fromIso(t.longest.date)))
      + fig(t.sec ? C.esc(C.fmtDuration(t.sec)) : '—', 'tổng thời gian');

    // Km mỗi tuần trong 12 tuần, cùng kiểu biểu đồ với mục Khối lượng.
    var wk = RL.thisWeekRange(C.today0()), items = [], rows = [];
    for (var i = BIKE_WEEKS - 1; i >= 0; i--) {
      var s = C.addDays(wk.start, -7 * i), e = C.addDays(s, 6), now = i === 0;
      var inWk = all.filter(function (r) { return between(r, s, e); }), wt = bikeTotals(inWk);
      var head = 'Tuần ' + C.fmt(s) + ' – ' + C.fmt(e) + (now ? ' (tuần này)' : '');
      var hit = target > 0 && wt.km >= target - 1e-9;
      items.push({ label: now ? 'Nay' : C.fmt(s), value: wt.km, now: now, head: head,
                   cls: target ? (hit ? 'hit' : 'miss') : '', hit: hit,
                   rows: C.fmtKm(wt.km) + ' km|quãng đường~' + wt.n + '|buổi đạp xe'
                     + (target ? '~' + Math.round(wt.km / target * 100) + '%|' + (hit ? 'đạt mục tiêu' : 'của mục tiêu') : '')
                     + (wt.speed ? '~' + RL.speedText(wt.speed) + ' km/h|tốc độ trung bình' : ''),
                   aria: head + ': ' + C.fmtKm(wt.km) + ' km, ' + wt.n + ' buổi' + (target ? (hit ? ', đạt mục tiêu' : ', chưa đạt mục tiêu') : '') });
    }
    // Các tuần đã xong, kể từ tuần đầu tiên có đạp xe (giống mục Khối lượng).
    var past = items.slice(0, -1), firstIdx = -1;
    past.forEach(function (it, i) { if (firstIdx < 0 && it.value > 0) firstIdx = i; });
    var used = firstIdx < 0 ? [] : past.slice(firstIdx);
    var avg = used.length ? used.reduce(function (a, it) { return a + it.value; }, 0) / used.length : 0;
    var hits = used.filter(function (it) { return it.hit; }).length;
    // Có mục tiêu thì vạch mục tiêu thay cho đường trung bình, đỡ rối mắt.
    chart.innerHTML = CH.columns({ items: items, avg: target ? 0 : avg, goal: target,
                                   goalLabel: 'Mục tiêu ' + C.fmtNum(target), fmt: function (v) { return C.fmtNum(v, 1); } });
    CH.bindTips(chart);
    el('bike-legend').innerHTML = target
      ? '<span><i class="lk-bar hit"></i>Đạt mục tiêu</span>'
        + '<span><i class="lk-bar miss"></i>Chưa đạt</span>'
        + '<span><i class="lk-bar prog"></i>Tuần này, đang đạp</span>'
        + '<span><i class="lk-goal"></i>Mục tiêu ' + C.fmtNum(target) + ' km</span>'
      : '<span><i class="lk-bar"></i>Km đạp xe mỗi tuần</span>'
        + '<span><i class="lk-bar now"></i>Tuần này</span>'
        + (avg ? '<span><i class="lk-ref"></i>Trung bình ' + used.length + ' tuần trước</span>' : '');
    if (target && used.length) el('bike-sum').textContent += ' Đạt mục tiêu ' + hits + '/' + used.length + ' tuần đã qua.';

    all.slice().sort(function (a, b) { return b.date.localeCompare(a.date) || (b.added || 0) - (a.added || 0); })
      .slice(0, 15).forEach(function (r) {
        var sp = RL.speedOf(r);
        rows.push([fullDate(C.fromIso(r.date)), C.fmtNum(r.km, 2), r.time || '—', sp ? RL.speedText(sp) : '—']);
      });
    el('bike-table').innerHTML = CH.table(['Ngày', 'Km', 'Thời gian', 'Km/h'], rows);
    if (t.fastest) el('bike-sum').textContent += ' Nhanh nhất ' + RL.speedText(RL.speedOf(t.fastest)) + ' km/h ngày '
      + fullDate(C.fromIso(t.fastest.date)) + ' (' + C.fmtKm(t.fastest.km) + ' km).';
  }

  /* ================= phân bố cự ly ================= */
  var BANDS = [
    { label: 'Dưới 5 km', hi: 5 }, { label: '5–10 km', hi: 10 }, { label: '10–15 km', hi: 15 },
    { label: '15–21 km', hi: 21 }, { label: 'Từ 21 km', hi: Infinity }
  ];
  function renderDist() {
    var list = runs.filter(function (r) { return r.kind === 'run' && Number(r.km) > 0; });
    el('dist-n').textContent = list.length ? 'Tất cả ' + list.length + ' buổi chạy' : '';
    if (!list.length) {
      el('dist-figs').innerHTML = '';
      el('dist-bars').innerHTML = '<p class="hint">Chưa có buổi chạy nào. Nhập ở tab Nhập nhanh để xem bạn hay chạy cự ly nào.</p>';
      return;
    }
    var bins = BANDS.map(function () { return { n: 0, km: 0 }; }), total = 0, longest = list[0];
    list.forEach(function (r) {
      var km = Number(r.km), i = 0;
      while (km >= BANDS[i].hi) i++;
      bins[i].n++; bins[i].km += km; total += km;
      if (km > Number(longest.km)) longest = r;
    });
    el('dist-figs').innerHTML = fig(C.fmtKm(total / list.length) + '<small>km</small>', 'trung bình mỗi buổi')
      + fig(C.fmtKm(longest.km) + '<small>km</small>', 'buổi dài nhất' + (longest.date ? ', ' + fullDate(C.fromIso(longest.date)) : ''));
    el('dist-bars').innerHTML = CH.hbars(BANDS.map(function (b, i) {
      var pct = Math.round(bins[i].n / list.length * 100);
      return { label: b.label, value: bins[i].n, text: bins[i].n + ' · ' + pct + '%', head: b.label,
               rows: bins[i].n + '|buổi chạy~' + pct + '%|số buổi~' + C.fmtKm(bins[i].km) + ' km|tổng quãng đường' };
    }));
    CH.bindTips(el('dist-bars'));
  }

  /* ================= PR ================= */
  function renderPR() {
    var prs = RL.computePRs(runs), t0 = C.today0(), P = window.Predict;
    var prBox = el('pr-grid');
    prBox.innerHTML = RL.PR_BUCKETS.map(function (b) {
      var p = prs[b.key];
      if (!p) {
        return '<div class="pr-card empty"><div class="pr-top"><span class="pr-label">' + b.label + '</span></div>'
          + '<div class="pr-v">—</div><div class="pr-d">Chưa có thành tích</div></div>';
      }
      var d = C.fromIso(p.date), fresh = (t0 - d) / 864e5 <= 30;
      return '<div class="pr-card"><div class="pr-top"><span class="pr-label">' + b.label + '</span>'
        + (fresh ? '<span class="chip t-quality">Mới</span>' : '') + '</div>'
        + '<div class="pr-v num">' + RL.formatTime(p.timeSeconds) + '</div>'
        + '<div class="pr-d"><span class="num">' + P.paceText(Math.round(p.timeSeconds / p.km)) + '/km</span> · ' + fullDate(d) + '</div></div>';
    }).join('');
    C.stagger(prBox, 6);
  }

  /* ================= mục tiêu ================= */
  function renderGoals() {
    var box = el('goal-list'), goals = G.all(), rule = G.weekRule();
    var ruleNote = '<p class="hint">Chuỗi tuần đạt đang tính theo ' + C.esc(rule.label)
      + (rule.isDefault ? ' (mặc định). Đặt mục tiêu số buổi hoặc km mỗi tuần để đổi điều kiện.' : ', lấy từ mục tiêu của bạn.') + '</p>';
    if (!goals.length) { box.innerHTML = '<p class="hint">Chưa có mục tiêu nào. Đặt mục tiêu km mỗi tuần để vòng "Tuần này" tính theo mục tiêu của bạn.</p>' + ruleNote; return; }
    box.innerHTML = ruleNote + goals.map(function (g) {
      var p = G.progress(g, runs), done = p.pct >= 100, title, sub;
      if (g.type === 'pr_target') {
        title = G.TYPE_LABEL[g.type] + ' ' + g.distanceKm + 'K';
        sub = 'Mục tiêu ' + RL.formatTime(g.target) + (p.label ? ' · hiện tại ' + p.label : '');
      } else {
        var isKm = g.type.indexOf('km') >= 0, unit = isKm ? ' km' : ' buổi', rest = g.target - p.current;
        var f = isKm ? C.fmtKm : C.fmtNum;
        title = G.TYPE_LABEL[g.type];
        sub = f(p.current) + ' / ' + C.fmtNum(g.target) + unit + (rest > 0 ? ' · còn ' + f(rest) + unit : '');
      }
      return '<div class="goal-row' + (done ? ' done' : '') + '">'
        + '<div class="goal-info"><div class="goal-top"><strong>' + C.esc(title) + '</strong>'
        + (done ? '<span class="chip t-easy">Đạt</span>' : '') + '<span class="goal-pct num">' + p.pct + '%</span></div>'
        + '<div class="bar goal-bar"><i style="width:' + p.pct + '%"></i></div>'
        + '<span class="goal-sub num">' + C.esc(sub) + '</span></div>'
        + '<button type="button" class="lnk" data-goal-del="' + g.id + '">Xoá</button></div>';
    }).join('');
  }

  /* ================= dự đoán thành tích ================= */
  var pred = null;

  function renderPredict() {
    var P = window.Predict;
    pred = P.compute(runs);
    var note = [];
    if (!pred.efforts) {
      note.push('Chưa có buổi chạy nào ghi cả km (từ 2,5 km) lẫn thời gian. Nhập thêm ở tab Nhập nhanh để có dự đoán.');
    } else {
      note.push('Dựa trên ' + pred.efforts + ' buổi chạy có số liệu' + (pred.stale ? ' (đã hơn 4 tháng trước, độ tin cậy giảm)' : '') + '.');
    }
    if (pred.avg30) note.push('Pace trung bình 30 ngày qua: ' + P.paceText(pred.avg30.paceSec) + '/km (' + pred.avg30.n + ' buổi).');
    var pen = pred.list.filter(function (p) { return p.penalty > 0; })[0];
    if (pen) {
      note.push('Half/Full đã cộng thêm cho sức bền: buổi chạy dài nhất 60 ngày qua mới ' + C.fmtKm(pred.longest) + ' km.');
    }
    el('pred-note').textContent = note.join(' ');

    el('pred-grid').innerHTML = pred.list.map(function (p) {
      if (!p.timeSec) {
        return '<div class="pred-card"><div class="pr-label">' + p.label + '</div>'
          + '<div class="pr-v num">—</div>'
          + '<div class="pr-d">Cần một buổi từ ' + C.fmtKm(p.needKm) + ' km có ghi thời gian</div></div>';
      }
      return '<div class="pred-card"><div class="pr-label">' + p.label + '</div>'
        + '<div class="pr-v num">' + RL.formatTime(p.timeSec) + '</div>'
        + '<div class="pred-pace num">' + P.paceText(p.paceSec) + '/km</div>'
        + '<div class="pr-d num">' + RL.formatTime(p.low) + ' – ' + RL.formatTime(p.high) + '</div>'
        + '<span class="chip conf-' + (p.confidence === 'cao' ? 'hi' : p.confidence === 'thấp' ? 'lo' : 'mid') + '">Tin cậy ' + p.confidence + '</span></div>';
    }).join('');

    // Các vùng pace đặt trên cùng một thước, nhanh hơn ở bên phải.
    var zl = el('zone-list');
    if (!pred.zones) { zl.innerHTML = '<p class="hint">Cần dự đoán 10K để suy ra các vùng pace.</p>'; return; }
    var all = [];
    pred.zones.forEach(function (z) { all.push(z.lo, z.hi); });
    var slow = Math.max.apply(null, all) + 15, fast = Math.min.apply(null, all) - 15;
    function pos(v) { return (slow - v) / (slow - fast) * 100; }
    zl.innerHTML = pred.zones.map(function (z) {
      var left = pos(z.hi), w = pos(z.lo) - left;
      if (w < 2.5) { left -= (2.5 - w) / 2; w = 2.5; }
      return '<div class="zone-row z-' + z.key + '"><div class="zone-top"><strong>' + C.esc(z.label) + '</strong>'
        + '<span class="num zone-v">' + P.rangeText(z) + '/km</span></div>'
        + '<div class="zone-scale" aria-hidden="true"><i style="left:' + left.toFixed(1) + '%;width:' + w.toFixed(1) + '%"></i></div>'
        + '<span class="hint">' + C.esc(z.note) + '</span></div>';
    }).join('') + '<div class="zone-axis" aria-hidden="true"><span>← Chậm hơn</span><span>Nhanh hơn →</span></div>';
  }

  /* ================= tổng kết năm ================= */
  // Gom cả một năm vào một màn: tổng km, số buổi, thời gian, pace, km từng
  // tháng và thành tích tốt nhất, kèm nút tạo ảnh để khoe. Ảnh vẽ bằng canvas
  // ngay trên máy nên không có gì rời khỏi trình duyệt.
  // Chỉ tính kind === 'run': đi bộ, đạp xe và môn khác nằm ở mục riêng.
  var wrapYear = 0;

  function wrapRun(r) { return r.kind === 'run' && !!r.date && Number(r.km) > 0; }
  function runYears() {
    var ys = {};
    runs.forEach(function (r) { if (wrapRun(r)) ys[r.date.slice(0, 4)] = 1; });
    return Object.keys(ys).sort();
  }
  function wrapStats(y) {
    var tag = String(y), months = [], i;
    for (i = 0; i < 12; i++) months.push({ km: 0, n: 0 });
    var list = [], km = 0, sec = 0, timed = 0, timedSec = 0, longest = null, days = {};
    runs.forEach(function (r) {
      if (!r.date || r.date.slice(0, 4) !== tag) return;
      if (RL.countsDay(r) && Number(r.km) > 0) days[r.date] = 1;
      if (!wrapRun(r)) return;
      var k = Number(r.km), s = RL.parseTime(r.time), m = C.fromIso(r.date).getMonth();
      list.push(r);
      km += k; sec += s;
      if (s > 0) { timed += k; timedSec += s; }
      months[m].km += k; months[m].n++;
      if (!longest || k > Number(longest.km)) longest = r;
    });
    var best = { km: 0, i: -1 };
    months.forEach(function (m, idx) { if (m.km > best.km) { best = { km: m.km, i: idx }; } });
    var dayKeys = Object.keys(days);
    return {
      year: Number(y), runs: list, n: list.length, km: km, sec: sec,
      pace: timed > 0 ? Math.round(timedSec / timed) : 0,
      months: months, best: best, longest: longest,
      days: dayKeys.length, streak: longestStreak(dayKeys),
      prs: RL.computePRs(list)
    };
  }
  // Năm đang xem: mặc định năm hiện tại, nhưng nếu năm nay chưa chạy buổi nào
  // thì mở năm gần nhất có dữ liệu để không hiện màn trống.
  function wrapDefaultYear() {
    var now = new Date().getFullYear(), ys = runYears();
    if (!ys.length) return now;
    return ys.indexOf(String(now)) >= 0 ? now : Number(ys[ys.length - 1]);
  }
  function wrapRange() {
    var ys = runYears(), now = new Date().getFullYear();
    var lo = ys.length ? Math.min(Number(ys[0]), now) : now;
    return { lo: lo, hi: now };
  }

  function renderWrap() {
    if (!el('wrap-year')) return;
    if (!wrapYear) wrapYear = wrapDefaultYear();
    var rg = wrapRange();
    if (wrapYear < rg.lo) wrapYear = rg.lo;
    if (wrapYear > rg.hi) wrapYear = rg.hi;
    el('wrap-year').textContent = String(wrapYear);
    el('wrap-prev').disabled = wrapYear <= rg.lo;
    el('wrap-next').disabled = wrapYear >= rg.hi;

    var st = wrapStats(wrapYear), P = window.Predict;
    // Đổi năm thì ảnh đã vẽ không còn đúng nữa, dẹp đi cho khỏi nhầm.
    if (wrapPic.year && wrapPic.year !== wrapYear) clearWrapPic();
    var mk = el('wrap-make');
    mk.disabled = !st.n;
    mk.textContent = wrapPic.year === wrapYear && wrapPic.blob ? 'Vẽ lại ảnh' : 'Xem trước ảnh tổng kết';
    if (!st.n) {
      el('wrap-sum').textContent = 'Chưa có buổi chạy nào trong năm ' + String(wrapYear) + '.';
      el('wrap-figs').innerHTML = '';
      el('wrap-chart').innerHTML = '';
      el('wrap-legend').innerHTML = '';
      el('wrap-side').innerHTML = '';
      return;
    }

    // ---- câu tóm tắt, có so với năm trước nếu năm đó cũng có chạy ----
    var prev = wrapStats(wrapYear - 1), note = [];
    note.push('Năm ' + String(wrapYear) + ': ' + C.fmtKm(st.km) + ' km qua ' + st.n + ' buổi chạy.');
    note.push('Trung bình ' + C.fmtKm(st.km / st.n) + ' km mỗi buổi.');
    if (prev.n) {
      var diff = st.km - prev.km;
      note.push(diff === 0 ? 'Bằng đúng năm trước.'
        : (diff > 0 ? 'Nhiều hơn ' : 'Ít hơn ') + C.fmtKm(Math.abs(diff)) + ' km so với năm '
          + String(wrapYear - 1) + ' (' + C.fmtKm(prev.km) + ' km).');
    }
    el('wrap-sum').textContent = note.join(' ');

    // ---- số liệu chính ----
    el('wrap-figs').innerHTML = fig(C.fmtKm(st.km), 'tổng quãng đường', st.km, 'km', 'km')
      + fig(String(st.n), 'buổi chạy', st.n)
      + fig(st.sec ? C.fmtDuration(st.sec) : '—', 'tổng thời gian')
      + fig(st.pace ? P.paceText(st.pace) + '<small>/km</small>' : '—', 'pace trung bình');
    countAll(el('wrap-figs'));

    // ---- km theo tháng ----
    var ran = st.months.filter(function (m) { return m.n > 0; });
    var avg = ran.length ? st.km / ran.length : 0;
    var thisYear = wrapYear === new Date().getFullYear(), curM = new Date().getMonth();
    el('wrap-chart').innerHTML = CH.columns({
      items: st.months.map(function (m, i) {
        var name = 'Tháng ' + (i + 1) + '/' + wrapYear;
        return { label: C.monthShort(i), value: m.km, now: thisYear && i === curM, head: name,
                 rows: C.fmtKm(m.km) + ' km|quãng đường~' + m.n + '|buổi chạy',
                 aria: name + ': ' + C.fmtKm(m.km) + ' km, ' + m.n + ' buổi' };
      }),
      avg: avg, fmt: function (v) { return C.fmtNum(v, 1); }
    });
    CH.bindTips(el('wrap-chart'));
    el('wrap-legend').innerHTML = '<span><i class="lk-bar"></i>Km mỗi tháng</span>'
      + (thisYear ? '<span><i class="lk-bar now"></i>Tháng này, đang chạy</span>' : '')
      + (avg ? '<span><i class="lk-ref"></i>Trung bình ' + ran.length + ' tháng có chạy</span>' : '');

    // ---- số liệu phụ + thành tích tốt nhất trong năm ----
    var side = fig(C.fmtKm(st.longest.km) + '<small>km</small>', 'buổi dài nhất, ' + fullDate(C.fromIso(st.longest.date)))
      + fig(C.fmtKm(st.best.km), 'tháng nhiều nhất, ' + C.monthShort(st.best.i), st.best.km, 'km', 'km')
      + fig(String(st.days), 'ngày có vận động', st.days)
      + fig(String(st.streak), 'ngày liên tục dài nhất', st.streak);
    RL.PR_BUCKETS.forEach(function (b) {
      var p = st.prs[b.key];
      if (p) side += fig(RL.formatTime(p.timeSeconds), b.label + ' nhanh nhất, ' + fullDate(C.fromIso(p.date)));
    });
    el('wrap-side').innerHTML = side;
    countAll(el('wrap-side'));
  }

  /* ---------- ảnh tổng kết ---------- */
  // Vẽ 1080×1350 (khổ dọc 4:5, vừa khung chia sẻ của mạng xã hội). Chữ dùng
  // đúng hai phông của app; đợi phông tải xong rồi mới vẽ kẻo ra phông dự phòng.
  function wrapImage(st) {
    var W = 1080, H = 1350, cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var g = cv.getContext('2d'), P = window.Predict;
    var INK = '#FFFFFF', DIM = 'rgba(255,255,255,.62)', HOT = '#FF7C1D';
    function disp(size, weight) { return (weight || 700) + ' ' + size + 'px "Barlow Condensed", "Arial Narrow", sans-serif'; }
    function body(size, weight) { return (weight || 500) + ' ' + size + 'px "Be Vietnam Pro", system-ui, sans-serif'; }

    var bg = g.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#0E2551');
    bg.addColorStop(1, '#14346F');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    g.fillStyle = HOT;
    g.fillRect(0, 0, W, 10);

    g.textBaseline = 'alphabetic';
    g.fillStyle = HOT;
    g.font = body(26, 600);
    g.fillText(T('Nhật ký chạy').toUpperCase(), 72, 112);
    g.fillStyle = INK;
    g.font = disp(104, 800);
    g.fillText(T('Tổng kết năm'), 72, 206);
    g.font = disp(150, 700);
    g.fillText(String(st.year), 72, 350);

    // ---- bốn số liệu chính ----
    function stat(x, yv, value, unit, label) {
      g.fillStyle = INK;
      g.font = disp(86, 700);
      g.fillText(value, x, yv);
      var w = g.measureText(value).width;
      if (unit) { g.fillStyle = HOT; g.font = disp(38, 600); g.fillText(unit, x + w + 10, yv); }
      g.fillStyle = DIM;
      g.font = body(23, 500);
      g.fillText(label, x, yv + 40);
    }
    stat(72, 470, C.fmtKm(st.km), 'km', T('tổng quãng đường'));
    stat(600, 470, String(st.n), '', T('buổi chạy'));
    stat(72, 610, st.sec ? C.fmtDuration(st.sec) : '—', '', T('tổng thời gian'));
    stat(600, 610, st.pace ? P.paceText(st.pace) : '—', st.pace ? '/km' : '', T('pace trung bình'));

    // ---- cột km theo tháng ----
    var top = 0;
    st.months.forEach(function (m) { if (m.km > top) top = m.km; });
    var bx = 72, by = 1010, bw = W - 144, bh = 250, gap = 14;
    var cw = (bw - gap * 11) / 12;
    g.fillStyle = 'rgba(255,255,255,.14)';
    g.fillRect(bx, by, bw, 2);
    st.months.forEach(function (m, i) {
      var x = bx + i * (cw + gap);
      var h = top > 0 && m.km > 0 ? Math.max(4, m.km / top * bh) : 0;
      g.fillStyle = i === st.best.i ? HOT : 'rgba(255,255,255,.55)';
      if (h) g.fillRect(x, by - h, cw, h);
      g.fillStyle = DIM;
      g.font = body(18, 500);
      g.textAlign = 'center';
      g.fillText(C.monthShort(i), x + cw / 2, by + 32);
      g.textAlign = 'left';
    });

    // ---- hai dòng điểm nhấn ----
    g.fillStyle = DIM;
    g.font = body(24, 500);
    var l1 = T('Buổi dài nhất') + ' ' + C.fmtKm(st.longest.km) + ' km · ' + st.days + ' ' + T('ngày có vận động');
    g.fillText(l1, 72, 1130);
    var pr = '';
    RL.PR_BUCKETS.forEach(function (b) {
      var p = st.prs[b.key];
      if (p && !pr) pr = b.label + ' ' + RL.formatTime(p.timeSeconds);
    });
    if (pr) g.fillText(T('Nhanh nhất trong năm') + ': ' + pr, 72, 1172);

    g.fillStyle = 'rgba(255,255,255,.35)';
    g.font = body(22, 600);
    g.fillText('RUNN', 72, 1270);
    return cv;
  }
  function saveImage(blob, name) {
    var file = null;
    try { file = new File([blob], name, { type: 'image/png' }); } catch (e) {}
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      return navigator.share({ files: [file], title: name })
        .then(function () { return 'shared'; })
        .catch(function (err) { return err && err.name === 'AbortError' ? 'cancelled' : download(blob, name); });
    }
    return Promise.resolve(download(blob, name));
  }
  function download(blob, name) {
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    return 'downloaded';
  }
  // Ảnh đã dựng cho năm đang xem: giữ lại cả blob để nút "Tải ảnh về" không
  // phải vẽ và mã hoá lại lần nữa.
  var wrapPic = { year: 0, blob: null, url: '' };

  function clearWrapPic() {
    if (wrapPic.url) { try { URL.revokeObjectURL(wrapPic.url); } catch (e) {} }
    wrapPic = { year: 0, blob: null, url: '' };
    var box = el('wrap-pic');
    if (box) { box.hidden = true; el('wrap-img').removeAttribute('src'); }
  }

  function wrapBlob(st) {
    // Trình duyệt chỉ tải phông khi có chỗ dùng, nên nạp sẵn đúng cỡ sắp vẽ;
    // thiếu bước này canvas dễ rơi về phông dự phòng.
    var fonts = Promise.resolve();
    if (document.fonts && document.fonts.load) {
      fonts = Promise.all([
        document.fonts.load('700 86px "Barlow Condensed"'),
        document.fonts.load('800 104px "Barlow Condensed"'),
        document.fonts.load('600 26px "Be Vietnam Pro"'),
        document.fonts.load('500 24px "Be Vietnam Pro"')
      ]);
    }
    return fonts.catch(function () {}).then(function () {
      var cv = wrapImage(st);
      return new Promise(function (res, rej) {
        if (!cv.toBlob) { rej(new Error('no_toBlob')); return; }
        cv.toBlob(function (b) { if (b) res(b); else rej(new Error('no_blob')); }, 'image/png');
      });
    });
  }

  function previewWrap() {
    var btn = el('wrap-make'), st = wrapStats(wrapYear);
    if (!st.n) return;
    btn.disabled = true;
    btn.textContent = 'Đang vẽ ảnh...';
    wrapBlob(st).then(function (blob) {
      clearWrapPic();
      wrapPic = { year: st.year, blob: blob, url: URL.createObjectURL(blob) };
      var img = el('wrap-img');
      img.src = wrapPic.url;
      img.alt = 'Ảnh tổng kết năm ' + st.year;
      el('wrap-pic').hidden = false;
      btn.disabled = false;
      btn.textContent = 'Vẽ lại ảnh';
    }).catch(function () {
      btn.disabled = false;
      btn.textContent = 'Xem trước ảnh tổng kết';
      C.toast('Không tạo được ảnh', 'Thử lại sau');
    });
  }

  function saveWrapPic() {
    if (!wrapPic.blob) return;
    var btn = el('wrap-save'), name = 'runn-' + wrapPic.year + '.png';
    btn.disabled = true;
    saveImage(wrapPic.blob, name).then(function (how) {
      btn.disabled = false;
      if (how !== 'cancelled') C.toast('Đã lưu ảnh tổng kết', how === 'shared' ? 'Chọn nơi muốn lưu hoặc chia sẻ' : name);
    }).catch(function () {
      btn.disabled = false;
      C.toast('Không lưu được ảnh', 'Thử lại sau');
    });
  }

  /* ================= báo cáo AI ================= */
  var AI_KEY = 'app-ai-report';

  function mdHtml(text) {
    var out = '', list = false;
    function close() { if (list) { out += '</ul>'; list = false; } }
    String(text || '').split(/\r?\n/).forEach(function (raw) {
      var line = raw.trim();
      if (!line) return;
      var html = C.esc(line).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
      if (/^#{1,4}\s+/.test(line)) { close(); out += '<h3>' + html.replace(/^#{1,4}\s+/, '') + '</h3>'; }
      else if (/^[-*•]\s+/.test(line)) { if (!list) { out += '<ul class="rules">'; list = true; } out += '<li>' + html.replace(/^[-*•]\s+/, '') + '</li>'; }
      else { close(); out += '<p>' + html + '</p>'; }
    });
    close();
    return out;
  }

  function aiPayload() {
    var P = window.Predict, R = window.Races, t0 = C.today0();
    var recent = runs.filter(function (r) { return r.kind === 'run' && r.date && Number(r.km) > 0; })
      .sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 15)
      .map(function (r) {
        var o = { ngay: r.date, km: Number(r.km), pace: r.pace || null, thoi_gian: r.time || null };
        var h = r.wx && W.heat(r.wx);
        if (h) { o.nhiet_do_c = r.wx.t; o.diem_suong_c = r.wx.dp; o.cham_di_do_nong_phan_tram = h.pct; }
        return o;
      });
    var prs = RL.computePRs(runs), prOut = {};
    RL.PR_BUCKETS.forEach(function (b) { if (prs[b.key]) prOut[b.label] = RL.formatTime(prs[b.key].timeSeconds); });
    var preds = pred.list.filter(function (p) { return p.timeSec; }).map(function (p) {
      return { cu_ly: p.label, thoi_gian: RL.formatTime(p.timeSec), pace_tb: P.paceText(p.paceSec) + '/km',
               khoang: RL.formatTime(p.low) + ' - ' + RL.formatTime(p.high), do_tin_cay: p.confidence };
    });
    var zones = (pred.zones || []).map(function (z) { return { ten: z.label, pace: P.rangeText(z) + '/km' }; });
    var races = R.upcoming().slice(0, 2).map(function (r) {
      var match = pred.list.filter(function (p) { return p.timeSec && Math.abs(r.distanceKm - p.km) / p.km <= 0.05; })[0];
      return { ten: r.name, ngay_thi: r.date, con_ngay: R.daysUntil(r), cu_ly_km: r.distanceKm || null,
               muc_tieu: r.targetA || null, du_doan_cho_cu_ly_nay: match ? RL.formatTime(match.timeSec) : null };
    });
    var plans = B.list().filter(B.isActive).map(function (b) {
      var s = B.stats(b), race = R.get(b.raceId);
      return { giai: race ? race.name : null, da_chay: s.n + '/' + s.total + ' buổi', phan_tram: s.pct };
    });
    var goals = G.all().map(function (g) {
      var p = G.progress(g, runs);
      return { loai: G.TYPE_LABEL[g.type], muc_tieu: g.target, cu_ly_km: g.distanceKm, tien_do_phan_tram: p.pct };
    });
    // Đạp xe là bài bổ trợ, tính riêng; km không cộng vào km chạy ở trên.
    var from28 = C.addDays(t0, -27);
    var bk = bikeTotals(runs.filter(function (r) { return isBike(r) && between(r, from28, t0); }));
    return {
      hom_nay: C.iso(t0),
      km_8_tuan_gan_day: RL.weeklyKmSeries(runs, 8).map(function (w) { return Math.round(w.km * 10) / 10; }),
      chuoi_ngay_van_dong_tinh_ca_dap_xe: RL.computeStreak(runs),
      dap_xe_28_ngay: bk.n ? { so_buoi: bk.n, km: Math.round(bk.km * 10) / 10,
                               toc_do_tb_kmh: bk.speed ? Math.round(bk.speed * 10) / 10 : null } : null,
      chuoi_tuan_dat: (function () { var ws = G.weekStreak(runs); return { so_tuan: ws.n, dieu_kien: ws.rule.label, tuan_nay_da_dat: ws.curMet }; })(),
      tai_tap_luyen: loadData && loadData.now.ratio != null ? {
        tai_7_ngay_km_quy_doi: Math.round(loadData.now.acute * 10) / 10,
        tb_tuan_4_tuan_truoc_km_quy_doi: Math.round(loadData.now.chronic * 10) / 10,
        ty_le: Math.round(loadData.now.ratio * 100) / 100,
        vung: loadData.zone.label, vung_an_toan: '0.8-1.3'
      } : null,
      pace_tb_30_ngay: pred.avg30 ? P.paceText(pred.avg30.paceSec) + '/km' : null,
      buoi_chay_dai_nhat_60_ngay_km: pred.longest || null,
      thanh_tich_tot_nhat: prOut,
      buoi_gan_day: recent,
      du_doan: preds, pace_goi_y: zones,
      giai_sap_toi: races, giao_an_dang_chay: plans, muc_tieu: goals
    };
  }

  function renderReport() {
    var saved = C.store.getJSON(AI_KEY, null);
    var body = el('ai-body'), when = el('ai-when'), btn = el('ai-run'), st = el('ai-status');
    var V = window.Vision;
    if (saved && saved.text) {
      body.innerHTML = '<div translate="no">' + mdHtml(saved.text) + '</div>';
      var d = new Date(saved.at);
      when.textContent = 'Tạo lúc ' + C.fmt(d) + ' ' + C.pad(d.getHours()) + ':' + C.pad(d.getMinutes())
        + (saved.n !== runs.length ? ' · có dữ liệu mới từ lần phân tích này' : '');
      btn.textContent = 'Phân tích lại';
    } else {
      body.innerHTML = '<p class="hint">AI đọc nhật ký, dự đoán và giáo án của bạn rồi viết báo cáo ngắn: điểm mạnh, điểm cần lưu ý và gợi ý tuần tới.</p>';
      when.textContent = '';
      btn.textContent = 'Phân tích bằng AI';
    }
    if (!V.hasKey()) st.innerHTML = 'Cần API key Gemini: dán ở <a href="settings.html">Cài đặt</a>.';
    else if (!st.textContent) st.textContent = 'Gửi số liệu chạy (không gồm ảnh) tới Gemini để viết báo cáo.';
  }

  function runReport() {
    var V = window.Vision, btn = el('ai-run'), st = el('ai-status');
    if (!V.hasKey()) { renderReport(); return; }
    if (!runs.length) { st.textContent = 'Chưa có buổi chạy nào để phân tích.'; return; }
    btn.disabled = true; st.className = 'hint busy'; st.textContent = 'Đang phân tích...';
    var t0 = Date.now();
    V.report(aiPayload()).then(function (text) {
      C.store.setJSON(AI_KEY, { at: Date.now(), text: text, n: runs.length });
      st.className = 'hint ok';
      st.textContent = 'Xong trong ' + C.dec(Math.round((Date.now() - t0) / 100) / 10) + ' giây.';
      renderReport();
    }).catch(function (e) {
      st.className = 'hint err'; st.textContent = e.message || 'Không phân tích được.';
    }).then(function () { btn.disabled = false; });
  }

  /* ================= giày chạy ================= */
  var shoeEdit = '', shoeArmed = '';   // đôi đang sửa / đang chờ xác nhận (xóa hoặc gán hàng loạt)
  var LEVEL = { ok: 'Còn tốt', warn: 'Sắp thay', over: 'Nên thay' };

  function shoeCard(shoe, use, def) {
    var st = S.stat(shoe, use[shoe.id]);
    var pct = Math.min(100, Math.round(st.pct * 100));
    var n = S.unassigned(runs, shoe.since).length;
    var bits = [st.n + ' buổi'];
    if (st.last) bits.push('gần nhất ' + C.fmt(C.fromIso(st.last)));
    if (!shoe.retired && st.level !== 'over' && st.weeks) bits.push('còn khoảng ' + st.weeks + ' tuần nếu giữ nhịp 4 tuần qua');
    if (shoe.startKm) bits.push('đã chạy sẵn ' + C.fmtKm(shoe.startKm) + ' km');
    var akey = 'asg:' + shoe.id, dkey = 'del:' + shoe.id;
    return '<article class="shoe' + (shoe.retired ? ' retired' : '') + '" data-id="' + shoe.id + '">'
      + '<div class="shoe-top"><strong>' + C.esc(shoe.name) + '</strong>'
      + (def ? '<span class="chip t-easy">Mặc định</span>' : '')
      + (shoe.retired ? '<span class="chip t-rest">Đã nghỉ</span>' : '<span class="chip shoe-' + st.level + '">' + LEVEL[st.level] + '</span>')
      + '<span class="shoe-km num">' + C.fmtKm(st.total) + ' / ' + C.fmtKm(st.retire) + ' km</span></div>'
      + '<div class="shoe-bar" role="img" aria-label="' + pct + '% ngưỡng thay giày"><i class="' + st.level + '" style="width:' + pct + '%"></i></div>'
      + '<p class="hint">' + C.esc(bits.join(' · ')) + '</p>'
      + '<div class="shoe-acts">'
      + (shoe.retired || def ? '' : '<button type="button" class="btn-sm" data-sh="def">Đặt mặc định</button>')
      + '<button type="button" class="btn-sm" data-sh="edit">Sửa</button>'
      + '<button type="button" class="btn-sm" data-sh="retire">' + (shoe.retired ? 'Dùng lại' : 'Cho nghỉ') + '</button>'
      + (n && !shoe.retired ? '<button type="button" class="btn-sm"' + (shoeArmed === akey ? ' data-armed="1"' : '') + ' data-sh="assign">'
          + (shoeArmed === akey ? 'Gán ' + n + ' buổi?' : 'Gán ' + n + ' buổi chưa có giày') + '</button>' : '')
      + '<button type="button" class="btn-sm"' + (shoeArmed === dkey ? ' data-armed="1"' : '') + ' data-sh="del">' + (shoeArmed === dkey ? 'Chắc chắn xóa?' : 'Xóa') + '</button>'
      + '</div></article>';
  }

  function renderShoes() {
    var box = el('shoe-list');
    if (!box) return;
    var shoes = S.list(), use = S.usage(runs), def = S.defaultId();
    box.innerHTML = shoes.length ? shoes.map(function (s) { return shoeCard(s, use, s.id === def); }).join('')
      : '<p class="hint">Chưa có đôi giày nào. Thêm một đôi để biết nó đã chạy bao nhiêu km và khi nào nên thay.</p>';
    var due = shoes.filter(function (s) { return !s.retired && S.stat(s, use[s.id]).level !== 'ok'; });
    el('shoe-sum').textContent = due.length
      ? due.map(function (s) { var st = S.stat(s, use[s.id]); return s.name + (st.level === 'over' ? ' đã vượt ngưỡng' : ' sắp tới ngưỡng'); }).join('; ') + '.'
      : (shoes.length ? 'Giày đang dùng đều còn tốt.' : '');
  }

  function openShoeForm(shoe) {
    shoeEdit = shoe ? shoe.id : '';
    el('shoe-form').hidden = false;
    el('shoe-name').value = shoe ? shoe.name : '';
    el('shoe-start').value = shoe && shoe.startKm ? C.dec(shoe.startKm) : '';
    el('shoe-retire').value = shoe ? C.dec(shoe.retireKm) : '';
    el('shoe-since').value = shoe ? shoe.since || '' : '';
    el('shoe-save').textContent = shoe ? 'Cập nhật giày' : 'Lưu giày';
    el('shoe-name').focus();
  }
  function closeShoeForm() { shoeEdit = ''; el('shoe-form').hidden = true; el('shoe-form').reset(); }

  function onShoeSubmit(e) {
    e.preventDefault();
    var data = { name: el('shoe-name').value, startKm: el('shoe-start').value, retireKm: el('shoe-retire').value, since: el('shoe-since').value };
    var editing = !!shoeEdit;
    var done = editing ? S.update(shoeEdit, data) : S.create(data);
    if (!done) { C.toast('Chưa lưu được', 'Nhập tên đôi giày'); return; }
    closeShoeForm(); shoeArmed = ''; renderShoes();
    C.toast(editing ? 'Đã cập nhật giày' : 'Đã thêm giày', done.name);
  }

  // Ghi lần lượt từng buổi: ghi song song nhiều giao dịch IndexedDB trên điện thoại dễ nghẽn.
  function setShoe(list, id) {
    return list.reduce(function (p, r) { return p.then(function () { r.shoeId = id; return RL.saveRun(r); }); }, Promise.resolve());
  }

  function onShoeClick(e) {
    var btn = e.target.closest ? e.target.closest('[data-sh]') : null, art = btn && btn.closest('[data-id]');
    if (!art) return;
    var id = art.getAttribute('data-id'), shoe = S.get(id), act = btn.getAttribute('data-sh');
    if (!shoe) return;
    if (act === 'def') {
      S.setDefault(id);
    } else if (act === 'edit') {
      shoeArmed = ''; openShoeForm(shoe); return;
    } else if (act === 'retire') {
      S.update(id, { retired: !shoe.retired });
    } else if (act === 'assign') {
      if (shoeArmed !== 'asg:' + id) { shoeArmed = 'asg:' + id; renderShoes(); return; }
      var todo = S.unassigned(runs, shoe.since);
      shoeArmed = '';
      setShoe(todo, id).then(function () {
        renderShoes(); C.toast('Đã gán giày', todo.length + ' buổi cho ' + shoe.name);
      });
      return;
    } else if (act === 'del') {
      if (shoeArmed !== 'del:' + id) { shoeArmed = 'del:' + id; renderShoes(); return; }
      S.remove(id);
      var mine = runs.filter(function (r) { return r.shoeId === id; });   // trở về chưa có giày
      shoeArmed = '';
      setShoe(mine, '').then(function () {
        renderShoes(); C.toast('Đã xóa giày', mine.length ? mine.length + ' buổi trở về chưa có giày' : '');
      });
      return;
    }
    shoeArmed = '';
    renderShoes();
  }

  /* ================= chọn mục: dropdown dính ở đầu trang ================= */
  // Mỗi lần chỉ hiện một mục. Phần tử thuộc mục nào khai báo bằng data-view trong
  // stats.html; id của mục trùng id phần tử đầu tiên nên link cũ (stats.html#shoes) vẫn đúng.
  var SV_ICON = {
    overview: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    activity: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4M8.5 14h.01M12 14h.01M15.5 14h.01M8.5 17h.01M12 17h.01"/>',
    volume: '<path d="M5 20v-6M10 20V9M15 20v-9M20 20V5"/>',
    load: '<path d="M4 18a8 8 0 1 1 16 0"/><path d="m12 18 4.5-5.5"/><path d="M12 18h.01"/>',
    pace: '<path d="m3 17 5-5 4 3 8-8"/><path d="M15 7h5v5"/>',
    fit: '<path d="M3 12h4l2-5 3 10 2-5h7"/>',
    bike: '<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16 9.5 9h6L18 16M9.5 9 12 16h-6M14 6h2.5l-1 3"/>',
    records: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8"/>',
    wrap: '<path d="M5 21V8h14v13z"/><path d="M3 8h18V4H3z"/><path d="M12 4v17"/><path d="M12 4C10.5 1.8 7 2 7 4.3 7 6.4 9.6 8 12 8"/><path d="M12 4c1.5-2.2 5-2 5 .3C17 6.4 14.4 8 12 8"/>',
    goals: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 12h.01"/>',
    shoes: '<path d="M3 17v-5l4-1 2-4 3 1-1 3 4 2 5 1.2a2 2 0 0 1 2 2V17H3Z"/><path d="M3 20h18"/>',
    ai: '<path d="M11 3.5 12.8 9l5.5 1.8-5.5 1.8L11 18l-1.8-5.4-5.5-1.8L9.2 9 11 3.5Z"/><path d="m18.5 15 .7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z"/>'
  };
  var SV_GROUPS = [
    { label: 'Tổng quan', tone: 'easy' },
    { label: 'Tập luyện', tone: 'quality' },
    { label: 'Thành tích', tone: 'long' },
    { label: 'Công cụ', tone: 'rest' }
  ];
  var VIEWS = [
    { id: 's-overview', g: 0, icon: 'overview', label: 'Tổng quan', desc: 'Tuần này và số liệu tổng hợp' },
    { id: 's-activity', g: 0, icon: 'activity', label: 'Lịch hoạt động', desc: 'Những ngày đã chạy, dạng lịch nhiệt' },
    { id: 's-volume', g: 1, icon: 'volume', label: 'Khối lượng', desc: 'Km theo tuần hoặc tháng' },
    { id: 's-load', g: 1, icon: 'load', label: 'Tải tập luyện', desc: 'Tải 7 ngày so với mức quen thuộc' },
    { id: 's-pace', g: 1, icon: 'pace', label: 'Xu hướng pace', desc: 'Pace 120 ngày gần nhất' },
    { id: 's-fit', g: 1, icon: 'fit', label: 'Thể lực', desc: 'Dự đoán 10K qua 26 tuần' },
    { id: 's-bike', g: 1, icon: 'bike', label: 'Đạp xe', desc: 'Km, tốc độ, tính riêng với chạy' },
    { id: 's-records', g: 2, icon: 'records', label: 'Thành tích', desc: 'PR, dự đoán, phân bố cự ly' },
    { id: 's-wrap', g: 2, icon: 'wrap', label: 'Tổng kết năm', desc: 'Cả năm trong một màn, có ảnh để khoe' },
    { id: 's-goals', g: 2, icon: 'goals', label: 'Mục tiêu', desc: 'Km, số buổi, thời gian mục tiêu' },
    { id: 'shoes', g: 3, icon: 'shoes', label: 'Giày chạy', desc: 'Độ mòn của từng đôi' },
    { id: 'ai', g: 3, icon: 'ai', label: 'Báo cáo AI', desc: 'Phân tích và hỏi đáp' }
  ];
  var VIEW_KEY = 'app-stats-view';
  var view = '';

  function svIcon(v) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + SV_ICON[v.icon] + '</svg>';
  }
  function viewIndex(id) {
    for (var i = 0; i < VIEWS.length; i++) if (VIEWS[i].id === id) return i;
    return -1;
  }
  function tone(v) { return 'tone-' + SV_GROUPS[v.g].tone; }

  function renderMenu() {
    var html = '', last = -1;
    VIEWS.forEach(function (v) {
      if (v.g !== last) {
        last = v.g;
        html += '<div class="sv-group ' + tone(v) + '" role="presentation">' + C.esc(SV_GROUPS[v.g].label) + '</div>';
      }
      var on = v.id === view;
      html += '<button type="button" class="sv-opt ' + tone(v) + '" role="option" data-v="' + C.esc(v.id) + '"'
        + ' aria-selected="' + (on ? 'true' : 'false') + '" tabindex="-1">'
        + '<span class="sv-ico" aria-hidden="true">' + svIcon(v) + '</span>'
        + '<span class="sv-opt-txt"><b>' + C.esc(v.label) + '</b><small>' + C.esc(v.desc) + '</small></span>'
        + '<svg class="sv-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
        + '</button>';
    });
    el('sv-menu').innerHTML = html;
  }

  function renderPager(i) {
    var prev = VIEWS[i - 1], next = VIEWS[i + 1];
    function btn(v, cls, dir) {
      return '<button type="button" class="sv-pg ' + cls + ' ' + tone(v) + '" data-v="' + C.esc(v.id) + '">'
        + '<small>' + dir + '</small><b>' + C.esc(v.label) + '</b></button>';
    }
    el('sv-pager').innerHTML = (prev ? btn(prev, 'prev', '← Trước') : '') + (next ? btn(next, 'next', 'Tiếp →') : '');
  }

  // Biểu đồ vẽ theo bề rộng thật; phần đang ẩn có bề rộng 0 nên khi hiện ra phải vẽ lại.
  function refit() {
    if (!runs.length && !paceWidth) return;
    function due(id, w) { var n = el(id).clientWidth; return n > 0 && n !== w; }
    if (due('pace-chart', paceWidth)) renderPace();
    if (due('load-chart', loadWidth)) renderLoad();
    if (due('fit-chart', fitWidth)) renderFitness();
    if (el('hm-box').clientWidth > 0 && heatWeeks() !== hmWeeks) renderHeatmap();
  }

  function showView(id, opts) {
    opts = opts || {};
    var i = viewIndex(id);
    if (i < 0) { id = VIEWS[0].id; i = 0; }
    var v = VIEWS[i], changed = id !== view;
    view = id;
    [].forEach.call(document.querySelectorAll('[data-view]'), function (n) {
      var on = n.getAttribute('data-view') === id;
      n.hidden = !on;
      n.classList.remove('sv-in');
      if (on && changed && opts.animate) { void n.offsetWidth; n.classList.add('sv-in'); }
    });
    el('sv').className = 'sv ' + tone(v) + (el('sv').classList.contains('open') ? ' open' : '');
    el('sv-ico').innerHTML = svIcon(v);
    el('sv-group').textContent = SV_GROUPS[v.g].label;
    el('sv-title').textContent = v.label;
    el('sv-count').textContent = (i + 1) + '/' + VIEWS.length;
    renderMenu();
    renderPager(i);
    if (!changed) return;
    C.store.set(VIEW_KEY, id);
    if (history.replaceState) history.replaceState(null, '', '#' + id);
    refit();
    if (opts.scroll) window.scrollTo(0, 0);
  }

  function menuOpen() { return !el('sv-menu').hidden; }
  // kbd: mở bằng bàn phím thì đưa focus vào mục đang chọn; chạm/bấm chuột thì focus
  // cả khung menu để không hiện viền focus nhưng phím mũi tên, Esc vẫn dùng được.
  function openMenu(kbd) {
    var menu = el('sv-menu');
    menu.hidden = false;
    el('sv-scrim').hidden = false;
    el('sv').classList.add('open');
    el('sv-btn').setAttribute('aria-expanded', 'true');
    // Menu không được chui xuống dưới thanh menu đáy màn hình.
    var nb = document.getElementById('navbar'), floor = nb ? nb.getBoundingClientRect().top : window.innerHeight;
    menu.style.maxHeight = Math.max(220, Math.floor(floor - menu.getBoundingClientRect().top - 12)) + 'px';
    var cur = menu.querySelector('[aria-selected="true"]');
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
    if (kbd && cur) cur.focus(); else menu.focus();
  }
  function closeMenu(refocus) {
    if (!menuOpen()) return;
    el('sv-menu').hidden = true;
    el('sv-scrim').hidden = true;
    el('sv').classList.remove('open');
    el('sv-btn').setAttribute('aria-expanded', 'false');
    if (refocus) el('sv-btn').focus();
  }

  function bindViews() {
    var hash = (location.hash || '').slice(1), start = '';
    if (hash) {
      // hash có thể là id của mục hoặc của một phần tử bên trong mục
      var t = document.getElementById(hash), host = t && t.closest ? t.closest('[data-view]') : null;
      if (host) start = host.getAttribute('data-view');
    }
    showView(start || C.store.get(VIEW_KEY));

    // e.detail === 0: nút được kích hoạt bằng Enter/Space chứ không phải chạm hay chuột
    on('sv-btn', 'click', function (e) { if (menuOpen()) closeMenu(false); else openMenu(e.detail === 0); });
    on('sv-scrim', 'click', function () { closeMenu(false); });
    on('sv-menu', 'click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-v]') : null;
      if (!b) return;
      closeMenu(e.detail === 0);
      showView(b.getAttribute('data-v'), { animate: true, scroll: true });
    });
    on('sv-menu', 'keydown', function (e) {
      var opts = [].slice.call(el('sv-menu').querySelectorAll('[data-v]'));
      var i = opts.indexOf(document.activeElement), k = e.key;
      if (k === 'Escape') { e.preventDefault(); closeMenu(true); return; }
      if (k === 'Tab') { closeMenu(false); return; }
      var n = k === 'ArrowDown' ? i + 1 : k === 'ArrowUp' ? i - 1 : k === 'Home' ? 0 : k === 'End' ? opts.length - 1 : null;
      if (n === null) return;
      if (i < 0 && k === 'ArrowUp') n = opts.length - 1;   // focus đang ở khung menu
      e.preventDefault();
      opts[(n + opts.length) % opts.length].focus();
    });
    on('sv-btn', 'keydown', function (e) {
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !menuOpen()) { e.preventDefault(); openMenu(true); }
    });
    on('sv-pager', 'click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-v]') : null;
      if (b) showView(b.getAttribute('data-v'), { animate: true, scroll: true });
    });
    // link nội bộ dạng #id (vd. từ trang khác mở lại bằng nút Back) vẫn chuyển đúng mục
    window.addEventListener('hashchange', function () {
      var t = document.getElementById(location.hash.slice(1)), host = t && t.closest ? t.closest('[data-view]') : null;
      if (host) showView(host.getAttribute('data-view'), { animate: true });
    });

    // Vuốt ngang để sang mục trước / sau — một tay vẫn đổi được mục mà không
    // phải cuộn xuống đáy tìm nút Trước/Tiếp. Chỉ nhận cú vuốt dứt khoát theo
    // chiều ngang (quá 60px và dài hơn hẳn chiều dọc) nên không cướp thao tác
    // cuộn dọc, và bỏ qua những vùng tự cuộn ngang hoặc đang nhập liệu.
    var sw = null;
    function swipeOk(t) {
      return !!t && !!t.closest && !t.closest('.tbl, .ai-chips, .sv-menu, input, textarea, select, button');
    }
    var swHost = document.querySelector('.wrap') || document;
    swHost.addEventListener('touchstart', function (e) {
      sw = null;
      if (menuOpen() || e.touches.length !== 1 || !swipeOk(e.target)) return;
      sw = { x: e.touches[0].clientX, y: e.touches[0].clientY, at: Date.now() };
    }, { passive: true });
    swHost.addEventListener('touchmove', function (e) {
      // Thêm ngón thứ hai (phóng to ảnh, cuộn hai ngón) thì thôi, không tính là vuốt.
      if (sw && e.touches.length > 1) sw = null;
    }, { passive: true });
    swHost.addEventListener('touchend', function (e) {
      var s0 = sw;
      sw = null;
      if (!s0 || menuOpen()) return;
      var t = e.changedTouches && e.changedTouches[0];
      if (!t) return;
      var dx = t.clientX - s0.x, dy = t.clientY - s0.y;
      if (Date.now() - s0.at > 700 || Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 2) return;
      var next = VIEWS[viewIndex(view) + (dx < 0 ? 1 : -1)];
      if (!next) return;
      CH.hideTip();   // vuốt ngang qua biểu đồ có thể đã bật tooltip
      showView(next.id, { animate: true, scroll: true });
    }, { passive: true });
  }

  // Dải "đang đọc nhật ký" ở đầu trang: đọc xong thì ẩn, lỗi thì giữ lại để báo
  // chứ không quay mãi.
  function endLoading(err) {
    var n = el('st-load');
    if (!n) return;
    if (!err) { n.hidden = true; return; }
    n.innerHTML = '<p>' + C.esc(err) + '</p>';
  }

  function renderAll() {
    renderWeek(); renderTiles(); renderHeatmap(); renderVolume(); renderInsights(); renderLoad(); renderPace(); renderFitness(); renderBikeGoal(); renderBike(); renderDist();
    renderPR(); renderPredict(); renderWrap(); renderGoals(); renderShoes(); renderReport(); renderChat();
  }

  function bindEvents() {
    on('ai-run', 'click', runReport);
    on('shoe-add', 'click', function () { if (el('shoe-form').hidden) openShoeForm(null); else closeShoeForm(); });
    on('shoe-cancel', 'click', closeShoeForm);
    on('shoe-form', 'submit', onShoeSubmit);
    on('shoe-list', 'click', onShoeClick);
    on('vol-seg', 'click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-vol]') : null;
      if (!b || b.getAttribute('data-vol') === volMode) return;
      volMode = b.getAttribute('data-vol');
      C.store.set('app-stats-vol', volMode);
      syncVolSeg(); renderVolume();
    });
    on('pace-seg', 'click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-pm]') : null;
      if (!b || b.getAttribute('data-pm') === paceMode) return;
      paceMode = b.getAttribute('data-pm');
      C.store.set('app-stats-pace', paceMode);
      syncPaceSeg(); renderPace(); renderFitness();
    });
    on('ai-form', 'submit', function (e) { e.preventDefault(); askAi(el('ai-q').value); });
    on('ai-chips', 'click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-q]') : null;
      if (b) askAi(b.getAttribute('data-q'));
    });
    on('wrap-prev', 'click', function () { wrapYear = (wrapYear || wrapDefaultYear()) - 1; renderWrap(); });
    on('wrap-next', 'click', function () { wrapYear = (wrapYear || wrapDefaultYear()) + 1; renderWrap(); });
    on('wrap-make', 'click', previewWrap);
    on('wrap-save', 'click', saveWrapPic);
    on('wrap-hide', 'click', clearWrapPic);
    on('goal-add-toggle', 'click', function () { el('goal-form').hidden = !el('goal-form').hidden; });
    on('goal-type', 'change', function () {
      var isPr = el('goal-type').value === 'pr_target';
      el('goal-dist-wrap').hidden = !isPr;
      el('goal-target-label').textContent = isPr ? 'Mục tiêu thời gian (giây)' : 'Mục tiêu';
    });
    on('goal-form', 'submit', function (e) {
      e.preventDefault();
      // Mục tiêu đạp xe chỉ có một: đặt lại là thay chứ không thêm dòng mới.
      if (el('goal-type').value === 'bike_weekly_km') G.setBikeGoal(el('goal-target').value);
      else G.create({ type: el('goal-type').value, target: el('goal-target').value, distanceKm: el('goal-dist').value });
      el('goal-form').reset(); el('goal-form').hidden = true;
      afterGoalChange();   // mục tiêu tuần đổi điều kiện của chuỗi tuần
    });
    on('goal-list', 'click', function (e) {
      var id = e.target && e.target.getAttribute('data-goal-del');
      if (!id) return;
      G.remove(id); afterGoalChange();
    });
    // Mục tiêu đạp xe đặt ngay trong mục Đạp xe
    on('bg-edit', 'click', openBikeGoal);
    on('bg-cancel', 'click', closeBikeGoal);
    on('bg-form', 'submit', saveBikeGoal);
    on('bg-clear', 'click', function () {
      G.setBikeGoal(0); closeBikeGoal(); afterGoalChange();
      C.toast('Đã bỏ mục tiêu đạp xe', '');
    });
    on('bg-chips', 'click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-bg]') : null;
      if (!b) return;
      el('bg-target').value = b.getAttribute('data-bg');
      bgChips();
    });
    on('bg-target', 'input', bgChips);
    // Biểu đồ pace và lịch nhiệt vẽ theo bề rộng thật; Safari di động bắn resize
    // cả khi cuộn (thanh địa chỉ co giãn) nên chỉ vẽ lại khi bề rộng đổi.
    var rz = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rz);
      rz = setTimeout(refit, 150);
    });
  }

  function boot() {
    renderHeader();
    syncVolSeg();
    syncPaceSeg();
    bindEvents();
    bindViews();
    window.Migrate.run().then(function () { return RL.loadRuns(); }).then(function (all) {
      runs = all;
      renderAll();
      endLoading('');
    }).catch(function () {
      endLoading('Không đọc được nhật ký. Thử mở lại trang.');
    });
    C.registerSW();
    C.lockOrientation();
  }

  boot();
})();
