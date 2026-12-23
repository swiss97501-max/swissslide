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

## ฟีเจอร์ v0.7

- **Elements panel (แผงองค์ประกอบ) แบบ Canva**: ของตกแต่งทั้งหมดรวมเป็นแผงเดียวที่แถบเครื่องมือด้านล่าง — ไทล์พร้อมภาพตัวอย่างจริง 10 ชนิด แยกแท็บ 4 หมวด (**All / Bars / Marks / Data**) พร้อมช่องค้นหากรองทันทีขณะพิมพ์
- **Decor ใหม่ 2 ชนิด (รวมเป็น 10)**: **Underline** (ปากกาเน้นใต้คำ — ขีดเส้นใต้สไตล์ marker พร้อมปรับสี/ความหนาใน inspector) และ **Number badge** (วงกลมเลขกำกับ — จุดนับ 1–2–3 บนสไลด์ ปรับเลข/สีได้)
- **สไลด์พื้นดำใช้ได้จริง**: แถบ Progress บนสไลด์ธีมมืด (Chalkboard, Bangkok Night, Noir Gold ฯลฯ) เปลี่ยน track เป็น `currentColor` — ก่อนหน้านี้ track สีดำจะกลืนหายไปกับพื้นดำ ตอนนี้ปรับตามสีข้อความและมองเห็นทุกธีม

## ฟีเจอร์ v0.6 (ยังอยู่ครบ)

- **Chart แก้ใหม่**: แท่งเรียงตามสัดส่วนจริง · ชื่อแกน/ป้ายข้อมูล ภาษาไทย render ถูกต้อง (ฟอนต์ไทยฝังในไฟล์) · ตัวเลขกับป้ายไม่กองซ้อนกันอีกต่อไป · แท่งตั้ง / แท่งนอน / เส้น / พื้นที่ · ค่าเกิน 100 ได้
- **Decor (ของตกแต่ง)**: Highlight bar, Dot grid, Quote mark, Timeline, Progress bar, Donut, Arc gauge, Corner tag — ปรับสี/ค่าได้ใน inspector
- **Fixed layouts แบบโปสเตอร์ Swiss 5 แบบ**: Poster cover, Pitch cover, Stats + progress, Data split, Photo cards v2
- **Thumbnail แสดงครบ**: mini-chart, metric, decor โผล่ใน thumbnail ทุกสไลด์
- **ไอคอนทั้งหมดเป็น SVG**: Undo/Redo, ค้นหา, จัดชิดซ้าย/กลาง/ขวา, ปุ่มรูปร่างทั้ง 13 แบบ — ไม่พึ่งฟอนต์ของเครื่อง จึงไม่มีกล่อง □ หรือไอคอนบีบเพี้ยนบนอุปกรณ์ไหน
- **Inspector ไม่บังสไลด์**: เปิดแผงขวาแล้ว canvas ย่อให้พอดี เห็นงานเต็มหน้าเสมอ
- **Text tools**: เปลี่ยนสี / Bold / Italic / จัดแนว · **Metric**: มี Label ใต้ตัวเลข · **Thumbnail bar**: Duplicate / Delete / ลากสลับลำดับ

## เวอร์ชันออฟไลน์

โหลดไฟล์เดียว `swiss-slide-studio-standalone.html` จากหน้า repo เปิดในเบราว์เซอร์เครื่องตัวเองก็ใช้ได้ทันที ไม่ต้องต่อเน็ต (เวอร์ชันออนไลน์ `index.html` บนหน้า Pages คือไฟล์เดียวกัน)

## เทคนิค

- Svelte + Vite สร้างเป็น single-file bundle (inline CSS + base64 fonts + inline JS)
- GitHub Pages โฮสต์ที่ `swissslide/` path — ทุก asset ฝังใน HTML จึงไม่มีปัญหา path ผิด/404 อีก
