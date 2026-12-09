/* 선행 SUNHAENG — page logic: language, settings, captain AI, signature */
(function () {
  "use strict";
  var I18N = window.SUN_I18N || { LANGS: ["ko"], T: {}, NAMES: {} };
  var LANGS = I18N.LANGS, T = I18N.T;
  var KEY_LANG = "sun.lang", KEY_SOUND = "sun.sound";
  var lang = "ko", soundOn = true;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function t(k, l) {
    var row = T[k]; if (!row) return "";
    var i = LANGS.indexOf(l || lang);
    if (i < 0) i = 0;
    return row[i] != null ? row[i] : (row[0] || "");
  }

  /* ---------- language ---------- */
  function detect() {
    var saved = ls(KEY_LANG, "");
    if (saved && LANGS.indexOf(saved) > -1) return saved;
    var list = [];
    try { if (navigator.languages) list = Array.prototype.slice.call(navigator.languages); } catch (e) {}
    if (!list.length && navigator.language) list = [navigator.language];
    for (var i = 0; i < list.length; i++) {
      var v = String(list[i] || "").toLowerCase();
      if (v.indexOf("ko") === 0) return "ko";
      if (v.indexOf("ja") === 0) return "ja";
      if (v.indexOf("zh") === 0) return "zh";
      if (v.indexOf("es") === 0) return "es";
      if (v.indexOf("en") === 0) return "en";
    }
    return "en";
  }

  function setMeta() {
    var tag = t("brand.tagline");
    document.title = "선행 SUNHAENG — " + tag;
    var d = $('meta[name="description"]');
    if (d) d.setAttribute("content", t("hero.lead"));
    var o = $('meta[property="og:description"]');
    if (o) o.setAttribute("content", t("hero.lead"));
  }

  function applyLang(l) {
    lang = LANGS.indexOf(l) > -1 ? l : "en";
    document.documentElement.setAttribute("lang", lang === "zh" ? "zh-CN" : lang);
    $$("[data-i18n]").forEach(function (el) {
      var k = el.getAttribute("data-i18n");
      var v = t(k);
      if (!v) return;
      if (v) el.textContent = v;
    });
    $$("[data-i18n-ph]").forEach(function (el) {
      var v = t(el.getAttribute("data-i18n-ph"));
      if (v) el.setAttribute("placeholder", v);
    });
    var fab = $("#ccsFab");
    try { if (CCSGEN && CCSGEN.relabel) CCSGEN.relabel(); } catch (e) {}
    if (fab) {
      fab.textContent = "";
      var dot = document.createElement("span"); dot.className = "dot"; dot.setAttribute("aria-hidden", "true");
      fab.appendChild(dot);
      fab.appendChild(document.createTextNode(lang === "ko" ? "캡틴 AI" : "Captain AI"));
      fab.setAttribute("aria-label", t("ccs.title"));
    }
    setMeta();
    renderLangs();
    renderCcs();
  }

  function pickLang(l) {
    save(KEY_LANG, l);
    applyLang(l);
    toast(t("toast.lang"));
    sig("언어를 바꿨어요 / " + t("toast.lang"), "notice");
  }

  /* ---------- settings ---------- */
  var sheet = $("#setSheet");
  function renderLangs() {
    var box = $("#langList"); if (!box) return;
    box.innerHTML = "";
    LANGS.forEach(function (l) {
      var meta = (I18N.NAMES && I18N.NAMES[l]) || [l, l.toUpperCase()];
      var b = document.createElement("button");
      b.type = "button"; b.className = "sy-lang"; b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", l === lang ? "true" : "false");
      b.innerHTML = '<span class="nm">' + meta[0] + '<small>' + meta[1] + '</small></span>' +
        '<span class="tick"><svg viewBox="0 0 24 24"><path d="M4 12.5 9.5 18 20 6"/></svg></span>';
      b.addEventListener("click", function () { pickLang(l); });
      box.appendChild(b);
    });
    if (window.SIG) try { window.SIG.mount($("#setAlarm")); } catch (e) {}
  }
  function openSet() {
    sheet.classList.add("open");
    if (window.SIG) try { window.SIG.mount($("#setAlarm")); } catch (e) {}
    document.body.style.overflow = "hidden";
    var first = $(".sy-lang[aria-checked=true]", sheet); if (first) try { first.focus(); } catch (e) {}
  }
  function closeSet() {
    sheet.classList.remove("open");
    document.body.style.overflow = "";
  }
  var setOpen = $("#setOpen"); if (setOpen) setOpen.addEventListener("click", openSet);
  var ftrSet = $("#ftrSet"); if (ftrSet) ftrSet.addEventListener("click", function (e) { e.preventDefault(); openSet(); });
  $$("[data-close-set]").forEach(function (n) { n.addEventListener("click", closeSet); });

  /* 알림 소리는 SIG(시그니처 알람)가 관리한다 — 설정 패널의 알림 섹션에서 제어 */

  /* ---------- signature ---------- */
  var sigTimer = null;
  function chime(ev) {
    try { if (window.SIG) window.SIG.play(ev || "notice"); } catch (e) {}
  }
  function sig(msg, ev) {
    if (window.SIG) { window.SIG.react(ev || "notice", msg, "선행"); return; }
    var st = $("#sigStage"), tx = $("#sigText");
    if (!st) return;
    if (tx) tx.textContent = msg;
    st.classList.add("on");
    clearTimeout(sigTimer);
    sigTimer = setTimeout(function () { st.classList.remove("on"); }, 2000);
  }

  /* ---------- toast ---------- */
  var toastT = null;
  function toast(msg) {
    var n = $("#toast"); if (!n) return;
    n.textContent = msg; n.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(function () { n.classList.remove("on"); }, 2000);
  }

  /* ---------- project modal ---------- */
  var pm = $("#pm");
  $$(".proj-open").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.getAttribute("data-app"), name = b.getAttribute("data-name") || "";
      var nm = $("#pmName"), op = $("#pmOpen"), pk = $("#pmPickle");
      var WEB = {
        "8f86266a-c03a-44d6-8b1f-4d46371cfea6": "jjalpun",
        "eaf84b9e-c0ea-4aab-800c-eadc48a655c1": "gachion",
        "592f57fb-2807-4efd-9c8a-75df6fec6454": "worthweave",
        "be0ea17c-8164-4189-af7d-1e3e5749e23d": "seoromarket",
        "12232483-1764-49b4-a504-aace7f124f86": "thenus"
      };
      if (nm) nm.textContent = name;
      if (op) {
        op.href = WEB[id] ? "https://wewinjps.github.io/" + WEB[id] + "/" : "#projects";
        op.target = "_blank"; op.rel = "noopener";
        op.textContent = t("proj.open");
      }
      if (pk) {
        pk.href = "pickle://mini-app?id=" + id;
        pk.hidden = !/Pickle/i.test(navigator.userAgent || "");
      }
      pm.classList.add("open");
      document.body.style.overflow = "hidden";
      sig(name + " · " + t("proj.open"), "project");
    });
  });
  $$("[data-close-pm]").forEach(function (n) { n.addEventListener("click", function () { pm.classList.remove("open"); document.body.style.overflow = ""; }); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (pm && pm.classList.contains("open")) { pm.classList.remove("open"); document.body.style.overflow = ""; }
    if (sheet && sheet.classList.contains("open")) closeSet();
    if (ccsRoot && ccsRoot.classList.contains("ccs-open")) closeCcs();
  });

  /* ---------- copy address (select the text so it can be copied by hand) ---------- */
  var cp = $("#copyAddr");
  if (cp) cp.addEventListener("click", function () {
    var el = $("#addrUrl");
    var done = false;
    try {
      var range = document.createRange(); range.selectNodeContents(el);
      var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
      done = document.execCommand && document.execCommand("copy");
    } catch (e) {}
    toast(done ? t("addr.copied") : "https://wewinjps.github.io/sunhaeng/");
    sig(done ? t("addr.copied") : "wewinjps.github.io/sunhaeng", "copy");
  });

  /* ---------- captain AI ---------- */
  var ccsRoot = $("#ccsRoot"), ccsBody = $("#ccsBody"), ccsChips = $("#ccsChips"),
      ccsForm = $("#ccsForm"), ccsInput = $("#ccsInput");
  var ccsTab = "ai";
  var BAD = ["씨발", "시발", "ㅅㅂ", "개새끼", "병신", "좆", "지랄", "꺼져", "fuck", "shit", "bitch", "asshole"];
  var KB = [
    { a: "a1", k: ["회사", "어떤", "누구", "선행이란", "소개", "company", "what is", "about", "会社", "どんな", "公司", "什么", "empresa", "que es", "quien"] },
    { a: "a2", k: ["연결", "다섯", "앱", "프로젝트", "사업부", "connect", "five", "apps", "division", "つなが", "五つ", "连接", "应用", "conectan", "cinco", "aplicacion", "proyecto"] },
    { a: "a3", k: ["기부금", "기금", "쓰", "집행", "투명", "회계", "fund", "spent", "transparent", "寄付", "基金", "使われ", "捐款", "基金", "fondo", "gasta"] },
    { a: "a4", k: ["0원", "무료", "결제", "돈", "이체", "free", "payment", "pay", "cost", "0ウォン", "決済", "無料", "免费", "支付", "gratis", "pago", "paga", "precio", "coste", "누가"] },
    { a: "a5", k: ["제휴", "csr", "esg", "기업", "협업", "partnership", "corporate", "提携", "企業", "合作", "alianza", "empresa"] },
    { a: "a6", k: ["개인정보", "이름", "전화", "계좌", "privacy", "personal", "data", "個人情報", "个人信息", "datos", "privacidad"] },
    { a: "a7", k: ["기부금품법", "법", "등록", "영수증", "모금", "law", "receipt", "donation", "法律", "领収", "募金", "ley", "recibo"] },
    { a: "a8", k: ["주소", "홈페이지", "사이트", "도메인", "url", "address", "site", "domain", "アドレス", "サイト", "地址", "官网", "dirección", "sitio"] }
  ];
  function hasBad(s) {
    var v = String(s || "").toLowerCase();
    for (var i = 0; i < BAD.length; i++) if (v.indexOf(BAD[i]) > -1) return true;
    return false;
  }
  function maskBad(s) {
    var v = String(s || "");
    BAD.forEach(function (w) {
      try { v = v.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "＊＊"); } catch (e) {}
    });
    return v;
  }
/* ───────── CCSUX v1 · 캡틴 AI 고객센터 채팅 UX ─────────
   ① 점 깜빡임 + 진행률(%) 로딩  ② 주루룩 타이핑 출력  ③ 답변 첫 줄부터 읽는 스크롤 */
  var CCSUX = (function () {
    var CSS = [
      ".ccs-thk{display:inline-flex;align-items:center;gap:4px;height:14px;vertical-align:-2px}",
      ".ccs-thk i{display:block;width:6px;height:6px;border-radius:50%;background:currentColor;opacity:.24;animation:ccsThk 1.05s ease-in-out infinite}",
      ".ccs-thk i:nth-child(2){animation-delay:.16s}",
      ".ccs-thk i:nth-child(3){animation-delay:.32s}",
      "@keyframes ccsThk{0%,84%,100%{opacity:.2;transform:scale(.84)}42%{opacity:.95;transform:scale(1.08)}}",
      ".ccs-pct{margin-left:7px;font-size:11px;line-height:1;letter-spacing:.02em;font-variant-numeric:tabular-nums;opacity:.62}",
      ".ccs-typing::after{content:\"\";display:inline-block;width:2px;height:.92em;margin-left:2px;vertical-align:-2px;background:currentColor;opacity:.5;animation:ccsCaret .9s steps(1) infinite}",
      "@keyframes ccsCaret{0%,49%{opacity:.5}50%,100%{opacity:0}}",
      "@media(prefers-reduced-motion:reduce){.ccs-thk i{animation:none;opacity:.55}.ccs-typing::after{animation:none}}"
    ].join("");
    function inject() {
      if (document.getElementById("ccsUxCss")) return;
      var st = document.createElement("style");
      st.id = "ccsUxCss"; st.textContent = CSS;
      (document.head || document.documentElement).appendChild(st);
    }
    function calm() { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
    function raf(fn) { if (window.requestAnimationFrame) window.requestAnimationFrame(fn); else setTimeout(fn, 16); }
    /* 질문 바로 아래에 답변 첫 줄을 두는 스크롤 (질문은 최대 56px까지만 남긴다).
       답변이 길어지는 동안에도 그 첫 줄이 같은 자리에 머물도록 따라간다. 사용자가 직접 스크롤하면 손을 뗀다. */
    function apply(st) {
      var log = st && st.log;
      if (!log || st.off) return;
      try {
        var max = log.scrollHeight - log.clientHeight;
        if (max < 0) max = 0;
        var y = st.y > max ? max : st.y;
        if (y < 0) y = 0;
        log.scrollTop = y;
        st.own = log.scrollTop;
      } catch (e) {}
    }
    function anchorOf(el) {
      var sc = el;
      while (sc && sc.nodeType === 1) {
        if (sc.__ccsAnchor) return sc.__ccsAnchor;
        sc = sc.parentElement;
      }
      return null;
    }
    function place(log, node) {
      if (!log || !node || !log.clientHeight) return;
      try {
        var lr = log.getBoundingClientRect(), top = log.scrollTop;
        var prev = node.previousElementSibling;
        var target = top + (node.getBoundingClientRect().top - lr.top);
        if (prev) {
          var pr = prev.getBoundingClientRect();
          var keep = Math.min(pr.height, 56);
          target = top + (pr.bottom - lr.top) - keep;
        }
        if (target < 0) target = 0;
        var st = log.__ccsAnchor;
        if (!st) { st = log.__ccsAnchor = { bound: false }; }
        st.log = log; st.y = target; st.off = false; st.own = null;
        if (!st.bound) {
          st.bound = true;
          log.addEventListener("scroll", function () {
            var s = log.__ccsAnchor;
            if (!s || s.off) return;
            if (Math.abs(log.scrollTop - (s.own == null ? log.scrollTop : s.own)) > 2) s.off = true;
          });
        }
        apply(st);
      } catch (e) {}
    }
    function pinBottom(log) {
      if (!log) return;
      try {
        if (log.__ccsAnchor) log.__ccsAnchor.off = true;
        log.scrollTop = log.scrollHeight;
      } catch (e) {}
    }
    /* 점+% 로딩. stop(콜백)을 부르면 100%까지 채운 뒤 콜백을 실행한다. */
    function load(bub, minMs) {
      var t0 = Date.now(), pct = 0, timer = null, stopped = false, pctEl = null;
      if (bub) {
        bub.innerHTML = '<span class="ccs-thk" aria-hidden="true"><i></i><i></i><i></i></span><span class="ccs-pct">0%</span>';
        try { bub.setAttribute("aria-busy", "true"); } catch (e) {}
        pctEl = bub.querySelector(".ccs-pct");
      }
      if (!calm() && bub) {
        timer = setInterval(function () {
          pct = pct + Math.max(0.7, (92 - pct) * 0.14);
          if (pct > 92) pct = 92;
          if (pctEl) pctEl.textContent = Math.round(pct) + "%";
        }, 110);
      } else { pct = 92; if (pctEl) pctEl.textContent = "92%"; }
      return {
        stop: function (next) {
          if (stopped) return;
          stopped = true;
          var wait = Math.max(0, (minMs || 420) - (Date.now() - t0));
          setTimeout(function () {
            if (timer) clearInterval(timer);
            if (pctEl) { pctEl.textContent = "100%"; }
            setTimeout(function () {
              if (bub) { try { bub.removeAttribute("aria-busy"); } catch (e) {} }
              if (next) next();
            }, 130);
          }, wait);
        }
      };
    }
    function unitsOf(src) {
      return String(src == null ? "" : src).match(/<[^>]+>|&[#a-zA-Z0-9]+;|[\s\S]/g) || [];
    }
    /* 답변이 적히는 동안 말풍선 폭이 흔들리지 않도록 최종 폭을 미리 재 둔다 */
    function stabilize(el, content, isText) {
      try {
        if (!el || !el.getBoundingClientRect) return;
        if (isText) el.textContent = content; else el.innerHTML = content;
        var w = el.getBoundingClientRect().width;
        var cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
        var extra = 0;
        if (cs && cs.boxSizing !== "border-box") {
          extra = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0) +
                  (parseFloat(cs.borderLeftWidth) || 0) + (parseFloat(cs.borderRightWidth) || 0);
        }
        if (isText) el.textContent = ""; else el.innerHTML = "";
        w = Math.floor(w - extra);
        if (w > 0) el.style.minWidth = w + "px";
      } catch (e) {}
    }
    function run(el, render, frames, done) {
      var i = 0, n = frames.length, st = anchorOf(el);
      function step() {
        i++;
        if (i > n) i = n;
        render(frames.slice(0, i).join(""));
        if (st) apply(st);
        if (i < n) raf(step);
        else { try { el.classList.remove("ccs-typing"); } catch (e) {} if (done) done(); }
      }
      raf(step);
    }
    /* HTML 답변을 글 적듯 출력 */
    function typeInto(el, html, done) {
      if (!el) { if (done) done(); return; }
      var src = String(html == null ? "" : html);
      if (calm()) { el.innerHTML = src; if (done) done(); return; }
      var units = unitsOf(src), chars = 0;
      for (var k = 0; k < units.length; k++) if (units[k].charAt(0) !== "<") chars++;
      var target = Math.max(28, Math.min(95, Math.round(chars / 4)));
      var per = Math.max(1, Math.ceil(units.length / target));
      var frames = [];
      for (var j = 0; j < units.length; j += per) frames.push(units.slice(j, j + per).join(""));
      stabilize(el, src, false);
      try { el.classList.add("ccs-typing"); } catch (e) {}
      run(el, function (h) { el.innerHTML = h; }, frames, done);
    }
    /* 일반 텍스트 답변(줄바꿈 유지)을 글 적듯 출력 */
    function typeText(el, text, done) {
      if (!el) { if (done) done(); return; }
      var src = String(text == null ? "" : text);
      if (calm()) { el.textContent = src; if (done) done(); return; }
      var target = Math.max(28, Math.min(95, Math.round(src.length / 4)));
      var per = Math.max(1, Math.ceil(src.length / target));
      var frames = [];
      for (var j = 0; j < src.length; j += per) frames.push(src.slice(j, j + per));
      stabilize(el, src, true);
      try { el.classList.add("ccs-typing"); } catch (e) {}
      run(el, function (t) { el.textContent = t; }, frames, done);
    }
    inject();
    return { place: place, pinBottom: pinBottom, load: load, typeInto: typeInto, typeText: typeText, follow: function (el) { var st = anchorOf(el); if (st) apply(st); } };
  })();

  function chatAdd(who, html, cls) {
    var wrap = document.createElement("div");
    wrap.className = "ccs-msg " + (who === "me" ? "me" : "ai");
    var bub = document.createElement("div");
    bub.className = "ccs-bub" + (cls ? " " + cls : "");
    bub.innerHTML = html;
    wrap.appendChild(bub);
    ccsBody.appendChild(wrap);
    if (who === "me") CCSUX.pinBottom(ccsBody); else CCSUX.place(ccsBody, wrap);
    return bub;
  }
  function norm(s) {
    try { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
    catch (e) { return String(s || "").toLowerCase(); }
  }
  function answerFor(q) {
    var v = norm(q);
    var best = null, bestScore = 0;
    KB.forEach(function (row) {
      var s = 0;
      row.k.forEach(function (k) { if (k && v.indexOf(norm(k)) > -1) s += 1; });
      if (s > bestScore) { bestScore = s; best = row; }
    });
    return best && bestScore > 0 ? best.a : null;
  }
  function renderCcs() {
    if (!ccsBody) return;
    ccsBody.innerHTML = "";
    if (ccsTab === "ai") {
      ccsBody.appendChild(msgNode("ai", t("ccs.welcome") + '<span class="note">' + t("ccs.demoNote") + "</span>"));
      if (ccsChips) {
        ccsChips.innerHTML = "";
        for (var i = 1; i <= 6; i++) {
          var b = document.createElement("button");
          b.type = "button"; b.className = "ccs-chip"; b.textContent = t("ccs.chip" + i);
          b.addEventListener("click", function () {
            var q = this.textContent;
            ask(q);
          });
          ccsChips.appendChild(b);
        }
        ccsChips.hidden = false;
      }
      if (ccsForm) ccsForm.style.display = "";
    } else {
      if (ccsChips) { ccsChips.innerHTML = ""; ccsChips.hidden = true; }
      if (ccsForm) ccsForm.style.display = "none";
      var box = document.createElement("div");
      box.className = "ccs-feed";
      box.innerHTML = '<p><b>' + t("ccs.feedTitle") + "</b><br>" + t("ccs.feedD") + "</p>" +
        '<input id="ccsName" type="text" maxlength="40" placeholder="' + t("ccs.feedName") + '">' +
        '<textarea id="ccsText" maxlength="600" placeholder="' + t("ccs.feedPh") + '"></textarea>' +
        '<p class="ccs-err" id="ccsErr"></p>' +
        "<button type=\"button\" id=\"ccsSendVoice\">" + t("ccs.feedSend") + "</button>";
      ccsBody.appendChild(box);
      var send = $("#ccsSendVoice", box);
      send.addEventListener("click", function () {
        var txt = ($("#ccsText") || {}).value || "";
        var nm = ($("#ccsName") || {}).value || "";
        var err = $("#ccsErr");
        if (!txt.trim()) { err.textContent = t("ccs.empty"); err.classList.add("on"); return; }
        if (hasBad(txt) || hasBad(nm)) { err.textContent = t("ccs.banned"); err.classList.add("on"); return; }
        err.classList.remove("on");
        try {
          localStorage.setItem("sun.voice." + Date.now(), JSON.stringify({
            at: Date.now(), name: maskBad(nm).slice(0, 40), text: maskBad(txt).slice(0, 600), lang: lang
          }));
        } catch (e) {}
        box.innerHTML = '<p><b>' + t("ccs.feedOk") + "</b><br>" + t("ccs.demoNote") + "</p>";
        sig(t("ccs.feedOk"), "feedback");
      });
    }
  }
  function msgNode(who, html) {
    var wrap = document.createElement("div");
    wrap.className = "ccs-msg " + (who === "me" ? "me" : "ai");
    var bub = document.createElement("div");
    bub.className = "ccs-bub"; bub.innerHTML = html;
    wrap.appendChild(bub);
    return wrap;
  }
  function ask(q) {
    if (!q || !q.trim()) return;
    if (hasBad(q)) { CCSUX.typeInto(chatAdd("ai", ""), t("ccs.banned")); return; }
    chatAdd("me", escapeHtml(q));
    var key = answerFor(q);
    var bub = chatAdd("ai", "");
    var load = CCSUX.load(bub);
    load.stop(function () {
      CCSUX.typeInto(bub, key ? t("ccs." + key) : t("ccs.fallback"));
      sig(lang === "ko" ? "확인했어요" : "Got it", "answer");
    });
  }

  /* ═════════ CCSGEN v1 · 캡틴 AI 고객센터 2모드(앱 고객센터 ⇄ 일반 AI) ═════════
     · 탭 1(기본) = 이 앱의 고객센터 (기존 화면 100% 그대로)
     · 탭 2 = ✨ 일반 AI — 앱 주제와 무관한 일상·업무·번역·글쓰기·요약 질문
     · 답변 경로: 앱 서버(api/…) → 사용자 무료 키(Gemini·Groq, 이 기기에만) → 캡틴 AI 직접 전달(prompt:)
     · 로딩 점+% · 주루룩 타이핑 · 답변 첫 줄 스크롤은 CCSUX 를 그대로 쓴다. */
  var CCSGEN = (function () {
    var PK = "captain_gen_provider", KK = "captain_gen_key", EK = "captain_gen_endpoint";
    var HK = "captain_gen_last", CK = "captain_gen_log";
    var O = null, mode = "svc", view = null, logEl = null, chipEl = null, inEl = null, rows = [];
    var SYS = "당신은 한국어로 답하는 친절하고 정확한 AI 비서입니다. 일상·업무·번역·글쓰기·요약·설명 등 폭넓은 질문에 " +
      "군더더기 없이 답하세요. 모르는 것은 모른다고 말하고, 의료·법률·투자 같은 민감한 판단은 일반적인 정보로만 설명한 뒤 전문가 상담을 권하세요. " +
      "목록은 줄바꿈과 '- '로 정리하고, 답은 보통 6문장 안으로 씁니다.";
    var D = {
      ko: {
        chips: ["이 문장 영어로: 오늘 회의는 3시에 시작합니다", "월 50만 원 모으는 현실적인 방법 알려 줘",
                "면접 자기소개 30초 예시 써 줘", "긴 글 요약 잘하는 법 3가지"],
        ph: "무엇이든 물어보세요 — 번역·요약·글쓰기·일상",
        head: "일반 대화", body: "이 앱 주제와 상관없이 무엇이든 물어보세요. 번역·요약·글쓰기·아이디어·일상 질문 모두 됩니다.",
        note: "0원 원칙: 무료 키는 이 기기에만 저장되고, 넣지 않으면 캡틴 AI가 대신 답해요.",
        ask: "캡틴 AI에게 직접 묻기", keyBtn: "🔑 무료 AI 키", freeNote: "0원 · 키는 이 기기에만",
        help: "<b>여기서 바로 답하려면 무료 AI 키 하나만 있으면 돼요.</b> (0원)<br>"
          + "· 아래 <b>🔑 무료 AI 키</b> 를 눌러 Google Gemini 또는 Groq 무료 키를 붙여넣고 저장하세요. 키는 이 기기에만 남고 밖으로 나가지 않아요.<br>"
          + "· 키가 없어도 괜찮아요. <b>캡틴 AI에게 직접 묻기</b> 를 누르면 방금 적은 질문이 그대로 캡틴 AI에게 전달됩니다."
          + '<span class="ccs-gnote">※ 미니앱 안에서는 바깥 AI로 직접 나갈 수 없어, 앱 서버나 캡틴 AI 쪽으로 이어집니다.</span>',
        noKey: "안내: 무료 키 필요", failed: "답변 실패",
        kTitle: "무료 AI 키 연결 (0원)",
        kDesc: "Google Gemini 또는 Groq 무료 키를 넣으면 일반 질문에 바로 답해요. 키는 이 기기 브라우저에만 저장되고 앱 서버·캡틴에 저장되지 않습니다.",
        kLabel: "API 키", kSave: "저장", kClear: "삭제", kIssued: "발급",
        kEmpty: "아직 키가 없어요. 키 없이도 캡틴 AI에게 전달할 수 있습니다.",
        kSaved: "저장했어요. 이제 일반 AI 탭에 질문하면 바로 답합니다.",
        kNeed: "키를 입력해 주세요.", kCleared: "키를 지웠어요. 캡틴 AI에게 전달하는 방식은 그대로 됩니다.",
        stSaved: "저장됨"
      },
      en: {
        chips: ["Translate to English: The meeting starts at 3 today", "Realistic ways to save 500,000 won a month",
                "Write a 30-second interview self-introduction", "3 ways to summarize long texts well"],
        ph: "Ask anything — translate, summarize, write, everyday questions",
        head: "General chat", body: "Ask anything here, whatever this app is about. Translation, summaries, writing, ideas, everyday questions.",
        note: "Zero-cost rule: a free key stays on this device only. Without a key, Captain AI answers for you.",
        ask: "Ask Captain AI directly", keyBtn: "🔑 Free AI key", freeNote: "0 cost · key stays on this device",
        help: "<b>To answer right here, you only need one free AI key.</b> (0 cost)<br>"
          + "· Tap <b>🔑 Free AI key</b> below and paste a free Google Gemini or Groq key. The key stays on this device.<br>"
          + "· No key? Tap <b>Ask Captain AI directly</b> and the question you just typed is passed to Captain AI."
          + '<span class="ccs-gnote">※ Inside the mini-app the page cannot reach outside AI, so it goes through the app server or Captain AI.</span>',
        noKey: "note: free key needed", failed: "no answer",
        kTitle: "Connect a free AI key (0 cost)",
        kDesc: "With a free Google Gemini or Groq key, general questions are answered here. The key is kept only in this browser, never on the app server or Captain.",
        kLabel: "API key", kSave: "Save", kClear: "Delete", kIssued: "Get a key",
        kEmpty: "No key yet. You can still pass questions to Captain AI.",
        kSaved: "Saved. Ask in the general AI tab and it will answer right away.",
        kNeed: "Please enter a key.", kCleared: "Key deleted. Passing questions to Captain AI still works.",
        stSaved: "saved"
      }
    };

    function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
    function sv(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    function el(tag, cls, html) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (html != null) n.innerHTML = html;
      return n;
    }
    function esc(s) {
      return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    }
    function lang() { var l = O && O.getLang ? String(O.getLang() || "") : "ko"; return l === "ko" ? "ko" : "en"; }
    function S(k) { return D[lang()][k]; }
    /* 답변 텍스트 → 안전한 HTML (줄바꿈·굵게·코드만) */
    function rich(s) {
      var t = esc(s);
      t = t.replace(/\*\*([^*\n]+)\*\*/g, "<b>$1</b>");
      t = t.replace(/`([^`\n]+)`/g, "<code>$1</code>");
      t = t.replace(/\n/g, "<br>");
      return t;
    }
    /* 서버·모델이 준 문장에서 금칙 표현이 남지 않게 (앱이 scrub 을 주면 통과시킨다) */
    function clean(s) {
      var t = String(s == null ? "" : s);
      if (O && typeof O.scrub === "function") {
        try { var r = O.scrub(t); if (r != null) t = String(r); } catch (e) {}
      }
      return t;
    }

    var CSS = [
      "#ccsGenView{display:none;flex-direction:column;min-height:0;flex:1 1 auto;overflow:hidden}",
      "#ccsGenView.on{display:flex}",
      ".ccs-modes{display:flex;gap:5px;padding:8px 10px 7px;background:var(--ccs-card,var(--card,#fff));border-bottom:1px solid var(--ccs-line,var(--line,#E3DAC7));flex:0 0 auto}",
      ".ccs-modes button{flex:1 1 0;min-width:0;height:33px;border:1px solid var(--ccs-line,var(--line,#E3DAC7));background:var(--ccs-soft,var(--surface-2,var(--paper-2,#F7F3E9)));color:var(--ccs-ink,var(--ink,#14211B));border-radius:10px;font-family:inherit;font-size:11.5px;font-weight:800;line-height:1;cursor:pointer;margin:0;padding:0 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:-.01em}",
      ".ccs-modes button.on{background:var(--ccs-brand,var(--teal-d,var(--green,#123A2E)));color:var(--ccs-on,#fff);border-color:transparent;box-shadow:0 1px 3px rgba(0,0,0,.10)}",
      ".ccs-modes button:active{transform:translateY(1px)}",
      ".ccs-gm .ccs-tabs,.ccs-gm .ccs-view,.ccs-gm .ccs-chips,.ccs-gm .ccs-form,"
        + ".ccs-gm #ccsForm,.ccs-gm #ccsBody,.ccs-gm .ccs-inrow,.ccs-gm #ccsChips,.ccs-gm #ccsSettings{display:none!important}",
      ".ccs-genlog{flex:1 1 auto;overflow-y:auto;padding:14px 12px 6px;display:flex;flex-direction:column;gap:9px;min-height:96px;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}",
      ".ccs-genchips{display:flex;flex-wrap:wrap;gap:6px;padding:8px 12px 6px;flex:0 0 auto}",
      ".ccs-genchips:empty{display:none}",
      ".ccs-genchips button{border:1px solid var(--ccs-line,var(--line,#E3DAC7));background:var(--ccs-chip,var(--mint,#E8F0EA));color:var(--ccs-ink,var(--ink,#14211B));border-radius:999px;padding:6px 10px;font-family:inherit;font-size:11px;font-weight:700;cursor:pointer;line-height:1.25;max-width:100%;text-align:left;margin:0}",
      ".ccs-genform{display:flex;gap:6px;padding:8px 12px;border-top:1px solid var(--ccs-line,var(--line,#E3DAC7));background:var(--ccs-card,var(--card,#fff));flex:0 0 auto}",
      ".ccs-genform input{flex:1;min-width:0;border:1px solid var(--ccs-line,var(--line,#E3DAC7));background:var(--ccs-soft,var(--surface-2,#F7F3E9));color:var(--ccs-ink,var(--ink,#14211B));border-radius:11px;padding:9px 11px;font-family:inherit;font-size:12.5px;outline:none;margin:0;-webkit-appearance:none}",
      ".ccs-genform input:focus{border-color:var(--ccs-brand,var(--teal-d,#0A5B55))}",
      ".ccs-genform button{flex:0 0 auto;width:38px;height:36px;border:0;border-radius:11px;background:var(--ccs-brand,var(--teal-d,var(--green,#123A2E)));color:var(--ccs-on,#fff);font-size:15px;font-weight:800;cursor:pointer;margin:0;padding:0;line-height:1}",
      ".ccs-genfoot{display:flex;flex-wrap:wrap;align-items:center;gap:5px;padding:0 12px calc(9px + env(safe-area-inset-bottom));background:var(--ccs-card,var(--card,#fff));flex:0 0 auto;font-size:10.5px;color:var(--ccs-mut,var(--muted,#5B675F))}",
      ".ccs-genfoot a,.ccs-genfoot button{font-family:inherit;font-size:10.5px;color:var(--ccs-brand,var(--teal-d,#0A5B55));background:none;border:0;padding:2px 0;margin:0;cursor:pointer;text-decoration:underline;line-height:1.4}",
      ".ccs-genfoot span{opacity:.7}",
      ".ccs-genkey{display:none;padding:11px 12px;border-top:1px solid var(--ccs-line,var(--line,#E3DAC7));background:var(--ccs-card,var(--card,#fff));flex:0 0 auto;max-height:52vh;overflow-y:auto}",
      ".ccs-genkey.on{display:block}",
      ".ccs-genkey h4{margin:0 0 4px;font-size:12px;font-weight:800;color:var(--ccs-ink,var(--ink,#14211B))}",
      ".ccs-genkey p{margin:0 0 8px;font-size:10.7px;line-height:1.55;color:var(--ccs-mut,var(--muted,#5B675F))}",
      ".ccs-genprov{display:flex;gap:6px;margin:0 0 8px}",
      ".ccs-genprov button{flex:1;border:1px solid var(--ccs-line,var(--line,#E3DAC7));background:var(--ccs-soft,var(--surface-2,#F7F3E9));color:var(--ccs-ink,var(--ink,#14211B));border-radius:9px;padding:7px 6px;font-family:inherit;font-size:11px;font-weight:800;cursor:pointer;margin:0}",
      ".ccs-genprov button.on{background:var(--ccs-brand,var(--teal-d,#0A5B55));color:var(--ccs-on,#fff);border-color:transparent}",
      ".ccs-genkey label{display:block;font-size:10.5px;font-weight:800;color:var(--ccs-ink,var(--ink,#14211B));margin:0 0 3px}",
      ".ccs-genkey input{width:100%;border:1px solid var(--ccs-line,var(--line,#E3DAC7));border-radius:9px;padding:8px 9px;font-family:inherit;font-size:11.5px;background:var(--ccs-soft,var(--surface-2,#F7F3E9));color:var(--ccs-ink,var(--ink,#14211B));margin:0 0 8px;-webkit-appearance:none}",
      ".ccs-genacts{display:flex;gap:6px}",
      ".ccs-genacts button{flex:1;border:0;border-radius:9px;padding:8px 6px;font-family:inherit;font-size:11.5px;font-weight:800;cursor:pointer;margin:0}",
      ".ccs-genacts .s{background:var(--ccs-brand,var(--teal-d,#0A5B55));color:var(--ccs-on,#fff)}",
      ".ccs-genacts .c{background:var(--ccs-soft,var(--surface-2,#F7F3E9));color:var(--ccs-ink,var(--ink,#14211B));border:1px solid var(--ccs-line,var(--line,#E3DAC7))}",
      ".ccs-genstatus{margin-top:7px;font-size:10.5px;line-height:1.5;color:var(--ccs-mut,var(--muted,#5B675F))}",
      ".ccs-genmsg{display:flex;max-width:100%;flex:0 0 auto}",
      ".ccs-genmsg.me{justify-content:flex-end}",
      ".ccs-genbub{max-width:calc(100% - 6px);padding:9px 11px;border-radius:13px;font-size:12.4px;line-height:1.62;word-break:keep-all;overflow-wrap:anywhere;border:1px solid var(--ccs-line,var(--line,#E3DAC7));background:var(--ccs-soft,var(--surface-2,#F7F3E9));color:var(--ccs-ink,var(--ink,#14211B));border-bottom-left-radius:4px}",
      ".ccs-genmsg.me .ccs-genbub{background:var(--ccs-brand,var(--teal-d,var(--green,#123A2E)));color:var(--ccs-on,#fff);border-color:transparent;border-bottom-left-radius:13px;border-bottom-right-radius:4px}",
      ".ccs-genbub b{font-weight:800}",
      ".ccs-genbub code{font-family:ui-monospace,Menlo,monospace;font-size:11.5px;background:rgba(127,127,127,.18);border-radius:4px;padding:0 3px}",
      ".ccs-genbub .ccs-gnote{display:block;margin-top:7px;font-size:10.6px;color:var(--ccs-mut,var(--muted,#5B675F));line-height:1.5}",
      "@media(prefers-reduced-motion:reduce){.ccs-modes button:active{transform:none}}"
    ].join("");

    function inject() {
      if (document.getElementById("ccsGenCss")) return;
      var st = document.createElement("style");
      st.id = "ccsGenCss"; st.textContent = CSS;
      (document.head || document.documentElement).appendChild(st);
    }

    /* ── 대화 기록 (기기 저장 · 캡틴이 mini-app state 로 읽을 수 있다) ── */
    function saveLog() {
      var keep = rows.slice(-20);
      sv(CK, JSON.stringify(keep));
    }
    function row(who, html) {
      var r = el("div", "ccs-genmsg " + (who === "me" ? "me" : "ai"));
      var b = el("div", "ccs-genbub");
      if (who === "me") b.textContent = html; else b.innerHTML = html;
      r.appendChild(b);
      logEl.appendChild(r);
      if (who === "me") CCSUX.pinBottom(logEl); else CCSUX.place(logEl, r);
      return b;
    }
    function welcome() {
      if (rows.length) return;
      var html = "<b>" + esc(O.app) + " · " + esc(S("head")) + "</b><br>" + esc(S("body")) +
        '<span class="ccs-gnote">' + esc(S("note")) + "</span>";
      row("ai", html);
      rows.push({ role: "ai", text: O.app + " · " + S("head") + " — " + S("body") });
      saveLog();
    }
    function recap() {
      logEl.innerHTML = "";
      if (!rows.length) { welcome(); return; }
      if (rows.some(function (m) { return m.role === "me"; }) && chipEl) chipEl.style.display = "none";
      rows.forEach(function (m) {
        var r = el("div", "ccs-genmsg " + (m.role === "me" ? "me" : "ai"));
        var b = el("div", "ccs-genbub");
        if (m.role === "me") b.textContent = m.text; else b.innerHTML = rich(m.text);
        r.appendChild(b); logEl.appendChild(r);
      });
      CCSUX.pinBottom(logEl);
    }

    /* ── 무료 키 · 앱 서버로 실제 답 받기 ── */
    function askModel(q, done) {
      var ep = "";
      if (O && typeof O.endpoint === "function") { try { ep = String(O.endpoint() || "").trim(); } catch (e) { ep = ""; } }
      if (!ep) ep = String(ls(EK, "") || "").trim();
      var key = String(ls(KK, "") || "").trim();
      if (!key && O && typeof O.getKey === "function") { try { key = String(O.getKey() || "").trim(); } catch (e) {} }
      var prov = String(ls(PK, "") || "");
      if (!prov && O && typeof O.getProvider === "function") { try { prov = String(O.getProvider() || ""); } catch (e) {} }
      if (!prov) prov = "gemini";
      function ok(txt, who) { done(clean(txt), null, who || "AI"); }
      function bad(why) { done(null, why); }

      if (ep) {
        var body = { service: O.app, mode: "general", question: q, provider: prov, key: key };
        fetch(ep, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
          .then(function (x) {
            var d = x.d || {};
            var t = d.text || d.answer || d.reply || d.content;
            if (t) { ok(String(t), d.provider || "AI"); return; }
            bad((d && d.error) || "server");
          }).catch(function () { bad("server"); });
        return;
      }
      if (!key) { bad("nokey"); return; }
      if (prov === "groq" || /^gsk_/.test(key)) {
        fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile", temperature: 0.6, max_tokens: 1200,
            messages: [{ role: "system", content: SYS }, { role: "user", content: q }]
          })
        }).then(function (r) { return r.json(); }).then(function (d) {
          var t = d && d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content;
          if (t) { ok(t, "Groq"); return; }
          var e = d && d.error && (d.error.message || d.error);
          bad(e ? String(e).slice(0, 120) : "call");
        }).catch(function () { bad("net"); });
        return;
      }
      /* 무료 등급 모델명이 자주 바뀐다 — 최신 flash-lite 부터, 없으면 다음 모델로 */
      var GM = ["gemini-flash-lite-latest", "gemini-2.5-flash"];
      (function gem(i) {
        fetch("https://generativelanguage.googleapis.com/v1beta/models/" + GM[i] + ":generateContent?key=" + encodeURIComponent(key), {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: q }] }],
            systemInstruction: { parts: [{ text: SYS }] },
            generationConfig: { temperature: 0.6, maxOutputTokens: 1200 }
          })
        }).then(function (r) { return r.json(); }).then(function (d) {
          var t = "";
          try { (d.candidates[0].content.parts || []).forEach(function (p) { t += p.text || ""; }); } catch (e) {}
          if (t) { ok(t, "Gemini"); return; }
          var e = d && d.error && (d.error.message || d.error);
          var msg = e ? String(e) : "call";
          if (i + 1 < GM.length && /no longer available|not found|NOT_FOUND|404/i.test(msg)) { gem(i + 1); return; }
          bad(msg.slice(0, 120));
        }).catch(function () { bad("net"); });
      })(0);
    }

    function failHTML(why) {
      var ko = lang() === "ko";
      var tip = (why === "nokey") ? (ko ? "" :
          "You need a free AI key to answer here.")
        : (why === "net") ? (ko ? "네트워크가 막혀 있어요(미니앱은 바깥 AI로 직접 나갈 수 없습니다)." : "The network is blocked here (a mini-app cannot reach outside AI).")
        : (why === "call" || why === "server") ? (ko ? "AI가 잠시 응답하지 않았어요." : "The AI did not answer this time.")
        : (ko ? "AI 키를 확인해 주세요." : "Please check your AI key.");
      return "<b>" + (ko ? "답을 받지 못했어요." : "No answer came back.") + "</b> " + esc(tip) +
        "<br>· " + S("keyBtn") + (ko ? " 에서 키를 확인하거나" : " to check the key, or") +
        "<br>· " + S("ask") + (ko ? " 로 방금 질문을 그대로 보내 주세요." : " to pass this question along.") +
        '<span class="ccs-gnote">' + esc(String(why || "").slice(0, 90)) + "</span>";
    }

    function ask(text) {
      var useInput = (text == null);
      var q = String(useInput ? (inEl ? inEl.value : "") : text).trim();
      if (!q) return;
      if (useInput && inEl) inEl.value = "";
      row("me", q);
      rows.push({ role: "me", text: q });
      sv(HK, q);
      if (chipEl) chipEl.style.display = "none";
      var bub = row("ai", "");
      var load = CCSUX.load(bub);
      askModel(q, function (txt, why) {
        load.stop(function () {
          if (txt) {
            rows.push({ role: "ai", text: txt });
            CCSUX.typeText(bub, txt, function () { saveLog(); });
          } else if (why === "nokey") {
            bub.innerHTML = S("help");
            rows.push({ role: "ai", text: "(" + S("noKey") + ")" });
            saveLog();
          } else {
            bub.innerHTML = failHTML(why);
            rows.push({ role: "ai", text: "(" + S("failed") + ": " + why + ")" });
            saveLog();
          }
        });
      });
    }

    /* ── 무료 키 패널 ── */
    function keyPanel(host) {
      var box = el("div", "ccs-genkey");
      box.innerHTML =
        "<h4>" + S("kTitle") + "</h4><p>" + S("kDesc") + "</p>" +
        '<div class="ccs-genprov"><button type="button" data-prov="gemini" class="on">Google Gemini</button>' +
        '<button type="button" data-prov="groq">Groq</button></div>' +
        '<label for="ccsGenKeyIn">' + S("kLabel") + "</label>" +
        '<input id="ccsGenKeyIn" type="password" autocomplete="off" spellcheck="false" placeholder="AIza… / gsk_…">' +
        '<div class="ccs-genacts"><button type="button" class="s" data-act="save">' + S("kSave") + "</button>" +
        '<button type="button" class="c" data-act="clear">' + S("kClear") + "</button></div>" +
        '<div class="ccs-genstatus"></div>' +
        '<p style="margin-top:8px">' + S("kIssued") + ': <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener">Gemini</a> · ' +
        '<a href="https://console.groq.com/keys" target="_blank" rel="noopener">Groq</a></p>';
      host.appendChild(box);
      var st = box.querySelector(".ccs-genstatus");
      var kIn = box.querySelector("#ccsGenKeyIn");
      function paint() {
        var prov = ls(PK, "gemini");
        Array.prototype.forEach.call(box.querySelectorAll("[data-prov]"), function (b) {
          b.classList.toggle("on", b.getAttribute("data-prov") === prov);
        });
        kIn.value = ls(KK, "");
        st.textContent = ls(KK, "") ? (S("stSaved") + " · " + (prov === "groq" ? "Groq" : "Gemini")) : S("kEmpty");
      }
      Array.prototype.forEach.call(box.querySelectorAll("[data-prov]"), function (b) {
        b.addEventListener("click", function () { sv(PK, b.getAttribute("data-prov")); paint(); });
      });
      box.querySelector('[data-act="save"]').addEventListener("click", function () {
        var v = String(kIn.value || "").trim();
        if (!v) { st.textContent = S("kNeed"); return; }
        if (/^gsk_/.test(v)) sv(PK, "groq");
        else if (/^AIza/.test(v)) sv(PK, "gemini");
        sv(KK, v); paint(); st.textContent = S("kSaved");
      });
      box.querySelector('[data-act="clear"]').addEventListener("click", function () {
        sv(KK, ""); kIn.value = ""; paint(); st.textContent = S("kCleared");
      });
      paint();
      return box;
    }

    function build() {
      inject();
      var host = O.host;
      view = el("div", "");
      view.id = "ccsGenView";
      view.setAttribute("role", "tabpanel");
      view.setAttribute("aria-label", "General AI");
      logEl = el("div", "ccs-genlog");
      logEl.setAttribute("role", "log");
      logEl.setAttribute("aria-live", "polite");
      chipEl = el("div", "ccs-genchips");
      var form = el("form", "ccs-genform");
      form.autocomplete = "off";
      inEl = el("input", "");
      inEl.type = "text";
      inEl.maxLength = 600;
      inEl.id = "ccsGenInput";
      inEl.setAttribute("aria-label", "General AI question");
      inEl.setAttribute("enterkeyhint", "send");
      inEl.placeholder = S("ph");
      var send = el("button", "");
      send.type = "submit";
      send.setAttribute("aria-label", "Send");
      send.textContent = "↑";
      form.appendChild(inEl); form.appendChild(send);
      var foot = el("div", "ccs-genfoot");
      foot.innerHTML =
        '<a id="ccsGenPrompt" href="prompt:' + esc(O.app) + ' 일반 AI 탭 질문이에요. 앱에 저장된 마지막 질문과 대화를 확인해서 답해 주세요.">' + S("ask") + "</a>" +
        '<span>·</span><button type="button" id="ccsGenKeyBtn" aria-expanded="false">' + S("keyBtn") + "</button>" +
        '<span>·</span><span>' + S("freeNote") + "</span>";
      view.appendChild(logEl);
      view.appendChild(chipEl);
      view.appendChild(form);
      view.appendChild(foot);
      host.appendChild(view);
      var kpanel = keyPanel(view);

      S("chips").forEach(function (label) {
        var b = el("button", "");
        b.type = "button"; b.textContent = label;
        b.addEventListener("click", function () { ask(label); });
        chipEl.appendChild(b);
      });

      form.addEventListener("submit", function (e) { e.preventDefault(); ask(null); });
      var promptA = foot.querySelector("#ccsGenPrompt");
      if (promptA) promptA.addEventListener("click", function () {
        if (inEl && inEl.value.trim()) sv(HK, inEl.value.trim());
        saveLog();
      });
      foot.querySelector("#ccsGenKeyBtn").addEventListener("click", function () {
        var on = kpanel.classList.toggle("on");
        this.setAttribute("aria-expanded", on ? "true" : "false");
        if (on) { try { kpanel.querySelector("#ccsGenKeyIn").focus({ preventScroll: true }); } catch (e) {} }
      });

      try {
        var saved = JSON.parse(ls(CK, "[]"));
        if (Object.prototype.toString.call(saved) === "[object Array]") rows = saved.slice(-20);
      } catch (e) { rows = []; }
      logEl.innerHTML = "";
      if (rows.length) recap();
    }

    function setMode(m) {
      mode = (m === "gen") ? "gen" : "svc";
      if (O.bar) {
        Array.prototype.forEach.call(O.bar.querySelectorAll("[data-ccs-mode]"), function (b) {
          var on = b.getAttribute("data-ccs-mode") === mode;
          b.classList.toggle("on", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
      }
      if (O.panel) O.panel.classList.toggle("ccs-gm", mode === "gen");
      if (view) view.classList.toggle("on", mode === "gen");
      if (mode === "gen") {
        if (!rows.length) { logEl.innerHTML = ""; welcome(); }
        CCSUX.pinBottom(logEl);
        setTimeout(function () { try { inEl.focus({ preventScroll: true }); } catch (e) {} }, 70);
      }
    }

    /* O = {app, host, bar, getLang(), scrub(text)} */
    function init(o) {
      O = o || {};
      O.app = O.app || "캡틴 AI";
      O.host = O.host || document.querySelector("#ccsPanel");
      O.panel = o.panel || O.host;
      if (O.hideCss && !document.getElementById("ccsGenCss2")) {
        var st2 = document.createElement("style");
        st2.id = "ccsGenCss2"; st2.textContent = O.hideCss;
        (document.head || document.documentElement).appendChild(st2);
      }
      build();
      if (O.bar) {
        Array.prototype.forEach.call(O.bar.querySelectorAll("[data-ccs-mode]"), function (b) {
          b.addEventListener("click", function () { setMode(b.getAttribute("data-ccs-mode")); });
        });
      }
      setMode("svc");
    }

    /* 언어가 바뀌었을 때(다국어 앱) 화면 글자를 다시 그린다 */
    function relabel() {
      if (!O || !view || !view.parentNode) return;
      var wasGen = (mode === "gen");
      try { view.parentNode.removeChild(view); } catch (e) {}
      view = null; logEl = null; chipEl = null; inEl = null; rows = rows || [];
      build();
      setMode(wasGen ? "gen" : "svc");
    }

    return { init: init, relabel: relabel, mode: function () { return mode; }, setMode: setMode, ask: ask };
  })();

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  function openCcs() {
    if (!ccsBody) return;
    renderCcs();
    ccsRoot.classList.add("ccs-open");
    setTimeout(function () { if (ccsInput && ccsTab === "ai") try { ccsInput.focus(); } catch (e) {} }, 80);
  }
  function closeCcs() { ccsRoot.classList.remove("ccs-open"); }
  var fab = $("#ccsFab"); if (fab) fab.addEventListener("click", openCcs);
  var ccsClose = $("#ccsClose"); if (ccsClose) ccsClose.addEventListener("click", closeCcs);
  $$(".ccs-tab").forEach(function (b) {
    b.addEventListener("click", function () {
      ccsTab = b.getAttribute("data-tab");
      $$(".ccs-tab").forEach(function (x) {
        var on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-selected", on ? "true" : "false");
      });
      renderCcs();
    });
  });
  if (ccsForm) ccsForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = ccsInput.value.trim();
    if (!q) return;
    ccsInput.value = "";
    ask(q);
  });


  /* 2모드 초기화 — 탭1 앱 고객센터(기존 그대로) · 탭2 ✨ 일반 AI */
  CCSGEN.init({
    app: t("brand.name") || "선행 SUNHAENG",
    host: document.querySelector("#ccsPanel"),
    bar: document.querySelector("#ccsPanel .ccs-modes"),
    getLang: function () { return lang; }
  });

  /* ---------- boot ---------- */
  function boot() {
    applyLang(detect());
    renderLangs();
    var splash = $("#splash");
    if (splash) {
      var SP = {
        ko: ["서비스 준비 중…", "터치하여 바로 시작", "건너뛰기"],
        en: ["Preparing the service…", "Tap to start now", "Skip"],
        ja: ["サービスを準備中…", "タップですぐ開始", "スキップ"],
        zh: ["正在准备服务…", "轻触立即开始", "跳过"],
        es: ["Preparando el servicio…", "Toca para empezar", "Saltar"]
      };
      var sl = "en";
      try {
        var ll = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || "en"];
        for (var li = 0; li < ll.length; li++) {
          var lv = String(ll[li] || "").toLowerCase();
          if (lv.indexOf("ko") === 0) { sl = "ko"; break; }
          if (lv.indexOf("ja") === 0) { sl = "ja"; break; }
          if (lv.indexOf("zh") === 0) { sl = "zh"; break; }
          if (lv.indexOf("es") === 0) { sl = "es"; break; }
          if (lv.indexOf("en") === 0) { sl = "en"; break; }
        }
      } catch (e) {}
      var sr = SP[sl] || SP.en;
      var sst = splash.querySelector("[data-splash-status]"); if (sst) sst.textContent = sr[0];
      var skt = splash.querySelector("[data-splash-skip-t]"); if (skt) skt.textContent = sr[1];
      var skb = splash.querySelector("[data-splash-skip]"); if (skb) skb.setAttribute("aria-label", sr[2]);
      var gone = false;
      function hideSplash() { if (gone) return; gone = true; splash.classList.add("gone"); }
      setTimeout(hideSplash, 3800);
      splash.addEventListener("click", hideSplash);
      splash.addEventListener("touchstart", hideSplash, { passive: true });
      document.addEventListener("keydown", hideSplash, { once: true });
    }
    // reveal the whole page in a calm way
    requestAnimationFrame(function () { document.body.classList.add("ready"); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
