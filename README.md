# Swiss Slide Studio

แอปสไลด์ local-first ที่ใช้งานได้เต็มรูปแบบในเบราว์เซอร์ — ทุกอย่างฝังในไฟล์เดียว (CSS, ฟอนต์, JS) ไม่มี dependency ภายนอก

## 🚀 เข้าใช้แอป (กดลิงก์นี้เลย)

### 👉 **https://swiss97501-max.github.io/swissslide/** 👈

**สำคัญ:** ถ้าเคยเปิดหน้านี้ตอนที่มันยังพัง (เห็นแต่ตัวอักษรเรียงซ้อนกัน) เบราว์เซอร์จะจำหน้าเก่าไว้ ต้องล้าง cache ก่อน — Safari/iPad: กดปุ่ม `aA` หรือปุ่ม reload ค้าง แล้วเลือก **"Reload Without Website Data"** / Chrome: กด `Ctrl+Shift+R` (Mac: `Cmd+Shift+R`) หรือเปิดหน้าใหม่แบบไม่ระบุตัวตน (incognito) ก็ได้เลย

## หน้าเว็บจริงเป็นแบบนี้

![Swiss Slide Studio landing page](screenshot-landing.png)

## วิธีใช้

1. เปิดลิงก์ด้านบน รอ 2–3 วินาทีให้แอปโหลด
2. กดปุ่ม **Open workspace** เพื่อเข้าสู่หน้า editor
3. สร้าง/แก้ไขสไลด์ได้เลย — งานเซฟอัตโนมัติลงเบราว์เซอร์ (localStorage) ไม่ต้องสมัครบัญชี

## ฟีเจอร์ v0.5

- **Text tools**: เปลี่ยนสีข้อความ / Bold / Italic / จัดแนว ซ้าย-กลาง-ขวา
- **Metric**: มีช่อง Label ใส่คำอธิบายใต้ตัวเลขได้
- **Chart**: แท่งตั้ง / แท่งนอน / เส้น / พื้นที่ · ค่าเกิน 100 ได้ · ชื่อแกน X/Y · ตัวเลขกำกับ · Legend
- **New slide**: คอนทราสต์ kicker อัตโนมัติ อ่านง่ายทุกธีม
- **Thumbnail bar**: ปุ่ม Duplicate / Delete ทุกสไลด์ + ลากสลับลำดับได้

## เวอร์ชันออฟไลน์

โหลดไฟล์เดียว `swiss-slide-studio-standalone.html` จากหน้า repo เปิดในเบราว์เซอร์เครื่องตัวเองก็ใช้ได้ทันที ไม่ต้องต่อเน็ต

## เทคนิค

- Svelte + Vite สร้างเป็น single-file bundle (inline CSS + base64 fonts + inline JS)
- GitHub Pages โฮสต์ที่ `swissslide/` path — ทุก asset ฝังใน HTML จึงไม่มีปัญหา path ผิด/404 อีก
