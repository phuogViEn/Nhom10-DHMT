# 🎰 GayBet Casino (Bài Tập Lớn Giữa Kỳ)

> **⚠️ TUYÊN BỐ TỪ CHỐI TRÁCH NHIỆM (DISCLAIMER):** 
> Ứng dụng này **CHỈ ĐƯỢC XÂY DỰNG VÀ PHỤC VỤ DUY NHẤT CHO MỤC ĐÍCH HỌC TẬP**, làm bài tập lớn môn học. Mọi dữ liệu tiền tệ (FUN) trong game hoàn toàn là ảo. Chúng tôi nghiêm cấm và không hỗ trợ bất kỳ hình thức đánh bạc hoặc cá cược ăn tiền thật nào.

![GayBet Casino Banner](https://img.shields.io/badge/Status-Active-brightgreen.svg) ![Tech Stack](https://img.shields.io/badge/Tech-HTML5%20%7C%20CSS3%20%7C%20Vanilla%20JS-blue.svg)

## 🌟 Giới thiệu chung
**GayBet Casino** là một ứng dụng giả lập sòng bạc trực tuyến (Web Casino Application) được xây dựng phục vụ cho Bài Tập Lớn Giữa Kỳ. Dự án sử dụng hoàn toàn bằng HTML, CSS và Vanilla JavaScript.
Dự án mang đến trải nghiệm cực kỳ mượt mà, sang trọng với các hiệu ứng hình ảnh sống động (như Glassmorphism) và âm thanh chân thực. Điểm nhấn đặc biệt là việc sử dụng khéo léo **Canvas 2D** và **CSS Animation** để tạo ra vòng quay Roulette có tương tác vật lý như thật trên trình duyệt.

---

## 🎮 Các trò chơi tích hợp

1. 🎡 **Roulette (Vòng quay Châu Âu)**
   - Đồ họa 2D Flat Design cực sắc nét.
   - Hiệu ứng vật lý: Quả bóng tự động bay từ ngoài vào, xoay tít và rơi nảy chính xác vào ô trúng thưởng.
   - Hiển thị số trúng thưởng phóng to cực ngầu ở ngay tâm vòng quay.
2. 🃏 **Blackjack (Xì dách)**
   - Hệ thống chia bài, rút bài, cược tiền chuẩn luật sòng bạc.
3. 🎴 **Baccarat**
   - Đặt cược cho Player, Banker hoặc Tie.
4. 🎲 **Craps (Đổ xí ngầu)**
   - Đổ xúc xắc với đầy đủ âm thanh vui nhộn.

---

## ✨ Tính năng nổi bật
- **⚡ Tốc độ xử lý nhanh:** Viết bằng Vanilla JS thuần túy, thao tác mượt mà không độ trễ.
- **🎨 Giao diện đẳng cấp:** Sử dụng hiệu ứng mờ ảo (Glassmorphism), màu sắc tương phản cao chuẩn UI/UX Casino hiện đại.
- **🔊 Hệ thống âm thanh (AudioFX):** Tích hợp âm thanh tương tác trọn vẹn, mang lại trải nghiệm đắm chìm.

---

## 🚀 Hướng dẫn cài đặt & Sử dụng

Để đáp ứng tiêu chuẩn đồ án và giúp chạy ứng dụng với môi trường web server thực tế (giải quyết các lỗi bảo mật CORS của trình duyệt), dự án sử dụng `package.json` và `live-server`.

### Yêu cầu hệ thống
- Máy tính đã cài đặt [Node.js](https://nodejs.org/) (Phiên bản LTS).

### Các bước cài đặt
1. **Tải mã nguồn về máy**:
   Mở Terminal/CMD/Git Bash và gõ lệnh:
   ```bash
   git clone <link-github-public-cua-nhom>
   cd <ten-thu-muc-du-an>
   ```
   *(Hoặc bạn có thể bấm Code -> Download ZIP và giải nén).*

2. **Cài đặt thư viện (File package)**:
   Tại thư mục gốc của dự án (nơi có file `package.json`), gõ lệnh sau để cài đặt `live-server`:
   ```bash
   npm install
   ```

3. **Khởi chạy ứng dụng**:
   Sau khi cài đặt xong, gõ lệnh:
   ```bash
   npm start
   ```
   Lệnh này sẽ tự động bật một Web Server nội bộ và mở trang web trên trình duyệt mặc định của bạn (thường ở địa chỉ `http://127.0.0.1:8080`).

---

## 🛠 Cấu trúc thư mục dự án

```text
📁 Thu-muc-du-an/
├── 📄 package.json      # File package chứa thông tin dự án và thư viện
├── 📄 index.html        # Trang giao diện chính
├── 📄 style.css         # Chứa toàn bộ hiệu ứng và định dạng UI
├── 📁 js/
│   ├── roulette.js      # Logic và vẽ Canvas 2D siêu nét cho trò Roulette
│   ├── blackjack.js     # Logic game Xì Dách
│   ├── baccarat.js      # Logic game Baccarat
│   ├── craps.js         # Logic game Xí Ngầu
│   ├── audio.js         # Hệ thống quản lý âm thanh
│   └── lang.js          # Hệ thống đa ngôn ngữ
└── 📁 ... (Hình ảnh, âm thanh, icon)
```
