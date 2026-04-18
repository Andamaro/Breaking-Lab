
// ══════════════════════════════════════════════════════════════
//  SOUND ENGINE
// ══════════════════════════════════════════════════════════════
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;
function getCtx() { if (!audioCtx) audioCtx = new AudioCtx(); return audioCtx; }

function soundBubble() {
  try {
    const ctx = getCtx();
    for (let i=0;i<6;i++) setTimeout(()=>{
      const buf=ctx.createBuffer(1,ctx.sampleRate*0.08,ctx.sampleRate);
      const data=buf.getChannelData(0);
      for(let j=0;j<data.length;j++) data[j]=(Math.random()*2-1)*Math.exp(-j/(data.length*0.3));
      const src=ctx.createBufferSource(); src.buffer=buf;
      const bpf=ctx.createBiquadFilter(); bpf.type='bandpass';
      bpf.frequency.value=600+Math.random()*800; bpf.Q.value=8;
      const gain=ctx.createGain(); gain.gain.setValueAtTime(0.18,ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.08);
      src.connect(bpf);bpf.connect(gain);gain.connect(ctx.destination);
      src.start(ctx.currentTime+i*0.09);
    },i*30);
  } catch(e){}
}

function soundFizz(duration=0.6) {
  try {
    const ctx=getCtx(); const bufLen=ctx.sampleRate*duration;
    const buf=ctx.createBuffer(1,bufLen,ctx.sampleRate);
    const data=buf.getChannelData(0);
    for(let i=0;i<bufLen;i++) data[i]=(Math.random()*2-1)*Math.sin(i/8)*0.5;
    const src=ctx.createBufferSource(); src.buffer=buf;
    const hpf=ctx.createBiquadFilter(); hpf.type='highpass'; hpf.frequency.value=2000;
    const gain=ctx.createGain(); gain.gain.setValueAtTime(0.12,ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0,ctx.currentTime+duration);
    src.connect(hpf);hpf.connect(gain);gain.connect(ctx.destination); src.start();
  } catch(e){}
}

function soundClick() {
  try {
    const ctx=getCtx(); const osc=ctx.createOscillator(); const gain=ctx.createGain();
    osc.type='sine'; osc.frequency.setValueAtTime(880,ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(440,ctx.currentTime+0.06);
    gain.gain.setValueAtTime(0.12,ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.08);
    osc.connect(gain);gain.connect(ctx.destination); osc.start();osc.stop(ctx.currentTime+0.08);
  } catch(e){}
}

function soundSuccess() {
  try {
    const ctx=getCtx(); const freqs=[523,659,784,1047];
    freqs.forEach((freq,i)=>setTimeout(()=>{
      const osc=ctx.createOscillator(); const gain=ctx.createGain();
      osc.type='sine'; osc.frequency.value=freq;
      gain.gain.setValueAtTime(0.15,ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.3);
      osc.connect(gain);gain.connect(ctx.destination); osc.start();osc.stop(ctx.currentTime+0.3);
    },i*80));
  } catch(e){}
}

function soundError() {
  try {
    const ctx=getCtx(); const osc=ctx.createOscillator(); const gain=ctx.createGain();
    osc.type='sawtooth'; osc.frequency.setValueAtTime(300,ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80,ctx.currentTime+0.4);
    gain.gain.setValueAtTime(0.1,ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.4);
    osc.connect(gain);gain.connect(ctx.destination); osc.start();osc.stop(ctx.currentTime+0.4);
  } catch(e){}
}

function soundPrecipitate() {
  try {
    const ctx=getCtx(); const osc=ctx.createOscillator(); const gain=ctx.createGain();
    osc.type='sine'; osc.frequency.setValueAtTime(120,ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40,ctx.currentTime+0.2);
    gain.gain.setValueAtTime(0.25,ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.2);
    osc.connect(gain);gain.connect(ctx.destination); osc.start();osc.stop(ctx.currentTime+0.2);
  } catch(e){}
}

function soundBoom() {
  try {
    const ctx=getCtx();
    const buf=ctx.createBuffer(1,ctx.sampleRate*0.5,ctx.sampleRate);
    const data=buf.getChannelData(0);
    for(let i=0;i<data.length;i++) data[i]=(Math.random()*2-1)*Math.exp(-i/(ctx.sampleRate*0.1));
    const src=ctx.createBufferSource(); src.buffer=buf;
    const lpf=ctx.createBiquadFilter(); lpf.type='lowpass'; lpf.frequency.value=200;
    const gain=ctx.createGain(); gain.gain.setValueAtTime(0.5,ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.5);
    src.connect(lpf);lpf.connect(gain);gain.connect(ctx.destination); src.start();
  } catch(e){}
}

function playSoundForReaction(rxn) {
  soundFizz(0.5);
  setTimeout(()=>{
    if(rxn.tipo==='precipitacion') soundPrecipitate();
    else if(rxn.tipo==='neutralizacion') soundSuccess();
    else if(rxn.tipo==='redox'){soundBubble();setTimeout(soundSuccess,400);}
    else if(rxn.tipo==='descomposicion'){soundFizz(0.8);setTimeout(soundSuccess,500);}
    else soundSuccess();
  },300);
}

// ══════════════════════════════════════════════════════════════
//  DATA
// ══════════════════════════════════════════════════════════════


// ══════════════════════════════════════════════════════════════
//  STATE
// ══════════════════════════════════════════════════════════════
let selected = [];
let currentViewer = null;
let viewerToken = 0;
let reactionHistory = [];
let isReacting = false;
// ── DATA (variables globales vacías — se llenan desde data.json) ──
let REACTIVOS = [];
let REACCIONES = {};
// ══════════════════════════════════════════════════════════════
//  SIDEBAR
// ══════════════════════════════════════════════════════════════
const GRUPOS_CONFIG = {
  acidos:  { label: '⚗ Ácidos',  open: true  },
  bases:   { label: '🧪 Bases',   open: true  },
  metales: { label: '🔩 Metales', open: false },
  gases:   { label: '💨 Gases',   open: false },
  sales:   { label: '🧂 Sales',   open: false },
  otros:   { label: '🔬 Otros',   open: false },
};

function renderReactivos() {
  const list = document.getElementById('reactivos-list');
  list.innerHTML = '';

  // Agrupa por campo "grupo"
  const grupos = {};
  REACTIVOS.forEach(r => {
    const g = r.grupo || 'otros';
    if (!grupos[g]) grupos[g] = [];
    grupos[g].push(r);
  });

  Object.entries(GRUPOS_CONFIG).forEach(([key, cfg]) => {
    if (!grupos[key]) return;

    const details = document.createElement('details');
    details.className = 'reactivo-group';
    if (cfg.open) details.open = true;

    const summary = document.createElement('summary');
    summary.className = 'reactivo-group-summary';
    summary.textContent = cfg.label;
    details.appendChild(summary);

    const grid = document.createElement('div');
    grid.className = 'reactivo-grid';

    grupos[key].forEach(r => {
      const btn = document.createElement('button');
      btn.className = 'reactivo-btn';
      btn.id = 'rbtn-' + r.id;
      btn.title = r.nombre;  // tooltip con nombre completo
      btn.innerHTML = `
        <span class="r-dot" style="background:${r.color}"></span>
        <span class="r-formula">${r.formula}</span>
        <span class="r-name">${r.nombre}</span>
      `;
      btn.onclick = () => toggleReactivo(r);
      grid.appendChild(btn);
    });

    details.appendChild(grid);
    list.appendChild(details);
  });
}

function toggleReactivo(r) {
  soundClick();
  const idx = selected.findIndex(s => s.id === r.id);
  if (idx !== -1) {
    selected.splice(idx, 1);
  } else {
    if (selected.length >= 3) {
      // Feedback visual en lugar de ignorar silenciosamente
      const btn = document.getElementById('rbtn-' + r.id);
      btn.style.animation = 'shake-kaboom 0.3s ease';
      setTimeout(() => btn.style.animation = '', 300);
      return;
    }
    selected.push(r);
  }
  syncSidebarState();
  renderBeakers();
  updateReactBtn();
  updateCounter();
}

function updateCounter() {
  const wrap = document.getElementById('selected-counter');
  const pill = document.getElementById('count-pill');
  const txt  = document.getElementById('counter-text');
  if (selected.length > 0) {
    wrap.style.display = 'flex';
    pill.textContent = selected.length;
    txt.textContent = `${selected.length} / 3 reactivos`;
  } else {
    wrap.style.display = 'none';
  }
}

function syncSidebarState() {
  const slotLabels = ['A','B','C','D'];
  REACTIVOS.forEach(r => {
    const btn = document.getElementById('rbtn-' + r.id);
    btn.className = 'reactivo-btn';
    const oldBadge = btn.querySelector('.slot-badge');
    if (oldBadge) oldBadge.remove();
    const si = selected.findIndex(s => s.id === r.id);
    if (si !== -1) {
      const cls = si === 0 ? 'slot-a' : si === 1 ? 'slot-b' : 'slot-extra';
      btn.classList.add(cls);
      const badge = document.createElement('span');
      badge.className = 'slot-badge ' + (si === 0 ? 'slot-badge-a' : si === 1 ? 'slot-badge-b' : 'slot-badge-x');
      badge.textContent = slotLabels[si] || si+1;
      btn.appendChild(badge);
    }
  });
}

// ══════════════════════════════════════════════════════════════
//  BEAKERS
// ══════════════════════════════════════════════════════════════
const BEAKER_COLORS_DEFAULT = '#bfdbfe';

function renderBeakers() {
  const row = document.getElementById('beaker-row');
  const toRemove = row.querySelectorAll('.beaker-wrap, .op-sym, .beaker-empty-hint');
  toRemove.forEach(el => el.remove());
  const reactGroup = document.getElementById('react-group');

  selected.forEach((r, i) => {
    if (i > 0) {
      const plus = document.createElement('div');
      plus.className = 'op-sym'; plus.textContent = '+';
      row.insertBefore(plus, reactGroup);
    }
    const wrap = document.createElement('div');
    wrap.className = 'beaker-wrap';
    wrap.innerHTML = `
      <div class="beaker-label" style="color:${r.color}">${r.formula}</div>
      <div style="position:relative" id="bcontainer-${r.id}">
        ${beakerSVG(r.id, r.color)}
      </div>
    `;
    row.insertBefore(wrap, reactGroup);
  });

  if (selected.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'beaker-empty-hint';
    empty.innerHTML = 'Selecciona reactivos del<br>panel izquierdo para comenzar';
    row.insertBefore(empty, reactGroup);
  }
}

function beakerSVG(id, color) {
  return `<svg class="beaker-svg" id="bsvg-${id}" viewBox="0 0 86 100" fill="none">
    <defs>
      <clipPath id="clip-${id}">
        <path d="M20 10 L20 66 L8 88 L78 88 L66 66 L66 10 Z"/>
      </clipPath>
    </defs>
    <path d="M20 10 L20 66 L8 88 L78 88 L66 66 L66 10 Z"
      fill="rgba(0,0,0,0.02)" stroke="rgba(0,0,0,0.18)" stroke-width="1.5"/>
    <rect id="bliq-${id}" x="8" y="54" width="70" height="36"
      fill="${color}" opacity="0.65" clip-path="url(#clip-${id})"
      style="transition:fill 1s ease"/>
    <line x1="26" y1="14" x2="26" y2="64" stroke="rgba(255,255,255,0.5)" stroke-width="2"/>
    <rect x="15" y="7" width="56" height="7" rx="2"
      fill="rgba(0,0,0,0.04)" stroke="rgba(0,0,0,0.14)" stroke-width="1.2"/>
  </svg>`;
}

function updateBeakerColor(id, color) {
  const liq = document.getElementById('bliq-' + id);
  if (liq) liq.setAttribute('fill', color);
}

function updateReactBtn() {
  document.getElementById('btn-reaccionar').disabled = selected.length < 2 || isReacting;
}

// ══════════════════════════════════════════════════════════════
//  FIND REACTION
// ══════════════════════════════════════════════════════════════
function findReaction() {
  if (selected.length < 2) return null;
  const ids = selected.map(r => r.id).sort();
  for (let size = ids.length; size >= 2; size--) {
    const combos = getCombinations(ids, size);
    for (const combo of combos) {
      const key = combo.sort().join('|');
      if (REACCIONES[key]) return REACCIONES[key];
    }
  }
  return null;
}

function getCombinations(arr, k) {
  if (k === arr.length) return [arr];
  if (k === 1) return arr.map(x => [x]);
  const result = [];
  for (let i = 0; i <= arr.length - k; i++) {
    const rest = getCombinations(arr.slice(i+1), k-1);
    rest.forEach(r => result.push([arr[i], ...r]));
  }
  return result;
}

// ══════════════════════════════════════════════════════════════
//  THERMOMETER
// ══════════════════════════════════════════════════════════════
function animateThermometer(deltaT, label) {
  const col     = document.getElementById('thermo-col');
  const bulb    = document.getElementById('thermo-bulb');
  const reading = document.getElementById('thermo-reading');
  const typeEl  = document.getElementById('thermo-type');

  const color =
    deltaT > 8  ? '#dc2626' :
    deltaT > 2  ? '#f97316' :
    deltaT < -1 ? '#2563eb' : '#0891b2';

  col.setAttribute('fill', color);
  bulb.setAttribute('fill', color);

  const minY = 14, maxY = 66;
  const clamped = Math.max(-10, Math.min(20, deltaT));
  const newY = Math.round(maxY - ((clamped + 10) / 30) * (maxY - minY));
  col.setAttribute('y', String(newY));
  col.setAttribute('height', String(92 - newY));

  reading.style.color =
    deltaT > 5  ? '#dc2626' :
    deltaT < 0  ? '#2563eb' : '#0891b2';

  const base = 25, final = base + deltaT;
  let step = 0;
  const interval = setInterval(() => {
    step++;
    reading.textContent = Math.round(base + (final - base) * (step / 24)) + '°C';
    if (step >= 24) clearInterval(interval);
  }, 55);

  typeEl.textContent = label;
}

function resetThermometer() {
  const col  = document.getElementById('thermo-col');
  const bulb = document.getElementById('thermo-bulb');
  col.setAttribute('fill','#0891b2'); bulb.setAttribute('fill','#0891b2');
  col.setAttribute('y','52'); col.setAttribute('height','40');
  document.getElementById('thermo-reading').textContent = '25°C';
  document.getElementById('thermo-reading').style.color = 'var(--teal)';
  document.getElementById('thermo-type').textContent = '—';
}

// ══════════════════════════════════════════════════════════════
//  BUBBLES
// ══════════════════════════════════════════════════════════════
function spawnBubbles(containerId, count=10) {
  const container = document.getElementById(containerId);
  if (!container) return;
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const b = document.createElement('div');
      b.className = 'bubble';
      const size = 3 + Math.random() * 10;
      b.style.cssText = `
        width:${size}px;height:${size}px;
        background:rgba(8,145,178,0.4);
        left:${5+Math.random()*70}px;
        bottom:${10+Math.random()*30}px;
        animation-duration:${0.8+Math.random()*0.6}s;
        animation-delay:${Math.random()*0.5}s;
      `;
      container.appendChild(b);
      setTimeout(() => b.remove(), 1600);
    }, i * 60);
  }
}

// ══════════════════════════════════════════════════════════════
//  EXPLOSION
// ══════════════════════════════════════════════════════════════
function triggerExplosion(message='') {
  const canvas = document.getElementById('explosion-canvas');
  canvas.width = window.innerWidth; canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');
  const cx = canvas.width/2, cy = canvas.height/2;
  const particles = [];
  const colors = ['#dc2626','#f97316','#facc15','#fb923c','#ef4444','#f87171'];

  for (let i=0;i<120;i++) {
    const angle = Math.random()*Math.PI*2;
    const speed = 3+Math.random()*10;
    particles.push({
      x:cx,y:cy, vx:Math.cos(angle)*speed, vy:Math.sin(angle)*speed,
      life:1, decay:0.012+Math.random()*0.018,
      size:2+Math.random()*7, color:colors[Math.floor(Math.random()*colors.length)], trail:[],
    });
  }

  selected.forEach(r => {
    const svg = document.getElementById('bsvg-'+r.id);
    if (svg) { svg.style.animation='shake-kaboom 0.6s ease'; setTimeout(()=>{svg.style.animation='';},700); }
  });

  const msg = document.getElementById('explosion-msg');
  const txt = document.getElementById('explosion-text');
  if (message) txt.innerHTML = message;
  msg.classList.add('show');
  setTimeout(()=>msg.classList.remove('show'),3000);

  let frame = 0;
  function draw() {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if (frame < 40) {
      ctx.beginPath(); ctx.arc(cx,cy,frame*10,0,Math.PI*2);
      ctx.strokeStyle=`rgba(220,38,38,${(1-frame/40)*0.5})`; ctx.lineWidth=3-frame/20; ctx.stroke();
    }
    let alive = false;
    particles.forEach(p => {
      if (p.life<=0) return; alive=true;
      p.trail.push({x:p.x,y:p.y}); if(p.trail.length>5) p.trail.shift();
      p.trail.forEach((pt,ti)=>{
        ctx.beginPath(); ctx.arc(pt.x,pt.y,p.size*(ti/p.trail.length)*0.5,0,Math.PI*2);
        ctx.fillStyle=`rgba(${hexToRgb(p.color)},${p.life*0.3*(ti/p.trail.length)})`; ctx.fill();
      });
      ctx.beginPath(); ctx.arc(p.x,p.y,p.size*p.life,0,Math.PI*2);
      ctx.fillStyle=`rgba(${hexToRgb(p.color)},${p.life})`; ctx.fill();
      p.x+=p.vx; p.y+=p.vy; p.vy+=0.15; p.vx*=0.98; p.life-=p.decay; p.size*=0.995;
    });
    frame++;
    if(alive||frame<50) requestAnimationFrame(draw);
    else ctx.clearRect(0,0,canvas.width,canvas.height);
  }
  draw();
}

function hexToRgb(hex) {
  const r=parseInt(hex.slice(1,3),16), g=parseInt(hex.slice(3,5),16), b=parseInt(hex.slice(5,7),16);
  return `${r},${g},${b}`;
}

// ══════════════════════════════════════════════════════════════
//  REACCIONAR
// ══════════════════════════════════════════════════════════════
function reaccionar() {
  if (selected.length < 2 || isReacting) return;
  isReacting = true;
  document.getElementById('btn-reaccionar').classList.add('reacting');

  soundFizz(0.7);
  selected.forEach(r => {
    const svg = document.getElementById('bsvg-'+r.id);
    if (svg) { svg.classList.add('shaking'); setTimeout(()=>svg.classList.remove('shaking'),450); }
    spawnBubbles('bcontainer-'+r.id, 8);
  });

  setTimeout(() => {
    const rxn = findReaction();
    if (rxn) {
      selected.forEach(r => updateBeakerColor(r.id, rxn.colorHex));
      animateThermometer(rxn.deltaT, rxn.energia);
      playSoundForReaction(rxn);
      document.getElementById('result-panel').classList.remove('failure');
      document.getElementById('result-panel').classList.add('success');
      showResult(rxn);
      addToHistory(rxn);
    } else {
      soundBoom();
      triggerExplosion(`Los reactivos <strong>${selected.map(r=>r.formula).join(' + ')}</strong><br>no forman ningún compuesto conocido.`);
      document.getElementById('result-panel').classList.remove('success');
      document.getElementById('result-panel').classList.add('failure');
      showNoReaction();
    }
    isReacting = false;
    document.getElementById('btn-reaccionar').classList.remove('reacting');
    updateReactBtn();
  }, 600);
}

// ══════════════════════════════════════════════════════════════
//  SHOW RESULT
// ══════════════════════════════════════════════════════════════
function phBarHTML(pH) {
  if (pH === null) return '';
  const label = pH < 6 ? `Ácido (pH ${pH})` : pH > 8 ? `Básico (pH ${pH})` : `Neutro (pH ${pH})`;
  return `
    <div class="ph-wrap info-block" style="grid-column:1/-1">
      <div class="lbl">Escala de pH — solución resultante</div>
      <div class="ph-spectrum">
        <div class="ph-needle" id="ph-needle" style="left:50%"></div>
      </div>
      <div class="ph-scale-labels"><span>0 Ácido</span><span>7</span><span>14 Base</span></div>
      <div class="ph-val">pH estimado: <strong>${pH}</strong> — ${label}</div>
    </div>`;
}

function molViewerHTML(productos) {
  const tabs = productos.map((p,i) =>
    `<button class="mol-tab ${i===0?'active':''}" onclick="loadMol('${p.cid}','${p.label}',${i})">${p.label}</button>`
  ).join('');
  return `
    <div class="mol-section">
      <div class="lbl">Estructura molecular 3D — arrastra para rotar</div>
      <div class="mol-tabs">${tabs}</div>
      <div class="mol-container" id="mol-container">
        <div class="mol-div" id="mol-div"></div>
        <div class="mol-loading" id="mol-loading">
          <div class="mol-spinner"></div>
          <span>Cargando modelo 3D…</span>
        </div>
      </div>
    </div>`;
}

function showResult(rxn) {
  const content = document.getElementById('result-content');
  content.innerHTML = `
    <div class="result-pop">
      <div class="ecuacion">${rxn.ecuacion}</div>
      <div class="info-grid">
        <div class="info-block">
          <div class="lbl">Tipo de reacción</div>
          <div class="val"><span class="tipo-badge tipo-${rxn.tipo}">${rxn.tipoLabel}</span></div>
        </div>
        <div class="info-block">
          <div class="lbl">Observación visual</div>
          <div class="val" style="font-size:0.78rem;font-weight:500;">${rxn.observacion}</div>
        </div>
        <div class="info-block">
          <div class="lbl">Energía</div>
          <div class="val">${rxn.energia} ${rxn.deltaT>0?'🌡️ +'+rxn.deltaT+'°C':rxn.deltaT<0?'❄️ '+rxn.deltaT+'°C':'≈ 0°C'}</div>
        </div>
        <div class="info-block">
          <div class="lbl">Productos</div>
          <div class="val" style="font-size:0.78rem;font-weight:500;">${rxn.productos.map(p=>p.label).join(' · ')}</div>
        </div>
        ${phBarHTML(rxn.pH)}
      </div>
      <p class="descripcion">${rxn.descripcion}</p>
      ${molViewerHTML(rxn.productos)}
    </div>`;

  setTimeout(() => {
    const needle = document.getElementById('ph-needle');
    if (needle && rxn.pH !== null) {
      requestAnimationFrame(() => {
        needle.style.transition = 'left 1.4s cubic-bezier(0.34,1.4,0.64,1)';
        needle.style.left = ((rxn.pH / 14) * 100) + '%';
      });
    }
    loadMol(rxn.productos[0].cid, rxn.productos[0].label, 0);
  }, 100);
}

function showNoReaction() {
  document.getElementById('result-content').innerHTML = `
    <div style="padding:28px;text-align:center;">
      <div style="font-size:2.5rem;margin-bottom:12px;">💥</div>
      <div style="font-family:var(--font-display);font-size:1.2rem;color:var(--red);margin-bottom:8px;">Sin reacción registrada</div>
      <p style="font-family:var(--font-mono);font-size:0.7rem;color:var(--muted);line-height:1.8;">
        La combinación <strong>${selected.map(r=>r.formula).join(' + ')}</strong><br>
        no está en la base de datos.<br>
        <span style="opacity:0.5;font-size:0.62rem;">Prueba otra combinación de reactivos.</span>
      </p>
    </div>`;
}

// ══════════════════════════════════════════════════════════════
//  3D VIEWER
// ══════════════════════════════════════════════════════════════
function loadMol(cid, label, idx) {
  document.querySelectorAll('.mol-tab').forEach((t,i)=>t.classList.toggle('active',i===idx));
  const myToken = ++viewerToken;
  if (currentViewer) {
    try { currentViewer.removeAllModels(); currentViewer.render(); } catch(e){}
    currentViewer = null;
  }
  const div = document.getElementById('mol-div');
  if (div) div.innerHTML = '';
  const loading = document.getElementById('mol-loading');
  if (loading) loading.style.display = 'flex';

  const url3d = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/CID/${cid}/SDF?record_type=3d`;
  const url2d = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/CID/${cid}/PNG?record_type=2d&image_size=300x240`;

  fetch(url3d)
    .then(r => { if (!r.ok) throw new Error('HTTP '+r.status); return r.text(); })
    .then(sdf => {
      if (myToken !== viewerToken) return;
      if (!sdf || sdf.length < 100 || sdf.includes('PUGREST.NotFound')) throw new Error('No 3D');
      const loadEl = document.getElementById('mol-loading');
      if (loadEl) loadEl.style.display = 'none';
      const viewDiv = document.getElementById('mol-div');
      if (!viewDiv) return;
      const viewer = $3Dmol.createViewer(viewDiv, {backgroundColor:'#f8fafc', antialias:true});
      viewer.addModel(sdf,'sdf');
      viewer.setStyle({},{stick:{radius:0.13,colorscheme:'Jmol'},sphere:{scale:0.26,colorscheme:'Jmol'}});
      viewer.zoomTo(); viewer.spin('y',0.55); viewer.render();
      currentViewer = viewer;
    })
    .catch(() => {
      if (myToken !== viewerToken) return;
      const loadEl = document.getElementById('mol-loading');
      if (loadEl) loadEl.style.display = 'none';
      const viewDiv = document.getElementById('mol-div');
      if (viewDiv) {
        viewDiv.innerHTML = `
          <div style="width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;background:#f8fafc;">
            <img src="${url2d}" style="max-width:280px;max-height:200px;border-radius:8px;background:white;padding:8px;border:1px solid #e2e6ed;"
              onerror="this.parentElement.innerHTML='<div style=padding:20px;text-align:center;color:#9aaabb;font-family:monospace;font-size:0.65rem>⚠️ Sin datos<br>CID: ${cid}</div>'"
            />
            <div style="font-family:var(--font-mono);font-size:0.62rem;color:var(--dim);text-align:center;">
              ${label} — Estructura 2D
            </div>
          </div>`;
      }
    });
}

// ══════════════════════════════════════════════════════════════
//  HISTORY
// ══════════════════════════════════════════════════════════════
function addToHistory(rxn) {
  const ts = new Date().toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'});
  reactionHistory.unshift({rxn, ts, reactivos:[...selected]});
  if (reactionHistory.length > 8) reactionHistory.pop();
  renderHistory();
}

function renderHistory() {
  const list  = document.getElementById('history-list');
  const empty = document.getElementById('history-empty');
  if (reactionHistory.length === 0) { if(empty) empty.style.display='block'; return; }
  if (empty) empty.style.display='none';
  list.innerHTML = '';
  reactionHistory.forEach(entry => {
    const item = document.createElement('div');
    item.className = 'history-item';
    item.innerHTML = `
      <span class="tipo-badge tipo-${entry.rxn.tipo}" style="font-size:0.55rem;padding:2px 8px;">${entry.rxn.tipoLabel}</span>
      <span class="h-eq">${entry.rxn.ecuacion}</span>
      <span class="h-ts">${entry.ts}</span>
    `;
    item.onclick = () => { document.getElementById('result-panel').classList.add('success'); showResult(entry.rxn); };
    list.appendChild(item);
  });
}

// ══════════════════════════════════════════════════════════════
//  RESET
// ══════════════════════════════════════════════════════════════
function resetAll() {
  selected = [];
  syncSidebarState();
  renderBeakers();
  updateReactBtn();
  resetThermometer();
  updateCounter();
  viewerToken++; currentViewer = null;
  document.getElementById('result-panel').className = 'result-panel';
  document.getElementById('result-content').innerHTML = `
    <div class="placeholder">
      <div class="ph-icon">⚗️</div>
      <p>Selecciona dos o más reactivos<br>del panel izquierdo para simular</p>
    </div>`;
}

// ══════════════════════════════════════════════════════════════
//  INFO PANEL
// ══════════════════════════════════════════════════════════════
function toggleInfoPanel() {
  const panel   = document.getElementById('info-panel');
  const overlay = document.getElementById('info-overlay');
  const isOpen  = panel.classList.contains('open');
  isOpen ? closeInfoPanel() : openInfoPanel();
}

function openInfoPanel() {
  document.getElementById('info-panel').classList.add('open');
  document.getElementById('info-overlay').classList.add('visible');
  document.body.style.overflow = 'hidden';
}

function closeInfoPanel() {
  document.getElementById('info-panel').classList.remove('open');
  document.getElementById('info-overlay').classList.remove('visible');
  document.body.style.overflow = '';
}

// Cierra con Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeInfoPanel();
});

function cargarSugerencia(ids) {
  // Resetea selección actual
  selected = [];
  syncSidebarState();

  // Selecciona los reactivos de la sugerencia
  ids.forEach(id => {
    const r = REACTIVOS.find(r => r.id === id);
    if (r) selected.push(r);
  });

  syncSidebarState();
  renderBeakers();
  updateReactBtn();
  updateCounter();

  // Cierra el panel y hace scroll al área de reacción
  closeInfoPanel();
  document.getElementById('reaction-stage').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// ══ INIT ═══════════════════════════════════════════════════
fetch('data.json')
  .then(r => r.json())
  .then(data => {
    REACTIVOS = data.reactivos;
    Object.assign(REACCIONES, data.reacciones);
    renderReactivos();
    renderBeakers();
  })
  .catch(err => {
    console.error('Error cargando data.json:', err);
    document.getElementById('reactivos-list').innerHTML =
      '<p style="color:red;font-size:0.7rem;padding:8px">Error cargando data.json.<br>¿Estás usando Live Server?</p>';
  });