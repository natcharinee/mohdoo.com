// ===== สร้างไฟล์ปฏิทิน .ics (RFC 5545) สำหรับวันฤกษ์ · ใช้ได้ทั้งเบราว์เซอร์และ Node =====
// เหตุการณ์เป็นแบบ "ทั้งวัน" (DTSTART;VALUE=DATE) จึงไม่ผูกเขตเวลา → ขึ้นวันเดียวกันในปฏิทินทุกเครื่อง
// คืนเตือนล่วงหน้า 1 วัน (ตั้งไว้ในเหตุการณ์ ผู้ใช้ปิดได้ในแอปปฏิทิน)

const CRLF = '\r\n';
// ข้อความในค่า TEXT: \ ; , และขึ้นบรรทัดใหม่ ต้อง escape ตามมาตรฐาน · ตัดอักขระควบคุมออก
// eslint-disable-next-line no-control-regex
const esc = (s) => String(s ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

// พับบรรทัดเมื่อเกิน 75 ไบต์ (นับเป็น UTF-8) โดยไม่ตัดกลางอักขระ · บรรทัดต่อขึ้นต้นด้วยช่องว่าง 1 ตัว
export function fold(line) {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const out = [];
  let cur = '', bytes = 0, limit = 75;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    if (bytes + n > limit) { out.push(cur); cur = ' '; bytes = 1; limit = 75; }
    cur += ch; bytes += n;
  }
  out.push(cur);
  return out.join(CRLF);
}

const ymd = (s) => String(s).replace(/-/g, '');
const nextDay = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10); };
const stamp = (t) => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

// events: [{ date: 'YYYY-MM-DD', summary, description?, uid? }] → ข้อความ .ics (ข้ามรายการที่วันที่ไม่ถูกต้อง)
export function buildIcs(events, { now = Date.now(), name = 'ฤกษ์จากหมอดู.com' } = {}) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//mohdoo.com//Auspicious dates//TH', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${esc(name)}`];
  (events || []).forEach((e, i) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(e?.date))) return;
    lines.push(
      'BEGIN:VEVENT',
      `UID:${esc(e.uid || `${e.date}-${i}`)}@mohdoo.com`,
      `DTSTAMP:${stamp(now)}`,
      `DTSTART;VALUE=DATE:${ymd(e.date)}`,
      `DTEND;VALUE=DATE:${ymd(nextDay(e.date))}`,
      `SUMMARY:${esc(e.summary)}`,
      ...(e.description ? [`DESCRIPTION:${esc(e.description)}`] : []),
      'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(e.summary)}`, 'TRIGGER:-P1D', 'END:VALARM',
      'END:VEVENT',
    );
  });
  lines.push('END:VCALENDAR');
  return lines.map(fold).join(CRLF) + CRLF;
}

// ผลหาฤกษ์ (calc.dates จาก score.js) → ข้อความ .ics
export function auspiciousIcs(calc, { now } = {}) {
  const dates = (calc && calc.dates) || [];
  const ev = calc && calc.event ? ` (${calc.event})` : '';
  return buildIcs(dates.map((d, i) => ({
    date: d.date, uid: `fk-${d.date}-${i}`,
    summary: `ฤกษ์ดี${ev} · อันดับ ${i + 1}`,
    description: [`วันที่ ${d.date} · ${d.label}`, ...(d.reasons || []), 'คำนวณโดยหมอดู.com · ควรตรวจกับปฏิทินโหรอีกครั้งก่อนใช้จริง'].join('\n'),
  })), { now });
}
