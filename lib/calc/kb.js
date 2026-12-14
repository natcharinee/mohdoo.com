// ===== ตำราดูดวง (Knowledge base) ที่ทีมแก้ได้จากหลังบ้าน → "ตำราดูดวง" =====
// ค่าในไฟล์นี้คือค่าเริ่มต้น ถ้าทีมแก้ในหลังบ้าน ระบบจะเรียก setKB() ด้วยค่าที่บันทึกไว้ทับค่าเริ่มต้น
//   · หน้าเว็บ: lib/calc/browser.js ดึง GET /api/v1/kb แล้วเรียก setKB()
//   · เซิร์ฟเวอร์: api/_lib/kb.js อ่านจากฐานข้อมูลแล้วเรียก setKB()
// ตารางที่แก้ได้: pairs (คู่เลข) · planets (สีและอักษรประจำดาว ใช้ดูทักษา/กาลกิณี) · values (ค่าตัวอักษรเลขศาสตร์)
//   · iching · mahabote · mansions · stars · palm (ตารางแบบทั่วไปตาม KB_SCHEMA · ค่าเริ่มต้นอยู่ใน ./data/)
import { ICHING_DATA } from './data/iching-data.js';
import { MAHABOTE_DATA } from './data/mahabote-data.js';
import { SEVENNINE_DATA } from './data/sevennine-data.js';
import { MANSIONS_DATA, STARS_DATA } from './data/fengshui-data.js';
import { PALM_DATA } from './data/palm-data.js';
import { DREAMS_DATA, DREAM_CATS } from './data/dreams-data.js';
import { TAKSAYUK_DATA } from './data/taksayuk-data.js';
import { XK_PATTERNS_DATA } from './data/xuankong-data.js';
import { QIMEN_STARS_DATA, QIMEN_DOORS_DATA } from './data/qimen-data.js';
import { NUMEROLOGY_NUMBERS_DATA, NUMEROLOGY_ROLES_DATA } from './data/numerology-data.js';
import { MEIHUA_TRIGRAMS_DATA, MEIHUA_RELATIONS_DATA } from './data/meihua-data.js';
import { BAZI_GODS_DATA, BAZI_STAGES_DATA, BAZI_SHENSHA_DATA, BAZI_RELATIONS_DATA } from './data/bazi-data.js';
import { ZIWEI_PALACES_DATA, ZIWEI_STARS_DATA, ZIWEI_SIHUA_DATA } from './data/ziwei-data.js';

export const KB_TABLES = {
  pairs: 'คู่เลข (เบอร์โทร ทะเบียน บ้านเลขที่)',
  planets: 'สีและอักษรประจำดาว (ทักษา · อักษรกาลกิณี)',
  values: 'ค่าตัวอักษรเลขศาสตร์ (ผลรวมชื่อ · ทะเบียน)',
  iching: 'อี้จิง 64 ฉบับ',
  mahabote: 'มหาโบตะ 7 เรือน',
  taksayuk: 'ทักษามหายุค: ความหมาย 8 ตำแหน่ง',
  sevennine: 'เลข 7 ตัว 9 ฐาน (หัวช่อง 7 ช่อง)',
  mansions: 'ฮวงจุ้ย: ความหมาย 8 ทิศ',
  stars: 'ฮวงจุ้ย: ดาวเหิน 9 ดวง',
  xkpattern: 'ฮวงจุ้ย: รูปแบบผังดาวเหินประจำบ้าน (旺山旺向 · 雙星會向 ฯลฯ)',
  palm: 'ตำราลายมือ',
  dreams: 'ตำราทำนายฝัน',
  qimenStars: 'ฉีเหมิน: ดาว 9 ดวง',
  qimenDoors: 'ฉีเหมิน: ประตู 8 บาน',
  numerologyNumbers: 'เลขศาสตร์พิธากอรัส: ความหมายเลข 1–9 และเลขมาสเตอร์',
  numerologyRoles: 'เลขศาสตร์พิธากอรัส: ความหมายตำแหน่งเลข',
  meihuaTrigrams: 'ไหเฮวา: ไตรลักษณ์ 8 ตัว',
  meihuaRelations: 'ไหเฮวา: ความสัมพันธ์ 體-用 ห้าธาตุ',
  baziGods: 'ปาจื้อ: สิบเทพ 10 แบบ',
  baziStages: 'ปาจื้อ: ขั้นพลัง 十二長生 12 ขั้น',
  baziShensha: 'ปาจื้อ: ดาวเสริม (桃花 驛馬 華蓋) และกิ่งว่าง',
  baziRelations: 'ปาจื้อ: ความสัมพันธ์ก้าน/กิ่ง (ประสาน ปะทะ ลงโทษ)',
  ziweiPalaces: 'จื่อเวย: 12 วัง',
  ziweiStars: 'จื่อเวย: ดาวหลัก 14 ดวง',
  ziweiSihua: 'จื่อเวย: สี่ฮั่ว (化祿 化權 化科 化忌)',
};

// ตารางแบบทั่วไป: key = คอลัมน์ที่ใช้จับคู่แถว (ล็อก ห้ามเพิ่ม/ลบแถว) · fixed = แก้ไม่ได้ · long = ข้อความยาว · num = [ต่ำสุด, สูงสุด]
export const KB_SCHEMA = {
  iching: { key: 'n', help: 'โครงสร้างเส้นของแต่ละฉบับล็อกไว้ แก้ได้เฉพาะชื่อไทย ระดับดวง (1 ร้าย – 5 ดีมาก) และความหมายที่ส่งให้แม่หมอ AI', cols: [{ k: 'n', label: 'ฉบับ', fixed: true }, { k: 'zh', label: 'จีน', fixed: true }, { k: 'th', label: 'ชื่อไทย', max: 60 }, { k: 'lv', label: 'ระดับ', num: [1, 5] }, { k: 'mean', label: 'ความหมาย', max: 300, long: true }] },
  mahabote: { key: 'i', help: 'ลำดับเรือนตามสูตร (ปีพม่า − เลขวัน) mod 7 ล็อกไว้ แก้ได้เฉพาะชื่อไทยและความหมาย', cols: [{ k: 'i', label: 'เศษ', fixed: true }, { k: 'id', label: 'ชื่อพม่า', fixed: true }, { k: 'th', label: 'ชื่อไทย', max: 40 }, { k: 'mean', label: 'ความหมาย', max: 300, long: true }] },
  taksayuk: { key: 'role', help: 'ชื่อและลำดับตำแหน่งทักษา 8 ตำแหน่งล็อกไว้ แก้ได้เฉพาะความหมายที่ส่งให้แม่หมอ AI · ผังที่ระบบคำนวณมีเฉพาะผังที่ 1 ปีทักษา', cols: [{ k: 'role', label: 'ตำแหน่ง', fixed: true }, { k: 'mean', label: 'ความหมาย', max: 300, long: true }] },
  xkpattern: { key: 'pattern', help: 'ชื่อและเงื่อนไขการจำแนก 4 รูปแบบของผังดาวเหินประจำบ้านล็อกไว้ แก้ได้เฉพาะความหมายที่ส่งให้แม่หมอ AI · ค่าเริ่มต้นเป็นร่างที่เขียนใหม่ ควรให้ซินแสตรวจก่อนติ๊กว่าตรวจแล้ว · ผลจริงขึ้นกับสภาพรอบบ้าน ต้องคงถ้อยคำเชิงแนวโน้ม', cols: [{ k: 'pattern', label: 'รหัส', fixed: true }, { k: 'name', label: 'ชื่อรูปแบบ', fixed: true }, { k: 'mean', label: 'ความหมาย', max: 500, long: true }] },
  sevennine: { key: 'i', help: 'ชื่อและลำดับช่อง 1–7 ล็อกไว้ แก้ได้เฉพาะชื่อไทยและความหมาย · ช่องมัชฌิมาแต่ละสำนักตีความต่างกัน', cols: [{ k: 'i', label: 'ช่อง', fixed: true }, { k: 'id', label: 'ชื่อบาลี', fixed: true }, { k: 'th', label: 'ชื่อไทย', max: 40 }, { k: 'mean', label: 'ความหมาย', max: 300, long: true }] },
  qimenStars: { key: 'i', help: 'ความหมายดาว 9 ดวงของฉีเหมินตุนเจี่ย (เรียงตามวังลั่วซู 1–9) ส่งให้แม่หมอ AI พร้อมผัง · ชื่อจีนและลำดับล็อกไว้ แก้ได้เฉพาะชื่อไทยและความหมาย · ตีความเป็นแนวโน้ม ไม่ฟันธง', cols: [{ k: 'i', label: 'ลำดับ', fixed: true }, { k: 'zh', label: 'จีน', fixed: true }, { k: 'th', label: 'ชื่อไทย', max: 40 }, { k: 'mean', label: 'ความหมาย', max: 300, long: true }] },
  qimenDoors: { key: 'i', help: 'ความหมายประตู 8 บาน (เรียงตามวังลั่วซู ข้ามวังกลาง) · ชื่อจีนล็อกไว้ · ตีความเป็นแนวโน้ม ไม่ฟันธง', cols: [{ k: 'i', label: 'ลำดับ', fixed: true }, { k: 'zh', label: 'จีน', fixed: true }, { k: 'th', label: 'ชื่อไทย', max: 40 }, { k: 'mean', label: 'ความหมาย', max: 300, long: true }] },
  baziGods: { key: 'i', help: 'ความหมายสิบเทพ (十神) ที่ส่งให้แม่หมอ AI · ชื่อจีนและลำดับล็อกไว้ แก้ได้เฉพาะชื่อเรียกไทยและความหมาย · ตีความเป็นแนวโน้ม', cols: [{ k: 'i', label: 'ลำดับ', fixed: true }, { k: 'zh', label: 'จีน', fixed: true }, { k: 'th', label: 'ชื่อไทย', max: 40 }, { k: 'mean', label: 'ความหมาย', max: 300, long: true }] },
  baziStages: { key: 'i', help: 'ความหมายขั้นพลัง 十二長生 12 ขั้น อ่านเป็นจังหวะชีวิต ไม่ใช่ดีร้ายตายตัว · ชื่อจีนล็อกไว้ · ข้อห้ามเรื่องสุขภาพและอายุขัยต้องคงไว้', cols: [{ k: 'i', label: 'ลำดับ', fixed: true }, { k: 'zh', label: 'จีน', fixed: true }, { k: 'th', label: 'ชื่อไทย', max: 40 }, { k: 'mean', label: 'ความหมาย', max: 300, long: true }] },
  baziShensha: { key: 'i', help: 'ความหมายดาว 桃花 驛馬 華蓋 และกิ่งว่าง 空亡 · ระบบคำนวณเฉพาะที่ตำราตรงกัน', cols: [{ k: 'i', label: 'ลำดับ', fixed: true }, { k: 'zh', label: 'จีน', fixed: true }, { k: 'th', label: 'ชื่อไทย', max: 40 }, { k: 'mean', label: 'ความหมาย', max: 300, long: true }] },
  baziRelations: { key: 'i', help: 'ความหมายการประสาน/ปะทะ/เบียดเบียน/ลงโทษระหว่างก้านและกิ่ง · ระบบนับเฉพาะแบบครบสามตัว ไม่นับครึ่ง', cols: [{ k: 'i', label: 'ลำดับ', fixed: true }, { k: 'zh', label: 'จีน', fixed: true }, { k: 'th', label: 'ชื่อไทย', max: 40 }, { k: 'mean', label: 'ความหมาย', max: 300, long: true }] },
  ziweiPalaces: { key: 'i', help: 'ชื่อและลำดับ 12 วังล็อกไว้ แก้ได้เฉพาะชื่อไทยและความหมาย · ตีความเป็นแนวโน้ม ไม่ฟันธงเรื่องความตายหรือโรค', cols: [{ k: 'i', label: 'ลำดับ', fixed: true }, { k: 'zh', label: 'จีน', fixed: true }, { k: 'th', label: 'ชื่อไทย', max: 40 }, { k: 'mean', label: 'ความหมาย', max: 300, long: true }] },
  ziweiStars: { key: 'i', help: 'ดาวหลัก 14 ดวง ชื่อจีนล็อกไว้ แก้ได้เฉพาะชื่อเรียกไทยและความหมาย · ตำแหน่งดาวคำนวณอัตโนมัติ', cols: [{ k: 'i', label: 'ลำดับ', fixed: true }, { k: 'id', label: 'รหัส', fixed: true }, { k: 'zh', label: 'จีน', fixed: true }, { k: 'th', label: 'ชื่อไทย', max: 40 }, { k: 'mean', label: 'ความหมาย', max: 300, long: true }] },
  ziweiSihua: { key: 'i', help: 'ความหมายสี่ฮั่ว 4 แบบ ชื่อจีนล็อกไว้ · ก้านปีที่ใช้ได้ตามตารางที่ตำราส่วนใหญ่ตรงกันเท่านั้น', cols: [{ k: 'i', label: 'ลำดับ', fixed: true }, { k: 'zh', label: 'จีน', fixed: true }, { k: 'th', label: 'ชื่อไทย', max: 40 }, { k: 'mean', label: 'ความหมาย', max: 300, long: true }] },
  numerologyNumbers: { key: 'i', help: 'ความหมายเลข 1–9 และเลขมาสเตอร์ 11 22 33 ของเลขศาสตร์พิธากอรัส ส่งให้แม่หมอ AI · ป้ายเลขล็อกไว้ แก้ได้เฉพาะชื่อเรียกและความหมาย · ตีความเป็นแนวโน้ม ไม่ฟันธง ไม่ใช่เลขเสี่ยงโชค', cols: [{ k: 'i', label: 'ลำดับ', fixed: true }, { k: 'n', label: 'เลข', fixed: true }, { k: 'th', label: 'ชื่อเรียก', max: 60 }, { k: 'mean', label: 'ความหมาย', max: 300, long: true }] },
  numerologyRoles: { key: 'i', help: 'ความหมายของแต่ละตำแหน่งเลข (เส้นทางชีวิต ชื่อ ใจปรารถนา บุคลิก ฯลฯ) ที่ส่งให้แม่หมอ AI · หัวข้อล็อกไว้ แก้ได้เฉพาะคำอธิบาย', cols: [{ k: 'i', label: 'ลำดับ', fixed: true }, { k: 'n', label: 'ตำแหน่ง', fixed: true }, { k: 'mean', label: 'คำอธิบาย', max: 300, long: true }] },
  meihuaTrigrams: { key: 'i', help: 'ความหมายไตรลักษณ์ 8 ตัว (เรียงตามเลขก่อนฟ้า 乾1 兌2 離3 震4 巽5 坎6 艮7 坤8) ที่ส่งให้แม่หมอ AI ในการอ่านไหเฮวา · ชื่อจีนล็อกไว้ · ตีความเป็นแนวโน้ม ไม่ฟันธง · ความหมายของฉบับอี้จิง 64 ฉบับแก้ที่ตาราง "อี้จิง"', cols: [{ k: 'i', label: 'ลำดับ', fixed: true }, { k: 'zh', label: 'จีน', fixed: true }, { k: 'th', label: 'ชื่อไทย', max: 40 }, { k: 'mean', label: 'ความหมาย', max: 300, long: true }] },
  meihuaRelations: { key: 'i', help: 'ความหมายความสัมพันธ์ห้าธาตุระหว่าง 體 (ฝ่ายเรา) กับ 用 (เรื่องที่เกิดขึ้น) 5 แบบ · ชื่อจีนล็อกไว้ · ระบบไม่ตัดสินดีร้าย แค่รายงานความสัมพันธ์และส่งความหมายนี้ให้ AI', cols: [{ k: 'i', label: 'ลำดับ', fixed: true }, { k: 'zh', label: 'จีน', fixed: true }, { k: 'th', label: 'ชื่อไทย', max: 40 }, { k: 'mean', label: 'ความหมาย', max: 300, long: true }] },
  mansions: { key: 'i', help: 'ตารางว่าเลขกั้วไหนได้ทิศใดเป็นสูตรตายตัว แก้ได้เฉพาะชื่อและความหมายของแต่ละตำแหน่ง (0–3 ทิศดี · 4–7 ทิศร้าย)', cols: [{ k: 'i', label: 'ตำแหน่ง', fixed: true }, { k: 'name', label: 'ชื่อ', max: 40 }, { k: 'meaning', label: 'ความหมาย', max: 200, long: true }] },
  stars: { key: 'star', help: 'ความหมายดาวเหินประจำปี 1–9 · ตำแหน่งดาวในแต่ละปีคำนวณอัตโนมัติ', cols: [{ k: 'star', label: 'ดาว', fixed: true }, { k: 'name', label: 'ชื่อ', max: 40 }, { k: 'meaning', label: 'ความหมาย', max: 200, long: true }] },
  palm: { key: 'i', single: true, help: 'ตำราที่ส่งให้แม่หมอ AI ทุกครั้งที่อ่านลายมือ/ข้อมือ · เขียนเป็นหัวข้อและบรรทัดสั้น ๆ · ข้อห้ามด้านสุขภาพและอายุขัยต้องคงไว้', cols: [{ k: 'i', label: '', fixed: true }, { k: 'text', label: 'ตำรา', max: 12000, long: true }] },
};

export const PAIR_LEVELS = { good: 'ดี', mixed: 'มีทั้งดีและต้องระวัง', neutral: 'กลาง ๆ', bad: 'ควรระวัง' };

// เลขคู่กลับหน้า-หลังใช้ความหมายเดียวกัน (14 = 41) เว้นแต่ใส่คู่กลับไว้แยกเอง
export const DEFAULT_KB = {
  pairs: [
    { pair: '14', level: 'good', text: 'การเงิน การค้าขาย ใช้สติปัญญาหาเงิน' },
    { pair: '15', level: 'good', text: 'เสน่ห์ ผู้ใหญ่เมตตา ความสำเร็จ' },
    { pair: '19', level: 'good', text: 'ความสำเร็จ การเดินทาง ชื่อเสียง' },
    { pair: '24', level: 'good', text: 'เสน่ห์ การเจรจา คนรักใคร่' },
    { pair: '36', level: 'good', text: 'ความรัก เสน่ห์ ศิลปะ ความบันเทิง' },
    { pair: '44', level: 'good', text: 'สติปัญญา การสื่อสาร ความมั่นคง' },
    { pair: '45', level: 'good', text: 'ความสำเร็จ อำนาจ เจรจาได้ผล' },
    { pair: '55', level: 'good', text: 'ผู้ใหญ่อุปถัมภ์ ความน่าเชื่อถือ' },
    { pair: '56', level: 'good', text: 'โชคลาภ ความสุข การเงินไหลเวียน' },
    { pair: '59', level: 'good', text: 'สิ่งศักดิ์สิทธิ์คุ้มครอง ความสำเร็จ' },
    { pair: '89', level: 'good', text: 'การเงิน ความสำเร็จ งานต่างประเทศ' },
    { pair: '99', level: 'good', text: 'ความศักดิ์สิทธิ์ ความสงบ' },
    { pair: '16', level: 'mixed', text: 'การเงินและความรักดี แต่ระวังเรื่องใจ' },
    { pair: '78', level: 'mixed', text: 'อำนาจ ทรัพย์สิน ทางลัด แต่ต้องรักษาความสัมพันธ์' },
    { pair: '11', level: 'mixed', text: 'ความเป็นผู้นำ แต่ระวังความดื้อดึง' },
    { pair: '22', level: 'mixed', text: 'ความอ่อนโยน แต่ใจไม่นิ่ง' },
    { pair: '33', level: 'mixed', text: 'ความกล้า แต่ใจร้อน' },
    { pair: '66', level: 'mixed', text: 'เสน่ห์มาก แต่ระวังใช้จ่ายเกินตัว' },
    { pair: '88', level: 'mixed', text: 'ไหวพริบ แต่ระวังความไม่แน่นอน' },
    { pair: '00', level: 'bad', text: 'ความว่างเปล่า สิ่งที่ทำค้างคา' },
    { pair: '07', level: 'bad', text: 'อุปสรรค ความล่าช้า' },
    { pair: '12', level: 'bad', text: 'ความขัดแย้งในใจ ความลังเล' },
    { pair: '13', level: 'bad', text: 'ใจร้อน การทะเลาะ' },
    { pair: '17', level: 'bad', text: 'ความกดดัน การงานติดขัด' },
    { pair: '18', level: 'bad', text: 'ปัญหาสุขภาพและการเงินรั่วไหล' },
    { pair: '27', level: 'bad', text: 'ความเหงา ความกังวล' },
    { pair: '28', level: 'bad', text: 'อารมณ์แปรปรวน ความไม่มั่นคง' },
    { pair: '34', level: 'bad', text: 'ปากเสียง การโต้เถียง' },
    { pair: '37', level: 'bad', text: 'อุบัติเหตุ ความเร่งรีบ' },
    { pair: '47', level: 'bad', text: 'ความเครียด ความผิดหวังจากคำพูด' },
    { pair: '48', level: 'bad', text: 'การถูกหลอก ข่าวลือ' },
    { pair: '57', level: 'bad', text: 'อุปสรรคจากผู้ใหญ่ ความล่าช้า' },
    { pair: '58', level: 'bad', text: 'การตัดสินใจผิดพลาด' },
    { pair: '67', level: 'bad', text: 'ความรักมีอุปสรรค' },
    { pair: '68', level: 'bad', text: 'การใช้จ่ายฟุ่มเฟือย หลงผิด' },
    { pair: '77', level: 'bad', text: 'ความกดดันซ้ำซ้อน' },
    // เพิ่ม 2026-11-23 ให้ครบ 55 คู่ (รวมคู่กลับ = 100 คู่) · ร่าง เรียบเรียงจากคู่ดาวประจำเลข รอหมอดูตรวจ
    { pair: '25', level: 'good', text: 'ผู้ใหญ่เอ็นดู สติปัญญา การเรียนและความรู้' },
    { pair: '29', level: 'good', text: 'ไหวพริบ สัญชาตญาณดี มีสิ่งศักดิ์สิทธิ์คุ้มครอง' },
    { pair: '35', level: 'good', text: 'กล้าตัดสินใจ ได้ผู้ใหญ่หนุน งานก้าวหน้า' },
    { pair: '46', level: 'good', text: 'เจรจาเก่ง ค้าขายดี มีเสน่ห์ในคำพูด' },
    { pair: '49', level: 'good', text: 'สติปัญญา ความคิดสร้างสรรค์ หาทางออกเก่ง' },
    { pair: '69', level: 'good', text: 'โชคลาภ เสน่ห์ งานศิลปะและความงาม' },
    { pair: '06', level: 'mixed', text: 'เสน่ห์และความรัก แต่ความสัมพันธ์ไม่ค่อยจริงจัง' },
    { pair: '09', level: 'mixed', text: 'สิ่งศักดิ์สิทธิ์คุ้มครอง แต่ผลลัพธ์มาช้า' },
    { pair: '26', level: 'mixed', text: 'ความรักหวาน ชอบความสบาย แต่ระวังใช้จ่ายเกินตัว' },
    { pair: '39', level: 'mixed', text: 'กล้าและมีลางสังหรณ์ แต่ระวังความวู่วาม' },
    { pair: '79', level: 'mixed', text: 'อดทนและมีสิ่งศักดิ์สิทธิ์ช่วย แต่ความสำเร็จมาช้า' },
    { pair: '01', level: 'neutral', text: 'เริ่มต้นสิ่งใหม่ได้ แต่ยังขาดแรงหนุน' },
    { pair: '04', level: 'neutral', text: 'เจรจาได้ แต่คำพูดยังไม่ค่อยมีน้ำหนัก' },
    { pair: '05', level: 'neutral', text: 'ผู้ใหญ่เมตตา แต่การสนับสนุนไม่ต่อเนื่อง' },
    { pair: '02', level: 'bad', text: 'ใจไม่มั่นคง ความรู้สึกเปราะบาง' },
    { pair: '03', level: 'bad', text: 'ใจร้อน ทำอะไรเร่งรีบจนพลาด' },
    { pair: '08', level: 'bad', text: 'ความวุ่นวาย เรื่องไม่คาดคิด' },
    { pair: '23', level: 'bad', text: 'อารมณ์อ่อนไหว ใจร้อน ทะเลาะง่าย' },
    { pair: '38', level: 'bad', text: 'ใจร้อน เสี่ยงการปะทะและความเร่งรีบ' },
  ],
  // เลขดาวแบบไทย: 1 อาทิตย์ 2 จันทร์ 3 อังคาร 4 พุธ 5 พฤหัสบดี 6 ศุกร์ 7 เสาร์ 8 ราหู
  planets: [
    { n: 1, name: 'อาทิตย์', color: 'แดง', letters: 'อะาำิีึืุูเแโใไัฤฦ' },
    { n: 2, name: 'จันทร์', color: 'เหลือง / ครีม', letters: 'กขฃคฅฆง' },
    { n: 3, name: 'อังคาร', color: 'ชมพู', letters: 'จฉชซฌญ' },
    { n: 4, name: 'พุธ', color: 'เขียว', letters: 'ฎฏฐฑฒณ' },
    { n: 5, name: 'พฤหัสบดี', color: 'ส้ม / แสด', letters: 'บปผฝพฟภม' },
    { n: 6, name: 'ศุกร์', color: 'ฟ้า / น้ำเงิน', letters: 'ศษสหฬฮ' },
    { n: 7, name: 'เสาร์', color: 'ม่วง', letters: 'ดตถทธน' },
    { n: 8, name: 'ราหู', color: 'เทา / ดำ', letters: 'ยรลว' },
  ],
  values: [
    { v: 1, chars: 'กดถทภฤุ่ำา' }, { v: 2, chars: 'ขชงบปแเู้' }, { v: 3, chars: 'ฆตฑฒ๋' },
    { v: 4, chars: 'คธญรษะโัิ' }, { v: 5, chars: 'ฉณฌนมหฮฎึฬ' }, { v: 6, chars: 'จลวอใ็' },
    { v: 7, chars: 'ซศสีื๊' }, { v: 8, chars: 'ยผฝพฟๆ' }, { v: 9, chars: 'ฏฐไ์' },
  ],
};

Object.assign(DEFAULT_KB, {
  iching: ICHING_DATA.map(([n, zh, th, , , lv, mean]) => ({ n, zh, th, lv, mean })),
  mahabote: MAHABOTE_DATA.map((h, i) => ({ i, id: h.id, th: h.th, mean: h.mean })),
  taksayuk: TAKSAYUK_DATA.map((x) => ({ ...x })),
  xkpattern: XK_PATTERNS_DATA.map((x) => ({ ...x })),
  sevennine: SEVENNINE_DATA.map((h, i) => ({ i, id: h.id, th: h.th, mean: h.mean })),
  mansions: MANSIONS_DATA.map((x) => ({ ...x })),
  stars: STARS_DATA.map((x) => ({ ...x })),
  palm: [{ i: 0, text: PALM_DATA }],
  dreams: DREAMS_DATA.map((x) => ({ ...x })),
  qimenStars: QIMEN_STARS_DATA.map((x, i) => ({ i, ...x })),
  qimenDoors: QIMEN_DOORS_DATA.map((x, i) => ({ i, ...x })),
  numerologyNumbers: NUMEROLOGY_NUMBERS_DATA.map((x, i) => ({ i, ...x })),
  numerologyRoles: NUMEROLOGY_ROLES_DATA.map((x, i) => ({ i, ...x })),
  meihuaTrigrams: MEIHUA_TRIGRAMS_DATA.map((x, i) => ({ i, ...x })),
  meihuaRelations: MEIHUA_RELATIONS_DATA.map((x, i) => ({ i, ...x })),
  baziGods: BAZI_GODS_DATA.map((x, i) => ({ i, ...x })),
  baziStages: BAZI_STAGES_DATA.map((x, i) => ({ i, ...x })),
  baziShensha: BAZI_SHENSHA_DATA.map((x, i) => ({ i, ...x })),
  baziRelations: BAZI_RELATIONS_DATA.map((x, i) => ({ i, ...x })),
  ziweiPalaces: ZIWEI_PALACES_DATA.map((x, i) => ({ i, ...x })),
  ziweiStars: ZIWEI_STARS_DATA.map((x, i) => ({ i, ...x })),
  ziweiSihua: ZIWEI_SIHUA_DATA.map((x, i) => ({ i, ...x })),
});

// ---------- ตรวจความถูกต้อง (ใช้ทั้งหลังบ้านและเซิร์ฟเวอร์) ----------
// คืน { ok, data, error } · data คือค่าที่ทำความสะอาดแล้ว
export function validateTable(id, raw) {
  const err = (e) => ({ ok: false, error: e });
  if (!Array.isArray(raw)) return err('ข้อมูลต้องเป็นรายการ');
  const clean = (s, n) => String(s ?? '').replace(/[<>]/g, '').trim().slice(0, n);
  if (id === 'pairs') {
    if (raw.length > 100) return err('คู่เลขได้ไม่เกิน 100 คู่');
    const seen = new Set();
    const data = [];
    for (const r of raw) {
      const pair = String(r?.pair ?? '').trim();
      if (!/^\d\d$/.test(pair)) return err(`"${clean(pair, 6)}" ไม่ใช่คู่เลข 2 หลัก`);
      if (seen.has(pair)) return err(`คู่ ${pair} ซ้ำ`);
      if (!PAIR_LEVELS[r.level]) return err(`ระดับของคู่ ${pair} ไม่ถูกต้อง`);
      seen.add(pair);
      data.push({ pair, level: r.level, text: clean(r.text, 120) });
    }
    return { ok: true, data };
  }
  if (id === 'dreams') {
    if (raw.length > 400) return err('ตำราทำนายฝันได้ไม่เกิน 400 เรื่อง');
    const seen = new Map();
    const data = [];
    for (const r of raw) {
      const keys = [...new Set(String(r?.keys ?? '').split(/[,\n]/).map((k) => clean(k, 40).replace(/\s+/g, '')).filter(Boolean))];
      if (!keys.length) return err('ทุกเรื่องต้องมีคำที่ใช้จับอย่างน้อย 1 คำ');
      for (const k of keys) {
        if ([...k].length < 2) return err(`คำ "${k}" สั้นเกินไป (ต้อง 2 ตัวอักษรขึ้นไป)`);
        if (seen.has(k)) return err(`คำ "${k}" ซ้ำกับอีกเรื่อง`);
        seen.set(k, 1);
      }
      if (!PAIR_LEVELS[r.lv]) return err(`ระดับของ "${keys[0]}" ไม่ถูกต้อง`);
      const cat = DREAM_CATS.includes(r.cat) ? r.cat : 'เหตุการณ์';
      const mean = clean(r.mean, 300);
      if (!mean) return err(`ความหมายของ "${keys[0]}" ว่างไม่ได้`);
      data.push({ keys: keys.join(','), cat, lv: r.lv, mean });
    }
    return { ok: true, data };
  }
  if (id === 'planets') {
    if (raw.length !== 8) return err('ต้องมีครบ 8 ดาว');
    const owner = {};
    const data = [];
    for (const d of DEFAULT_KB.planets) {
      const r = raw.find((x) => Number(x?.n) === d.n);
      if (!r) return err(`ไม่มีดาว${d.name}`);
      const letters = [...new Set([...String(r.letters || '').replace(/[\s,]/g, '')])].join('');
      if (!letters) return err(`ดาว${d.name} ต้องมีอักษรอย่างน้อย 1 ตัว`);
      if (!/^[ก-๏]+$/.test(letters)) return err(`อักษรของดาว${d.name} ต้องเป็นอักษรไทยเท่านั้น`);
      for (const ch of letters) { if (owner[ch]) return err(`อักษร "${ch}" อยู่ทั้งดาว${owner[ch]}และดาว${d.name}`); owner[ch] = d.name; }
      data.push({ n: d.n, name: d.name, color: clean(r.color, 40) || d.color, letters });
    }
    return { ok: true, data };
  }
  if (id === 'values') {
    if (raw.length !== 9) return err('ต้องมีครบเลข 1–9');
    const owner = {};
    const data = [];
    for (let v = 1; v <= 9; v++) {
      const r = raw.find((x) => Number(x?.v) === v);
      if (!r) return err(`ไม่มีเลข ${v}`);
      const chars = [...new Set([...String(r.chars || '').replace(/[\s,]/g, '')])].join('');
      if (!/^[ก-๏]*$/.test(chars)) return err(`ค่าเลข ${v} ต้องเป็นอักษรไทยเท่านั้น`);
      for (const ch of chars) { if (owner[ch]) return err(`อักษร "${ch}" อยู่ทั้งเลข ${owner[ch]} และเลข ${v}`); owner[ch] = v; }
      data.push({ v, chars });
    }
    return { ok: true, data };
  }
  const sc = KB_SCHEMA[id];
  if (sc) {
    const def = DEFAULT_KB[id];
    if (raw.length !== def.length) return err(`ต้องมีครบ ${def.length} แถว`);
    const data = [];
    for (const d of def) {
      const r = raw.find((x) => String(x?.[sc.key]) === String(d[sc.key]));
      if (!r) return err(`ไม่พบแถว ${d[sc.key]}`);
      const row = {};
      for (const c of sc.cols) {
        if (c.fixed) { row[c.k] = d[c.k]; continue; }
        if (c.num) {
          const v = Number(r[c.k]);
          if (!Number.isInteger(v) || v < c.num[0] || v > c.num[1]) return err(`${c.label}ของแถว ${d[sc.key]} ต้องเป็นเลข ${c.num[0]}–${c.num[1]}`);
          row[c.k] = v;
        } else {
          const v = String(r[c.k] ?? '').replace(/[<>]/g, '').replace(/\r/g, '').slice(0, c.max || 300);
          if (!v.trim()) return err(`${c.label || 'ข้อความ'}ของแถว ${d[sc.key]} ว่างไม่ได้`);
          row[c.k] = c.long ? v.trim() : v.trim().replace(/\s+/g, ' ');
        }
      }
      data.push(row);
    }
    return { ok: true, data };
  }
  return err('ไม่รู้จักตารางนี้');
}

// ---------- ค่าที่ใช้อยู่ตอนนี้ ----------
let current = DEFAULT_KB;
const noneReviewed = () => Object.fromEntries(Object.keys(KB_TABLES).map((k) => [k, false]));
let reviewed = noneReviewed();
let maps = null;

// overrides = { pairs: { data, reviewed }, planets: {...}, values: {...} } (ส่วนที่ไม่มี = ใช้ค่าเริ่มต้น)
export function setKB(overrides = {}) {
  const next = { ...DEFAULT_KB };
  const rv = noneReviewed();
  Object.keys(KB_TABLES).forEach((id) => {
    const o = overrides && overrides[id];
    if (!o) return;
    const v = validateTable(id, o.data);
    if (v.ok) { next[id] = v.data; rv[id] = !!o.reviewed; }
  });
  current = next;
  reviewed = rv;
  maps = null;
}
export const kb = () => current;
export const kbRows = (id) => current[id] || DEFAULT_KB[id];
export const kbReviewed = (id) => !!reviewed[id];

function build() {
  const pairs = {};
  current.pairs.forEach((r) => { pairs[r.pair] = r; });
  current.pairs.forEach((r) => { const rev = r.pair[1] + r.pair[0]; if (!pairs[rev]) pairs[rev] = r; });
  const letterPlanet = {};
  const planet = {};
  current.planets.forEach((p) => { planet[p.n] = p; [...p.letters].forEach((ch) => (letterPlanet[ch] = p.n)); });
  const value = {};
  current.values.forEach((r) => [...r.chars].forEach((ch) => (value[ch] = r.v)));
  maps = { pairs, letterPlanet, planet, value };
  return maps;
}
export const kbMaps = () => maps || build();
