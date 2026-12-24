// ===== วัตถุมงคล (ร้านค้า) · ใช้ทั้งหน้าเว็บและเซิร์ฟเวอร์ (คิดราคาฝั่งเซิร์ฟเวอร์จากไฟล์นี้) =====
// ราคาสินค้าเป็นราคาตัวอย่าง
// หมวดสินค้า (สินค้าที่ผู้ดูแลเพิ่มเองไม่มีหมวด จะอยู่ใน “ทั้งหมด” เท่านั้น)
const SHOP_CATS = [
  { id: 'bracelet', icon: '📿', name: 'กำไลและสร้อยข้อมือ' },
  { id: 'charm', icon: '🪙', name: 'เหรียญ จี้ พวงกุญแจ' },
  { id: 'worship', icon: '🕯️', name: 'ของไหว้และธูปเทียน' },
  { id: 'cloth', icon: '🧧', name: 'ผ้ายันต์และผ้ามงคล' },
  { id: 'decor', icon: '✨', name: 'ของตั้งโต๊ะและแต่งบ้าน' },
  { id: 'car', icon: '🚗', name: 'ของติดรถ' },
  { id: 'digital', icon: '🖼️', name: 'ไฟล์ดิจิทัล' },
];
const SHOP_ITEMS = [
  { id: 'birth-bracelet', cat: 'bracelet', icon: '📿', name: 'สร้อยข้อมือหินสีประจำวันเกิด', desc: 'เลือกสีหินตามวันเกิดของคุณให้อัตโนมัติ', price: 299, personal: true },
  { id: 'amethyst', cat: 'bracelet', icon: '💜', name: 'กำไลหินอเมทิสต์', desc: 'หินสีม่วงโทนสงบ ใส่ได้ในชีวิตประจำวัน', price: 390 },
  { id: 'coin', cat: 'charm', icon: '🪙', name: 'เหรียญมงคลพกติดตัว', desc: 'ลายพระจันทร์ ดาว และอักขระมงคล', price: 199 },
  { id: 'candle-set', cat: 'worship', icon: '🕯️', name: 'ชุดธูปเทียนไหว้พระประจำวันเกิด', desc: 'จำนวนธูปและสีเทียนตามวันเกิด', price: 159, personal: true },
  { id: 'cloth', cat: 'cloth', icon: '🧧', name: 'ผ้ามงคลลายยันต์', desc: 'ผ้าแขวนหรือพกติดตัว ลายยันต์และดาวนพเคราะห์', price: 250 },
  { id: 'wallpaper', cat: 'digital', icon: '🖼️', name: 'วอลเปเปอร์มงคลประจำเดือน', desc: 'ไฟล์ดิจิทัล ออกแบบตามสีมงคลของคุณ ส่งทางแชท', price: 49, digital: true },
  { id: 'brace-moonstone', cat: 'bracelet', icon: '📿', name: 'กำไลหินมูนสโตน', desc: 'หินสีขาวนวล เหลือบฟ้าเมื่อต้องแสง', price: 390 },
  { id: 'brace-tigereye', cat: 'bracelet', icon: '📿', name: 'กำไลหินไทเกอร์อาย', desc: 'หินสีน้ำตาลทองลายแถบ โทนอบอุ่น', price: 350 },
  { id: 'brace-rosequartz', cat: 'bracelet', icon: '💗', name: 'กำไลหินโรสควอตซ์', desc: 'หินสีชมพูอ่อน ดูหวานสุภาพ', price: 320 },
  { id: 'brace-obsidian', cat: 'bracelet', icon: '📿', name: 'กำไลหินออบซิเดียน', desc: 'หินสีดำเงา เข้าได้กับทุกชุด', price: 290 },
  { id: 'brace-jade', cat: 'bracelet', icon: '🌿', name: 'กำไลหยกเขียว', desc: 'โทนเขียวเรียบ สไตล์จีนร่วมสมัย', price: 590 },
  { id: 'brace-clearquartz', cat: 'bracelet', icon: '✨', name: 'กำไลหินควอตซ์ใส', desc: 'เม็ดใสเจียระไน ใส่ซ้อนกับเส้นอื่นได้', price: 290 },
  { id: 'brace-redstring', cat: 'bracelet', icon: '📿', name: 'สายสิญจน์ถักข้อมือสีแดง', desc: 'เชือกถักมือ ปรับขนาดได้', price: 129 },
  { id: 'charm-ganesha', cat: 'charm', icon: '🪙', name: 'จี้พระพิฆเนศ', desc: 'จี้โลหะขนาดเล็ก พร้อมสร้อย', price: 259 },
  { id: 'charm-naga', cat: 'charm', icon: '🐉', name: 'จี้พญานาค', desc: 'ลายเกล็ดนาคนูนต่ำ', price: 299 },
  { id: 'charm-lotus', cat: 'charm', icon: '🪷', name: 'จี้ดอกบัว', desc: 'ดีไซน์กลีบบัวซ้อน ใส่ได้ทุกวัน', price: 229 },
  { id: 'charm-zodiac', cat: 'charm', icon: '🪙', name: 'เหรียญปีนักษัตร', desc: 'เลือกลายตามปีเกิด แจ้งในช่องหมายเหตุ', price: 219 },
  { id: 'charm-keyring', cat: 'charm', icon: '🔑', name: 'พวงกุญแจยันต์แปดทิศ', desc: 'โลหะลายแปดทิศ แข็งแรง พกง่าย', price: 149 },
  { id: 'charm-locket', cat: 'charm', icon: '🪙', name: 'ตลับพกใบฝากดวง', desc: 'ตลับเล็กเก็บกระดาษเขียนคำอธิษฐาน', price: 199 },
  { id: 'charm-bell', cat: 'charm', icon: '🛎️', name: 'กระดิ่งห้อยกระเป๋า', desc: 'เสียงใส ห้อยกระเป๋าหรือกุญแจ', price: 139 },
  { id: 'worship-lotus', cat: 'worship', icon: '🪷', name: 'ดอกบัวพับไหว้พระ', desc: 'ชุดดอกบัวพับกลีบ 9 ดอก', price: 99 },
  { id: 'worship-ganesha', cat: 'worship', icon: '🕯️', name: 'ชุดไหว้พระพิฆเนศ', desc: 'ดอกดาวเรือง ขนมหวาน ธูปเทียน', price: 239 },
  { id: 'worship-lakshmi', cat: 'worship', icon: '🕯️', name: 'ชุดไหว้พระแม่ลักษมี', desc: 'ดอกกุหลาบ ดอกบัว ธูปเทียนสีชมพู', price: 259 },
  { id: 'worship-wessuwan', cat: 'worship', icon: '🕯️', name: 'ชุดไหว้ท้าวเวสสุวรรณ', desc: 'ธูป เทียน ดอกกุหลาบแดง 9 ดอก', price: 239 },
  { id: 'worship-chong', cat: 'worship', icon: '🏮', name: 'ชุดของไหว้แก้ปีชง', desc: 'กระดาษไหว้ ธูปเทียน และใบฝากดวง', price: 289 },
  { id: 'worship-incense', cat: 'worship', icon: '🪔', name: 'ธูปหอมไม้จันทน์', desc: 'กลิ่นนุ่ม ควันน้อย 1 กล่อง', price: 129 },
  { id: 'worship-led', cat: 'worship', icon: '🕯️', name: 'เทียนไฟฟ้าถวายพระ', desc: 'คู่เทียนไม่มีเปลวไฟ ใช้ถ่าน', price: 179 },
  { id: 'cloth-ganesha', cat: 'cloth', icon: '🧧', name: 'ผ้าภาพพระพิฆเนศ', desc: 'ผ้าแขวนผนังพิมพ์ลายสีสด', price: 290 },
  { id: 'cloth-wessuwan', cat: 'cloth', icon: '🧧', name: 'ผ้ายันต์ท้าวเวสสุวรรณ', desc: 'ผืนแดงลายยันต์ ขนาดพกพา', price: 250 },
  { id: 'cloth-nine', cat: 'cloth', icon: '🧧', name: 'ผ้ายันต์เก้ายอด', desc: 'ลายยันต์ไทยดั้งเดิมบนผ้าดิบ', price: 270 },
  { id: 'cloth-zodiac', cat: 'cloth', icon: '🧧', name: 'ผ้าแขวนสิบสองนักษัตร', desc: 'ลายวงนักษัตรครบสิบสองปี', price: 290 },
  { id: 'cloth-pouch', cat: 'cloth', icon: '🧧', name: 'ถุงผ้าเก็บของมงคล', desc: 'ถุงหูรูดปักลาย ใส่เครื่องรางหรือเหรียญ', price: 119 },
  { id: 'cloth-altar', cat: 'cloth', icon: '🧧', name: 'ผ้าปูโต๊ะหมู่บูชา', desc: 'ผ้าสีเหลืองทอง ขอบลูกไม้', price: 199 },
  { id: 'cloth-scarf', cat: 'cloth', icon: '🧧', name: 'ผ้าพันคอลายดวงดาว', desc: 'ลายแผนที่ดาว ใช้ได้ทั้งพันคอและผูกกระเป๋า', price: 320 },
  { id: 'decor-ganesha', cat: 'decor', icon: '✨', name: 'องค์พระพิฆเนศตั้งโต๊ะ', desc: 'ขนาดเล็ก เหมาะกับโต๊ะทำงาน', price: 690 },
  { id: 'decor-naga', cat: 'decor', icon: '🐉', name: 'พญานาคตั้งโต๊ะ', desc: 'เรซินสีทองอมเขียว', price: 750 },
  { id: 'decor-wealthcat', cat: 'decor', icon: '✨', name: 'แมวกวักเซรามิก', desc: 'ของตั้งหน้าร้านหรือมุมทำงาน', price: 390 },
  { id: 'decor-compass', cat: 'decor', icon: '🌙', name: 'เข็มทิศทองเหลืองตั้งโต๊ะ', desc: 'ของแต่งโต๊ะทรงคลาสสิก', price: 450 },
  { id: 'decor-crystal', cat: 'decor', icon: '✨', name: 'ลูกแก้วใสพร้อมฐาน', desc: 'ลูกแก้วใสบนฐานไม้', price: 520 },
  { id: 'decor-incenseholder', cat: 'decor', icon: '🪔', name: 'กระถางธูปดอกบัว', desc: 'เซรามิกทรงกลีบบัว รองขี้ธูป', price: 220 },
  { id: 'decor-windchime', cat: 'decor', icon: '🛎️', name: 'โมบายกระดิ่งลม', desc: 'แขวนหน้าต่างหรือระเบียง เสียงนุ่ม', price: 280 },
  { id: 'car-mirror', cat: 'car', icon: '🚗', name: 'ที่ห้อยกระจกมองหลังลายดอกรัก', desc: 'พวงมาลัยประดิษฐ์ ไม่เหี่ยว', price: 189 },
  { id: 'car-naga', cat: 'car', icon: '🚗', name: 'ที่ห้อยหน้ารถพญานาค', desc: 'จี้นาคกับพู่สีเขียว', price: 229 },
  { id: 'car-ganesha', cat: 'car', icon: '🚗', name: 'ที่ห้อยหน้ารถพระพิฆเนศ', desc: 'จี้พระพิฆเนศกับพู่สีแดง', price: 229 },
  { id: 'car-sticker', cat: 'car', icon: '🚗', name: 'สติกเกอร์ยันต์ติดรถ', desc: 'สติกเกอร์กันน้ำ สีทอง', price: 89 },
  { id: 'car-stand', cat: 'car', icon: '🚗', name: 'ฐานตั้งพระหน้ารถ', desc: 'ฐานกันลื่นลายไทย', price: 350 },
  { id: 'digital-mobile', cat: 'digital', icon: '🖼️', name: 'วอลเปเปอร์มือถือตามวันเกิด', desc: 'ไฟล์สีตามวันเกิดของคุณ', price: 59, digital: true, personal: true },
  { id: 'digital-desktop', cat: 'digital', icon: '🖼️', name: 'วอลเปเปอร์คอมพิวเตอร์ลายดวงดาว', desc: 'ไฟล์ความละเอียดสูงสำหรับจอกว้าง', price: 69, digital: true },
  { id: 'digital-lakshmi', cat: 'digital', icon: '🖼️', name: 'ภาพพระแม่ลักษมีสำหรับมือถือ', desc: 'ภาพวาดดิจิทัลโทนชมพูทอง', price: 79, digital: true },
  { id: 'digital-ganesha', cat: 'digital', icon: '🖼️', name: 'ภาพพระพิฆเนศสำหรับมือถือ', desc: 'ภาพวาดดิจิทัลโทนแดงทอง', price: 79, digital: true },
  { id: 'digital-card', cat: 'digital', icon: '🖼️', name: 'การ์ดอวยพรดิจิทัล', desc: 'ใส่ชื่อผู้รับและข้อความของคุณ', price: 39, digital: true },
  { id: 'digital-calendar', cat: 'digital', icon: '🖼️', name: 'ปฏิทินสีประจำวันแบบไฟล์', desc: 'ตารางสีประจำวันทั้งเดือน พิมพ์ได้', price: 99, digital: true },
];
// ภาพตัวอย่าง (ภาพวาด ยังไม่ใช่รูปถ่ายจริง) สร้างด้วย node tools/gen-shop-art.mjs · รูปที่ผู้ดูแลอัปโหลดจะแสดงแทน
SHOP_ITEMS.forEach((p) => { p.img = `assets/shop/${p.id}.svg`; });
// ภาพตัวอย่างแยกสีของกำไล: ชื่อสีในตัวเลือก → [ชื่อไฟล์, สีที่วาด]
const SHOP_COLOR_ART = { ม่วง: ['purple', '#8a54c8'], ขาว: ['white', '#e8eefa'], ฟ้า: ['sky', '#5bb6f0'], น้ำเงิน: ['blue', '#2f55b8'], ชมพู: ['pink', '#f28cc0'], เขียว: ['green', '#3fae6a'], เหลือง: ['yellow', '#f4c542'], ส้ม: ['orange', '#f28c38'], แดง: ['red', '#d8343f'], ดำ: ['black', '#27222f'], น้ำตาล: ['brown', '#8a5524'], ทอง: ['gold', '#d9a441'] };
// ภาพตามสีที่เลือก · คืน '' เมื่อไม่ใช่ตัวเลือกสีของกำไลที่ยังใช้ภาพตัวอย่าง (มีรูปจริงแล้วไม่ทับ)
function shopColorArt(p, label) {
  if (p.cat !== 'bracelet' || (p.images && p.images.length)) return '';
  const hit = Object.keys(SHOP_COLOR_ART).find((c) => label.includes(c));
  return hit ? `assets/shop/${p.id}--${SHOP_COLOR_ART[hit][0]}.svg` : '';
}
// ----- ตัวเลือกสินค้า (สี / ขนาด): ใช้ร่วมกันทั้งหน้าเว็บและเซิร์ฟเวอร์ (api/_lib/catalog.js อ่านไฟล์นี้) -----
// p.options = [{ id, name, values: [{ id, label, img, off }]}] สูงสุด 2 กลุ่ม · p.variants = { 'v1.v4': { price, off } } (ค่าที่แก้เฉพาะแบบ)
// คืนทุกแบบ (ผลคูณของตัวเลือก): { key: 'v1.v4' (รหัสค่า คงที่แม้แก้ชื่อ), label: 'สี: แดง · ขนาด: M', price, off, img, ids }
function shopVariants(p) {
  const groups = (p.options || []).filter((g) => g.values && g.values.length);
  if (!groups.length) return [];
  let combos = [[]];
  groups.forEach((g) => { combos = combos.flatMap((c) => g.values.map((v) => [...c, { g, v }])); });
  return combos.map((c) => {
    const key = c.map((x) => x.v.id).join('.');
    const o = (p.variants || {})[key] || {};
    return {
      key, ids: c.map((x) => x.v.id), label: c.map((x) => `${x.g.name}: ${x.v.label}`).join(' · '),
      price: o.price != null ? o.price : p.price, off: !!o.off || c.some((x) => x.v.off), img: (c.find((x) => x.v.img) || { v: {} }).v.img || '',
    };
  });
}
const shopImages = (p) => (p.images && p.images.length ? p.images : p.img ? [p.img] : []);
// สินค้าที่ผู้ดูแลสร้างเองในหลังบ้าน (มีรูปได้) ต่อท้ายรายการเดิม
if (typeof window !== 'undefined' && window.SITE_CFG && window.SITE_CFG.custom_shop) window.SITE_CFG.custom_shop.forEach((c) => {
  SHOP_ITEMS.push({ id: c.id, icon: c.icon, name: c.name, desc: c.desc, price: c.price, digital: c.digital, img: c.img, images: c.images || (c.img ? [c.img] : []), options: c.options || [], variants: c.variants || {}, hidden: c.hidden, custom: true });
});
// ชื่อ คำอธิบาย ราคา และการซ่อน ตามที่ผู้ดูแลตั้งในหลังบ้าน (/api/v1/site-config.js)
if (typeof window !== 'undefined' && window.SITE_CFG && window.SITE_CFG.shop) SHOP_ITEMS.forEach((p) => {
  const o = window.SITE_CFG.shop[p.id];
  if (o) Object.assign(p, { name: o.name || p.name, desc: o.desc ?? p.desc, price: o.price ?? p.price, hidden: !!o.hidden, images: o.images || [], options: o.options || [], variants: o.variants || {} });
});
