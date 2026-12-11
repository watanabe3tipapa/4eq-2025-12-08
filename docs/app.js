/* 地震発生時ダッシュボード 共通スクリプト */
(function () {
  "use strict";
  var LS = "eqdash:v1:";
  window.EQ = {
    VERSION: "3.0.0",
    UPDATED: "2026-12-11",
    get: function (key, fallback) {
      try {
        var v = localStorage.getItem(LS + key);
        return v === null ? fallback : JSON.parse(v);
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem(LS + key, JSON.stringify(value)); } catch (e) {}
    },
    copyText: function (text) {
      function done() { return Promise.resolve(true); }
      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text).then(done, function () { return fallback(text); });
      }
      return fallback(text);
    },
    downloadText: function (filename, text, mime) {
      var blob = new Blob([text], { type: (mime || "text/plain") + ";charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    },
    announce: function (msg) {
      var el = document.getElementById("liveRegion");
      if (el) { el.textContent = ""; setTimeout(function () { el.textContent = msg; }, 50); }
    },
    speak: function (text) {
      if (!("speechSynthesis" in window)) return false;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = document.documentElement.lang || "ja-JP";
      u.rate = 1.0;
      window.speechSynthesis.speak(u);
      return true;
    }
  };
  function fallback(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.left = "-9999px";
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) {}
    ta.remove();
    return Promise.resolve(ok);
  }

  /* テーマ（ダークモード） */
  function applyTheme(t) {
    if (!t) t = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", t);
    var btn = document.getElementById("themeToggle");
    if (btn) btn.textContent = t === "dark" ? "☀️ ライト" : "🌙 ダーク";
    EQ.set("theme", t);
  }
  window.EQ.applyTheme = applyTheme;

  /* フォントサイズ */
  function applyFont(f) {
    f = f || "md";
    document.documentElement.setAttribute("data-font", f);
    EQ.set("font", f);
    var sel = document.getElementById("fontSelect");
    if (sel) sel.value = f;
  }
  window.EQ.applyFont = applyFont;

  document.addEventListener("DOMContentLoaded", function () {
    applyTheme(EQ.get("theme", null));
    applyFont(EQ.get("font", "md"));

    var themeBtn = document.getElementById("themeToggle");
    if (themeBtn) themeBtn.addEventListener("click", function () {
      applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
    });
    var fontSel = document.getElementById("fontSelect");
    if (fontSel) fontSel.addEventListener("change", function () { applyFont(fontSel.value); });

    /* オフライン検出 */
    function updateOnline() {
      var notice = document.getElementById("offlineNotice");
      if (notice) notice.classList.toggle("show", !navigator.onLine);
      var el = document.getElementById("onlineState");
      if (el) {
        el.textContent = navigator.onLine ? "オンライン" : "オフライン";
        el.className = "badge " + (navigator.onLine ? "badge-ok" : "badge-danger");
      }
    }
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    updateOnline();

    /* Service Worker */
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("service-worker.js")
          .then(function (reg) { console.log("SW registered:", reg.scope); })
          .catch(function (err) { console.log("SW registration failed:", err); });
      });
    }
  });
})();
