'use strict';
// Vercel Cron gọi mỗi ngày. Với từng subscription, tính ngày/giờ theo múi giờ
// của máy đã đăng ký rồi đẩy thông báo nếu hôm nay còn buổi chạy chưa xong.
const webpush = require('web-push');
const { getRedis, allSubs, dropSub, putSub } = require('../lib/store');
const { text, randomTip } = require('../lib/text');
const { todayAt, advice } = require('../lib/heat');

// Nhắc sao lưu: trung bình 3 tuần một lần, ngày lấy ngẫu nhiên trong 18–24
// ngày nên không rơi mãi vào cùng một thứ trong tuần. Ngày nhắc kế tiếp lưu
// trong chính bản ghi đăng ký (bkNext), còn bk là ngày sao lưu gần nhất app
// gửi lên — chưa quá hạn thì bỏ qua lượt nhắc này.
const BK_MIN = 18, BK_SPAN = 7, BK_DUE = 21;

function addDays(date, n) {
  const d = new Date(date + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function nextNudge(date) { return addDays(date, BK_MIN + Math.floor(Math.random() * BK_SPAN)); }
function daysSince(from, to) {
  if (!from) return Infinity;                 // chưa sao lưu lần nào
  return Math.round((Date.parse(to + 'T12:00:00Z') - Date.parse(from + 'T12:00:00Z')) / 86400000);
}

function localNow(tz) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false
  }).formatToParts(new Date());
  const get = (t) => (parts.find((p) => p.type === t) || {}).value;
  return { date: get('year') + '-' + get('month') + '-' + get('day'), hour: Number(get('hour')) };
}

module.exports = async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== 'Bearer ' + secret) {
    return res.status(401).json({ error: 'unauthorized' });
  }

  const pub = process.env.VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return res.status(503).json({ error: 'push_not_configured' });
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:run@example.com', pub, priv);

  const redis = getRedis();
  if (!redis) return res.status(503).json({ error: 'storage_not_configured' });

  const subs = await allSubs(redis);
  let sent = 0, skipped = 0, dropped = 0, withWx = 0, backup = 0;
  const wxCache = new Map();   // cùng toạ độ + giờ + ngày thì hỏi Open-Meteo một lần

  for (const { id, rec } of subs) {
    if (rec.on === false) { skipped++; continue; }

    const now = localNow(rec.tz || 'Asia/Ho_Chi_Minh');
    const msgs = [];

    // ---- nhắc sao lưu, khoảng 3 tuần một lần ----
    if (!rec.bkNext || now.date >= rec.bkNext) {
      // Lần đầu chỉ đặt lịch chứ chưa nhắc, để máy vừa đăng ký không bị báo ngay.
      if (rec.bkNext && daysSince(rec.bk, now.date) >= BK_DUE) {
        const t = text(rec.lang);
        msgs.push({ title: t.bkTitle, body: t.bkBody, url: '/settings.html#backup', tag: 'bn27-backup' });
        backup++;
      }
      try { await putSub(redis, id, { ...rec, bkNext: nextNudge(now.date) }); } catch (e) { /* lần sau nhắc lại */ }
    }

    // ---- nhắc buổi chạy hôm nay ----
    // Gói Hobby chỉ cho cron chạy một lần mỗi ngày, nên giờ chạy cron chính
    // là giờ nhắc. Không chặn theo rec.time nữa, vì đặt giờ muộn hơn cron sẽ
    // làm thông báo không bao giờ được gửi.
    const days = rec.days || [];
    const todays = days.filter((d) => d.date === now.date);
    const undone = todays.find((d) => !d.done);
    const dates = days.map((d) => d.date).sort();
    const inPlan = dates.length > 0 && now.date >= dates[0] && now.date <= dates[dates.length - 1];

    if (undone) {
      let body = undone.title;
      if (rec.wx) {
        const k = rec.wx.lat + ',' + rec.wx.lon + ',' + rec.wx.hour + ',' + now.date;
        if (!wxCache.has(k)) wxCache.set(k, await todayAt(rec.wx.lat, rec.wx.lon, rec.wx.hour, now.date));
        const line = advice(wxCache.get(k), undone, rec.lang);
        if (line) { body += '\n' + rec.wx.hour + 'h: ' + line; withWx++; }
      }
      msgs.push({ title: text(rec.lang).run, body, url: '/index.html', tag: 'bn27-remind' });
    } else if (!todays.length && inPlan) {
      // Buổi hôm nay đã xong thì không làm phiền; ngoài khoảng giáo án cũng vậy.
      msgs.push({ title: text(rec.lang).rest, body: randomTip(rec.lang), url: '/index.html', tag: 'bn27-remind' });
    }

    if (!msgs.length) { skipped++; continue; }

    let ok = false, gone = false;
    for (const m of msgs) {
      try {
        await webpush.sendNotification(rec.sub, JSON.stringify(m), { TTL: 10 * 60 * 60 });
        ok = true;
      } catch (e) {
        // 404/410: trình duyệt đã huỷ đăng ký, bỏ khỏi kho cho sạch
        if (e && (e.statusCode === 404 || e.statusCode === 410)) { gone = true; break; }
      }
    }
    if (gone) { await dropSub(redis, id); dropped++; }
    else if (ok) sent++;
    else skipped++;
  }

  return res.status(200).json({ ok: true, total: subs.length, sent, skipped, dropped, withWx, backup });
};
