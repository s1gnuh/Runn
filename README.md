<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="icons/logo-dark.png">
  <img src="icons/logo.png" width="280" alt="RUNN">
</picture>

### Nhật ký chạy cho mọi người chạy bộ

Ghi buổi chạy trong vài giây, theo một giáo án hợp sức mình, và biết rõ mình đang tiến bộ tới đâu.<br>
Chạy, đi bộ hay đạp xe đều ghi được. Không cần tài khoản: dữ liệu nằm trong máy của bạn.

<h3>
  <a href="https://www.runn.io.vn">🏃 Mở app → www.runn.io.vn</a>
</h3>

![PWA](https://img.shields.io/badge/PWA-c%C3%A0i_%C4%91%C6%B0%E1%BB%A3c-0E2551?style=for-the-badge)
![Offline](https://img.shields.io/badge/offline-c%C3%B3-1366D6?style=for-the-badge)
![Không build](https://img.shields.io/badge/build-kh%C3%B4ng_c%E1%BA%A7n-FF7C1D?style=for-the-badge)
![JavaScript](https://img.shields.io/badge/JavaScript-thu%E1%BA%A7n-5B5BD6?style=for-the-badge)
![Vercel](https://img.shields.io/badge/deploy-Vercel-111111?style=for-the-badge)

<b>🇻🇳 Tiếng Việt</b> · <a href="README.en.md">🇬🇧 English</a>

<b><a href="#-điểm-nổi-bật">Điểm nổi bật</a></b> ·
<b><a href="#-bắt-đầu-sử-dụng">Bắt đầu</a></b> ·
<b><a href="#-tính-năng">Tính năng</a></b> ·
<b><a href="#-cách-app-tính-toán">Cách tính</a></b> ·
<b><a href="#-quyền-riêng-tư-và-dữ-liệu">Riêng tư</a></b> ·
<b><a href="#-dành-cho-nhà-phát-triển">Nhà phát triển</a></b>

</div>

<br>

<table>
  <tr>
    <td align="center" width="25%"><img src="docs/screenshots/home.png" width="190" alt="Trang chủ"><br><sub><b>Trang chủ</b> · việc hôm nay</sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/plan.png" width="190" alt="Lịch tập"><br><sub><b>Lịch tập</b> · giáo án 12 tuần</sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/log.png" width="190" alt="Nhập nhanh một buổi đạp xe"><br><sub><b>Nhập nhanh</b> · gõ 2 số là xong</sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/stats.png" width="190" alt="Thống kê, mục Tổng quan"><br><sub><b>Thống kê</b> · tuần này</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/stats-menu.png" width="190" alt="Menu chọn mục thống kê"><br><sub><b>11 mục thống kê</b> · chọn bằng menu</sub></td>
    <td align="center"><img src="docs/screenshots/bike.png" width="190" alt="Mục tiêu km đạp xe tuần này"><br><sub><b>Đạp xe</b> · mục tiêu tuần</sub></td>
    <td align="center"><img src="docs/screenshots/bike-dark.png" width="190" alt="Biểu đồ km đạp xe 12 tuần, giao diện tối"><br><sub><b>Đạp xe</b> · 12 tuần, đạt hay chưa</sub></td>
    <td align="center"><img src="docs/screenshots/load.png" width="190" alt="Tải tập luyện"><br><sub><b>Tải tập luyện</b> · tránh tăng quá nhanh</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/fitness.png" width="190" alt="Thể lực theo thời gian"><br><sub><b>Thể lực</b> · khi nào đạt mục tiêu</sub></td>
    <td align="center"><img src="docs/screenshots/pace-dark.png" width="190" alt="Xu hướng pace, giao diện tối"><br><sub><b>Pace</b> · quy đổi trời mát</sub></td>
    <td align="center"><img src="docs/screenshots/home-dark.png" width="190" alt="Trang chủ, giao diện tối"><br><sub><b>Giao diện tối</b></sub></td>
    <td align="center" valign="middle">
      <h3>🏃 🚶 🚴</h3>
      <sub>Chạy, đi bộ, đạp xe<br>trong cùng một nhật ký,<br>mỗi môn tính đúng chỗ của nó</sub>
    </td>
  </tr>
</table>

> [!TIP]
> **Có gì mới**
> - 🚴 **Đạp xe** thành một môn riêng: nhập theo **tốc độ km/h**, có **mục tiêu km/tuần riêng** với vòng tiến độ và biểu đồ 12 tuần tô màu đạt / chưa đạt. Km đạp xe không cộng vào km chạy, nhưng vẫn giữ chuỗi ngày.
> - 📊 **Thống kê gọn hơn**: mỗi lần hiện một mục, chọn bằng menu thả xuống chia 4 nhóm, có nút sang mục trước / sau.

---

## ✨ Điểm nổi bật

<table>
  <tr>
    <td width="50%" valign="top">
      <h4>📍 Biết hôm nay chạy gì</h4>
      Trang chủ cho thấy buổi tập hôm nay, pace nên chạy và tiến độ tuần. Chạy xong bấm <b>Đánh dấu đã chạy</b> là xong.
    </td>
    <td width="50%" valign="top">
      <h4>🗓️ Giáo án hợp sức mình</h4>
      Chọn 1 trong 5 cấp độ, từ người mới tới chạy cạnh tranh, hoặc nhập mục tiêu thời gian để app <b>sinh giáo án riêng</b> theo nhật ký 4 tuần gần nhất.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>🔄 Giáo án tự điều chỉnh</h4>
      Nghỉ ốm, tuần bận, hay tiến bộ nhanh hơn dự kiến: app đề xuất giảm khối lượng hoặc chỉnh pace, kèm lý do rõ ràng.
    </td>
    <td valign="top">
      <h4>⚡ Ghi buổi chạy trong vài giây</h4>
      Chỉ cần 2 trong 3 số km / pace / thời gian. Hoặc chụp màn hình Strava, AI đọc giúp, nhập được cả loạt ảnh một lúc.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>📈 Biết mình có tiến bộ không</h4>
      Đường thể lực theo tuần, dự đoán 5K / 10K / Half / Full, và ước ngày đạt mục tiêu của giải sắp tới.
    </td>
    <td valign="top">
      <h4>🛡️ Tập an toàn hơn</h4>
      Tải tập luyện so tuần này với 4 tuần trước để cảnh báo khi tăng quá nhanh, kèm tỷ lệ chạy nhẹ theo nguyên tắc 80/20.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>🌡️ Công bằng với thời tiết</h4>
      Tự gắn nhiệt độ, độ ẩm vào từng buổi và quy đổi pace về điều kiện trời mát, để mùa hè không che mất tiến bộ thật.
    </td>
    <td valign="top">
      <h4>🚴 Đạp xe có chỗ riêng</h4>
      Ghi buổi đạp xe theo km/h, đặt mục tiêu km/tuần riêng, xem 12 tuần đạt hay chưa. Không lẫn vào km chạy hay dự đoán thành tích.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h4>📊 11 mục thống kê, một menu</h4>
      Tổng quan, khối lượng, tải, pace, thể lực, đạp xe, thành tích, mục tiêu, giày, báo cáo AI và hỏi AI, mỗi lần hiện một mục cho dễ đọc.
    </td>
    <td valign="top">
      <h4>🔒 Riêng tư</h4>
      Không tài khoản, không máy chủ lưu nhật ký. Ảnh không bao giờ rời khỏi máy, trừ lúc bạn chủ động nhờ AI đọc.
    </td>
  </tr>
</table>

---

## 🚀 Bắt đầu sử dụng

**1. Mở và cài app.** Vào [www.runn.io.vn](https://www.runn.io.vn), rồi thêm ra màn hình chính để dùng như app thật:

| Thiết bị | Cách cài |
| --- | --- |
| 🤖 Android (Chrome) | Menu ⋮ → **Cài đặt ứng dụng** (hoặc **Thêm vào màn hình chính**) |
| 🍎 iPhone / iPad (Safari) | Nút **Chia sẻ** → **Thêm vào MH chính** |
| 💻 Máy tính (Chrome, Edge) | Biểu tượng cài đặt ở cuối thanh địa chỉ |

**Lần đầu mở app**, chọn ngôn ngữ giao diện: 🇻🇳 Tiếng Việt hoặc 🇬🇧 English. Đổi lại bất cứ lúc nào trong **Cài đặt → Giao diện**.

**2. Tạo giải bạn muốn chạy.** Trang chủ → **+ Tạo giải mới** → nhập tên, ngày thi, cự ly, rồi chọn giáo án (xem bảng dưới). Không theo giáo án cũng được: chọn "Không dùng giáo án" và cứ ghi nhật ký tự do.

**3. Ghi buổi tập.** Bấm **Đánh dấu đã chạy** ở trang chủ, hoặc mở **Nhập nhanh** để ghi số liệu, ảnh, giày, chú thích. Đi bộ và đạp xe cũng ghi ở đây.

**4. Tuỳ chọn thêm** ở **Cài đặt**: dán Gemini API key miễn phí để đọc ảnh Strava và hỏi AI, chọn thành phố để tự gắn thời tiết, bật nhắc chạy buổi sáng.

> [!IMPORTANT]
> Dữ liệu chỉ nằm trong trình duyệt của bạn. Thỉnh thoảng vào **Cài đặt → Sao lưu** để xuất một file, phòng khi đổi máy hoặc trình duyệt dọn dữ liệu.

### Chọn giáo án

| Giáo án | Thời gian | Buổi/tuần | Km/tuần lúc cao nhất | Dành cho |
| --- | :-: | :-: | :-: | --- |
| 🌱 **Cấp 1 · Khởi đầu** | 8 tuần | 3 | 16 | Mới chạy hoặc chạy lại sau thời gian dài nghỉ, chưa chạy liền được 30 phút |
| 🌿 **Cấp 2 · Cơ bản** | 10 tuần | 4 | 31 | Đã chạy đều vài tháng, chạy liền 5 km thoải mái |
| 🌳 **Cấp 3 · Trung cấp** | 12 tuần | 4 | 43 | Chạy 30–45 km/tuần, đã hoàn thành ít nhất một giải |
| 🔥 **Cấp 4 · Nâng cao** | 14 tuần | 5 | 73 | Chạy 50–70 km/tuần, chịu được hai buổi chất lượng mỗi tuần |
| 🏆 **Cấp 5 · Cạnh tranh** | 16 tuần | 6 | 101 | Trên 70 km/tuần, nhắm thứ hạng nhóm tuổi |
| 📘 **Chu kỳ 12 tuần 10K (cổ điển)** | 12 tuần | 4 (hoặc 3) | 29 | Giáo án 10K kinh điển, đổi được giữa 4 và 3 buổi/tuần |
| 🎯 **Giáo án riêng theo mục tiêu** | 6–20 tuần | 3–6 | theo bạn | Nhập mục tiêu, ví dụ 10K trong 52:30, app tự sinh |

Mọi giáo án đều chia giai đoạn: **nền tảng → xây sức bền → đặc thù cự ly → giảm tải → tuần thi đấu**.

<div align="right"><a href="#top">↑ Lên đầu trang</a></div>

---

## 🧭 Tính năng

<table>
  <tr>
    <td align="center"><a href="#-trang-chủ">🏠<br><b>Trang chủ</b></a></td>
    <td align="center"><a href="#-lịch-tập">📅<br><b>Lịch tập</b></a></td>
    <td align="center"><a href="#-nhập-nhanh">⚡<br><b>Nhập nhanh</b></a></td>
    <td align="center"><a href="#-thống-kê">📊<br><b>Thống kê</b></a></td>
    <td align="center"><a href="#-đạp-xe">🚴<br><b>Đạp xe</b></a></td>
    <td align="center"><a href="#-trang-của-một-giải">🏁<br><b>Trang giải</b></a></td>
    <td align="center"><a href="#-cài-đặt">🔧<br><b>Cài đặt</b></a></td>
    <td align="center"><a href="#-nhắc-chạy">🔔<br><b>Nhắc chạy</b></a></td>
  </tr>
</table>

### 🏠 Trang chủ

| | |
| --- | --- |
| **Buổi tiếp theo** | Gộp từ mọi giải đang có giáo án. Hiện tên buổi, mô tả, pace gợi ý theo kết quả của bạn và tiến độ tuần này, ví dụ "2/4 buổi · 13/35,5 km". |
| **Đánh dấu đã chạy** | Một chạm ngay trên trang chủ, có pháo hoa. Thẻ ghi "✓ Đã xong hôm nay" rồi chuyển sang buổi kế tiếp. |
| **Nhập số liệu** | Mở Nhập nhanh đúng ngày của buổi; lưu xong là buổi tự được đánh dấu. |
| **Bắt đầu với RUNN** | Người mới thấy một thẻ ba bước (ghi buổi đầu tiên → đặt mục tiêu tuần → tạo giải), từng bước gạch đi khi xong. Tự tắt khi đã ghi được 3 buổi, hoặc ẩn hẳn bằng **Ẩn hướng dẫn**. |
| **Nhắc sao lưu** | Quá 3 tuần chưa xuất file (hoặc chưa xuất lần nào) thì hiện một thẻ nhắc kèm số km và số buổi đang có. Bấm **Sao lưu ngay** để xuất ngay tại chỗ, hoặc **Để sau** để im một tuần. Chỉ hiện khi đã có từ 5 buổi hoặc ít nhất một giải. |
| **Tóm tắt nhanh** | Chuỗi tuần, km tuần này, tổng km, cột km 8 tuần gần nhất. Bấm vào để mở Thống kê. |
| **Câu truyền động lực** | 200 câu, chạm để đổi câu. |
| **Các giải đấu** | Thẻ có đếm ngược, giáo án và thanh tiến độ; bấm vào để mở trang giải. Tạo giải mới ngay tại đây. |

### 📅 Lịch tập

- **Thẻ tổng quan**: số ngày tới giải, số buổi và km đã chạy, biểu đồ km từng tuần (kế hoạch và đã chạy). Chạm vào một cột để mở tuần đó.
- **Gợi ý chỉnh giáo án**: đề xuất giảm khối lượng hay chỉnh pace, kèm lý do và danh sách buổi sẽ đổi. Bấm **Áp dụng**, hoặc bật **Tự động áp dụng gợi ý mỗi khi mở app**. Xem [cách tính](#tự-điều-chỉnh-giáo-án).
- **Lịch tháng** chấm màu theo loại buổi: nhẹ, chất lượng, dài, thi đấu, đã chạy, bỏ lỡ. Chạm một ngày để xem buổi tập và nhật ký của ngày đó.
- **Lịch tuần** cho cả giáo án, mỗi buổi có ô tích, ghi chú, pace gợi ý.
- **Sửa buổi**: đổi loại, tên, km, mô tả; có nút **Về bản gốc**. **Xoá buổi**: chuyển vào mục "Buổi đã xoá", khôi phục được bất cứ lúc nào. Khuôn giáo án gốc không bao giờ bị đụng tới.
- **Đổi ngày chạy** cho cả giáo án hoặc riêng từng tuần bận.

### ⚡ Nhập nhanh

- **Form gọn trong một màn hình**: ngày (có nút Hôm nay / Hôm qua) → km, pace, thời gian → loại (chạy / đi bộ / đạp xe / khác) → giày → chú thích. Nhập **2 trong 3 số**, số còn lại tự tính.
- **Đạp xe**: chọn loại **Đạp xe** thì ô pace đổi thành **tốc độ km/h** (2–120 km/h), ô giày bị khoá vì đạp xe không làm mòn giày chạy, và nút lưu đổi thành "Lưu buổi đạp xe".
- **Tự đánh dấu buổi trong giáo án**: nếu ngày đó có buổi chưa xong, ô "Đánh dấu xong buổi…" được tích sẵn.
- **Đọc ảnh Strava bằng AI**: chọn, kéo thả hoặc dán (Ctrl+V) ảnh chụp màn hình, Gemini đọc km, pace, thời gian, ngày và phân biệt chạy, đi bộ, đạp xe. Với đạp xe, app tự tính tốc độ từ km và thời gian.
- **Nhập hàng loạt**: chọn nhiều ảnh cùng lúc, mỗi ảnh một dòng để soát, đọc song song 3 ảnh một lúc. Dòng có vẻ trùng một buổi đã lưu (cùng ngày, cùng km) tự bỏ tích. Dòng đạp xe tự đổi cột pace sang km/h.
- **Chia sẻ thẳng từ Strava** (Android, app đã cài): trong Strava bấm Chia sẻ ảnh → chọn "Nhật ký chạy", app mở sẵn ảnh và đọc luôn.
- **Thời tiết tự gắn**: mỗi buổi chạy, đi bộ được gắn nhiệt độ, độ ẩm và hiện "≈ 6:05/km khi trời mát".
- **Mất mạng vẫn lưu được**: việc đọc ảnh và lấy thời tiết được xếp hàng, có mạng lại thì app tự làm nốt.
- **Chú thích nhiều dòng**: ô chú thích là khung gõ tự giãn, xuống dòng được; trong nhật ký hiện tối đa hai dòng.
- **Giày**: chọn giày cho từng buổi; app báo khi đôi giày chạm 80% và 100% ngưỡng nên thay.
- **Lấy cả lịch sử cũ trong một lần**: thay vì chụp từng ảnh, tải bản lưu trữ Strava rồi nhập file `activities.csv` ở [Cài đặt → Nhập từ Strava](#-cài-đặt).
- **Nhật ký có tìm kiếm và bộ lọc**: tìm theo chú thích, giày, ngày, không cần gõ dấu ("dau goi" tìm ra "đau gối"); lọc theo loại, khoảng ngày, km, giày, có ảnh; sắp xếp mới nhất, cũ nhất, dài nhất, nhanh nhất. Tổng mỗi tuần tách riêng km chạy và km đạp xe. Mỗi buổi có **Sửa** và **Xoá**.

### 📊 Thống kê

Mỗi lần trang chỉ hiện một mục. Bạn chọn mục bằng **menu thả xuống** dính ở đầu trang; mỗi mục có biểu tượng và một dòng mô tả. Cuối trang có nút sang mục trước hoặc mục sau, và **vuốt ngang** ở bất cứ đâu trên trang cũng chuyển mục. App nhớ mục bạn xem lần cuối, và link dạng `stats.html#shoes` mở thẳng mục tương ứng.

<table>
  <tr>
    <th width="22%">Nhóm</th>
    <th width="22%">Mục</th>
    <th>Nội dung</th>
  </tr>
  <tr>
    <td rowspan="2">🔵 <b>Tổng quan</b></td>
    <td><b>Tổng quan</b></td>
    <td>Vòng tiến độ tuần này theo mục tiêu km/tuần (hoặc trung bình 8 tuần), km từng ngày; km và số buổi tháng này so với cùng kỳ tháng trước, chuỗi tuần đạt, pace trung bình 30 ngày, tổng quãng đường, tổng thời gian</td>
  </tr>
  <tr>
    <td><b>Lịch hoạt động</b></td>
    <td>Lịch nhiệt từng ngày; chuỗi ngày hiện tại và dài nhất. Ngày chỉ đạp xe có viền cam</td>
  </tr>
  <tr>
    <td rowspan="5">🟠 <b>Tập luyện</b></td>
    <td><b>Khối lượng</b></td>
    <td>Km theo tuần hoặc tháng trong 12 kỳ, đường trung bình, nhận xét xu hướng (tăng quá 10%, tỷ lệ hoàn thành buổi chất lượng và buổi dài)</td>
  </tr>
  <tr>
    <td><b>Tải tập luyện</b></td>
    <td>Tỷ lệ tải 7 ngày / 4 tuần trước, vùng an toàn 0,8–1,3, cơ cấu cường độ 28 ngày</td>
  </tr>
  <tr>
    <td><b>Xu hướng pace</b></td>
    <td>Từng buổi và trung bình 5 buổi trong 120 ngày; chuyển giữa pace thực tế và <b>quy đổi trời mát</b>; so buổi nóng ẩm với buổi trời mát</td>
  </tr>
  <tr>
    <td><b>Thể lực</b></td>
    <td>Dự đoán 10K của từng tuần trong 26 tuần, xu hướng 8 tuần, ước <b>ngày đạt mục tiêu</b> của giải sắp tới</td>
  </tr>
  <tr>
    <td><b>Đạp xe</b></td>
    <td>Mục tiêu km đạp xe tuần này, tổng km, tốc độ, biểu đồ 12 tuần. Xem <a href="#-đạp-xe">chi tiết bên dưới</a></td>
  </tr>
  <tr>
    <td rowspan="3">🟣 <b>Thành tích</b></td>
    <td><b>Thành tích</b></td>
    <td>PR 5K, 10K, Half, Full tự nhận ra từ nhật ký; phân bố cự ly, buổi dài nhất; dự đoán thời gian, pace, khoảng sai số, độ tin cậy cho 4 cự ly và vùng pace gợi ý (nhẹ, tempo, interval, pace Full)</td>
  </tr>
  <tr>
    <td><b>Tổng kết năm</b></td>
    <td>Cả một năm trên một màn: tổng km, số buổi, tổng thời gian, pace trung bình, km từng tháng, buổi dài nhất, tháng nhiều nhất, số ngày có vận động, chuỗi ngày dài nhất và PR lập trong năm; chuyển qua lại giữa các năm. Nút <b>Xem trước ảnh tổng kết</b> dựng một ảnh dọc 1080×1350 và hiện ngay trong mục để xem trước, rồi mới <b>Tải ảnh về</b> hoặc chia sẻ</td>
  </tr>
  <tr>
    <td><b>Mục tiêu</b></td>
    <td>Km/tuần, số buổi/tuần, km/tháng, km đạp xe/tuần, mục tiêu thành tích, có thanh tiến độ</td>
  </tr>
  <tr>
    <td rowspan="2">⚫ <b>Công cụ</b></td>
    <td><b>Giày chạy</b></td>
    <td>Km từng đôi, mức mòn, ước số tuần còn dùng, gán hàng loạt buổi chưa có giày, cho đôi cũ nghỉ</td>
  </tr>
  <tr>
    <td><b>Báo cáo AI</b></td>
    <td>Báo cáo 5 mục (tổng quan, điểm mạnh, cần lưu ý, dự đoán và chiến lược, gợi ý tuần tới) và <b>Hỏi AI</b> tự do, ví dụ "Tuần này chạy dài bao nhiêu?". AI chỉ dùng số liệu app đã tính</td>
  </tr>
</table>

### 🚴 Đạp xe

<table>
  <tr>
    <td width="34%" align="center" valign="top"><img src="docs/screenshots/bike.png" width="230" alt="Mục tiêu km đạp xe tuần này"></td>
    <td valign="top">

**Mục tiêu tuần này**, ngay đầu mục Đạp xe:

- 🟠 **Vòng tiến độ** "22,4 / 50 km". Đạt mục tiêu thì vòng khép kín và hiện nhãn **Đã đạt**.
- **% của mục tiêu**, số **km còn thiếu** chia ra mỗi ngày cần đạp bao nhiêu trong số ngày còn lại (hoặc "+X km vượt mục tiêu").
- **Chuỗi tuần liên tiếp đạt** và chuỗi dài nhất.
- **7 cột T2 → CN** cho km từng ngày trong tuần.
- Đặt mục tiêu bằng **chip** 30 / 50 / 80 / 100 / 150 km, hoặc chip **gợi ý = trung bình 4 tuần gần nhất có đạp**, hoặc gõ số bất kỳ. Đặt ở đây hay ở mục Mục tiêu đều được.

</td>
  </tr>
  <tr>
    <td align="center" valign="top"><img src="docs/screenshots/bike-dark.png" width="230" alt="Biểu đồ km đạp xe 12 tuần"></td>
    <td valign="top">

**12 tuần gần nhất**:

- Tổng km, **tốc độ trung bình** (tổng km ÷ tổng thời gian các buổi có ghi giờ), buổi xa nhất, buổi nhanh nhất (từ 5 km), tổng thời gian.
- Biểu đồ km mỗi tuần. Khi có mục tiêu: tuần **đạt** tô cam đậm kèm dấu ✓, tuần **chưa đạt** tô nhạt, tuần này tô sọc vì chưa hết tuần, thêm **vạch mục tiêu** nét đứt; câu tóm tắt ghi "Đạt mục tiêu 6/11 tuần đã qua".
- Bảng các buổi gần đây với km/h.

Km đạp xe **tính riêng**: không cộng vào km chạy, mục tiêu km/tuần chạy bộ, chuỗi tuần, tải tập luyện hay dự đoán thành tích. Ngày có đạp xe vẫn giữ **chuỗi ngày**.

</td>
  </tr>
</table>

### 🏁 Trang của một giải

Đếm ngược tới ngày thi, thanh tiến độ, buổi tiếp theo, biểu đồ km theo tuần, chọn thứ chạy mặc định cho từng loại buổi, và tab **Tham khảo** (các mức pace, mục tiêu A/B/C, nguyên tắc tập). Cuối trang là mục **Quản lý giải**: sửa tên, ngày, cự ly, đổi giáo án (kể cả sinh lại giáo án riêng), hoặc xoá giải. Xoá giải không xoá nhật ký chạy.

### 🔧 Cài đặt

| | |
| --- | --- |
| 🎨 **Giao diện** | Sáng, tối, hoặc theo máy; ngôn ngữ Tiếng Việt / English |
| 🤖 **Đọc ảnh Strava tự động** | Gemini API key (lấy miễn phí ở [Google AI Studio](https://aistudio.google.com/apikey)), tên model, nút thử kết nối |
| 🌤️ **Thời tiết lúc chạy** | Tìm thành phố hoặc dùng vị trí hiện tại, chọn giờ bạn hay chạy, lấy thời tiết cho các buổi cũ, tuỳ chọn kèm thời tiết vào thông báo sáng |
| 🔔 **Nhắc chạy trên điện thoại** | Bật/tắt, giờ nhắc khi app mở, gửi thử, kiểm tra máy chủ |
| 💾 **Dung lượng** | Ảnh chiếm bao nhiêu, còn chỗ cho khoảng bao nhiêu ảnh, dữ liệu đã được lưu bền chưa |
| 📦 **Sao lưu và khôi phục** | Một file JSON chứa toàn bộ giải, giáo án, nhật ký kèm ảnh, giày, mục tiêu. Khôi phục là **gộp** vào dữ liệu hiện có, không xoá gì |
| 📥 **Nhập từ Strava** | Chọn file `activities.csv` trong bản lưu trữ Strava để lấy lại cả lịch sử chạy, đi bộ, đạp xe. App xem trước số buổi sẽ thêm rồi mới lưu; buổi đã có (cùng ngày, lệch dưới 150 m) tự bỏ qua |

### 🔔 Nhắc chạy

Thông báo đẩy lúc **6:30 sáng** (giờ Việt Nam) kể cả khi đã đóng app, áp dụng cho mọi giải đang có giáo án:

| Hôm nay | Thông báo |
| --- | --- |
| Có buổi chạy chưa đánh dấu | "Hôm nay có buổi chạy" kèm tên buổi. Nếu bật **Kèm thời tiết sáng nay**: thêm nhiệt độ, độ ẩm lúc giờ chạy, mức chậm do nóng ẩm, pace nên chạy, và gợi ý đổi buổi chất lượng thành chạy nhẹ khi quá nóng |
| Buổi hôm nay đã xong | Không làm phiền |
| Ngày nghỉ trong giáo án | "Hôm nay không có buổi chạy" kèm một bài tập bổ trợ (15 gợi ý: chống đẩy, squat, plank…) |
| Không có giáo án nào đang chạy | Không làm phiền |

Ngoài nhắc chạy, khoảng **3 tuần một lần** app nhắc sao lưu nếu lần xuất file gần nhất đã quá 21 ngày (ngày nhắc lấy ngẫu nhiên trong 18–24 ngày nên không rơi mãi vào cùng một thứ trong tuần). Máy đang nhận push thì máy chủ nhắc, máy không có push thì app tự nhắc, nên không bao giờ nhắc hai lần.

> [!NOTE]
> Trên iPhone, thông báo chỉ hoạt động khi app đã được thêm ra màn hình chính và mở từ icon đó (iOS 16.4 trở lên).

<div align="right"><a href="#top">↑ Lên đầu trang</a></div>

---

## 🧮 Cách app tính toán

Mọi con số đều do app tính bằng quy tắc minh bạch, chạy ngay trên máy. **AI chỉ diễn giải những con số đó, không tự tính số nào.**

### Dự đoán thành tích

Công thức Riegel `T = t × (D / d)^e`, với e = 1,06 (5K, 10K), 1,07 (Half), 1,08 (Full).

- Chỉ nhận buổi chạy có cả km (từ 2,5 km) lẫn thời gian, pace trong khoảng 2:30–12:00/km, trong 120 ngày gần nhất.
- Mỗi cự ly lấy nỗ lực cho kết quả tốt nhất, nhưng chỉ từ buổi dài ít nhất 1/4 cự ly đó.
- Half và Full bị cộng thêm tối đa 15% nếu buổi dài nhất 60 ngày qua chưa đạt 60% (Half) hoặc 50% (Full) cự ly.
- Độ tin cậy (thấp / vừa / cao) tuỳ số buổi gần đây và độ dài buổi làm nguồn.

**Vùng pace** suy từ pace 10K dự đoán: chạy nhẹ ×1,14–1,28, tempo ×1,03–1,05, interval ≈ pace 5K.

### Thể lực theo thời gian

Dự đoán 10K được tính lại tại cuối mỗi tuần trong 26 tuần, mỗi lần chỉ dùng các buổi tính tới tuần đó. Hồi quy tuyến tính trên 8 tuần gần nhất cho ra tốc độ tiến bộ (giây mỗi tuần), dùng để ước ngày đạt mục tiêu A và dự đoán tại ngày thi.

### Tải tập luyện

Mỗi buổi chạy quy ra **km quy đổi** = km × hệ số cường độ: nhẹ 1,0 · dài 1,2 · chất lượng 1,5 · thi đấu 1,6.

- Buổi gắn với giáo án lấy theo loại buổi đó. Buổi chạy tự do: nhanh hơn pace trung vị 120 ngày của chính bạn từ 6% là chất lượng; dài từ 1,5 lần quãng trung vị (tối thiểu 12 km) là chạy dài.
- **Tỷ lệ** = tải 7 ngày gần nhất ÷ trung bình tuần của 4 tuần trước đó. Cần trung bình từ 8 km quy đổi mỗi tuần mới tính.

| Tỷ lệ | Vùng |
| --- | --- |
| dưới 0,8 | 🔵 Đang giảm tải |
| 0,8 – 1,3 | 🟢 Vùng an toàn |
| 1,3 – 1,5 | 🟠 Tăng nhanh |
| trên 1,5 | 🔴 Tăng quá nhanh |

> [!CAUTION]
> Đây là chỉ báo xu hướng để tránh tăng tải đột ngột, không phải chẩn đoán chấn thương.

### Hiệu chỉnh nhiệt

Theo quy tắc **nhiệt độ + điểm sương** (°F) quen thuộc với dân chạy. Dùng điểm sương thay vì độ ẩm vì nó phản ánh mồ hôi còn bay hơi được hay không.

| Nhiệt độ + điểm sương | Chậm đi | Nhãn |
| --- | --- | --- |
| ≤ 100°F | 0% | 🟢 Mát |
| 110 / 120°F | 0,5% / 1% | 🟢 Mát |
| 130 / 140 / 150°F | 2% / 3% / 4,5% | 🟡 Ấm |
| 160 / 170°F | 6% / 8% | 🟠 Nóng ẩm |
| 180°F trở lên | 10%, cộng 0,2% mỗi °F, tối đa 15% | 🔴 Rất nóng ẩm |

Nội suy tuyến tính giữa các mốc. Ví dụ sáng hè 29°C, điểm sương 25°C cho khoảng 6%: pace 6:30 tương đương khoảng 6:07 khi trời mát.

### Tự điều chỉnh giáo án

Chỉ đụng tới buổi **chưa chạy**; không đụng buổi thi đấu, tuần thi đấu cuối và buổi bạn tự sửa. Mọi thay đổi đều có nút **Hoàn tác**.

- **Khối lượng, 7 ngày tới**: nghỉ từ 10 ngày → về khoảng 55% kế hoạch; tuần qua dưới 60% kế hoạch → khoảng 110% số đã chạy (không dưới 75% kế hoạch); tuần qua nhiều hơn 30% / 50% so với trung bình 4 tuần trước → giảm 8% / 15%. Giảm còn 80% trở xuống thì đổi buổi chất lượng thành chạy nhẹ. Hết điều kiện thì gợi ý khôi phục buổi gốc.
- **Pace, 21 ngày tới**: so pace ghi trong buổi với vùng pace dự đoán; chỉ sửa khi lệch quá 5% (chạy nhẹ) hoặc 3–4% (chất lượng), mỗi lần tối đa 15%, và chỉ khi độ tin cậy dự đoán không phải "thấp".

### Sinh giáo án riêng theo mục tiêu

- **Pace**: mục tiêu quy về pace 10K tương đương (Riegel), rồi lấy cùng tỷ lệ với vùng pace ở trên. Pace chạy nhẹ theo thể lực hiện tại nếu bạn đang chậm hơn mục tiêu, vì chạy nhẹ theo mục tiêu xa sẽ quá nhanh.
- **Khối lượng**: khởi điểm bằng trung bình 4 tuần gần nhất trong nhật ký (tối thiểu 10 / 15 / 25 / 40 km cho 5K / 10K / Half / Full), tăng tối đa khoảng 10% mỗi tuần tới đỉnh 28 / 40 / 55 / 75 km (không quá 2 lần khởi điểm).
- **Nhịp**: cứ tuần thứ 4 giảm còn 80%; 2–3 tuần cuối giảm dần còn 72%, 55%, 40% đỉnh; buổi dài tối đa 10 / 15 / 21 / 32 km.
- **Buổi chất lượng** thay đổi theo giai đoạn: fartlek và đạp dốc ở nền tảng, interval và tempo khi xây sức bền, buổi ở đúng pace thi ở giai đoạn đặc thù, và một buổi **chạy thử hết sức** để đối chiếu mục tiêu.
- Cần còn ít nhất 6 tuần tới ngày thi. Giáo án sinh ra có cùng cấu trúc với giáo án dựng sẵn, nên sửa, xoá buổi và tự điều chỉnh đều chạy như thường.

### Chuỗi, PR, giày và mục tiêu đạp xe

- **Chuỗi tuần đạt**: số tuần liên tiếp đạt mục tiêu số buổi/tuần, hoặc km/tuần, hoặc mặc định 3 buổi/tuần. Ngày nghỉ đúng giáo án không làm đứt chuỗi. Tuần này chưa đạt thì chưa tính là đứt.
- **Chuỗi ngày**: số ngày liên tục có vận động, tính tới hôm nay (hoặc hôm qua nếu hôm nay chưa có buổi nào). Đạp xe được tính, đi bộ không.
- **PR**: buổi chạy có thời gian và km lệch tối đa ±5% so với 5 / 10 / 21,1 / 42,2 km.
- **Giày**: km = km đã chạy trước khi dùng app + các buổi gắn với đôi đó. Mặc định nên thay ở 700 km, nhắc từ 80%.
- **Mục tiêu đạp xe**: chỉ có một mục tiêu km đạp xe/tuần tại một lúc; chuỗi tuần đạp xe đếm riêng, không ảnh hưởng chuỗi tuần chạy bộ. Gợi ý = trung bình km của 4 tuần gần nhất có đạp, làm tròn tới 5 km.

PR, chuỗi, km giày, dự đoán và tải đều được **tính lại từ nhật ký mỗi lần**, nên sửa hay xoá một buổi là mọi con số tự đúng.

### Môn nào được tính vào đâu

| | 🏃 Chạy | 🚶 Đi bộ | 🚴 Đạp xe | ➕ Khác |
| --- | :-: | :-: | :-: | :-: |
| Km tuần, km tháng, tổng km, mục tiêu km/buổi, chuỗi tuần | ✅ | | | ✅ |
| Chuỗi ngày | ✅ | | ✅ | ✅ |
| PR, dự đoán, xu hướng pace, thể lực, tải tập luyện | ✅ | | | |
| Km của giày | ✅ | ✅ | | |
| Mục Đạp xe trong Thống kê, mục tiêu km đạp xe/tuần | | | ✅ | |

Đạp xe lưu pace phút/km như mọi buổi khác, chỉ đổi sang km/h khi hiển thị và khi nhập, nên file sao lưu không đổi định dạng.

<div align="right"><a href="#top">↑ Lên đầu trang</a></div>

---

## 🔐 Quyền riêng tư và dữ liệu

| Dữ liệu | Nằm ở đâu | Có rời khỏi máy không |
| --- | --- | --- |
| Giải, giáo án, mục tiêu, giày, cài đặt | `localStorage` của trình duyệt | 🟢 Không |
| Nhật ký chạy và ảnh | IndexedDB `bn-runs` | 🟢 Không. **Ảnh không bao giờ rời máy**, trừ lúc bạn chủ động đọc ảnh bằng Gemini |
| Ảnh gửi đi để AI đọc | Google Gemini | 🟡 Có, khi bạn chọn ảnh và đã có API key. Gửi thẳng từ trình duyệt tới Google, không qua máy chủ của app |
| Số liệu cho báo cáo và hỏi AI | Google Gemini | 🟡 Có, khi bạn bấm phân tích hoặc hỏi. Chỉ số liệu đã tổng hợp, không có ảnh |
| Thời tiết | Open-Meteo | 🟡 Toạ độ đã làm tròn khoảng 10 km và ngày chạy |
| File `activities.csv` của Strava | Chỉ đọc trong trình duyệt | 🟢 Không |
| Ảnh tổng kết năm | Vẽ bằng canvas trong trình duyệt | 🟢 Không |
| Nhắc chạy bằng thông báo đẩy | Upstash Redis của app | 🟡 Danh sách ngày tập kèm tên buổi, loại buổi, pace, cờ đã chạy, múi giờ, ngày sao lưu gần nhất (chỉ ngày) và địa chỉ nhận thông báo. Thêm toạ độ đã làm tròn nếu bật thời tiết trong thông báo. Tắt nhắc nhở là bản ghi bị xoá |

- Gemini API key chỉ nằm trong trình duyệt và **không** có trong file sao lưu. Nên giới hạn key theo tên miền của app trong Google AI Studio.
- App xin quyền **lưu bền** để trình duyệt không tự dọn dữ liệu khi máy đầy, nhưng không phải trình duyệt nào cũng cho. Hãy thỉnh thoảng xuất file sao lưu.
- Đổi máy: xuất file ở máy cũ, khôi phục ở máy mới.

---

## 📲 Ứng dụng cài được và dùng offline

- **Chạy offline**: service worker giữ sẵn toàn bộ vỏ app. Mở app là hiện ngay từ bộ nhớ đệm, bản mới được tải ngầm cho lần sau; khi có bản mới, app báo "Đã có bản mới" rồi tự tải lại.
- **Màn hình chờ** chỉ hiện khi mở app từ đầu, tắt ngay khi dữ liệu đã sẵn sàng (tối thiểu 1 giây, tối đa 2,5 giây).
- **Lối tắt**: nhấn giữ icon trên Android để mở thẳng **Nhập nhanh** hoặc **Lịch tập**.
- **Nhận ảnh chia sẻ** từ app khác (Android).
- **Thông báo hai tầng**: đẩy từ máy chủ lúc 6:30; nếu chưa cấu hình máy chủ thì nhắc cục bộ (Android dùng Periodic Background Sync, iOS chỉ nhắc khi app đang mở).
- Giao diện **sáng / tối**, chỉ dùng chiều dọc, chặn bôi đen sao chép chữ ngoài ô nhập liệu, tôn trọng chế độ **giảm chuyển động** của hệ điều hành (tắt pháo hoa).

<div align="right"><a href="#top">↑ Lên đầu trang</a></div>

---

## 💻 Dành cho nhà phát triển

### Kiến trúc

- **Không framework, không bundler, không bước build.** HTML, CSS và JavaScript ES5 thuần. Phía trình duyệt không có dependency nào.
- Mỗi file trong `js/` là một IIFE gán vào biến toàn cục và nhận phụ thuộc qua tham số:

  ```js
  window.Blocks = (function (Core, Templates) { 'use strict'; /* … */ })(window.Core, window.Templates);
  ```

- Mỗi trang HTML tự nạp các module nó cần bằng `<script src>` **theo thứ tự phụ thuộc**: `core.js`, `nav.js` trước, module dữ liệu ở giữa, bộ điều khiển trang ở cuối.
- **Module thư viện** chỉ export một object. **Bộ điều khiển trang** (`dashboard.js` và các `*-page.js`) không export gì, tự chạy `boot()` và lo toàn bộ DOM của trang đó.
- **Song ngữ**: `i18n.js` và `lang-en.js` nạp trước tiên trên mọi trang. Code và giao diện viết bằng tiếng Việt; khi chọn English, `i18n.js` dịch ngay trên DOM (mỗi lần trang vẽ lại) theo từ điển trong `lang-en.js`, gồm cặp chính xác và mẫu có chỗ trống như `'Còn {n} ngày': '{n} {n|day|days} to go'`. Thêm chữ mới vào giao diện thì thêm bản dịch vào `lang-en.js`. Nội dung do người dùng nhập (ghi chú...) đặt trong vùng `translate="no"`.
- Thư mục `api/` là serverless function trên Vercel (Node), `package.json` chỉ phục vụ phần này.

```mermaid
flowchart TB
  html["6 trang HTML<br/>index · plan · log · stats · settings · race"] --> ctl["Bộ điều khiển trang<br/>dashboard.js · *-page.js"]
  ctl --> lib["Module thư viện<br/>runlog · blocks · goals · predict · load · charts · …"]
  lib --> core["core.js · nav.js"]
  lib --> ls[("localStorage<br/>giải, giáo án, mục tiêu, giày")]
  lib --> idb[("IndexedDB bn-runs<br/>nhật ký và ảnh")]
  lib -. "ảnh, số liệu đã tính" .-> gem(["Google Gemini"])
  lib -. "toạ độ làm tròn" .-> om(["Open-Meteo"])
  ctl -. "đăng ký nhắc" .-> api["api/ trên Vercel"]
  api --> redis[("Upstash Redis")]
  api -- "6:30 mỗi sáng" --> push(["Web Push"])
```

### Cấu trúc thư mục

```
index.html        Trang chủ                     → js/dashboard.js
plan.html         Lịch tập                      → js/plan-page.js
log.html          Nhập nhanh                    → js/log-page.js
stats.html        Thống kê                      → js/stats-page.js
settings.html     Cài đặt                       → js/settings-page.js
race.html         Trang của một giải (?id=…)    → js/race-page.js
style.css         Toàn bộ giao diện, biến màu sáng/tối trên :root
sw.js             Service worker: cache offline, nhận push, nhắc chạy nền, nhận ảnh chia sẻ
manifest.json     Khai báo PWA (lối tắt, share_target)
quotes.js         200 câu truyền động lực
rest-tips.json    Gợi ý bài tập cho ngày nghỉ (bản tiếng Anh: rest-tips.en.json)
icons/            Logo và icon app
docs/screenshots/ Ảnh minh hoạ cho README

js/
  i18n.js         Song ngữ: màn hình chọn ngôn ngữ, dịch giao diện ngay trên DOM
  lang-en.js      Từ điển tiếng Anh cho i18n.js
  core.js         Tiện ích chung: ngày giờ, store an toàn, toast, pháo hoa, đăng ký service worker
  nav.js          Thanh menu dưới đáy, dùng chung mọi trang
  templates.js    Giáo án dựng sẵn (5 cấp độ + cổ điển) và bộ sinh giáo án theo mục tiêu
  blocks.js       Áp giáo án vào một giải: sinh buổi tập, đánh dấu, ghi chú, sửa / xoá buổi
  races.js        Dữ liệu giải đấu
  race-form.js    Tạo / sửa / xoá giải, gắn / đổi / bỏ giáo án (dùng chung trang chủ và trang giải)
  runlog.js       Nhật ký trong IndexedDB, PR, chuỗi ngày, chuỗi tuần, môn nào tính vào đâu
  goals.js        Mục tiêu (kể cả km đạp xe/tuần) và điều kiện chuỗi tuần
  predict.js      Dự đoán thành tích và vùng pace
  load.js         Tải tập luyện
  adapt.js        Tự điều chỉnh giáo án
  weather.js      Thời tiết Open-Meteo và hiệu chỉnh nhiệt
  shoes.js        Giày chạy
  charts.js       Biểu đồ HTML/SVG tự viết (cột, vạch mục tiêu, đường, lịch nhiệt, thanh ngang, tooltip)
  vision.js       Gemini: đọc ảnh Strava, báo cáo AI, hỏi đáp
  notify.js       Nhắc cục bộ và đăng ký Web Push
  backup.js       Sao lưu / khôi phục file JSON, theo dõi lần sao lưu gần nhất
  strava.js       Đọc activities.csv của Strava thành bản ghi nhật ký
  migrate.js      Chuyển dữ liệu từ bản rất cũ (khoá bn27-*), chạy một lần

api/              Serverless function trên Vercel
  vapid.js        Trả khoá công khai VAPID
  subscribe.js    Lưu / xoá đăng ký nhận thông báo kèm danh sách buổi tập
  cron.js         Chạy mỗi sáng, đẩy thông báo (kèm thời tiết nếu được bật)
  test-push.js    Bắn thử một thông báo ngay
  health.js       Báo máy chủ đã cấu hình đủ chưa (chỉ tên biến, không lộ giá trị)
lib/
  store.js        Kho đăng ký trên Upstash Redis (REST)
  heat.js         Thời tiết và hiệu chỉnh nhiệt cho cron — bảng phải giống js/weather.js
  text.js         Câu chữ thông báo đẩy theo ngôn ngữ người dùng chọn
vercel.json       Header cache và lịch cron
```

### Mô hình dữ liệu

| Khái niệm | Là gì | Lưu ở đâu |
| --- | --- | --- |
| **Template** | Hình dạng một chu kỳ tập (số tuần, giai đoạn, khối lượng từng tuần), không gắn ngày | Dựng sẵn trong code; giáo án sinh ra ở `app-templates` |
| **Block** | Một lần áp template vào một giải: ngày bắt đầu, buổi đã chạy, ghi chú, buổi đã sửa / xoá / tự điều chỉnh | `app-blocks` |
| **Race** | Giải đấu: tên, ngày, cự ly, mục tiêu A/B/C, có thể gắn một block | `app-races` |
| **Run** | Một buổi chạy, đi bộ, đạp xe hay môn khác (`kind`: `run` / `walk` / `bike` / `other`), có thể kèm ảnh, giày, thời tiết, liên kết với một buổi tập | IndexedDB `bn-runs` |
| **Goal** | Mục tiêu km/tuần, buổi/tuần, km/tháng, km đạp xe/tuần (`bike_weekly_km`) hoặc thành tích | `app-goals` |

- Sửa buổi không bao giờ đụng vào template: thay đổi nằm ở `block.edits`, `block.removed`, `block.adj`. Luôn đọc buổi tập qua `Blocks.sessionsOf()`.
- Mã buổi tập là `'w' + chỉ số tuần + khoá ngày`, dùng làm khoá cho đánh dấu, ghi chú, sửa và liên kết nhật ký.
- PR, chuỗi, km giày, dự đoán, tải **không lưu**, luôn tính lại từ nhật ký.
- Môn nào tính vào đâu đi qua các hàm của `RunLog` (`countsKm`, `countsDay`, `usesShoes`, `isBike`), không so `kind` rải rác.

<details>
<summary><b>Toàn bộ khoá lưu trữ</b></summary>

| Khoá | Nội dung |
| --- | --- |
| `app-races`, `app-blocks`, `app-templates` | Giải, giáo án đã áp, giáo án sinh ra |
| `app-goals`, `app-shoes`, `app-shoe-def` | Mục tiêu, giày, giày mặc định |
| `app-wx` | Vị trí đã làm tròn, giờ chạy, cờ gửi thời tiết trong thông báo |
| `app-lang` | Ngôn ngữ giao diện (`vi` / `en`); chưa có thì hiện màn hình chọn ngôn ngữ |
| `app-theme`, `app-stats-vol`, `app-stats-pace`, `app-stats-view`, `app-adapt-auto` | Tuỳ chọn giao diện |
| `app-gemini-key`, `app-gemini-model` | Gemini (không sao lưu) |
| `app-ai-report`, `app-ai-chat` | Báo cáo AI và lịch sử hỏi đáp |
| `app-pending` | Hàng chờ việc cần mạng (đọc ảnh, thời tiết) |
| `app-last-backup`, `app-backup-snooze`, `app-backup-nudge` | Ngày sao lưu gần nhất, ngày hết "Để sau", ngày nhắc sao lưu kế tiếp |
| `app-start-done` | Đã ẩn thẻ hướng dẫn cho người mới |
| `bn27-notify` | Cài đặt nhắc chạy |
| `app-migrated-v2`, `bn27-*` còn lại | Dữ liệu và cờ của bản rất cũ — chỉ đọc, cố ý không xoá |
| Cache `bn27-cache-vNN`, `bn27-state`, `bn27-fonts`, `bn27-share` | Vỏ app, trạng thái cho nhắc nền, font, ảnh chia sẻ đang chờ |
| Redis `bn27:subs` | Đăng ký nhận thông báo (tối đa 50) |

Các tên `bn27-*` là di sản từ bản đầu tiên. Giữ nguyên để người đang dùng không mất dữ liệu hay đăng ký thông báo; muốn đổi thì phải viết bước chuyển dữ liệu.

</details>

### Chạy ở máy

```bash
npx serve
# hoặc
python -m http.server
```

Mở `http://localhost:<port>/index.html`. Phần `api/` chỉ chạy trên Vercel; ở máy, app tự nhận ra không có máy chủ và dùng nhắc cục bộ, mọi tính năng khác hoạt động bình thường.

### Thêm hoặc đổi tên một file JS

1. Thêm `<script src>` vào mọi trang cần nó, đúng vị trí theo thứ tự phụ thuộc.
2. Thêm vào mảng `CORE` trong `sw.js`.
3. **Tăng số `CACHE` trong `sw.js`** (`bn27-cache-vNN`).

> [!WARNING]
> Bước 3 cần cho **mọi thay đổi đáng kể**, không chỉ khi thêm file: service worker phục vụ bản trong bộ nhớ đệm trước, không tăng số thì người dùng cũ vẫn thấy bản cũ.

Thêm trường mới cho một buổi chạy thì phải sửa cả `hydrate` và `record` trong `runlog.js`, lẫn phần xuất và khôi phục trong `backup.js`.

### Deploy và bật thông báo đẩy

Repo nối thẳng với Vercel: **push lên `main` là tự deploy**.

Tầng nhắc cục bộ chạy sẵn. Tầng thông báo đẩy cần làm một lần:

1. **Tạo kho Redis**: Vercel → project → **Storage** → **Create Database** → **Upstash Redis** (gói Free) → kết nối vào project cho cả 3 môi trường. Code tự nhận `KV_REST_API_*` hoặc `UPSTASH_REDIS_REST_*`, kể cả khi có tiền tố, và bỏ qua token chỉ-đọc.
2. **Thêm biến môi trường** ở Project Settings → Environment Variables:

   | Biến | Ý nghĩa |
   | --- | --- |
   | `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` | Cặp khoá Web Push. Sinh bằng `npx web-push generate-vapid-keys` |
   | `VAPID_SUBJECT` | Dạng `mailto:ban@email.com` |
   | `CRON_SECRET` | Bảo vệ `/api/cron` khỏi bị gọi tuỳ tiện |

3. **Redeploy**: Vercel chỉ nạp biến môi trường khi tạo bản deploy mới.
4. Trong app: **Cài đặt → Nhắc chạy → Kiểm tra máy chủ**, phải thấy "Máy chủ sẵn sàng", rồi **Bật nhắc nhở** → **Gửi thử**.

**Giờ nhắc**: cron `30 23 * * *` giờ UTC = 6:30 sáng giờ Việt Nam. Gói Hobby của Vercel chỉ cho cron chạy **một lần mỗi ngày**, nên giờ chạy cron chính là giờ nhận thông báo; đổi giờ thì sửa `schedule` trong `vercel.json`. Máy chủ lưu múi giờ của từng máy nên tính đúng "hôm nay" theo nơi người dùng ở.

**Bắn thử từ dòng lệnh:**

```bash
# gửi tới mọi máy đã đăng ký
curl -X POST https://<tên-miền>/api/test-push -H "Authorization: Bearer <CRON_SECRET>"

# chạy đúng luồng cron buổi sáng
curl https://<tên-miền>/api/cron -H "Authorization: Bearer <CRON_SECRET>"
```

Kết quả dạng `{"ok":true,"total":1,"sent":1,"skipped":0,"dropped":0,"withWx":1}`. `withWx` là số thông báo có kèm thời tiết.

### Ghi chú kỹ thuật

- **Service worker**: vỏ app (HTML/CSS/JS/JSON) trả ngay từ bộ nhớ đệm rồi tải bản mới ngầm (stale-while-revalidate); icon và font cache dài hạn. Mọi đường dẫn `/api/` và mọi request tới tên miền khác (Gemini, Open-Meteo) đi thẳng ra mạng, không qua cache.
- **Đọc ảnh nhanh**: gọi thẳng từ trình duyệt tới Gemini (model mặc định `gemini-3.5-flash-lite`), ảnh thu còn 960px để gửi song song với bản 1400px để lưu, ép trả JSON theo schema với `temperature: 0`, và `preconnect` tới Google khi mở trang.
- **`api/cron.js` không chặn theo giờ người dùng chọn**: với cron một lần mỗi ngày, chặn như vậy sẽ làm thông báo không bao giờ được gửi nếu giờ chọn muộn hơn giờ cron. Cùng toạ độ và giờ chỉ hỏi Open-Meteo một lần; Open-Meteo lỗi thì thông báo vẫn gửi, chỉ thiếu dòng thời tiết.
- **Nhận ảnh chia sẻ**: `POST ./share` được service worker cất vào cache `bn27-share` rồi chuyển hướng tới `log.html?share=1`; trang Nhập nhanh lấy ảnh ra và dọn cache.
- **Thời tiết**: ngày gần đây (10 ngày) lấy từ API dự báo của Open-Meteo, ngày cũ hơn từ kho lưu trữ ERA5 (trễ khoảng 5 ngày); các buổi cũ được gom theo khoảng tối đa 120 ngày cho mỗi lần hỏi.

<div align="right"><a href="#top">↑ Lên đầu trang</a></div>

---

## 🩺 Gặp trục trặc

<details>
<summary><b>App vẫn hiện bản cũ sau khi deploy</b></summary>

Service worker cũ đang giữ bộ nhớ đệm. Bình thường app tự nhận bản mới và tải lại. Nếu bị kẹt: trên máy tính mở F12 → Application → Service Workers → Unregister rồi Ctrl+Shift+R; trên điện thoại xoá icon khỏi màn hình chính rồi cài lại.
</details>

<details>
<summary><b>Sửa biến môi trường trên Vercel mà không thấy tác dụng</b></summary>

Phải Redeploy. Biến môi trường chỉ được nạp lúc tạo bản deploy.
</details>

<details>
<summary><b>"Kiểm tra máy chủ" báo thiếu kho Upstash</b></summary>

Chưa kết nối kho, hoặc kết nối rồi nhưng chưa Redeploy. Dòng báo lỗi liệt kê tên các biến đang có trên máy chủ để đối chiếu.
</details>

<details>
<summary><b>Gửi thử báo lỗi 403</b></summary>

Khoá VAPID đã đổi sau khi máy này đăng ký. Tắt rồi bật lại nhắc nhở để đăng ký lại.
</details>

<details>
<summary><b>iPhone không nhận thông báo</b></summary>

Safari chỉ cho thông báo khi app đã được thêm ra màn hình chính và mở từ icon đó, iOS 16.4 trở lên.
</details>

<details>
<summary><b>Không đọc được ảnh Strava</b></summary>

Kiểm tra API key ở Cài đặt → Thử kết nối. Lỗi "không tìm thấy model" thì đổi tên model. Lỗi hết hạn mức thì đợi ít phút. Nếu mất mạng, cứ lưu buổi chạy: app tự đọc lại ảnh khi có mạng.
</details>

<details>
<summary><b>Buổi đạp xe không cộng vào km tuần</b></summary>

Đúng như thiết kế: km đạp xe tính riêng ở mục **Thống kê → Đạp xe** và mục tiêu km đạp xe/tuần, không cộng vào km chạy. Xem [môn nào được tính vào đâu](#môn-nào-được-tính-vào-đâu). Nếu một buổi bị lưu nhầm loại, bấm **Sửa** trong nhật ký và đổi loại.
</details>

<details>
<summary><b>Ảnh hoặc dữ liệu biến mất</b></summary>

Trình duyệt có thể dọn IndexedDB khi máy thiếu chỗ. Xem mục Dung lượng ở Cài đặt để biết dữ liệu đã được lưu bền chưa, và khôi phục từ file sao lưu gần nhất.
</details>

<details>
<summary><b>Dữ liệu từ bản rất cũ của app (khoá bn27-*) không hiện</b></summary>

Mở trang chủ ít nhất một lần để `migrate.js` chạy. Nó đọc dữ liệu cũ trong cùng trình duyệt và dựng lại thành giải, giáo án và nhật ký theo cấu trúc mới.
</details>

---

<div align="center">

<img src="icons/icon-192.png" width="48" alt="">

**RUNN · Nhật ký chạy**<br>
<sub>Làm cho người chạy bộ Việt Nam · dữ liệu của bạn ở lại trong máy của bạn</sub>

[www.runn.io.vn](https://www.runn.io.vn) · [↑ Lên đầu trang](#top)

</div>
