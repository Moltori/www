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
const trajRegistry = new Map();
for (const group of document.querySelectorAll("[data-tabs]")) {
  const buttons = [...group.querySelectorAll("[role='tab']")];
  const panels = [...group.querySelectorAll("[role='tabpanel']")];
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("aria-controls");
      buttons.forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
      panels.forEach((p) => {
        const show = p.id === target;
        p.hidden = !show;
        if (show) {
          for (const el of p.querySelectorAll("[data-traj-viewer]")) {
            trajRegistry.get(el)?.wake();
          }
        }
      });
    });
  });
}

// Architecture blueprint protocol-plane highlighting
for (const bp of document.querySelectorAll("[data-arch-blueprint]")) {
  const btns = [...bp.querySelectorAll("[data-arch-filter]")];
  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const lane = btn.dataset.archFilter || "all";
      bp.dataset.activeLane = lane;
      btns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    });
  });
}

// FlowGraph Portals <-> Bus toggle
for (const card of document.querySelectorAll("[data-flow-mode-card]")) {
  const btns = [...card.querySelectorAll("[data-flow-mode]")];
  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.flowMode || "portals";
      card.dataset.mode = mode;
      btns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    });
  });
}

// Zero-dependency WebGL1/WebGL2 3D trajectory player (ported from Moltori MeshViewport.tsx)
const trajDataCache = new Map();
function fetchTraj(src) {
  if (!trajDataCache.has(src)) {
    trajDataCache.set(
      src,
      fetch(src).then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      }),
    );
  }
  return trajDataCache.get(src);
}

const VS = `
attribute vec3 position;
attribute vec3 normal;
uniform mat3 rotation;
uniform vec3 offset, eye, rightAxis, upAxis, backAxis;
uniform vec4 lens;
varying vec3 n, world;
void main() {
  world = rotation * position + offset;
  n = rotation * normal;
  vec3 v = world - eye;
  float depth = -dot(v, backAxis);
  gl_Position = vec4(dot(v,rightAxis)*lens.x, dot(v,upAxis)*lens.y, depth*lens.z-lens.w, depth);
}`;
const FS = `
precision highp float;
varying vec3 n, world;
uniform vec3 eye, center, backdrop;
uniform vec4 tint;
uniform float radius, floorSurface;
void main() {
  vec3 N = normalize(n);
  vec3 V = normalize(eye - world);
  if (dot(N,V) < 0.) N = -N;
  vec3 key = normalize(vec3(-.55,-.65,1.));
  vec3 fill = normalize(vec3(.9,.45,.6));
  float light = .38 + .18 * (.5+.5*N.z) + .42*max(0.,dot(N,key)) + .19*max(0.,dot(N,fill));
  float spec = pow(max(dot(N,normalize(key+V)),0.),36.)*.13;
  vec3 surface = tint.rgb*light + spec;
  if (floorSurface > .5) {
    vec2 p = (world.xy-center.xy)/radius;
    float d2 = dot(p,p);
    vec3 ft = mix(backdrop, surface, .18);
    surface = mix(backdrop, ft*(1.-.24*exp(-2.*d2)), exp(-.07*d2));
  }
  gl_FragColor = vec4(surface, tint.a);
}`;

function createGLRenderer(gl, geoms) {
  const prog = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VS],
    [gl.FRAGMENT_SHADER, FS],
  ]) {
    const sh = gl.createShader(type);
    const hasHigh = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)?.precision;
    gl.shaderSource(sh, hasHigh ? src : "precision mediump float;\n" + src.replace("precision highp float;", ""));
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || "shader");
    gl.attachShader(prog, sh);
    gl.deleteShader(sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || "link");

  const items = geoms.map((g) => {
    const verts = g.v;
    const faces = g.f;
    const bmin = [Infinity, Infinity, Infinity];
    const bmax = [-Infinity, -Infinity, -Infinity];
    for (const p of verts) {
      for (let i = 0; i < 3; i++) {
        if (p[i] < bmin[i]) bmin[i] = p[i];
        if (p[i] > bmax[i]) bmax[i] = p[i];
      }
    }
    const adj = verts.map(() => []);
    const fnorm = faces.map((fc) => {
      const a = verts[fc[0]], b = verts[fc[1]], c = verts[fc[2]];
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const len = Math.hypot(nx, ny, nz);
      if (!len) return null;
      const u = [nx / len, ny / len, nz / len];
      adj[fc[0]].push(u); adj[fc[1]].push(u); adj[fc[2]].push(u);
      return u;
    });
    const tri = new Float32Array(faces.length * 18);
    let cur = 0;
    for (let fi = 0; fi < faces.length; fi++) {
      const fn = fnorm[fi];
      if (!fn) continue;
      for (const idx of faces[fi]) {
        let sx = 0, sy = 0, sz = 0;
        for (const an of adj[idx]) {
          if (an[0] * fn[0] + an[1] * fn[1] + an[2] * fn[2] > 0.86) {
            sx += an[0]; sy += an[1]; sz += an[2];
          }
        }
        const sl = Math.hypot(sx, sy, sz) || 1;
        tri[cur] = verts[idx][0]; tri[cur + 1] = verts[idx][1]; tri[cur + 2] = verts[idx][2];
        tri[cur + 3] = sx / sl; tri[cur + 4] = sy / sl; tri[cur + 5] = sz / sl;
        cur += 6;
      }
    }
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, tri.subarray(0, cur), gl.STATIC_DRAW);
    return { buf, count: cur / 6, bmin, bmax, color: g.c, kind: g.k, body: g.b };
  });

  const u = {};
  for (const k of ["rotation", "offset", "eye", "rightAxis", "upAxis", "backAxis", "lens", "tint", "center", "backdrop", "radius", "floorSurface"]) {
    u[k] = gl.getUniformLocation(prog, k);
  }
  const posLoc = gl.getAttribLocation(prog, "position");
  const nrmLoc = gl.getAttribLocation(prog, "normal");
  let fit = null;

  function computeFit(poses) {
    const bmin = [Infinity, Infinity, Infinity];
    const bmax = [-Infinity, -Infinity, -Infinity];
    const active = items.map((g, i) => ({ g, p: poses[i] })).filter((x) => x.g.count && x.p);
    const moving = active.filter((x) => x.g.kind !== "plane" && x.g.body !== "world");
    const list = moving.length ? moving : active;
    for (const { g, p } of list) {
      for (const x of [g.bmin[0], g.bmax[0]])
        for (const y of [g.bmin[1], g.bmax[1]])
          for (const z of [g.bmin[2], g.bmax[2]]) {
            const wx = p[0] + p[3] * x + p[4] * y + p[5] * z;
            const wy = p[1] + p[6] * x + p[7] * y + p[8] * z;
            const wz = p[2] + p[9] * x + p[10] * y + p[11] * z;
            if (wx < bmin[0]) bmin[0] = wx; if (wx > bmax[0]) bmax[0] = wx;
            if (wy < bmin[1]) bmin[1] = wy; if (wy > bmax[1]) bmax[1] = wy;
            if (wz < bmin[2]) bmin[2] = wz; if (wz > bmax[2]) bmax[2] = wz;
          }
    }
    const sx = bmax[0] - bmin[0], sy = bmax[1] - bmin[1], sz = bmax[2] - bmin[2];
    if (!Number.isFinite(sx)) return { center: [0, 0, 0], radius: 1 };
    return { center: [bmin[0] + sx / 2, bmin[1] + sy / 2, bmin[2] + sz / 2], radius: Math.max(0.0001, Math.hypot(sx, sy, sz) / 2) };
  }

  return {
    draw(canvas, poses, ghost, dark, view) {
      const cw = canvas.clientWidth, ch = canvas.clientHeight;
      if (!cw || !ch) return false;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(cw * dpr)), h = Math.max(1, Math.round(ch * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      const bg = dark ? [0.085, 0.11, 0.165] : [0.945, 0.949, 0.957];
      gl.clearColor(bg[0], bg[1], bg[2], 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (!poses?.length) return false;
      if (!fit) fit = computeFit(poses);
      const { center, radius } = fit;
      const { yaw, pitch, zoom } = view;
      const back = [Math.cos(yaw) * Math.cos(pitch), Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch)];
      const right = [-Math.sin(yaw), Math.cos(yaw), 0];
      const up = [-Math.cos(yaw) * Math.sin(pitch), -Math.sin(yaw) * Math.sin(pitch), Math.cos(pitch)];
      const focal = 2.6, aspect = w / h;
      const dist = (radius * (1.16 * Math.hypot(1, focal / Math.min(1, aspect)))) / zoom;
      const eye = [center[0] + back[0] * dist, center[1] + back[1] * dist, center[2] + back[2] * dist];
      const near = Math.max(radius * 0.001, dist - radius * 4), far = dist + 150 * radius;

      gl.useProgram(prog);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.uniform3fv(u.backdrop, bg);
      gl.uniform3fv(u.eye, eye);
      gl.uniform3fv(u.rightAxis, right);
      gl.uniform3fv(u.upAxis, up);
      gl.uniform3fv(u.backAxis, back);
      gl.uniform4f(u.lens, focal / aspect, focal, (far + near) / (far - near), (2 * near * far) / (far - near));
      gl.uniform3fv(u.center, center);
      gl.uniform1f(u.radius, radius);
      gl.enableVertexAttribArray(posLoc);
      gl.enableVertexAttribArray(nrmLoc);

      const pass = (list, overlay) => {
        for (let i = 0; i < items.length; i++) {
          const g = items[i], t = list[i];
          if (!t || !g.count) continue;
          if (overlay && (g.kind === "plane" || t.every((val, k) => Math.abs(val - poses[i][k]) < 0.0001))) continue;
          gl.bindBuffer(gl.ARRAY_BUFFER, g.buf);
          gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 24, 0);
          gl.vertexAttribPointer(nrmLoc, 3, gl.FLOAT, false, 24, 12);
          gl.uniformMatrix3fv(u.rotation, false, [t[3], t[6], t[9], t[4], t[7], t[10], t[5], t[8], t[11]]);
          gl.uniform3f(u.offset, t[0], t[1], t[2]);
          const col = overlay ? (dark ? [0.22, 0.74, 0.97] : [0.01, 0.52, 0.78]) : g.color;
          gl.uniform4f(u.tint, col[0], col[1], col[2], overlay ? 0.36 : 1);
          gl.uniform1f(u.floorSurface, g.kind === "plane" ? 1 : 0);
          gl.drawArrays(gl.TRIANGLES, 0, g.count);
        }
      };

      pass(poses, false);
      if (ghost && ghost.length === poses.length) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        pass(ghost, true);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
      return true;
    },
  };
}

const darkQuery = window.matchMedia?.("(prefers-color-scheme: dark)");
for (const el of document.querySelectorAll("[data-traj-viewer]")) {
  const canvas = el.querySelector(".traj-canvas");
  const playBtn = el.querySelector("[data-traj-play]");
  const scrub = el.querySelector("[data-traj-scrub]");
  const ghostBtn = el.querySelector("[data-traj-ghost]");
  const resetBtn = el.querySelector("[data-traj-reset]");
  const readout = el.querySelector("[data-traj-readout]");
  const src = el.dataset.trajSrc;
  const playLabel = el.dataset.labelPlay || "Play";
  const pauseLabel = el.dataset.labelPause || "Pause";

  const homeView = { yaw: -0.92, pitch: 0.32, zoom: 1.05 };
  let view = { ...homeView };
  let frameIdx = Number(scrub?.value || 18);
  let showGhost = true;
  let playing = false;
  let timer = 0;
  let data = null;
  let renderer = null;
  let loading = false;
  let drag = null;

  const paint = () => {
    if (!renderer || !data || !canvas) return;
    const f = data.frames[frameIdx];
    const g = showGhost && data.ghost_frames?.[frameIdx] ? data.ghost_frames[frameIdx].p : null;
    if (f && renderer.draw(canvas, f.p, g, Boolean(darkQuery?.matches), view)) {
      el.dataset.webglReady = "true";
      if (readout) readout.textContent = `${frameIdx + 1}/${data.frames.length} · ${Number(f.t).toFixed(2)}s`;
    }
  };

  const stopPlay = () => {
    playing = false;
    if (timer) {
      clearInterval(timer);
      timer = 0;
    }
    if (playBtn) {
      playBtn.textContent = playLabel;
      playBtn.setAttribute("aria-label", playLabel);
    }
  };

  const ensureLoaded = async () => {
    if (renderer) {
      paint();
      return;
    }
    if (loading || !src || !canvas) return;
    loading = true;
    try {
      data = await fetchTraj(src);
      if (scrub) scrub.max = String(Math.max(0, data.frames.length - 1));
      frameIdx = Math.min(frameIdx, Math.max(0, data.frames.length - 1));
      const gl =
        canvas.getContext("webgl2", { antialias: true, alpha: false, preserveDrawingBuffer: true }) ||
        canvas.getContext("webgl", { antialias: true, alpha: false, preserveDrawingBuffer: true });
      if (!gl) return;
      renderer = createGLRenderer(gl, data.geoms);
      paint();
    } catch {
      // Keep crisp SVG kinematic fallback visible on error or missing WebGL.
    } finally {
      loading = false;
    }
  };

  playBtn?.addEventListener("click", () => {
    if (!data) {
      void ensureLoaded();
      return;
    }
    if (playing) {
      stopPlay();
    } else {
      playing = true;
      playBtn.textContent = pauseLabel;
      playBtn.setAttribute("aria-label", pauseLabel);
      timer = window.setInterval(() => {
        if (!canvas || canvas.clientWidth === 0 || document.visibilityState !== "visible") return;
        frameIdx = (frameIdx + 1) % data.frames.length;
        if (scrub) scrub.value = String(frameIdx);
        paint();
      }, 95);
    }
  });

  scrub?.addEventListener("input", () => {
    frameIdx = Number(scrub.value);
    paint();
  });

  ghostBtn?.addEventListener("click", () => {
    showGhost = !showGhost;
    ghostBtn.setAttribute("aria-pressed", String(showGhost));
    paint();
  });

  resetBtn?.addEventListener("click", () => {
    view = { ...homeView };
    paint();
  });

  canvas?.addEventListener("pointerdown", (e) => {
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: view.yaw, pitch: view.pitch };
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas?.addEventListener("pointermove", (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    view.yaw = drag.yaw - (e.clientX - drag.x) * 0.008;
    view.pitch = Math.max(-1.1, Math.min(1.2, drag.pitch + (e.clientY - drag.y) * 0.007));
    paint();
  });
  const endDrag = (e) => {
    if (drag && drag.id === e.pointerId) drag = null;
  };
  canvas?.addEventListener("pointerup", endDrag);
  canvas?.addEventListener("pointercancel", endDrag);
  canvas?.addEventListener(
    "wheel",
    (e) => {
      if (!renderer) return;
      e.preventDefault();
      view.zoom = Math.max(0.65, Math.min(2.4, view.zoom * (e.deltaY < 0 ? 1.08 : 0.92)));
      paint();
    },
    { passive: false },
  );

  darkQuery?.addEventListener?.("change", paint);
  new ResizeObserver(() => {
    if (canvas && canvas.clientWidth > 0) paint();
  }).observe(el);

  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((en) => en.isIntersecting)) {
        void ensureLoaded();
      } else if (playing) {
        stopPlay();
      }
    },
    { rootMargin: "120px" },
  );
  io.observe(el);

  trajRegistry.set(el, {
    wake() {
      void ensureLoaded();
      requestAnimationFrame(paint);
    },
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
