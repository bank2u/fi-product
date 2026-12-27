# fi-product

ห้องสมุด Product การเงิน: เว็บเรียนรู้ product การเงินที่มีในไทยด้วยตัวเอง ระดับ intermediate ถึง advanced ตั้งแต่พื้นฐานจนถึง structured note

ทุกหน้ามีห้องทดลอง (simulation) มุมผู้ซื้อกับมุมผู้ออก บริบทตลาดไทย แบบทบทวน คำศัพท์ และสูตรที่ใช้

## เนื้อหา 17 หน้า

| ระดับ | หน้า |
|---|---|
| 1 · พื้นฐาน | ดอกเบี้ยและมูลค่าเงินตามเวลา, หุ้นและปันผล, พันธบัตรและหุ้นกู้, กองทุนรวม, อัตราแลกเปลี่ยน |
| 2 · Building blocks | Forward และ Futures, Option, Swap |
| 3 · ซื้อขายในตลาด | ETF, DR / DRx, DW, SET50 Futures |
| 4 · ธนาคารและ wealth | FX Forward และ FX Swap, Interest Rate Swap, Autocallable note, Principal Protected Note, Perpetual bond |

## เปิดดู

เป็นเว็บ static ไม่มีขั้นตอน build เปิด `index.html` ในเบราว์เซอร์ได้เลย หรือเปิดผ่าน GitHub Pages

ความคืบหน้าการอ่านเก็บใน localStorage ของเบราว์เซอร์เท่านั้น

## โครงสร้าง

| ไฟล์ | หน้าที่ |
|---|---|
| `assets/lib.js` | โค้ดกลาง: สูตร, ฟอร์ม, กราฟ, เมนู แต่ละหน้าเริ่มทำงานด้วย `Lib.lab(id, draw)` |
| `assets/style.css` | สไตล์ทั้งเว็บ |
| `assets/fonts/` | Anuphan และ IBM Plex Sans Thai Looped ตัดเหลืออักษรไทย, ASCII และเครื่องหมายที่ใช้ (สัญญาอนุญาต OFL อยู่ในโฟลเดอร์เดียวกัน) |
| `*.html` | เนื้อหา สูตรเฉพาะหน้า และฟังก์ชัน `draw(p)` ที่วาดผลจากค่าในฟอร์ม |

## ทดสอบ

```bash
node qa/option.test.js      # ตรวจสูตร (มีไฟล์ *.test.js ต่อกลุ่มหน้า)
node qa/smoke.js /tmp/shots # Playwright: error, overflow และลิงก์เสีย ที่ 1280 และ 390 px
```

## หมายเหตุ

ต้นแบบเพื่อการเรียนรู้ส่วนตัว ไม่ใช่คำแนะนำการลงทุน และไม่ได้อ้างอิง product ของผู้ออกรายใด
