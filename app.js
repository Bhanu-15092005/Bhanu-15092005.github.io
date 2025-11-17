document.addEventListener('DOMContentLoaded', () => {
  try {
    /*** ---------- Preloaded static data ---------- ***/
    const cityState = {
      temp: { current: 29, feels: 31, unit: '°C', trend: [26,27,28,29,30,29] },
      aqi: { value: 82 }, // 0-500 scale (simple)
      traffic: { density: 54 }, // percentage
      alerts: [
        { id: 1, title: "Accident on G-12 Junction", category: "traffic", severity: 4, ts: "2025-11-16T14:05:00", body: "Two-lane block; expect 25-40 min delay." },
        { id: 2, title: "Water supply interruption", category: "public", severity: 2, ts: "2025-11-16T09:05:00", body: "Planned maintenance in Sector 5 from 11:00 to 15:00."},
        { id: 3, title: "Heat advisory", category: "weather", severity: 3, ts: "2025-11-15T07:00:00", body: "Stay hydrated. Peak heat between 12:00–16:00." },
        { id: 4, title: "Flu vaccination camp", category: "health", severity: 1, ts: "2025-11-14T08:00:00", body: "Free camp at City Hospital, 9:00–16:00." },
        { id: 5, title: "Traffic diversion on Ring Road", category: "traffic", severity: 2, ts: "2025-11-13T18:30:00", body: "Heavy vehicles rerouted via Service Lane." }
      ],
      zones: {
        parks: { name: "City Parks & Gardens", desc: "Multiple green areas and a lake. Open 5:00–20:00.", coords: { lat: 28.7041, lon: 77.1025 }, contacts: [{ type: "Parks Dept", contact: "011-555-1234" }] },
        hospitals: { name: "Hospitals & Clinics", desc: "Major hospitals with 24/7 emergency service.", coords: { lat: 28.7060, lon: 77.1100 }, contacts: [{ type: "City Hospital", contact: "011-555-5678" }, { type: "Emergency", contact: "102" }] },
        schools: { name: "Schools & Colleges", desc: "Primary & higher education institutions.", coords: { lat: 28.7015, lon: 77.0950 }, contacts: [{ type: "Education Board", contact: "011-555-9123" }] },
        restaurants: { name: "Restaurants & Cafés", desc: "Local eateries and coffee shops.", coords: { lat: 28.7030, lon: 77.0980 }, contacts: [{ type: "Food Safety", contact: "011-555-3344" }] },
        grocery: { name: "Groceries & Markets", desc: "Supermarkets and local groceries.", coords: { lat: 28.7050, lon: 77.1000 }, contacts: [{ type: "Market Office", contact: "011-555-7788" }] },
        malls: { name: "Shopping Districts & Malls", desc: "Leisure and commerce hubs.", coords: { lat: 28.7080, lon: 77.1045 }, contacts: [{ type: "Mall Security", contact: "011-555-0001" }] },
        industrial: { name: "Industrial Zone", desc: "Light & heavy industries. Restricted access.", coords: { lat: 28.7095, lon: 77.0900 }, contacts: [{ type: "Industrial Safety", contact: "011-555-8080" }] },
        police: { name: "Police Stations", desc: "Public safety and law enforcement.", coords: { lat: 28.7020, lon: 77.1070 }, contacts: [{ type: "Control Room", contact: "011-555-4040" }] },
        library: { name: "Public Library", desc: "Central library and reading rooms.", coords: { lat: 28.6995, lon: 77.1012 }, contacts: [{ type: "Library Desk", contact: "011-555-2233" }] },
        transport: { name: "Transport Hubs", desc: "Bus and train terminals, taxi stands.", coords: { lat: 28.7065, lon: 77.0965 }, contacts: [{ type: "Transit", contact: "011-555-6677" }] }
      }
    };

    /*** ---------- Basic UI wiring ---------- ***/
    const views = Array.from(document.querySelectorAll('.view'));
    const navBtns = Array.from(document.querySelectorAll('.nav-btn'));
    const datetimeEl = document.getElementById('datetime');
    const yearEl = document.getElementById('year');

    // Robust navigation (event delegation + logging)
    const navEl = document.querySelector('.nav');
    navEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.nav-btn');
      if (!btn) return;
      e.preventDefault();
      navBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const viewName = btn.dataset.view;
      console.log('[NAV] clicked ->', viewName);
      try { switchView(viewName); } catch (err) { console.error('[NAV] switchView failed:', err); }
    });

    function switchView(name){
      views.forEach(v => v.id === `view-${name}` ? v.classList.add('active') : v.classList.remove('active'));
      setTimeout(() => {
        const active = document.querySelector(`#view-${name} [tabindex], #view-${name} input, #view-${name} button, #view-${name} select`);
        if(active) active.focus();
      }, 120);
    }

    // Live date/time
    function updateDateTime(){
      const now = new Date();
      const opts = { weekday: 'short', month:'short', day:'numeric' };
      datetimeEl.textContent = now.toLocaleDateString(undefined, opts) + ' · ' + now.toLocaleTimeString();
      yearEl.textContent = now.getFullYear();
    }
    updateDateTime();
    setInterval(updateDateTime, 1000);

    /*** ---------- Dashboard rendering ---------- ***/
    const tempValue = document.getElementById('temp-value');
    const tempFeels = document.getElementById('temp-feels');
    const aqiValue = document.getElementById('aqi-value');
    const aqiGauge = document.getElementById('aqi-gauge');
    const trafficFill = document.getElementById('traffic-fill');
    const trafficText = document.getElementById('traffic-text');
    const trendChart = document.getElementById('trend-chart');

    function renderDashboard(){
      const t = cityState.temp;
      tempValue.textContent = `${t.current} ${t.unit}`;
      tempFeels.textContent = `${t.feels} ${t.unit}`;

      aqiValue.textContent = cityState.aqi.value;
      drawAQIGauge(aqiGauge, cityState.aqi.value);

      const td = cityState.traffic.density;
      trafficFill.style.width = `${td}%`;
      trafficText.textContent = `${td}% traffic density`;

      drawTrend(trendChart, t.trend);
    }

    function drawAQIGauge(container, aqi){
      container.innerHTML = '';
      const w = 140, h = 24;
      const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
      svg.setAttribute('width','100%');
      svg.setAttribute('height','100%');
      const bg = document.createElementNS('http://www.w3.org/2000/svg','rect');
      bg.setAttribute('x',0); bg.setAttribute('y',0);
      bg.setAttribute('width',w); bg.setAttribute('height',h); bg.setAttribute('rx',12);
      bg.setAttribute('fill','#eef4ff');
      svg.appendChild(bg);

      const pct = Math.min(100, Math.max(0, Math.round((aqi/500)*100)));
      const fill = document.createElementNS('http://www.w3.org/2000/svg','rect');
      fill.setAttribute('x',0); fill.setAttribute('y',0);
      fill.setAttribute('width', (w * pct/100).toString()); fill.setAttribute('height',h); fill.setAttribute('rx',12);
      const color = aqi <= 50 ? '#10b981' : (aqi <= 100 ? '#f59e0b' : (aqi <= 200 ? '#f97316' : '#ef4444'));
      fill.setAttribute('fill',color);
      svg.appendChild(fill);

      for(let i=1;i<5;i++){
        const x = (w/5)*i;
        const tick = document.createElementNS('http://www.w3.org/2000/svg','line');
        tick.setAttribute('x1',x); tick.setAttribute('y1',0); tick.setAttribute('x2',x); tick.setAttribute('y2',h);
        tick.setAttribute('stroke','#ffffff44'); tick.setAttribute('stroke-width',1);
        svg.appendChild(tick);
      }
      container.appendChild(svg);
    }

    function drawTrend(svgEl, arr){
      if(!svgEl) return;
      const svg = svgEl;
      const w = 600, h = 120;
      svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
      const max = Math.max(...arr); const min = Math.min(...arr);
      const pad = 12;
      const pointsArr = arr.map((v,i)=> {
        const x = (i/(arr.length-1))*(w-2*pad)+pad;
        const y = h - pad - ((v - min) / (max-min || 1))*(h-2*pad);
        return [x,y];
      });
      if(pointsArr.length === 0) return;
      const linePoints = pointsArr.map(p => `${p[0]},${p[1]}`).join(' ');
      const areaPoints = pointsArr.map(p => `${p[0]},${p[1]}`).join(' ') + ` ${w-pad},${h-pad} ${pad},${h-pad}`;

      svg.innerHTML = `
        <defs>
          <linearGradient id="g1" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.9"/>
            <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <polygon points="${areaPoints}" fill="url(#g1)" opacity="0.6"></polygon>
        <polyline points="${linePoints}" fill="none" stroke="#1f6feb" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      `;
    }

    renderDashboard();

    /*** ---------- Alerts: render, filter, sort, search ---------- ***/
    const alertsList = document.getElementById('alerts-list');
    const categoryFilter = document.getElementById('category-filter');
    const sortBy = document.getElementById('sort-by');
    const alertsSearch = document.getElementById('alerts-search');

    function renderAlerts(){
      let arr = cityState.alerts.slice();
      const cat = categoryFilter.value;
      if(cat !== 'all') arr = arr.filter(a => a.category === cat);
      const q = alertsSearch.value.trim().toLowerCase();
      if(q) arr = arr.filter(a => (a.title + ' ' + a.body).toLowerCase().includes(q));
      const s = sortBy.value;
      if(s === 'time-desc') arr.sort((a,b)=> new Date(b.ts)-new Date(a.ts));
      if(s === 'time-asc') arr.sort((a,b)=> new Date(a.ts)-new Date(b.ts));
      if(s === 'severity-desc') arr.sort((a,b)=> b.severity - a.severity);
      if(s === 'severity-asc') arr.sort((a,b)=> a.severity - b.severity);

      alertsList.innerHTML = '';
      arr.forEach(a => {
        const li = document.createElement('li');
        li.className = 'alert-item';
        li.innerHTML = `
          <div class="alert-meta">
            <div>
              <div class="alert-title">${escapeHtml(a.title)}</div>
              <div class="small" style="color:var(--muted)">${formatDateTime(a.ts)}</div>
            </div>
            <div style="text-align:right">
              <div style="font-weight:700">${a.severity}</div>
              <div class="small" style="text-transform:capitalize;color:var(--muted)">${a.category}</div>
            </div>
          </div>
          <div class="alert-body">${escapeHtml(a.body)}</div>
          <div style="margin-top:8px;text-align:right">
            <button class="btn ghost" data-id="${a.id}" aria-label="View details of alert ${escapeHtml(a.title)}">Details</button>
          </div>
        `;
        alertsList.appendChild(li);
      });
    }

    // helpers
    function escapeHtml(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
    function formatDateTime(iso){ const d = new Date(iso); return d.toLocaleString(); }
    function debounce(fn, wait=200){ let t; return (...args)=>{ clearTimeout(t); t = setTimeout(()=>fn(...args), wait); }; }

    categoryFilter.addEventListener('change', renderAlerts);
    sortBy.addEventListener('change', renderAlerts);
    alertsSearch.addEventListener('input', debounce(renderAlerts, 250));

    // details handler (delegated)
    alertsList.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-id]');
      if(!btn) return;
      const id = Number(btn.dataset.id);
      const a = cityState.alerts.find(x=>x.id===id);
      if(a) showOverlay(a.title, `<p><strong>Category:</strong> ${a.category}</p><p><strong>Severity:</strong> ${a.severity}</p><p>${escapeHtml(a.body)}</p><p><small>${formatDateTime(a.ts)}</small></p>`);
    });

    renderAlerts();

    /* ===== Map interactions: cards & sliding panel ===== */
    const zonePanel = document.getElementById('zone-panel');
    const zoneTitle = document.getElementById('zone-title');
    const zoneDesc = document.getElementById('zone-desc');
    const zoneContacts = document.getElementById('zone-contacts');
    const closeZoneBtn = document.getElementById('close-zone');

    const zoneCards = Array.from(document.querySelectorAll('.zone-card'));

    function clearActiveZone(){ zoneCards.forEach(c => c.classList.remove('active')); }

    function randRange(min, max) { return Math.random() * (max - min) + min; }
    function haversineKm(lat1, lon1, lat2, lon2){
      const toRad = v => v * Math.PI / 180;
      const R = 6371;
      const dLat = toRad(lat2 - lat1);
      const dLon = toRad(lon2 - lon1);
      const a = Math.sin(dLat/2)**2 + Math.cos(toRad(lat1))*Math.cos(toRad(lat2)) * Math.sin(dLon/2)**2;
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      return +(R * c).toFixed(2);
    }

    function generateRandomLocations(zoneKey, count = null){
      const base = cityState.zones[zoneKey]?.coords;
      if(!base) return [];
      const n = count || (3 + Math.floor(Math.random()*4));
      const list = [];
      for(let i=0;i<n;i++){
        const lat = base.lat + (randRange(-0.018, 0.018));
        const lon = base.lon + (randRange(-0.02, 0.02));
        const name = `${capitalize(zoneKey)} ${["Branch","Outlet","Point","Hub","Stop"][Math.floor(randRange(0,5))]} #${1 + Math.floor(randRange(1,99))}`;
        const addr = `Block ${String.fromCharCode(65 + Math.floor(randRange(0,6)))} — Street ${Math.ceil(randRange(1,50))}, Sector ${1 + Math.floor(randRange(1,12))}`;
        const contact = `011-${100 + Math.floor(randRange(100,999))}-${1000 + Math.floor(randRange(1000,8999))}`;
        const dist = haversineKm(base.lat, base.lon, lat, lon);
        list.push({ name, address: addr, contact, lat: +lat.toFixed(5), lon: +lon.toFixed(5), distanceKm: dist });
      }
      list.sort((a,b) => a.distanceKm - b.distanceKm);
      return list;
    }

    function capitalize(s){ return String(s).charAt(0).toUpperCase() + String(s).slice(1); }

    function openZone(key){
      const z = cityState.zones[key];
      if(!z) return console.warn('Unknown zone', key);

      clearActiveZone();
      const card = document.querySelector(`.zone-card[data-zone="${key}"]`);
      if(card) card.classList.add('active');

      zoneTitle.textContent = z.name;
      zoneDesc.textContent = z.desc;

      const officialHtml = z.contacts.map(c => `<li><strong>${escapeHtml(c.type)}:</strong> ${escapeHtml(c.contact)}</li>`).join('');

      const nearby = generateRandomLocations(key);
      const nearbyHtml = nearby.map(loc => `
        <li class="nearby-item" style="margin-bottom:8px">
          <div style="font-weight:700">${escapeHtml(loc.name)} <span style="font-weight:600;color:var(--muted);font-size:0.85rem">· ${loc.distanceKm} km</span></div>
          <div style="font-size:0.92rem;color:var(--muted)">${escapeHtml(loc.address)}</div>
          <div style="font-size:0.92rem;margin-top:4px">☎ ${escapeHtml(loc.contact)} <span style="color:var(--muted)">· coords: ${loc.lat}, ${loc.lon}</span></div>
        </li>`).join('');

      zoneContacts.innerHTML = `
        ${officialHtml}
        <li style="margin-top:10px"><strong>Nearby locations:</strong></li>
        ${nearbyHtml}
      `;

      zonePanel.hidden = false;
      zonePanel.setAttribute('aria-hidden','false');
      closeZoneBtn.focus();

      // auto-scroll to panel (account for topbar)
      const panel = document.querySelector('.zone-panel');
      const y = panel.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }

    function hideZonePanel(){
      clearActiveZone();
      zonePanel.hidden = true;
      zonePanel.setAttribute('aria-hidden','true');
      const first = document.querySelector('.zone-card');
      if(first) first.focus();
    }

    zoneCards.forEach(card => {
      const key = card.dataset.zone;
      card.addEventListener('click', ()=> openZone(key));
      card.addEventListener('keydown', (e)=> {
        if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openZone(key); }
      });
    });

    closeZoneBtn.addEventListener('click', hideZonePanel);
    document.querySelector('.map-grid').addEventListener('click', (e)=> { if(e.target === e.currentTarget) hideZonePanel(); });

    /*** ---------- Feedback form ---------- ***/
    const feedbackForm = document.getElementById('feedback-form');
    const errName = document.getElementById('err-name');
    const errEmail = document.getElementById('err-email');
    const errMessage = document.getElementById('err-message');

    feedbackForm.addEventListener('submit', (e)=>{
      e.preventDefault();
      clearErrors();
      const name = feedbackForm.name.value.trim();
      const email = feedbackForm.email.value.trim();
      const message = feedbackForm.message.value.trim();
      let ok = true;
      if(name.length < 2){ showError(errName, 'Please enter your name (2+ chars)'); ok = false; }
      if(!validateEmail(email)){ showError(errEmail, 'Enter a valid email'); ok = false; }
      if(message.length < 10){ showError(errMessage, 'Message should be at least 10 characters'); ok = false; }
      if(!ok) return;
      const content = `
        <p>Thanks, <strong>${escapeHtml(name)}</strong> — we received your message.</p>
        <p><strong>Your message:</strong><br>${escapeHtml(message)}</p>
        <p>If you want faster updates follow us:</p>
        <ul>
          <li>Twitter: @CityPulse</li>
          <li>Instagram: @CityPulseOfficial</li>
        </ul>
      `;
      showOverlay('Message Sent', content);
      feedbackForm.reset();
    });

    function clearErrors(){ [errName,errEmail,errMessage].forEach(e=> e.textContent=''); }
    function showError(el, text){ el.textContent = text; }
    function validateEmail(s){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s); }

    /*** ---------- Overlay/modal logic ---------- ***/
    const overlay = document.getElementById('overlay');
    const overlayTitle = document.getElementById('overlay-title');
    const overlayContent = document.getElementById('overlay-content');
    const overlayClose = document.getElementById('overlay-close');

    function showOverlay(title, html){
      overlayTitle.textContent = title;
      overlayContent.innerHTML = html;
      overlay.hidden = false;
      overlay.querySelector('#overlay-close').focus();
      document.body.style.overflow = 'hidden';
    }
    function hideOverlay(){
      overlay.hidden = true;
      document.body.style.overflow = '';
    }
    overlayClose.addEventListener('click', hideOverlay);
    overlay.addEventListener('click', (e)=> { if(e.target === overlay) hideOverlay(); });
    document.addEventListener('keydown', (e)=> { if(e.key==='Escape' && !overlay.hidden) hideOverlay(); });

    // Quick accessibility: enable Enter key on any .zone if present
    document.querySelectorAll('.zone').forEach(z => {
      z.setAttribute('tabindex', 0);
      z.addEventListener('keypress', (e)=> { if(e.key === 'Enter') { const k = z.dataset.zone; if(k) openZone(k); } });
    });

    // Close zone panel when navigating away
    document.querySelectorAll('.nav-btn').forEach(b=> b.addEventListener('click', hideZonePanel));

   /* ========== Trend panel (timestamps + persistent axis labels) ========== */
(function(){
  const sel = document.getElementById('trend-select');
  const svgEl = document.getElementById('trend-chart');
  const statMin = document.getElementById('stat-min');
  const statAvg = document.getElementById('stat-avg');
  const statMax = document.getElementById('stat-max');
  const note = document.getElementById('trend-note');
  const refreshBtn = document.getElementById('trend-refresh');

  // how many readings we keep
  const READINGS = 6;
  // minutes between readings for timestamp generation (adjust if you want hourly etc)
  const intervalMinutes = 60; // 60 = 1 hour between points

  // ensure trend arrays and timestamps exist and persist across renders
  function ensureTrendArrays(){
    // temperature trend and timestamps
    if(!cityState.temp.trend || !Array.isArray(cityState.temp.trend) || cityState.temp.trend.length !== READINGS){
      // create synthetic center-around values
      const base = cityState.temp.current || 28;
      cityState.temp.trend = Array.from({length:READINGS}, (_,i) => Math.round(base + (i - (READINGS/2)) * (Math.random()*0.8)));
    }
    if(!cityState.temp.timestamps || !Array.isArray(cityState.temp.timestamps) || cityState.temp.timestamps.length !== READINGS){
      // generate timestamps ending at now, going backwards by intervalMinutes
      const now = Date.now();
      cityState.temp.timestamps = Array.from({length:READINGS}, (_,i) => new Date(now - (READINGS-1-i) * intervalMinutes * 60 * 1000).toISOString());
    }

    // AQI trend & timestamps
    if(!cityState.aqiTrend || !Array.isArray(cityState.aqiTrend) || cityState.aqiTrend.length !== READINGS){
      const base = cityState.aqi?.value || 80;
      cityState.aqiTrend = Array.from({length:READINGS}, (_,i)=> Math.max(10, Math.round(base + (Math.random()*10-5))));
    }
    if(!cityState.aqiTimestamps || !Array.isArray(cityState.aqiTimestamps) || cityState.aqiTimestamps.length !== READINGS){
      const now = Date.now();
      cityState.aqiTimestamps = Array.from({length:READINGS}, (_,i) => new Date(now - (READINGS-1-i) * intervalMinutes * 60 * 1000).toISOString());
    }

    // Traffic trend & timestamps
    if(!cityState.trafficTrend || !Array.isArray(cityState.trafficTrend) || cityState.trafficTrend.length !== READINGS){
      const base = cityState.traffic?.density || 40;
      cityState.trafficTrend = Array.from({length:READINGS}, (_,i)=> Math.max(0, Math.min(100, Math.round(base + (Math.random()*8-4)))));
    }
    if(!cityState.trafficTimestamps || !Array.isArray(cityState.trafficTimestamps) || cityState.trafficTimestamps.length !== READINGS){
      const now = Date.now();
      cityState.trafficTimestamps = Array.from({length:READINGS}, (_,i) => new Date(now - (READINGS-1-i) * intervalMinutes * 60 * 1000).toISOString());
    }
  }

  function computeStats(arr){
    const min = Math.min(...arr), max = Math.max(...arr);
    const avg = +(arr.reduce((s,v)=>s+v,0)/arr.length).toFixed(2);
    return {min, avg, max};
  }

  function formatValueForLabel(metric, v){
    if(metric === 'temp') return `${v} °C`;
    if(metric === 'aqi') return `${v} AQI`;
    if(metric === 'traffic') return `${v}%`;
    return v;
  }

  function fmtTimeLabel(iso){
    const d = new Date(iso);
    // e.g. "6:00 PM" or "12:00 AM"
    return d.toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'});
  }

  // Draw sparkline with axis labels using provided timestamps array
  function renderSparklineWithTimes(svgEl, data, timestamps){
    if(!svgEl) return;
    const totalW = 700, totalH = 120;
    const leftPad = 56;
    const bottomPad = 26;
    const innerW = totalW - leftPad - 12;
    const innerH = totalH - 12 - bottomPad;
    const padTop = 8;

    svgEl.setAttribute('viewBox', `0 0 ${totalW} ${totalH}`);
    svgEl.innerHTML = '';

    if(!data || !data.length) return;
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = (max - min) || 1;
    const len = data.length;

    // compute points
    const points = data.map((v,i)=>{
      const x = leftPad + (i/(len-1)) * innerW;
      const y = padTop + ((max - v) / range) * innerH;
      return {x, y, v, t: timestamps && timestamps[i] ? timestamps[i] : null};
    });

    // gradient defs
    const gid = `g-${Math.floor(Math.random()*1e6)}`;
    const defs = document.createElementNS('http://www.w3.org/2000/svg','defs');
    defs.innerHTML = `<linearGradient id="${gid}" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#e6f0ff" stop-opacity="0.9"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/></linearGradient>`;
    svgEl.appendChild(defs);

    // horizontal grid lines & Y labels (3 ticks)
    const yTicks = [
      {val: max, y: padTop},
      {val: (max + min)/2, y: padTop + innerH/2},
      {val: min, y: padTop + innerH}
    ];
    yTicks.forEach(t=>{
      const line = document.createElementNS('http://www.w3.org/2000/svg','line');
      line.setAttribute('x1', leftPad);
      line.setAttribute('x2', leftPad + innerW);
      line.setAttribute('y1', t.y);
      line.setAttribute('y2', t.y);
      line.setAttribute('stroke', '#0b122044');
      line.setAttribute('stroke-width', 0.6);
      svgEl.appendChild(line);

      const lbl = document.createElementNS('http://www.w3.org/2000/svg','text');
      lbl.setAttribute('x', 8);
      lbl.setAttribute('y', t.y + 4);
      lbl.setAttribute('fill', 'var(--muted)');
      lbl.setAttribute('font-size', '11');
      lbl.setAttribute('font-family', 'Inter, Arial, sans-serif');
      lbl.textContent = formatValueForLabel(sel.value, Math.round(t.val * 100) / 100);
      svgEl.appendChild(lbl);
    });

    // area polygon
    const areaPoints = points.map(p => `${p.x},${p.y}`).join(' ') + ` ${leftPad + innerW},${padTop + innerH} ${leftPad},${padTop + innerH}`;
    const area = document.createElementNS('http://www.w3.org/2000/svg','polygon');
    area.setAttribute('points', areaPoints);
    area.setAttribute('fill', `url(#${gid})`);
    area.setAttribute('opacity','0.9');
    svgEl.appendChild(area);

    // line
    const line = document.createElementNS('http://www.w3.org/2000/svg','polyline');
    line.setAttribute('points', points.map(p => `${p.x},${p.y}`).join(' '));
    line.setAttribute('fill','none');
    line.setAttribute('stroke','#1f6feb');
    line.setAttribute('stroke-width','3');
    line.setAttribute('stroke-linecap','round');
    line.setAttribute('stroke-linejoin','round');
    svgEl.appendChild(line);

    // dots and optional hover tooltip behavior
    points.forEach((p, idx)=>{
      const dot = document.createElementNS('http://www.w3.org/2000/svg','circle');
      dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
      dot.setAttribute('r', 3.6); dot.setAttribute('fill', '#0b1220'); dot.setAttribute('opacity', 0.95);
      svgEl.appendChild(dot);
    });

    // X labels: select up to 5 labels evenly spaced including first and last
    const maxLabels = Math.min(5, len);
    const step = Math.max(1, Math.floor((len-1) / (maxLabels-1)));
    for(let i=0;i<len;i+=step){
      const p = points[i];
      const xt = document.createElementNS('http://www.w3.org/2000/svg','text');
      xt.setAttribute('x', p.x);
      xt.setAttribute('y', padTop + innerH + 16);
      xt.setAttribute('text-anchor','middle');
      xt.setAttribute('fill','var(--muted)');
      xt.setAttribute('font-size','11');
      xt.setAttribute('font-family','Inter, Arial, sans-serif');
      xt.textContent = p.t ? fmtTimeLabel(p.t) : (i === len-1 ? 'Now' : `T-${len-1-i}`);
      svgEl.appendChild(xt);
    }
  }

  function getMetricArray(metric){
    if(metric === 'temp') return cityState.temp.trend.slice();
    if(metric === 'aqi') return cityState.aqiTrend.slice();
    if(metric === 'traffic') return cityState.trafficTrend.slice();
    return [];
  }
  function getTimestampArray(metric){
    if(metric === 'temp') return (cityState.temp.timestamps || []).slice();
    if(metric === 'aqi') return (cityState.aqiTimestamps || []).slice();
    if(metric === 'traffic') return (cityState.trafficTimestamps || []).slice();
    return [];
  }

  function renderMetric(metric){
    ensureTrendArrays();
    const arr = getMetricArray(metric);
    const ts = getTimestampArray(metric);
    const s = computeStats(arr);
    statMin.textContent = formatValueForLabel(metric, s.min);
    statAvg.textContent = formatValueForLabel(metric, s.avg);
    statMax.textContent = formatValueForLabel(metric, s.max);
    note.textContent = metric === 'temp' ? 'Showing Temperature' : (metric === 'aqi' ? 'Showing Air Quality Index' : 'Showing Traffic density');
    renderSparklineWithTimes(svgEl, arr, ts);
  }

  // regeneration: shift arrays left, append new reading and timestamp (keeps timestamps stable)
  function regenerateMetrics(){
    // helper to push new value and timestamp
    const pushNew = (arrKey, tsKey, newValue) => {
      if(!cityState[arrKey] || !Array.isArray(cityState[arrKey])) cityState[arrKey] = [];
      if(!cityState[tsKey] || !Array.isArray(cityState[tsKey])) cityState[tsKey] = [];
      cityState[arrKey].shift();
      cityState[arrKey].push(newValue);
      cityState[tsKey].shift();
      cityState[tsKey].push(new Date().toISOString());
    };

    // temp
    const newTemp = Math.round(cityState.temp.current + (Math.random()*2-1));
    pushNew('tempTrendHolder', 'tempTSHolder', newTemp); // placeholders to avoid direct collision

    // Instead of placeholders, update proper keys:
    cityState.temp.trend.shift(); cityState.temp.trend.push(newTemp);
    cityState.temp.timestamps.shift(); cityState.temp.timestamps.push(new Date().toISOString());

    // aqi
    const newAQI = Math.max(10, Math.round(cityState.aqiTrend[cityState.aqiTrend.length-1] + (Math.random()*8-4)));
    cityState.aqiTrend.shift(); cityState.aqiTrend.push(newAQI);
    cityState.aqiTimestamps.shift(); cityState.aqiTimestamps.push(new Date().toISOString());

    // traffic
    const newTraffic = Math.max(0, Math.min(100, Math.round(cityState.trafficTrend[cityState.trafficTrend.length-1] + (Math.random()*6-3))));
    cityState.trafficTrend.shift(); cityState.trafficTrend.push(newTraffic);
    cityState.trafficTimestamps.shift(); cityState.trafficTimestamps.push(new Date().toISOString());
  }

  sel?.addEventListener('change', ()=> renderMetric(sel.value));
  refreshBtn?.addEventListener('click', ()=> {
    // regenerate synthetic trends with timestamps preserved
    regenerateMetrics();
    renderMetric(sel.value);
  });

  // initial setup and render
  ensureTrendArrays();
  // unify any older keys into the correct structure if needed
  // (the function ensureTrendArrays above ensures arrays exist)
  setTimeout(()=> renderMetric('temp'), 60);

  // expose small function for the rest of app to nudge timestamps if dashboard simulates changes
  window.__citypulse_regenerateTrends = () => { regenerateMetrics(); renderMetric(sel.value); };
})();


   // simulate small state changes — use trend-module's regenerate so timestamps stay intact
setInterval(()=>{
  cityState.aqi.value = Math.max(15, Math.min(300, cityState.aqi.value + (Math.random()*20-10)|0));
  cityState.traffic.density = Math.max(12, Math.min(98, cityState.traffic.density + (Math.random()*10-5)|0));

  // shift values AND timestamps
  cityState.temp.trend.shift(); cityState.temp.trend.push(cityState.temp.current + (Math.random()*2-1)|0);
  cityState.temp.timestamps.shift(); cityState.temp.timestamps.push(new Date().toISOString());

  cityState.aqiTrend.shift(); cityState.aqiTrend.push(Math.max(10, Math.round(cityState.aqiTrend[cityState.aqiTrend.length-1] + (Math.random()*8-4))));
  cityState.aqiTimestamps.shift(); cityState.aqiTimestamps.push(new Date().toISOString());

  cityState.trafficTrend.shift(); cityState.trafficTrend.push(Math.max(0, Math.min(100, Math.round(cityState.trafficTrend[cityState.trafficTrend.length-1] + (Math.random()*6-3)))));
  cityState.trafficTimestamps.shift(); cityState.trafficTimestamps.push(new Date().toISOString());

  renderDashboard();
}, 100000000000);



    // focus active nav
    document.querySelector('.nav-btn.active').focus();

  } catch (err) {
    console.error('Initialization error:', err);
    const errBox = document.createElement('div');
    errBox.style.position = 'fixed';
    errBox.style.left = '12px';
    errBox.style.bottom = '12px';
    errBox.style.zIndex = 9999;
    errBox.style.background = '#ffecec';
    errBox.style.color = '#8b0000';
    errBox.style.padding = '10px 12px';
    errBox.style.borderRadius = '8px';
    errBox.style.boxShadow = '0 6px 14px rgba(0,0,0,0.06)';
    errBox.textContent = 'JS init error — open console';
    document.body.appendChild(errBox);
  }
});
