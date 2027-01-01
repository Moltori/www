// Progressive enhancements for moltori.com; every page reads cleanly without JS.

const LANG_KEY = "moltori.www.lang";
const pageLang = document.documentElement.dataset.lang === "zh" ? "zh" : "en";
const copyLabel = pageLang === "zh" ? "复制" : "Copy";
const copiedLabel = pageLang === "zh" ? "已复制" : "Copied";
const closeLabel = pageLang === "zh" ? "关闭" : "Close";
const previewLabel = pageLang === "zh" ? "预览" : "Preview";

for (const a of document.querySelectorAll(".lang a[data-lang]")) {
  a.addEventListener("click", () => {
    localStorage.setItem(LANG_KEY, a.dataset.lang);
    a.hash = location.hash;
  });
}
const wanted = localStorage.getItem(LANG_KEY);
const twin = wanted && wanted !== pageLang && document.querySelector(`.lang a[data-lang="${wanted}"]`);
if (twin) location.replace(twin.href + location.hash);

// Active section highlight in right outline
const links = [...document.querySelectorAll(".outline a")];
if (links.length) {
  const targets = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  const mark = () => {
    let current = 0;
    targets.forEach((el, i) => {
      if (el && el.getBoundingClientRect().top < 120) current = i;
    });
    links.forEach((a, i) => (i === current ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current")));
  };
  addEventListener("scroll", mark, { passive: true });
  mark();
}

// Prebuilt demo tabs
for (const group of document.querySelectorAll("[data-tabs]")) {
  const buttons = [...group.querySelectorAll("[role='tab']")];
  const panels = [...group.querySelectorAll("[role='tabpanel']")];
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("aria-controls");
      buttons.forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
      panels.forEach((p) => {
        p.hidden = p.id !== target;
      });
    });
  });
}

// Copy buttons on code blocks and hero command cards
for (const pre of document.querySelectorAll("pre")) {
  const code = pre.querySelector("code");
  if (!code) continue;
  const host = pre.closest(".cmd-card") ?? pre;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "copy-btn";
  btn.textContent = copyLabel;
  btn.setAttribute("aria-label", copyLabel);
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(code.textContent.trim());
      btn.textContent = copiedLabel;
      btn.dataset.copied = "true";
      setTimeout(() => {
        btn.textContent = copyLabel;
        delete btn.dataset.copied;
      }, 1500);
    } catch {
      btn.textContent = copyLabel;
    }
  });
  if (host === pre) {
    const wrap = document.createElement("div");
    wrap.className = "code-block";
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);
    wrap.appendChild(btn);
  } else {
    host.classList.add("has-copy");
    host.appendChild(btn);
  }
}

// Image zoom lightbox
const dlg = document.createElement("dialog");
dlg.className = "lightbox";
dlg.innerHTML = `<div class="lb-bar"><span data-lb-title></span><button type="button" class="btn" data-lb-close>${closeLabel}</button></div><img data-lb-img alt="">`;
document.body.appendChild(dlg);
dlg.querySelector("[data-lb-close]").addEventListener("click", () => dlg.close());
dlg.addEventListener("click", (e) => {
  if (e.target === dlg) dlg.close();
});
for (const img of document.querySelectorAll(".shot img, .hero-shot-wrap img, .showcase-media img")) {
  img.style.cursor = "zoom-in";
  img.addEventListener("click", () => {
    dlg.querySelector("[data-lb-img]").src = img.src;
    dlg.querySelector("[data-lb-img]").alt = img.alt;
    dlg.querySelector("[data-lb-title]").textContent = img.alt || previewLabel;
    dlg.showModal();
  });
}
