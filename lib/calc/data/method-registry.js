// ===== ทะเบียนวิธีและแหล่งอ้างอิง: ทักษามหายุค · โหราศาสตร์พม่า · อังคะวิชาธาตุ =====
// ตามแบบข้อมูลของ Mohdoo-Taksa-Mahayuk-and-Burmese-Astrology.md (ตรวจแหล่ง 14 ธ.ค. 2569)
// status: computed = คำนวณแล้วและตรวจกับตัวอย่าง/สูตรได้ · prototype = คำนวณตามเอกสารฉบับเดียว ยังรอผู้รู้ตรวจ
//         research = เก็บเป็นงานวิจัย ยังไม่เปิดคำนวณ · not_computed = ยังไม่มีกฎที่ตรวจได้ ห้ามกรอกด้วยวิชาอื่น
// ห้ามใช้ทะเบียนนี้เติมกฎที่ขาด: ถ้าไม่มีกฎในแหล่งที่ระบุ ให้คงสถานะ not_computed
export const METHOD_STATUS = ['computed', 'prototype', 'research', 'not_computed'];

const S = {
  T1: { id: 'T1', title: 'Taksa mahayuk — แนะนำวิชา', url: 'https://taksamahayuk.blogspot.com/p/blog-page_10.html', type: 'บล็อกผู้ปฏิบัติ' },
  T3: { id: 'T3', title: 'สำเนาเอกสารสอนทักษามหายุคศาสตร์ ครูโนรี มีศิริ', url: 'https://pdfcoffee.com/-1091-pdf-free.html', type: 'เอกสารสอน (สำเนา)' },
  T4: { id: 'T4', title: 'ตัวอย่างหนังสือ สมชาติ กิจยรรยง', url: 'https://www.elibrarycub.com/Sample_ebook/S_37519.pdf', type: 'ตัวอย่างหนังสือ' },
  T5: { id: 'T5', title: 'ครูการัณ — ไพ่ทักษามหายุค', url: 'https://guruname.blogspot.com/2017/10/blog-post.html', type: 'บล็อกผู้สอน' },
  T6: { id: 'T6', title: 'ทักษายุค — Palachote (Google Play)', url: 'https://play.google.com/store/apps/details?hl=th&id=com.palachote.palachote_h', type: 'แอป (ข้อมูลผู้พัฒนา)' },
  T8: { id: 'T8', title: 'HORys — ทักษาปกรณ์และมหาทักษา 108 ปี', url: 'https://horys.app/method/taksa', type: 'แอป/เว็บ' },
  M1: { id: 'M1', title: 'AstroKernel — mmcalendar', url: 'https://github.com/chanmratekoko/mmcalendar/blob/master/src/main/java/mmcalendar/AstroKernel.java', type: 'ซอร์สโค้ด' },
  M2: { id: 'M2', title: 'Myanmar Calendar ของ Yan Naing Aye', url: 'https://github.com/yan9a/mmcal', type: 'ซอร์สโค้ด' },
  M3: { id: 'M3', title: 'เอกสาร Mahabote ภาษาพม่า (Myanmar-BayDin)', url: 'https://github.com/PYI-SOE-LTD/Myanmar-BayDin/blob/main/public/Mahabote_astrology_reference5.md', type: 'เอกสารร่วมสมัย' },
  M4: { id: 'M4', title: 'The Star Sign — Burmese Mahabote', url: 'https://thestarsign.com/mahabote', type: 'เว็บเครื่องมือ' },
  B1: { id: 'B1', title: 'Handhoro — ตำราโหราศาสตร์พม่า', url: 'https://www.handhoro.com/web2012/index.php?option=com_content&view=article&id=328:harobook-burma&catid=62&Itemid=175', type: 'สื่อผู้สอน' },
  B2: { id: 'B2', title: 'สยามดวง — โหราศาสตร์อังคะวิชาธาตุ', url: 'https://siamduang.com/courses/โหราศาสตร์พม่า/', type: 'หลักสูตร' },
  B3: { id: 'B3', title: 'หอสมุด ม.ราชภัฏสงขลา — แว่นพม่า (ISBN 9786164371491)', url: 'https://opac.skru.ac.th/opac/BibDetail.aspx?bibno=1148890', type: 'รายการห้องสมุด' },
  B6: { id: 'B6', title: 'กานต์นิกา ฐานะวัฒน์ — ตัวอย่างเลข 7 ตัวมหาภูติ', url: 'https://bundanjai-static.reeeed.com/book/cknu4r3go1w9n0789tiv8qdgm/preview/9786164082106PDF.pdf?supportedpurview=project', type: 'ตัวอย่างหนังสือ' },
  B7: { id: 'B7', title: 'Kapook — ดูดวงศาสตร์พม่า 12 ราศี', url: 'https://horoscope.kapook.com/view/298116', type: 'สื่อ' },
};
const pick = (...ids) => ids.map((i) => S[i]);

export const METHODS = [
  { id: 'taksa-mahayuk-noree', name: 'ทักษามหายุค (จันทรคติไทย) · ตัวตั้งและผังที่ 1', tradition: 'โหราศาสตร์จันทรคติไทย สายเอกสารสอนครูโนรี มีศิริ', status: 'prototype',
    rule: 'ภูมิปี/เดือน/วาร 1–8 → วาสนา = wrap8(ปี+เดือน+วาร) · ดิถี = เดินวง 1,2,3,4,7,5,8,6 จากภูมิเดือน · ดาวลึกลับ = wrap8(วาสนา + ภูมิแต่ละค่า) · ดาวทิพย์ = wrap8(2×วาสนา + ภูมิดิถี) · ผังที่ 1 ปีทักษาตั้งบริวารที่ภูมิปีแล้วเดินวงเดียวกัน',
    caveats: ['ตัวอย่างอ้างอิงมีกรณีเดียว (ปีมะโรง เดือนอ้าย จันทร์ ขึ้น 12 ค่ำ) ซึ่งแยกลำดับวงไม่ได้ ลำดับวงจึงยืนยันจากทักษาไทยที่ระบบใช้อยู่แล้ว',
      'เอกสารสอนมีเวลาเริ่มอาทิตย์กลางวันขัดกัน (05:00 กับ 06:00) ระบบใช้ 06:00 และอาทิตย์กลางคืน (ภูมิราหู) เริ่ม 18:00 ซึ่งเป็นข้อสมมติรอผู้รู้ยืนยัน',
      'ปีนักษัตรเปลี่ยนที่ขึ้น 1 ค่ำ เดือนอ้าย · ใช้เวลาเปลี่ยนวันเดียวกันทั้งวารและดิถี ซึ่งอาจต่างจากโปรแกรมบางตัว',
      'ยังไม่เทียบกับโปรแกรม Palachote ด้วยโปรไฟล์เดียวกัน'],
    sources: pick('T1', 'T3', 'T4') },
  { id: 'taksa-charts-2-6', name: 'ทักษามหายุค: ผังที่ 2–6 (ปีนักษัตร เดือน วัน วาสนา ฤกษ์)', tradition: 'ทักษามหายุค สายครูโนรี', status: 'not_computed',
    rule: '', caveats: ['เอกสารให้ชื่อตำแหน่งไม่ครบทุกผัง ต้องถอดจากภาพต้นฉบับก่อน ห้ามเติมด้วยทักษาหรือวิชาอื่น'], sources: pick('T3', 'T4') },
  { id: 'taksa-dwongjon', name: 'ทักษามหายุค: ดวงจร (ชำระอายุ ปีจร เดือนจร วันจร)', tradition: 'ทักษามหายุค สายครูโนรี', status: 'not_computed',
    rule: '', caveats: ['ต้องใช้วันเป้าหมายและการชำระอายุตามจันทรคติ มีตัวอย่างเดียวและต้องเทียบตารางเต็ม', 'ห้ามคำนวณจากอายุสากลเต็มปีหรือใช้ตารางชุดเดียวทุกปีเกิด'], sources: pick('T3', 'T6') },
  { id: 'taksa-pakorn-108', name: 'ทักษาปกรณ์ / มหาทักษา 108 ปี', tradition: 'คนละหลักตั้งกับทักษามหายุคสายครูโนรี', status: 'research',
    rule: '', caveats: ['ใช้ชื่อหน้าใกล้กันแต่เป็นสูตรคนละชุด ห้ามนำมาผสมกับทักษามหายุค'], sources: pick('T1', 'T8') },
  { id: 'taksa-cards', name: 'ไพ่ทักษามหายุค', tradition: 'สำรับและคำศัพท์ของผู้สอนแต่ละราย', status: 'not_computed',
    rule: '', caveats: ['ยังไม่มีชุดคำและกฎที่มีสิทธิ์ใช้ ต้องใช้สำรับและคำบรรยายที่สร้างใหม่หรือได้รับสิทธิ์', 'เก็บ deck_id, term_id, position_id, draw_order, reading_mode เมื่อทำ'], sources: pick('T5') },
  { id: 'mahabote-mmcalendar', name: 'มหาโบตะ: เรือนเกิดและผังเรือนเต็ม 7 เรือน', tradition: 'เมียนมา สูตรเรือนเกิดฉบับ mmcalendar', status: 'computed',
    rule: 'เรือนเกิด = (ปีพม่า − เลขวาร) mod 7 (เสาร์ 0 … ศุกร์ 6) · ผังเต็ม: วางดาวที่ตรงเศษปีไว้ที่ Binga แล้วเดินวงอาทิตย์→พุธ→เสาร์→อังคาร→ศุกร์→จันทร์→พฤหัสบดี บนเรือน Binga→Marana→Atun→Thike→Yaza→Puti→Adipati',
    caveats: ['ตรวจเทียบ 49 คู่ (เศษปี × วาร) ตรงกับสูตรเรือนเกิดทั้งหมด', 'ปีพม่าเปลี่ยนตามปฏิทินเมียนมา ระบบประมาณที่ 16 เม.ย. จึงเตือนช่วง 13–17 เม.ย.', 'ความหมายเรือนเป็นร่างรอผู้รู้พม่าตรวจ · ห้ามทำนายความตายหรือโรคจากชื่อเรือน'],
    sources: pick('M1', 'M2', 'M3') },
  { id: 'burma-weekday-8', name: 'วันเกิดพม่า 8 แบบ (ดาว สัตว์ประจำวัน)', tradition: 'เมียนมา วารเกิด', status: 'computed',
    rule: 'วารพม่าเปลี่ยนเที่ยงคืน · พุธแยกเป็นพุธ/ราหู ตามเวลาตัดช่วงของฉบับที่เลือก (ค่าเริ่มต้นเที่ยง) · เก็บแยกจากเรือนเกิด',
    caveats: ['แหล่งร่วมสมัยใช้เที่ยง แหล่งภาษาพม่าหนึ่งระบุ 18:00 → ช่วง 12:00–17:59 ระบบแสดงทั้งสองฉบับ', 'ไม่ทราบเวลาเกิดวันพุธ → ราหูเป็นไม่ทราบ', 'ยังไม่มีตารางทิศในเอกสารอ้างอิง จึงไม่แสดงทิศ'],
    sources: pick('M1', 'M3', 'M4') },
  { id: 'myanmar-day-indicators', name: 'ตัวชี้วันปฏิทินเมียนมา (Yatyaza, Pyathada, Nakhat, Nagahle)', tradition: 'ปฏิทินเมียนมา', status: 'not_computed',
    rule: '', caveats: ['ต้องใช้เดือนเมียนมา/เศษปีตามปฏิทินเมียนมาเต็มรูป ซึ่งระบบยังไม่มี (ใช้ปีพม่าแบบประมาณเท่านั้น)'], sources: pick('M1', 'M2') },
  { id: 'angkha-vichathat', name: 'อังคะวิชาธาตุ (ปูมกำเนิด มหาทักษา มหาภูติ เสามหาพุทธะ)', tradition: 'ระบบพ่อครูดวง สุริยะเนตร / สยามดวง', status: 'not_computed',
    rule: '', caveats: ['ใช้ปฏิทินจันทรคติ 150 ปีและเศษ จ.ศ. ที่ยังไม่เห็นกฎและฉบับปฏิทินในเอกสารสาธารณะ', 'ต้องมีตัวอย่างตั้งผังจากตำราตรงสายก่อนเปิดคำนวณ · ห้ามเติมกฎด้วยวิชาอื่น', 'ไม่สร้างช่องรับเลขบัตรประชาชนสำหรับวิชานี้'], sources: pick('B1', 'B2') },
  { id: 'wen-phama', name: 'ตำราโหราศาสตร์พม่า แว่นพม่า (ดวงสุริยะเนตร)', tradition: 'ตำรา สำนักพิมพ์ศรีปัญญา พ.ศ. 2565', status: 'not_computed',
    rule: '', caveats: ['ตรวจได้ถึงสารบัญ (48 บท) ยังไม่ได้อ่านส่วนคำนวณจากเล่มเต็ม', 'ส่วนที่ต้องถอด: เศษปูมกำเนิด พระเสวย/พระจร คู่ธาตุ เสามหาพุฒ จับยาม'], sources: pick('B3') },
  { id: 'sevennine-mahaphut', name: 'เลข 7 ตัวมหาภูติ (ผสมเลข 7 ตัว 9 ฐานกับทักษามหาภูติ)', tradition: 'ตำราเฉพาะของกานต์นิกา ฐานะวัฒน์', status: 'research',
    rule: '', caveats: ['เป็นวิธีผสมเฉพาะตำรา ระบุชื่อต้นทางเสมอ และไม่รวมกับเลข 7 ตัว 9 ฐานที่ระบบคำนวณอยู่'], sources: pick('B6') },
  { id: 'burma-12-signs-media', name: 'ดวงพม่า 12 ราศี (บทพยากรณ์ในสื่อ)', tradition: 'สื่อ/ผู้พยากรณ์ที่ระบุชื่อ', status: 'research',
    rule: '', caveats: ['ใช้ศึกษารูปแบบเนื้อหา ต้นทางไม่แสดงวิธีผูกดวงรายบุคคล'], sources: pick('B7') },
];
