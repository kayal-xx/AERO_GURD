/* AeroGuard — cinematic presentation controller (no external libraries) */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const rm = () => RM.matches;
const lite = () => document.body.classList.contains('lite');
const reflow = el => void el.offsetWidth;

/* ---------- timer scope: everything a slide schedules is cancelled when it exits ---------- */
function Scope() {
  const t = new Set(), iv = new Set();
  return {
    after(ms, f) { const id = setTimeout(() => { t.delete(id); f(); }, ms); t.add(id); return id; },
    every(ms, f) { const id = setInterval(f, ms); iv.add(id); return id; },
    clear() { t.forEach(clearTimeout); iv.forEach(clearInterval); t.clear(); iv.clear(); },
    get size() { return t.size + iv.size; }
  };
}

/* ---------- icons ---------- */
const I = {
  coins: '<ellipse cx="9" cy="6" rx="6" ry="3"/><path d="M3 6v4c0 1.7 2.7 3 6 3s6-1.3 6-3V6M3 10v4c0 1.7 2.7 3 6 3M18 12v8M15 17l3 3 3-3"/>',
  peak: '<path d="M3 20l6-11 4 6 3-4 5 9z"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4"/>',
  scan: '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/><rect x="8" y="8" width="8" height="8" rx="1"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
  doc: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h7M9 17h5"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  hand: '<path d="M2 12l5-5 5 3 5-3 5 5-8 8z"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>',
  updown: '<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>',
  home: '<path d="M3 11l9-8 9 8M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  sat: '<path d="M4 20l4-4M7 13l4 4M9 9l6 6 3-3-6-6zM15 3l6 6"/>',
  kg: '<path d="M5 8h14l2 13H3z"/><circle cx="12" cy="5" r="2"/>',
  bat: '<rect x="2" y="7" width="18" height="10" rx="2"/><path d="M22 10v4M6 10v4M10 10v4"/>',
  ant: '<path d="M12 10v12M8 22h8M12 10l-3 6M12 10l3 6"/><path d="M8 6a6 6 0 018 0M5 3a10 10 0 0114 0"/>'
};
const ic = k => `<div class="ico"><svg viewBox="0 0 24 24">${I[k]}</svg></div>`;

/* =====================================================================
   CONTENT RENDERING (content unchanged from the approved version)
   ===================================================================== */
$('uspGrid').innerHTML = [
  ['usp1.jpg', 'coins', 'Affordable Drone Accessibility', 'Advanced drone solutions without heavy investment.'],
  ['usp2.jpg', 'peak', 'Beyond Human Reach', 'Inspect hard-to-access areas with aerial intelligence.'],
  ['usp3.jpg', 'layers', 'Digital Site Memory', 'Preserve inspection history, evidence and site insights.'],
  ['usp4.jpg', 'chip', 'Purpose-Built Drone Intelligence', 'Custom drone technology designed for real-world needs.']
].map((u, i) => `<div class="fx fx-up" style="--d:${3 + i * 1.4}"><div class="panel card lift glowb">
  <div class="imask"><img src="assets/img/${u[0]}" alt=""></div>
  <div class="t fx fx-left" style="--d:${5 + i * 1.4}">${ic(u[1])}<h3>${u[2]}</h3></div>
  <p class="fx fx-up" style="--d:${6 + i * 1.4}">${u[3]}</p></div></div>`).join('');

/* ---------- hardware data ---------- */
const parts = {
  gps: ['GPS Module (NEO-M8N)', 'Satellite positioning. Lets the drone hold position, return home and tag every finding with a location.'],
  fc: ['RadioLink F722 Flight Controller', 'The brain of the drone. Reads the sensors and pilot commands, keeps it stable and drives the four ESCs.'],
  esc: ['ESC (30A) × 4', 'Electronic speed controllers. Each one sets how fast its brushless motor spins.'],
  elrs: ['ELRS Receiver', 'ExpressLRS radio link. Receives the pilot\u2019s control signal with long range and low delay.'],
  hmc: ['HMC5883L Compass', 'Magnetometer on I2C. Gives the heading so GPS modes know which way the drone faces.'],
  perf: ['Perfboard (Electronics Stack)', 'Mounts and wires the flight electronics in one tidy, vibration-safe stack.'],
  dvr: ['Mini DVR', 'Records the camera feed on board, so every flight has video evidence.'],
  pdb: ['Power Distribution Board', 'Splits battery power to the four ESCs and the electronics.'],
  cam: ['RunCam Phoenix 2 SP', 'Front-bottom camera that captures the inspection view.'],
  xt60: ['XT60 Connector', 'High-current plug that connects the battery to the power system.'],
  gear: ['Landing Gear (with dampers)', 'Protects the drone on landing and absorbs vibration.'],
  bat: ['Battery (4S Li-Po)', 'Main power source for motors, electronics and camera.']
};
const IW = 1672, IH = 776; // component image size in px
const labels = { gps: [622, 15, 202, 73], escTL: [461, 66, 164, 53], elrs: [209, 181, 214, 71], perf: [206, 266, 290, 74], escL: [331, 353, 184, 54], fc: [855, 43, 244, 72], escTR: [1102, 66, 142, 53], hmc: [1256, 181, 238, 71], dvr: [1228, 266, 273, 74], escR: [1156, 353, 186, 54], pdb: [539, 451, 215, 86], cam: [650, 564, 241, 85], gear: [176, 611, 253, 73], bat: [743, 661, 217, 57], xt60: [960, 566, 202, 88] };
const ends = { gps: [46.71, 18.81], escTL: [34.27, 20.62], elrs: [40.91, 33.51], perf: [44.92, 39.43], escL: [30.98, 55.15], fc: [51.85, 35.57], escTR: [67.46, 19.07], hmc: [56.16, 33.25], dvr: [60.65, 39.43], escR: [68.36, 55.15], pdb: [45.81, 48.2], cam: [48.74, 64.82], gear: [30.26, 86.08], bat: [52.2, 67.9], xt60: [59.39, 67.65] };
const order = ['gps', 'fc', 'escTR', 'hmc', 'dvr', 'escR', 'xt60', 'bat', 'cam', 'pdb', 'gear', 'escL', 'perf', 'elrs', 'escTL'];
const partOf = k => k.startsWith('esc') ? 'esc' : k;
const dirOf = ([x, y, w, h]) => { const cx = (x + w / 2) / IW, cy = (y + h / 2) / IH; return cx < .35 ? 'l' : cx > .65 ? 'r' : cy < .5 ? 't' : 'b'; };
$('hwLabels').innerHTML = order.map(k => { const [x, y, w, h] = labels[k];
  return `<button class="hwl from-${dirOf(labels[k])}" data-k="${k}" aria-label="${parts[partOf(k)][0]}" style="left:${x / IW * 100}%;top:${y / IH * 100}%;width:${w / IW * 100}%;height:${h / IH * 100}%;background-image:url(assets/img/hw-labels/${k}.png)"></button>`; }).join('');
$('hwPts').innerHTML = order.map(k => `<button class="hpt" data-k="${k}" aria-label="Locate ${parts[partOf(k)][0]}" style="left:${ends[k][0]}%;top:${ends[k][1]}%"></button>`).join('');

/* module rectangles on the integration diagram (%, measured on the image) */
const mods = { elrs: [3.1, 6, 20, 21.8], gps: [3.1, 24.3, 20, 39.7], hmc: [3.1, 41.8, 20, 57.5], fc: [33.6, 42.6, 49.7, 62.2], sys: [55.3, 46.5, 74.3, 60.1], cam: [61.7, 6, 76.7, 20.9], dvr: [61.7, 27.3, 76.7, 40.9], bat: [5, 68.6, 15.5, 87.7], xt: [18.4, 68.6, 27.4, 87.7], pdb: [29.9, 68.2, 40.8, 88.2], esc: [45.6, 65.6, 59.4, 91.1], mot: [62.5, 65.2, 74.3, 91.1],
  s1: [77.6, 6.5, 98.8, 12.9], s2: [77.6, 13.3, 98.8, 19.2], s3: [77.6, 19.6, 98.8, 27.3], s4: [77.6, 27.7, 98.8, 36.2], s5: [77.6, 36.7, 98.8, 42.6], s6: [77.6, 43, 98.8, 53.3] };
const wfSteps = [['Power Input', 's1', 'bat', 'xt', 'pdb'], ['Power Distribution', 's2', 'pdb', 'esc'], ['Motor Drive', 's3', 'esc', 'mot'], ['Flight Control Integration', 's4', 'elrs', 'gps', 'hmc', 'fc'], ['Video Recording', 's5', 'cam', 'dvr'], ['System Control', 's6', 'fc', 'sys']];
$('mhl').innerHTML = Object.entries(mods).map(([k, [a, b, c, d]]) => `<div class="mhl${k[0] === 's' && k.length === 2 ? ' step' : ''}" data-k="${k}" style="left:${a}%;top:${b}%;width:${c - a}%;height:${d - b}%"></div>`).join('');

/* ---------- flight features ---------- */
const D = '<rect x="62" y="20" width="36" height="10" rx="3"/><path d="M58 18h14M88 18h14"/>';
const ff = [
  ['target', 'Position Hold', 'GPS and compass keep the drone fixed over one spot.', `<g class="bob">${D}</g><path class="ac" d="M80 32v40" stroke-dasharray="4 5"/><ellipse class="ac pr" cx="80" cy="80" rx="40" ry="10"/><ellipse cx="80" cy="80" rx="18" ry="5"/>`],
  ['home', 'Return-to-Home', 'Flies back to the take-off point automatically using GPS.', `<g transform="translate(60 -6)">${D}</g><path class="ac dsh" d="M135 30C110 40 70 30 40 70"/><path d="M22 78l14-12 14 12M26 76v14h20V76"/>`],
  ['updown', 'Flight Height', 'Height is set per site for clear, detailed inspection images.', `<path d="M4 96l40-50 26 30 20-18 36 38z"/><g transform="translate(40 -10)"><path class="ac grow" d="M80 92V30"/></g><path class="ac" d="M114 30l6-8 6 8"/>`],
  ['bat', 'Flying Time', 'Set by the 4S Li-Po battery and the payload carried.', `<rect x="10" y="30" width="130" height="44" rx="8"/><path d="M144 44v16"/>${[0, 1, 2, 3, 4, 5].map(k => `<rect class="fl cell" x="${16 + k * 20.5}" y="36" width="16" height="32" rx="3" style="animation-delay:${k * .3}s"/>`).join('')}`],
  ['updown', 'Altitude Hold', 'Keeps a steady height so the camera captures stable images.', `<path d="M10 34h140" stroke-dasharray="6 6" class="ac"/><g class="bob" transform="translate(0 6)">${D}</g><rect x="70" y="62" width="20" height="16" rx="3"/><path d="M74 62v-6a6 6 0 0112 0v6"/>`],
  ['sat', 'GPS Location', 'NEO-M8N positioning tags each finding with a place on the map.', `<path d="M20 96a60 60 0 01120 0"/><path d="M40 96a40 40 0 0180 0" stroke-dasharray="4 6"/>${[0, 1].map(k => `<path class="ac wc" d="M82 ${36 - k * 8}a14 ${8 + k * 6} 0 0128 0" style="animation-delay:${k * .7}s"/>`).join('')}<g class="bn"><path class="fl" d="M96 40c-8 0-12 6-12 11 0 8 12 19 12 19s12-11 12-19c0-5-4-11-12-11z"/><circle cx="96" cy="51" r="4" fill="#fff" stroke="none"/></g><path d="M20 30l10-10 8 8-10 10zM38 20l8-8M12 38l-8 8"/>`],
  ['kg', 'Drone Weight', 'F450 frame carrying the 4S battery, camera and DVR.', `<g class="bob"><rect x="62" y="34" width="36" height="10" rx="3"/><path d="M58 32h14M88 32h14"/></g><path d="M30 60h100l-10 30H40z"/><path class="ac" d="M60 75h40"/>`],
  ['ant', 'ELRS Signal Radius', 'ExpressLRS link gives long-range, low-latency control.', `<rect x="10" y="50" width="34" height="40" rx="6"/><path d="M27 50V34"/>${[0, 1, 2].map(k => `<path class="ac wv" d="M54 46a${20 + k * 18} ${20 + k * 18} 0 010 30" style="animation-delay:${k * .6}s"/>`).join('')}<g transform="translate(40 30)">${D}</g>`]
];
const fcard = (f, i, side) => `<div class="fx fx-${side}" style="--d:${4 + i}"><div class="panel fc lift glowb" style="--d:${4 + i}">${ic(f[0])}<div><h4 class="fx fx-up" style="--d:${5 + i}">${f[1]}</h4><p class="fx fx-up" style="--d:${6 + i}">${f[2]}</p></div><svg class="m loop" viewBox="0 0 160 100">${f[3]}</svg></div></div>`;
$('ffL').innerHTML = ff.slice(0, 4).map((f, i) => fcard(f, i * 2, 'left')).join('');
$('ffR').innerHTML = ff.slice(4).map((f, i) => fcard(f, i * 2 + 1, 'right')).join('');

/* ---------- software ---------- */
$('swFeat').innerHTML = [['upload', 'Upload drone images for each site visit'], ['scan', 'AI detection results with marked locations'], ['user', 'Human verification of every finding'], ['clock', 'Site history and records over time'], ['doc', 'Clear inspection reports for customers']]
  .map((f, i) => `<div class="fx fx-left" style="--d:${4 + i}">${ic(f[0])}${f[1]}</div>`).join('');
$('chips').innerHTML = [['Images uploaded', -40, 40], ['AI detection complete', -60, 300], ['Verified by team', 380, 470], ['Report ready', 420, 80]]
  .map((c, i) => `<div class="chip" style="left:${c[1]}px;top:${c[2]}px;animation-delay:${i * 2}s"><b>✓</b>${c[0]}</div>`).join('');

/* ---------- AI ---------- */
$('pipe').innerHTML = [['Drone image', 'Aerial capture'], ['Resize', '512 px input'], ['YOLO11 detector', 'aeroguard-exp10'], ['4-class detection', 'Boxes on objects'], ['Human verification', 'Team review'], ['Report', 'Locations + actions']]
  .map(p => `<div class="st">${p[0]}<small>${p[1]}</small></div>`).join('<div class="cn"></div>');
$('specs').innerHTML = [['YOLO family', 'Object detector'], ['YOLO11 · FastAPI', 'Engine: fastapi-yolo11'], ['aeroguard-exp10', 'Trained model'], ['CPU · 512 px', 'Runs without a GPU']]
  .map((s, i) => `<div class="spec lift fx fx-right" style="--d:${4 + i * .6}"><b>${s[0]}</b><small>${s[1]}</small></div>`).join('');
$('cls').innerHTML = ['Artificial Container', 'Potential Breeding Place', 'Drain-Inlet', 'Tire'].map((c, i) => `<div class="fx fx-scale" style="--d:${6.5 + i * .5}">${c}</div>`).join('');

/* ---------- business ---------- */
const I2 = {
  drone: '<circle cx="5" cy="6" r="2.6"/><circle cx="19" cy="6" r="2.6"/><path d="M7.6 6h8.8M9 10h6v4H9zM12 6v4M10 14l-2 3M14 14l2 3"/>',
  ai: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4M9.5 14.5l1.5-5 1.5 5M10 13h2M14.5 9.5v5"/>',
  review: '<circle cx="10" cy="8" r="4"/><path d="M3 21c0-4 3-7 7-7 1.8 0 3.3.5 4.5 1.4M15 19l2 2 4-4"/>',
  report: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 12h7M9 16h4"/><circle cx="17" cy="18" r="3"/><path d="M15.8 18l.9.9 1.6-1.7"/>',
  frame: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  gov: '<path d="M3 9l9-5 9 5M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 21h18M3 18h18"/>',
  hosp: '<rect x="4" y="7" width="16" height="14" rx="1"/><path d="M12 9.5v5M9.5 12h5M10 21v-3h4v3M8 7V3h8v4"/>',
  school: '<path d="M3 21h18M5 21V11l7-4 7 4v10M12 7V3l4 1.5L12 6M10 21v-4h4v4M7 13h2M15 13h2"/>',
  hotel: '<rect x="5" y="6" width="14" height="15"/><path d="M8.5 10h2M13.5 10h2M8.5 14h2M13.5 14h2M10 21v-3h4v3M8 3l.6 1.2M12 2.5v1.5M16 3l-.6 1.2"/>',
  crane: '<path d="M7 21V4h2v17M4 21h8M9 5h11M9 5l4-2.5M18 5v5M16.5 10h3v2.5h-3z"/>',
  bug: '<ellipse cx="12" cy="14" rx="5" ry="6"/><circle cx="12" cy="6.5" r="2.2"/><path d="M12 8.7V20M7.2 11.5H3.5M7 15.5H3.5M16.8 11.5h3.7M17 15.5h3.5M10.5 4.6 9 2.5M13.5 4.6 15 2.5"/>',
  inst: '<rect x="5" y="3" width="14" height="18"/><path d="M8.5 7h2M13.5 7h2M8.5 11h2M13.5 11h2M8.5 15h2M13.5 15h2M10 21v-3h4v3"/>'
};
Object.assign(I, I2);
$('bmNote').innerHTML = ic('coins') + '<span>Customers pay for the monitoring service, not drone ownership.</span>';
$('wf2').innerHTML = [['drone', 'Drone Survey'], ['ai', 'AI Detection'], ['review', 'Human Review'], ['report', 'Risk Report']]
  .map((w, i) => (i ? `<svg class="ch" viewBox="0 0 22 22" style="--k:${i - 1}"><path d="M8 5l6 6-6 6"/></svg>` : '') + `<div class="w fx fx-up" style="--d:${8.5 + i * .8}">${ic(w[0])}${w[1]}</div>`).join('');
$('rev2').innerHTML = [['frame', 'Pay-per-Survey', 'One-time fee for a drone inspection and risk report.'], ['cal', 'Subscription', 'Monthly / annual fee for regular monitoring and reports.'], ['hand', 'Service Contracts', 'Long-term agreements for large areas or institutions.']]
  .map((r, i) => `<div class="r fx fx-right" style="--d:${8 + i * .9}">${ic(r[0])}<div><h4>${r[1]}</h4><p>${r[2]}</p></div></div>`).join('');
const grp = (id, tag, title, items, g0) => { $(id).innerHTML = `<div class="gh"><b>${tag}</b>– ${title}</div><div class="items">` + items.map((t, k) => `<div class="it fx fx-up" style="--d:${g0 + k * .8}"><svg viewBox="0 0 24 24">${I[t[0]]}</svg>${t[1]}</div>`).join('') + '</div>'; };
grp('b2g', 'B2G', 'Business to Government', [['gov', 'Municipal Councils / MOH'], ['hosp', 'Government Hospitals'], ['school', 'Public Schools']], 13.8);
grp('b2b', 'B2B', 'Business to Business', [['hotel', 'Hotels &amp; Resorts'], ['crane', 'Construction Companies'], ['bug', 'Pest Control Companies'], ['inst', 'Private Institutions']], 14.8);

/* ---------- future ---------- */
const HUB = [960, 480];
const fsData = [
  ['f-mosquito.jpg', 'Current focus', 'Mosquito breeding-risk surveillance', 'AI detection of containers, tyres and drains that hold water.', 110, 215],
  ['f-agri.jpg', 'Future proposal', 'Agriculture monitoring', 'Crop health, field mapping and plantation surveys.', 1480, 215],
  ['f-construct.jpg', 'Future proposal', 'Construction progress', 'Regular aerial records of site progress and safety.', 110, 600],
  ['f-wildlife.jpg', 'Future proposal', 'Wildlife monitoring', 'Early sighting of elephants near villages and farms.', 1480, 600],
  ['f-accident.jpg', 'Future proposal', 'Accident & emergency response', 'Fast aerial view of incidents to support responders.', 795, 700]
];
$('fsCards').innerHTML = fsData.map((f, i) => { const cx = f[4] + 165, cy = f[5] + 160;
  return `<div class="fcard fx fx-center" style="left:${f[4]}px;top:${f[5]}px;--d:${7 + i};--cx:${HUB[0] - cx}px;--cy:${HUB[1] - cy}px;--fd:${-i * 1.2}s"><div class="panel loop lift glowb" style="--d:${7 + i}"><div class="imask"><img src="assets/img/${f[0]}" alt=""></div><div class="in"><span class="tag ${i ? '' : 'now'}">${f[1]}</span><h3>${f[2]}</h3><p>${f[3]}</p></div></div></div>`; }).join('');
const linkTo = [[445, 380], [1475, 380], [445, 760], [1475, 760], [960, 760]];
$('links').innerHTML = linkTo.map((p, i) => `<path class="ln" pathLength="1" style="--k:${i}" d="M${HUB[0]} ${HUB[1]}L${p[0]} ${p[1]}"/><path class="fl" d="M${HUB[0]} ${HUB[1]}L${p[0]} ${p[1]}"/>`).join('');

/* =====================================================================
   SLIDE CONTROLLERS
   ===================================================================== */
const slides = $$('.slide'), N = slides.length;
const INTRO = 0, VIDEO = 1, USP = 2, HW = 3, AI = 6, FS = 8;
const ctl = slides.map(() => ({ scope: Scope(), enter() {}, exit() {}, next: () => false, prev: () => false }));

/* ---- video ---- */
const vid = $('vid');
const SRC_ORIG = 'assets/video/final_ft.mp4', SRC_COMPAT = 'assets/video/intro_h264_compat.mp4';
const hevc = vid.canPlayType('video/mp4; codecs="hvc1.1.6.L186.B0"') || vid.canPlayType('video/mp4; codecs="hvc1"');
let vSrc = hevc ? SRC_ORIG : SRC_COMPAT, wantPlay = false, ending = false;
const srcLog = [vSrc];
vid.src = vSrc;
function useCompat() { if (vSrc === SRC_COMPAT) return false; vSrc = SRC_COMPAT; srcLog.push(vSrc); const t = vid.currentTime || 0; vid.src = vSrc; vid.load(); if (t) vid.currentTime = t; if (wantPlay) tryPlay(); return true; }
vid.addEventListener('error', () => { if (!useCompat() && cur === VIDEO) $('verr').classList.add('show'); });
vid.addEventListener('loadedmetadata', () => { if (vSrc === SRC_ORIG && vid.videoWidth === 0) useCompat(); });
function tryPlay() { $('bigPlay').style.display = 'none'; const p = vid.play(); if (p) p.catch(() => { if (cur === VIDEO) $('bigPlay').style.display = 'grid'; }); }
const flash = paused => { const f = $('vflash'); $('vflashIco').innerHTML = paused ? '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>' : '<path d="M7 4l13 8-13 8z"/>'; f.classList.remove('go'); reflow(f); f.classList.add('go'); };
const togglePlay = () => { if (vid.paused) { tryPlay(); flash(false); } else { vid.pause(); flash(true); } };
ctl[VIDEO].enter = opts => {
  $('verr').classList.remove('show'); $('sting').classList.remove('go'); ending = false; wantPlay = true;
  if (vid.error && vSrc === SRC_COMPAT) { $('verr').classList.add('show'); return; } // nothing playable: say so, let the presenter continue
  if (opts && opts.fromStart || vid.ended) vid.currentTime = 0; // only the logo click restarts the film
  tryPlay();
};
ctl[VIDEO].exit = () => { wantPlay = false; vid.pause(); };
ctl[VIDEO].next = () => { endVideo(); return true; };
function endVideo() {
  if (ending || cur !== VIDEO) return; ending = true; wantPlay = false; vid.pause();
  if ($('verr').classList.contains('show') || lite() || rm()) { ending = false; go(USP, { cut: true, force: true }); return; }
  const s = $('sting'); s.classList.remove('go'); reflow(s); s.classList.add('go');
  ctl[VIDEO].scope.after(1250, () => { ending = false; go(USP, { cut: true, force: true }); });
}
vid.addEventListener('ended', endVideo);
vid.addEventListener('timeupdate', () => { $('vprog').style.width = (vid.currentTime / (vid.duration || 1) * 100) + '%'; });
$('skip').onclick = endVideo;
$('bigPlay').onclick = () => { tryPlay(); flash(false); };
vid.onclick = togglePlay;

/* ---- intro: logo click opens the video through a green circle ---- */
$('logoBtn').onclick = () => {
  if (busy || cur !== INTRO) return;
  if (lite() || rm()) { go(VIDEO, { cut: true, force: true, fromStart: true }); return; }
  busy = true; const r = $('reveal'); r.className = ''; reflow(r); r.classList.add('go');
  setTimeout(() => { busy = false; go(VIDEO, { cut: true, force: true, fromStart: true }); r.className = ''; reflow(r); r.classList.add('fade'); }, 680);
  setTimeout(() => { r.className = ''; }, 1300);
};

/* ---- hardware ---- */
const frC = $('frC'), frI = $('frI'), zoom = $('zoom'), info = $('info');
let hwTab = 0, zoomed = null;
const hwl = Object.fromEntries($$('.hwl').map(b => [b.dataset.k, b]));
const hpt = Object.fromEntries($$('.hpt').map(b => [b.dataset.k, b]));
function unzoom() { zoomed = null; zoom.style.transform = ''; info.classList.remove('show'); $$('.hwl.act,.hpt.act').forEach(b => b.classList.remove('act')); }
function zoomTo(k) {
  if (zoomed === k) return unzoom();
  zoomed = k; const [x, y] = ends[k];
  $$('.hwl.act,.hpt.act').forEach(b => b.classList.remove('act')); hwl[k].classList.add('act'); hpt[k].classList.add('act');
  zoom.style.transformOrigin = `${x}% ${y}%`; zoom.style.transform = 'scale(1.9)';
  const p = parts[partOf(k)]; info.querySelector('h4').textContent = p[0]; info.querySelector('p').textContent = p[1];
  info.classList.remove('show'); reflow(info); info.classList.add('show');
}
$$('.hwl,.hpt').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); zoomTo(b.dataset.k); }));
$('infoX').onclick = unzoom;
function runComponents(sc) {
  unzoom(); frC.classList.remove('play', 'lines', 'done'); Object.values(hwl).forEach(b => b.classList.remove('in'));
  if (rm() || lite()) { frC.classList.add('play', 'lines', 'done'); return; }
  reflow(frC);
  sc.after(380, () => frC.classList.add('play'));      // drone image opens from the centre
  sc.after(950, () => frC.classList.add('lines'));     // leader lines grow outwards
  order.forEach((k, i) => sc.after(1450 + i * 85, () => hwl[k].classList.add('in')));  // full boxes, one by one
  sc.after(1450 + order.length * 85 + 700, () => frC.classList.add('done'));
}
const tabBtns = $$('.tabs button'), pill = $('s-hw').querySelector('.pill');
function placePill() { const b = tabBtns[hwTab]; pill.style.left = b.offsetLeft + 'px'; pill.style.width = b.offsetWidth + 'px'; }
let intSc = Scope();
function runIntegration() {
  intSc.clear(); frI.classList.remove('play'); $$('.mhl').forEach(m => m.classList.remove('on'));
  const steps = () => { let n = 0; const show = () => { const s = wfSteps[n]; $$('.mhl').forEach(m => m.classList.toggle('on', s.slice(1).includes(m.dataset.k))); $('stepNow').innerHTML = `<b>Step ${n + 1} · ${s[0]}</b>`; n = (n + 1) % wfSteps.length; }; show(); if (!lite() && !rm()) intSc.every(1800, show); };
  if (rm() || lite()) { frI.classList.add('play'); steps(); return; }
  reflow(frI); intSc.after(350, () => frI.classList.add('play')); intSc.after(1400, steps);
}
function setTab(v) {
  if (v === hwTab) return; hwTab = v; unzoom();
  tabBtns.forEach((b, i) => b.classList.toggle('sel', i === v)); placePill();
  frC.classList.toggle('sel', v === 0); frC.classList.toggle('gone', v === 1);
  frI.classList.toggle('sel', v === 1); frI.classList.toggle('gone', false);
  if (v === 1) runIntegration(); else intSc.clear();
}
tabBtns.forEach(b => b.onclick = () => setTab(+b.dataset.v));
ctl[HW].enter = () => { hwTab = 1; setTab(0); runComponents(ctl[HW].scope); requestAnimationFrame(placePill); };
ctl[HW].exit = () => { unzoom(); intSc.clear(); };
ctl[HW].next = () => { if (hwTab === 0) { setTab(1); return true; } return false; };
ctl[HW].prev = () => { if (hwTab === 1) { setTab(0); return true; } return false; };

/* ---- AI detection sequence (illustrative, replayable) ---- */
const st = $$('#pipe .st'), cn = $$('#pipe .cn'), rects = $$('.bxs rect'), blabs = $$('.blab'), cnt = $('cnt');
let aiSc = Scope(), boxes = 0;
function aiReset() {
  aiSc.clear(); boxes = 0; cnt.textContent = '0';
  st.forEach(e => e.classList.remove('act', 'done')); cn.forEach(e => e.classList.remove('lit'));
  rects.forEach(e => e.classList.remove('on')); blabs.forEach(e => e.classList.remove('on'));
  $('review').classList.remove('on'); const s = $('s-ai').querySelector('.scan'); s.classList.remove('run');
}
function aiFinal() { st.forEach(e => e.classList.add('done')); cn.forEach(e => e.classList.add('lit')); rects.forEach(e => e.classList.add('on')); blabs.forEach(e => e.classList.add('on')); boxes = rects.length; cnt.textContent = boxes; $('review').classList.add('on'); }
function aiRun(t0) {
  aiReset();
  if (rm()) { aiFinal(); return; }
  const a = (ms, f) => aiSc.after(t0 + ms, f);
  const act = i => { st.forEach((e, j) => e.classList.toggle('act', j === i)); };
  const done = i => { st[i].classList.remove('act'); st[i].classList.add('done'); if (cn[i]) cn[i].classList.add('lit'); };
  const box = i => { rects[i].classList.add('on'); aiSc.after(330, () => { blabs[i].classList.add('on'); boxes++; cnt.textContent = boxes; cnt.classList.remove('bump'); reflow(cnt); cnt.classList.add('bump'); }); };
  a(0, () => act(0));
  a(350, () => { done(0); act(1); });
  a(950, () => { done(1); act(2); const s = $('s-ai').querySelector('.scan'); s.classList.remove('run'); reflow(s); s.classList.add('run'); });
  [[1, 612], [0, 662], [2, 934]].forEach(([i, ms], n) => a(950 + ms, () => { box(i); if (n === 0) { cn[2].classList.add('lit'); st[3].classList.add('act'); } }));
  a(2950, () => { done(2); done(3); act(4); $('review').classList.add('on'); });
  a(3650, () => { done(4); act(5); });
  a(4200, () => { done(5); st.forEach(e => e.classList.remove('act')); });
}
$('replay').onclick = () => aiRun(150);
ctl[AI].enter = () => aiRun(lite() ? 300 : 1100);
ctl[AI].exit = () => aiSc.clear();

/* ---- business: workflow steps light up in turn ---- */
ctl[7].enter = () => {
  const sc = ctl[7].scope, ws = $$('#wf2 .w');
  ws.forEach(w => w.classList.remove('lit'));
  if (rm()) return;
  ws.forEach((w, i) => sc.after(1700 + i * 450, () => { ws.forEach(x => x.classList.remove('lit')); w.classList.add('lit'); }));
  sc.after(1700 + ws.length * 450 + 300, () => ws.forEach(x => x.classList.remove('lit')));
  if (lite()) return;
  let n = 0; sc.after(3800, () => sc.every(1300, () => { ws.forEach((w, i) => w.classList.toggle('lit', i === n)); n = (n + 1) % ws.length; }));
};

/* ---- future + closing: logo → future video → journey screen → (logo) journey video → Thank You ---- */
const fsVidEl = $('fsVid');
function Film(el, orig, compat, always) { // always: orig is H.264 and plays everywhere, so no HEVC check
  const f = { el, orig, compat, src: (always || hevc) ? orig : compat, log: [], want: false };
  f.log.push(f.src); el.src = f.src;
  f.toCompat = () => { if (f.src === f.compat) return false; f.src = f.compat; f.log.push(f.src); const t = el.currentTime || 0; el.src = f.src; el.load(); if (t) el.currentTime = t; if (f.want) filmPlay(f); return true; };
  el.addEventListener('error', () => { if (!f.toCompat() && f.want) $('ferr').classList.add('show'); });
  el.addEventListener('loadedmetadata', () => { if (f.src === f.orig && el.videoWidth === 0) f.toCompat(); });
  el.addEventListener('ended', () => { if (films[fsStep] === f) filmEnd(); });
  el.addEventListener('timeupdate', () => { if (films[fsStep] === f) $('fprog').style.width = (el.currentTime / (el.duration || 1) * 100) + '%'; });
  el.onclick = () => filmToggle();
  return f;
}
const films = { 1: Film($('fvid'), 'assets/video/future_scope.mp4', 'assets/video/future_scope_h264_compat.mp4'),
                3: Film($('jvid'), 'assets/video/build_journey_1080p_h264.mp4', 'assets/video/build_journey_h264_compat.mp4', true) }; // journey source is 1936px HEVC: plays from a clean 1920x1080 H.264 copy
function filmPlay(f) { $('fBigPlay').style.display = 'none'; const p = f.el.play(); if (p) p.catch(() => { if (films[fsStep] === f) $('fBigPlay').style.display = 'grid'; }); }
const fFlash = paused => { const f = $('fflash'); $('fflashIco').innerHTML = paused ? '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>' : '<path d="M7 4l13 8-13 8z"/>'; f.classList.remove('go'); reflow(f); f.classList.add('go'); };
function filmToggle() { const f = films[fsStep]; if (!f) return; if (f.el.paused) { filmPlay(f); fFlash(false); } else { f.el.pause(); fFlash(true); } }
let fsStep = 0, stepAt = 0;
const isFilm = v => v === 1 || v === 3;
function setFs(v) {
  const prevStep = fsStep; fsStep = v; stepAt = performance.now();
  for (const k of [1, 3]) { const f = films[k]; if (+k !== v) { f.want = false; f.el.pause(); f.el.style.display = 'none'; } }
  $('ferr').classList.remove('show'); $('fBigPlay').style.display = 'none'; $('fprog').style.width = '0';
  if (isFilm(v)) {
    const f = films[v]; f.want = true; f.el.style.display = '';
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); // Space must reach the video, not a button
    if (f.el.error && f.src === f.compat) $('ferr').classList.add('show');
    if (prevStep !== v) f.el.currentTime = 0;
    if (!isFilm(prevStep)) { // open the film layer from the logo
      fsVidEl.classList.remove('hide', 'settled'); fsVidEl.classList.add('show'); fsVidEl.setAttribute('aria-hidden', 'false');
      ctl[FS].scope.after(lite() || rm() ? 0 : 850, () => { if (isFilm(fsStep)) { fsVidEl.classList.add('settled'); $('s-fs').classList.add('filming'); } }); // reveal done: drop the clip mask, stop painting the slide behind
    }
    if (!$('ferr').classList.contains('show')) filmPlay(f);
  } else {
    $('s-fs').classList.remove('filming'); fsVidEl.classList.remove('settled');
    if (fsVidEl.classList.contains('show')) {
      if (v > 0 && !lite() && !rm()) { fsVidEl.classList.add('hide'); ctl[FS].scope.after(470, () => fsVidEl.classList.remove('show', 'hide')); }
      else fsVidEl.classList.remove('show', 'hide');
    }
    fsVidEl.setAttribute('aria-hidden', 'true');
  }
  $('jscreen').classList.toggle('show', v === 2 || v === 3); $('jscreen').setAttribute('aria-hidden', v === 2 ? 'false' : 'true');
  $('thanks').classList.toggle('show', v === 4); $('thanks').setAttribute('aria-hidden', v === 4 ? 'false' : 'true');
  stage.classList.toggle('chrome-hide', cur === INTRO || cur === VIDEO || (cur === FS && isFilm(v)));
  stage.classList.toggle('film', cur === VIDEO || (cur === FS && isFilm(v)));
  dots.sync();
}
function filmEnd() { if (cur !== FS || !isFilm(fsStep) || performance.now() - stepAt < 400) return; setFs(fsStep + 1); } // the lock stops one press/end event skipping two steps
$('fSkip').onclick = filmEnd;
$('fBigPlay').onclick = () => { const f = films[fsStep]; if (f) { filmPlay(f); fFlash(false); } };
$('fsLogo').onclick = () => { if (cur === FS && fsStep === 0) setFs(1); };
$('jLogo').onclick = () => { if (cur === FS && fsStep === 2) setFs(3); };
ctl[FS].enter = () => { fsStep = -1; setFs(0); };
ctl[FS].exit = () => { for (const k of [1, 3]) { films[k].want = false; films[k].el.pause(); } fsVidEl.classList.remove('show', 'hide', 'settled'); $('s-fs').classList.remove('filming'); };
ctl[FS].next = () => { if (fsStep === 0 || fsStep === 2) { setFs(fsStep + 1); return true; } if (isFilm(fsStep)) { filmEnd(); return true; } return true; };
ctl[FS].prev = () => { if (fsStep >= 3) { setFs(2); return true; } if (fsStep > 0) { setFs(0); return true; } return false; };

/* =====================================================================
   DECK: transitions, navigation, chrome
   ===================================================================== */
const stage = $('stage');
let cur = -1, busy = false;
function fit() { const s = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `scale(${s})`; stage.style.left = (innerWidth - 1920 * s) / 2 + 'px'; stage.style.top = (innerHeight - 1080 * s) / 2 + 'px'; }
fit(); addEventListener('resize', fit); document.addEventListener('fullscreenchange', fit);
$('rail').innerHTML = slides.map((s, i) => `<button data-i="${i}" aria-label="${s.dataset.name}"><span>${i + 1}. ${s.dataset.name}</span></button>`).join('');
const railB = [...$('rail').children]; railB.forEach(b => b.onclick = () => go(+b.dataset.i));

function enter(i, opts) {
  const old = cur;
  if (old >= 0) { ctl[old].scope.clear(); ctl[old].exit(); slides[old].classList.remove('on'); }
  $$('.fxdone', slides[i]).forEach(e => e.classList.remove('fxdone'));
  cur = i; slides[i].classList.add('on'); ctl[i].enter(opts || {});
  $('prog').style.width = (i / (N - 1) * 100) + '%';
  $('count').textContent = `${i + 1} / ${N}`;
  stage.classList.toggle('chrome-hide', i === INTRO || i === VIDEO);
  stage.classList.toggle('film', i === VIDEO);
  railB.forEach((b, k) => b.classList.toggle('act', k === i));
  dots.place(); dots.sync();
}
function go(i, opts = {}) {
  i = Math.max(0, Math.min(N - 1, i));
  if (i === cur || (busy && !opts.force)) return;
  const dir = i > cur ? 1 : -1, old = cur;
  if (opts.cut || lite() || rm() || old < 0) { enter(i, opts); return; }
  busy = true;
  const o = slides[old]; o.classList.remove('leaving', 'back'); reflow(o); o.classList.add('leaving'); if (dir < 0) o.classList.add('back');
  const sw = $('sweep'); sw.className = ''; reflow(sw); sw.className = 'run' + (dir < 0 ? ' back' : '');
  enter(i, opts);
  setTimeout(() => { o.classList.remove('leaving', 'back'); busy = false; }, 480);
}
const next = () => { if (busy) return; if (cur === INTRO) return $('logoBtn').click(); if (ctl[cur].next()) return; go(cur + 1); };
const prev = () => { if (busy) return; if (ctl[cur].prev()) return; go(cur === USP ? INTRO : cur - 1); };
$('next').onclick = next; $('prev').onclick = prev;
$('fs').onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {} };
const toggleLite = () => { document.body.classList.toggle('lite'); try { localStorage.setItem('agLite', lite() ? '1' : ''); } catch (e) {} dots.sync(); };
$('lite').onclick = toggleLite;
try { if (localStorage.getItem('agLite')) document.body.classList.add('lite'); } catch (e) {}

addEventListener('keydown', e => {
  const tag = e.target.tagName;
  if ((tag === 'BUTTON' || tag === 'A') && (e.key === 'Enter' || e.key === ' ')) return; // let focused controls act alone
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  switch (e.key) {
    case 'ArrowRight': case 'PageDown': case 'Enter': e.preventDefault(); next(); break;
    case ' ': e.preventDefault(); if (cur === VIDEO) togglePlay(); else if (cur === FS && isFilm(fsStep)) filmToggle(); else next(); break;
    case 'ArrowLeft': case 'PageUp': case 'Backspace': e.preventDefault(); prev(); break;
    case 'Home': go(0); break;
    case 'End': go(N - 1); break;
    case 'Escape': if (cur === HW) unzoom(); break;
    case 'f': case 'F': $('fs').click(); break;
    case 'l': case 'L': toggleLite(); break;
    case 'r': case 'R': if (cur === AI) aiRun(150); break;
  }
});
let tx = null;
addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
addEventListener('touchend', e => { if (tx == null) return; const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 60) (d < 0 ? next : prev)(); tx = null; });

/* once an entrance finishes, release the element so hover transforms work */
document.addEventListener('animationend', e => { const t = e.target; if (t.classList && t.classList.contains('fx') && /^fx/.test(e.animationName)) t.classList.add('fxdone'); });
/* click ripple feedback */
addEventListener('pointerdown', e => {
  const t = e.target.closest('.livebtn,.replay,#nav button,.vbtn'); if (!t || lite() || rm()) return;
  const r = t.getBoundingClientRect(), s = stage.getBoundingClientRect().width / 1920, sz = Math.max(r.width, r.height) / s;
  const sp = document.createElement('span'); sp.className = 'ripple';
  sp.style.cssText = `width:${sz}px;height:${sz}px;left:${(e.clientX - r.left) / s - sz / 2}px;top:${(e.clientY - r.top) / s - sz / 2}px`;
  t.appendChild(sp); setTimeout(() => sp.remove(), 650);
});
/* opening the live system never moves the deck: the link opens in a new tab and nothing else runs */
$('liveBtn').addEventListener('click', e => e.stopPropagation());

/* ---------- particles: only drawn while visible and needed ---------- */
const dots = (() => {
  const cv = $('dots'), cx = cv.getContext('2d'); let raf = 0;
  const P = Array.from({ length: 60 }, () => ({ x: Math.random() * 1920, y: Math.random() * 1080, r: 1.5 + Math.random() * 3.2, vx: (Math.random() - .5) * .35, vy: -.15 - Math.random() * .4, a: .25 + Math.random() * .45 }));
  const want = () => !lite() && !rm() && !document.hidden && cur !== VIDEO && cur >= 0 && !(cur === FS && isFilm(fsStep));
  function tick() {
    cx.clearRect(0, 0, 1920, 1080);
    for (const p of P) { p.x += p.vx; p.y += p.vy; if (p.y < -10) { p.y = 1090; p.x = Math.random() * 1920; } if (p.x < -10) p.x = 1930; if (p.x > 1930) p.x = -10;
      cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fillStyle = `rgba(5,174,60,${p.a})`; cx.fill(); }
    raf = requestAnimationFrame(tick);
  }
  return {
    sync() { if (want()) { if (!raf) raf = requestAnimationFrame(tick); } else { cancelAnimationFrame(raf); raf = 0; cx.clearRect(0, 0, 1920, 1080); } },
    place() { const host = cur === INTRO ? $('s-intro') : $('bg'); if (cv.parentNode !== host) host.insertBefore(cv, cur === INTRO ? $('logoBtn') : null); },
    get running() { return !!raf; }
  };
})();
document.addEventListener('visibilitychange', () => { document.body.classList.toggle('tab-hidden', document.hidden); dots.sync(); });
RM.addEventListener && RM.addEventListener('change', () => dots.sync());

/* test hook (read-only state for automated checks) */
window.__ag = { state: () => ({ cur, busy, hwTab, fsStep, boxes, counter: +cnt.textContent, rectsOn: rects.filter(r => r.classList.contains('on')).length, timers: ctl.reduce((a, c) => a + c.scope.size, 0) + aiSc.size + intSc.size, dots: dots.running, vSrc, srcLog: srcLog.slice(), paused: vid.paused, t: vid.currentTime, fSrc: films[1].src, fSrcLog: films[1].log.slice(), fPaused: films[1].el.paused, ft: films[1].el.currentTime, jSrc: films[3].src, jSrcLog: films[3].log.slice(), jPaused: films[3].el.paused, jt: films[3].el.currentTime }) };

enter(INTRO);
})();
