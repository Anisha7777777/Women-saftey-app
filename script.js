/* ═══════════════════════════════════════
   MAP SETUP
═══════════════════════════════════════ */
const map = L.map('map', { zoomControl: true, attributionControl: true })
              .setView([13.082, 80.272], 14);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenStreetMap contributors',
  maxZoom: 19
}).addTo(map);

/* ── Route polyline data ── */
const routeData = {
  safe: {
    color: '#26d9a0', weight: 5, opacity: .9,
    pts: [
      [13.0820, 80.2700], [13.0840, 80.2730], [13.0860, 80.2762],
      [13.0888, 80.2795], [13.0915, 80.2822], [13.0940, 80.2810],
      [13.0958, 80.2793]
    ]
  },
  mod: {
    color: '#f5a623', weight: 4, opacity: .8,
    pts: [
      [13.0820, 80.2700], [13.0832, 80.2718], [13.0855, 80.2748],
      [13.0875, 80.2778], [13.0900, 80.2800], [13.0928, 80.2808],
      [13.0958, 80.2793]
    ]
  },
  bad: {
    color: '#e8556d', weight: 4, opacity: .75, dashArray: '8 6',
    pts: [
      [13.0820, 80.2700], [13.0812, 80.2718], [13.0800, 80.2745],
      [13.0810, 80.2768], [13.0830, 80.2783], [13.0880, 80.2786],
      [13.0958, 80.2793]
    ]
  }
};

/* Draw all route polylines */
const routeLayers = {};
Object.entries(routeData).forEach(([k, r]) => {
  routeLayers[k] = L.polyline(r.pts, {
    color:      r.color,
    weight:     r.weight,
    opacity:    r.opacity,
    dashArray:  r.dashArray || null,
    lineCap:    'round',
    lineJoin:   'round'
  }).addTo(map);
});

/* ── Custom marker factories ── */
function mkIcon(bg, glow, emoji) {
  return L.divIcon({
    html: `<div style="
      background:${bg};width:32px;height:32px;border-radius:50%;
      display:flex;align-items:center;justify-content:center;
      font-size:14px;border:2px solid rgba(255,255,255,.25);
      box-shadow:0 0 12px ${glow};">${emoji}</div>`,
    iconSize: [32, 32], iconAnchor: [16, 16], className: ''
  });
}

function dotIcon(color, glow) {
  return L.divIcon({
    html: `<div style="
      background:${color};width:12px;height:12px;border-radius:50%;
      border:2px solid #fff;box-shadow:0 0 8px ${glow}"></div>`,
    iconSize: [12, 12], iconAnchor: [6, 6], className: ''
  });
}

/* Place start / end markers */
L.marker([13.0820, 80.2700], { icon: mkIcon('#1a2a3a', 'rgba(38,217,160,.5)', '📍') })
  .addTo(map)
  .bindPopup('<b>📍 Start</b><br>Central Station');

L.marker([13.0958, 80.2793], { icon: mkIcon('#2a1a2a', 'rgba(232,85,109,.5)', '🎯') })
  .addTo(map)
  .bindPopup('<b>🎯 Destination</b>');

/* Animated user position dot */
let userPos = [13.0845, 80.2758];
const userMarker = L.marker(userPos, { icon: dotIcon('#26d9a0', 'rgba(38,217,160,.7)') }).addTo(map);
setInterval(() => {
  userPos = [userPos[0] + 0.0002, userPos[1] + 0.0001];
  userMarker.setLatLng(userPos);
}, 3000);

/* ═══════════════════════════════════════
   MAP OVERLAY LAYERS
═══════════════════════════════════════ */
const overlayLayers = {
  safe: L.layerGroup([
    L.circle([13.085,  80.274], { radius: 280, color: '#26d9a0', fillColor: '#26d9a0', fillOpacity: .10, weight: .8, opacity: .4 }),
    L.circle([13.092,  80.281], { radius: 220, color: '#26d9a0', fillColor: '#26d9a0', fillOpacity: .08, weight: .8, opacity: .3 }),
    L.circle([13.079,  80.268], { radius: 180, color: '#26d9a0', fillColor: '#26d9a0', fillOpacity: .09, weight: .8, opacity: .35 }),
  ]),
  risk: L.layerGroup([
    L.circle([13.082,  80.275], { radius: 180, color: '#e8556d', fillColor: '#e8556d', fillOpacity: .18, weight: 0 }),
    L.circle([13.087,  80.277], { radius: 130, color: '#f5a623', fillColor: '#f5a623', fillOpacity: .14, weight: 0 }),
    L.circle([13.076,  80.270], { radius: 150, color: '#e8556d', fillColor: '#e8556d', fillOpacity: .15, weight: 0 }),
  ]),
  police: L.layerGroup([
    L.marker([13.0835, 80.2715], { icon: mkIcon('#1a2040', 'rgba(78,168,222,.5)', '🚔') }).bindPopup('Anna Nagar Police Station'),
    L.marker([13.0942, 80.2823], { icon: mkIcon('#1a2040', 'rgba(78,168,222,.5)', '🚔') }).bindPopup('T. Nagar Police Station'),
    L.marker([13.0798, 80.2668], { icon: mkIcon('#1a2040', 'rgba(78,168,222,.5)', '🚔') }).bindPopup('Nungambakkam PS'),
  ]),
  hospital: L.layerGroup([
    L.marker([13.0875, 80.2780], { icon: mkIcon('#1a3028', 'rgba(38,217,160,.5)', '🏥') }).bindPopup('Government General Hospital'),
    L.marker([13.0910, 80.2758], { icon: mkIcon('#1a3028', 'rgba(38,217,160,.5)', '🏥') }).bindPopup('Apollo Hospital'),
  ])
};

/* Active state for map chips */
const chipStates = { safe: true, risk: false, police: true, hospital: false };

/* Turn on default overlays */
overlayLayers.safe.addTo(map);
overlayLayers.police.addTo(map);

/* ═══════════════════════════════════════
   TAB SWITCHING
═══════════════════════════════════════ */
function switchTab(idx, btn) {
  document.querySelectorAll('.nav-tab').forEach((t, i) => t.classList.toggle('active', i === idx));
  document.querySelectorAll('.panel').forEach((p, i) => p.classList.toggle('active', i === idx));
}

/* ═══════════════════════════════════════
   ROUTE SELECTION
═══════════════════════════════════════ */
function pickRoute(el, key) {
  document.querySelectorAll('.route-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');

  Object.entries(routeLayers).forEach(([k, layer]) => {
    layer.setStyle({
      opacity: k === key ? 1   : 0.2,
      weight:  k === key ? 7   : 3
    });
  });
}

/* ═══════════════════════════════════════
   ROUTE INPUTS
═══════════════════════════════════════ */
function swapLocs() {
  const a = document.getElementById('from');
  const b = document.getElementById('to');
  [a.value, b.value] = [b.value, a.value];
}

function calcRoute() {
  const dest = document.getElementById('to').value.trim();
  if (!dest) { showToast('⚠️ Please enter a destination'); return; }
  showToast('🔍 Calculating safe routes using AI...');
  setTimeout(() => showToast('✅ 3 routes found — Route A recommended (score 92)'), 1400);
}

/* ═══════════════════════════════════════
   MAP CHIP TOGGLES
═══════════════════════════════════════ */
function toggleChip(el, key) {
  chipStates[key] = !chipStates[key];
  el.classList.toggle('active', chipStates[key]);
  if (chipStates[key]) overlayLayers[key].addTo(map);
  else                 map.removeLayer(overlayLayers[key]);
}

/* ═══════════════════════════════════════
   GIS PANEL OVERLAY TOGGLES
═══════════════════════════════════════ */
/* Maps GIS toggle keys to actual overlay layers */
const gisLayerMap = {
  crime:  'risk',
  crowd:  'risk',
  light:  'safe',
  police: 'police'
};

function toggleOverlay(key, btn) {
  btn.classList.toggle('on');
  const layerKey = gisLayerMap[key] || key;
  const layer    = overlayLayers[layerKey];
  if (btn.classList.contains('on')) layer.addTo(map);
  else                              map.removeLayer(layer);
}

/* ═══════════════════════════════════════
   SOS
═══════════════════════════════════════ */
let sosTimer = null;

function openSOS() {
  document.getElementById('sos-modal').classList.add('open');
  let n = 5;
  document.getElementById('cd').textContent = n;
  sosTimer = setInterval(() => {
    n--;
    document.getElementById('cd').textContent = n;
    if (n <= 0) { clearInterval(sosTimer); sendSOS(); }
  }, 1000);
}

function cancelSOS() {
  clearInterval(sosTimer);
  document.getElementById('sos-modal').classList.remove('open');
  showToast('🚫 SOS cancelled');
}

function sendSOS() {
  clearInterval(sosTimer);
  document.getElementById('sos-modal').classList.remove('open');
  showToast('🆘 SOS sent! Mom, Sara & Riya notified. Police alerted.');
}

/* ═══════════════════════════════════════
   TOAST NOTIFICATION
═══════════════════════════════════════ */
let toastTimer = null;

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3000);
}

/* ═══════════════════════════════════════
   BAR CHARTS — Phase 4
═══════════════════════════════════════ */
function drawBarChart(containerId, labels, values) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const max = Math.max(...values);
  el.innerHTML = labels.map((label, i) => {
    const pct = Math.round((values[i] / max) * 100);
    const color = pct > 70 ? 'var(--danger)' : pct > 40 ? 'var(--warn)' : 'var(--safe)';
    return `
      <div class="bar-col">
        <div class="bar" style="height:${pct}%;background:${color};min-height:4px" title="${values[i]} incidents"></div>
        <div class="bar-x">${label}</div>
      </div>`;
  }).join('');
}

/* ═══════════════════════════════════════
   INIT — runs after DOM is ready
═══════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  drawBarChart(
    'bar-chart',
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    [12, 18, 9, 22, 31, 14, 8]
  );
  drawBarChart(
    'time-chart',
    ['6a', '8a', '10a', '12p', '2p', '4p', '6p', '8p', '10p', '12a', '2a', '4a'],
    [2, 5, 4, 8, 6, 9, 15, 22, 31, 18, 12, 4]
  );
});
