// คำอธิบายรายหน้าของ /daily/<ราศี> และ /daily/born-<วัน> (ใช้โดย daily-page.js)
(() => {
  const SIGNS = {
    aries: ['เมษ', '21 มี.ค. – 19 เม.ย.'], taurus: ['พฤษภ', '20 เม.ย. – 20 พ.ค.'], gemini: ['เมถุน', '21 พ.ค. – 20 มิ.ย.'],
    cancer: ['กรกฎ', '21 มิ.ย. – 22 ก.ค.'], leo: ['สิงห์', '23 ก.ค. – 22 ส.ค.'], virgo: ['กันย์', '23 ส.ค. – 22 ก.ย.'],
    libra: ['ตุลย์', '23 ก.ย. – 22 ต.ค.'], scorpio: ['พิจิก', '23 ต.ค. – 21 พ.ย.'], sagittarius: ['ธนู', '22 พ.ย. – 21 ธ.ค.'],
    capricorn: ['มังกร', '22 ธ.ค. – 19 ม.ค.'], aquarius: ['กุมภ์', '20 ม.ค. – 18 ก.พ.'], pisces: ['มีน', '19 ก.พ. – 20 มี.ค.'],
  };
  const DAYS = { sun: 'อาทิตย์', mon: 'จันทร์', tue: 'อังคาร', wed: 'พุธ', thu: 'พฤหัสบดี', fri: 'ศุกร์', sat: 'เสาร์' };
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  globalThis.dailyMeta = (slug) => {
    if (own(SIGNS, slug)) {
      const [name, range] = SIGNS[slug];
      return { title: `ราศี${name} · ดวงวันนี้ — หมอดู.com`, description: `ดวงวันนี้ราศี${name} (เกิด ${range}) คะแนนการงาน การเงิน ความรัก สุขภาพ พร้อมสีมงคลและเลขนำโชค อัปเดตทุกวัน` };
    }
    const day = String(slug).startsWith('born-') && String(slug).slice(5);
    if (day && own(DAYS, day)) {
      const name = DAYS[day];
      return { title: `คนเกิดวัน${name} · ดวงวันนี้ — หมอดู.com`, description: `ดวงวันนี้คนเกิดวัน${name} ดูตามทักษา คะแนนการงาน การเงิน ความรัก สุขภาพ พร้อมสีมงคลและเลขนำโชค อัปเดตทุกวัน` };
    }
    return null;
  };
})();
