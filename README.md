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

## ฟีเจอร์ v0.6

- **Chart แก้ใหม่**: แท่งเรียงตามสัดส่วนจริง · ชื่อแกน/ป้ายข้อมูล ภาษาไทย render ถูกต้อง (ฟอนต์ไทยฝังในไฟล์) · ตัวเลขกับป้ายไม่กองซ้อนกันอีกต่อไป · แท่งตั้ง / แท่งนอน / เส้น / พื้นที่ · ค่าเกิน 100 ได้
- **Decor (ของตกแต่ง) ใหม่ 8 ชนิด**: Highlight bar (แถบสีทับคำ), Dot grid (จุด 3×3), Quote mark (อัญประกาศใหญ่), Timeline (จุดก้าวบนเส้น), Progress bar (แถบความคืบหน้าปรับ % ได้), Donut (โดนัทสัดส่วน), Arc gauge (เกจโค้ง), Corner tag (ป้ายมุม) — ปรับสี/ค่าได้ใน inspector
- **Fixed layouts ใหม่ 5 แบบ** (ธีมตามสไตล์โปสเตอร์ Swiss): Poster cover, Pitch cover, Stats + progress, Data split, Photo cards v2
- **Thumbnail แสดงครบ**: ตอนนี้ mini-chart, metric, decor โผล่ใน thumbnail ทุกสไลด์ (เดิมโชว์แค่ข้อความ/รูปร่าง)
- **ไอคอนใหม่ทั้งหมดเป็น SVG**: Undo/Redo, ค้นหา, จัดชิดซ้าย/กลาง/ขวา, ปุ่มรูปร่างทั้ง 13 แบบ — ไม่พึ่งฟอนต์ของเครื่องอีกต่อไป จึงไม่มีปัญหากล่อง □ หรือไอคอนบีบเพี้ยนบนอุปกรณ์ไหน
- **Inspector ไม่บังสไลด์อีกต่อไป**: เปิดแผงขวาแล้ว canvas ย่อให้พอดี เห็นงานเต็มหน้าเสมอ
- **Text tools**: เปลี่ยนสี / Bold / Italic / จัดแนว · **Metric**: มี Label ใต้ตัวเลข · **Thumbnail bar**: Duplicate / Delete / ลากสลับลำดับ

## เวอร์ชันออฟไลน์

โหลดไฟล์เดียว `swiss-slide-studio-standalone.html` จากหน้า repo เปิดในเบราว์เซอร์เครื่องตัวเองก็ใช้ได้ทันที ไม่ต้องต่อเน็ต

## เทคนิค

- Svelte + Vite สร้างเป็น single-file bundle (inline CSS + base64 fonts + inline JS)
- GitHub Pages โฮสต์ที่ `swissslide/` path — ทุก asset ฝังใน HTML จึงไม่มีปัญหา path ผิด/404 อีก
