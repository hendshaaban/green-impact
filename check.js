// فحص قبل النشر: node check.js
const fs = require("fs");
const path = require("path");

global.window = {};
require("./assets/data.js");
require("./assets/records.js");

const errors = [];
const ids = new Set();
for (const ind of window.SITE.indicators) {
  for (const r of ind.requirements) {
    if (ids.has(r.id)) errors.push(`رقم متطلب مكرر: ${r.id}`);
    ids.add(r.id);
    if (!r.id.startsWith(ind.id + ".")) errors.push(`المتطلب ${r.id} تحت المؤشر الخطأ (${ind.id})`);
    for (const f of r.files) {
      if (!f.title || !(f.path || f.url)) { errors.push(`ملف بلا عنوان أو رابط في ${r.id}`); continue; }
      if (r.restricted && (f.path || !/^https:\/\/(drive|docs)\.google\.com\//.test(f.url || ""))) {
        errors.push(`المتطلب المقيّد ${r.id} يقبل رابط Drive فقط (url): ${f.title}`); continue;
      }
      if (!f.path) continue;
      // مطابقة حالة الأحرف مهمة: GitHub Pages يفرّق بين الكبيرة والصغيرة.
      let dir = __dirname;
      const found = f.path.split("/").every((part) => {
        const ok = fs.existsSync(dir) && fs.statSync(dir).isDirectory() && fs.readdirSync(dir).includes(part);
        dir = path.join(dir, part);
        return ok;
      });
      if (!found) errors.push(`ملف غير موجود: ${f.path} (${r.id})`);
      else if (fs.statSync(dir).size > 10 * 1024 * 1024) errors.push(`ملف أكبر من 10 ميجابايت: ${f.path}`);
    }
  }
}
// ملفات داخل مجلد متطلب مقيّد لا يمكن اكتشافها آليًا: راجع files/ يدويًا.
const pairs = [["studentsParticipating", "studentsTotal"], ["staffTrained", "staffTotal"], ["graduatesPlaced", "graduates"],
  ["resolvedOnTime", "received"], ["recycledKg", "totalKg"], ["cleanKwh", "electricityKwh"]];
const text = new Set(["year", "date", "name", "category", "organizer", "partners", "place", "audience", "foresight", "reportUrl",
  "party", "duration", "field", "entity", "role", "council", "service", "title", "group", "type", "domain", "sdgs", "term", "scope", "result"]);
for (const [name, rows] of Object.entries(window.RECORDS)) {
  rows.forEach((row, i) => {
    const at = `records.js > ${name} > السطر ${i + 1}`;
    if (!/^\d{4}\/\d{4}$/.test(row.year || "")) errors.push(`${at}: year يجب أن يكون مثل 2025/2026`);
    for (const [k, v] of Object.entries(row)) {
      if (!text.has(k) && !(typeof v === "number" && v >= 0)) errors.push(`${at}: ${k} يجب أن يكون رقمًا موجبًا بدون تنصيص`);
    }
    for (const [part, whole] of pairs) {
      if (row[part] > row[whole]) errors.push(`${at}: ${part} أكبر من ${whole}`);
    }
    if (name === "complaints" && !["transactions", "received", "resolvedOnTime"].every((k) => k in row)) {
      errors.push(`${at}: أكمل transactions و received و resolvedOnTime حتى تتطابق النسب مع الأعداد`);
    }
    if (row.satisfaction > 100) errors.push(`${at}: satisfaction أكبر من 100`);
  });
}
for (const logo of window.SITE.logos || []) {
  if (!fs.existsSync(path.join(__dirname, logo))) errors.push(`شعار غير موجود: ${logo}`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`تم الفحص: ${window.SITE.indicators.length} مؤشرات، ${ids.size} متطلبًا، لا توجد أخطاء.`);
