/* Short looping animations, one per research area (research.html).
   E2.scene(canvas, key) draws the scene for AREAS[key]; each loop lasts 8 s.
   Everything is a function of time, so loops are seamless and cost no state. */
(() => {
const { t: tr } = E2;
const L = 8;
const W8 = a => `rgba(255,255,255,${a})`, G8 = a => `rgba(226,194,125,${a})`, GOLD = "#e2c27d";
const fr = x => x - Math.floor(x);
const hash = i => fr(Math.sin(i * 127.1 + 311.7) * 43758.5453);
const clamp = x => x < 0 ? 0 : x > 1 ? 1 : x;
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;

function text(ctx, s, x, y, size, col, align = "left", weight = 500) {
  ctx.font = `${weight} ${size}px "Noto Sans KR", system-ui, sans-serif`;
  ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillText(s, x, y);
}
function dot(ctx, x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function line(ctx, pts, col, w, dash) {
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash || []);
  ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.setLineDash([]);
}
/* A caption that steps through the stages of the story. */
function steps(ctx, W, u, list, k) {
  let x = 5 * u;
  list.forEach((s, i) => {
    const on = i === k;
    ctx.font = `${on ? 700 : 500} ${4.2 * u}px "Noto Sans KR", system-ui, sans-serif`;
    const w = ctx.measureText(s).width;
    if (on) { ctx.fillStyle = G8(.22); ctx.beginPath(); ctx.roundRect(x - 2 * u, 3 * u, w + 4 * u, 8 * u, 4 * u); ctx.fill(); }
    text(ctx, s, x, 7 * u, 4.2 * u, on ? GOLD : W8(.6), "left", on ? 700 : 500);
    x += w + 4 * u;
    if (i < list.length - 1) { text(ctx, "›", x - 1 * u, 7 * u, 4.2 * u, W8(.4)); x += 3 * u; }
  });
}

/* 1. Autonomous water treatment: the whole plant, from intake to supply, run by one AI controller. */
const UNITS = [
  { x: .17, w: .17, en: "Coagulation", ko: "응집·침전" },
  { x: .40, w: .12, en: "Filtration", ko: "막여과" },
  { x: .58, w: .11, en: "Disinfection", ko: "소독" },
  { x: .76, w: .14, en: "Supply", ko: "배수지" },
];
const READ = [
  [["Coagulant", "응집제"], s => `${(11 + 2 * Math.sin(s * 1.7)).toFixed(1)} mg/L`],
  [["TMP", "막간차압"], s => `${(.38 + .06 * Math.sin(s * 2.3)).toFixed(2)} bar`],
  [["Chlorine", "잔류염소"], s => `${(.6 + .15 * Math.sin(s * 1.3)).toFixed(2)} mg/L`],
  [["Level", "수위"], s => `${Math.round(70 + 8 * Math.sin(s * .9))}%`],
];
function treat(ctx, W, H, t) {
  const u = H / 100, c = t % L, py = H * .74, top = H * .52, bot = H * .9;
  // pipe and the water moving through it; turbid (gold) until filtration, clean after
  line(ctx, [[W * .02, py], [W * .98, py]], W8(.18), 5 * u);
  ctx.fillStyle = W8(.05);
  UNITS.forEach(n => { ctx.fillRect(W * n.x, top, W * n.w, bot - top); });
  const [co, fi, di, su] = UNITS;
  // flocs settling in the coagulation basin
  for (let i = 0; i < 14; i++) {
    const p = fr(t * .15 + hash(i + 70)), x = W * (co.x + .015 + hash(i + 71) * (co.w - .03));
    dot(ctx, x, lerp(top + 4 * u, bot - 3 * u, p), (1.2 + p * 1.2) * u, G8(.4 + p * .4));
  }
  ctx.fillStyle = G8(.5); ctx.fillRect(W * co.x, bot - 2 * u, W * co.w, 2 * u);
  // membrane
  for (let y = top + u; y < bot; y += 3 * u) { ctx.fillStyle = W8(.7); ctx.fillRect(W * (fi.x + fi.w / 2) - .8 * u, y, 1.6 * u, 1.8 * u); }
  // UV glow
  const uv = .5 + .5 * Math.sin(t * 5);
  ctx.fillStyle = G8(.08 + uv * .12); ctx.fillRect(W * di.x, top, W * di.w, bot - top);
  for (let k = 0; k < 3; k++) line(ctx, [[W * (di.x + di.w * (k + 1) / 4), top + 3 * u], [W * (di.x + di.w * (k + 1) / 4), bot - 3 * u]], G8(.5 + uv * .5), .8 * u);
  // reservoir level
  const lvl = .62 + .08 * Math.sin(t * .9), ly = bot - (bot - top) * lvl;
  const wave = []; for (let x = 0; x <= 1.001; x += .05) wave.push([W * (su.x + x * su.w), ly + Math.sin(x * 12 + t * 3) * .8 * u]);
  ctx.fillStyle = W8(.16); ctx.beginPath(); wave.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.lineTo(W * (su.x + su.w), bot); ctx.lineTo(W * su.x, bot); ctx.fill();
  for (let i = 0; i < 60; i++) {
    const p = fr(t * .07 + hash(i + 500)), x = lerp(W * .02, W * .98, p), y = py + (hash(i + 501) - .5) * 3 * u;
    const clean = x > W * (fi.x + fi.w / 2);
    dot(ctx, x, y, (clean ? .9 : 1.2) * u, clean ? W8(.95) : G8(.85));
  }
  UNITS.forEach(n => {
    ctx.strokeStyle = W8(.45); ctx.lineWidth = .4 * u; ctx.strokeRect(W * n.x, top, W * n.w, bot - top);
    text(ctx, tr(n.en, n.ko), W * (n.x + n.w / 2), bot + 4.5 * u, 3.2 * u, W8(.8), "center", 600);
  });
  text(ctx, tr("Intake", "원수"), W * .02, bot + 4.5 * u, 3.2 * u, W8(.6));
  // the AI controller: data comes up from every unit, setpoints go back down
  const hx = W * .5, hy = H * .24, phase = fr(c / 2), down = phase >= .5, q = ease((phase % .5) * 2);
  UNITS.forEach((n, i) => {
    const ux = W * (n.x + n.w / 2), uy = top;
    const mx = ux, my = H * .4;
    ctx.lineCap = "round";
    line(ctx, [[hx, hy + 6 * u], [hx, H * .34], [mx, H * .34], [mx, uy]], W8(.22), .4 * u);
    // pulse along the L-shaped path
    const path = [[hx, hy + 6 * u], [hx, H * .34], [mx, H * .34], [mx, uy]], seg = down ? path : [...path].reverse();
    const lens = [0, 1, 2].map(k => Math.hypot(seg[k + 1][0] - seg[k][0], seg[k + 1][1] - seg[k][1])), tot = lens[0] + lens[1] + lens[2];
    let d = q * tot, k = 0; while (k < 2 && d > lens[k]) { d -= lens[k]; k++; }
    const f = lens[k] ? d / lens[k] : 0;
    dot(ctx, lerp(seg[k][0], seg[k + 1][0], f), lerp(seg[k][1], seg[k + 1][1], f), 1.1 * u, down ? GOLD : W8(.95));
    // readout above each unit, refreshed when a setpoint lands
    const s = Math.floor(t / 2);
    text(ctx, tr(...READ[i][0]), ux, top - 7.5 * u, 2.6 * u, W8(.6), "center");
    text(ctx, READ[i][1](s), ux, top - 3.5 * u, 3 * u, down && q > .95 ? GOLD : W8(.9), "center", 700);
    void my;
  });
  const r = 6 * u;
  dot(ctx, hx, hy, r + (1 + Math.sin(t * 3)) * u, G8(.18));
  dot(ctx, hx, hy, r, "#2a000c"); ctx.strokeStyle = GOLD; ctx.lineWidth = .5 * u; ctx.beginPath(); ctx.arc(hx, hy, r, 0, 7); ctx.stroke();
  text(ctx, "AI", hx, hy + .3 * u, 4 * u, GOLD, "center", 700);
  text(ctx, down ? tr("Setpoints → plant", "최적 운전값 전송") : tr("Plant data → AI", "공정 데이터 수집"), hx + 9 * u, hy, 3.2 * u, down ? GOLD : W8(.75), "left", 600);
  steps(ctx, W, u, [tr("Monitor", "공정 감시"), tr("Optimize", "AI 최적화"), tr("Autonomous run", "자율 운전")], c < 2.6 ? 0 : c < 5.3 ? 1 : 2);
}

/* 2. Watershed & water quality: satellite, aircraft and drone imagery feed an AI forecast. */
const NET = [[.94, .9, -1], [.74, .72, 0], [.48, .6, 1], [.8, .42, 1], [.24, .4, 2], [.44, .22, 2], [.62, .18, 3], [.95, .16, 3],
  [.06, .18, 4], [.06, .6, 4], [.3, .86, 1], [.28, .1, 5]];
const LEAVES = NET.map((n, i) => i).filter(i => !NET.some(n => n[2] === i));
const segDist = (px, py, [ax, ay], [bx, by]) => {
  const dx = bx - ax, dy = by - ay, k = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1));
  return Math.hypot(px - ax - k * dx, py - ay - k * dy);
};
function satellite(ctx, x, y, u) {
  ctx.fillStyle = W8(.9); ctx.fillRect(x - 1.6 * u, y - 1.6 * u, 3.2 * u, 3.2 * u);
  ctx.fillStyle = G8(.9); ctx.fillRect(x - 7 * u, y - 1 * u, 4.6 * u, 2 * u); ctx.fillRect(x + 2.4 * u, y - 1 * u, 4.6 * u, 2 * u);
}
function plane(ctx, x, y, u) {
  ctx.fillStyle = W8(.92); ctx.beginPath();
  ctx.moveTo(x - 5 * u, y); ctx.lineTo(x + 5 * u, y - .7 * u); ctx.lineTo(x + 5 * u, y + .7 * u); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - .5 * u, y); ctx.lineTo(x + 2 * u, y - 4 * u); ctx.lineTo(x + 3 * u, y - 4 * u); ctx.lineTo(x + 1.8 * u, y); ctx.lineTo(x + 3 * u, y + 4 * u); ctx.lineTo(x + 2 * u, y + 4 * u); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 4 * u, y); ctx.lineTo(x + 5.2 * u, y - 2.2 * u); ctx.lineTo(x + 5.6 * u, y - 2.2 * u); ctx.lineTo(x + 5 * u, y); ctx.closePath(); ctx.fill();
}
function drone(ctx, x, y, u, t) {
  line(ctx, [[x - 3 * u, y - 1.2 * u], [x + 3 * u, y + 1.2 * u]], W8(.9), .5 * u);
  line(ctx, [[x - 3 * u, y + 1.2 * u], [x + 3 * u, y - 1.2 * u]], W8(.9), .5 * u);
  for (const [dx, dy] of [[-3, -1.2], [3, -1.2], [-3, 1.2], [3, 1.2]]) {
    ctx.strokeStyle = G8(.9); ctx.lineWidth = .35 * u; ctx.beginPath();
    ctx.ellipse(x + dx * u, y + dy * u - .6 * u, 1.8 * u * Math.abs(Math.cos(t * 20 + dx)) + .3 * u, .4 * u, 0, 0, 7); ctx.stroke();
  }
  dot(ctx, x, y, .9 * u, W8(.95));
}
function shed(ctx, W, H, t) {
  const u = H / 100, c = t % L, bx = W * .04, by = H * .5, bw = W * .56, bh = H * .44;
  const P = i => [bx + NET[i][0] * bw, by + NET[i][1] * bh];
  const fade = c > 7.3 ? 1 - ease((c - 7.3) / .7) : 1;
  // the three platforms and their footprints on the ground
  ctx.save(); ctx.beginPath(); ctx.rect(0, H * .12, W * .63, H); ctx.clip();
  const sx = lerp(-.12, .74, c / L) * W, sy = H * .19;
  const ax = lerp(.72, -.12, c / L) * W, ay = H * .28;
  const dx = W * (.3 + .2 * Math.sin(t * Math.PI * 2 / L)), dy = H * .38 + Math.sin(t * 2) * u;
  const beams = [[sx, sy, W * .12, .07], [ax, ay, W * .07, .09], [dx, dy, W * .035, .13]];
  beams.forEach(([x, y, hw, a]) => {
    const g = ctx.createLinearGradient(0, y, 0, by + bh); g.addColorStop(0, G8(a * 1.6)); g.addColorStop(1, G8(a * .4));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - u, y + 2 * u); ctx.lineTo(x + u, y + 2 * u);
    ctx.lineTo(x + hw, by + bh); ctx.lineTo(x - hw, by + bh); ctx.closePath(); ctx.fill();
  });
  // ground: a pixel map of water quality appears where the sensors have looked
  ctx.fillStyle = W8(.04); ctx.fillRect(bx, by, bw, bh);
  const hot = P(2), cs = 2.6 * u, segs = NET.map((n, i) => n[2] < 0 ? null : [P(i), P(n[2])]).filter(Boolean);
  for (let y = by; y < by + bh; y += cs) for (let x = bx; x < bx + bw; x += cs) {
    const mx = x + cs / 2, my = y + cs / 2;
    if (Math.min(...segs.map(([a, b]) => segDist(mx, my, a, b))) > 3.2 * u) continue;
    const seen = sx >= mx - W * .12 || ax <= mx + W * .07 || Math.abs(dx - mx) < W * .035;
    if (!seen) continue;
    const v = clamp(.25 + .75 * Math.exp(-((Math.hypot(mx - hot[0], my - hot[1]) / (14 * u)) ** 2)) + .15 * hash(Math.floor(mx) * 7 + Math.floor(my)));
    ctx.fillStyle = G8((.15 + v * .75) * fade); ctx.fillRect(x + .2 * u, y + .2 * u, cs - .4 * u, cs - .4 * u);
  }
  ctx.lineCap = "round";
  const flow = NET.map(() => 0); LEAVES.forEach(l => { for (let i = l; i >= 0; i = NET[i][2]) flow[i]++; });
  NET.forEach((n, i) => { if (n[2] >= 0) line(ctx, [P(i), P(n[2])], W8(.35 + flow[i] * .04), .5 * u + flow[i] * .35 * u); });
  satellite(ctx, sx, sy, u); plane(ctx, ax, ay, u); drone(ctx, dx, dy, u, t);
  text(ctx, tr("Satellite", "인공위성"), sx, sy - 4.5 * u, 2.8 * u, W8(.8), "center");
  text(ctx, tr("Aircraft", "항공기"), ax, ay - 5.5 * u, 2.8 * u, W8(.8), "center");
  text(ctx, tr("Drone", "드론"), dx, dy - 4 * u, 2.8 * u, W8(.8), "center");
  ctx.restore();
  // imagery streams into the AI, which forecasts the bloom
  const cx = W * .7, cy = H * .3, cw = W * .26, ch = H * .5, now = .55;
  if (c > 1 && c < 5.5) for (let k = 0; k < 6; k++) {
    const p = fr(t * .7 + k / 6), x0 = lerp(bx + bw * .5, cx - 4 * u, p), y0 = lerp(by + bh * .3, cy + ch * .5, p) - Math.sin(p * Math.PI) * 8 * u;
    ctx.fillStyle = G8(.8 * fade); ctx.fillRect(x0 - .8 * u, y0 - .8 * u, 1.6 * u, 1.6 * u);
  }
  ctx.fillStyle = "rgba(40,0,12,.6)"; ctx.beginPath(); ctx.roundRect(cx - 3 * u, cy - 10 * u, cw + 6 * u, ch + 17 * u, 3 * u); ctx.fill();
  text(ctx, tr("AI water-quality forecast", "AI 수질 예측"), cx, cy - 5 * u, 3.2 * u, GOLD, "left", 700);
  const v = x => .4 + .1 * Math.sin(x * 11 + 1) + .05 * Math.sin(x * 29) + .4 * Math.exp(-(((x - .8) / .08) ** 2));
  const X = x => cx + x * cw, Y = y => cy + ch - y * ch;
  ctx.globalAlpha = fade;
  line(ctx, [[X(0), Y(.75)], [X(1), Y(.75)]], G8(.6), .35 * u, [1.5 * u, 1.5 * u]);
  text(ctx, tr("Alert", "경보 기준"), X(0), Y(.75) - 2.6 * u, 2.6 * u, G8(.85));
  const obs = ease((c - .5) / 2.5) * now, pts = [];
  for (let x = 0; x <= obs; x += .01) pts.push([X(x), Y(v(x) + .03 * Math.sin(x * 70))]);
  if (pts.length > 1) line(ctx, pts, W8(.95), .55 * u);
  const fk = ease((c - 3.2) / 2);
  if (fk > 0) {
    const xe = now + fk * (1 - now), up = [], dn = [], mid = [];
    for (let x = now; x <= xe; x += .01) { const s = .03 + (x - now) * .22; up.push([X(x), Y(v(x) + s)]); dn.unshift([X(x), Y(v(x) - s)]); mid.push([X(x), Y(v(x))]); }
    ctx.fillStyle = G8(.22); ctx.beginPath(); [...up, ...dn].forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.fill();
    if (mid.length > 1) line(ctx, mid, GOLD, .55 * u, [1.5 * u, 1 * u]);
  }
  line(ctx, [[X(now), cy], [X(now), cy + ch]], W8(.35), .3 * u);
  text(ctx, tr("Observed", "관측"), X(now) - u, cy + ch + 3 * u, 2.6 * u, W8(.7), "right");
  text(ctx, tr("Forecast", "예측"), X(now) + u, cy + ch + 3 * u, 2.6 * u, GOLD);
  const alarm = c > 5 && c < 7.6;
  if (alarm && fr(t * 1.5) < .75) text(ctx, tr("Bloom alert", "녹조 경보"), X(.8), Y(.93), 3.2 * u, GOLD, "center", 700);
  ctx.globalAlpha = 1;
  if (alarm) dot(ctx, hot[0], hot[1], 3 * u + Math.sin(t * 6) * u, G8(.55));
  steps(ctx, W, u, [tr("Remote sensing", "원격탐사"), tr("AI analysis", "AI 분석"), tr("Forecast", "수질 예측")], c < 2.5 ? 0 : c < 5 ? 1 : 2);
}

/* 3. Green hydrogen: fluctuating renewable power drives an electrolyzer, run by AI. */
const POW = s => clamp(.55 + .25 * Math.sin(s * 1.3) + .15 * Math.sin(s * 3.1 + 1) + .08 * Math.sin(s * 7.7));
function energy(ctx, W, H, t) {
  const u = H / 100, c = t % L;
  // renewable power strip (time scrolls to the left; the right edge is now)
  const gx = W * .05, gy = H * .26, gw = W * .32, gh = H * .3;
  ctx.fillStyle = "rgba(40,0,12,.55)"; ctx.beginPath(); ctx.roundRect(gx - 2 * u, gy - 7 * u, gw + 4 * u, gh + 10 * u, 3 * u); ctx.fill();
  text(ctx, tr("Solar · wind power", "태양광·풍력 출력"), gx, gy - 3 * u, 3.2 * u, W8(.75));
  const pts = []; for (let x = 0; x <= 1.001; x += .02) pts.push([gx + x * gw, gy + gh - POW(t - (1 - x) * 4) * gh]);
  ctx.fillStyle = G8(.22); ctx.beginPath(); ctx.moveTo(gx, gy + gh); pts.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(gx + gw, gy + gh); ctx.fill();
  line(ctx, pts, GOLD, .6 * u);
  const pw = POW(t);
  dot(ctx, gx + gw, gy + gh - pw * gh, 1.4 * u, W8(1));
  // AI controller
  const ax = W * .05, ay = H * .68;
  ctx.fillStyle = "rgba(40,0,12,.55)"; ctx.beginPath(); ctx.roundRect(ax - 2 * u, ay, gw + 4 * u, 20 * u, 3 * u); ctx.fill();
  text(ctx, tr("AI dispatch", "AI 운전 최적화"), ax, ay + 6 * u, 3.4 * u, GOLD, "left", 700);
  text(ctx, `${tr("Stack load", "스택 부하")} ${Math.round(pw * 100)}%`, ax, ay + 14 * u, 3.4 * u, W8(.8));
  // electrolyzer cell
  const ex = W * .45, ey = H * .26, ew = W * .34, eh = H * .64, wl = ey + 8 * u;
  ctx.fillStyle = W8(.07); ctx.fillRect(ex, wl, ew, ey + eh - wl);
  ctx.strokeStyle = W8(.5); ctx.lineWidth = .5 * u; ctx.strokeRect(ex, ey, ew, eh);
  const ca = ex + ew * .2, an = ex + ew * .8, mid = ex + ew / 2;
  line(ctx, [[mid, wl], [mid, ey + eh]], W8(.35), .5 * u, [1.5 * u, 1.5 * u]);
  ctx.fillStyle = W8(.85); ctx.fillRect(ca - u, wl + 4 * u, 2 * u, eh - 14 * u); ctx.fillStyle = GOLD; ctx.fillRect(an - u, wl + 4 * u, 2 * u, eh - 14 * u);
  // wires and current from the power strip
  const wire = [[gx + gw + 2 * u, gy + gh * .5], [W * .41, gy + gh * .5], [W * .41, ey - 4 * u], [ca, ey - 4 * u], [ca, wl + 4 * u]];
  line(ctx, wire, W8(.4), .4 * u);
  line(ctx, [[an, wl + 4 * u], [an, ey - 4 * u], [ex + ew + 3 * u, ey - 4 * u]], G8(.5), .4 * u);
  for (let j = 0; j < 4; j++) {
    const p = fr(t * (.2 + pw * .4) + j / 4) * 4, s = Math.floor(p), q = p - s;
    dot(ctx, lerp(wire[s][0], wire[s + 1][0], q), lerp(wire[s][1], wire[s + 1][1], q), .9 * u, GOLD);
  }
  // bubbles: born at a rate that follows the power at their birth time
  const bubbles = (x0, dir, n, col, r0) => {
    for (let i = 0; i < n; i++) {
      const sp = .35 + hash(i + n) * .2, ph = fr(t * sp + hash(i * 3 + n)), born = t - ph / sp;
      if (hash(i + 400 + n) > POW(born) * 1.15) continue;
      const y = lerp(ey + eh - 8 * u, wl + 2 * u, ph), x = x0 + dir * (2 * u + hash(i + 9) * 7 * u) + Math.sin(ph * 12 + i) * u;
      ctx.strokeStyle = col; ctx.lineWidth = .35 * u; ctx.beginPath(); ctx.arc(x, y, r0 + ph * u, 0, 7); ctx.stroke();
    }
  };
  bubbles(ca, 1, 46, W8(.9), .9 * u);
  bubbles(an, -1, 23, G8(.9), 1.1 * u);
  text(ctx, "H₂", ca, ey + 4 * u, 3.8 * u, W8(.95), "center", 700);
  text(ctx, "O₂", an, ey + 4 * u, 3.8 * u, GOLD, "center", 700);
  // hydrogen storage fills over the loop
  const sx = W * .85, sw = W * .09, sh = eh * .8, sy = ey + eh - sh, fill = .15 + .75 * (c / L);
  ctx.strokeStyle = W8(.5); ctx.lineWidth = .5 * u; ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 3 * u); ctx.stroke();
  ctx.fillStyle = W8(.75); ctx.beginPath(); ctx.roundRect(sx + u, sy + sh - (sh - 2 * u) * fill - u, sw - 2 * u, (sh - 2 * u) * fill, 2 * u); ctx.fill();
  text(ctx, tr("H₂ storage", "수소 저장"), sx + sw / 2, sy - 4 * u, 3 * u, W8(.75), "center");
  line(ctx, [[ca, ey], [ca, ey - 1 * u]], W8(.4), .4 * u);
  steps(ctx, W, u, [tr("Variable power", "변동 전력"), tr("AI control", "AI 제어"), tr("Hydrogen", "수소 생산")], Math.floor(c / L * 3));
}

/* 4. Environmental risk: message passing on a molecular graph, then a toxicity readout. */
const ring = k => [Math.cos(-Math.PI / 2 + k * Math.PI / 3), Math.sin(-Math.PI / 2 + k * Math.PI / 3)];
const ringEdges = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]];
const out = (k, r, rot = 0) => { const a = -Math.PI / 2 + k * Math.PI / 3 + rot; return [r * Math.cos(a), r * Math.sin(a)]; };
const MOLS = [
  { atoms: [...[0, 1, 2, 3, 4, 5].map(ring), out(0, 1.9)], el: ["", "", "", "", "", "", "O"], edges: [...ringEdges, [0, 6]], tox: .22 },
  { atoms: [...[0, 1, 2, 3, 4, 5].map(ring), out(0, 1.9), out(2, 1.9), out(4, 1.9), out(0, 2.7, .5), out(0, 2.7, -.5)],
    el: ["", "", "", "", "", "", "N", "Cl", "Cl", "O", "O"], edges: [...ringEdges, [0, 6], [2, 7], [4, 8], [6, 9], [6, 10]], tox: .84 },
];
function risk(ctx, W, H, t) {
  const u = H / 100, c = t % L, m = MOLS[Math.floor(t / L) % 2];
  const alpha = Math.min(ease(c / .5), 1 - ease((c - 7.5) / .5));
  const ox = W * .24, oy = H * .58, sc = H * .13, rot = t * .12;
  const A = ([x, y]) => [ox + (x * Math.cos(rot) - y * Math.sin(rot)) * sc, oy + (x * Math.sin(rot) + y * Math.cos(rot)) * sc];
  const pts = m.atoms.map(A);
  ctx.globalAlpha = alpha;
  // three rounds of message passing, 1.2 s each
  const round = (c - .6) / 1.2, rk = Math.floor(round), rq = fr(round), passing = round >= 0 && round < 3;
  m.edges.forEach(([a, b]) => {
    line(ctx, [pts[a], pts[b]], W8(.45), .6 * u);
    if (passing) for (const [s, e] of [[a, b], [b, a]]) dot(ctx, lerp(pts[s][0], pts[e][0], rq), lerp(pts[s][1], pts[e][1], rq), .9 * u, GOLD);
  });
  const heat = clamp(round / 3);
  pts.forEach(([x, y], i) => {
    if (heat > 0) dot(ctx, x, y, (3 + heat * 2.5) * u, G8(.18 * heat));
    dot(ctx, x, y, (m.el[i] ? 3 : 2) * u, m.el[i] ? GOLD : W8(.92));
    if (m.el[i]) text(ctx, m.el[i], x, y + .2 * u, 2.8 * u, "#4e0017", "center", 700);
  });
  // readout into a small network
  const layers = [4, 5, 3], nx = W * .5, nw = W * .22, ny = H * .38, nh = H * .4;
  const N = (l, k) => [nx + l * nw / 2, ny + (k + .5) * nh / layers[l]];
  const act = (c - 4.2) / .5;
  for (let l = 0; l < 2; l++) for (let a = 0; a < layers[l]; a++) for (let b = 0; b < layers[l + 1]; b++)
    line(ctx, [N(l, a), N(l + 1, b)], act > l + 1 ? G8(.35) : W8(.12), .25 * u);
  if (c > 3.8 && c < 4.6) { const q = ease((c - 3.8) / .8); for (let k = 0; k < 4; k++) dot(ctx, lerp(ox + sc * 2, N(0, k)[0], q), lerp(oy, N(0, k)[1], q), .9 * u, GOLD); }
  layers.forEach((n, l) => { for (let k = 0; k < n; k++) { const [x, y] = N(l, k); dot(ctx, x, y, 1.6 * u, act > l ? GOLD : W8(.35)); } });
  // toxicity gauge
  const gx = W * .86, gy = H * .66, gr = H * .2, val = m.tox * ease((c - 5.6) / 1.2);
  ctx.lineCap = "butt";
  [[0, .33, W8(.25)], [.33, .66, G8(.45)], [.66, 1, G8(.9)]].forEach(([a, b, col]) => {
    ctx.strokeStyle = col; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.arc(gx, gy, gr, Math.PI + a * Math.PI + .02, Math.PI + b * Math.PI - .02); ctx.stroke();
  });
  ctx.lineCap = "round";
  const na = Math.PI + val * Math.PI;
  line(ctx, [[gx, gy], [gx + Math.cos(na) * gr * .85, gy + Math.sin(na) * gr * .85]], W8(.95), .8 * u);
  dot(ctx, gx, gy, 1.6 * u, W8(.95));
  text(ctx, tr("Predicted toxicity", "독성 예측"), gx, gy + 6 * u, 3.2 * u, W8(.75), "center");
  if (c > 6.8) text(ctx, m.tox > .5 ? tr("High", "높음") : tr("Low", "낮음"), gx, gy + 12 * u, 4 * u, m.tox > .5 ? GOLD : W8(.95), "center", 700);
  ctx.globalAlpha = 1;
  steps(ctx, W, u, [tr("Molecule", "분자 구조"), tr("Graph network", "그래프 신경망"), tr("Toxicity", "독성 예측")], c < .6 ? 0 : c < 5.6 ? 1 : 2);
}

const SCENES = { treat, shed, energy, risk };
const STILL = { treat: 5.5, shed: 6, energy: 4, risk: 7.2 };
E2.scene = function (canvas, key) {
  const ctx = canvas.getContext("2d"), draw = SCENES[key];
  if (!draw) return;
  let W = 0, H = 0, vis = false;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, t0 = performance.now();
  const paint = s => { ctx.clearRect(0, 0, W, H); draw(ctx, W, H, s); };
  const ro = new ResizeObserver(() => {
    const r = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * r; canvas.height = H * r; ctx.setTransform(r, 0, 0, r, 0, 0);
    paint(still ? STILL[key] : (performance.now() - t0) / 1000);
  });
  ro.observe(canvas);
  const io = new IntersectionObserver(e => { vis = e[0].isIntersecting; });
  io.observe(canvas);
  function loop(now) {
    if (!canvas.isConnected) { ro.disconnect(); io.disconnect(); return; }
    if (vis && W) paint((now - t0) / 1000);
    requestAnimationFrame(loop);
  }
  if (!still) requestAnimationFrame(loop);
};
})();
