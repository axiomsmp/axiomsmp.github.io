const IP = "bagelsmp.com";
const $ = (id) => document.getElementById(id);

let toastTimer;
for (const id of ["copy-ip", "copy-ip-2"]) {
  const btn = $(id);
  btn.addEventListener("click", async () => {
    const toast = $("toast");
    let copied = true;
    try { await navigator.clipboard.writeText(IP); } catch { copied = false; }
    toast.querySelector("small").textContent = copied ? "Advancement made!" : "Server IP";
    toast.querySelector("p").textContent = copied ? `IP copied: ${IP}` : IP;
    if (copied) {
      const old = btn.textContent;
      btn.textContent = "Copied!";
      setTimeout(() => (btn.textContent = old), 1500);
    }
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toast.hidden = true), 3000);
  });
}

// Sections fade up as they scroll in; nav link of the section in view turns yellow.
const sections = document.querySelectorAll("main section");
const navLinks = document.querySelectorAll(".links a");
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    e.target.classList.add("seen");
    navLinks.forEach((a) => a.classList.toggle("active", a.hash === `#${e.target.id}`));
  }
}, { rootMargin: "-40% 0px -50% 0px" });
const revealIo = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add("seen"); revealIo.unobserve(e.target); }
}, { threshold: 0.12 });
sections.forEach((s) => { s.classList.add("reveal"); revealIo.observe(s); io.observe(s); });

// Public status needs no key; mcsrvstat.us pings the server for us.
async function loadStatus() {
  try {
    const d = await (await fetch(`https://api.mcsrvstat.us/3/${IP}`)).json();
    const on = d.players?.online ?? 0;
    $("live-count").textContent = $("hotbar-online").textContent = d.online ? on.toLocaleString() : "0";
    $("server-count").textContent = d.online ? `${on.toLocaleString()}/${(d.players?.max ?? 0).toLocaleString()}` : "offline";
  } catch {
    $("live-count").textContent = $("hotbar-online").textContent = "?";
    $("server-count").textContent = "?";
  }
}
loadStatus();
setInterval(loadStatus, 60000);

function rng(seed) {
  return () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
}
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;

// 8x8 pixel icons, one character per pixel.
const COLORS = {
  s: "#c9d1d9", w: "#ffffff", y: "#f6d24a", h: "#8a5a2b", g: "#2f7d32", G: "#5ccf6a",
  l: "#d8ffdc", P: "#e9d9a6", k: "#6b4420", r: "#e8b324", R: "#f6d24a", o: "#b8860b",
};
const ICONS = {
  pickaxe: [".sssss..", "s...hss.", "...h..s.", "..h...s.", ".h......", "h.......", "........", "........"],
  sword:   ["......ss", ".....sws", "....sws.", ".y.sws..", "..yws...", "..hy....", ".h..y...", "h......."],
  emerald: ["...gg...", "..gGGg..", ".gGlGGg.", "gGlGGGGg", "gGGGGGGg", ".gGGGGg.", "..gGGg..", "...gg..."],
  scroll:  [".PPPPPP.", ".PkkkkP.", ".PPPPPP.", ".PkkkPP.", ".PPPPPP.", ".PkkkkP.", ".PPPPPP.", "........"],
  wheat:   ["..y.y...", ".yyyy.y.", "..yyyyy.", "...yyy..", "....g...", "...g....", "...g....", "..g....."],
  heart:   [".rr..rr.", "rRwrrRRr", "rRRRRRRr", "rRRRRRRr", ".rRRRRr.", "..rRRr..", "...rr...", "........"],
  banner:  ["hhhhhhhh", ".GGGGGG.", ".GyyyyG.", ".GyGGyG.", ".GyyyyG.", ".GyGGyG.", ".GGGGGG.", "..G..G.."],
  crown:   ["........", "y..y..y.", "yy.yy.yy", "yyyyyyyy", "yoyyoyyy", "yyyyyyyy", "oooooooo", "........"],
};
for (const el of document.querySelectorAll(".px[data-icon]")) {
  let rects = "";
  ICONS[el.dataset.icon].forEach((row, y) => [...row].forEach((c, x) => {
    if (COLORS[c]) rects += rect(x, y, 1, 1, COLORS[c]);
  }));
  el.innerHTML = `<svg viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}

(function drawStars() {
  const r = rng(3);
  let s = "";
  for (let i = 0; i < 70; i++) s += rect(Math.floor(r() * 240), Math.floor(r() * 90), 1, 1, "#fff", ` opacity="${(0.25 + r() * 0.75).toFixed(2)}"`);
  s += rect(196, 14, 10, 10, "#f4f1c9") + rect(198, 16, 3, 3, "#dcd8a8") + rect(202, 20, 2, 2, "#dcd8a8");
  $("stars").innerHTML = s;
})();

// Town skyline drawn to the element's real aspect ratio so pixels stay square and nothing is cropped.
function drawScene() {
  const svg = $("scene");
  const H = 100, W = Math.max(120, Math.round(H * svg.clientWidth / svg.clientHeight)), r = rng(11);
  let s = "";
  const ground = H - 12;
  const cw = 52, cx = Math.round(W > 300 ? W * 0.74 - cw / 2 : W / 2 - cw / 2);
  // far hills
  for (let x = 0; x < W; x += 4) {
    const h = 10 + Math.round(6 * Math.sin(x / 19) + 4 * Math.sin(x / 7));
    s += rect(x, ground - h - 14, 4, h + 14, "#18304a");
  }
  // town houses
  for (let x = 0; x < W;) {
    const w = 6 + Math.floor(r() * 8), h = 10 + Math.floor(r() * 18);
    if (x + w > cx - 8 && x < cx + cw + 8) { x = cx + cw + 8; continue; }
    s += rect(x, ground - h, w, h, "#0e1a14");
    s += rect(x - 1, ground - h - 2, w + 2, 2, "#13241b");
    for (let wy = ground - h + 3; wy < ground - 3; wy += 4)
      for (let wx = x + 2; wx < x + w - 1; wx += 3)
        if (r() < 0.22) s += rect(wx, wy, 1, 2, "#f6d24a");
    x += w + 1 + Math.floor(r() * 3);
  }
  // castle
  const ch = 40;
  s += rect(cx, ground - ch, cw, ch, "#0b1510");
  for (let x = cx; x < cx + cw; x += 4) s += rect(x, ground - ch - 3, 2, 3, "#0b1510");
  for (const tx of [cx - 4, cx + cw - 8]) {
    s += rect(tx, ground - ch - 18, 12, ch + 18, "#0b1510");
    for (let x = tx; x < tx + 12; x += 4) s += rect(x, ground - ch - 21, 2, 3, "#0b1510");
    s += rect(tx + 5, ground - ch - 10, 2, 3, "#f6d24a");
  }
  const kx = cx + cw / 2 - 7;
  s += rect(kx, ground - ch - 26, 14, 26, "#0b1510");
  for (let x = kx; x < kx + 14; x += 4) s += rect(x, ground - ch - 29, 2, 3, "#0b1510");
  s += rect(kx + 6, ground - ch - 44, 1, 15, "#b8b8b8");
  s += rect(kx + 7, ground - ch - 44, 9, 6, "#3f8f2b") + rect(kx + 10, ground - ch - 43, 3, 4, "#f6d24a");
  s += rect(kx + 5, ground - ch - 18, 4, 5, "#f6d24a");
  s += rect(cx + cw / 2 - 5, ground - 12, 10, 12, "#2a1a0c");
  for (let wx = cx + 6; wx < cx + cw - 6; wx += 7) if (Math.abs(wx - (cx + cw / 2)) > 8) s += rect(wx, ground - 28, 2, 3, "#f6d24a");
  // ground
  const grass = ["#5aa832", "#4c8b2b", "#6cbf3c"], dirt = ["#7a4e24", "#6b4420", "#8a5a2b", "#5e3b1b"];
  for (let x = 0; x < W; x += 2) {
    s += rect(x, ground, 2, 2, grass[Math.floor(r() * 3)]);
    if (r() < 0.5) s += rect(x, ground + 2, 2, 1, grass[Math.floor(r() * 3)]);
    for (let y = ground + 2; y < H; y += 2) s += rect(x, y, 2, 2, dirt[Math.floor(r() * 4)]);
  }
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.innerHTML = s;
}
drawScene();
let resizeTimer;
addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(drawScene, 150); });

// Dirt tile for the content background.
(function dirtTile() {
  const c = document.createElement("canvas");
  c.width = c.height = 16;
  const ctx = c.getContext("2d"), r = rng(5);
  const shades = ["#866043", "#79553a", "#966c4a", "#6c4c33", "#5d4030"];
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    ctx.fillStyle = shades[Math.floor(r() * shades.length)];
    ctx.fillRect(x, y, 1, 1);
  }
  document.querySelector(".dirt").style.backgroundImage = `url(${c.toDataURL()})`;
})();
