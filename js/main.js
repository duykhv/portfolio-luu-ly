"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const NS = "http://www.w3.org/2000/svg";

/* ---------- Âm thanh ---------- */
let ac = null, soundOn = false;
const sBtn = $(".sound");
sBtn.onclick = () => {
  soundOn = !soundOn;
  if (soundOn) { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); }
  sBtn.setAttribute("aria-pressed", soundOn);
  sBtn.textContent = "Âm thanh: " + (soundOn ? "bật" : "tắt");
  boing(1);
};
function boing(p = 1) {
  if (!soundOn) return;
  const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
  o.type = "sine"; o.frequency.setValueAtTime(190 * p, t); o.frequency.exponentialRampToValueAtTime(420 * p, t + .1); o.frequency.exponentialRampToValueAtTime(230 * p, t + .45);
  l.frequency.value = 17; lg.gain.value = 34; l.connect(lg).connect(o.frequency);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.2, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .5);
  o.connect(g).connect(ac.destination); o.start(t); l.start(t); o.stop(t + .55); l.stop(t + .55);
}

/* ---------- Thạch: mọi nét vẽ cùng uốn theo lò xo ---------- */
const jellies = new Set(); let raf = 0;
function parse(d) {
  return d.match(/[MLCQZ]|-?\d*\.?\d+/g).map(v => /[A-Z]/.test(v) ? v : +v);
}
class Jelly {
  constructor(svg, { base, top, cx }) {
    Object.assign(this, { svg, base, h: base - top, cx, b: 0, vb: 0, s: 0, vs: 0, w: 0, vw: 0, lx: 0, ly: 0, hold: null });
    this.parts = [];
    $$(".jelly path, .jelly ellipse", svg).forEach(el => {
      if (el.tagName === "ellipse") {
        const [x, y, a, c] = ["cx", "cy", "rx", "ry"].map(k => +el.getAttribute(k)), k = .5523, p = document.createElementNS(NS, "path");
        for (const at of el.attributes) if (!["cx", "cy", "rx", "ry"].includes(at.name)) p.setAttribute(at.name, at.value);
        p.setAttribute("d", `M ${x - a} ${y} C ${x - a} ${y - c * k} ${x - a * k} ${y - c} ${x} ${y - c} C ${x + a * k} ${y - c} ${x + a} ${y - c * k} ${x + a} ${y} C ${x + a} ${y + c * k} ${x + a * k} ${y + c} ${x} ${y + c} C ${x - a * k} ${y + c} ${x - a} ${y + c * k} ${x - a} ${y} Z`);
        el.replaceWith(p); el = p;
      }
      this.parts.push({ el, t: parse(el.getAttribute("d")), pup: el.classList.contains("pup") });
    });
    this.draw();
  }
  draw() {
    const { base, h, cx, b, s, w } = this;
    for (const p of this.parts) {
      let out = "", isX = true, x = 0;
      for (const v of p.t) {
        if (typeof v === "string") { out += v; isX = true; continue; }
        if (isX) { x = v + (p.pup ? this.lx : 0); isX = false; continue; }
        const y = v + (p.pup ? this.ly : 0), k = Math.max(-.1, (base - y) / h), kk = Math.min(k, 1.35);
        const nx = cx + (x - cx) * (1 - s * .55 * (.6 + .4 * Math.sin(Math.min(1, Math.max(0, k)) * Math.PI))) + b * kk * Math.abs(kk) + w * Math.sin(kk * Math.PI * 1.5);
        const ny = base - (base - y) * (1 + s) + Math.abs(b) * .0012 * (x - cx) * Math.sign(b) * kk;
        out += " " + nx.toFixed(1) + " " + ny.toFixed(1); isX = true;
      }
      p.el.setAttribute("d", out);
    }
  }
  step(dt) {
    if (this.hold) { this.b += (this.hold.b - this.b) * .35; this.s += (this.hold.s - this.s) * .35; this.vb = this.vs = 0; }
    else {
      this.vb += (-190 * this.b - 5 * this.vb) * dt; this.b += this.vb * dt;
      this.vs += (-260 * this.s - 6 * this.vs) * dt; this.s += this.vs * dt;
    }
    this.vw += (-420 * this.w - 7 * this.vw) * dt; this.w += this.vw * dt;
    this.s = Math.max(-.4, Math.min(.4, this.s)); this.b = Math.max(-90, Math.min(90, this.b));
    this.draw();
    return this.hold || Math.abs(this.b) + Math.abs(this.w) > .15 || Math.abs(this.s) > .001 || Math.abs(this.vb) + Math.abs(this.vw) > 2 || Math.abs(this.vs) > .02;
  }
  poke(dir = 1, f = 1) {
    if (calm) f *= .25;
    this.vb += dir * 430 * f; this.vs -= 2.6 * f; this.vw += dir * 150 * f; this.wake();
  }
  wake() { jellies.add(this); if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
}
let last = 0;
function loop(t) {
  const dt = Math.min(.032, (t - last) / 1000); last = t;
  jellies.forEach(j => { const a = j.step(dt / 2), b = j.step(dt / 2); if (!a && !b) { j.b = j.s = j.w = 0; j.draw(); jellies.delete(j); } });
  raf = jellies.size ? requestAnimationFrame(loop) : 0;
}

/* ---------- Hạt đường, tim ---------- */
const cv = $("#fx"), cx = cv.getContext("2d"); let bits = [], fxOn = false;
const size = () => { cv.width = innerWidth; cv.height = innerHeight; }; size(); addEventListener("resize", size);
const COL = ["#FFD65C", "#fff", "#8170D0", "#E23B47", "#9A4F1C", "#F2909C"];
function burst(x, y, n = 18, heart = false) {
  if (calm) return;
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 120 + Math.random() * 320; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 220, r: Math.random() * 6, vr: Math.random() * 10 - 5, c: COL[i % COL.length], l: 1.3, h: heart && i % 3 === 0 }); }
  if (!fxOn) { fxOn = true; fxT = performance.now(); requestAnimationFrame(fx); }
}
let fxT = 0;
function fx(t) {
  const dt = Math.min(.04, (t - fxT) / 1000); fxT = t; cx.clearRect(0, 0, cv.width, cv.height);
  bits = bits.filter(b => (b.l -= dt) > 0 && b.y < cv.height + 30);
  for (const b of bits) {
    b.vy += 820 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
    cx.save(); cx.translate(b.x, b.y); cx.rotate(b.h ? 0 : b.r); cx.globalAlpha = Math.min(1, b.l * 2); cx.fillStyle = b.c; cx.strokeStyle = "#512B12"; cx.lineWidth = 1.5; cx.beginPath();
    if (b.h) { cx.fillStyle = "#F2607A"; cx.moveTo(0, 7); cx.bezierCurveTo(-15, -4, -6, -14, 0, -5); cx.bezierCurveTo(6, -14, 15, -4, 0, 7); } else cx.roundRect(-7, -2.5, 14, 5, 2.5);
    cx.fill(); cx.stroke(); cx.restore();
  }
  if (bits.length) requestAnimationFrame(fx); else { fxOn = false; cx.clearRect(0, 0, cv.width, cv.height); }
}

/* ---------- Flan ở đầu trang ---------- */
const flanEl = $("#flan");
const napEl = flanEl.cloneNode(true), servedEl = flanEl.cloneNode(true);
[napEl, servedEl].forEach(e => { e.removeAttribute("id"); $("defs", e).remove(); });
const FL = { base: 412, top: 94, cx: 220 };
const flan = new Jelly(flanEl, FL), hint = $(".hint"), pokeBtn = $(".poke");
const SAY = ["Ui, nhột!", "Rung rinh rung rinh", "Đừng ăn mình nha", "Thêm caramel đi", "Gâu!", "Mềm không?"]; let said = 0;
function speak(s) { hint.textContent = s; hint.classList.remove("pop"); void hint.offsetWidth; hint.classList.add("pop"); }
let drag = null;
pokeBtn.addEventListener("pointerdown", e => { pokeBtn.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, m: 0 }; });
pokeBtn.addEventListener("pointermove", e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.m = Math.max(drag.m, Math.hypot(dx, dy));
  if (drag.m > 6) { flan.hold = { b: Math.max(-85, Math.min(85, dx * .6)), s: Math.max(-.32, Math.min(.32, -dy / 420)) }; flan.wake(); }
});
const drop = () => { if (!drag) return; const m = drag.m; drag = null; if (flan.hold) { flan.hold = null; flan.vw += 90; flan.wake(); if (m > 6) { boing(1.2); speak("Buông ra là nảy liền"); } } dragged = m > 6; };
let dragged = false;
pokeBtn.addEventListener("pointerup", drop); pokeBtn.addEventListener("pointercancel", drop);
pokeBtn.addEventListener("click", e => {
  if (dragged) { dragged = false; return; }
  const r = pokeBtn.getBoundingClientRect(), x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 3;
  flan.poke(x < r.left + r.width / 2 ? 1 : -1); boing(.9 + Math.random() * .3); burst(x, y, 14, true); speak(SAY[said++ % SAY.length]);
});
addEventListener("pointermove", e => {
  if (e.pointerType === "touch" || scrollY > innerHeight) return;
  const r = flanEl.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 200);
  flan.lx = dx / d * 5 * k; flan.ly = dy / d * 5 * k; if (!jellies.has(flan)) flan.draw();
});
if (!calm) setInterval(() => { if (!document.hidden && scrollY < innerHeight && !drag) { flan.poke(Math.random() < .5 ? 1 : -1, .16); flanEl.classList.add("blink"); setTimeout(() => flanEl.classList.remove("blink"), 150); } }, 3800);

/* Đồ trang trí */
let tops; try { tops = JSON.parse(localStorage.getItem("ly-top")); } catch { } if (!Array.isArray(tops)) tops = ["anh-dao"];
function dress() {
  [flanEl, napEl, servedEl].forEach(s => $$("[data-top]", s).forEach(g => g.style.display = tops.includes(g.dataset.top) ? "" : "none"));
  $$(".tray button").forEach(b => b.setAttribute("aria-pressed", tops.includes(b.dataset.t)));
}
$$(".tray button").forEach(b => b.onclick = () => {
  const k = b.dataset.t, on = !tops.includes(k); tops = on ? [...tops, k] : tops.filter(t => t !== k);
  try { localStorage.setItem("ly-top", JSON.stringify(tops)); } catch { }
  dress(); flan.poke(Math.random() < .5 ? 1 : -1, .55); boing(on ? 1.3 : .8); if (on) speak("Xinh chưa?");
});
dress();

/* ---------- Tủ lạnh ---------- */
const ICON = [
  '<path d="M-17 -10H-5L-1 -5H17V13H-17Z"/>', '<circle cx="-3" cy="-3" r="10"/><path d="M5 5L15 15"/>',
  '<path d="M-17 -12H17V8H0L-9 16V8H-17Z"/><path d="M-8 -2H8"/>', '<circle cx="-8" cy="-6" r="6"/><circle cx="9" cy="-6" r="6"/><path d="M-18 13C-18 0 1 0 1 13ZM1 13C1 1 19 1 19 13Z"/>',
  '<path d="M0 -16L4 -4L16 0L4 4L0 16L-4 4L-16 0L-4 -4Z"/>', '<path d="M0 -16L14 -10V1C14 9 6 14 0 17C-6 14 -14 9 -14 1V-10Z"/><path d="M-6 0L-1 5L7 -5"/>'];
function pudding(i) {
  const p = BAI[i], id = "p" + i + "_" + Math.random().toString(36).slice(2, 6);
  return `<svg viewBox="0 0 240 230" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${p.a}"/><stop offset="1" stop-color="${p.b}"/></linearGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="-60" y="-60" width="360" height="340"><rect x="-60" y="-60" width="360" height="340" fill="#fff"/><circle cx="178" cy="88" r="28" fill="#000"/></mask></defs>
  <ellipse cx="120" cy="204" rx="106" ry="18" fill="#FFFDF6" stroke="#512B12" stroke-width="4"/><ellipse cx="120" cy="200" rx="84" ry="11" fill="${p.cap}" opacity=".8"/>
  <g class="jelly" data-mask="${id}m" stroke="#512B12" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
  <path fill="url(#${id})" d="M66 88 C 66 70 88 64 120 64 C 152 64 174 70 174 88 L 192 182 C 194 198 166 204 120 204 C 74 204 46 198 48 182 Z"/>
  <path fill="#fff" opacity=".5" stroke="none" d="M70 118 C 66 138 63 152 61 166 C 60 174 68 174 69 166 C 72 150 75 136 78 120 C 79 111 72 110 70 118 Z"/>
  <path fill="${p.cap}" d="M62 92 C 60 66 84 58 120 58 C 156 58 180 66 178 92 C 178 110 164 110 162 97 C 160 88 152 88 150 98 C 148 122 130 122 128 100 C 126 90 116 90 114 98 C 112 110 98 110 96 99 C 94 90 86 90 84 101 C 81 120 63 114 62 92 Z"/>
  <path fill="#fff" opacity=".4" stroke="none" d="M78 78 C 88 68 108 65 128 66 C 134 67 134 71 128 72 C 108 72 94 75 84 82 C 79 85 75 82 78 78 Z"/>
  <path fill="#3A1D0B" stroke="none" d="M94 140 C 94 131 104 131 104 140 C 104 150 94 150 94 140 Z"/><path fill="#3A1D0B" stroke="none" d="M136 140 C 136 131 146 131 146 140 C 146 150 136 150 136 140 Z"/>
  <path fill="none" d="M113 148 C 116 154 124 154 127 148"/>
  <path fill="#EFC27A" d="M118 66 L 118 24 L 123 24 L 123 66 Z"/></g>
  <g class="bite" stroke="#512B12" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path fill="${p.a}" d="M166 62.7A28 28 0 0 0 178 116C160 106 155 80 166 62.7Z"/></g><g class="flag" stroke="#512B12" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="none"><circle cx="120" cy="27" r="25" fill="#FFFDF6"/><g transform="translate(120 27) scale(.72)" fill="${p.b}" stroke-width="4.6">${ICON[i]}</g></g></svg>`;
}
const PJ = { base: 204, top: 58, cx: 120 };
const shelves = $("#shelves");
BAI.forEach((p, i) => {
  const b = document.createElement("button"); b.type = "button"; b.className = "cup";
  b.innerHTML = `${pudding(i)}<span class="tag"><b>Bài ${i + 1}</b><span>${p.t}</span></span>`;
  b.insertAdjacentHTML("beforeend", `<svg class="spoon" viewBox="0 0 60 150" aria-hidden="true"><g stroke="#512B12" stroke-width="4"><path d="M26 60H34L37 138Q30 148 23 138Z" fill="#D8DDE8"/><ellipse cx="30" cy="34" rx="20" ry="28" fill="#EEF1F7"/><ellipse class="bit" cx="30" cy="30" rx="16" ry="19" fill="${p.b}"/></g></svg><span class="word"><b lang="en">${TU[i][0]}</b> ${TU[i][2]}</span>`);
  shelves.append(b); const j = new Jelly($("svg", b), PJ), f = $(".flag", b);
  // cờ đứng yên theo thân thạch
  const d0 = j.draw.bind(j); j.draw = () => { d0(); f.setAttribute("transform", `translate(${(j.b * 1.2).toFixed(1)} ${(-j.s * 170).toFixed(1)})`); };
  b.addEventListener("pointerenter", () => j.poke(Math.random() < .5 ? 1 : -1, .32));
  let busy = false;
  b.onclick = () => {
    if (busy) return; if (calm) return openB(i);
    busy = true; b.classList.add("scoop");
    setTimeout(() => { j.poke(-1, .7); boing(1 + i * .08); mark(i); }, 330);
    setTimeout(() => { busy = false; b.classList.remove("scoop"); openB(i); }, 800);
  };
});
const fridge = $("#fridge"), door = $(".door"), dBtn = $("#doorBtn");
function setDoor(o) {
  fridge.classList.toggle("open", o); shelves.inert = !o; door.inert = o; dBtn.textContent = o ? "Đóng cửa tủ" : "Mở cửa tủ";
}
let touched = false; setDoor(false);
door.onclick = () => { touched = true; setDoor(true); boing(.7); };
dBtn.onclick = () => { touched = true; setDoor(!fridge.classList.contains("open")); };
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); setTimeout(() => { if (!touched) setDoor(true); }, 700); } }, { threshold: .3 }).observe(fridge);

/* ---------- Thẻ tích dấu ---------- */
let seen; try { seen = JSON.parse(localStorage.getItem("ly-xem")); } catch { } if (!Array.isArray(seen)) seen = [];
let fresh = false; const toast = $(".toast"), stamps = $("#stamps"); let tt;
BAI.forEach((p, i) => {
  const b = document.createElement("button"); b.type = "button"; b.style.setProperty("--b", p.b); b.style.setProperty("--r", [-9, 7, -4, 10, -7, 5][i] + "deg");
  b.innerHTML = `<i>${i + 1}</i><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27" fill="none" stroke="currentColor" stroke-width="3.5" stroke-dasharray="5 4"/><g fill="currentColor"><ellipse cx="17" cy="27" rx="4.4" ry="6"/><ellipse cx="26" cy="18" rx="4.6" ry="6.4"/><ellipse cx="36" cy="18" rx="4.6" ry="6.4"/><ellipse cx="44" cy="27" rx="4.4" ry="6"/><path d="M30.500 27C38 27 43 37 41 42C39 47 34 44 30.500 44S22 47 20 42C18 37 23 27 30.500 27Z"/></g></svg>`;
  b.onclick = () => openB(i); stamps.append(b);
});
function card() {
  $$("button", stamps).forEach((b, i) => { const o = seen.includes(i); b.classList.toggle("on", o); b.setAttribute("aria-label", `Mở bài ${i + 1}, ${o ? "đã đóng dấu" : "chưa đóng dấu"}`); });
  $("#cardN").textContent = seen.length === 6 ? "Đủ sáu dấu! Cảm ơn bạn đã ghé hết tiệm." : `Đọc một bài được một dấu chân. Bạn có ${seen.length}/6 dấu.`;
  $$(".cup").forEach((c, i) => { if (seen.includes(i)) { c.classList.add("eaten"); const g = $(".jelly", c); g.setAttribute("mask", `url(#${g.dataset.mask})`); } });
}
function mark(i) {
  if (seen.includes(i)) return; seen.push(i); fresh = true;
  try { localStorage.setItem("ly-xem", JSON.stringify(seen)); } catch { } card();
}
function thank() {
  if (!fresh) return; fresh = false; const all = seen.length === 6;
  toast.textContent = all ? "Đủ 6 dấu rồi, cả đàn ra ăn mừng!" : `Đã đóng dấu ${seen.length}/6 vào thẻ khách quen`;
  toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("on"), all ? 5000 : 2600);
  if (all) { [.2, .5, .8].forEach((x, k) => setTimeout(() => { burst(innerWidth * x, innerHeight * .45, 40, true); boing(1 + k * .2); }, k * 260)); dispatchEvent(new Event("ly-du")); }
}
card();

/* ---------- Hộp thoại bài ---------- */
const enBtn = $(".d-en button"); if (!("speechSynthesis" in window)) enBtn.hidden = true;
enBtn.onclick = () => { const u = new SpeechSynthesisUtterance(TU[cur][0]); u.lang = "en-GB"; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u); };
const dlg = $("#dlg"), body = $(".d-body"); let cur = 0;
function fill(i) {
  cur = i; const p = BAI[i]; mark(i); $(".d-en span").innerHTML = `<b lang="en">${TU[i][0]}</b> ${TU[i][1]}: ${TU[i][2]}`; dlg.style.setProperty("--a", p.a); dlg.style.setProperty("--b", p.b); dlg.style.setProperty("--cap", p.cap);
  $(".d-no").textContent = `Bài ${i + 1}, vị ${p.vi.toLowerCase()}`; $("#dT").textContent = p.t; $(".d-pud").innerHTML = pudding(i);
  const j = new Jelly($(".d-pud svg"), PJ); setTimeout(() => j.poke(1, .7), 250);
  const wait = s => `<p class="wait">${s}</p>`;
  let h = `<section><h3>Mục tiêu</h3><p>${p.goal}</p></section><section><h3>Quá trình thực hiện</h3>${p.process ? `<ol>${p.process.map(x => `<li>${x}</li>`).join("")}</ol>` : wait("Đang chờ báo cáo của Ly.")}</section><section><h3>Sản phẩm</h3>`;
  if (p.table) h += `<div class="tbl" tabindex="0" aria-label="Bảng đánh giá nguồn"><table><thead><tr>${p.table.head.map(x => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${p.table.rows.map(r => `<tr>${r.map(x => `<td>${x.replace(/&/g, "&amp;")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  if (p.images) h += `<div class="shots">${p.images.map(m => `<a href="${m.src}" target="_blank" rel="noopener"><img loading="lazy" src="${m.src}" alt="${m.alt}"></a>`).join("")}</div>`;
  if (p.pages) h += `<h3 class="rp">Báo cáo đầy đủ</h3><div class="pages" tabindex="0" aria-label="Báo cáo bài ${i + 1}">${Array.from({ length: p.pages }, (_, k) => `<img loading="lazy" src="assets/pages/b${i + 1}-${k + 1}.webp" alt="Trang ${k + 1}">`).join("")}</div>`;
  if (p.pdf) h += `<p><a class="btn" href="${p.pdf}" download>Tải PDF</a></p>`;
  if (!p.images && !p.pages && !p.pdf) h += wait("Phần pudding này còn đang làm lạnh. File sẽ có ở đây khi Ly nộp bài.");
  body.innerHTML = h + "</section>"; dlg.scrollTop = 0;
}
function openB(i) { fill(i); if (!dlg.open) { dlg.showModal(); history.pushState({ b: 1 }, ""); document.documentElement.style.overflow = "hidden"; } }
const shut = () => { if (dlg.open) dlg.close(); };
dlg.addEventListener("close", () => { thank(); document.documentElement.style.overflow = ""; if (history.state && history.state.b) history.back(); });
addEventListener("popstate", shut);
$(".x").onclick = shut; dlg.addEventListener("click", e => { if (e.target === dlg) shut(); });
$$(".d-nav button").forEach(b => b.onclick = () => { boing(1.1); fill((cur + +b.dataset.d + 6) % 6); });

/* ---------- Khuôn pudding ---------- */
const layers = $$(".mould .ly"), flip = $("#flip"), kitchen = $(".kitchen"), served = $("#served"); let n = 0;
served.append(servedEl); const sj = new Jelly(servedEl, FL);
const scene = $(".scene"), flow = $(".flow"), yolk = $(".yolk"), drops = $$(".drops circle"), wait = ms => new Promise(r => setTimeout(r, ms));
const HOME = [[70, 236], [172, 236], [262, 236], [356, 236]], POUR = [[230, 322, 0], [313, 271, -115], [290, 282, -115], [276, 290, -70]], TINT = ["", "#FFFDF6", "#C9B8F5", "#9A4F1C"];
const at = ([x, y, r = 0]) => `translate(${x}px, ${y}px) rotate(${r}deg)`;
async function act(i, fillUp) {
  const it = $(`.it[data-i="${i}"]`); if (calm) { fillUp(); return; }
  const move = (a, b, ms) => it.animate([{ transform: at(a) }, { transform: at(b) }], { duration: ms, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" }).finished;
  const H = HOME[i], P = POUR[i]; await move(H, [P[0], P[1], 0], 380);
  if (i === 0) {
    it.classList.add("crack"); boing(1.6);
    yolk.animate([{ transform: "translate(230px, 300px) scale(.7, 1)", opacity: 1 }, { transform: "translate(230px, 496px) scale(1.15, .85)", opacity: 1 }, { transform: "translate(230px, 500px)", opacity: 0 }], { duration: 640, easing: "ease-in" });
    await wait(420); fillUp(); await wait(420);
  } else {
    await move([P[0], P[1], 0], P, 260); boing(.7 + i * .1);
    if (i === 2) { drops.forEach((d, k) => { d.style.fill = "#7A4528"; d.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(180px)", opacity: 1 }], { duration: 460, delay: k * 190, easing: "ease-in" }); }); await wait(430); fillUp(); await wait(480); }
    else { flow.style.fill = TINT[i]; flow.animate([{ transform: "scaleY(0)", opacity: 1 }, { transform: "scaleY(1)", opacity: 1, offset: .25 }, { transform: "scaleY(1)", opacity: 1, offset: .8 }, { transform: "scaleY(1)", opacity: 0 }], { duration: 1100 }); await wait(260); fillUp(); await wait(780); }
    await move(P, [P[0], P[1], 0], 220);
  }
  if (i === 0) it.classList.add("gone"); await move([P[0], P[1], 0], H, 340); it.getAnimations().forEach(x => x.cancel());
}
let line = Promise.resolve();
$$(".recipe button").forEach(b => b.onclick = () => {
  const li = b.closest("li"), i = +b.dataset.l; b.dataset.old = b.dataset.old || b.textContent; b.disabled = true; b.textContent = "Đang làm";
  line = line.then(() => act(i, () => {
    layers[n].setAttribute("fill", getComputedStyle(li).getPropertyValue("--c")); layers[n].classList.add("in"); n++;
    if (n === 4 && i === 3) kitchen.classList.add("full");
    b.textContent = "Đã vào khuôn"; li.classList.add("done");
  })).then(() => { flip.disabled = n < 4; flip.textContent = n < 4 ? `Úp khuôn (${n}/4)` : "Úp khuôn ra đĩa"; });
});
flip.onclick = () => {
  if (kitchen.classList.contains("out")) {
    kitchen.classList.remove("out", "full"); $$(".it").forEach(e => e.classList.remove("crack", "gone")); n = 0; layers.forEach(l => l.classList.remove("in"));
    $$(".recipe button").forEach(b => { b.disabled = false; b.textContent = b.dataset.old; b.closest("li").classList.remove("done"); });
    flip.disabled = true; flip.textContent = "Úp khuôn (0/4)"; return;
  }
  kitchen.classList.add("out"); flip.textContent = "Làm mẻ khác";
  setTimeout(() => { sj.poke(1, 1.1); boing(.8); const r = served.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 60, true); }, calm ? 0 : 750);
};

/* ---------- Flan ngủ ---------- */
const nap = $("#nap"); napEl.classList.add("sleep"); nap.append(napEl); const nj = new Jelly(napEl, FL); let nt;
const nb = document.createElement("button"); nb.type = "button"; nb.setAttribute("aria-label", "Đánh thức Flan"); nap.append(nb);
const z = document.createElement("span"); z.className = "zz"; z.textContent = "z z z"; nap.append(z);
nb.onclick = () => { napEl.classList.remove("sleep"); z.textContent = "Hả? Có pudding hả?"; nj.poke(1, .9); boing(1.1); clearTimeout(nt); nt = setTimeout(() => { napEl.classList.add("sleep"); z.textContent = "z z z"; }, 2600); };

/* Cuộn trang làm thạch rung nhẹ */
let ly = scrollY; addEventListener("scroll", () => {
  const v = scrollY - ly; ly = scrollY; if (calm || Math.abs(v) < 24 || jellies.size > 3) return;
  if (scrollY < innerHeight) flan.poke(v > 0 ? 1 : -1, .07);
}, { passive: true });
