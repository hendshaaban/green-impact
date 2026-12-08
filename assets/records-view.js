// حساب الإجماليات والنسب وعرض السجلات. البيانات في records.js
(function () {
  "use strict";
  var R = window.RECORDS;

  function isNum(v) { return typeof v === "number" && isFinite(v); }
  function sum(rows, key) {
    var v = rows.map(function (r) { return r[key]; }).filter(isNum);
    return v.length ? v.reduce(function (a, b) { return a + b; }, 0) : null;
  }
  // النسبة تُحسب فقط من الصفوف التي تحتوي على البسط والمقام معًا.
  function rate(rows, top, bottom) {
    var both = rows.filter(function (r) { return isNum(r[top]) && isNum(r[bottom]); });
    var b = sum(both, bottom);
    return b ? sum(both, top) / b * 100 : null;
  }
  function fmt(v) { return isNum(v) ? String(Math.round(v * 10) / 10) : "—"; }
  function pct(v) { return isNum(v) ? fmt(v) + "%" : "—"; }
  function years(rows) {
    return rows.map(function (r) { return r.year; })
      .filter(function (y, i, all) { return y && all.indexOf(y) === i; })
      .sort().reverse();
  }
  function of(rows, year) { return rows.filter(function (r) { return r.year === year; }); }
  function byYear(rows, build) {
    return years(rows).map(function (y) { return [y].concat(build(of(rows, y), y)); });
  }
  function unique(rows, key) {
    return rows.map(function (r) { return r[key]; })
      .filter(function (v, i, all) { return v && all.indexOf(v) === i; }).length;
  }
  function previousYear(y) {
    return String(y).split("/").map(function (n) { return Number(n) - 1; }).join("/");
  }
  // معدل الانخفاض مقارنة بنفس الفصل من العام السابق (السالب يعني زيادة).
  function reduction(row, key) {
    var old = R.consumption.filter(function (r) {
      return r.year === previousYear(row.year) && r.term === row.term;
    })[0];
    return old && old[key] > 0 && isNum(row[key]) ? (old[key] - row[key]) / old[key] * 100 : null;
  }

  function node(tag, text, cls) {
    var n = document.createElement(tag);
    if (text !== undefined) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }
  function cell(value) {
    var td = node("td");
    if (value && value.href) {
      var a = node("a", "التقرير");
      a.href = value.href; a.target = "_blank"; a.rel = "noopener";
      td.append(a);
    } else {
      td.textContent = value === undefined || value === null || value === "" ? "—" : value;
    }
    return td;
  }
  function table(title, head, rows, note) {
    var box = node("section", undefined, "record");
    box.append(node("h2", title));
    if (note) box.append(node("p", note, "muted note"));
    if (!rows.length) {
      box.append(node("p", "لا توجد بيانات مسجلة بعد.", "muted"));
      return box;
    }
    var wrap = node("div", undefined, "scroll");
    wrap.tabIndex = 0;
    wrap.setAttribute("role", "region");
    wrap.setAttribute("aria-label", title);
    var t = node("table"), thead = node("thead"), tbody = node("tbody"), tr = node("tr");
    head.forEach(function (h) { var th = node("th", h); th.scope = "col"; tr.append(th); });
    thead.append(tr);
    rows.forEach(function (r) {
      var row = node("tr");
      r.forEach(function (v) { row.append(cell(v)); });
      tbody.append(row);
    });
    t.append(thead, tbody);
    wrap.append(t);
    box.append(wrap);
    return box;
  }
  function list(title, rows, columns) {
    var sorted = rows.slice().sort(function (a, b) {
      return String(b.date || b.year).localeCompare(String(a.date || a.year));
    });
    return table(title, columns.map(function (c) { return c[0]; }), sorted.map(function (r) {
      return columns.map(function (c) {
        return c[1] === "reportUrl" ? (r.reportUrl ? { href: r.reportUrl } : null) : r[c[1]];
      });
    }));
  }

  var ACTIVITY_COLUMNS = [["العام", "year"], ["التاريخ", "date"], ["النشاط", "name"], ["التصنيف", "category"],
    ["الجهة المنظمة", "organizer"], ["الجهات المشاركة", "partners"], ["المكان", "place"], ["الفئة المستهدفة", "audience"],
    ["المستفيدون", "beneficiaries"], ["الطلاب", "students"], ["هيئة التدريس", "faculty"], ["الإداريون", "admins"],
    ["المجتمع", "community"], ["الساعات", "hours"], ["التقرير", "reportUrl"]];

  function activityTotals(title, rows) {
    return table(title, ["العام", "عدد الأنشطة", "المستفيدون", "الطلاب", "هيئة التدريس", "الإداريون", "المجتمع", "الساعات"],
      byYear(rows, function (r) {
        return [r.length].concat(["beneficiaries", "students", "faculty", "admins", "community", "hours"]
          .map(function (k) { return fmt(sum(r, k)); }));
      }));
  }
  function studentStaff() {
    return table("مشاركة الطلاب والعاملين", ["العام", "نسبة الطلاب المشاركين", "نسبة العاملين المتدربين", "متوسط ساعات التدريب للمتدرب"],
      byYear(R.yearly, function (r) {
        var hours = rate(r, "staffHours", "staffTrained");
        return [pct(rate(r, "studentsParticipating", "studentsTotal")), pct(rate(r, "staffTrained", "staffTotal")),
          fmt(hours === null ? null : hours / 100)];
      }));
  }
  var COMPLAINT_HEAD = ["المعاملات", "الشكاوى المستلمة", "المحلولة في الوقت", "نسبة الحل في الوقت", "الشكاوى إلى المعاملات"];
  function complaintCells(r) {
    return [fmt(sum(r, "transactions")), fmt(sum(r, "received")), fmt(sum(r, "resolvedOnTime")),
      pct(rate(r, "resolvedOnTime", "received")), pct(rate(r, "received", "transactions"))];
  }
  function complaintTotals() {
    return table("الشكاوى حسب العام", ["العام"].concat(COMPLAINT_HEAD), byYear(R.complaints, complaintCells));
  }
  function employment() {
    return table("توظيف الخريجين من خلال الكلية", ["العام", "الخريجون", "تم توفير فرص لهم", "النسبة"],
      byYear(R.yearly.filter(function (r) { return isNum(r.graduates) || isNum(r.graduatesPlaced); }), function (r) {
        return [fmt(sum(r, "graduates")), fmt(sum(r, "graduatesPlaced")), pct(rate(r, "graduatesPlaced", "graduates"))];
      }));
  }
  function surveys(title, rows) {
    return list(title, rows.map(function (r) {
      return Object.assign({}, r, { satisfaction: isNum(r.satisfaction) ? r.satisfaction + "%" : null });
    }), [["العام", "year"], ["الاستبيان", "title"], ["الفئة", "group"], ["عدد الردود", "responses"], ["نسبة الرضا", "satisfaction"]]);
  }
  function sustainabilityTotals() {
    return table("المشروعات والمبادرات حسب المجال", ["العام", "اجتماعي", "اقتصادي", "بيئي", "الإجمالي"],
      byYear(R.sustainability, function (r) {
        return ["اجتماعي", "اقتصادي", "بيئي"].map(function (d) {
          return r.filter(function (x) { return x.domain === d; }).length;
        }).concat(r.length);
      }));
  }
  function recycling() {
    return table("إعادة تدوير المخلفات الصلبة", ["العام", "الإجمالي (كجم)", "المعاد تدويره (كجم)", "النسبة"],
      byYear(R.waste, function (r) {
        return [fmt(sum(r, "totalKg")), fmt(sum(r, "recycledKg")), pct(rate(r, "recycledKg", "totalKg"))];
      }));
  }
  function consumption() {
    var rows = R.consumption.slice().sort(function (a, b) {
      return b.year.localeCompare(a.year) || String(a.term).localeCompare(String(b.term), "ar");
    });
    var note = "الانخفاض مقارنة بنفس الفصل من العام السابق. القيمة السالبة تعني زيادة.";
    function used(title, key, unit) {
      return table(title, ["العام", "الفصل", unit, "معدل الانخفاض"], rows.map(function (r) {
        return [r.year, r.term, fmt(r[key]), pct(reduction(r, key))];
      }), note);
    }
    return [
      used("استهلاك الورق", "paperSheets", "عدد الأوراق"),
      used("استهلاك الكهرباء", "electricityKwh", "kWh"),
      used("استهلاك المياه", "waterM3", "م³"),
      table("الطاقة النظيفة والصيانة الوقائية", ["العام", "الفصل", "نسبة الطاقة النظيفة", "أعمال مخططة", "أعمال منفذة", "نسبة التنفيذ"],
        rows.map(function (r) {
          return [r.year, r.term, pct(rate([r], "cleanKwh", "electricityKwh")), fmt(r.maintenancePlanned),
            fmt(r.maintenanceDone), pct(rate([r], "maintenanceDone", "maintenancePlanned"))];
        }))
    ];
  }
  function crisisTotals() {
    return table("التدريب على الأزمات حسب العام", ["العام", "عدد التدريبات", "إجمالي الساعات", "المشاركون"],
      byYear(R.crisisTraining, function (r) { return [r.length, fmt(sum(r, "hours")), fmt(sum(r, "participants"))]; }));
  }
  function foresight() { return R.activities.filter(function (a) { return a.foresight; }); }

  var SECTIONS = {
    3: function () {
      return [activityTotals("الإحصاءات السنوية للأنشطة", R.activities), studentStaff(),
        list("سجل الأنشطة", R.activities, ACTIVITY_COLUMNS),
        list("سجل الاتفاقيات", R.agreements, [["العام", "year"], ["الجهة", "party"], ["التاريخ", "date"], ["المدة", "duration"], ["المجال", "field"]])];
    },
    4: function () {
      return [
        list("ممثلو المجتمع في المجالس", R.representatives, [["العام", "year"], ["الجهة", "entity"], ["الصفة", "role"], ["المجلس", "council"]]),
        table("عدد الجهات المقدمة لخدمات مشتركة", ["العام", "عدد الجهات"], byYear(R.partnerServices, function (r) { return [unique(r, "entity")]; })),
        list("الخدمات والمساهمات المشتركة", R.partnerServices, [["العام", "year"], ["الجهة", "entity"], ["الخدمة", "service"]]),
        surveys("استطلاعات الرأي", R.surveys)];
    },
    5: function () {
      return [complaintTotals(),
        table("الشكاوى حسب الخدمة", ["العام", "الخدمة"].concat(COMPLAINT_HEAD),
          R.complaints.slice().sort(function (a, b) { return b.year.localeCompare(a.year); }).map(function (c) {
            return [c.year, c.service].concat(complaintCells([c]));
          })),
        employment(), surveys("قياس رضا المستفيدين وجهات التوظيف", R.surveys)];
    },
    6: function () {
      return [sustainabilityTotals(),
        list("سجل المشروعات والمبادرات", R.sustainability, [["العام", "year"], ["الاسم", "name"], ["النوع", "type"], ["المجال", "domain"], ["أهداف التنمية المستدامة", "sdgs"]]),
        recycling()];
    },
    7: function () {
      var rows = foresight();
      return [
        table("البرامج حسب المجال", ["العام", "المجال", "عدد البرامج", "المستفيدون"],
          [].concat.apply([], years(rows).map(function (y) {
            var inYear = of(rows, y);
            return inYear.map(function (a) { return a.foresight; })
              .filter(function (f, i, all) { return all.indexOf(f) === i; })
              .map(function (f) {
                var group = inYear.filter(function (a) { return a.foresight === f; });
                return [y, f, group.length, fmt(sum(group, "beneficiaries"))];
              });
          }))),
        activityTotals("أنماط المستفيدين", rows),
        list("سجل الندوات والبرامج", rows, [["العام", "year"], ["التاريخ", "date"], ["البرنامج", "name"], ["المجال", "foresight"], ["الفئة المستهدفة", "audience"], ["المستفيدون", "beneficiaries"], ["التقرير", "reportUrl"]])];
    },
    8: consumption,
    9: function () {
      return [
        list("سجل تجارب الإخلاء", R.drills, [["العام", "year"], ["التاريخ", "date"], ["النطاق", "scope"], ["النتيجة", "result"]]),
        crisisTotals(),
        list("سجل تدريبات الأزمات والكوارث", R.crisisTraining, [["العام", "year"], ["التاريخ", "date"], ["التدريب", "title"], ["الساعات", "hours"], ["المشاركون", "participants"]])];
    }
  };

  window.RecordViews = {
    forIndicator: function (id) { return SECTIONS[id] ? SECTIONS[id]() : []; },
    stats: function () {
      return [activityTotals("الأنشطة", R.activities), studentStaff(), complaintTotals(), employment(),
        sustainabilityTotals(), recycling(), crisisTotals()];
    }
  };
})();
