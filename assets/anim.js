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

/* 1. Autonomous water treatment: reverse osmosis with fouling and an AI-triggered flush. */
function treat(ctx, W, H, t) {
  const u = H / 100, c = t % L, mx = W * .56, top = H * .22, bot = H * .9;
  // fouling grows for 6 s, the AI flushes it in 1 s
  const foul = c < 6 ? ease(c / 6) : c < 7 ? 1 - ease(c - 6) : 0;
  const fw = foul * 5 * u;
  ctx.fillStyle = W8(.05); ctx.fillRect(W * .04, top, W * .92, bot - top);
  // fouling cake on the membrane
  ctx.fillStyle = G8(.25 + foul * .35); ctx.fillRect(mx - 1.5 * u - fw, top, fw, bot - top);
  for (let y = top; y < bot; y += 3.2 * u) { ctx.fillStyle = W8(.75); ctx.fillRect(mx - 1 * u, y, 2 * u, 2 * u); }
  // water passes; flux slows as the membrane fouls
  for (let i = 0; i < 90; i++) {
    const y0 = lerp(top + 2 * u, bot - 2 * u, hash(i)), p = fr(t * (.09 + hash(i + 50) * .05) + hash(i + 9));
    const x = lerp(W * .05, W * .95, p), y = y0 + Math.sin(p * 9 + i) * 1.2 * u;
    if (x > mx && hash(i + 3) < foul * .55) continue;
    dot(ctx, x, y, 1 * u, W8(x > mx ? .95 : .6));
  }
  // salt ions are rejected and leave with the concentrate
  for (let i = 0; i < 34; i++) {
    const y0 = lerp(top + 3 * u, bot - 3 * u, hash(i + 200)), p = fr(t * (.1 + hash(i + 250) * .05) + hash(i + 300));
    const xs = W * .05, xe = mx - 3 * u - fw;
    let x, y;
    if (p < .7) { x = lerp(xs, xe, p / .7); y = y0; }
    else { const q = (p - .7) / .3; x = xe - Math.sin(q * 3) * 2 * u; y = lerp(y0, bot + 4 * u, q * q); }
    if (y < bot - u) dot(ctx, x, y, 1.6 * u, GOLD);
  }
  text(ctx, tr("Feed", "원수"), W * .06, top - 4 * u, 3.6 * u, W8(.7));
  text(ctx, tr("Membrane", "분리막"), mx, top - 4 * u, 3.6 * u, W8(.7), "center");
  text(ctx, tr("Permeate", "처리수"), W * .94, top - 4 * u, 3.6 * u, W8(.7), "right");
  // operator panel
  const px = W * .64, py = H * .55, pw = W * .3, ph = 30 * u;
  ctx.fillStyle = "rgba(40,0,12,.72)"; ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 3 * u); ctx.fill();
  text(ctx, tr("Fouling", "막오염"), px + 3 * u, py + 6 * u, 3.4 * u, W8(.75));
  ctx.fillStyle = W8(.15); ctx.fillRect(px + 3 * u, py + 10 * u, pw - 6 * u, 3 * u);
  ctx.fillStyle = foul > .8 ? GOLD : W8(.85); ctx.fillRect(px + 3 * u, py + 10 * u, (pw - 6 * u) * foul, 3 * u);
  text(ctx, `${tr("Pressure", "운전압력")} ${(14 + foul * 4).toFixed(1)} bar`, px + 3 * u, py + 18 * u, 3.4 * u, W8(.75));
  const flushing = c >= 5.6 && c < 7.2;
  text(ctx, flushing ? tr("AI: flush now", "AI: 세정 운전 시작") : tr("AI: monitoring", "AI: 상태 감시 중"),
    px + 3 * u, py + 25 * u, 3.6 * u, flushing ? (fr(t * 2) < .7 ? GOLD : W8(.5)) : W8(.55), "left", 700);
  steps(ctx, W, u, [tr("Sense", "센서 감시"), tr("Predict fouling", "막오염 예측"), tr("Act", "자동 세정")], c < 3 ? 0 : c < 5.6 ? 1 : 2);
}

/* 2. Watershed & water quality: a river network with sensors, and a bloom forecast. */
const NET = [[.94, .9, -1], [.74, .72, 0], [.48, .6, 1], [.8, .42, 1], [.24, .4, 2], [.44, .22, 2], [.62, .18, 3], [.95, .16, 3],
  [.06, .18, 4], [.06, .6, 4], [.3, .86, 1], [.28, .1, 5]];
const LEAVES = NET.map((n, i) => i).filter(i => !NET.some(n => n[2] === i));
function shed(ctx, W, H, t) {
  const u = H / 100, c = t % L, bx = W * .04, by = H * .2, bw = W * .48, bh = H * .74;
  const P = i => [bx + NET[i][0] * bw, by + NET[i][1] * bh];
  const flow = NET.map(() => 0);
  LEAVES.forEach(l => { for (let i = l; i >= 0; i = NET[i][2]) flow[i]++; });
  ctx.lineCap = "round";
  NET.forEach((n, i) => { if (n[2] < 0) return; line(ctx, [P(i), P(n[2])], W8(.3 + flow[i] * .05), .8 * u + flow[i] * .5 * u); });
  // water flowing to the outlet
  LEAVES.forEach((l, k) => {
    const path = []; for (let i = l; i >= 0; i = NET[i][2]) path.push(P(i));
    for (let j = 0; j < 6; j++) {
      const p = fr(t * .12 + j / 6 + hash(k) * .3) * (path.length - 1), s = Math.floor(p), q = p - s;
      dot(ctx, lerp(path[s][0], path[s + 1][0], q), lerp(path[s][1], path[s + 1][1], q), .9 * u, W8(.9));
    }
  });
  // monitoring stations
  [1, 2, 3].forEach((i, k) => {
    const [x, y] = P(i), r = fr(t * .6 + k / 3);
    ctx.strokeStyle = G8(1 - r); ctx.lineWidth = .5 * u; ctx.beginPath(); ctx.arc(x, y, 2 * u + r * 6 * u, 0, 7); ctx.stroke();
    dot(ctx, x, y, 1.8 * u, GOLD);
  });
  // forecast chart
  const cx = W * .58, cy = H * .24, cw = W * .38, ch = H * .62, now = .58;
  const v = x => .42 + .1 * Math.sin(x * 11 + 1) + .05 * Math.sin(x * 29) + .38 * Math.exp(-(((x - .82) / .07) ** 2));
  const X = x => cx + x * cw, Y = y => cy + ch - y * ch;
  ctx.fillStyle = "rgba(40,0,12,.55)"; ctx.beginPath(); ctx.roundRect(cx - 2 * u, cy - 6 * u, cw + 4 * u, ch + 12 * u, 3 * u); ctx.fill();
  const fade = c > 7.3 ? 1 - ease((c - 7.3) / .7) : 1;
  ctx.globalAlpha = fade;
  line(ctx, [[X(0), Y(.75)], [X(1), Y(.75)]], G8(.6), .4 * u, [1.5 * u, 1.5 * u]);
  text(ctx, tr("Alert level", "경보 기준"), X(0) + u, Y(.75) - 3 * u, 3 * u, G8(.85));
  const obs = ease(c / 2.8) * now, pts = [];
  for (let x = 0; x <= obs; x += .01) pts.push([X(x), Y(v(x) + .03 * Math.sin(x * 70))]);
  if (pts.length > 1) line(ctx, pts, W8(.95), .6 * u);
  const fk = ease((c - 3) / 2.2);
  if (fk > 0) {
    const xe = now + fk * (1 - now), up = [], dn = [];
    for (let x = now; x <= xe; x += .01) { const s = .03 + (x - now) * .25; up.push([X(x), Y(v(x) + s)]); dn.unshift([X(x), Y(v(x) - s)]); }
    ctx.fillStyle = G8(.22); ctx.beginPath(); [...up, ...dn].forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.fill();
    const mid = []; for (let x = now; x <= xe; x += .01) mid.push([X(x), Y(v(x))]);
    if (mid.length > 1) line(ctx, mid, GOLD, .6 * u, [1.5 * u, 1 * u]);
  }
  line(ctx, [[X(now), cy - 2 * u], [X(now), cy + ch]], W8(.35), .3 * u);
  text(ctx, tr("Observed", "실측"), X(now) - u, cy + ch + 3 * u, 3 * u, W8(.7), "right");
  text(ctx, tr("AI forecast", "AI 예측"), X(now) + u, cy + ch + 3 * u, 3 * u, GOLD);
  const alarm = c > 5 && c < 7.6;
  if (alarm && fr(t * 1.5) < .75) text(ctx, tr("Algal bloom alert", "녹조 경보"), X(.82), Y(.92) - u, 3.6 * u, GOLD, "center", 700);
  ctx.globalAlpha = 1;
  if (alarm) { const [x, y] = P(0); dot(ctx, x, y, 3 * u + Math.sin(t * 6) * u, G8(.5)); }
  steps(ctx, W, u, [tr("Monitor", "유역 관측"), tr("Learn", "AI 학습"), tr("Forecast", "수질 예측")], c < 2.8 ? 0 : c < 5 ? 1 : 2);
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
const STILL = { treat: 5.8, shed: 6, energy: 4, risk: 7.2 };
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
