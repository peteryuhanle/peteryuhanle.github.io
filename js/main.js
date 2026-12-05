/* 共享脚本：主题切换、Technical Skills 横向滚动、复制邮箱
   所有页面共用，每个功能都做了存在性检查，缺元素时静默跳过。 */

/* ---- 1) 主题切换 ---- */
(function () {
  var KEY = "theme";
  var root = document.documentElement;
  var btn = document.getElementById("themeToggle");
  if (!btn) return;

  function apply(t) { root.setAttribute("data-theme", t); }

  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (saved === "dark" || saved === "light") {
    apply(saved);
  } else {
    apply(window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  }

  btn.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    apply(next);
    try { localStorage.setItem(KEY, next); } catch (e) {}
  });
})();

/* ---- 2) Technical Skills 自动横向滚动：克隆第二份内容实现无缝循环 ---- */
(function () {
  var marquee = document.querySelector(".chips-marquee");
  var track = marquee && marquee.querySelector(".chips-track");
  var base = track && track.querySelector(".chips");
  if (!marquee || !track || !base) return;

  var clone = base.cloneNode(true);
  clone.classList.add("chips-clone");
  clone.setAttribute("aria-hidden", "true");
  track.appendChild(clone);
  marquee.classList.add("is-ready");
})();

/* ---- 3) 复制邮箱 ---- */
(function () {
  var copyBtn = document.getElementById("copyEmail");
  var toast = document.getElementById("toast");
  if (!copyBtn || !toast) return;
  var toastTimer = null, labelTimer = null;
  var EMAIL = copyBtn.getAttribute("data-email") || "";

  function lang() { return window.__lang || "en"; }

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2200);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy") ? resolve() : reject(new Error("copy failed"));
      } catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }

  copyBtn.addEventListener("click", function () {
    var zh = lang() === "zh";
    copyText(EMAIL).then(function () {
      showToast((zh ? "已复制邮箱 \u2713  " : "Email copied \u2713  ") + EMAIL);
      copyBtn.textContent = zh ? "已复制 \u2713" : "Copied \u2713";
      clearTimeout(labelTimer);
      labelTimer = setTimeout(function () {
        if (window.applyLang) window.applyLang(lang());
      }, 2200);
    }).catch(function () {
      showToast((zh ? "复制失败，邮箱是 " : "Copy failed \u2014 ") + EMAIL);
    });
  });
})();

/* ---- 4) 中英文切换：元素带 data-zh / data-en 双语属性，按钮切换 + localStorage 记忆 ---- */
(function () {
  var root = document.documentElement;
  var KEY = "lang";
  var btn = document.getElementById("langToggle");
  if (!btn) return;

  function detect() {
    try {
      var saved = localStorage.getItem(KEY);
      if (saved === "zh" || saved === "en") return saved;
    } catch (e) {}
    return (navigator.language || "en").toLowerCase().indexOf("zh") === 0 ? "zh" : "en";
  }

  function apply(lang) {
    if (lang !== "zh" && lang !== "en") lang = "en";
    root.setAttribute("lang", lang === "zh" ? "zh-CN" : "en");
    var nodes = document.querySelectorAll("[data-en]");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var v = el.getAttribute(lang === "zh" ? "data-zh" : "data-en");
      if (v === null) continue;
      if (el.textContent !== v) el.textContent = v;
    }
    var tEl = document.querySelector("title");
    var t = tEl && tEl.getAttribute(lang === "zh" ? "data-title-zh" : "data-title-en");
    if (t) document.title = t;
    btn.textContent = lang === "zh" ? "EN" : "中文";
    btn.setAttribute("aria-label", lang === "zh" ? "Switch to English" : "切换到中文");
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    window.__lang = lang;
    document.dispatchEvent(new CustomEvent("langchange", { detail: { lang: lang } }));
  }

  window.applyLang = apply;
  apply(detect());

  btn.addEventListener("click", function () {
    apply(window.__lang === "zh" ? "en" : "zh");
  });
})();
