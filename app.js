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
