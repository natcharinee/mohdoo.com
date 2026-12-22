// ===== บริการและศาสตร์ของหมอดู.com =====
// ที่มา: Mohdoo-Service-Catalog.md (ราคาเปิดตัวที่เสนอ หน่วยบาท)
// open: true = เปิดให้จองแล้ว, false = แสดงป้าย "เร็ว ๆ นี้" (อิงลำดับเปิดขายในเอกสาร)
// ราคา: ทุกบริการราคาเดียว SERVICE_PRICE (แก้ที่บรรทัดนี้ที่เดียว)
// ราคา/สถานะที่ผู้ดูแลแก้ในหลังบ้าน (โหลดจาก /api/v1/site-config.js ก่อนไฟล์นี้) · ไม่มี = ใช้ค่าในไฟล์
// เซิร์ฟเวอร์อ่านไฟล์นี้เป็นค่าตั้งต้นแล้วใส่ค่าที่แก้เองฝั่งเซิร์ฟเวอร์ (api/_lib/catalog.js)
const SITE_OVR = (typeof window !== 'undefined' && window.SITE_CFG) || null;
const SERVICE_PRICE = (SITE_OVR && SITE_OVR.service_price) || 40;

const SERVICES = [
  {
    id: 'love-free', icon: '💞', name: 'ดูดวงความรัก', open: true, phase: 1,
    about: 'เปิดไพ่ทาโรต์ 3 ใบ ดูตัวคุณ คนที่คุณคิดถึง และอนาคตของความสัมพันธ์',
    get: 'คำทำนายความรักจากไพ่ 3 ใบ พร้อมสรุปภาพรวม อ่านได้ทันที',
    prices: [{ label: 'ไพ่ 3 ใบ', price: SERVICE_PRICE }],
    link: 'tarot.html?spread=love',
  },
  {
    id: 'work-tarot', icon: '💼', name: 'ดูดวงการงาน', open: true, phase: 1,
    about: 'เปิดไพ่ทาโรต์ 3 ใบ ดูสถานการณ์งานตอนนี้ อุปสรรคและโอกาส และแนวทางข้างหน้า',
    get: 'คำทำนายการงานจากไพ่ 3 ใบ พร้อมสรุปภาพรวม อ่านได้ทันที',
    prices: [{ label: 'ไพ่ 3 ใบ', price: SERVICE_PRICE }],
    link: 'tarot.html?spread=work',
  },
  {
    id: 'daily-free', icon: '☀️', name: 'ดูดวงวันนี้', open: true, phase: 1,
    about: 'ตั้งจิตแล้วเปิดไพ่ทาโรต์ 1 ใบ รับคำแนะนำสำหรับวันนี้',
    get: 'คำทำนายประจำวันจากไพ่ 1 ใบ อ่านได้ทันที',
    prices: [{ label: 'ไพ่ 1 ใบ', price: SERVICE_PRICE }],
    link: 'tarot.html?spread=one',
  },
  {
    id: 'siamsi', icon: '🎋', name: 'เสี่ยงเซียมซี', open: true, phase: 1,
    about: 'สุ่มหมายเลขแล้วเปิดข้อความคำทำนายตามชุดเซียมซี',
    get: 'คำทำนายอ่านทันที พร้อมคำอธิบายภาษาไทยร่วมสมัย',
    prices: [{ label: '1 ครั้ง', price: SERVICE_PRICE }],
    link: 'siamsi.html',
  },
  {
    id: 'fortune', icon: '🔮', name: 'ดูดวงจากศาสตร์ต่าง ๆ', open: true, phase: 1,
    about: 'เลือกศาสตร์ แล้วพิมพ์คำถาม 1 เรื่อง รู้ผลทันทีจากข้อมูลวันเกิดของคุณ',
    get: 'ใบผลดวงตอบคำถามของคุณทันที บันทึกเป็นรูปได้',
    prices: [{ label: 'ถาม 1 เรื่อง · รับใบผลดวงทันที', price: SERVICE_PRICE }],
  },
  {
    id: 'iching', icon: '☯️', name: 'เสี่ยงทายอี้จิง', open: true, phase: 1,
    about: 'ตั้งคำถาม 1 เรื่อง ระบบโยนเหรียญ 3 เหรียญ 6 ครั้งให้ได้ 1 ใน 64 ฉบับ พร้อมเส้นเปลี่ยนที่บอกทิศทางของเรื่อง',
    get: 'ฉบับอี้จิงของคุณ เส้นเปลี่ยน และคำอธิบายตอบคำถาม เป็นใบผลดวงทันที',
    prices: [{ label: 'ถาม 1 เรื่อง · รับใบผลดวงทันที', price: SERVICE_PRICE }],
    note: 'ความหมายอ้างอิงคัมภีร์อี้จิงฉบับแปลของ James Legge (1899) เรียบเรียงเป็นภาษาไทย',
  },
  {
    id: 'babyname', icon: '👶', name: 'ตั้งชื่อลูก', open: true, phase: 1,
    about: 'เลือกชื่อจากความหมาย เสียงอ่าน นามสกุล และความชอบ หากเกิดแล้วและต้องการอิงศาสตร์วันเกิด ให้ระบุวันเกิดตามหลักที่เลือก',
    get: 'ชื่อ 5 ตัวเลือก พร้อมคำอ่าน ความหมาย และเหตุผล แก้ได้ 1 รอบตามโจทย์เดิม',
    prices: [{ label: 'ชื่อ 5 ตัวเลือก', price: SERVICE_PRICE }],
    note: 'ถ้าลูกยังไม่คลอด เริ่มจากความหมายและเสียงได้ก่อน ถ้าต้องการอิงวันเกิด จะยืนยันรายชื่ออีกครั้งหลังคลอด',
  },
  {
    id: 'phone', icon: '📱', name: 'ดูเบอร์โทรศัพท์', open: true, phase: 1,
    about: 'วิเคราะห์ชุดตัวเลขตามระบบเลขศาสตร์ที่ผู้ให้บริการระบุ ลูกค้าส่งเฉพาะตัวเลขที่ต้องการวิเคราะห์',
    get: 'ผลวิเคราะห์เบอร์ 1 เบอร์ พร้อมคำอธิบาย',
    prices: [{ label: '1 เบอร์', price: SERVICE_PRICE }],
    note: 'แม่หมอ AI วิเคราะห์ผลรวมและคู่เลขตามหลักเลขศาสตร์ที่นิยม รู้ผลทันทีเป็นใบผลดวง',
  },
  {
    id: 'plate', icon: '🚗', name: 'ดูป้ายทะเบียนรถ', open: true, phase: 1,
    about: 'วิเคราะห์ตัวเลขและอักษรตามวิธีของหมอดู ลูกค้าพิมพ์ชุดทะเบียน ไม่ต้องแนบเอกสารรถ',
    get: 'วิเคราะห์ทะเบียน 1 ป้าย พร้อมเหตุผลที่แนะนำ',
    prices: [{ label: '1 ป้าย', price: SERVICE_PRICE }],
    note: 'คำอ่านอิงหลักฮวงจุ้ยจีนเบื้องต้น แม่หมอ AI วิเคราะห์ให้ทันทีเป็นใบผลดวง',
  },
  {
    id: 'idcard', icon: '🪪', name: 'ดูเลขบัตรประชาชน', open: true, phase: 1,
    about: 'วิเคราะห์ผลรวมเลขบัตรประชาชนตามหลักเลขศาสตร์ ระบบเก็บเฉพาะผลรวมและเลขท้าย 4 หลัก ไม่เก็บเลขเต็ม',
    get: 'ความหมายของผลรวมเลขบัตร จุดเด่น จุดที่ควรระวัง และเลขเสริมดวง',
    prices: [{ label: '1 บัตร', price: SERVICE_PRICE }],
  },
  {
    id: 'house', icon: '🏠', name: 'ดูบ้านเลขที่', open: true, phase: 1,
    about: 'วิเคราะห์บ้านเลขที่ตามหลักเลขศาสตร์ ใช้ได้ทั้งบ้าน คอนโด ร้านค้า และสำนักงาน ลูกค้าพิมพ์เฉพาะเลขที่ ไม่ต้องใส่ที่อยู่เต็ม',
    get: 'ความหมายของเลขที่และผลรวม ผลต่อผู้อยู่อาศัย และคำแนะนำเสริมมงคลให้บ้าน',
    prices: [{ label: '1 เลขที่', price: SERVICE_PRICE }],
    note: 'หมอดูแต่ละท่านจะแจ้งหลักเลขศาสตร์ที่ใช้และขอบเขตคำแนะนำไว้ก่อนจอง',
  },
  // ---------- ทำบุญ · แก้ดวง (ทีมทำพิธีจริง แล้วส่งรูป/วิดีโอยืนยัน) ----------
  {
    id: 'merit', group: 'merit', icon: '🙏', name: 'ทำบุญแทน', open: true, phase: 1,
    about: 'ทีมงานไปทำบุญแทนคุณที่วัดสำคัญ เช่น ถวายสังฆทาน ถวายภัตตาหาร หรือบริจาคค่าน้ำค่าไฟวัด ในชื่อของคุณหรือคนที่คุณรัก',
    get: 'ทำบุญตามรายการที่เลือก พร้อมรูปถ่ายและวิดีโอยืนยันภายใน 3 วัน',
    prices: [{ label: 'ทำบุญ 1 รายการ', price: SERVICE_PRICE }],
    note: 'ราคานี้เป็นค่าบริการทำแทน ตอนชำระเงินต้องเลือกเงินทำบุญเพิ่ม ขั้นต่ำ 20 บาท ยอดที่จ่ายคือค่าบริการรวมเงินทำบุญ',
  },
  {
    id: 'pray', group: 'merit', icon: '🛕', name: 'ไหว้พระแทน', open: true, phase: 1,
    about: 'ทีมงานไหว้พระและกล่าวคำอธิษฐานในชื่อของคุณ ที่วัดหรือพระธาตุที่คุณเลือก',
    get: 'ไหว้พระพร้อมคำอธิษฐานของคุณ และรูป/วิดีโอยืนยัน',
    prices: [{ label: 'ไหว้พระ 1 สถานที่', price: SERVICE_PRICE }],
  },
  {
    id: 'sadoh', group: 'merit', icon: '🕊️', name: 'สะเดาะเคราะห์', open: true, phase: 1,
    about: 'ทำพิธีสะเดาะเคราะห์ตามดวง เช่น ปล่อยปลา ถวายสังฆทาน หรือทำบุญโลงศพ ตามที่หมอดูแนะนำจากวันเดือนปีเกิด',
    get: 'คำแนะนำวิธีสะเดาะเคราะห์ที่เหมาะกับดวง และทีมทำพิธีให้ พร้อมหลักฐาน',
    prices: [{ label: 'สะเดาะเคราะห์ 1 ครั้ง', price: SERVICE_PRICE }],
  },
  {
    id: 'pichong', group: 'merit', icon: '🏮', name: 'แก้ปีชง', open: true, phase: 1,
    about: 'ไหว้แก้ปีชงที่ศาลเจ้าหรือวัดจีน ตามปีนักษัตรของคุณ ทีมเตรียมของไหว้และทำพิธีแทน',
    get: 'พิธีแก้ปีชงในชื่อของคุณ พร้อมรูป/วิดีโอยืนยัน',
    prices: [{ label: 'แก้ปีชง 1 ท่าน', price: SERVICE_PRICE }],
  },
  {
    id: 'rename', icon: '✍️', name: 'เปลี่ยนชื่อ', open: true, phase: 1,
    about: 'วิเคราะห์ชื่อเดิมและตั้งชื่อใหม่ตามความหมาย เสียง ทักษา หรือเลขศาสตร์ ขอข้อมูลเกิดเท่าที่ศาสตร์นั้นใช้',
    get: 'ชื่อใหม่ 5 ตัวเลือก พร้อมเทียบเสียงกับนามสกุลและอธิบายหลักที่ใช้ แก้ได้ 1 รอบ',
    prices: [{ label: 'ชื่อใหม่ 5 ตัวเลือก', price: SERVICE_PRICE }],
  },
  {
    id: 'surname', icon: '🏷️', name: 'เปลี่ยนนามสกุล', open: true, phase: 1,
    about: 'ออกแบบจากชื่อจริง ความหมายที่ต้องการ และแนวเสียงที่ชอบ',
    get: 'นามสกุล 5 ตัวเลือก พร้อมคำอ่าน ความหมาย และเสียงเมื่ออ่านคู่กับชื่อจริง แก้ได้ 1 รอบ',
    prices: [{ label: 'นามสกุล 5 ตัวเลือก', price: SERVICE_PRICE }],
    note: 'ราคานี้เป็นค่าคิดชื่อ ส่วนการตรวจว่านามสกุลใช้ได้หรือไม่และการจดทะเบียน ลูกค้าดำเนินการเอง',
  },
  {
    id: 'auspicious', icon: '📅', name: 'หาฤกษ์มงคล', open: true, phase: 1,
    about: 'ระบุประเภทงาน ช่วงวันที่สะดวก และข้อมูลเกิดเมื่อผู้ให้บริการจำเป็นต้องใช้',
    get: 'ตัวเลือก 3 วันหรือช่วงเวลา พร้อมเหตุผลและเงื่อนไขของแต่ละช่วง',
    prices: [{ label: '3 ตัวเลือก', price: SERVICE_PRICE }],
  },
  {
    id: 'palm', icon: '✋', name: 'ดูลายมือ', open: true, phase: 1,
    about: 'ส่งภาพฝ่ามือที่เห็นเส้นชัด แม่หมอ AI อ่านเส้นหลักและเนินมือให้ทันที แล้วเก็บไว้ในแฟ้มดวง',
    get: 'คำอ่านลายมือแบบข้อความสำหรับ 1 หัวข้อ เช่น งานหรือความสัมพันธ์ บอกว่าอ่านจากเส้นไหน',
    prices: [{ label: '1 หัวข้อ', price: SERVICE_PRICE }],
  },
  {
    id: 'face', icon: '🧿', name: 'ดูโหงวเฮ้ง', open: true, phase: 1,
    about: 'ส่งภาพใบหน้าตรง แม่หมอ AI อ่านตามตำราโหงวเฮ้งให้ทันที แล้วเก็บไว้ในแฟ้มดวง',
    get: 'วิเคราะห์ตามตำรา 1 หัวข้อ พร้อมคำอธิบายว่าพิจารณาจากส่วนใด',
    prices: [{ label: '1 หัวข้อ', price: SERVICE_PRICE }],
  },
  {
    id: 'fengshui', icon: '🏡', name: 'ฮวงจุ้ยบ้าน 1 จุด', open: true, phase: 1,
    about: 'ส่งรูปและทิศของจุดในบ้านที่ต้องการดู เช่น ประตู ห้องนอน หรือมุมทำงาน',
    get: 'คำอ่านและคำแนะนำ 1 จุด',
    prices: [{ label: '1 จุด', price: SERVICE_PRICE }],
    note: 'คำอ่านอิงหลักฮวงจุ้ยจีนเบื้องต้น แม่หมอ AI วิเคราะห์ให้ทันทีเป็นใบผลดวง',
  },
];

const SCIENCES = [
  { id: 'tarot', icon: '🃏', name: 'ไพ่ทาโรต์ / ไพ่ยิปซี',
    how: 'อ่านสัญลักษณ์และตำแหน่งของไพ่ตามคำถาม',
    uses: 'ถาม 1 เรื่อง · เปิดไพ่รายวัน · นัดคุย', services: ['tarot-ask', 'daily-free', 'love-free', 'work-tarot', 'fortune'] },
  { id: 'oracle', icon: '🌙', name: 'ไพ่ออราเคิล / ไพ่พรหมญาณ',
    how: 'ใช้ความหมายตามชุดไพ่หรือแนวทางของผู้พยากรณ์',
    uses: 'ถาม 1 เรื่อง · อ่านภาพรวม', services: ['fortune'] },
  { id: 'special-decks', icon: '🎴', name: 'ไพ่สำรับเฉพาะ',
    how: 'ไพ่ทักษามหายุค ไพ่วิญญาณ ไพ่มหาเทพ ไพ่กรีก ไพ่อียิปต์ และไพ่นาคราช',
    uses: 'ถาม 1 เรื่อง · อ่านภาพรวม', services: ['fortune'] },
  { id: 'thai-astro', icon: '🪷', name: 'โหราศาสตร์ไทย / ทักษามหายุค',
    how: 'ใช้ข้อมูลเกิดผูกดวงและอ่านตำแหน่งดาว ลัคนา หรือดาวจรตามสำนัก ส่วนทักษามหายุคใช้ภูมิปี เดือน วัน ตามจันทรคติไทยวางตำแหน่งทักษา 8 ตำแหน่ง',
    uses: 'ดูพื้นดวง · ดูช่วงชีวิต · หาฤกษ์', services: ['thai-30', 'couple', 'fortune', 'auspicious'] },
  { id: 'seven-nine', icon: '📿', name: 'เลข 7 ตัว 9 ฐาน',
    how: 'นำข้อมูลเกิดมาจัดตารางฐานและอ่านตามหลักที่ผู้ให้บริการใช้',
    uses: 'ดูพื้นดวง · ดูช่วงวัย', services: ['fortune'] },
  { id: 'western', icon: '♈', name: 'โหราศาสตร์ตะวันตก',
    how: 'ใช้ผังดวงกำเนิดจากวัน เวลา และสถานที่เกิด หรือเทียบผังของสองคน',
    uses: 'ดูพื้นดวง · ดูความสัมพันธ์', services: ['fortune'] },
  { id: 'uranian', icon: '🧮', name: 'ยูเรเนียน (สำนักฮัมบูร์ก)',
    how: 'คำนวณภาพดาวแบบจุดกึ่งกลางจากดาวจริงของผังเกิด (ต้นแบบ ยังไม่มีดาวสมมติและจานหน้าปัด 90°)',
    uses: 'ดูแรงที่ดาวสามดวงมาประจบกัน', services: ['fortune'] },
  { id: 'vedic', icon: '🕉', name: 'โหราศาสตร์อินเดีย',
    how: 'อ่านผังดวงกำเนิดแบบ Kundli และอาจเทียบผังดวงคู่',
    uses: 'ดูพื้นดวง · ดูดวงคู่', services: ['fortune'] },
  { id: 'chinese', icon: '🐉', name: 'ดวงจีน ปาจื้อ / จื่อเวยโต่วซู่ / ฉีเหมินตุนเจี่ย / เหมยฮวาอี้ซู่',
    how: 'ปาจื้ออ่านปี เดือน วัน และยามเกิดเป็นสี่เสา จื่อเวยใช้ผังและดาวเชิงสัญลักษณ์ ฉีเหมินตุนเจี่ยตั้งผังตามเวลาที่ถาม และเหมยฮวาอี้ซู่ตั้งกว้าจากเวลาที่ถาม',
    uses: 'ดูพื้นดวง · ดูช่วงชีวิต', services: ['fortune'] },
  { id: 'saju', icon: '🇰🇷', name: 'ซาจูเกาหลี',
    how: 'อ่านข้อมูลปี เดือน วัน และเวลาเกิดตามประเพณีสี่เสาของเกาหลี',
    uses: 'ดูพื้นดวง · ดูความสัมพันธ์', services: ['fortune'] },
  { id: 'numerology', icon: '🔢', name: 'เลขศาสตร์ / ทักษา',
    how: 'เลขศาสตร์อ่านค่าของอักษรหรือชุดตัวเลข ส่วนทักษาตั้งชื่อโดยพิจารณากลุ่มอักษรตามวันเกิด',
    uses: 'ตั้งชื่อ · เปลี่ยนชื่อ · วิเคราะห์เบอร์และทะเบียน', services: ['babyname', 'rename', 'phone', 'plate'] },
  { id: 'palm-face', icon: '✋', name: 'ลายมือ / โหงวเฮ้ง',
    how: 'ลายมืออ่านรูปมือและเส้นฝ่ามือ โหงวเฮ้งอ่านลักษณะใบหน้าตามตำรา',
    uses: 'วิเคราะห์จากรูป (แยกเป็นสองบริการ)', services: ['palm', 'face'] },
  { id: 'fengshui', icon: '🧭', name: 'ฮวงจุ้ย / วาสตุ',
    how: 'พิจารณาทิศและการจัดพื้นที่ตามประเพณีจีนและอินเดียตามลำดับ ฝั่งจีนคำนวณเลขกั้ว ดาวเหินประจำปีและเดือน และผังดาวเหินประจำบ้านจากทิศหันหน้ากับปีที่สร้าง ฝั่งอินเดีย (วาสตุ แบบต้นแบบ) จัดทิศเข้า 8 โซนและบอกตำแหน่งห้องพระ ครัว ห้องนอนใหญ่ที่แหล่งส่วนใหญ่แนะนำ',
    uses: 'วิเคราะห์บ้าน ห้อง ร้าน หรือสำนักงาน', services: ['fengshui', 'fs-condo', 'fs-house', 'fs-shop', 'fs-office', 'fs-land', 'fs-placement', 'fs-onsite'] },
  { id: 'dream', icon: '🌙', name: 'ทำนายฝัน',
    how: 'จับสิ่งที่ฝันเห็นกับตำราทำนายฝัน แล้วอ่านเป็นแนวโน้มและข้อควรระวัง',
    uses: 'เล่าความฝัน 1 เรื่อง', services: ['fortune'] },
  { id: 'psychic', icon: '👁', name: 'จิตสัมผัส',
    how: 'ผู้ให้บริการอธิบายแนวทางการตีความตามความเชื่อของตน',
    uses: 'ปรึกษาเฉพาะหัวข้อ', services: ['fortune'], soon: true },
];

// =====================================================================
// แพ็กเกจเพิ่มตามข้อกำหนดเมนู (Mohdoo-Navigation-Claude-Spec) · ราคาใช้ SERVICE_PRICE เดียวกันทุกแพ็กเกจ
// open:false = ยังไม่เปิดจอง (draft) → แสดง “เร็ว ๆ นี้” และใช้หน้ารู้จักศาสตร์เป็นทางเข้า
// =====================================================================
SERVICES.push(
  { id: 'tarot-ask', icon: '🃏', name: 'ถามไพ่ 1 เรื่อง', open: true, phase: 1,
    about: 'ถามเรื่องอะไรก็ได้ 1 เรื่อง เลือกสำรับไพ่ แล้วเลือกไพ่ 3 ใบเองบนโต๊ะแม่หมอ', get: 'ถามได้ทุกเรื่อง ได้คำทำนายไพ่ 3 ใบ (ตอนนี้ · กำลังจะเกิด · ผลลัพธ์) พร้อมสรุปภาพรวม อ่านได้ทันที',
    prices: [{ label: 'ไพ่ 3 ใบ · ถามอะไรก็ได้ 1 เรื่อง', price: SERVICE_PRICE }],
    link: 'tarot.html?spread=three' },
  { id: 'thai-30', icon: '🪷', name: 'อ่านดวงไทย 30 นาที', open: false, app: true, phase: 2,
    about: 'นัดปรึกษาส่วนตัวกับหมอดูโหราศาสตร์ไทย ใช้วัน เวลา และสถานที่เกิด', get: 'นัดปรึกษาส่วนตัว 30 นาที',
    prices: [{ label: '30 นาที', price: SERVICE_PRICE }], duration: '30 นาที' },
  { id: 'chart-30', icon: '🪐', name: 'อ่านผังดวงจีนหรือตะวันตก 30 นาที', open: false, app: true, phase: 2,
    about: 'นัดอ่านผังดวงปาจื้อ จื่อเวย หรือโหราศาสตร์ตะวันตกกับผู้เชี่ยวชาญ', get: 'นัดอ่านผังดวง 30 นาที',
    prices: [{ label: '30 นาที', price: SERVICE_PRICE }], duration: '30 นาที' },
  { id: 'couple', icon: '💞', name: 'เทียบดวงคู่', open: true, phase: 1,
    about: 'อ่านผังดวงสองคนตามศาสตร์ที่เลือก ดูความเข้ากันและสิ่งที่ควรระวัง', get: 'ผลเทียบดวงสองคนแบบข้อความ',
    prices: [{ label: '1 คู่', price: SERVICE_PRICE }] },
  { id: 'name-check', icon: '🔍', name: 'วิเคราะห์ชื่อเดิม', open: true, phase: 1,
    about: 'ดูว่าชื่อและนามสกุลปัจจุบันเสริมหรือขัดกับวันเกิดอย่างไร', get: 'ผลวิเคราะห์ชื่อพร้อมคำแนะนำ',
    prices: [{ label: '1 ชื่อ', price: SERVICE_PRICE }] },
  { id: 'signature', icon: '🖋️', name: 'ลายเซ็นมงคล', open: true, phase: 1,
    about: 'ดูตัวอักษรที่คุณเซ็นว่าเข้ากับทักษาวันเกิดไหม มีอักษรกาลกิณีหรือไม่ พร้อมอักษรตั้งต้นและสีหมึกที่เข้ากับดวง (ต้นแบบ ยังไม่ดูรูปทรงลายเซ็น)', get: 'ผลวิเคราะห์พร้อมคำแนะนำอักษรและสีหมึก',
    prices: [{ label: '1 ลายเซ็น', price: SERVICE_PRICE }] },
  { id: 'phone-compare', icon: '📱', name: 'เทียบเบอร์โทรศัพท์', open: true, phase: 1,
    about: 'เทียบเบอร์ที่กำลังเลือก ไม่เกิน 3 ตัวเลือก', get: 'ผลเทียบพร้อมเบอร์ที่แนะนำ',
    prices: [{ label: 'ไม่เกิน 3 เบอร์', price: SERVICE_PRICE }] },
  { id: 'plate-compare', icon: '🚗', name: 'เทียบป้ายทะเบียนรถ', open: true, phase: 1,
    about: 'เทียบทะเบียนที่กำลังเลือก ไม่เกิน 3 ชุด', get: 'ผลเทียบพร้อมชุดที่แนะนำ',
    prices: [{ label: 'ไม่เกิน 3 ชุด', price: SERVICE_PRICE }] },
  { id: 'fs-condo', icon: '🏢', name: 'ฮวงจุ้ยคอนโด 1 ห้อง', open: true, phase: 1,
    about: 'ส่งผัง รูป และทิศของห้อง', get: 'สรุปพร้อมทำเครื่องหมายบนผัง', prices: [{ label: '1 ห้อง', price: SERVICE_PRICE }] },
  { id: 'fs-house', icon: '🏠', name: 'ฮวงจุ้ยบ้านทั้งหลัง (ออนไลน์)', open: true, phase: 1,
    about: 'ส่งผังแต่ละชั้น รูปมุมหลัก และทิศ', get: 'สรุปทั้งหลังตามทิศและผัง รู้ผลทันทีเป็นใบผลดวง', prices: [{ label: 'ทั้งหลัง', price: SERVICE_PRICE }] },
  { id: 'fs-shop', icon: '🏪', name: 'ฮวงจุ้ยร้านค้า', open: true, phase: 1,
    about: 'ส่งผัง ทางเข้า เคาน์เตอร์ และพื้นที่รับลูกค้า', get: 'คำแนะนำการจัดวางตามขอบเขต', prices: [{ label: '1 ร้าน', price: SERVICE_PRICE }] },
  { id: 'fs-office', icon: '🏬', name: 'ฮวงจุ้ยสำนักงาน', open: true, phase: 1,
    about: 'ส่งผังและรูป 1 พื้นที่ทำงาน', get: 'คำอ่านพร้อมผังประกอบ', prices: [{ label: '1 พื้นที่', price: SERVICE_PRICE }] },
  { id: 'fs-land', icon: '🌾', name: 'ฮวงจุ้ยที่ดินหรือทำเล', open: true, phase: 1,
    about: 'ส่งผัง ทิศ ทางเข้า และรูปโดยรอบ', get: 'สรุปทำเล 1 แปลงตามศาสตร์', prices: [{ label: '1 แปลง', price: SERVICE_PRICE }] },
  { id: 'fs-placement', icon: '🐉', name: 'จุดวางของหรือสัตว์มงคล', open: true, phase: 1,
    about: 'ส่งรูปพื้นที่ ทิศ และของที่มี', get: 'คำแนะนำการวาง 1 จุด', prices: [{ label: '1 จุด', price: SERVICE_PRICE }] },
  { id: 'fs-onsite', icon: '🚐', name: 'ฮวงจุ้ยลงพื้นที่', open: false, app: true, phase: 3,
    about: 'ซินแสลงดูพื้นที่จริง แจ้งประเภทสถานที่ ขนาด และจังหวัด นัดวันและรับใบเสนอราคาผ่านแอป', get: 'ใบเสนอราคาก่อนยืนยัน แล้วนัดวันลงพื้นที่', prices: [{ label: 'ตามขอบเขตและค่าเดินทาง', price: null }] },
);

// เรื่องที่รับปรึกษา (ใช้กับตัวกรอง) และเวลาส่งงาน (null = รอระบุ)
const TOPICS = [
  { id: 'love', icon: '💞', name: 'ความรัก' }, { id: 'work', icon: '💼', name: 'การงาน' },
  { id: 'money', icon: '💰', name: 'การเงิน' }, { id: 'family', icon: '👨‍👩‍👧', name: 'ครอบครัว' },
  { id: 'life', icon: '✨', name: 'ภาพรวมชีวิต' },
];
const ALL_TOPICS = TOPICS.map((t) => t.id);
const PKG_META = {
  'love-free': { topics: ['love'], delivery: 'ทันที' }, 'work-tarot': { topics: ['work'], delivery: 'ทันที' }, 'daily-free': { topics: ['life'], delivery: 'ทันที' },
  'siamsi': { topics: ['life'], delivery: 'ทันที' }, 'fortune': { topics: ALL_TOPICS }, 'iching': { topics: ALL_TOPICS }, 'tarot-ask': { topics: ALL_TOPICS, delivery: 'ทันที' },
  'thai-30': { topics: ALL_TOPICS }, 'chart-30': { topics: ALL_TOPICS }, 'couple': { topics: ['love', 'family'] },
  'babyname': { topics: ['family'] }, 'rename': { topics: ['life', 'work'] }, 'surname': { topics: ['family', 'life'] },
  'name-check': { topics: ['life', 'work'] }, 'signature': { topics: ['life', 'work'] },
  'phone': { topics: ['money', 'work', 'life'] }, 'phone-compare': { topics: ['money', 'work', 'life'] },
  'plate': { topics: ['money', 'work', 'life'] }, 'plate-compare': { topics: ['money', 'work', 'life'] },
  'idcard': { topics: ['money', 'work', 'life'] }, 'house': { topics: ['money', 'family', 'life'] },
  'palm': { topics: ['life', 'work', 'love'] }, 'face': { topics: ['life', 'work', 'love'] },
  'auspicious': { topics: ['love', 'work', 'family'] },
};
// ใส่ราคาและสถานะ (เปิด / เร็ว ๆ นี้ / ซ่อน) ตามที่ผู้ดูแลตั้ง · ซ่อน = ยังอยู่ในรายการ (ลิงก์เดิมไม่พัง) แต่ไม่แสดงและสั่งไม่ได้
if (SITE_OVR && SITE_OVR.services) SERVICES.forEach((s) => {
  const o = SITE_OVR.services[s.id];
  if (!o) return;
  s.open = !!o.open; s.hidden = !!o.hidden;
  (o.prices || []).forEach((p, i) => { if (s.prices[i] && p != null) s.prices[i].price = p; });
});
// บริการที่ผู้ดูแลสร้างเองในหลังบ้าน (หมอดูตอบ / มงคล) → ต่อท้ายรายการเดิม และใส่ในกลุ่มศาสตร์ที่เลือก
const CUSTOM_SERVICE_IDS = [];
if (SITE_OVR && SITE_OVR.custom_services) SITE_OVR.custom_services.forEach((c) => {
  SERVICES.push({
    id: c.id, icon: c.icon, name: c.name, open: c.state === 'open', hidden: c.state === 'hidden', phase: 1,
    about: c.about, get: c.get, prices: [{ label: c.price_label, price: c.price }],
    custom: true, kind: c.kind, fields: c.fields || [], duration: c.duration || '', ...(c.kind === 'merit' ? { group: 'merit' } : {}),
  });
  CUSTOM_SERVICE_IDS.push(c.id);
  const sci = SCIENCES.find((x) => x.id === c.science);
  if (sci) sci.services.push(c.id);
});
SERVICES.forEach((s) => {
  const m = PKG_META[s.id] || {};
  s.topics = m.topics || (s.id.startsWith('fs-') || s.id === 'fengshui' ? ['money', 'family', 'life'] : (s.group === 'merit' ? ['life', 'family'] : ALL_TOPICS));
  // ทุกบริการรู้ผลทันที ยกเว้นที่ต้องรอหมอดูตัวจริง (นัดปรึกษา/ลงพื้นที่ = app) · บริการที่ผู้ดูแลเพิ่มเอง ใช้ระยะเวลาที่ตั้งไว้
  s.delivery = s.custom ? s.duration || null : m.delivery || (s.app ? 'รอคำตอบจากหมอดู' : 'ทันที');
});
