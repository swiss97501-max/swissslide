# Swiss Slide Studio

แอปสไลด์ local-first ที่ใช้งานได้เต็มรูปแบบในเบราว์เซอร์ — ทุกอย่างฝังในไฟล์เดียว (CSS, ฟอนต์, JS) ไม่มี dependency ภายนอก

## เข้าใช้แอป (กดลิงก์นี้เลย)

### 👉 **https://swiss97501-max.github.io/swissslide/** 👈

**สำคัญ:** ถ้าเคยเปิดหน้านี้ตอนที่มันยังพัง เบราว์เซอร์จะจำหน้าเก่าไว้ ต้องล้าง cache ก่อน — Safari/iPad: กดปุ่ม reload ค้างแล้วเลือก **"Reload Without Website Data"** / Chrome: กด `Ctrl+Shift+R` (Mac: `Cmd+Shift+R`) หรือเปิดหน้าใหม่แบบไม่ระบุตัวตน (incognito) ก็ได้เลย

## หน้าเว็บจริงเป็นแบบนี้

![Swiss Slide Studio landing page](screenshot-landing.png)

## วิธีใช้

1. เปิดลิงก์ด้านบน รอ 2–3 วินาทีให้แอปโหลด
2. กดปุ่ม **Open workspace** เพื่อเข้าสู่หน้า editor
3. สร้าง/แก้ไขสไลด์ได้เลย — งานเซฟอัตโนมัติลงเบราว์เซอร์ (localStorage) ไม่ต้องสมัครบัญชี

### คีย์ลัด

- โหมดนำเสนอ: `←` / `→` / `Space` เลื่อนสไลด์ · `Home` / `End` ไปหน้าแรก / หน้าสุดท้าย · `Esc` ออกจากโหมดนำเสนอ
- Editor: `Cmd/Ctrl+K` command palette · `Cmd/Ctrl+D` ทำซ้ำองค์ประกอบ · ปุ่มลูกศรขยับวัตถุที่เลือก

## อัปเดตล่าสุด (v1.8.1 · 26 ธ.ค. 2026)

- **โหมดนำเสนอครบชุดคีย์บอร์ด**: เพิ่ม `Home` / `End` และกด `←` `→` `Space` แล้วหน้าเว็บไม่เลื่อนอีกต่อไป (preventDefault)
- **LaTeX ไม่ค้าง "Rendering…" อีกต่อไป**: สมการที่พิมพ์เสร็จล่าสุดจะปรากฏเองภายในเสี้ยววินาที โดยไม่ต้องกดปุ่มอื่นเพื่อบังคับ redraw
- **ชื่อเด็คภาษาไทยบนมุมซ้ายบนโหมดนำเสนอ** แสดงด้วยฟอนต์ Noto Sans Thai ที่ฝังไว้ในไฟล์ ไม่หล่นไป system font
- **Inspector เรียงแถวนิ่ง** ไม่มี TEXT CASE เด้งขึ้น-ลงตอนโฟกัส CONTENT และป้าย Render mode / Corner radius ไม่โดนตัดอีกต่อไป

## ฟีเจอร์หลัก

- **Deck อยู่ในเครื่องเราทั้งหมด**: เซฟอัตโนมัติลง localStorage, undo/redo, ลิงก์แชร์ฝังเด็คทั้งชุดลง URL (`#d=`) พร้อมเลือกขนาด Original / Balanced / Small, นำเข้า–ส่งออกทั้ง deck เป็น JSON, ส่งออก PDF / SVG
- **ธีมและเลย์เอาต์ Swiss editorial**: สลับธีมสี/ฟอนต์ทั้ง deck, คลัง layouts 8 หมวด 54 แบบ, หน้าปก–สารบัญ–หน้าจบพร้อมใช้
- **องค์ประกอบครบ**: elements หลายสิบชนิด (charts, metric, decor, arrows), คลัง illustrations 84 ชิ้น 10 หมวดหมู่, รูปภาพพร้อมจุดโฟกัส Focus X/Y
- **Typography เต็มที่**: line height, letter spacing, text case, bold/italic, โหมด shrink-to-fit หรือ clip inside frame, corner radius เป็นพิกเซล, overlay tint บนพื้นหลังภาพ
- **สมการ LaTeX** พิมพ์ได้ทันที, **ฟอนต์ไทย+อังกฤษฝังครบ** ทั้ง editor และโหมดนำเสนอ

## ไฟล์ใน repo

| ไฟล์ / โฟลเดอร์ | หน้าที่ |
| --- | --- |
| `index.html` | หน้าเว็บ (boot) — ประกอบแอปตอน runtime จากแหล่งที่ SHA-pinned ทั้งหมด |
| `screenshot-landing.png` | ภาพตัวอย่างหน้าแรก |
| `build/` | สคริปต์ประกอบไฟล์ standalone สำหรับใช้ออฟไลน์ |
| `fix181-01…06.txt` + `manifest.sha256` | fix pack v1.8.1 ปัจจุบัน (7 ชิ้น gzip+base64 ตรวจด้วย sha256) — boot ดึงจาก commit ที่ pin ไว้ สำเนาบน main เก็บไว้ตรวจสอบ/อ้างอิง |

## เวอร์ชันออฟไลน์

สร้างไฟล์ standalone (ทุกอย่างฝังในไฟล์เดียว เปิดได้โดยไม่ต้องต่อเน็ต) ด้วยคำสั่งเดียว:

```
node build/build-standalone.js swiss-slide-studio-standalone.html
```

ต้องมี Node.js และต่ออินเทอร์เน็ตในครั้งแรก (สคริปต์จะไปดึงชิ้นส่วนที่ pin ไว้ทั้งหมดมาประกอบ — 140 แพตช์ ตรวจครบทุกตัวก่อนเขียนไฟล์) ไฟล์ที่ได้จะเหมือนหน้าเว็บเป๊ะ ถ้าเพิ่ม GitHub Actions workflow ที่เรียกสคริปต์นี้ CI จะสร้างและ commit ไฟล์ให้อัตโนมัติทุกครั้งที่ main เปลี่ยน

## โครงสร้างนี้ทำงานอย่างไร (สำหรับคนดูแล)

- หน้าเว็บประกอบตัวแอปตอน runtime จากชิ้นส่วนที่ **SHA-pinned** กับ commit ถาวรใน git history — ของเก่าไม่หาย และ URL ที่ boot อ้างถึงคงเสถียรเสมอ
- ด้วยเหตุนี้ main จึงเก็บเฉพาะไฟล์ที่จำเป็นจริง ๆ **ไม่ต้องมีโฟลเดอร์แยกตามเวอร์ชัน** — ไฟล์แพตช์/build ทุกรุ่นยังอยู่ครบใน git history และ branch `v16-ship` / `v17-ship` / `v18-ship` / `fix-pack-20261226` ที่ boot อ้างถึงอยู่
- การแก้บั๊ก/เพิ่มฟีเจอร์: สร้าง pack ใหม่ ผูกกับ commit ใหม่ แล้วเพิ่มขั้นตอน fetch ใน `index.html` และ `build/build-standalone.js` — เด็คเก่าและลิงก์แชร์เดิมเปิดได้เหมือนเดิมทุกประการ
- สร้างด้วย Svelte + Vite แล้ว bundle เป็น single-file (inline CSS + base64 fonts + inline JS)
