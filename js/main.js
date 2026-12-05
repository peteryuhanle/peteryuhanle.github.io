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
  var LABEL = copyBtn.textContent;
  var EMAIL = copyBtn.getAttribute("data-email") || "";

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
    copyText(EMAIL).then(function () {
      showToast("Email copied \u2713  " + EMAIL);
      copyBtn.textContent = "Copied \u2713";
      clearTimeout(labelTimer);
      labelTimer = setTimeout(function () { copyBtn.textContent = LABEL; }, 2200);
    }).catch(function () {
      showToast("Copy failed \u2014 " + EMAIL);
    });
  });
})();
