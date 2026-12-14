// Đọc file activities.csv trong bản lưu trữ Strava xuất ra, đổi thành bản ghi
// nhật ký của app. Dùng để lấy lại toàn bộ lịch sử trong một lần thay vì chụp
// từng ảnh màn hình.
//
// File của Strava có vài chỗ lắt léo, module này xử lý sẵn:
//   - Tên cột đổi theo ngôn ngữ tài khoản, nên dò theo nhiều cách viết.
//   - Cột "Distance" xuất hiện hai lần: một theo đơn vị hiển thị (km hoặc
//     dặm), một theo mét. Nhận ra cặp lệch nhau đúng 1000 lần thì lấy cột mét,
//     nhờ vậy tài khoản để dặm cũng ra đúng km.
//   - Ngày giờ viết theo locale ("Dec 12, 2026", "12 thg 12, 2026",
//     "12/12/2026"), thử lần lượt từng kiểu.
// Chỉ nhận chạy / đi bộ / đạp xe; bơi, gym... bỏ qua và đếm riêng.
window.Strava = (function (Core, RunLog) {
  'use strict';

  var MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  var COL = {
    date: /activity\s*date|ngày.*(hoạt động|bắt đầu)|^date$/i,
    type: /activity\s*type|loại.*hoạt động|^type$/i,
    name: /activity\s*name|tên.*hoạt động|^name$/i,
    dist: /^distance|quãng đường|khoảng cách/i,
    moving: /moving\s*time|thời gian di chuyển|thời gian chuyển động/i,
    elapsed: /elapsed\s*time|thời gian trôi qua|tổng thời gian/i
  };

  /* ================= đọc CSV ================= */
  // Tự viết vì file có ô chứa dấu phẩy và xuống dòng nằm trong ngoặc kép
  // (tên và mô tả hoạt động do người dùng gõ).
  function parseCsv(text) {
    var rows = [], row = [], cell = '', quoted = false;
    text = String(text).replace(/^﻿/, '');
    for (var i = 0; i < text.length; i++) {
      var c = text.charAt(i);
      if (quoted) {
        if (c !== '"') { cell += c; continue; }
        if (text.charAt(i + 1) === '"') { cell += '"'; i++; } else quoted = false;
      } else if (c === '"') quoted = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
      else if (c !== '\r') cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  // Mọi chỉ số cột có tiêu đề khớp (tên cột lặp lại nên trả về cả danh sách).
  function cols(head, re) {
    var out = [];
    for (var i = 0; i < head.length; i++) if (re.test(String(head[i]).trim())) out.push(i);
    return out;
  }
  // Giữ cả chỉ số cột vì cần biết cột nào ghi theo mét.
  function numsAt(row, idx) {
    var out = [];
    for (var i = 0; i < idx.length; i++) {
      var v = String(row[idx[i]] == null ? '' : row[idx[i]]).trim().replace(',', '.');
      if (v !== '' && isFinite(Number(v))) out.push({ col: idx[i], val: Number(v) });
    }
    return out;
  }
  function nums(row, idx) {
    return numsAt(row, idx).map(function (x) { return x.val; });
  }

  /* ================= đổi giá trị từng ô ================= */
  // Dò một lần cho cả file xem cột khoảng cách nào ghi theo mét, và cột hiển
  // thị dùng km hay dặm: cột mét lớn gấp 1000 lần cột km, gấp 1609 lần cột
  // dặm. Biết trước như vậy thì dòng nào thiếu cột mét vẫn quy đổi đúng.
  function distPlan(table, cDist) {
    var votes = {};
    for (var i = 1; i < table.length && i < 500; i++) {
      var v = numsAt(table[i], cDist);
      if (v.length < 2 || !v[0].val) continue;
      for (var j = 1; j < v.length; j++) {
        var r = v[j].val / v[0].val;
        if (r > 800 && r < 2000) {
          var k = v[j].col + '|' + (r > 1300 ? 'mi' : 'km');
          votes[k] = (votes[k] || 0) + 1;
        }
      }
    }
    var best = '', top = 0;
    Object.keys(votes).forEach(function (k) { if (votes[k] > top) { top = votes[k]; best = k; } });
    if (!best) return { col: -1, factor: 1 };
    var p = best.split('|');
    return { col: Number(p[0]), factor: p[1] === 'mi' ? 1.609344 : 1 };
  }
  function kmOf(row, cDist, dp) {
    var v = numsAt(row, cDist);
    if (!v.length) return 0;
    for (var i = 0; i < v.length; i++) if (v[i].col === dp.col) return v[i].val / 1000;
    return v[0].val * dp.factor;
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(y, m, d) { return y + '-' + pad(Number(m)) + '-' + pad(Number(d)); }
  function isoDate(s) {
    s = String(s == null ? '' : s).trim();
    if (!s) return '';
    var m = /(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);
    if (m) return ymd(m[1], m[2], m[3]);
    // tên tháng đứng trước: "Dec 12, 2026, 6:30:00 AM"
    m = /^([A-Za-z]{3,})\.?\s+(\d{1,2}),?\s+(\d{4})/.exec(s);
    if (m) { var mo = MON[m[1].slice(0, 3).toLowerCase()]; if (mo) return ymd(m[3], mo, m[2]); }
    // ngày đứng trước: "12 thg 12, 2026" hoặc "12/12/2026" (kiểu Việt Nam)
    m = /^(\d{1,2})\s*(?:thg|tháng)\.?\s*(\d{1,2}),?\s+(\d{4})/i.exec(s);
    if (m) return ymd(m[3], m[2], m[1]);
    m = /^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/.exec(s);
    if (m) return ymd(m[3], m[2], m[1]);
    var t = Date.parse(s);
    return isNaN(t) ? '' : Core.iso(new Date(t));
  }

  function kindOf(s) {
    s = String(s == null ? '' : s).toLowerCase();
    if (/ride|bike|cycl|đạp xe|xe đạp/.test(s)) return 'bike';
    if (/run|chạy/.test(s)) return 'run';
    if (/walk|hike|đi bộ|đi dạo|leo núi/.test(s)) return 'walk';
    return '';
  }

  function paceText(sec, km) {
    if (!(sec > 0) || !(km > 0)) return '';
    var p = Math.round(sec / km);
    return Math.floor(p / 60) + ':' + pad(p % 60);
  }
  // Tên mặc định Strava tự đặt ("Morning Run", "Chạy bộ buổi sáng") không nói
  // thêm điều gì nên bỏ, để ô chú thích chỉ còn chữ do người dùng tự gõ.
  var AUTO = [
    /^(morning|afternoon|evening|night|lunch)\s+\w+$/i,
    /^(chạy( bộ)?|đạp xe|đi bộ|bơi|đi dạo|leo núi)( buổi)? (sáng|trưa|chiều|tối|đêm)$/i
  ];
  function nameOf(s) {
    s = String(s == null ? '' : s).trim();
    for (var i = 0; i < AUTO.length; i++) if (AUTO[i].test(s)) return '';
    return s.slice(0, 200);
  }

  /* ================= đọc cả file ================= */
  // Trả { rows, total, other, noDate, error }: rows là các buổi đọc được,
  // other là số hoạt động không phải chạy/đi bộ/đạp xe.
  function parse(text) {
    var table = parseCsv(text).filter(function (r) { return r.length > 1; });
    if (table.length < 2) return { rows: [], total: 0, other: 0, noDate: 0, error: 'empty' };

    var head = table[0];
    var cDate = cols(head, COL.date), cType = cols(head, COL.type), cName = cols(head, COL.name);
    var cDist = cols(head, COL.dist), cMov = cols(head, COL.moving), cElap = cols(head, COL.elapsed);
    if (!cDate.length || !cDist.length) return { rows: [], total: 0, other: 0, noDate: 0, error: 'no_columns' };

    var dp = distPlan(table, cDist);
    var rows = [], other = 0, noDate = 0;
    for (var i = 1; i < table.length; i++) {
      var r = table[i];
      var kind = kindOf(cType.length ? r[cType[0]] : 'run');
      if (!kind) { other++; continue; }
      var date = isoDate(cDate.length ? r[cDate[0]] : '');
      if (!date) { noDate++; continue; }
      var km = Math.round(kmOf(r, cDist, dp) * 100) / 100;
      var sec = (nums(r, cMov)[0] || nums(r, cElap)[0] || 0);
      if (!(km > 0) && !(sec > 0)) { other++; continue; }
      rows.push({
        date: date, km: km, sec: Math.round(sec), kind: kind,
        name: nameOf(cName.length ? r[cName[0]] : '')
      });
    }
    rows.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    return { rows: rows, total: table.length - 1, other: other, noDate: noDate, error: '' };
  }

  /* ================= bỏ buổi đã có ================= */
  // Trùng = cùng ngày và lệch dưới 150 m, nên nhập lại cùng một file hai lần
  // cũng không sinh bản ghi thừa.
  function key(date, km) { return date + '|' + Math.round((Number(km) || 0) * 10); }
  function plan(rows, existing) {
    var seen = {};
    (existing || []).forEach(function (r) {
      var k = Math.round((Number(r.km) || 0) * 10);
      for (var d = -1; d <= 1; d++) seen[r.date + '|' + (k + d)] = 1;
    });
    var add = [], dup = 0;
    rows.forEach(function (row) {
      if (seen[key(row.date, row.km)]) { dup++; return; }
      var k = Math.round(row.km * 10);
      for (var d = -1; d <= 1; d++) seen[row.date + '|' + (k + d)] = 1;
      add.push(row);
    });
    return { add: add, dup: dup };
  }

  function toRun(row) {
    return {
      id: Core.uid('r'), blob: null, date: row.date,
      km: row.km > 0 ? String(row.km) : '',
      pace: paceText(row.sec, row.km),
      time: row.sec > 0 ? RunLog.formatTime(row.sec) : '',
      title: '', kind: row.kind, cat: 'strava',
      blockId: '', sessionId: '', raceId: '',
      note: row.name, added: Date.now(), shoeId: '', wx: null
    };
  }

  // Lưu lần lượt để không mở quá nhiều giao dịch IndexedDB cùng lúc.
  function save(rows, onProgress) {
    var done = 0;
    return rows.reduce(function (p, row) {
      return p.then(function () {
        return RunLog.saveRun(toRun(row)).then(function () {
          done++;
          if (onProgress && done % 25 === 0) onProgress(done, rows.length);
        });
      });
    }, Promise.resolve()).then(function () { return done; });
  }

  return { parse: parse, plan: plan, toRun: toRun, save: save, isoDate: isoDate, kindOf: kindOf };
})(window.Core, window.RunLog);
