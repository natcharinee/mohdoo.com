// ===== ให้หน้าเว็บ (สคริปต์แบบเดิม) ใช้ชุดคำนวณได้ผ่าน window.MohdooCalc =====
// โหลดใน index.html ด้วย <script type="module" src="lib/calc/browser.js"></script>
// ดึงตำราดูดวงล่าสุดที่ทีมแก้ในหลังบ้าน (ถ้าไม่มีเซิร์ฟเวอร์หรือดึงไม่ได้ ใช้ค่าเริ่มต้นในไฟล์)
import { computeChart, chartText } from './chart.js';
import { askScore, scoreText } from './score.js';
import { verseStyleOf, styleVerse } from './verses.js';
import { auspiciousIcs } from './ics.js';
import { analyzeNumber, analyzePlate, analyzeName, numberText, nameText } from './numbers.js';
import { setKB, kb, DEFAULT_KB, validateTable, KB_TABLES, PAIR_LEVELS, KB_SCHEMA } from './kb.js';
import { castCoins, ichingText } from './iching.js';
import { mahabote, mahaboteText } from './mahabote.js';
import { sevenNine, sevenNineText } from './sevennine.js';
import { taksaYuk, taksaYukText } from './taksayuk.js';
import { burma, burmaText } from './burma.js';
import { qimen, qimenText } from './qimen.js';
import { flyingNow, flyingStarsText } from './flyingstars.js';
import { numerologyDeep, numerologyDeepText } from './numerology.js';
import { meihuaByTime, meihuaByNumbers, meihuaText } from './meihua.js';
import { baziDeep, baziDeepText } from './bazi.js';
import { ziwei, ziweiText, ziweiYear, ziweiYearText } from './ziwei.js';
import { chineseLunar } from './cnlunar.js';
import { findDreams, dreamText } from './dreams.js';
import { DREAM_CATS } from './data/dreams-data.js';
import { fengshuiText } from './fengshui.js';
import { houseChart, xuankongText, bazhaiMatch, thaiDirCode } from './xuankong.js';
import { vastuZone, vastuRoomCheck, vastuText } from './vastu.js';
import { thaiLunar, buddhistHolidays } from './lunar.js';
import { dayColors } from './thai.js';
import { seasonFor, yearInfo } from './newyear.js';

const ready = fetch('/api/v1/kb', { credentials: 'same-origin' })
  .then((r) => (r.ok ? r.json() : null))
  .then((j) => { if (j && j.kb) setKB(j.kb); })
  .catch(() => {});

window.MohdooCalc = {
  verseStyleOf, styleVerse,
  ready, computeChart, chartText, askScore, scoreText, auspiciousIcs, analyzeNumber, analyzePlate, analyzeName, numberText, nameText,
  setKB, kb, DEFAULT_KB, validateTable, KB_TABLES, PAIR_LEVELS, KB_SCHEMA,
  castCoins, ichingText, mahabote, mahaboteText, sevenNine, sevenNineText, taksaYuk, taksaYukText, burma, burmaText, qimen, qimenText, flyingNow, flyingStarsText, houseChart, xuankongText, bazhaiMatch, thaiDirCode, vastuZone, vastuRoomCheck, vastuText, baziDeep, baziDeepText, ziwei, ziweiText, ziweiYear, ziweiYearText, chineseLunar, findDreams, dreamText, DREAM_CATS, fengshuiText, thaiLunar, buddhistHolidays, dayColors, seasonFor, yearInfo, numerologyDeep, numerologyDeepText, meihuaByTime, meihuaByNumbers, meihuaText,
};
