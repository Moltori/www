// Minimal progressive behaviours; every page reads cleanly with JS disabled.

const LANG_KEY = "moltori.www.lang";
const pageLang = document.documentElement.dataset.lang;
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

// Showcase tabs (b-a800-06 empirical grounding)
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

// Image zoom lightbox
const dlg = document.createElement("dialog");
dlg.className = "lightbox";
dlg.innerHTML = `<div class="lb-bar"><span data-lb-title></span><button type="button" class="btn" data-lb-close>Close</button></div><img data-lb-img alt="">`;
document.body.appendChild(dlg);
dlg.querySelector("[data-lb-close]").addEventListener("click", () => dlg.close());
dlg.addEventListener("click", (e) => {
  if (e.target === dlg) dlg.close();
});
for (const img of document.querySelectorAll(".shot img")) {
  img.addEventListener("click", () => {
    dlg.querySelector("[data-lb-img]").src = img.src;
    dlg.querySelector("[data-lb-img]").alt = img.alt;
    dlg.querySelector("[data-lb-title]").textContent = img.alt || "Preview";
    dlg.showModal();
  });
}
