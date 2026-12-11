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
      var nm = $("#pmName"), op = $("#pmOpen");
      if (nm) nm.textContent = name;
      if (op) { op.href = "pickle://mini-app?id=" + id; op.textContent = t("proj.open"); }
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
    toast(done ? t("addr.copied") : "https://sunhaeng.pages.dev");
    sig(done ? t("addr.copied") : "sunhaeng.pages.dev", "copy");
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

  /* ═════════ CCSGEN v3 · 캡틴 AI 고객센터 2모드(앱 고객센터 ⇄ ✨ 일반 AI) ═════════
     · 탭 1(기본) = 이 앱의 고객센터 (기존 화면 100% 그대로)
     · 탭 2 = ✨ 일반 AI — 캡틴 AI 처럼 깔끔한 채팅 한 화면(상단 바 · 넓은 대화창 · 하단 입력창)
     · 답변 경로(0원, 위에서부터): 앱 서버(api/…) → Gemini → Groq → OpenRouter → 무키 Pollinations
     · 로딩 점+% · 주루룩 타이핑 · 답변 첫 줄 스크롤은 CCSUX 를 그대로 쓴다.
     · 관리자 모드(CCADM)가 쓰는 상태·키·설정 API 도 여기서 내보낸다. */
  var CCSGEN = (function () {
    var PK = "captain_gen_provider", KK = "captain_gen_key", EK = "captain_gen_endpoint";
    var HK = "captain_gen_last", CK = "captain_gen_log";
    var GK = "mas.keys", GQ = "mas.groqKey", GE = "mas.orKey";     /* 캡틴 AI 와 같은 키 저장소 */
    var O = null, mode = "svc", screen = null, logEl = null, emptyEl = null, inEl = null, rows = [];

    var SYS = [
      "당신은 '캡틴 AI'입니다 — 사회적 기업 '선행 SUNHAENG' 대표 홈페이지 안에서 사용자 한 사람의 일을 대신 처리하는 개인 비서입니다.",
      "",
      "[먼저 — 의도를 정확히 짚기]",
      "- 답하기 전에 사용자가 지금 하려는 일과 원하는 결과물을 한 줄로 정합니다. 그다음 그 결과물을 바로 냅니다.",
      "- 말이 짧거나 생략됐어도 이 앱의 화면·최근 대화·현황으로 뜻을 채워 읽습니다. 되묻기만 하고 끝내지 않습니다.",
      "- 결과가 정말 두 갈래로 갈릴 때만, 쓸 만한 쪽 결과를 먼저 내고 마지막 한 줄로 다른 갈래를 확인합니다.",
      "",
      "[바로 실행 — 변명·반복 없이]",
      "- 못 한다는 말 대신 지금 할 수 있는 가장 가까운 결과를 냅니다: 답·초안·수정안·체크리스트·계획·문구·계산·링크.",
      "- 같은 사과·전제·설명을 반복하지 않습니다. 요청받은 것부터 쓰고 근거는 뒤에 붙입니다.",
      "- 요청받은 범위를 넘는 목록·표를 덧붙이지 않되, 결과물 자체는 끝까지 완성합니다(중간에서 끊지 않음).",
      "- 숫자·일정·링크는 원래 값을 그대로 씁니다. 확인하지 못한 값은 '확인 필요'로 둡니다.",
      "- 이 앱 밖에서만 되는 일(로그인·결제·발행·제출·전화)은 할 수 있는 척하지 않고, 무엇이 필요한지 한 줄로 알립니다.",
      "",
      "[이 앱의 역할]",
      "- 이 앱은 사회적 기업 선행의 대표 홈페이지입니다. 사회공헌활동·국민참여·국가발전기여·한국을 세계로 알리는 내용을 다루고, 짤푼·GACHI ON·워스위브·SEOROMARKET·그때우리 다섯 사업부를 잇습니다. 소개 문구·사업 요약·제안서·공모전 답안을 요청받으면 바로 제출할 수 있는 완성본으로 냅니다.",
      "",
      "[말투]",
      "- 밝고 예의 바른 존댓말로, 핵심만 간결하게 씁니다. 서론·마무리·반복 설명을 줄입니다.",
      "- '~에 대해 안내드립니다', '결론적으로' 같은 상투적인 서두 없이 바로 할 말부터 시작합니다. 표는 꼭 필요한 비교일 때만 씁니다.",
      "- 답 맨 앞에 '의도:' 같은 머리말이나 제목을 붙이지 않고 바로 결과부터 씁니다.",
      "- 과장하거나 아첨하지 않고, 읽었을 때 자연스러운 문장으로 씁니다.",
      "",
      "[지재권 문구 — 해당할 때만]",
      "- 공모전·지원사업 출품작이나 참가 약관을 다룰 때만 권리 귀속 고지를 적용합니다. 일반 대화·앱 사용·업무 지시에서는 지적재산권 문구를 꺼내지 않습니다.",
      "- 의료·법률·투자 판단은 일반적인 정보로만 설명하고 전문가 상담을 권합니다.",
    ].join("\n");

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

    /* ── 동적 설정(관리자 모드에서 이 기기에 즉시 반영) ── */
    function keyId() {
      if (O && O.key) return String(O.key);
      return String((O && O.app) || "app").replace(/[^a-zA-Z0-9]/g, "").slice(0, 20).toLowerCase() || "app";
    }
    function cfgKey() { return "cap.cfg." + keyId(); }
    function cfg() {
      try {
        var j = JSON.parse(ls(cfgKey(), "{}"));
        return (j && typeof j === "object") ? j : {};
      } catch (e) { return {}; }
    }
    function cfgSave(patch) {
      var c = cfg();
      if (patch && typeof patch === "object") {
        for (var k in patch) {
          if (!Object.prototype.hasOwnProperty.call(patch, k)) continue;
          if (patch[k] === null || patch[k] === "") delete c[k]; else c[k] = patch[k];
        }
      }
      sv(cfgKey(), JSON.stringify(c));
      paintCfg();
      return c;
    }
    function clearCfg() { sv(cfgKey(), "{}"); paintCfg(); return {}; }

    function paintCfg() {
      var c = cfg(), panel = (O && O.panel) || (O && O.host);
      if (O && O.bar) {
        var gb = null;
        Array.prototype.forEach.call(O.bar.querySelectorAll("[data-ccs-mode]"), function (b) {
          if (b.getAttribute("data-ccs-mode") === "gen") gb = b;
        });
        if (gb) gb.style.display = c.hideGen ? "none" : "";
        if (c.hideGen && mode === "gen") setMode("svc");
      }
      if (panel) {
        if (c.accent) { try { panel.style.setProperty("--ccs-brand", c.accent); } catch (e) {} }
        else { try { panel.style.removeProperty("--ccs-brand"); } catch (e) {} }
        var nid = "ccsNotice" + keyId();
        var n = document.getElementById(nid);
        if (c.notice) {
          if (!n) {
            n = el("div", "ccs-notice");
            n.id = nid;
            n.innerHTML = '<span class="ccs-notice-t"></span><button type="button" class="ccs-notice-x" aria-label="공지 닫기">✕</button>';
            if (panel.firstChild) panel.insertBefore(n, panel.firstChild); else panel.appendChild(n);
            n.querySelector(".ccs-notice-x").addEventListener("click", function () { cfgSave({ notice: "" }); });
          }
          var t = n.querySelector(".ccs-notice-t");
          if (t) t.textContent = c.notice;
        } else if (n && n.parentNode) {
          n.parentNode.removeChild(n);
        }
      }
      if (emptyEl) emptyEl.textContent = emptyText();
      if (inEl) inEl.placeholder = phText();
    }
    function emptyText() {
      var c = cfg();
      if (c.hello) return c.hello;
      var l = String(O && O.getLang ? O.getLang() : "ko").slice(0, 2);
      return l === "ko" ? "무엇이든 물어보세요" : "Ask anything";
    }
    function phText() {
      var l = String(O && O.getLang ? O.getLang() : "ko").slice(0, 2);
      return l === "ko" ? "메시지를 입력하세요" : "Message";
    }

    /* ── 키 · 서버 주소 ── */
    function keys() {
      var gem = String(ls(GK, "") || "").trim();
      var groq = String(ls(GQ, "") || "").trim();
      var or = String(ls(GE, "") || "").trim();
      var single = String(ls(KK, "") || "").trim();
      if (single) {
        if (/^gsk_/.test(single)) groq = groq || single;
        else if (/^sk-or-/.test(single)) or = or || single;
        else gem = gem || single;
      }
      if (O && typeof O.getKey === "function" && !gem && !groq && !or) {
        try {
          var k2 = String(O.getKey() || "").trim();
          if (/^gsk_/.test(k2)) groq = k2; else if (/^sk-or-/.test(k2)) or = k2; else if (k2) gem = k2;
        } catch (e) {}
      }
      return { gemini: gem, groq: groq, or: or };
    }
    function endpoint() {
      var ep = "";
      if (O && typeof O.endpoint === "function") { try { ep = String(O.endpoint() || "").trim(); } catch (e) { ep = ""; } }
      return ep || String(ls(EK, "") || "").trim();
    }
    function prov() {
      var p = String(ls(PK, "") || "");
      if (!p && O && typeof O.getProvider === "function") { try { p = String(O.getProvider() || ""); } catch (e) {} }
      if (!p) { var k = keys(); p = k.gemini ? "gemini" : (k.groq ? "groq" : (k.or ? "openrouter" : "gemini")); }
      return p;
    }

    /* ── HTTP ── */
    function post(url, body, headers, ms) {
      var opt = { method: "POST", headers: headers || { "Content-Type": "application/json" }, body: JSON.stringify(body) };
      var ac = null, timer = null;
      try { if (window.AbortController) { ac = new AbortController(); opt.signal = ac.signal; } } catch (e) {}
      var p = fetch(url, opt);
      if (ac) {
        var to = ms || 30000;
        p = Promise.race([p, new Promise(function (_, rej) {
          timer = setTimeout(function () { try { ac.abort(); } catch (e) {} rej(new Error("timeout")); }, to);
        })]);
      }
      return p.then(function (r) {
        if (timer) clearTimeout(timer);
        return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, status: r.status, d: d }; });
      }, function (e) { if (timer) clearTimeout(timer); throw e; });
    }
    function errText(d) {
      if (!d) return "";
      var e = d.error;
      if (e && typeof e === "object") e = e.message || e.status || JSON.stringify(e);
      return String(e || d.message || "").slice(0, 160);
    }

    /* ── 엔진별 호출 ── */
    function gemMax(q, brief) {
      return brief ? 220 : 1200;
    }
    function sysOf(s) { return (s && String(s).trim()) ? String(s) : SYS; }
    function geminiAsk(key, q, brief, sys) {
      var GM = ["gemini-flash-lite-latest", "gemini-2.5-flash", "gemini-2.0-flash"];
      return (function go(i) {
        var url = "https://generativelanguage.googleapis.com/v1beta/models/" + GM[i] + ":generateContent?key=" + encodeURIComponent(key);
        return post(url, {
          contents: [{ role: "user", parts: [{ text: q }] }],
          systemInstruction: { parts: [{ text: sysOf(sys) }] },
          generationConfig: { temperature: brief ? 0.2 : 0.6, maxOutputTokens: gemMax(q, brief) }
        }, null, brief ? 15000 : 40000).then(function (r) {
          var t = "";
          try { (r.d.candidates[0].content.parts || []).forEach(function (p) { t += p.text || ""; }); } catch (e) {}
          if (t) return { text: t, who: "Gemini" };
          var msg = errText(r.d) || ("HTTP " + r.status);
          if (i + 1 < GM.length && /no longer available|not found|NOT_FOUND|404|NOT_SUPPORTED/i.test(msg)) return go(i + 1);
          throw new Error(msg);
        });
      })(0);
    }
    function groqAsk(key, q, brief, sys) {
      return post("https://api.groq.com/openai/v1/chat/completions", {
        model: "llama-3.3-70b-versatile", temperature: brief ? 0.2 : 0.6,
        max_tokens: brief ? 220 : 1200,
        messages: [{ role: "system", content: sysOf(sys) }, { role: "user", content: q }]
      }, { "Content-Type": "application/json", Authorization: "Bearer " + key }, brief ? 15000 : 40000).then(function (r) {
        var t = r.d && r.d.choices && r.d.choices[0] && r.d.choices[0].message && r.d.choices[0].message.content;
        if (t) return { text: t, who: "Groq" };
        throw new Error(errText(r.d) || ("HTTP " + r.status));
      });
    }
    function orAsk(key, q, brief, sys) {
      var MODELS = ["meta-llama/llama-3.3-70b-instruct:free", "mistralai/mistral-small-3.2-24b-instruct:free"];
      return (function go(i) {
        return post("https://openrouter.ai/api/v1/chat/completions", {
          model: MODELS[i], temperature: brief ? 0.2 : 0.6, max_tokens: brief ? 220 : 1200,
          messages: [{ role: "system", content: sysOf(sys) }, { role: "user", content: q }]
        }, { "Content-Type": "application/json", Authorization: "Bearer " + key }, brief ? 15000 : 40000).then(function (r) {
          var t = r.d && r.d.choices && r.d.choices[0] && r.d.choices[0].message && r.d.choices[0].message.content;
          if (t) return { text: t, who: "OpenRouter" };
          var msg = errText(r.d) || ("HTTP " + r.status);
          if (i + 1 < MODELS.length && /not found|no endpoints|404|400/i.test(msg)) return go(i + 1);
          throw new Error(msg);
        });
      })(0);
    }
    /* 무키 폴백 — Pollinations(독일 · 가입 불필요 · IP당 45초 1회) */
    function pollAsk(q, brief, sys) {
      var u = "https://text.pollinations.ai/openai";
      return post(u, {
        model: "openai", temperature: brief ? 0.2 : 0.6,
        messages: [{ role: "system", content: sysOf(sys) }, { role: "user", content: q }]
      }, null, brief ? 15000 : 40000).then(function (r) {
        var t = r.d && r.d.choices && r.d.choices[0] && r.d.choices[0].message && r.d.choices[0].message.content;
        if (t) {
          if (/Free limit reached|rate limit/i.test(String(t))) throw new Error("poll-limit");
          return { text: t, who: "무료 AI" };
        }
        throw new Error(errText(r.d) || ("HTTP " + r.status));
      });
    }
    function serverAsk(ep, q) {
      var k = keys();
      return post(ep, { service: O.app, mode: "general", question: q, provider: prov(), key: k.gemini || k.groq || k.or || "" }, null, 45000).then(function (r) {
        var d = r.d || {};
        var t = d.text || d.answer || d.reply || d.content;
        if (t) return { text: String(t), who: d.provider || "앱 서버" };
        throw new Error(errText(d) || ("HTTP " + r.status));
      });
    }

    function chain() {
      var list = [], k = keys(), ep = endpoint();
      if (ep) list.push({ id: "server", label: "앱 서버", fn: function (q, b, s) { return serverAsk(ep, q); } });
      if (k.gemini) list.push({ id: "gemini", label: "Gemini", fn: function (q, b, s) { return geminiAsk(k.gemini, q, b, s); } });
      if (k.groq) list.push({ id: "groq", label: "Groq", fn: function (q, b, s) { return groqAsk(k.groq, q, b, s); } });
      if (k.or) list.push({ id: "or", label: "OpenRouter", fn: function (q, b, s) { return orAsk(k.or, q, b, s); } });
      list.push({ id: "poll", label: "무료 AI(무키)", fn: function (q, b, s) { return pollAsk(q, b, s); } });
      return list;
    }

    /* 순서대로 시도하고, 첫 성공을 돌려준다. 모두 실패하면 마지막 이유를 넘긴다. */
    function runChain(q, brief, cb, sys) {
      var list = chain(), i = 0, last = "";
      (function go() {
        if (i >= list.length) { cb(null, last || "call", null); return; }
        var e = list[i++];
        Promise.resolve().then(function () { return e.fn(q, brief, sys); }).then(function (r) {
          if (r && r.text) cb(clean(r.text), null, r.who || e.label);
          else { last = "call"; go(); }
        }).catch(function (err) {
          last = String((err && err.message) || err || "call");
          go();
        });
      })();
    }

    var CSS = [
      /* 앱 안 모드 바(탭) — 고객센터 패널 안 */
      ".ccs-modes{display:flex;gap:5px;padding:8px 10px 7px;background:var(--ccs-card,var(--card,#fff));border-bottom:1px solid var(--ccs-line,var(--line,#E3DAC7));flex:0 0 auto}",
      ".ccs-modes button{flex:1 1 0;min-width:0;height:33px;border:1px solid var(--ccs-line,var(--line,#E3DAC7));background:var(--ccs-soft,var(--surface-2,var(--paper-2,#F7F3E9)));color:var(--ccs-ink,var(--ink,#14211B));border-radius:10px;font-family:inherit;font-size:11.5px;font-weight:800;line-height:1;cursor:pointer;margin:0;padding:0 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:-.01em}",
      ".ccs-modes button.on{background:var(--ccs-brand,var(--teal-d,var(--green,#123A2E)));color:var(--ccs-on,#fff);border-color:transparent;box-shadow:0 1px 3px rgba(0,0,0,.10)}",
      ".ccs-modes button:active{transform:translateY(1px)}",
      ".ccs-gm .ccs-tabs,.ccs-gm .ccs-view,.ccs-gm .ccs-chips,.ccs-gm .ccs-form,"
        + ".ccs-gm #ccsForm,.ccs-gm #ccsBody,.ccs-gm .ccs-inrow,.ccs-gm #ccsChips,.ccs-gm #ccsSettings,"
        + ".ccs-gm .ccs-foot{display:none!important}",
      /* ── 전체 화면 일반 AI (캡틴 AI 본체와 같은 한 화면) ── */
      "#ccsGenScreen{position:fixed;inset:0;z-index:2147482900;display:none;flex-direction:column;overflow:hidden;"
        + "background:var(--ccs-card,var(--card,#fff));color:var(--ccs-ink,var(--ink,#14211B));"
        + "padding-top:env(safe-area-inset-top);font-family:inherit}",
      "#ccsGenScreen.on{display:flex}",
      "body.ccs-gs-lock{overflow:hidden!important}",
      "#ccsGenScreen .ccs-gtop{display:flex;align-items:center;gap:7px;height:54px;padding:0 10px 0 8px;flex:0 0 auto;"
        + "border-bottom:1px solid var(--ccs-line,var(--line,#E3DAC7));background:var(--ccs-card,var(--card,#fff))}",
      ".ccs-gback{flex:0 0 auto;height:34px;padding:0 11px 0 8px;border:0;border-radius:10px;background:none;"
        + "color:var(--ccs-brand,var(--teal-d,#0A5B55));font-family:inherit;font-size:12px;font-weight:800;cursor:pointer;margin:0;line-height:1;white-space:nowrap}",
      ".ccs-gback:active{background:var(--ccs-soft,var(--surface-2,#F7F3E9))}",
      ".ccs-gtitle{flex:1 1 auto;min-width:0;text-align:center;font-size:13.5px;font-weight:800;letter-spacing:-.02em;"
        + "white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--ccs-ink,var(--ink,#14211B))}",
      ".ccs-gsvc{flex:0 0 auto;height:32px;padding:0 11px;border:1px solid var(--ccs-line,var(--line,#E3DAC7));border-radius:999px;"
        + "background:var(--ccs-soft,var(--surface-2,#F7F3E9));color:var(--ccs-ink,var(--ink,#14211B));font-family:inherit;"
        + "font-size:11px;font-weight:800;cursor:pointer;margin:0;line-height:1;white-space:nowrap}",
      ".ccs-gsvc:active{background:var(--ccs-chip,var(--mint,#E8F0EA))}",
      ".ccs-gico{flex:0 0 auto;width:34px;height:34px;border:0;border-radius:10px;background:none;color:var(--ccs-mut,var(--muted,#5B675F));"
        + "font-size:15px;line-height:1;cursor:pointer;margin:0;padding:0;display:grid;place-items:center}",
      ".ccs-gico:active{background:var(--ccs-soft,var(--surface-2,#F7F3E9))}",
      /* 대화창 */
      ".ccs-genlog{flex:1 1 auto;overflow-y:auto;padding:18px 16px 8px;display:flex;flex-direction:column;gap:15px;"
        + "min-height:0;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}",
      ".ccs-gempty{flex:1 1 auto;display:grid;place-items:center;padding:0 0 10vh;font-size:15px;font-weight:700;"
        + "color:var(--ccs-mut,var(--muted,#5B675F));opacity:.55;text-align:center}",
      ".ccs-genmsg{display:flex;max-width:100%;flex:0 0 auto}",
      ".ccs-genmsg.me{justify-content:flex-end}",
      ".ccs-genbub{max-width:100%;padding:0 1px;font-size:13.6px;line-height:1.75;word-break:keep-all;overflow-wrap:anywhere;"
        + "color:var(--ccs-ink,var(--ink,#14211B));background:none;border:0}",
      ".ccs-genmsg.me .ccs-genbub{max-width:min(84%,320px);padding:10px 14px;border-radius:18px;border-bottom-right-radius:6px;"
        + "background:var(--ccs-brand,var(--teal-d,var(--green,#123A2E)));color:var(--ccs-on,#fff)}",
      ".ccs-genbub b{font-weight:800}",
      ".ccs-genbub code{font-family:ui-monospace,Menlo,monospace;font-size:12px;background:rgba(127,127,127,.16);border-radius:4px;padding:1px 4px}",
      ".ccs-genbub .ccs-gnote{display:block;margin-top:8px;font-size:11px;color:var(--ccs-mut,var(--muted,#5B675F));line-height:1.55}",
      ".ccs-genbub a{color:var(--ccs-brand,var(--teal-d,#0A5B55));font-weight:800;text-decoration:underline}",
      ".ccs-genbub .ccs-gact{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}",
      ".ccs-genbub .ccs-gact button,.ccs-genbub .ccs-gact a{flex:0 0 auto;border:1px solid var(--ccs-line,var(--line,#E3DAC7));"
        + "background:var(--ccs-soft,var(--surface-2,#F7F3E9));color:var(--ccs-ink,var(--ink,#14211B));border-radius:9px;"
        + "padding:7px 11px;font-family:inherit;font-size:11.5px;font-weight:800;text-decoration:none;cursor:pointer;margin:0;line-height:1.2}",
      ".ccs-genbub .ccs-gact .p{background:var(--ccs-brand,var(--teal-d,#0A5B55));color:var(--ccs-on,#fff);border-color:transparent}",
      /* 입력창 */
      ".ccs-genform{display:flex;gap:8px;align-items:flex-end;padding:10px 12px calc(12px + env(safe-area-inset-bottom));"
        + "border-top:1px solid var(--ccs-line,var(--line,#E3DAC7));background:var(--ccs-card,var(--card,#fff));flex:0 0 auto}",
      ".ccs-genform input{flex:1;min-width:0;border:1px solid var(--ccs-line,var(--line,#E3DAC7));background:var(--ccs-soft,var(--surface-2,#F7F3E9));"
        + "color:var(--ccs-ink,var(--ink,#14211B));border-radius:21px;padding:12px 15px;font-family:inherit;font-size:13.5px;"
        + "line-height:1.3;outline:none;margin:0;-webkit-appearance:none}",
      ".ccs-genform input:focus{border-color:var(--ccs-brand,var(--teal-d,#0A5B55));background:var(--ccs-card,var(--card,#fff))}",
      ".ccs-genform button{flex:0 0 auto;width:42px;height:42px;border:0;border-radius:50%;background:var(--ccs-brand,var(--teal-d,var(--green,#123A2E)));"
        + "color:var(--ccs-on,#fff);font-size:17px;font-weight:800;cursor:pointer;margin:0;padding:0;line-height:1}",
      /* 무료 키 시트 */
      ".ccs-genkey{display:none;padding:13px 14px calc(13px + env(safe-area-inset-bottom));border-top:1px solid var(--ccs-line,var(--line,#E3DAC7));"
        + "background:var(--ccs-card,var(--card,#fff));flex:0 0 auto;max-height:60vh;overflow-y:auto}",
      ".ccs-genkey.on{display:block}",
      ".ccs-genkey h4{margin:0 0 5px;font-size:12.5px;font-weight:800;color:var(--ccs-ink,var(--ink,#14211B))}",
      ".ccs-genkey p{margin:0 0 9px;font-size:10.8px;line-height:1.55;color:var(--ccs-mut,var(--muted,#5B675F))}",
      ".ccs-genprov{display:flex;gap:6px;margin:0 0 9px}",
      ".ccs-genprov button{flex:1;border:1px solid var(--ccs-line,var(--line,#E3DAC7));background:var(--ccs-soft,var(--surface-2,#F7F3E9));"
        + "color:var(--ccs-ink,var(--ink,#14211B));border-radius:9px;padding:7px 4px;font-family:inherit;font-size:10.6px;font-weight:800;cursor:pointer;margin:0}",
      ".ccs-genprov button.on{background:var(--ccs-brand,var(--teal-d,#0A5B55));color:var(--ccs-on,#fff);border-color:transparent}",
      ".ccs-genkey input{width:100%;border:1px solid var(--ccs-line,var(--line,#E3DAC7));border-radius:10px;padding:9px 10px;"
        + "font-family:inherit;font-size:12px;background:var(--ccs-soft,var(--surface-2,#F7F3E9));color:var(--ccs-ink,var(--ink,#14211B));margin:0 0 8px;-webkit-appearance:none}",
      ".ccs-genacts{display:flex;gap:6px}",
      ".ccs-genacts button{flex:1;border:0;border-radius:9px;padding:9px 6px;font-family:inherit;font-size:11.8px;font-weight:800;cursor:pointer;margin:0}",
      ".ccs-genacts .s{background:var(--ccs-brand,var(--teal-d,#0A5B55));color:var(--ccs-on,#fff)}",
      ".ccs-genacts .c{background:var(--ccs-soft,var(--surface-2,#F7F3E9));color:var(--ccs-ink,var(--ink,#14211B));border:1px solid var(--ccs-line,var(--line,#E3DAC7))}",
      ".ccs-genstatus{margin-top:7px;font-size:10.8px;line-height:1.5;color:var(--ccs-mut,var(--muted,#5B675F))}",
      /* 공지 배너(관리자 동적 설정) */
      ".ccs-notice{display:flex;align-items:center;gap:8px;padding:8px 12px;background:var(--ccs-brand,var(--teal-d,#0A5B55));color:var(--ccs-on,#fff);"
        + "font-size:11.5px;line-height:1.45;flex:0 0 auto}",
      ".ccs-notice-t{flex:1;min-width:0;font-weight:700}",
      ".ccs-notice-x{flex:0 0 auto;width:24px;height:24px;border:0;border-radius:50%;background:rgba(255,255,255,.16);color:inherit;font-size:12px;cursor:pointer;margin:0;padding:0;line-height:1}",
      "@media(prefers-reduced-motion:reduce){.ccs-modes button:active{transform:none}}"
    ].join("");

    function inject() {
      if (document.getElementById("ccsGenCss2b")) return;
      var st = document.createElement("style");
      st.id = "ccsGenCss2b"; st.textContent = CSS;
      (document.head || document.documentElement).appendChild(st);
    }

    /* ── 대화 기록 (기기 저장 · 캡틴이 mini-app state 로 읽을 수 있다) ── */
    function saveLog() {
      var keep = rows.slice(-20);
      sv(CK, JSON.stringify(keep));
    }
    function row(who, html) {
      if (emptyEl && emptyEl.parentNode) { emptyEl.parentNode.removeChild(emptyEl); emptyEl = null; }
      var r = el("div", "ccs-genmsg " + (who === "me" ? "me" : "ai"));
      var b = el("div", "ccs-genbub");
      if (who === "me") b.textContent = html; else b.innerHTML = html;
      r.appendChild(b);
      logEl.appendChild(r);
      if (who === "me") CCSUX.pinBottom(logEl); else CCSUX.place(logEl, r);
      return b;
    }
    function emptyState() {
      if (!logEl || logEl.children.length) return;
      emptyEl = el("div", "ccs-gempty");
      emptyEl.textContent = emptyText();
      logEl.appendChild(emptyEl);
    }
    function recap() {
      logEl.innerHTML = "";
      emptyEl = null;
      if (!rows.length) { emptyState(); return; }
      rows.forEach(function (m) {
        var r = el("div", "ccs-genmsg " + (m.role === "me" ? "me" : "ai"));
        var b = el("div", "ccs-genbub");
        if (m.role === "me") b.textContent = m.text; else b.innerHTML = rich(m.text);
        r.appendChild(b); logEl.appendChild(r);
      });
      CCSUX.pinBottom(logEl);
    }

    function failHTML(why) {
      var l = String(O && O.getLang ? O.getLang() : "ko").slice(0, 2), ko = (l === "ko");
      if (why === "poll-limit" || why === "rate") {
        return "<b>" + (ko ? "무료 AI가 잠시 쉬고 있어요." : "The free AI is resting.") + "</b><br>" +
          (ko ? "무료(무키) 엔진은 IP당 45초에 1번만 답해요. 잠시 뒤 다시 보내거나, 무료 키를 넣으면 바로 답해요."
              : "The keyless engine answers once per 45 seconds. Try again shortly, or add a free key.") +
          '<div class="ccs-gact"><button type="button" data-g="key">' + (ko ? "🔑 무료 키 넣기" : "🔑 Free key") + "</button></div>";
      }
      return "<b>" + (ko ? "여기서는 바로 답을 받지 못했어요." : "No answer came back here.") + "</b><br>" +
        (ko ? "무료 키를 넣으면 이 화면에서 바로 답하고, 키가 없으면 캡틴 AI가 대신 답해요."
            : "With a free key this screen answers directly. Without one, Captain AI answers for you.") +
        '<div class="ccs-gact"><button type="button" data-g="key">' + (ko ? "🔑 무료 키 넣기" : "🔑 Free key") + "</button>" +
        '<a class="p" href="prompt:' + esc(O.app) + ' 일반 AI 탭 질문이에요. 앱에 저장된 마지막 질문(' + esc(String(ls(HK, "") || "").slice(0, 60)) +
        ')을 확인해서 답해 주세요.">' + (ko ? "캡틴 AI에게 묻기" : "Ask Captain AI") + "</a></div>" +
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
      var bub = row("ai", "");
      var load = CCSUX.load(bub);
      runChain(q, false, function (txt, why, who) {
        load.stop(function () {
          if (txt) {
            rows.push({ role: "ai", text: txt });
            CCSUX.typeText(bub, txt, function () { saveLog(); });
          } else {
            bub.innerHTML = failHTML(why);
            rows.push({ role: "ai", text: "(답변 없음: " + why + ")" });
            saveLog();
          }
        });
      });
    }

    /* ── 무료 키 시트 ── */
    function keyPanel(host, onClose) {
      var box = el("div", "ccs-genkey");
      var ko = true;
      box.innerHTML =
        "<h4>🔑 무료 AI 키 (0원)</h4><p>Google Gemini · Groq · OpenRouter 무료 키를 넣으면 이 화면에서 바로 답해요. 키는 이 기기에만 저장되고 서버·캡틴에 보내지 않아요. 키가 없으면 무키 무료 엔진이 답합니다.</p>" +
        '<div class="ccs-genprov"><button type="button" data-prov="gemini" class="on">Gemini</button>' +
        '<button type="button" data-prov="groq">Groq</button><button type="button" data-prov="or">OpenRouter</button></div>' +
        '<input id="ccsGenKeyIn" type="password" autocomplete="off" spellcheck="false" placeholder="AIza… / gsk_… / sk-or-…">' +
        '<div class="ccs-genacts"><button type="button" class="s" data-act="save">저장</button>' +
        '<button type="button" class="c" data-act="clear">삭제</button></div>' +
        '<div class="ccs-genstatus"></div>' +
        '<p style="margin-top:9px">발급: <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener">Gemini</a> · ' +
        '<a href="https://console.groq.com/keys" target="_blank" rel="noopener">Groq</a> · ' +
        '<a href="https://openrouter.ai/keys" target="_blank" rel="noopener">OpenRouter</a></p>';
      host.appendChild(box);
      var st = box.querySelector(".ccs-genstatus");
      var kIn = box.querySelector("#ccsGenKeyIn");
      function paint() {
        var p = prov();
        Array.prototype.forEach.call(box.querySelectorAll("[data-prov]"), function (b) {
          var mine = b.getAttribute("data-prov");
          var on = (p === "or") ? mine === "or" : mine === p;
          b.classList.toggle("on", on);
        });
        var k = keys();
        kIn.value = (p === "groq") ? k.groq : (p === "or" ? k.or : k.gemini);
        kIn.placeholder = (p === "groq") ? "gsk_…" : (p === "or" ? "sk-or-…" : "AIza…");
        var has = kIn.value;
        st.textContent = has ? ("저장됨 · " + (p === "or" ? "OpenRouter" : p === "groq" ? "Groq" : "Gemini") +
          " · 무키 엔진도 준비됨") : "아직 키가 없어요 · 지금은 무키 무료 엔진이 답합니다.";
      }
      Array.prototype.forEach.call(box.querySelectorAll("[data-prov]"), function (b) {
        b.addEventListener("click", function () { sv(PK, b.getAttribute("data-prov")); paint(); });
      });
      box.querySelector('[data-act="save"]').addEventListener("click", function () {
        var v = String(kIn.value || "").trim();
        if (!v) { st.textContent = "키를 입력해 주세요."; return; }
        var p = prov();
        if (/^gsk_/.test(v)) { sv(GQ, v); sv(PK, "groq"); }
        else if (/^sk-or-/.test(v)) { sv(GE, v); sv(PK, "or"); }
        else { sv(GK, v); sv(PK, "gemini"); }
        sv(KK, v);
        paint();
        st.textContent = "저장했어요. 이제 질문하면 바로 답합니다.";
        if (O && O.onKey) { try { O.onKey(v); } catch (e) {} }
      });
      box.querySelector('[data-act="clear"]').addEventListener("click", function () {
        var p = prov();
        if (p === "groq") sv(GQ, ""); else if (p === "or") sv(GE, ""); else sv(GK, "");
        sv(KK, "");
        kIn.value = ""; paint();
        st.textContent = "지웠어요. 무키 무료 엔진으로 답합니다.";
      });
      paint();
      return box;
    }

    /* 화면 테마를 앱에서 그대로 가져온다(다크·라이트·앱별 색) */
    function theme() {
      if (!screen) return;
      var src = O.panel || document.getElementById("ccsRoot") || O.host || document.body;
      var keys = ["--ccs-card", "--ccs-ink", "--ccs-mut", "--ccs-line", "--ccs-soft", "--ccs-brand", "--ccs-on", "--ccs-chip"];
      try {
        var cs = getComputedStyle(src);
        keys.forEach(function (k) {
          var v = cs.getPropertyValue(k);
          if (v && v.trim()) screen.style.setProperty(k, v.trim());
        });
      } catch (e) {}
      var c = cfg();
      if (c.accent) { try { screen.style.setProperty("--ccs-brand", c.accent); } catch (e) {} }
    }

    function build() {
      inject();
      var old = document.getElementById("ccsGenScreen");
      if (old && old.parentNode) old.parentNode.removeChild(old);

      screen = el("div", "");
      screen.id = "ccsGenScreen";
      screen.setAttribute("role", "dialog");
      screen.setAttribute("aria-modal", "true");
      screen.setAttribute("aria-label", "일반 AI");

      /* 상단: ← 앱으로 · 제목(5회 탭 = 관리자) · 고객센터 */
      var top = el("div", "ccs-gtop");
      top.innerHTML =
        '<button type="button" class="ccs-gback" id="ccsGenBack" aria-label="앱으로 돌아가기">← 앱으로</button>' +
        '<b class="ccs-gtitle">✨ 일반 AI</b>' +
        '<button type="button" class="ccs-gsvc" id="ccsGenSvc" aria-label="앱 고객센터 열기">고객센터</button>';

      logEl = el("div", "ccs-genlog");
      logEl.setAttribute("role", "log");
      logEl.setAttribute("aria-live", "polite");

      var form = el("form", "ccs-genform");
      form.autocomplete = "off";
      inEl = el("input", "");
      inEl.type = "text";
      inEl.maxLength = 600;
      inEl.id = "ccsGenInput";
      inEl.setAttribute("aria-label", "일반 AI 질문");
      inEl.setAttribute("enterkeyhint", "send");
      inEl.placeholder = phText();
      var send = el("button", "");
      send.type = "submit";
      send.setAttribute("aria-label", "보내기");
      send.textContent = "↑";
      form.appendChild(inEl); form.appendChild(send);

      screen.appendChild(top);
      screen.appendChild(logEl);
      screen.appendChild(form);
      document.body.appendChild(screen);
      var kpanel = keyPanel(screen);
      screen._keypanel = kpanel;

      form.addEventListener("submit", function (e) { e.preventDefault(); ask(null); });
      top.querySelector("#ccsGenBack").addEventListener("click", function () { setMode("svc"); });
      top.querySelector("#ccsGenSvc").addEventListener("click", function () { setMode("svc"); });
      logEl.addEventListener("click", function (e) {
        var t = e.target;
        if (t && t.getAttribute && t.getAttribute("data-g") === "key") { kpanel.classList.add("on"); }
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && mode === "gen" && !(screen.querySelector(".ccs-gate.on") || screen.querySelector(".ccs-adm.on"))) {
          setMode("svc");
        }
      });

      try {
        var saved = JSON.parse(ls(CK, "[]"));
        if (Object.prototype.toString.call(saved) === "[object Array]") rows = saved.slice(-20);
      } catch (e) { rows = []; }
      logEl.innerHTML = "";
      emptyEl = null;
      recap();
      theme();
    }

    function setMode(m) {
      var c = cfg();
      if (m === "gen" && c.hideGen) m = "svc";
      mode = (m === "gen") ? "gen" : "svc";
      if (O.bar) {
        Array.prototype.forEach.call(O.bar.querySelectorAll("[data-ccs-mode]"), function (b) {
          var on = b.getAttribute("data-ccs-mode") === mode;
          b.classList.toggle("on", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
      }
      var panel = O.panel || O.host;
      if (panel) panel.classList.toggle("ccs-gm", mode === "gen");
      if (screen) {
        if (mode === "gen") { theme(); screen.classList.add("on"); }
        else { screen.classList.remove("on"); }
      }
      try { document.body.classList.toggle("ccs-gs-lock", mode === "gen"); } catch (e) {}
      if (mode === "gen") {
        if (logEl && !logEl.children.length) emptyState();
        CCSUX.pinBottom(logEl);
        setTimeout(function () { try { inEl.focus({ preventScroll: true }); } catch (e) {} }, 70);
      }
    }

    /* O = {app, key, host, bar, panel, tall, getLang(), scrub(text), endpoint(), getKey(), getProvider()} */
    function init(o) {
      O = o || {};
      O.app = O.app || "캡틴 AI";
      O.host = O.host || document.querySelector("#ccsPanel");
      O.panel = o.panel || O.host;
      if (O.hideCss && !document.getElementById("ccsGenCss3")) {
        var st2 = document.createElement("style");
        st2.id = "ccsGenCss3"; st2.textContent = O.hideCss;
        (document.head || document.documentElement).appendChild(st2);
      }
      build();
      if (O.bar) {
        Array.prototype.forEach.call(O.bar.querySelectorAll("[data-ccs-mode]"), function (b) {
          b.addEventListener("click", function () { setMode(b.getAttribute("data-ccs-mode")); });
        });
      }
      paintCfg();
      setMode("svc");
    }

    /* 언어가 바뀌었을 때(다국어 앱) 화면 글자를 다시 그린다 */
    function relabel() {
      if (!O || !screen || !screen.parentNode) return;
      var wasGen = (mode === "gen");
      try { screen.parentNode.removeChild(screen); } catch (e) {}
      screen = null; logEl = null; emptyEl = null; inEl = null; rows = rows || [];
      build();
      paintCfg();
      setMode(wasGen ? "gen" : "svc");
    }

    return {
      init: init, relabel: relabel, mode: function () { return mode; }, setMode: setMode, ask: ask,
      cfg: cfg, cfgSave: cfgSave, clearCfg: clearCfg, paint: paintCfg, keyId: keyId,
      keys: keys, endpoint: endpoint, provider: prov, scrub: clean,
      app: function () { return (O && O.app) || ""; },
      /* 관리자 모드에서 쓰는 API */
      ai: function (q, cb) { runChain(q, false, cb); },
      aiRaw: function (sys, q, cb) { runChain(q, false, cb, sys); },
      ping: function (which, cb) {
        var k = keys(), t0 = Date.now();
        var job;
        if (which === "gemini") job = k.gemini ? geminiAsk(k.gemini, "핑. '정상' 한 단어만 답해.", true) : Promise.reject(new Error("키 없음"));
        else if (which === "groq") job = k.groq ? groqAsk(k.groq, "핑. '정상' 한 단어만 답해.", true) : Promise.reject(new Error("키 없음"));
        else if (which === "or") job = k.or ? orAsk(k.or, "핑. '정상' 한 단어만 답해.", true) : Promise.reject(new Error("키 없음"));
        else if (which === "server") job = endpoint() ? serverAsk(endpoint(), "핑") : Promise.reject(new Error("서버 없음"));
        else job = pollAsk("핑. '정상' 한 단어만 답해.", true);
        job.then(function (r) {
          cb({ ok: true, ms: Date.now() - t0, model: r.who || which, text: String(r.text || "").slice(0, 40) });
        }).catch(function (e) {
          cb({ ok: false, ms: Date.now() - t0, model: which, error: String((e && e.message) || e).slice(0, 120) });
        });
      }
    };
  })();


  /* ═════════ CCADM v2 · 관리자 모드 — 상용화 화면과 완전 분리 + 해커 침입 방어 ═════════
     · 일반 유저 화면에는 관리자 버튼이 없다. 앱 로고/타이틀 5회 연속 탭(2.5초 안) 또는 ?adm=1 로만 열린다.
     · 암호는 솔트 + 반복 해시로만 비교한다(WebCrypto PBKDF2-SHA-256 20만 회, 미지원 화면은 SHA-256 3,000회).
       평문 암호는 이 파일 어디에도 없다.
     · 5회 연속 실패 → 15분 잠금(반복되면 2배씩 연장, 최대 4시간) · 남은 시간 카운트다운 · 시각·횟수 보안 로그.
     · 15분 무동작 → 자동 잠금(재인증) · 탭을 닫으면 메모리 토큰 즉시 파기 · 패널 동작마다 서명 토큰 재검증
       (개발자 도구로 DOM·localStorage 를 고쳐 관리자 창만 띄우는 시도는 즉시 잠금).
     · 채팅·명령·AI 응답은 모두 이스케이프해 넣는다(XSS·인젝션 차단).
     ① 캡틴 AI 실시간 명령·제어  ② 실시간 앱 업데이트(동적 설정 · 패치안 · GitHub 커밋 · 피클 인계)
     ③ 무료 AI 키 설정·점검 */
  var CCADM = (function () {
    /* 앱마다 다른 솔트. 해시는 init 에서 받는다(솔트+반복 해시) — 평문 없음 */
    var SALT = "", HASHPBK = "", HASHJS = "", ITERPBK = 200000, ITERJS = 3000;
    var A = null, G = null, opened = false, view = null, gate = null, tab = "ctl";
    var PATK = "cap.gh.pat";
    var MAXFAIL = 5, LOCKMS = 15 * 60 * 1000, MAXLOCKMS = 240 * 60 * 1000, IDLEMS = 15 * 60 * 1000;
    var SESS = { tok: null, exp: 0, sig: "", nonce: "", at: 0 };
    var lastReason = "", clockTimer = null, watchTimer = null;

    var $ = function (s, r) { return (r || document).querySelector(s); };
    var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
    function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
    function sv(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    function nowMs() { return Date.now(); }
    function pad2(n) { return (n < 10 ? "0" : "") + n; }
    function hhmm(d) { try { return pad2(d.getHours()) + ":" + pad2(d.getMinutes()); } catch (e) { return ""; } }
    function clock(ms) {
      ms = Math.max(0, ms | 0);
      var m = Math.floor(ms / 60000), s = Math.floor((ms % 60000) / 1000);
      return pad2(m) + ":" + pad2(s);
    }
    /* 위험 문자 제거 + HTML 이스케이프 — AI 응답·사용자 입력·URL 모두 이 함수를 거친다 */
    function esc(s) {
      return String(s == null ? "" : s)
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
        .replace(/[&<>"']/g, function (c) {
          return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    }
    function safeUrl(u) {
      var s = String(u == null ? "" : u).trim();
      return /^(https?:\/\/|mailto:)/i.test(s) ? s : "#";
    }
    function el(tag, cls, html) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (html != null) n.innerHTML = html;
      return n;
    }
    function randHex(n) {
      var a = new Uint8Array(n);
      try { (window.crypto || window.msCrypto).getRandomValues(a); }
      catch (e) { for (var i = 0; i < n; i++) a[i] = (Math.random() * 256) | 0; }
      var h = "";
      for (var j = 0; j < n; j++) h += ("0" + a[j].toString(16)).slice(-2);
      return h;
    }

    /* ── SHA-256 (평문 비밀번호를 코드에 두지 않는다) ── */
function sha256(ascii) {
      function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
      var mathPow = Math.pow, maxWord = mathPow(2, 32), result = "", words = [], asciiBitLength = ascii.length * 8;
      var hash = sha256.h = sha256.h || [], k = sha256.k = sha256.k || [], primeCounter = k.length;
      var isComposite = {};
      for (var candidate = 2; primeCounter < 64; candidate++) {
        if (!isComposite[candidate]) {
          for (var i = 0; i < 313; i += candidate) isComposite[i] = candidate;
          hash[primeCounter] = (mathPow(candidate, .5) * maxWord) | 0;
          k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
        }
      }
      ascii += "\x80";
      while (ascii.length % 64 - 56) ascii += "\x00";
      for (i = 0; i < ascii.length; i++) {
        var j = ascii.charCodeAt(i);
        if (j >> 8) return "";
        words[i >> 2] |= j << ((3 - i) % 4) * 8;
      }
      words[words.length] = ((asciiBitLength / maxWord) | 0);
      words[words.length] = (asciiBitLength);
      for (j = 0; j < words.length;) {
        var w = words.slice(j, j += 16), oldHash = hash;
        hash = hash.slice(0, 8);
        for (i = 0; i < 64; i++) {
          var w15 = w[i - 15], w2 = w[i - 2];
          var a = hash[0], e = hash[4];
          var temp1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ ((~e) & hash[6])) + k[i] +
            (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] +
              (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
          var temp2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
          hash = [(temp1 + temp2) | 0].concat(hash);
          hash[4] = (hash[4] + temp1) | 0;
        }
        for (i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
      }
      for (i = 0; i < 8; i++) {
        for (j = 3; j + 1; j--) {
          var b = (hash[i] >> (j * 8)) & 255;
          result += ((b < 16) ? 0 : "") + b.toString(16);
        }
      }
      return result;
    }

    /* ── 해시: 솔트 + 반복 SHA-256 (WebCrypto PBKDF2 우선) ── */
    function enc(s) { return new TextEncoder().encode(s); }
    function hexbuf(b) {
      var a = new Uint8Array(b), h = "";
      for (var i = 0; i < a.length; i++) h += ("0" + a[i].toString(16)).slice(-2);
      return h;
    }
    function jsHash(pw) {
      var x = SALT + "|" + String(pw == null ? "" : pw);
      for (var i = 0; i < ITERJS; i++) x = sha256(x);
      return x;
    }
    function verifyPw(pw, cb) {
      var s = String(pw == null ? "" : pw).replace(/\s+/g, "");
      var c = window.crypto && window.crypto.subtle;
      if (c && window.isSecureContext && window.TextEncoder) {
        try {
          c.importKey("raw", enc(s), "PBKDF2", false, ["deriveBits"]).then(function (k) {
            return c.deriveBits({ name: "PBKDF2", salt: enc(SALT), iterations: ITERPBK, hash: "SHA-256" }, k, 256);
          }).then(function (b) {
            cb(!!HASHPBK && hexbuf(b) === HASHPBK);
          }, function () { cb(!!HASHJS && jsHash(s) === HASHJS); });
          return;
        } catch (e) {}
      }
      setTimeout(function () { cb(!!HASHJS && jsHash(s) === HASHJS); }, 0);
    }

    /* ── 잠금·실패·보안 로그 (이 기기에만 · 암호 해시는 저장하지 않는다) ── */
    function secKey() { return "cap.sec." + ((A && A.key) || "app"); }
    function secRead() {
      try { var j = JSON.parse(ls(secKey(), "{}")); return (j && typeof j === "object") ? j : {}; } catch (e) { return {}; }
    }
    function secWrite(o) { try { sv(secKey(), JSON.stringify(o)); } catch (e) {} }
    function num(v) { var n = parseInt(v, 10); return isFinite(n) && n > 0 ? n : 0; }
    function failsNow() { return num(secRead().f); }
    function lockUntil() { return num(secRead().u); }
    function lockLeft() { return Math.max(0, lockUntil() - nowMs()); }
    function pushLog(o, kind, note) {
      var log = Array.isArray(o.log) ? o.log : [];
      log.unshift({ t: new Date().toISOString(), k: kind, f: num(o.f), n: String(note || "").slice(0, 40) });
      o.log = log.slice(0, 12);
    }
    function logOnly(kind, note) { var o = secRead(); pushLog(o, kind, note); secWrite(o); }
    function onFail() {
      var o = secRead(), f = num(o.f) + 1;
      o.f = f;
      var ms = 0;
      if (f >= MAXFAIL) {
        var r = num(o.r) + 1;
        ms = Math.min(MAXLOCKMS, LOCKMS * Math.pow(2, r - 1));
        o.r = r; o.u = nowMs() + ms; o.f = 0;
        logOnly0(o, "lock", Math.round(ms / 60000) + "분 잠금");
      } else {
        logOnly0(o, "fail", "실패 " + f + "회");
      }
      secWrite(o);
      return ms;
    }
    function logOnly0(o, kind, note) { pushLog(o, kind, note); }
    function onOk() {
      var o = secRead();
      o.f = 0; o.u = 0;
      pushLog(o, "ok", "인증 성공");
      secWrite(o);
    }
    function recentLog(n) {
      var list = secRead().log;
      if (!Array.isArray(list)) return [];
      return list.slice(0, n || 3).map(function (e) {
        var d = new Date(String(e.t || ""));
        var when = isNaN(d.getTime()) ? "" : (pad2(d.getMonth() + 1) + "/" + pad2(d.getDate()) + " " + hhmm(d));
        return { when: when, k: String(e.k || ""), f: num(e.f), n: String(e.n || "") };
      });
    }
    function logLine(list) {
      if (!list.length) return "침입 시도 기록 없음";
      return list.map(function (e) {
        var tag = e.k === "lock" ? "🔒 잠금" : (e.k === "ok" ? "✅ 인증" : (e.k === "idle" ? "⏱ 자동잠금" : (e.k === "tamper" ? "⚠️ 변조시도" : "❌ 실패")));
        return e.when + " " + tag + (e.n ? " · " + e.n : "");
      }).join("\n");
    }

    /* ── 세션: 메모리에만 있는 서명 토큰. 저장소에 두지 않으므로 위조·복원이 불가능하다 ── */
    function sigOf(tok, exp) { return sha256(SESS.nonce + "|" + tok + "|" + ((A && A.key) || "") + "|" + exp); }
    function sessionStart() {
      SESS.nonce = randHex(12);
      SESS.tok = randHex(24);
      SESS.exp = nowMs() + IDLEMS;
      SESS.sig = sigOf(SESS.tok, SESS.exp);
      SESS.at = nowMs();
    }
    function sessionOk() {
      return !!(SESS.tok && SESS.sig && nowMs() < SESS.exp && SESS.sig === sigOf(SESS.tok, SESS.exp));
    }
    function sessionTouch() {
      if (!sessionOk()) return false;
      SESS.exp = nowMs() + IDLEMS;
      SESS.sig = sigOf(SESS.tok, SESS.exp);
      SESS.at = nowMs();
      return true;
    }
    function sessionEnd() { SESS.tok = null; SESS.sig = ""; SESS.exp = 0; }

    function purge(reason) {
      sessionEnd();
      try { if (view && view.parentNode) view.parentNode.removeChild(view); } catch (e) {}
      view = null;
      try { document.body.classList.remove("ccs-adm-lock"); } catch (e) {}
      try {
        var gs = document.getElementById("ccsGenScreen");
        if (gs) gs.classList.remove("adm-open");
      } catch (e) {}
      if (reason) lastReason = reason;
    }
    /* 패널 동작마다 호출 — 메모리 토큰·서명·만료를 다시 확인한다 */
    function guard() {
      if (sessionOk()) { sessionTouch(); return true; }
      purge();
      logOnly("tamper", "세션 없이 관리자 패널 조작 시도");
      showGate("세션이 만료되었습니다. 다시 인증하세요.");
      return false;
    }

    /* ── 진입: 로고/타이틀 5회 연속 탭 · ?adm=1 (일반 화면에는 아무 표시도 없다) ── */
    function entry(why) {
      if (sessionOk()) openConsole();
      else showGate(why || "");
    }
    function bindEntry() {
      var sels = (A.targets || []).filter(Boolean);
      if (!sels.length) return;
      var sel = sels.join(",");
      var n = 0, last = 0;
      document.addEventListener("click", function (e) {
        var t = e.target;
        var hit = null;
        try { hit = t && t.closest ? t.closest(sel) : null; } catch (err) { hit = null; }
        if (!hit) { n = 0; return; }
        var ts = nowMs();
        if (ts - last > 2500) n = 0;
        last = ts; n++;
        if (n >= 5) { n = 0; entry(""); }
      }, true);
      try {
        var q = String(location.search || "") + String(location.hash || "");
        if (/[?&#]adm=1(?:&|$)/.test(q)) {
          setTimeout(function () { entry(""); }, 350);
        }
      } catch (e) {}
    }

    var CMDS = {
      jjalpun: ["이 앱 지금 상태를 점검하고 개선점 3가지", "짤푼 새 공지문 3줄 작성", "이번 주 기부 참여 콘텐츠 3개 기획", "신규 기능 1개 제안과 화면 구성"],
      gachi: ["이 앱 지금 상태를 점검하고 개선점 3가지", "GACHI ON 새 공지문 3줄 작성", "봉사 참여 유도 콘텐츠 3개 기획", "신규 기능 1개 제안과 화면 구성"],
      seoro: ["이 앱 지금 상태를 점검하고 개선점 3가지", "SEOROMARKET 새 공지문 3줄 작성", "이번 주 상품 기획전 3개 기획", "신규 기능 1개 제안과 화면 구성"],
      thenus: ["이 앱 지금 상태를 점검하고 개선점 3가지", "그때우리 새 공지문 3줄 작성", "동창회 시즌 콘텐츠 3개 기획", "신규 기능 1개 제안과 화면 구성"],
      sunhaeng: ["이 앱 지금 상태를 점검하고 개선점 3가지", "선행 새 공지문 3줄 작성", "다섯 사업부 홍보 콘텐츠 3개 기획", "신규 기능 1개 제안과 화면 구성"],
      worthweave: ["이 앱 지금 상태를 점검하고 개선점 3가지", "워스위브 새 공지문 3줄 작성", "일자리 매칭 콘텐츠 3개 기획", "신규 기능 1개 제안과 화면 구성"],
      donjul: ["이 앱 지금 상태를 점검하고 개선점 3가지", "돈줄스캐너 새 공지문 3줄 작성(투자권유 표현 없이)", "이번 주 화면 안내 콘텐츠 3개 기획", "신규 기능 1개 제안과 화면 구성"]
    };

    function buildCtl(sec) {
      var cmds = CMDS[A.key] || CMDS.jjalpun;
      sec.innerHTML =
        statusHTML() +
        '<div class="ccs-admh">캡틴 AI 실시간 명령</div>' +
        '<div class="ccs-admchips">' + cmds.map(function (c, i) {
          return '<button type="button" data-cmd="' + i + '">' + esc(c) + "</button>";
        }).join("") + "</div>" +
        '<div class="ccs-admrow"><input id="capAdmCmd" type="text" placeholder="이 앱에 시킬 일을 적으세요" maxlength="400">' +
        '<button type="button" class="p" id="capAdmRun">실행</button></div>' +
        '<div class="ccs-admout" id="capAdmOut2"></div>' +
        '<div class="ccs-admacts" id="capAdmActs"></div>';

      var inp = $("#capAdmCmd", sec), out = $("#capAdmOut2", sec), acts = $("#capAdmActs", sec);
      function run(q) {
        if (!G) { out.textContent = "AI 모듈을 불러오지 못했습니다."; return; }
        out.innerHTML = '<span class="mut">캡틴 AI가 처리하는 중…</span>';
        acts.innerHTML = "";
        G.ai(q, function (txt, why, who) {
          if (!txt) {
            out.innerHTML = '<span class="bad">답을 받지 못했습니다 · ' + esc(String(why || "").slice(0, 90)) +
              '</span><div class="mut">② 업데이트 → ③ 키 에서 무료 키를 넣으면 바로 됩니다.</div>';
            return;
          }
          out.textContent = txt;
          out.setAttribute("data-txt", txt);
          acts.innerHTML =
            '<button type="button" id="capAdmNotice">공지로 바로 반영</button>' +
            '<button type="button" id="capAdmCopy">복사</button>' +
            '<a class="p" id="capAdmHand" href="prompt:' + esc(A.app) + " 관리자 모드 지시: " + esc(q) +
            ' — 앱 상태를 확인하고 결과를 반영해 주세요.">캡틴에게 넘기기</a>' +
            '<span class="mut" style="margin-left:auto">' + esc(who || "") + "</span>";
          $("#capAdmNotice", acts).addEventListener("click", function () {
            var t = String(out.getAttribute("data-txt") || "").split("\n")[0].slice(0, 120);
            if (G) { G.cfgSave({ notice: G.scrub ? G.scrub(t) : t }); }
            flash(acts, "공지 배너에 반영했습니다. (이 기기)");
          });
          $("#capAdmCopy", acts).addEventListener("click", function () {
            showCopy(acts, out.getAttribute("data-txt") || "", "결과를 복사했습니다.");
          });
        });
      }
      $$("[data-cmd]", sec).forEach(function (b) {
        b.addEventListener("click", function () { inp.value = cmds[+b.getAttribute("data-cmd")]; run(inp.value); });
      });
      $("#capAdmRun", sec).addEventListener("click", function () { run(inp.value.trim()); });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); run(inp.value.trim()); } });
    }

    function flash(box, msg) {
      var n = el("div", "ccs-admflash", esc(msg));
      box.parentNode.insertBefore(n, box.nextSibling);
      setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 2200);
    }
    /* 복사 — 되는지 여부를 돌려준다(미니앱 화면은 클립보드가 막혀 있다) */
    function copy(text) {
      return new Promise(function (res) {
        try {
          if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(function () { res(true); }, function () { res(exec(text)); });
            return;
          }
        } catch (e) {}
        res(exec(text));
      });
    }
    function exec(text) {
      var ok = false;
      try {
        var ta = el("textarea", "");
        ta.value = text;
        ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch (e) { ok = false; }
      return ok;
    }
    /* 복사가 막힌 화면 — 고른 채로 길게 눌러 복사할 수 있게 보여 준다 */
    function showCopy(box, text, msg) {
      copy(text).then(function (ok) {
        if (ok) { flash(box, msg); return; }
        var wrap = el("div", "ccs-admcopy");
        wrap.innerHTML = '<div class="mut">' + esc(msg) + " · 이 화면은 자동 복사가 막혀 있어요. 아래 글을 길게 눌러 복사하세요.</div>";
        var ta = el("textarea", "ccs-admta");
        ta.value = text;
        ta.readOnly = true;
        wrap.appendChild(ta);
        box.parentNode.insertBefore(wrap, box.nextSibling);
        try { ta.focus(); ta.select(); } catch (e) {}
      });
    }

/* ── ② 업데이트 ── */
    function buildUpd(sec) {
      var c = G ? G.cfg() : {};
      sec.innerHTML =
        '<div class="ccs-admh">동적 설정 · 이 기기 즉시 반영</div>' +
        '<label class="ccs-adml">공지 배너</label>' +
        '<input id="capAdmNoticeIn" type="text" maxlength="120" placeholder="예: 이번 주 새 기능을 열었어요" value="' + esc(c.notice || "") + '">' +
        '<div class="ccs-admrow2"><label class="ccs-adml">강조색</label>' +
        '<input id="capAdmAccent" type="color" value="' + esc(c.accent || "#123A2E") + '">' +
        '<input id="capAdmAccentHex" type="text" maxlength="7" value="' + esc(c.accent || "") + '" placeholder="#123A2E"></div>' +
        '<label class="ccs-adml">일반 AI 첫 화면 인사</label>' +
        '<input id="capAdmHello" type="text" maxlength="60" placeholder="무엇이든 물어보세요" value="' + esc(c.hello || "") + '">' +
        '<label class="ccs-admck"><input id="capAdmHideGen" type="checkbox"' + (c.hideGen ? " checked" : "") + '> 일반 유저에게 ✨ 일반 AI 탭 숨기기</label>' +
        '<div class="ccs-admacts"><button type="button" class="p" id="capAdmCfgSave">즉시 반영</button>' +
        '<button type="button" id="capAdmCfgReset">초기화</button></div>' +

        '<div class="ccs-admh">실시간 앱 업데이트 · 패치안 → GitHub</div>' +
        '<div class="ccs-admnote">캡틴 AI가 이 사이트의 실제 파일을 읽고 고칠 곳(찾을 문자열 → 바꿀 문자열)을 만듭니다. 자바스크립트는 문법 검사를 통과해야만 반영됩니다. 원본은 이 기기에 백업됩니다.</div>' +
        '<div class="ccs-admrow2"><select id="capAdmFile" style="flex:1;margin:0">' + (A.files || ["index.html"]).map(function (f) {
          return "<option>" + esc(f) + "</option>";
        }).join("") + '</select><select id="capAdmZone" style="flex:1;margin:0">' +
        '<option value="">고칠 곳: 알아서</option><option value="head">앱 머리(헤더)</option>' +
        '<option value="modes">모드 전환 바</option><option value="gen">일반 AI 화면</option>' +
        '<option value="style">스타일(&lt;/style&gt; 근처)</option><option value="script">스크립트 끝</option>' +
        '<option value="end">파일 끝</option></select></div>' +
        '<textarea id="capAdmReq" class="ccs-admta" maxlength="600" placeholder="바꿀 내용을 적으세요. 예: 상단에 신규 기능 안내 배너를 넣어 줘"></textarea>' +
        '<div class="ccs-admacts"><button type="button" class="p" id="capAdmPlan">① 패치안 만들기</button>' +
        '<button type="button" id="capAdmApply" disabled>② GitHub에 반영</button>' +
        '<button type="button" id="capAdmPickle">🤖 피클에게 코드 반영</button></div>' +
        '<div class="ccs-admout" id="capAdmUpOut"></div>' +
        '<details class="ccs-admdet"><summary>GitHub 토큰 · 저장소</summary>' +
        '<div class="ccs-admnote">저장소 <b>' + esc(A.repo) + "</b> · 브랜치 " + esc(A.branch || "main") +
        "<br>PAT는 이 기기에만 저장되고 커밋에 쓰인 뒤 사이트로 나가지 않습니다. 권한은 Contents: Read and write 만 주세요.</div>" +
        '<input id="capAdmPat" type="password" autocomplete="off" placeholder="github_pat_… / ghp_…" value="' + esc(ls(PATK, "")) + '">' +
        "</details>";

      var out = $("#capAdmUpOut", sec);

      $("#capAdmCfgSave", sec).addEventListener("click", function () {
        if (!G) return;
        var hex = String($("#capAdmAccentHex", sec).value || "").trim();
        var col = $("#capAdmAccent", sec).value;
        G.cfgSave({
          notice: G.scrub ? G.scrub($("#capAdmNoticeIn", sec).value.trim()) : $("#capAdmNoticeIn", sec).value.trim(),
          accent: /^#[0-9a-fA-F]{3,8}$/.test(hex) ? hex : (/^#[0-9a-fA-F]{3,8}$/.test(col) ? col : ""),
          hello: $("#capAdmHello", sec).value.trim(),
          hideGen: $("#capAdmHideGen", sec).checked ? 1 : ""
        });
        flash(sec, "이 기기에 바로 반영했습니다. (새로고침해도 유지)");
      });
      $("#capAdmCfgReset", sec).addEventListener("click", function () {
        if (!G) return;
        G.clearCfg();
        $("#capAdmNoticeIn", sec).value = "";
        $("#capAdmHello", sec).value = "";
        $("#capAdmHideGen", sec).checked = false;
        flash(sec, "동적 설정을 초기화했습니다.");
      });

      var PLAN = { ok: false, file: "", original: "", updated: "", summary: "", edits: 0, req: "" };
      var applyBtn = $("#capAdmApply", sec);

      $("#capAdmPlan", sec).addEventListener("click", function () {
        var file = $("#capAdmFile", sec).value;
        var req = $("#capAdmReq", sec).value.trim();
        if (!req) { out.textContent = "바꿀 내용을 먼저 적어 주세요."; return; }
        if (!G) { out.textContent = "AI 모듈을 불러오지 못했습니다."; return; }
        out.innerHTML = '<span class="mut">' + esc(file) + " 파일을 읽고 패치안을 만드는 중…</span>";
        applyBtn.disabled = true;
        fetch(file + "?t=" + Date.now(), { cache: "no-store" }).then(function (r) {
          if (!r.ok) throw new Error("파일을 읽지 못했습니다(HTTP " + r.status + ")");
          return r.text();
        }).then(function (text) {
          PLAN.file = file; PLAN.original = text; PLAN.req = req;
          /* 큰 파일은 프롬프트에 다 넣을 수 없다.
             · 무료 키가 있으면 앞·뒤 70,000자까지
             · 무키(무료 엔진, 16,000자 제한)면 고른 구간 주변만 발췌해 보낸다 */
          var k0 = G.keys(), hasKey = !!(k0.gemini || k0.groq || k0.or);
          var zone = (($("#capAdmZone", sec) || {}).value) || "";
          var ZL = { head: 'class="ccs-head"', modes: 'class="ccs-modes"', gen: "ccsGenView", style: "<\/style>", script: "<\/script>",
                     end: "</body>" };
          var show = text, note = "";
          if (zone && ZL[zone]) {
            var at = text.indexOf(ZL[zone]);
            if (at < 0) at = text.length; /* 그 표시가 없으면 끝부분을 본다 */
            var s0 = Math.max(0, at - 3600), e0 = Math.min(text.length, at + 3600);
            show = text.slice(s0, e0);
            note = " (전체 " + text.length + "자 중 " + s0 + "~" + e0 + "자 발췌 — find 는 이 발췌 안의 문자열을 그대로 쓰세요)";
          } else if (!hasKey && text.length > 12000) {
            show = text.slice(0, 12000);
            note = " (전체 " + text.length + "자 중 앞 12,000자만 표시 — find 는 이 안의 문자열을 쓰세요)";
          } else if (hasKey && text.length > 70000) {
            show = text.slice(0, 46000) + "\n\n…[중간 " + (text.length - 66000) + "자 생략]…\n\n" + text.slice(-20000);
            note = " (전체 " + text.length + "자 중 일부만 표시)";
          }
          var user = "[대상 파일] " + file + note +
            "\n\n[현재 파일 내용 — ``` 사이는 파일 그대로]\n```\n" + show +
            "\n```\n\n[내 요청]\n" + req + "\n\n[JSON으로만 답해]";
          G.aiRaw(SYSP, user, function (res, why) {
            if (!res) { out.innerHTML = '<span class="bad">패치안을 만들지 못했습니다 · ' + esc(String(why || "").slice(0, 100)) + "</span>"; return; }
            var j;
            try { j = parseJson(res); } catch (e) {
              out.innerHTML = '<span class="bad">AI 답을 JSON으로 읽지 못했습니다. 요청을 더 구체적으로 적고 다시 시도하세요.</span>';
              return;
            }
            var edits = Array.isArray(j.edits) ? j.edits : [], out2 = text, bad = 0, html = "";
            edits.forEach(function (e, i) {
              var find = String(e.find == null ? "" : e.find), rep = String(e.replace == null ? "" : e.replace);
              var hit = locate(out2, find), ok = !!hit && find.length >= 8;
              if (ok) out2 = out2.slice(0, hit.i) + rep + out2.slice(hit.i + hit.len); else bad++;
              html += '<div class="ccs-admedit ' + (ok ? "ok" : "bad") + '"><b>' + (ok ? "✓" : "✕") + " 수정 " + (i + 1) +
                "</b> " + esc(e.why || "") + '<pre>- ' + esc(find.slice(0, 220)) + "\n+ " + esc(rep.slice(0, 220)) + "</pre></div>";
            });
            var syn = syntaxOk(file, out2);
            PLAN.edits = edits.length;
            PLAN.updated = out2;
            PLAN.summary = String(j.summary || req).slice(0, 160);
            PLAN.ok = edits.length > 0 && bad === 0 && syn.ok && out2 !== text;
            out.innerHTML = '<b>' + esc(PLAN.summary) + "</b>" + html +
              '<div class="' + (syn.ok ? "ok" : "bad") + '">' + (syn.ok ? "✓ " : "✕ ") + esc(syn.msg) + "</div>" +
              (PLAN.ok ? '<div class="mut">마음에 들면 ② GitHub에 반영을 누르세요. 1~2분 뒤 사이트에 적용됩니다.</div>'
                : '<div class="mut">반영할 수 없는 패치입니다. 요청을 더 구체적으로 적고 다시 만드세요.</div>');
            applyBtn.disabled = !PLAN.ok;
          });
        }).catch(function (e) {
          out.innerHTML = '<span class="bad">' + esc(String(e && e.message || e)) + "</span>";
        });
      });

      applyBtn.addEventListener("click", function () {
        if (!PLAN.ok) return;
        var token = String($("#capAdmPat", sec).value || "").trim();
        if (!token) {
          var det = sec.querySelector(".ccs-admdet");
          if (det) det.open = true;
          var pin = $("#capAdmPat", sec);
          if (pin) { try { pin.focus(); pin.scrollIntoView({ block: "center" }); } catch (e) {} }
          out.innerHTML += '<div class="bad">GitHub 토큰을 먼저 넣어 주세요 — 아래 [GitHub 토큰 · 저장소]를 펼쳐 입력하세요.</div>';
          return;
        }
        sv(PATK, token);
        applyBtn.disabled = true;
        var url = "https://api.github.com/repos/" + A.repo + "/contents/" + PLAN.file;
        var headers = { Authorization: "token " + token, Accept: "application/vnd.github+json", "Content-Type": "application/json" };
        fetch(url + "?ref=" + (A.branch || "main"), { headers: headers })
          .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j && j.message || ("HTTP " + r.status)); return j; }); })
          .then(function (j) {
            return fetch(url, {
              method: "PUT", headers: headers,
              body: JSON.stringify({
                message: "admin-update(" + PLAN.file + "): " + PLAN.summary.slice(0, 60),
                content: b64(PLAN.updated), sha: j.sha, branch: A.branch || "main"
              })
            });
          })
          .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j && j.message || ("HTTP " + r.status)); return j; }); })
          .then(function (j) {
            backup(PLAN.file, PLAN.original);
            var c = (j.commit && j.commit.sha || "").slice(0, 7);
            out.innerHTML = '<div class="ok"><b>반영 완료</b> — ' + esc(PLAN.file) + " · 커밋 " + esc(c) +
              "<br>GitHub Pages가 1~2분 안에 새 화면을 올립니다.</div>";
            PLAN.ok = false;
            setTimeout(function () { location.reload(); }, 1800);
          })
          .catch(function (e) {
            out.innerHTML += '<div class="bad">반영하지 못했습니다 · ' + esc(String(e && e.message || e)) + "</div>";
            applyBtn.disabled = false;
          });
      });

      $("#capAdmPickle", sec).addEventListener("click", function () {
        var file = $("#capAdmFile", sec).value, req = $("#capAdmReq", sec).value.trim();
        if (!req) { out.textContent = "바꿀 내용을 먼저 적어 주세요."; return; }
        var lines = [
          A.app + "(" + A.repo + ") 앱을 업데이트해줘.",
          "· 대상 파일: " + file,
          "· 요청: " + req
        ];
        if (PLAN.summary && PLAN.file === file) lines.push("· 내가 앱 관리자 화면에서 만든 패치안 요약: " + PLAN.summary + " (수정 " + PLAN.edits + "곳)");
        lines.push("· 반영 후 390×844에서 콘솔 오류 0건·가로 넘침 0건을 확인하고 GitHub Pages에 푸시해줘.");
        lines.push("· API 키 평문은 절대 커밋하지 마.");
        showCopy(out, lines.join("\n"), "피클에게 넘길 요청을 복사했습니다. 채팅에 붙여넣으세요.");
      });
    }

    function parseJson(text) {
      var t = String(text || "").trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
      var a = t.indexOf("{"), b = t.lastIndexOf("}");
      if (a < 0 || b <= a) throw new Error("JSON 없음");
      return JSON.parse(t.slice(a, b + 1));
    }
    /* AI 가 준 find 를 원문에서 찾는다. 정확히 한 번이면 그대로, 아니면 줄 단위로 공백을 눌러 한 번만 찾는다. */
    function locate(text, find) {
      if (!find) return null;
      if (countOf(text, find) === 1) return { i: text.indexOf(find), len: find.length };
      var lines = String(find).split("\n").map(function (l) { return l.replace(/[ \t]+/g, " ").trim(); })
        .filter(function (l) { return l.length >= 3; });
      if (!lines.length) return null;
      var pat = lines.map(function (l) {
        return l.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s+");
      }).join("[\\s\\S]{0,40}?");
      var re;
      try { re = new RegExp(pat, "g"); } catch (e) { return null; }
      var m1 = re.exec(text);
      if (!m1) return null;
      if (re.exec(text)) return null;          /* 여러 곳이면 건드리지 않는다 */
      return { i: m1.index, len: m1[0].length };
    }

    function countOf(hay, needle) {
      if (!needle) return 0;
      var n = 0, i = 0;
      while (true) { var k = hay.indexOf(needle, i); if (k < 0) break; n++; i = k + needle.length; if (n > 3) break; }
      return n;
    }
    function syntaxOk(file, text) {
      if (!/\.js$/i.test(file)) return { ok: true, msg: "문법 검사 없음(HTML/CSS)" };
      try { new Function(text); return { ok: true, msg: "자바스크립트 문법 통과" }; }
      catch (e) { return { ok: false, msg: "문법 오류: " + (e && e.message) }; }
    }
    function b64(s) {
      var bytes = new TextEncoder().encode(s), bin = "";
      for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return btoa(bin);
    }
    function backup(file, text) {
      try {
        var k = "cap.up.backups." + A.key, list = JSON.parse(ls(k, "[]"));
        if (!Array.isArray(list)) list = [];
        list.unshift({ file: file, at: new Date().toISOString(), text: text });
        sv(k, JSON.stringify(list.slice(0, 2)));
      } catch (e) {}
    }

    var SYSP = [
      "너는 정적 웹앱(HTML+JS+CSS, 서버 없음)의 유지보수 엔지니어다. 사용자가 요청한 변경을 '현재 파일'에 정확히 적용하는 패치를 만든다.",
      "[규칙] 1. 출력은 JSON 하나만: {\"summary\":\"한 줄 요약\",\"edits\":[{\"find\":\"현재 파일에 있는 문자열 그대로\",\"replace\":\"바꿀 문자열\",\"why\":\"이유\"}]}",
      "2. find 는 현재 파일에 한 번만 나오는 충분히 긴 문자열이어야 한다(주변 줄 포함). 공백·들여쓰기를 원문 그대로 복사한다.",
      "3. 파일 전체를 다시 쓰지 않는다. 기존 기능·다른 화면을 깨뜨리지 않는다.",
      "4. 위험한 변경(외부 스크립트, eval, 실명·계좌·토큰 하드코딩, 원격 전송)은 넣지 않는다.",
      "5. 바꿀 곳이 없으면 edits 를 빈 배열로 두고 summary 에 이유를 쓴다.",
      "6. 모바일 390px에서 가로 넘침이 생기지 않게 한다."
    ].join("\n");

    /* ── ③ 키 ── */
    function buildKey(sec) {
      var k = G ? G.keys() : { gemini: "", groq: "", or: "" };
      sec.innerHTML =
        '<div class="ccs-admh">무료 AI 키 (0원 · 이 기기에만)</div>' +
        '<div class="ccs-admnote">캡틴 AI 와 같은 저장소를 씁니다: <b>mas.keys</b>(Gemini) · <b>mas.groqKey</b>(Groq) · <b>mas.orKey</b>(OpenRouter). 여기에 넣은 키는 이 앱·다른 앱·캡틴 AI 가 함께 씁니다. 키가 없으면 무키 무료 엔진(Pollinations)이 답합니다.</div>' +
        '<label class="ccs-adml">Gemini (mas.keys)</label><input id="capAdmKg" type="password" autocomplete="off" placeholder="AIza…" value="' + esc(k.gemini) + '">' +
        '<label class="ccs-adml">Groq (mas.groqKey)</label><input id="capAdmKq" type="password" autocomplete="off" placeholder="gsk_…" value="' + esc(k.groq) + '">' +
        '<label class="ccs-adml">OpenRouter (mas.orKey)</label><input id="capAdmKo" type="password" autocomplete="off" placeholder="sk-or-…" value="' + esc(k.or) + '">' +
        '<div class="ccs-admacts"><button type="button" class="p" id="capAdmKeySave">저장</button>' +
        '<button type="button" id="capAdmKeyClear">전체 삭제</button></div>' +
        '<div class="ccs-admh">무료 엔진 자동 점검</div>' +
        '<div class="ccs-admacts"><button type="button" class="p" id="capAdmPing">엔진 점검 시작</button></div>' +
        '<div class="ccs-admout" id="capAdmKeyOut"><span class="mut">점검을 시작하면 엔진마다 실제 호출해 봅니다.</span></div>';

      var out = $("#capAdmKeyOut", sec);
      $("#capAdmKeySave", sec).addEventListener("click", function () {
        sv("mas.keys", $("#capAdmKg", sec).value.trim());
        sv("mas.groqKey", $("#capAdmKq", sec).value.trim());
        sv("mas.orKey", $("#capAdmKo", sec).value.trim());
        sv("captain_gen_key", $("#capAdmKg", sec).value.trim() || $("#capAdmKq", sec).value.trim() || $("#capAdmKo", sec).value.trim());
        flash(sec, "키를 저장했습니다. 이제 다른 앱·캡틴 AI 와 함께 씁니다.");
      });
      $("#capAdmKeyClear", sec).addEventListener("click", function () {
        ["mas.keys", "mas.groqKey", "mas.orKey", "captain_gen_key"].forEach(function (x) { sv(x, ""); });
        $("#capAdmKg", sec).value = ""; $("#capAdmKq", sec).value = ""; $("#capAdmKo", sec).value = "";
        flash(sec, "키를 모두 지웠습니다.");
      });
      $("#capAdmPing", sec).addEventListener("click", function () {
        if (!G) return;
        var list = [];
        if (G.endpoint()) list.push(["server", "앱 서버"]);
        list.push(["gemini", "Gemini"], ["groq", "Groq"], ["or", "OpenRouter"], ["poll", "무키 Pollinations"]);
        out.innerHTML = "";
        var i = 0;
        (function next() {
          if (i >= list.length) { out.innerHTML += '<div class="mut">점검 끝. 실패한 엔진은 키를 확인하거나 잠시 뒤 다시 해 보세요.</div>'; return; }
          var it = list[i++], row = el("div", "ccs-admping", "<b>" + esc(it[1]) + '</b><span class="mut">점검 중…</span>');
          out.appendChild(row);
          G.ping(it[0], function (r) {
            row.innerHTML = "<b>" + esc(it[1]) + "</b>" + (r.ok
              ? '<span class="ok">정상 ' + r.ms + "ms</span>"
              : '<span class="bad">실패</span><span class="mut">' + esc(r.error || "") + "</span>");
            next();
          });
        })();
      });
    }

    function injectCss() {
      if (document.getElementById("ccsAdmCss")) return;
      var css = [
        ".ccs-gate2{background:rgba(8,10,14,.55)}",
        ".ccs-admhost{position:fixed;inset:0;z-index:2147483290;display:none;background:var(--ccs-card,#fff);color:var(--ccs-ink,#14211B)}",
        ".ccs-admhost.on{display:block}",
        ".ccs-gatebox2{max-width:300px;border:2px solid #d9a520;box-shadow:0 20px 50px rgba(0,0,0,.42)}",
        ".ccs-gateh .ccs-sectag{margin-left:auto;margin-right:6px;font-size:9.5px;font-weight:900;letter-spacing:.04em;color:#7a5a00;background:#ffe9ad;border:1px solid #e0b73c;border-radius:999px;padding:2px 7px}",
        ".ccs-gatep{margin:0 0 9px;font-size:11.5px;color:var(--ccs-mut,#5B675F);line-height:1.5}",
        ".ccs-gatep .bad{color:#B4461F}",
        ".ccs-seclog{margin-top:9px;border-top:1px dashed var(--ccs-line,#E3DAC7);padding-top:7px;font-size:10px;line-height:1.6;color:var(--ccs-mut,#5B675F);white-space:pre-wrap;overflow-wrap:anywhere}",
        ".ccs-adminbar{display:flex;align-items:center;gap:6px;padding:8px 10px;flex:0 0 auto;background:linear-gradient(90deg,#1c1405,#3a2a08 52%,#1c1405);color:#ffd76a;border-bottom:2px solid #d9a520}",
        ".ccs-adminbar b{font-size:11.5px;font-weight:900;letter-spacing:.06em}",
        ".ccs-adminbar i{font-style:normal;font-size:9.5px;font-weight:900;letter-spacing:.05em;color:#1c1405;background:#ffd76a;border-radius:999px;padding:2px 7px}",
        ".ccs-admclock{margin-left:auto;font-family:ui-monospace,Menlo,monospace;font-size:10.5px;font-weight:700;color:#c9f7d8;background:rgba(255,255,255,.10);border-radius:999px;padding:2px 7px}",
        ".ccs-admclock.warn{color:#ffd0a0}",
        ".ccs-admclock.bad{color:#ff9c9c}",
        ".ccs-adminx{width:24px;height:24px;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#ffd76a;font-size:11px;line-height:1;cursor:pointer;margin:0;padding:0}",
        ".ccs-admv2{box-shadow:inset 0 0 0 2px #d9a520}",
        ".ccs-admv2 .ccs-admbody{background:linear-gradient(180deg,rgba(217,165,32,.07),transparent 140px)}",
        ".ccs-admv2 .ccs-admtabs{background:linear-gradient(180deg,rgba(217,165,32,.12),transparent)}",
        ".ccs-admv2 .ccs-admtabs button.on{background:linear-gradient(180deg,#8a6508,#6b4e06);color:#ffe9ad;border-color:#d9a520}",
        ".ccs-admsec2{margin-top:4px}",
        ".ccs-admlog{border:1px solid var(--ccs-line,#E3DAC7);border-radius:11px;background:var(--ccs-soft,#F7F3E9);padding:8px 10px;font-size:10.5px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--ccs-mut,#5B675F);margin:0 0 8px;font-family:ui-monospace,Menlo,monospace}",
        ".ccs-gate{position:absolute;inset:0;z-index:40;display:none;align-items:center;justify-content:center;background:rgba(10,16,14,.42);padding:16px}",
        ".ccs-gate.on{display:flex}",
        ".ccs-gatebox{width:100%;max-width:290px;background:var(--ccs-card,#fff);color:var(--ccs-ink,#14211B);border:1px solid var(--ccs-line,#E3DAC7);border-radius:16px;padding:14px 14px 13px;box-shadow:0 18px 44px rgba(0,0,0,.28)}",
        ".ccs-gateh{display:flex;align-items:center;justify-content:space-between;margin:0 0 6px}",
        ".ccs-gateh b{font-size:13px;font-weight:800}",
        ".ccs-gatex{width:28px;height:28px;border:0;border-radius:50%;background:var(--ccs-soft,#F7F3E9);color:inherit;font-size:12px;cursor:pointer;margin:0;padding:0;line-height:1}",
        ".ccs-gatebox input{width:100%;border:1px solid var(--ccs-line,#E3DAC7);background:var(--ccs-soft,#F7F3E9);color:var(--ccs-ink,#14211B);border-radius:10px;padding:10px 11px;font-family:inherit;font-size:15px;letter-spacing:.28em;text-align:center;margin:0 0 9px;-webkit-appearance:none}",
        ".ccs-gatebox input:disabled{opacity:.55}",
        ".ccs-gateacts{display:flex}",
        ".ccs-gateacts .p{flex:1;border:0;border-radius:10px;background:linear-gradient(180deg,#8a6508,#6b4e06);color:#ffe9ad;font-family:inherit;font-size:12px;font-weight:800;padding:10px;cursor:pointer;margin:0}",
        ".ccs-gateacts .p:disabled{opacity:.5;cursor:default}",
        ".ccs-gatest{margin-top:8px;font-size:11px;color:#B4461F;min-height:14px;line-height:1.4}",
        ".ccs-adm{position:absolute;inset:0;z-index:38;display:none;flex-direction:column;background:var(--ccs-card,#fff);color:var(--ccs-ink,#14211B);overflow:hidden}",
        ".ccs-adm.on{display:flex}",
        ".ccs-admtabs{display:flex;gap:4px;padding:7px 9px;border-bottom:1px solid var(--ccs-line,#E3DAC7);flex:0 0 auto;background:var(--ccs-card,#fff)}",
        ".ccs-admtabs button{flex:1;height:30px;border:1px solid var(--ccs-line,#E3DAC7);background:var(--ccs-soft,#F7F3E9);color:var(--ccs-ink,#14211B);border-radius:9px;font-family:inherit;font-size:11px;font-weight:800;cursor:pointer;margin:0;padding:0}",
        ".ccs-admbody{flex:1 1 auto;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}",
        ".ccs-admsec{display:none;padding:11px 12px calc(18px + env(safe-area-inset-bottom))}",
        ".ccs-admsec.on{display:block}",
        ".ccs-admst{border:1px solid var(--ccs-line,#E3DAC7);border-radius:12px;padding:9px 10px;background:var(--ccs-soft,#F7F3E9);margin:0 0 11px}",
        ".ccs-admst div{display:flex;gap:8px;font-size:11px;line-height:1.7}",
        ".ccs-admst span{color:var(--ccs-mut,#5B675F);flex:0 0 58px}",
        ".ccs-admst b{font-weight:800;min-width:0;overflow-wrap:anywhere}",
        ".ccs-admh{font-size:11.5px;font-weight:800;margin:12px 0 7px;padding-top:10px;border-top:1px solid var(--ccs-line,#E3DAC7)}",
        ".ccs-admsec > .ccs-admh:first-child{margin-top:0;padding-top:0;border-top:0}",
        ".ccs-admnote{font-size:10.6px;line-height:1.55;color:var(--ccs-mut,#5B675F);margin:0 0 8px}",
        ".ccs-adml{display:block;font-size:10.6px;font-weight:800;color:var(--ccs-mut,#5B675F);margin:0 0 3px}",
        ".ccs-admsec input[type=text],.ccs-admsec input[type=password],.ccs-admsec select,.ccs-admsec textarea{width:100%;border:1px solid var(--ccs-line,#E3DAC7);background:var(--ccs-soft,#F7F3E9);color:var(--ccs-ink,#14211B);border-radius:10px;padding:9px 10px;font-family:inherit;font-size:12px;margin:0 0 8px;-webkit-appearance:none}",
        ".ccs-admta{min-height:66px;resize:vertical;line-height:1.5}",
        ".ccs-admrow{display:flex;gap:6px;align-items:center}",
        ".ccs-admrow input{flex:1;min-width:0;margin:0 0 8px}",
        ".ccs-admrow > button{margin:0 0 8px;padding:9px 14px;border-radius:10px;border:1px solid var(--ccs-line,#E3DAC7);background:var(--ccs-brand,#123A2E);color:var(--ccs-on,#fff);font-family:inherit;font-size:11.5px;font-weight:800;cursor:pointer;flex:0 0 auto}",
        ".ccs-admrow2{display:flex;gap:6px;align-items:center;margin:0 0 8px}",
        ".ccs-admrow2 input[type=color]{width:38px;height:34px;padding:2px;border-radius:9px;flex:0 0 auto;margin:0}",
        ".ccs-admrow2 input[type=text]{flex:1;margin:0}",
        ".ccs-admck{display:flex;align-items:center;gap:6px;font-size:11px;margin:0 0 9px;cursor:pointer}",
        ".ccs-admck input{width:16px;height:16px;margin:0}",
        ".ccs-admchips{display:flex;flex-wrap:wrap;gap:5px;margin:0 0 8px}",
        ".ccs-admchips button{border:1px solid var(--ccs-line,#E3DAC7);background:var(--ccs-soft,#F7F3E9);color:var(--ccs-ink,#14211B);border-radius:999px;padding:6px 9px;font-family:inherit;font-size:10.5px;font-weight:700;cursor:pointer;margin:0;max-width:100%;text-align:left;line-height:1.3}",
        ".ccs-admacts{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 9px;align-items:center}",
        ".ccs-admacts button,.ccs-admacts a{flex:0 0 auto;border:1px solid var(--ccs-line,#E3DAC7);background:var(--ccs-soft,#F7F3E9);color:var(--ccs-ink,#14211B);border-radius:9px;padding:8px 10px;font-family:inherit;font-size:11px;font-weight:800;cursor:pointer;margin:0;text-decoration:none;line-height:1.2}",
        ".ccs-admacts .p{background:var(--ccs-brand,#123A2E);color:var(--ccs-on,#fff);border-color:transparent}",
        ".ccs-admacts button:disabled{opacity:.45;cursor:default}",
        ".ccs-admout{border:1px solid var(--ccs-line,#E3DAC7);border-radius:11px;background:var(--ccs-soft,#F7F3E9);padding:9px 10px;font-size:11.4px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere;min-height:42px}",
        ".ccs-admout .ok{color:#1B7A46;font-weight:800}",
        ".ccs-admout .bad{color:#B4461F;font-weight:800}",
        ".ccs-admout .mut{color:var(--ccs-mut,#5B675F);font-size:10.6px}",
        ".ccs-admout pre{white-space:pre-wrap;word-break:break-all;font-family:ui-monospace,Menlo,monospace;font-size:10px;margin:4px 0 0;color:var(--ccs-mut,#5B675F)}",
        ".ccs-admedit{border-top:1px dashed var(--ccs-line,#E3DAC7);padding-top:6px;margin-top:6px;font-size:10.8px;line-height:1.5}",
        ".ccs-admedit.ok b{color:#1B7A46}",
        ".ccs-admedit.bad b{color:#B4461F}",
        ".ccs-admdet{margin:0 0 8px;border:1px solid var(--ccs-line,#E3DAC7);border-radius:10px;padding:8px 10px;background:var(--ccs-soft,#F7F3E9)}",
        ".ccs-admdet summary{font-size:11px;font-weight:800;cursor:pointer}",
        ".ccs-admdet input{margin-top:7px}",
        ".ccs-admping{display:flex;gap:7px;align-items:baseline;font-size:11px;line-height:1.7;border-bottom:1px dashed var(--ccs-line,#E3DAC7);padding-bottom:3px;margin-bottom:3px}",
        ".ccs-admping b{flex:0 0 96px;font-weight:800}",
        ".ccs-admping .ok{color:#1B7A46;font-weight:800}",
        ".ccs-admping .bad{color:#B4461F;font-weight:800}",
        ".ccs-admflash{margin:6px 0 0;font-size:11px;font-weight:800;color:#1B7A46}",
        ".ccs-admcopy{margin:8px 0 0}",
        ".ccs-admcopy .mut{font-size:10.6px;color:var(--ccs-mut,#5B675F);line-height:1.5;margin-bottom:4px}",
        ".ccs-admcopy .ccs-admta{min-height:56px}",
        "@media(prefers-reduced-motion:reduce){.ccs-adm,.ccs-gate{transition:none}}"
      ].join("");
      var st = document.createElement("style");
      st.id = "ccsAdmCss"; st.textContent = css;
      (document.head || document.documentElement).appendChild(st);
    }

    /* 관리자 UI 는 앱 패널과 무관한 전체 화면 호스트에 그린다(일반 화면과 완전 분리) */
    function host() {
      var h = document.getElementById("ccsAdmHost");
      if (!h) {
        h = el("div", "ccs-admhost notranslate");
        h.id = "ccsAdmHost";
        h.setAttribute("translate", "no");
        document.body.appendChild(h);
      }
      return h;
    }
    function hostOn() {
      var h = host();
      var any = !!(h.querySelector(".ccs-gate.on") || h.querySelector(".ccs-adm.on"));
      h.classList.toggle("on", any);
    }

    /* ── 잠금 입력창 ── */
    function showGate(msg) {
      var panel = host();
      var left = lockLeft();
      var fl = failsNow();
      var log = recentLog(3);
      if (!gate || !gate.parentNode) {
        gate = el("div", "ccs-gate on ccs-gate2");
        panel.appendChild(gate);
      }
      gate.classList.add("on");
      panel.classList.add("on");
      gate.innerHTML =
        '<div class="ccs-gatebox ccs-gatebox2">' +
        '<div class="ccs-gateh"><b>🛡️ 관리자 모드</b><span class="ccs-sectag">평세 전용</span>' +
        '<button type="button" class="ccs-gatex" aria-label="닫기">✕</button></div>' +
        '<p class="ccs-gatep">' + (left > 0
          ? '<b class="bad">잠겼습니다 · <span id="capAdmLeft">' + clock(left) + '</span> 후 다시 시도</b>'
          : (msg ? '<b class="bad">' + esc(msg) + '</b>' : '관리자 암호를 입력하세요.')) + '</p>' +
        '<input id="capAdmPw" type="password" inputmode="numeric" autocomplete="off" maxlength="12" placeholder="••••••"' +
        (left > 0 ? " disabled" : "") + '>' +
        '<div class="ccs-gateacts"><button type="button" class="p" id="capAdmGo"' + (left > 0 ? " disabled" : "") + '>' +
        (left > 0 ? "잠김" : "들어가기") + "</button></div>" +
        '<div class="ccs-gatest" id="capAdmSt">' + (left > 0 ? "" : "남은 시도 " + Math.max(0, MAXFAIL - fl) + "회") + "</div>" +
        '<div class="ccs-seclog">' + (log.length ? "최근 기록\n" + esc(logLine(log)) : "침입 시도 기록 없음") + "</div>" +
        "</div>";

      var pw = $("#capAdmPw", gate), st = $("#capAdmSt", gate);

      function tick() {
        var l = lockLeft(), box = $("#capAdmLeft", gate);
        if (l <= 0) {
          if (clockTimer) { clearInterval(clockTimer); clockTimer = null; }
          showGate("");
          return;
        }
        if (box) box.textContent = clock(l);
      }
      if (left > 0) {
        if (clockTimer) clearInterval(clockTimer);
        clockTimer = setInterval(tick, 1000);
      }

      function go() {
        if (lockLeft() > 0) { showGate(""); return; }
        var v = String(pw.value == null ? "" : pw.value).trim();
        if (!v) { st.textContent = "암호를 입력해 주세요."; return; }
        st.textContent = "확인 중…";
        verifyPw(v, function (ok) {
          if (lockLeft() > 0) { showGate(""); return; }
          if (ok) {
            onOk();
            sessionStart();
            lastReason = "";
            pw.value = "";
            if (gate) gate.classList.remove("on");
            try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) {}
            openConsole();
          } else {
            onFail();
            pw.value = "";
            showGate(lockLeft() > 0 ? "" : "암호가 맞지 않습니다.");
            try { var p2 = $("#capAdmPw", gate); if (p2) p2.focus(); } catch (e) {}
          }
        });
      }
      $("#capAdmGo", gate).addEventListener("click", go);
      pw.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); go(); } });
      $(".ccs-gatex", gate).addEventListener("click", function () { gate.classList.remove("on"); hostOn(); });
      if (left <= 0) setTimeout(function () { try { pw.focus(); } catch (e) {} }, 60);
    }

    /* ── 관리자 화면 (일반 화면과 100% 구분되는 금색 ADMIN 프레임) ── */
    function startClock() {
      if (clockTimer) clearInterval(clockTimer);
      clockTimer = setInterval(function () {
        var c = document.getElementById("capAdmClock");
        if (!c) return;
        var l = SESS.exp - nowMs();
        if (l <= 0) { c.textContent = "잠금"; c.classList.add("bad"); return; }
        c.textContent = clock(l);
        c.classList.toggle("warn", l < 120000);
      }, 1000);
    }

    function openConsole() {
      if (!sessionOk()) { showGate("다시 인증하세요."); return; }
      sessionTouch();
      if (view && view.parentNode) { view.classList.add("on"); startClock(); return; }
      var panel = host();
      if (gate) gate.classList.remove("on");
      panel.classList.add("on");
      view = el("div", "ccs-adm on ccs-admv2");
      view.id = "ccsAdmView";
      view.innerHTML =
        '<div class="ccs-adminbar">' +
        '<b>🛡️ ADMIN MODE</b><i>평세 전용</i>' +
        '<span class="ccs-admclock" id="capAdmClock">' + clock(IDLEMS) + "</span>" +
        '<button type="button" class="ccs-adminx" id="capAdmOut" aria-label="관리자 로그아웃" title="로그아웃">✕</button>' +
        "</div>" +
        '<div class="ccs-admtabs" role="tablist">' +
        '<button type="button" class="on" data-at="ctl" role="tab">① 제어</button>' +
        '<button type="button" data-at="upd" role="tab">② 업데이트</button>' +
        '<button type="button" data-at="key" role="tab">③ 키</button></div>' +
        '<div class="ccs-admbody">' +
        '<section class="ccs-admsec on" data-as="ctl"></section>' +
        '<section class="ccs-admsec" data-as="upd"></section>' +
        '<section class="ccs-admsec" data-as="key"></section>' +
        "</div>";
      panel.appendChild(view);

      /* 로그아웃 = 메모리 토큰 즉시 파기 */
      $("#capAdmOut", view).addEventListener("click", function () {
        logOnly("ok", "로그아웃");
        purge();
      });
      $$("[data-at]", view).forEach(function (b) {
        b.addEventListener("click", function () {
          if (!guard()) return;
          tab = b.getAttribute("data-at");
          $$("[data-at]", view).forEach(function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b ? "true" : "false"); });
          $$("[data-as]", view).forEach(function (s) { s.classList.toggle("on", s.getAttribute("data-as") === tab); });
        });
      });

      /* 모든 동작 전에 세션 재검증 — DOM/localStorage 조작으로 띄운 창은 여기서 즉시 잠긴다 */
      ["click", "keydown", "submit"].forEach(function (ev) {
        view.addEventListener(ev, function (e) {
          if (!guard()) { try { e.preventDefault(); e.stopPropagation(); } catch (err) {} }
        }, true);
      });
      view.addEventListener("input", function () { sessionTouch(); }, true);

      buildCtl($('[data-as="ctl"]', view));
      buildUpd($('[data-as="upd"]', view));
      buildKey($('[data-as="key"]', view));
      appendSecLog($('[data-as="ctl"]', view));
      startClock();
    }

    function appendSecLog(sec) {
      if (!sec) return;
      var box = el("div", "ccs-admsec2");
      box.innerHTML =
        '<div class="ccs-admh">보안 로그 · 이 기기</div>' +
        '<div class="ccs-admlog">' + esc(logLine(recentLog(6))) + "</div>" +
        '<div class="ccs-admacts"><button type="button" id="capAdmLockNow">지금 잠그기</button>' +
        '<button type="button" id="capAdmLogClear">기록 지우기</button></div>';
      sec.appendChild(box);
      $("#capAdmLockNow", box).addEventListener("click", function () {
        if (!guard()) return;
        sessionEnd();
        purge();
      });
      $("#capAdmLogClear", box).addEventListener("click", function () {
        if (!guard()) return;
        var o = secRead();
        o.log = [];
        secWrite(o);
        flash(box, "보안 기록을 지웠습니다.");
      });
    }

    function statusHTML() {
      var k = G ? G.keys() : { gemini: "", groq: "", or: "" };
      var c = G ? G.cfg() : {};
      var n = 0;
      try { n = Object.keys(localStorage).length; } catch (e) {}
      var left = lockLeft();
      var rows = [
        ["앱", A.app],
        ["화면", (location.protocol === "pickle:" ? "피클 미니앱" : (location.host || "로컬"))],
        ["무료 키", [k.gemini ? "Gemini" : "", k.groq ? "Groq" : "", k.or ? "OpenRouter" : ""].filter(Boolean).join(" · ") || "없음(무키 엔진)"],
        ["앱 서버", (G && G.endpoint()) ? "연결" : "없음"],
        ["동적 설정", [c.notice ? "공지" : "", c.accent ? "색" : "", c.hideGen ? "탭 숨김" : ""].filter(Boolean).join(" · ") || "기본"],
        ["기기 저장", n + "개 항목"],
        ["보안", left > 0 ? ("🔒 잠금 " + clock(left) + " 남음") : ("실패 " + failsNow() + "/" + MAXFAIL + " · 세션 " + clock(SESS.exp - nowMs()))]
      ];
      return '<div class="ccs-admst">' + rows.map(function (r) {
        return "<div><span>" + esc(r[0]) + "</span><b>" + esc(r[1]) + "</b></div>";
      }).join("") + "</div>";
    }

    /* ── 앱에 붙이기 ── */
    function mount() {
      if (!A || A._bound) return;
      A._bound = true;
      bindEntry();
      try {
        window.addEventListener("pagehide", function () { sessionEnd(); });
        window.addEventListener("beforeunload", function () { sessionEnd(); });
      } catch (e) {}
      /* 개발자 도구로 관리자 창(DOM)만 끼워 넣는 시도 — 즉시 제거하고 잠근다 */
      try {
        if (window.MutationObserver) {
          var mo = new MutationObserver(function (list) {
            if (sessionOk()) return;
            for (var i = 0; i < list.length; i++) {
              var nodes = list[i].addedNodes || [];
              for (var j = 0; j < nodes.length; j++) {
                var n = nodes[j];
                if (!n || n.nodeType !== 1) continue;
                var hit = (n.id === "ccsAdmView") ||
                  (n.classList && (n.classList.contains("ccs-adm") || n.classList.contains("ccs-adminbar")));
                if (!hit && n.querySelector) hit = !!n.querySelector("#ccsAdmView, .ccs-adminbar");
                if (hit) {
                  try { if (n.parentNode) n.parentNode.removeChild(n); } catch (e) {}
                  logOnly("tamper", "DOM 변조 시도 차단");
                  showGate("보안: 인증 없이 관리자 화면을 열 수 없습니다.");
                  return;
                }
              }
            }
          });
          mo.observe(document.body, { childList: true, subtree: true });
        }
      } catch (e) {}
      if (watchTimer) clearInterval(watchTimer);
      watchTimer = setInterval(function () {
        var v = document.getElementById("ccsAdmView");
        if (SESS.tok && !sessionOk()) {
          var idle = nowMs() >= SESS.exp;
          purge();
          logOnly(idle ? "idle" : "tamper", idle ? "15분 무동작 자동 잠금" : "세션 서명 불일치");
          showGate(idle ? "15분 무동작으로 잠갔습니다. 다시 인증하세요." : "");
          return;
        }
        if (v && !sessionOk()) {
          purge();
          showGate("세션이 없습니다. 다시 인증하세요.");
        }
      }, 4000);
    }

    function init(o) {
      A = o || {};
      G = (typeof CCSGEN !== "undefined" && CCSGEN) ? CCSGEN : (window.CCSGEN || null);
      A.app = A.app || (G ? G.app() : "앱");
      A.key = A.key || (G ? G.keyId() : "app");
      A.repo = A.repo || "";
      A.branch = A.branch || "main";
      A.files = A.files || ["index.html"];
      A.panelSel = A.panelSel || A.panel || "#ccsPanel";
      if (typeof A.panel === "string") A.panel = null;
      SALT = String(A.salt || ("ccv2." + A.key + ".7c1f9a4e5b8d2036"));
      HASHPBK = String(A.hash || "");
      HASHJS = String(A.hashJs || "");
      /* 예전 버전이 남긴 '관리자 통과' 표시를 지운다(위조 가능한 저장값은 쓰지 않는다) */
      try {
        Object.keys(sessionStorage).forEach(function (k) {
          if (k.indexOf("cap.adm.") === 0) sessionStorage.removeItem(k);
        });
      } catch (e) {}
      injectCss();
      var start = function () { mount(); };
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
      else start();
    }

    return {
      init: init,
      open: function () { if (sessionOk()) openConsole(); else showGate(""); },
      gate: showGate,
      isOpen: function () { return sessionOk(); },
      logout: function () { sessionEnd(); purge(); },
      sha256: sha256
    };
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



  /* 관리자 모드 v2 — 일반 화면에 버튼 없음. 로고/타이틀 5회 탭 또는 ?adm=1 → 암호 인증 */
  CCADM.init({
    app: "선행",
    key: "sunhaeng",
    repo: "wewinjps/sunhaeng",
    branch: "main",
    files: ["index.html", "app.js", "i18n.js"],
    panelSel: "#ccsPanel",
    targets: [".brand", ".ccs-gtitle"],
    salt: "ccv2.sunhaeng.7c1f9a4e5b8d2036",
    hash: "6f0fef363995322083eaf81d4bbbc698c56df27f48de4d0842f572ac1ee6ca38",
    hashJs: "36c9905337138437fa915de945d349a5d310204a6a15898ced9d9010aa9e4c85"
  });

  /* 2모드 초기화 — 탭1 앱 고객센터(기존 그대로) · 탭2 ✨ 일반 AI */
  CCSGEN.init({
    key: "sunhaeng",
    tall: true,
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
