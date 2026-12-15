/* Shared header, footer, language switch and the river-network hero. */
{
const NAV = [
  ["research.html", "Research", "연구"],
  ["people.html", "People", "구성원"],
  ["alumni.html", "Alumni", "졸업생"],
  ["publications.html", "Publications", "논문·특허"],
  ["news.html", "News", "소식"],
  ["join.html", "Join us", "합류하기"],
];
const page = (location.pathname.split("/").pop() || "index.html");
let lang;
try { lang = localStorage.getItem("e2ai-lang"); } catch (e) {}
if (lang !== "en") lang = "ko"; // Korean by default

const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const t = (en, ko) => lang === "ko" && ko ? ko : en;
const hooks = [];
window.E2 = { esc, t, lang: () => lang, onLang: f => { hooks.push(f); f(); } };

const mark = `<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="6" fill="#8b0029"/>
<path d="M25 27 C21 22 19 19 20 13 M20 13 C19 9 14 7 9 5 M20 13 C23 10 25 8 27 5 M20 19 C15 18 11 20 6 19" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>
<circle cx="20" cy="13" r="2.6" fill="#e2c27d"/><circle cx="20" cy="19" r="2" fill="#fff"/></svg>`;

const header = document.createElement("header");
header.className = "top";
header.innerHTML = `<div class="wrap">
  <a class="logo" href="index.html">${mark}<span>E2AI Lab <small data-ko="고려대학교">Korea University</small></span></a>
  <button class="menu" aria-expanded="false" aria-controls="mainnav">Menu</button>
  <nav class="main" id="mainnav" aria-label="Main">${NAV.map(([h, en, ko]) =>
    `<a href="${h}"${h === page ? ' aria-current="page"' : ""} data-ko="${ko}">${en}</a>`).join("")}</nav>
  <button class="lang" aria-label="Switch language"></button>
</div>`;
document.body.prepend(header);

const L = window.LAB;
const footer = document.createElement("footer");
footer.innerHTML = `<div class="wrap">
  <div><b>E2AI Lab</b><p data-ko="고려대학교 건축사회환경공학부 환경·에너지 AI 연구실">${esc(L.full)}<br>${esc(L.school)}</p>
    <p data-ko="서울특별시 성북구 안암로 145, 02841">${esc(L.address)}</p></div>
  <div><p><a href="research.html" data-ko="연구 분야">Research</a><br><a href="people.html" data-ko="구성원">People</a><br><a href="alumni.html" data-ko="졸업생 진로">Alumni</a><br>
    <a href="publications.html" data-ko="논문·특허">Publications</a><br><a href="news.html" data-ko="소식">News</a></p></div>
  <div><p><a href="join.html" data-ko="대학원·인턴 지원">Prospective students</a><br><a href="join.html#industry" data-ko="공동연구 문의">Collaborate</a><br>
    <a href="${esc(L.scholar)}">Google Scholar</a><br><span>${esc(L.email)}</span></p></div>
  <div class="fine">© ${new Date().getFullYear()} E2AI Lab, Korea University</div>
</div>`;
document.body.append(footer);

function applyLang() {
  document.documentElement.lang = lang;
  for (const el of document.querySelectorAll("[data-ko]")) {
    if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
    el.innerHTML = lang === "ko" ? el.dataset.ko : el.dataset.en;
  }
  header.querySelector(".lang").textContent = lang === "ko" ? "EN" : "한국어";
  hooks.forEach(f => f());
}
header.querySelector(".lang").addEventListener("click", () => {
  lang = lang === "ko" ? "en" : "ko";
  try { localStorage.setItem("e2ai-lang", lang); } catch (e) {}
  applyLang();
});
const menu = header.querySelector(".menu");
menu.addEventListener("click", () => {
  const open = header.classList.toggle("open");
  menu.setAttribute("aria-expanded", open);
});
applyLang();

/* Visitor count, bottom right: one hit per browser session, otherwise just read. */
{
  const API = "https://abacus.jasoncameron.dev", KEY = "khcho80.github.io/visits";
  const box = document.createElement("div");
  box.className = "visits"; box.hidden = true;
  document.body.append(box);
  let first = false;
  try { first = !sessionStorage.getItem("e2ai-visit"); } catch (e) {}
  fetch(`${API}/${first ? "hit" : "get"}/${KEY}`).then(r => r.ok ? r.json() : Promise.reject())
    .then(({ value }) => {
      if (typeof value !== "number") return;
      try { sessionStorage.setItem("e2ai-visit", "1"); } catch (e) {}
      const n = value.toLocaleString("en-US");
      window.E2.onLang(() => { box.textContent = `${t("Visitors", "방문자")} ${n}`; });
      box.hidden = false;
    }).catch(() => {});
}

const s = 'fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const ICONS = [
  `<svg viewBox="0 0 32 32" ${s}><path d="M4 10h24M4 16h24M4 22h24"/><path d="M10 7v18M22 7v18" stroke="#e2c27d"/></svg>`,
  `<svg viewBox="0 0 32 32" ${s}><path d="M26 28C22 22 20 18 21 12M21 12C20 8 14 6 7 4M21 12c3-3 5-5 6-8M21 19c-5-1-9 1-15 0"/><circle cx="21" cy="12" r="2.5" fill="#e2c27d" stroke="none"/></svg>`,
  `<svg viewBox="0 0 32 32" ${s}><path d="M8 26V12M24 26V12M8 19h16"/><circle cx="8" cy="8" r="3" stroke="#e2c27d"/><circle cx="24" cy="8" r="3" stroke="#e2c27d"/></svg>`,
  `<svg viewBox="0 0 32 32" ${s}><circle cx="9" cy="10" r="3"/><circle cx="23" cy="9" r="3"/><circle cx="16" cy="22" r="3" stroke="#e2c27d"/><path d="M11 12l4 8M21 11l-4 9M12 10h8"/></svg>`,
];
window.E2.icons = ICONS;
/* Alumni in round-robin order across career kinds, so no one path dominates. */
window.E2.mixAlumni = () => {
  const groups = window.ALUMNI_KINDS.map(([k]) => window.ALUMNI.filter(a => a[0] === k));
  const out = [];
  for (let i = 0; groups.some(g => g[i]); i++) groups.forEach(g => g[i] && out.push(g[i]));
  return out;
};
window.E2.kindName = k => { const r = window.ALUMNI_KINDS.find(x => x[0] === k); return r ? t(r[2], r[1]) : k; };
window.E2.alumCard = a => `<div class="prof" data-kind="${esc(a[0])}"><div class="ph">${a[6] ? `<img src="assets/people/${esc(a[6])}.jpg" alt="${esc(a[1])}" loading="lazy">` : esc(a[1].slice(-2))}</div><div class="b">
  <span class="kt">${esc(window.E2.kindName(a[0]))}</span><b>${esc(t(a[2], a[1]))}</b><div class="org">${esc(a[3])}</div><div class="x">${esc(a[4])}${a[5] ? " · E2AI " + esc(a[5]) : ""}${a[7] ? "<br>" + esc(a[7]) : ""}</div></div></div>`;
const TAGS = { 임용: "Faculty", 수상: "Award", 취업: "Career", 연구실: "Lab", 진학: "Study", 교류: "Exchange" };
window.E2.tag = k => t(TAGS[k] || k, k);
window.E2.topic = title => TOPIC_RULES.find(([, re]) => re.test(title))[0];

/* River network: a branching watershed whose particles flow to the outlet. */
window.E2.river = function (canvas, opts = {}) {
  const ctx = canvas.getContext("2d");
  let seed = opts.seed || 7;
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const nodes = [];
  const MAX = opts.depth || 7;
  (function grow(x, y, ang, len, d, parent) {
    const i = nodes.push({ x, y, p: parent, d }) - 1;
    if (d >= MAX) return;
    const kids = d < 2 ? 2 : (rnd() < .25 ? 3 : 2);
    for (let k = 0; k < kids; k++) {
      const a = ang + (k - (kids - 1) / 2) * (0.5 + rnd() * .35) + (rnd() - .5) * .3;
      const l = len * (0.68 + rnd() * .16);
      grow(x + Math.cos(a) * l, y + Math.sin(a) * l, a, l, d + 1, i);
    }
  })(opts.x ?? .9, opts.y ?? 1.05, opts.ang ?? -2.45, opts.len ?? .26, 0, -1);
  // flow carried by each node = number of leaves upstream
  const flow = nodes.map(() => 0);
  for (let i = nodes.length - 1; i >= 0; i--) { if (!flow[i]) flow[i] = 1; if (nodes[i].p >= 0) flow[nodes[i].p] += flow[i]; }
  const leaves = nodes.map((n, i) => i).filter(i => flow[i] === 1);
  const parts = Array.from({ length: opts.particles || 160 }, () => spawn(true));
  function spawn(any) { const i = leaves[(rnd() * leaves.length) | 0]; return { i, t: any ? rnd() : 0, s: .006 + rnd() * .01 }; }
  let W = 0, H = 0, S = 1;
  const rx = opts.x ?? .9, ry = opts.y ?? 1.05;
  const P = n => [W * rx + (n.x - rx) * S, H * ry + (n.y - ry) * S];
  function size() {
    const r = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight; S = Math.max(W * .9, H * 1.2);
    canvas.width = W * r; canvas.height = H * r; ctx.setTransform(r, 0, 0, r, 0, 0);
  }
  const ro = new ResizeObserver(() => { size(); frame(0); });
  ro.observe(canvas);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function frame(dt) {
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round";
    for (let i = 1; i < nodes.length; i++) {
      const n = nodes[i], q = nodes[n.p], [x1, y1] = P(n), [x2, y2] = P(q);
      ctx.strokeStyle = `rgba(255,236,236,${.18 + Math.min(.45, flow[i] / 60)})`;
      ctx.lineWidth = .8 + Math.sqrt(flow[i]) * .9;
      ctx.beginPath(); ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo((x1 + x2) / 2 + (y2 - y1) * .12, (y1 + y2) / 2 - (x2 - x1) * .12, x2, y2); ctx.stroke();
    }
    for (let i = 0; i < nodes.length; i++) {
      if (flow[i] < 4) continue;
      const [x, y] = P(nodes[i]);
      ctx.fillStyle = i % 9 === 0 ? "#e2c27d" : "rgba(255,255,255,.85)";
      ctx.beginPath(); ctx.arc(x, y, 1.6 + Math.sqrt(flow[i]) * .35, 0, 7); ctx.fill();
    }
    ctx.fillStyle = "rgba(255,255,255,.9)";
    for (const p of parts) {
      p.t += p.s * dt;
      while (p.t >= 1) { p.t -= 1; p.i = nodes[p.i].p; if (p.i <= 0) { Object.assign(p, spawn(false)); break; } }
      const n = nodes[p.i]; if (n.p < 0) continue;
      const [x1, y1] = P(n), [x2, y2] = P(nodes[n.p]);
      ctx.beginPath(); ctx.arc(x1 + (x2 - x1) * p.t, y1 + (y2 - y1) * p.t, 1.6, 0, 7); ctx.fill();
    }
  }
  let last = 0, vis = true;
  new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(canvas);
  function loop(now) { const dt = Math.min(3, (now - last) / 16.7 || 1); last = now; if (vis) frame(dt); requestAnimationFrame(loop); }
  if (!still) requestAnimationFrame(loop);
};
}
