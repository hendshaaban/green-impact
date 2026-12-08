/*
  Green Impact: السجلات والأرقام المعتمدة. كل ما هنا يظهر للعامة.
  لا تُدخل أسماء أشخاص أو أرقامًا قومية أو هواتف أو نصوص شكاوى.
  year بالصيغة "2025/2026". الأرقام تُكتب بدون علامات تنصيص.
  اترك الحقل غير المعروف بدون كتابة (لا تكتب 0 إلا إذا كان صفرًا فعلًا).
  انسخ السطر "مثال" إلى داخل الأقواس [ ] ثم عدّله.
*/
window.RECORDS = {
  // الأنشطة (المؤشر 3، والمؤشر 7 عند تحديد foresight)
  // category: "قافلة" | "تعليم كبار" | "ندوة" | "دورة تدريبية" | "توعية" | "أخرى"
  // مثال: { year: "2025/2026", date: "2026-03-10", name: "...", category: "ندوة", organizer: "...", partners: "...", place: "...", audience: "طلاب", beneficiaries: 0, students: 0, faculty: 0, admins: 0, community: 0, hours: 0, foresight: "الذكاء الاصطناعي", reportUrl: "files/i03/report.pdf" },
  activities: [],

  // أرقام سنوية مجمعة (بدون تكرار الأشخاص) للمؤشرين 3 و5
  // مثال: { year: "2025/2026", studentsTotal: 0, studentsParticipating: 0, staffTotal: 0, staffTrained: 0, staffHours: 0, graduates: 0, graduatesPlaced: 0 },
  yearly: [],

  // الاتفاقيات (المؤشر 3). نسخة الاتفاقية تُضاف مقيّدة في data.js
  // مثال: { year: "2025/2026", party: "...", date: "2026-01-15", duration: "3 سنوات", field: "..." },
  agreements: [],

  // تمثيل المجتمع في المجالس (المؤشر 4)
  // مثال: { year: "2025/2026", entity: "...", role: "ممثل قطاع الصناعة", council: "مجلس الكلية" },
  representatives: [],

  // الخدمات والمساهمات المشتركة (المؤشر 4)
  // مثال: { year: "2025/2026", entity: "...", service: "..." },
  partnerServices: [],

  // نتائج الاستبيانات (المؤشران 4 و5). group: "مجتمع داخلي" | "مجتمع خارجي" | "جهات توظيف"
  // مثال: { year: "2025/2026", title: "...", group: "جهات توظيف", responses: 0, satisfaction: 0 },
  surveys: [],

  // الشكاوى: أعداد فقط لكل خدمة (المؤشر 5)
  // مثال: { year: "2025/2026", service: "...", transactions: 0, received: 0, resolvedOnTime: 0 },
  complaints: [],

  // مشروعات ومبادرات الاستدامة (المؤشر 6). domain: "اجتماعي" | "اقتصادي" | "بيئي"
  // مثال: { year: "2025/2026", name: "...", type: "مبادرة", domain: "بيئي", sdgs: "6، 12" },
  sustainability: [],

  // المخلفات الصلبة بالكيلوجرام (المؤشر 6)
  // مثال: { year: "2025/2026", totalKg: 0, recycledKg: 0 },
  waste: [],

  // الاستهلاك لكل فصل (المؤشر 8). الكهرباء والطاقة النظيفة kWh، والمياه م³
  // electricityKwh هو إجمالي الاستهلاك ويشمل الطاقة النظيفة
  // مثال: { year: "2025/2026", term: "الأول", paperSheets: 0, electricityKwh: 0, cleanKwh: 0, waterM3: 0, maintenancePlanned: 0, maintenanceDone: 0 },
  consumption: [],

  // تجارب الإخلاء (المؤشر 9)
  // مثال: { year: "2025/2026", date: "2026-04-01", scope: "...", result: "..." },
  drills: [],

  // تدريبات الأزمات والكوارث (المؤشر 9)
  // مثال: { year: "2025/2026", date: "2026-02-20", title: "...", hours: 0, participants: 0 },
  crisisTraining: []
};
