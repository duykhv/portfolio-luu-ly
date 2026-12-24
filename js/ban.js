"use strict";
/* Đàn bạn nhỏ chạy quanh trang: Flan (pudding), Khoai (vịt mochi), Bơ (cục bơ), Mây (cừu kem) */
(() => {
  const leg = (x, y, c, k, h = 20) => `<path class="${k}" fill="${c}" d="M${x} ${y}v${h}q0 5 6 5t6-5v-${h}z"/>`;
  const eyes = (x, y, g = 17) => `<g class="ey" stroke="none" fill="#3A1D0B"><ellipse cx="${x}" cy="${y}" rx="4" ry="5.2"/><ellipse cx="${x + g}" cy="${y}" rx="4" ry="5.2"/><g fill="#fff"><circle cx="${x - 1}" cy="${y - 2}" r="1.5"/><circle cx="${x + g - 1}" cy="${y - 2}" r="1.5"/></g></g><g class="li" fill="none" stroke-width="2.5"><path d="M${x - 4} ${y}q4 4 8 0M${x + g - 4} ${y}q4 4 8 0"/></g>`;
  const ART = {
    flan: leg(32, 78, "#E9A534", "la") + leg(72, 78, "#E9A534", "la") + `<path class="wag" fill="#D9913F" d="M24 74C8 72 2 58 8 48C14 44 18 50 16 56C16 62 22 62 27 62Z"/>` + leg(44, 80, "#FFD65C", "lb") + leg(84, 78, "#FFD65C", "lb") +
      `<path fill="#FFD65C" d="M30 40C30 26 44 20 60 20C76 20 90 26 90 40L99 76C101 88 84 92 60 92C36 92 19 88 21 76Z"/><path fill="#8170D0" d="M23 72Q60 86 97 72L99 82Q60 96 20 82Z"/><path fill="#9A4F1C" d="M28 44C26 22 44 16 60 16C76 16 94 22 92 44C92 54 83 54 82 46C80 40 75 40 74 47C73 58 63 58 62 47C60 40 54 41 53 48C51 60 41 58 40 48C39 42 35 42 34 47C33 54 28 52 28 44Z"/><path class="ear" fill="#D9913F" d="M40 28C22 20 10 38 15 56C20 68 36 62 38 48Z"/><circle fill="#E23B47" cx="60" cy="11" r="8"/>` + eyes(66, 60) + `<path stroke-width="2.5" fill="none" d="M71 68q4 4 6 0q2 4 6 0"/><circle cx="77" cy="66" r="3" fill="#512B12"/>`,
    khoai: leg(46, 82, "#F79A3A", "la", 15) + leg(64, 82, "#F79A3A", "lb", 15) + `<path fill="#A995E3" d="M26 60C12 56 8 44 14 40C20 46 28 46 34 46Z"/><path fill="#C9B8F5" d="M22 64C22 34 42 20 62 20C86 20 100 38 100 60C100 82 84 90 60 90C36 90 22 84 22 64Z"/><path class="ear" fill="#A995E3" d="M34 58C46 50 60 58 58 68C52 80 34 76 34 58Z"/><path fill="none" d="M62 20C60 12 64 8 70 6"/><path fill="#93B552" d="M69 8C76 -1 88 3 88 8C82 14 74 13 69 8Z"/><path fill="#F79A3A" d="M88 54C102 50 114 54 114 59C112 66 98 68 88 64Z"/>` + eyes(68, 48) + `<ellipse stroke="none" fill="#F2909C" opacity=".7" cx="66" cy="62" rx="7" ry="4"/>`,
    bo: leg(38, 82, "#F6B93B", "la", 16) + leg(70, 82, "#F6B93B", "lb", 16) + `<path fill="#F6C945" d="M20 42L88 42L88 84Q88 90 82 90L26 90Q20 90 20 84Z"/><path fill="#E0A126" d="M88 42L104 26L104 72L88 88Z"/><path fill="#FFEDA6" d="M20 42L36 26L104 26L88 42Z"/><path fill="#FFEDA6" d="M20 42L62 42C62 60 52 60 50 52C48 48 44 48 43 54C41 68 30 66 30 54C28 48 20 54 20 42Z"/><path class="ear" fill="#F2909C" d="M58 28C46 14 42 26 46 32ZM62 28C74 14 78 26 74 32Z"/>` + eyes(58, 64) + `<path stroke-width="2.5" fill="none" d="M62 73q5 5 9 0"/>`,
    may: leg(34, 76, "#7A4528", "la") + leg(68, 76, "#7A4528", "la") + leg(46, 78, "#9A5C38", "lb") + leg(78, 76, "#9A5C38", "lb") + `<path fill="#FFFDF6" d="M24 74C8 70 10 50 24 50C20 34 38 26 46 34C52 18 74 22 76 34C92 30 100 46 92 56C102 68 90 82 78 78C70 90 52 88 48 80C40 88 26 84 24 74Z"/><g stroke-width="3.5"><path stroke="#E23B47" d="M34 58l6 4"/><path stroke="#8170D0" d="M50 48l6 -4"/><path stroke="#F6B93B" d="M46 70l7 1"/></g><path class="ear" fill="#7A4528" d="M72 46C60 44 58 54 64 58C70 60 74 54 76 52Z"/><path fill="#9A5C38" d="M74 46C78 36 104 38 108 52C112 68 100 76 90 76C78 76 70 62 74 46Z"/>` + eyes(84, 55, 14) + `<path stroke-width="2.5" fill="none" d="M90 65q3 4 7 0"/>`
  };
  const NAMES = Object.keys(ART); let count = 0, on = !calm;
  const all = [];
  function make(name) {
    const el = document.createElement("div"); el.className = "pal"; el.setAttribute("aria-hidden", "true");
    const own = name === "flan" && BAN_RIENG.length && BAN_RIENG[count++ % BAN_RIENG.length];
    if (own) { const im = new Image(); im.src = own; im.alt = ""; im.draggable = false; el.append(im); }
    else el.innerHTML = `<svg viewBox="0 0 120 106"><g stroke="#512B12" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">${ART[name]}</g></svg>`;
    return el;
  }
  const mouse = { x: -999, y: -999 };
  addEventListener("pointermove", e => { if (e.pointerType !== "touch") { mouse.x = e.clientX; mouse.y = e.clientY; } }, { passive: true });

  class Pal {
    constructor(name, host, at, round) {
      this.el = make(name); host.append(this.el); this.host = host; this.round = round; this.at = at;
      this.dir = round || Math.random() < .5 ? 1 : -1; this.v = 0; this.y = 0; this.vy = 0; this.t = 1 + Math.random() * 2; this.mode = "di"; this.live = !!round;
      this.base = 42 + Math.random() * 26; this.el.addEventListener("click", () => this.hop(true)); all.push(this); this.fit(); this.x = this.w * at; this.put();
    }
    fit() { this.s = this.el.offsetWidth || 64; this.w = Math.max(1, (this.round ? document.documentElement.clientWidth : this.host.clientWidth) - this.s); }
    hop(user) {
      if (this.y > 0) return; this.vy = 330; this.mode = "chay"; this.t = 1.6; if (!on) { this.vy = 0; }
      if (user) { boing(1.4); const r = this.el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 10, true); }
    }
    think() {
      const r = Math.random();
      if (r < .5) { this.mode = "di"; this.t = 3 + Math.random() * 5; if (!this.round && Math.random() < .35) this.dir *= -1; }
      else if (r < .72) { this.mode = "chay"; this.t = 1.5 + Math.random() * 2; }
      else if (r < .86) { this.mode = "nghi"; this.t = 1.2 + Math.random() * 1.6; }
      else if (r < .94) { this.mode = "ngu"; this.t = 3 + Math.random() * 2; }
      else { this.hop(); }
    }
    step(dt) {
      if ((this.t -= dt) < 0) this.think();
      const r = this.el.getBoundingClientRect(), dx = r.left + r.width / 2 - mouse.x, dy = r.top + r.height / 2 - mouse.y;
      if (Math.hypot(dx, dy) < 110 && Math.hypot(dx, dy) > 45) { this.mode = "chay"; this.t = Math.max(this.t, .8); if (!this.round && Math.abs(dx) > 8) this.dir = dx > 0 ? 1 : -1; }
      const goal = this.mode === "di" ? this.base : this.mode === "chay" ? this.base * 3.4 : 0;
      this.v += (goal - this.v) * Math.min(1, dt * 7); this.x += this.v * this.dir * dt;
      this.y += this.vy * dt; this.vy -= 1000 * dt; if (this.y <= 0) { this.y = 0; this.vy = 0; }
      this.el.dataset.m = this.v < 8 && this.mode !== "ngu" ? "nghi" : this.mode; this.put();
    }
    put() {
      const W = this.w + this.s, s = this.s;
      if (this.round && innerWidth > 1100) {
        // chạy một vòng quanh mép màn hình: dưới, phải, trên, trái
        const top = 60, H = innerHeight - top, h = s * .88, P = 2 * (W + H), c = ((this.x % P) + P) % P, y = this.y * .5; let X, Y, a;
        if (c < W) { X = c; Y = top + H - h / 2 - y; a = 0; } else if (c < W + H) { X = W - h / 2 - y; Y = top + H - (c - W); a = -90; }
        else if (c < 2 * W + H) { X = W - (c - W - H); Y = top + h / 2 + y; a = -180; } else { X = h / 2 + y; Y = top + (c - 2 * W - H); a = -270; }
        this.el.style.transform = `translate(${(X - s / 2).toFixed(1)}px, ${(Y - h / 2).toFixed(1)}px) rotate(${a}deg)`; return;
      }
      if (this.x < 0) { this.x = 0; this.dir = 1; } if (this.x > this.w) { this.x = this.w; this.dir = -1; }
      const Y = this.round ? innerHeight - s * .88 - this.y : -s * .86 - this.y;
      this.el.style.transform = `translate(${this.x.toFixed(1)}px, ${Y.toFixed(1)}px) scaleX(${this.dir})`;
    }
  }
  /* Đi lang thang giữa màn hình: tự chọn điểm đến, mờ đi khi ngang qua chữ, không chặn nút bấm */
  const pic = $(".cookie");
  class Roam extends Pal {
    constructor(name, host, at) {
      super(name, host, at, true); this.el.classList.add("roam"); this.el.style.pointerEvents = "none";
      this.fit(); this.x = this.w * at; this.gy = this.top + (this.bot - this.top) * (.2 + Math.random() * .6); this.look = 0; this.aim(); this.put();
    }
    fit() { super.fit(); this.top = innerWidth <= 560 ? 120 : 80; this.bot = Math.max(this.top + 60, innerHeight - this.s * 2.1); if (this.gy) this.gy = Math.min(this.bot, Math.max(this.top, this.gy)); this.x = Math.min(this.x || 0, this.w); }
    aim() { this.tx = Math.random() * this.w; this.ty = this.top + Math.random() * (this.bot - this.top); }
    think() { super.think(); if (this.mode === "di" || this.mode === "chay") this.aim(); else if (this.text) { this.mode = "di"; this.t = 2; this.aim(); } }
    step(dt) {
      if ((this.t -= dt) < 0) this.think();
      const mx = this.x + this.s / 2 - mouse.x, my = this.gy + this.s / 2 - mouse.y, d = Math.hypot(mx, my);
      if (d < 120 && d > 1) { this.mode = "chay"; this.t = Math.max(this.t, .7); this.tx = Math.min(this.w, Math.max(0, this.x + mx / d * 260)); this.ty = Math.min(this.bot, Math.max(this.top, this.gy + my / d * 200)); }
      const dx = this.tx - this.x, dy = this.ty - this.gy, l = Math.hypot(dx, dy), goal = this.mode === "di" ? this.base : this.mode === "chay" ? this.base * 3 : 0;
      this.v += (goal - this.v) * Math.min(1, dt * 7);
      if (l < 8) this.aim(); else { this.x += dx / l * this.v * dt; this.gy += dy / l * this.v * dt; if (Math.abs(dx) > 12) this.dir = dx > 0 ? 1 : -1; }
      this.y += this.vy * dt; this.vy -= 1000 * dt; if (this.y <= 0) { this.y = 0; this.vy = 0; }
      if ((this.look -= dt) < 0) { this.look = .2; const c = pic.getBoundingClientRect(), h = this.s, X = this.x + h / 2, Y = this.gy + h / 2; const inn = X > c.left - h * .6 && X < c.right + h * .6 && Y > c.top - h * .6 && Y < c.bottom + h * .6; if (inn) { this.mode = "chay"; this.t = 1; if (innerWidth - c.right > 160) { this.tx = Math.min(this.w, c.right + h); this.ty = this.gy; } else { this.tx = this.x; this.ty = c.top + c.height / 2 > innerHeight / 2 ? this.top : this.bot; } } this.el.classList.toggle("an", inn); const e = document.elementFromPoint(this.x + this.s / 2, this.gy + this.s * .5); this.text = !!(e && e.closest("p,h1,h2,h3,li,dl,button,a")); this.el.classList.toggle("mo", this.text); }
      this.el.dataset.m = this.v < 8 && this.mode !== "ngu" ? "nghi" : this.mode; this.put();
    }
    put() { if (this.gy === undefined) return; this.el.style.transform = `translate(${this.x.toFixed(1)}px, ${(this.gy - this.y).toFixed(1)}px) scaleX(${this.dir})`; }
  }
  function track(host, cls, names) {
    const t = document.createElement("div"); t.className = "track " + cls; host.append(t);
    const ps = names.map((n, i) => new Pal(n, t, (i + .6) / (names.length + .3)));
    new IntersectionObserver(e => { ps.forEach(p => p.live = e[0].isIntersecting); go(); }, { rootMargin: "80px" }).observe(t);
  }
  let run = false, prev = 0;
  function tick(t) {
    const dt = Math.min(.04, (t - prev) / 1000); prev = t; if (!on || document.hidden) { run = false; return; }
    all.forEach(p => p.live && p.step(dt)); requestAnimationFrame(tick);
  }
  function go() { if (!run && on) { run = true; prev = performance.now(); requestAnimationFrame(tick); } }

  const layer = document.createElement("div"); layer.className = "lap"; document.body.append(layer);
  new Pal("flan", layer, .1, true);
  const roams = (innerWidth <= 860 ? ["khoai", "may"] : ["khoai", "bo", "may", "flan"]).map((n, i, l) => new Roam(n, layer, (i + .5) / l.length));
  document.addEventListener("click", e => {
    if (!on || e.target.closest("button,a,input,dialog,.pal")) return;
    const r = roams.find(p => Math.abs(p.x + p.s / 2 - e.clientX) < p.s * .6 && Math.abs(p.gy + p.s / 2 - e.clientY) < p.s * .6); if (r) r.hop(true);
  });
  track($("#gioi-thieu"), "foot-line", ["may", "bo", "khoai"]);
  track($("#fridge"), "roof", ["khoai", "bo"]);
  track($("#tong-ket"), "foot-line", ["flan", "khoai", "bo", "may"]);

  addEventListener("ly-du", () => { if (on) all.forEach(p => { if (p.live) { p.hop(); p.t = 5; } }); });
  const b = $(".pals");
  const show = () => { b.setAttribute("aria-pressed", on); b.textContent = "Bạn nhỏ: " + (on ? "chạy" : "nghỉ"); if (!on) all.forEach(p => { p.y = 0; p.put(); p.el.dataset.m = "ngu"; }); };
  b.onclick = () => { on = !on; show(); go(); }; show(); go();
  addEventListener("resize", () => all.forEach(p => { p.fit(); p.put(); }));
  document.addEventListener("visibilitychange", go);
})();
