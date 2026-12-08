(function () {
  "use strict";

  var site = window.SITE;
  var main = document.getElementById("main");
  var state = { query: "", publishedOnly: false, layout: "grid" };
  try { if (localStorage.getItem("gi-layout") === "list") state.layout = "list"; } catch (e) {}

  function pad(n) { return String(n).padStart(2, "0"); }

  // توحيد الحروف العربية والأرقام حتى لا يفشل البحث بسبب طريقة الكتابة.
  function normalize(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[ً-ٰٟـ]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
      .replace(/\s+/g, " ")
      .trim();
  }

  function matches(text, words) {
    var t = normalize(text);
    return words.every(function (w) { return t.indexOf(w) !== -1; });
  }

  // بناء العناصر بنص آمن (بدون innerHTML).
  function el(tag, attrs) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (attrs[k] !== null && attrs[k] !== undefined) node.setAttribute(k, attrs[k]);
    });
    for (var i = 2; i < arguments.length; i++) {
      [].concat(arguments[i]).forEach(function (child) {
        if (child === null || child === undefined || child === false) return;
        node.append(child);
      });
    }
    return node;
  }

  function hasFiles(r) { return r.files.length > 0; }

  function statusOf(r) {
    if (!hasFiles(r)) return { key: "none", label: r.restricted ? "مقيّد · لم يُضف بعد" : "لم يُنشر بعد" };
    if (r.needsUpdate) return { key: "update", label: "يحتاج تحديثًا" };
    return { key: "published", label: r.restricted ? "متاح بصلاحية" : "منشور" };
  }

  function countText(ind) {
    var done = ind.requirements.filter(hasFiles).length;
    return "المتوفر: " + done + " من " + ind.requirements.length;
  }

  function searchResults() {
    var words = normalize(state.query).split(" ").filter(Boolean);
    return site.indicators.map(function (ind) {
      var pool = ind.requirements.filter(function (r) {
        return !state.publishedOnly || hasFiles(r);
      });
      if (state.publishedOnly && !pool.length) return null;
      if (!words.length) return { ind: ind, hits: [] };

      var hits = pool.filter(function (r) {
        var text = [r.id, r.title, r.expects || ""].concat(r.files.map(function (f) {
          return f.title + " " + (f.year || "");
        })).join(" ");
        return matches(text, words);
      });
      var own = matches([pad(ind.id), ind.title, ind.overview].join(" "), words);
      return own || hits.length ? { ind: ind, hits: hits } : null;
    }).filter(Boolean);
  }

  function renderRows(list, live) {
    var results = searchResults();
    list.replaceChildren.apply(list, results.map(function (res) {
      var ind = res.ind;
      return el("li", { class: "row tone-" + (ind.id - 1) % 4 },
        el("a", { class: "row-link", href: "#/i/" + ind.id },
          el("span", { class: "num" }, pad(ind.id)),
          el("span", { class: "row-title" }, ind.title),
          el("span", { class: "count" }, countText(ind))),
        res.hits.length ? el("ul", { class: "hits" }, res.hits.map(function (r) {
          return el("li", {}, el("a", { href: "#/i/" + ind.id + "/" + r.id }, r.id + " " + r.title));
        })) : null);
    }));
    if (!results.length) {
      list.append(el("li", { class: "empty" }, state.publishedOnly && !state.query
        ? "لا توجد أدلة متوفرة حتى الآن."
        : "لا توجد نتائج مطابقة. جرّب كلمة أخرى أو ألغِ خيار المتوفر فقط."));
    }
    live.textContent = "عدد المؤشرات المعروضة: " + results.length;
  }

  function icon(d) {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    var path = document.createElementNS(ns, "path");
    var attrs = { viewBox: "0 0 20 20", width: "18", height: "18", fill: "none", stroke: "currentColor",
      "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true", focusable: "false" };
    Object.keys(attrs).forEach(function (k) { svg.setAttribute(k, attrs[k]); });
    path.setAttribute("d", d);
    svg.append(path);
    return svg;
  }

  function layoutSwitch(list) {
    var options = [
      ["grid", "عرض شبكي", "M3 3h5v5H3zM12 3h5v5h-5zM3 12h5v5H3zM12 12h5v5h-5z"],
      ["list", "عرض قائمة", "M3 5h10M3 10h10M3 15h10M17 5h.01M17 10h.01M17 15h.01"]
    ];
    var buttons = options.map(function (o) {
      var b = el("button", { type: "button", "data-layout": o[0], "aria-label": o[1], title: o[1] }, icon(o[2]));
      b.addEventListener("click", function () {
        state.layout = o[0];
        try { localStorage.setItem("gi-layout", o[0]); } catch (e) {}
        apply();
      });
      return b;
    });
    function apply() {
      list.classList.toggle("grid", state.layout === "grid");
      buttons.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-layout") === state.layout));
      });
    }
    apply();
    return el("div", { class: "views", role: "group", "aria-label": "طريقة العرض" }, buttons);
  }

  function home() {
    var list = el("ol", { class: "index" });
    var live = el("p", { class: "sr", "aria-live": "polite" });
    var input = el("input", { type: "search", id: "q", placeholder: "ابحث في المؤشرات والأدلة", "aria-label": "ابحث في المؤشرات والأدلة" });
    var check = el("input", { type: "checkbox" });
    input.value = state.query;
    check.checked = state.publishedOnly;
    input.addEventListener("input", function () { state.query = input.value; renderRows(list, live); });
    check.addEventListener("change", function () { state.publishedOnly = check.checked; renderRows(list, live); });
    renderRows(list, live);
    var requirements = site.indicators.reduce(function (n, ind) { return n + ind.requirements.length; }, 0);

    return [
      el("section", { class: "hero" },
        el("h1", {}, "خدمة المجتمع ", el("span", {}, "وتنمية البيئة")),
        el("p", {}, "كلية الحاسبات والمعلومات، جامعة قناة السويس"),
        el("ul", { class: "pills" },
          el("li", {}, site.indicators.length + " مؤشرات"),
          el("li", {}, requirements + " متطلبًا"))),
      el("div", { class: "search", role: "search" }, input, el("label", { class: "check" }, check, "المتوفر فقط"), layoutSwitch(list)),
      list,
      live
    ];
  }

  function fileItem(f) {
    var kind = f.path ? f.path.split(".").pop().toUpperCase() : "رابط Drive";
    return el("li", {},
      el("a", { href: f.path || f.url, target: "_blank", rel: "noopener" }, f.title),
      el("small", {}, [f.year, kind].filter(Boolean).join(" · ")));
  }

  function indicator(ind) {
    var i = site.indicators.indexOf(ind);
    var prev = site.indicators[i - 1];
    var next = site.indicators[i + 1];
    return [
      el("a", { class: "crumb", href: "#/" }, "كل المؤشرات"),
      el("section", { class: "ind-head" },
        el("span", { class: "num" }, pad(ind.id)),
        el("h1", {}, ind.title),
        el("p", { class: "muted" }, ind.overview),
        el("p", { class: "count" }, countText(ind))),
      el("ul", { class: "reqs" }, ind.requirements.map(function (r) {
        var s = statusOf(r);
        return el("li", { class: "req", id: "r-" + r.id, tabindex: "-1" },
          el("div", { class: "req-head" },
            el("h2", {}, el("span", { class: "req-id" }, r.id), r.title),
            el("span", { class: "status " + s.key }, s.label)),
          r.expects ? el("p", { class: "expects" }, r.expects) : null,
          r.restricted ? el("p", { class: "expects" }, "الملف متاح للمصرّح لهم فقط.") : null,
          hasFiles(r) ? el("ul", { class: "files" }, r.files.map(fileItem)) : null);
      })),
      el("div", { class: "records" }, window.RecordViews.forIndicator(ind.id)),
      ind.id === 5 ? formButton("إرسال شكوى أو مقترح", site.complaintUrl, "نموذج الشكاوى") : null,
      el("nav", { class: "pager", "aria-label": "المؤشر السابق والتالي" },
        prev ? el("a", { href: "#/i/" + prev.id }, "السابق: المؤشر " + pad(prev.id)) : el("span", {}),
        next ? el("a", { href: "#/i/" + next.id }, "التالي: المؤشر " + pad(next.id)) : el("span", {}))
    ].filter(Boolean);
  }

  function formButton(label, url, name) {
    return url
      ? el("p", {}, el("a", { class: "button", href: url, target: "_blank", rel: "noopener" }, label))
      : el("p", {}, el("button", { class: "button", disabled: "" }, label),
          el("br"), el("small", { class: "muted" }, "سيُفعّل " + name + " قريبًا."));
  }

  function stats() {
    return [el("section", { class: "intro" },
        el("h1", {}, "الإحصاءات السنوية"),
        el("p", { class: "muted" }, "تُحسب من السجلات المعتمدة المدخلة في الموقع.")),
      el("div", { class: "records" }, window.RecordViews.stats())];
  }

  function about() {
    return [el("div", { class: "about" },
      el("section", { class: "intro" },
        el("h1", {}, "عن القطاع"),
        el("p", {}, "يوثّق Green Impact إسهامات كلية الحاسبات والمعلومات في خدمة المجتمع وتنمية البيئة والاستدامة، وينظّم خططها وتقاريرها وأدلتها وفق تسعة مؤشرات.")),
      el("h2", {}, "كيف تُنشر الأدلة"),
      el("ol", {},
        el("li", {}, "يرسل صاحب الدليل الملف عبر نموذج الإرسال، مع رقم المتطلب."),
        el("li", {}, "يراجع المسؤول المحتوى والخصوصية، ويعيد الملف بملاحظة عند الحاجة."),
        el("li", {}, "يُنشر الملف المعتمد تحت متطلبه في هذا الموقع.")),
      el("h2", {}, "قبل الإرسال"),
      el("ul", {},
        el("li", {}, "احذف أرقام البطاقات والهواتف والشكاوى الفردية وردود الاستبيانات الخام."),
        el("li", {}, "قوائم الحضور تبقى في Drive ولا تُنشر."),
        el("li", {}, "تأكد من موافقة من يظهرون في الصور."),
        el("li", {}, "يُفضّل ملف PDF بحجم أقل من 10 ميجابايت.")),
      el("h2", {}, "إرسال دليل"),
      formButton("إرسال دليل", site.submitUrl, "نموذج الإرسال"),
      el("p", {}, el("small", { class: "muted" }, "يتطلب رفع الملفات تسجيل الدخول بحساب Google.")),
      el("h2", {}, "الشكاوى والمقترحات"),
      el("p", {}, "تصل الشكاوى إلى المسؤول بشكل خاص، ولا يُنشر منها إلا الأعداد والنسب."),
      formButton("إرسال شكوى أو مقترح", site.complaintUrl, "نموذج الشكاوى"))];
  }

  function notFound() {
    return [el("section", { class: "intro" },
      el("h1", {}, "الصفحة غير موجودة"),
      el("p", {}, el("a", { href: "#/" }, "العودة إلى المؤشرات")))];
  }

  var first = true;
  function route() {
    var hash = location.hash || "#/";
    // روابط داخل الصفحة مثل "انتقل إلى المحتوى" ليست مسارات.
    if (hash.indexOf("#/") !== 0) {
      if (first) { hash = "#/"; } else { return; }
    }
    var parts = hash.slice(2).split("/");
    var view, nav = "home", title = "خدمة المجتمع وتنمية البيئة", ind = null;

    if (parts[0] === "") {
      view = home();
    } else if (parts[0] === "about") {
      view = about(); nav = "about"; title = "عن القطاع";
    } else if (parts[0] === "stats") {
      view = stats(); nav = "stats"; title = "الإحصاءات";
    } else if (parts[0] === "i") {
      ind = site.indicators.filter(function (x) { return String(x.id) === parts[1]; })[0];
      view = ind ? indicator(ind) : notFound();
      title = ind ? ind.title : "الصفحة غير موجودة";
    } else {
      view = notFound(); title = "الصفحة غير موجودة";
    }

    document.body.classList.toggle("home", parts[0] === "");
    main.replaceChildren.apply(main, view);
    document.title = title + " | Green Impact";
    document.querySelectorAll("[data-nav]").forEach(function (a) {
      if (a.getAttribute("data-nav") === nav) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });

    var target = ind && parts[2] ? document.getElementById("r-" + parts[2]) : null;
    if (target) { target.scrollIntoView(); target.focus({ preventScroll: true }); }
    else if (!first) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
    first = false;
  }

  document.getElementById("draft").hidden = !site.draft;
  (site.logos || []).forEach(function (src) {
    document.getElementById("logos").append(el("img", { src: src, alt: "" }));
  });
  window.addEventListener("hashchange", route);
  route();
})();
