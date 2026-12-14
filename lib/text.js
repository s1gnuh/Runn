'use strict';
// Câu chữ của thông báo đẩy theo ngôn ngữ người dùng chọn trong app (rec.lang,
// gửi lên cùng đăng ký). Tên buổi tập đã được app dịch sẵn trước khi gửi.
const TIPS = { vi: require('../rest-tips.json'), en: require('../rest-tips.en.json') };

const TEXT = {
  vi: {
    run: 'Hôm nay có buổi chạy',
    rest: 'Hôm nay không có buổi chạy',
    testTitle: 'Thử thông báo đẩy',
    testBody: 'Thông báo này đến từ máy chủ. Nhắc chạy đã chạy được.'
  },
  en: {
    run: 'You have a run today',
    rest: 'No run today',
    testTitle: 'Test push notification',
    testBody: 'This notification came from the server. Run reminders are working.'
  }
};

function lang(l) { return l === 'en' ? 'en' : 'vi'; }
function text(l) { return TEXT[lang(l)]; }
function randomTip(l) { const t = TIPS[lang(l)]; return t[Math.floor(Math.random() * t.length)]; }

module.exports = { lang, text, randomTip };
