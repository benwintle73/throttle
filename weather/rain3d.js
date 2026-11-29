// 3D rain: turns the Bureau of Meteorology radar frames into falling rain over the map that you can fly through.
// Opened from the radar screen. Loads three.js on first use.
(function(){
  const LEVELS = ['#F5F5FF','#B4B4FF','#7878FF','#1414FF','#00D8C3','#009690','#006666','#FFFF00','#FFC800','#FF9600','#FF6400','#FF0000','#C80000','#780000','#280000']
    .map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
  const G = 128;            // grid cells across the radar picture (1 km cells at 128 km)
  const TOP = 8;            // cloud base height in scene units (heights are stretched so rain is easy to see)
  let THREE = null, st = null;

  function level(r, g, b){
    let best = 0, bd = 1e9;
    for (let i = 0; i < LEVELS.length; i++){ const [R, G2, B] = LEVELS[i], d = (r - R) ** 2 + (g - G2) ** 2 + (b - B) ** 2; if (d < bd){ bd = d; best = i; } }
    return bd < 3000 ? best + 1 : 0;
  }
  async function frameGrid(url){
    const blob = await (await fetch(url)).blob();
    const bmp = await createImageBitmap(blob);
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bmp, 0, 0, 512, 512);
    const d = x.getImageData(0, 0, 512, 512).data, g = new Uint8Array(G * G), k = 512 / G;
    for (let gy = 0; gy < G; gy++) for (let gx = 0; gx < G; gx++){
      let m = 0;   // strongest rain inside the cell
      for (let yy = 0; yy < k; yy += 2) for (let xx = 0; xx < k; xx += 2){
        const i = ((gy * k + yy) * 512 + gx * k + xx) * 4; if (d[i + 3] < 128) continue;
        const l = level(d[i], d[i + 1], d[i + 2]); if (l > m) m = l;
      }
      g[gy * G + gx] = m;
    }
    return g;
  }
  // ground: OpenStreetMap tiles stitched under the radar area, darkened so the rain stands out
  async function groundTexture(b, km, ring, aerial){
    const S = 2048, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
    x.fillStyle = '#1B2430'; x.fillRect(0, 0, S, S);
    const [[s, w], [n, e]] = b, z = km >= 2048 ? 6 : km >= 1024 ? 7 : km >= 512 ? 8 : km >= 256 ? 9 : 10;
    const tx = lon => (lon + 180) / 360 * 2 ** z, ty = lat => { const r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 2 ** z; };
    const x0 = tx(w), x1 = tx(e), y0 = ty(n), y1 = ty(s), jobs = [];
    for (let X = Math.floor(x0); X <= Math.floor(x1); X++) for (let Y = Math.floor(y0); Y <= Math.floor(y1); Y++) jobs.push(new Promise(ok => {
      const at = [(X - x0) / (x1 - x0) * S, (Y - y0) / (y1 - y0) * S, S / (x1 - x0) + 1, S / (y1 - y0) + 1];
      const get = src => new Promise(r2 => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => r2(im); im.onerror = () => r2(null); im.src = src; });
      const vic = (layer) => `https://base.maps.vic.gov.au/service?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=${layer}&STYLE=default&FORMAT=image/png&TILEMATRIXSET=EPSG:3857:256&TILEMATRIX=${String(z).padStart(2, '0')}&TILEROW=${Y}&TILECOL=${X}`;
      (async () => {
        // inside Victoria: aerial photos with Victoria's roads and labels on top; elsewhere: the OpenStreetMap map
        const air = aerial ? await get(vic('AERIAL_WM_256')) : null;
        if (air){ x.drawImage(air, ...at); const ov = await get(vic('CARTO_OVERLAY_WM_256')); if (ov) x.drawImage(ov, ...at); }
        else { const im = await get(`https://tile.openstreetmap.org/${z}/${X}/${Y}.png`); if (im) try { x.drawImage(im, ...at); } catch {} }
        ok();
      })();
    }));
    await Promise.all(jobs);
    x.fillStyle = aerial ? 'rgba(10,16,28,.12)' : 'rgba(10,16,28,.38)'; x.fillRect(0, 0, S, S);
    if (ring){ x.fillStyle = 'rgba(6,10,20,.45)'; x.beginPath(); x.rect(0, 0, S, S); x.arc(S / 2, S / 2, S * ring, 0, Math.PI * 2); x.fill('evenodd'); }
    return c;
  }

  // hills: open elevation tiles (Terrarium encoding) sampled onto the same grid, in metres
  async function elevGrid(b, km){
    const out = new Float32Array(G * G);
    try {
      const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d', { willReadFrequently: true });
      const [[s, w], [n, e]] = b, z = km >= 512 ? 7 : km >= 256 ? 8 : 9;
      const tx = lon => (lon + 180) / 360 * 2 ** z, ty = lat => { const r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 2 ** z; };
      const x0 = tx(w), x1 = tx(e), y0 = ty(n), y1 = ty(s), jobs = [];
      x.imageSmoothingEnabled = false;
      for (let X = Math.floor(x0); X <= Math.floor(x1); X++) for (let Y = Math.floor(y0); Y <= Math.floor(y1); Y++) jobs.push(new Promise(ok => {
        const im = new Image(); im.crossOrigin = 'anonymous';
        im.onload = () => { try { x.drawImage(im, (X - x0) / (x1 - x0) * 256, (Y - y0) / (y1 - y0) * 256, 256 / (x1 - x0) + 1, 256 / (y1 - y0) + 1); } catch {} ok(); };
        im.onerror = ok; im.src = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${X}/${Y}.png`;
      }));
      await Promise.all(jobs);
      const d = x.getImageData(0, 0, 256, 256).data;
      for (let gy = 0; gy < G; gy++) for (let gx = 0; gx < G; gx++){
        const i = ((gy * 2) * 256 + gx * 2) * 4; if (!d[i + 3]) continue;
        out[gy * G + gx] = Math.max(0, d[i] * 256 + d[i + 1] + d[i + 2] / 256 - 32768);
      }
    } catch {}
    return out;
  }
  // towns and cities inside the radar area, from OpenStreetMap
  async function towns(b){
    try {
      const [[s, w], [n, e]] = b, q = `[out:json][timeout:20];node[place~"^(city|town|village)$"](${s},${w},${n},${e});out;`;
      const r = await fetch('https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(q)); const j = await r.json();
      return (j.elements || []).filter(t => t.tags && t.tags.name).map(t => ({ name: t.tags.name, lat: t.lat, lon: t.lon, kind: t.tags.place, pop: +(t.tags.population || 0) }));
    } catch { return []; }
  }
  const cache = new Map();   // key includes v3 so older cached maps without the dimming aren't reused
  function progress(pct, step){
    const bar = document.getElementById('r3Bar'), p = document.getElementById('r3Pct'), st2 = document.getElementById('r3Step');
    if (bar) bar.style.width = Math.round(pct) + '%'; if (p) p.textContent = Math.round(pct) + '%'; if (st2 && step) st2.textContent = step;
  }
  async function open(bom, here){
    const page = document.getElementById('r3Page'); page.classList.add('open');
    const msg = document.getElementById('r3Msg'); msg.style.display = ''; document.getElementById('r3Err').textContent = '';
    close(true);
    const frames = bom.frames.slice(-10), base = bom.base + '/functions/v1/weather-radar?img=', key = 'v4' + bom.id + frames[frames.length - 1].name;
    let done = 0, got = 0; const left = new Set(['3D engine', 'radar', 'aerial photos', 'hills']);
    const label = () => left.size ? 'Loading ' + [...left].map(k => k === 'radar' ? `radar pictures ${got}/${frames.length}` : k).join(', ') : 'Almost there…';
    const bump = (w, k) => { done += w; if (k) left.delete(k); progress(Math.min(99, done), label()); };
    progress(0, label());
    let data = cache.get(key);
    if (!data){
      const fail = t => { document.getElementById('r3Err').textContent = t; throw new Error(t); };
      try {
        const threeP = THREE ? Promise.resolve() : import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js').then(m => { THREE = m; });
        const [ , grids, tex, outerTex, elev] = await Promise.all([
          threeP.then(() => bump(15, '3D engine'), () => fail('3D view couldn’t load. Check your connection.')),
          Promise.all(frames.map(f => frameGrid(base + f.name + '&v=2').then(g => { got++; bump(50 / frames.length, got === frames.length ? 'radar' : null); return g; }))).catch(() => fail('Radar pictures didn’t load. Try again in a minute.')),
          groundTexture(bom.bounds, bom.km, .5, true).then(t => { bump(14, 'aerial photos'); return t; }),
          (() => { const [[s0, w0], [n0, e0]] = bom.bounds, dl = n0 - s0, dw = e0 - w0; return groundTexture([[s0 - dl, w0 - dw], [n0 + dl, e0 + dw]], bom.km * 4, 1 / 6); })().then(t => { bump(6); return t; }),
          elevGrid(bom.bounds, bom.km).then(e => { bump(15, 'hills'); return e; }),
        ]);
        data = { grids, tex, outerTex, elev, places: null };
        cache.set(key, data);
      } catch { return; }
    }
    if (!page.classList.contains('open')) return;
    progress(100, 'Ready'); build(bom, here, frames, data.grids, data.tex, data.elev, data.outerTex);
    msg.style.display = 'none';
    // towns arrive whenever they're ready, without holding up the view
    if (data.places) st && st.addPlaces(data.places);
    else towns(bom.bounds).then(pl => { data.places = pl; if (st) st.addPlaces(pl); });
  }

  function build(bom, here, frames, grids, groundCanvas, elev, outerCanvas){
    const host = document.getElementById('r3View');
    const W = host.clientWidth, H = host.clientHeight;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W, H); host.appendChild(renderer.domElement);
    const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#46597A', 60, 170);
    { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, '#0A1428'); gr.addColorStop(.55, '#23314E'); gr.addColorStop(1, '#46597A'); x.fillStyle = gr; x.fillRect(0, 0, 4, 256);
      const sky = new THREE.CanvasTexture(c); sky.colorSpace = THREE.SRGBColorSpace; scene.background = sky; }
    const cam = new THREE.PerspectiveCamera(60, W / H, .03, 400);
    const half = G / 2, km = 2 * bom.km / G;     // scene units are grid cells; km per cell (BoM's size is the radius, so the picture is twice that across)

    // ground
    const gt = new THREE.CanvasTexture(groundCanvas); gt.colorSpace = THREE.SRGBColorSpace; gt.anisotropy = 4;
    // heights: metres -> scene units (1 unit = 1 cell), stretched x3 so hills read; capped below the clouds
    const EX = 3, toU = m => Math.min(TOP - 1.5, m / 1000 * (G / (2 * bom.km)) * EX);
    const hAtCell = (gx, gy) => toU(elev[Math.max(0, Math.min(G - 1, gy)) * G + Math.max(0, Math.min(G - 1, gx))]);
    const hAt = (x, z) => { const fx = x + half - .5, fz = z + half - .5, ix = Math.floor(fx), iz = Math.floor(fz), ax = fx - ix, az = fz - iz;
      return (hAtCell(ix, iz) * (1 - ax) + hAtCell(ix + 1, iz) * ax) * (1 - az) + (hAtCell(ix, iz + 1) * (1 - ax) + hAtCell(ix + 1, iz + 1) * ax) * az; };
    const gg = new THREE.PlaneGeometry(G, G, G - 1, G - 1), gp = gg.attributes.position;
    for (let i = 0; i < gp.count; i++) gp.setZ(i, hAtCell(i % G, Math.floor(i / G)));
    gg.computeVertexNormals();
    scene.add(new THREE.AmbientLight(0xffffff, 1.6)); const sunL = new THREE.DirectionalLight(0xffffff, 1.8); sunL.position.set(-40, 60, -20); scene.add(sunL);
    const ground = new THREE.Mesh(gg, new THREE.MeshLambertMaterial({ map: gt }));
    ground.rotation.x = -Math.PI / 2; scene.add(ground);
    const ot = new THREE.CanvasTexture(outerCanvas); ot.colorSpace = THREE.SRGBColorSpace;
    const outer = new THREE.Mesh(new THREE.PlaneGeometry(G * 3, G * 3), new THREE.MeshLambertMaterial({ map: ot }));
    outer.rotation.x = -Math.PI / 2; outer.position.y = -.06; scene.add(outer);
    const far = new THREE.Mesh(new THREE.PlaneGeometry(G * 12, G * 12), new THREE.MeshBasicMaterial({ color: 0x2A3850 }));
    far.rotation.x = -Math.PI / 2; far.position.y = -.12; scene.add(far);

    // radar coverage: the ring is where this radar's picture ends; beyond it the rain shown is unknown
    { const pts2 = []; for (let i = 0; i <= 256; i++){ const a3 = i / 256 * Math.PI * 2, x = Math.cos(a3) * (half - .5), z = Math.sin(a3) * (half - .5); pts2.push(new THREE.Vector3(x, hAt(x, z) + .25, z)); }
      const ring = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts2, true), 256, .14, 6, true), new THREE.MeshBasicMaterial({ color: 0x7FD4FF, transparent: true, opacity: .9 })); scene.add(ring);
      const c = document.createElement('canvas'), x = c.getContext('2d'), txt = `Edge of ${bom.name} radar · ${bom.km} km out`; x.font = '600 30px -apple-system,system-ui,sans-serif';
      const tw = Math.ceil(x.measureText(txt).width) + 26; c.width = tw; c.height = 48; x.font = '600 30px -apple-system,system-ui,sans-serif';
      x.fillStyle = 'rgba(20,60,90,.75)'; x.beginPath(); x.roundRect(0, 0, tw, 48, 24); x.fill(); x.fillStyle = '#BFE9FF'; x.textBaseline = 'middle'; x.fillText(txt, 13, 25);
      const rt = new THREE.CanvasTexture(c); rt.colorSpace = THREE.SRGBColorSpace;
      for (const a3 of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]){ const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: rt, depthWrite: false, transparent: true, sizeAttenuation: false }));
        sp.scale.set(.03 * tw / 48, .03, 1); sp.center.set(.5, 0); const x2 = Math.cos(a3) * (half - .5), z2 = Math.sin(a3) * (half - .5); sp.position.set(x2, hAt(x2, z2) + .6, z2); scene.add(sp); } }

    // where you are
    const [[s, w], [n, e]] = bom.bounds;
    const px = (here.lon - w) / (e - w) * G - half, pz = (n - here.lat) / (n - s) * G - half;
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, TOP + 2, 8), new THREE.MeshBasicMaterial({ color: 0xFF2E78, transparent: true, opacity: .7 }));
    const ph = hAt(px, pz); pin.scale.y = (TOP + 2 - ph) / (TOP + 2); pin.position.set(px, ph + (TOP + 2 - ph) / 2, pz); scene.add(pin);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(.32, 16, 12), new THREE.MeshBasicMaterial({ color: 0xFF2E78 })); dot.position.set(px, TOP + 2.2, pz); scene.add(dot);

    // towns (added once OpenStreetMap answers): a scatter of low houses sized to the town, plus name labels that take turns
    const labels = [];
    function addPlaces(places){
      const near = places.map(t => ({ t, x: (t.lon - w) / (e - w) * G - half, z: (n - t.lat) / (n - s) * G - half })).filter(o => Math.abs(o.x) < half && Math.abs(o.z) < half);
      let homeTown = null, hd = 1e9; near.forEach(o => { const d = Math.hypot(o.x - px, o.z - pz); if (d < hd && o.t.kind !== 'village'){ hd = d; homeTown = o; } });
      near.forEach(({ t, x: tx, z: tz }) => {
        const city = t.kind === 'city', town = t.kind === 'town', big = city && t.pop > 50000;
        if (t.kind !== 'village'){
          const c = document.createElement('canvas'), x = c.getContext('2d'), f = city ? 40 : 32; x.font = `700 ${f}px -apple-system,system-ui,sans-serif`;
          const tw = Math.ceil(x.measureText(t.name).width) + 28; c.width = tw; c.height = f + 22; x.font = `700 ${f}px -apple-system,system-ui,sans-serif`;
          x.fillStyle = 'rgba(10,16,28,.6)'; x.beginPath(); x.roundRect(0, 0, tw, f + 22, (f + 22) / 2); x.fill(); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText(t.name, 14, (f + 22) / 2 + 1);
          const tex2 = new THREE.CanvasTexture(c); tex2.colorSpace = THREE.SRGBColorSpace;
          const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex2, depthWrite: false, depthTest: false, transparent: true, sizeAttenuation: false, opacity: 0 }));
          const hh = city ? .042 : .036; sp.scale.set(hh * tw / (f + 22), hh, 1); sp.center.set(.5, 0); sp.renderOrder = 5; sp.position.set(tx, hAt(tx, tz) + .5, tz); scene.add(sp);
          labels.push({ sp, home: homeTown && homeTown.t === t, big: city });
        }
      });
      const glow = document.createElement('canvas'); glow.width = glow.height = 64; { const x = glow.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, 'rgba(255,214,140,.8)'); gr.addColorStop(.3, 'rgba(255,190,110,.3)'); gr.addColorStop(1, 'rgba(255,170,90,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); }
      const gTex = new THREE.CanvasTexture(glow);
      near.forEach(({ t, x: tx, z: tz }) => {
        const r = t.kind === 'city' ? 3.2 : t.kind === 'town' ? 1.1 + Math.min(.8, t.pop / 12000) : .45;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: gTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: t.kind === 'village' ? .25 : .45 }));
        m.rotation.x = -Math.PI / 2; m.position.set(tx, hAt(tx, tz) + .08, tz); m.renderOrder = 1; scene.add(m);
      });
    }
    // only a few names at once: your own town stays, the nearest others take turns fading in and out
    let lblT = 0, lblI = 0; const tmpV = new THREE.Vector3(), frus = new THREE.Frustum(), pm = new THREE.Matrix4();
    function tickLabels(dt){
      if (!labels.length) return;
      lblT += dt; if (lblT > 3.5){ lblT = 0; lblI++; }
      pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); frus.setFromProjectionMatrix(pm);
      const cand = labels.filter(l => !l.home && frus.containsPoint(l.sp.position) && l.sp.position.distanceTo(cam.position) < 110)
        .sort((a3, b3) => (a3.sp.position.distanceTo(cam.position) - (a3.big ? 25 : 0)) - (b3.sp.position.distanceTo(cam.position) - (b3.big ? 25 : 0))).slice(0, 8);
      const show2 = new Set(); for (let k = 0; k < Math.min(2, cand.length); k++) show2.add(cand[(lblI * 2 + k) % cand.length]);
      labels.forEach(l => { const want2 = l.home || show2.has(l) ? 1 : 0, m = l.sp.material; m.opacity += (want2 - m.opacity) * Math.min(1, dt * 3); l.sp.visible = m.opacity > .02; });
    }

    // ---- the rain field: each radar picture becomes a soft texture; between pictures the rain is slid along
    // the way the storm was moving (estimated by matching one picture to the next) and blended, so it moves smoothly
    const texs = grids.map(g => { const d = new Uint8Array(G * G); for (let i = 0; i < G * G; i++) d[i] = Math.min(255, g[i] * 17);
      const t = new THREE.DataTexture(d, G, G, THREE.RedFormat, THREE.UnsignedByteType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; });
    const shifts = grids.map((A, k) => {   // best match of picture k+1 against k, in cells
      const B = grids[k + 1]; if (!B) return [0, 0];
      let best = -1, bx = 0, by = 0;
      for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++){
        let sum = 0;
        for (let y = 8; y < G - 8; y += 2) for (let x = 8; x < G - 8; x += 2){ const a = A[y * G + x]; if (a) sum += a * B[(y + dy) * G + x + dx]; }
        if (sum > best){ best = sum; bx = dx; by = dy; }
      }
      return [bx, by];
    });
    // where rain can appear at any moment: every rainy cell, widened by how far storms move
    const reach = 2 + Math.max(...shifts.map(([x, y]) => Math.max(Math.abs(x), Math.abs(y))));
    const any = new Uint8Array(G * G); grids.forEach(g => g.forEach((v, i) => { if (v) any[i] = 1; }));
    const zone = []; for (let y = 0; y < G; y++) for (let x = 0; x < G; x++){
      let hit = 0; for (let dy = -reach; dy <= reach && !hit; dy += 2) for (let dx = -reach; dx <= reach && !hit; dx += 2){ const yy = y + dy, xx = x + dx; if (yy >= 0 && yy < G && xx >= 0 && xx < G && any[yy * G + xx]) hit = 1; }
      if (hit) zone.push(y * G + x);
    }
    const fieldU = { texA: { value: texs[0] }, texB: { value: texs[0] }, mixF: { value: 0 }, shA: { value: new THREE.Vector2() }, shB: { value: new THREE.Vector2() }, halfG: { value: half }, gsz: { value: G } };
    const FIELD = `uniform sampler2D texA; uniform sampler2D texB; uniform float mixF; uniform vec2 shA; uniform vec2 shB; uniform float halfG; uniform float gsz;
      float rainAt(vec2 xz){ vec2 uv = (xz + halfG) / gsz; float a = texture2D(texA, uv - shA).r, b = texture2D(texB, uv + shB).r; return mix(a, b, mixF); }`;

    // clouds: soft puffs (two per cell) that swell, darken and drift with the rain under them
    const puff = document.createElement('canvas'); puff.width = puff.height = 128; { const x = puff.getContext('2d');
      for (let i = 0; i < 26; i++){ const r = 18 + Math.random() * 26, cx = 64 + (Math.random() - .5) * 52, cy = 64 + (Math.random() - .5) * 40, gr = x.createRadialGradient(cx, cy, 0, cx, cy, r);
        gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); } }
    const puffT = new THREE.CanvasTexture(puff);
    const cN = zone.length * 2, cPos = new Float32Array(cN * 3), cRnd = new Float32Array(cN);
    zone.forEach((i, k) => { for (let j = 0; j < 2; j++){ const n2 = k * 2 + j; cPos.set([i % G - half + Math.random(), TOP + Math.random() * .8, Math.floor(i / G) - half + Math.random()], n2 * 3); cRnd[n2] = Math.random(); } });
    const cGeo = new THREE.BufferGeometry(); cGeo.setAttribute('position', new THREE.BufferAttribute(cPos, 3)); cGeo.setAttribute('rnd', new THREE.BufferAttribute(cRnd, 1));
    const cloudMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
      uniforms: { ...fieldU, puff: { value: puffT }, scale: { value: 1 }, flP: { value: new THREE.Vector3(0, -99, 0) }, flA: { value: 0 }, fogC: { value: new THREE.Color('#46597A') }, fogN: { value: 60 }, fogF: { value: 170 } },
      vertexShader: FIELD + `attribute float rnd; uniform float scale; uniform vec3 flP; uniform float flA; varying float vI; varying float vD; varying float vR; varying float vF;
        void main(){ float I = rainAt(position.xz); vI = I; vR = rnd; vec3 p = position; p.y += I * 1.6 + rnd * .4;
          vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; vD = -mv.z;
          vec3 dd = position - flP; vF = flA * exp(-dot(dd.xz, dd.xz) / 40.0);
          gl_PointSize = I < .03 ? 0.0 : min(900.0, (2.2 + I * 3.4 + rnd * 1.2) * scale / max(.5, vD)); }`,
      fragmentShader: `uniform sampler2D puff; uniform vec3 fogC; uniform float fogN; uniform float fogF; varying float vI; varying float vD; varying float vR; varying float vF;
        void main(){ vec2 uv = gl_PointCoord; float c = cos(vR * 6.28), s2 = sin(vR * 6.28); uv = mat2(c, -s2, s2, c) * (uv - .5) + .5;
          float a = texture2D(puff, uv).a * smoothstep(.03, .18, vI); if (a < .01) discard;
          vec3 col = mix(vec3(.93,.95,.98), vec3(.30,.33,.40), smoothstep(.1, .75, vI)) * (.85 + .15 * (1.0 - gl_PointCoord.y)); col = mix(col, vec3(.9,.93,1.0) * 2.4, clamp(vF * 1.2, 0.0, 1.0));
          float f = clamp((vD - fogN) / (fogF - fogN), 0.0, 1.0); gl_FragColor = vec4(mix(col, fogC, f), a * 1.25 * (1.0 - f)); }` });
    const clouds = new THREE.Points(cGeo, cloudMat); clouds.frustumCulled = false; clouds.renderOrder = 2; scene.add(clouds);

    // rain: streaks spread over the zone; each one shows when the field under it is wet enough
    const per = Math.max(2, Math.min(16, Math.floor(80000 / Math.max(1, zone.length))));
    const N = zone.length * per, pos = new Float32Array(N * 6), seed = new Float32Array(N * 6);
    zone.forEach((i, k) => { for (let j = 0; j < per; j++){ const d = k * per + j, x = i % G - half + Math.random(), z = Math.floor(i / G) - half + Math.random(), ph = Math.random(), r = Math.random();
      for (let t = 0; t < 2; t++){ pos.set([x, t, z], (d * 2 + t) * 3); seed.set([ph, t, r], (d * 2 + t) * 3); } } });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('seed', new THREE.BufferAttribute(seed, 3));
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
      uniforms: { ...fieldU, t: { value: 0 }, top: { value: TOP }, fogC: { value: new THREE.Color('#46597A') }, fogN: { value: 60 }, fogF: { value: 170 } },
      vertexShader: FIELD + `attribute vec3 seed; uniform float t; uniform float top; varying float vV; varying float vI; varying float vD;
        void main(){ float I = rainAt(position.xz); vI = I; vV = step(seed.z, I * 1.7 - .04);
          float sp = 9.0 + I * 8.0; float y = top - mod(seed.x * top + t * sp, top); vec3 p = vec3(position.x, y + seed.y * (.35 + I * .45), position.z);
          vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; vD = -mv.z; }`,
      fragmentShader: `varying float vV; varying float vI; varying float vD; uniform vec3 fogC; uniform float fogN; uniform float fogF;
        void main(){ if (vV < .5) discard; vec3 c = mix(vec3(.78,.86,1.0), vec3(.45,.62,1.0), vI); float f = clamp((vD - fogN) / (fogF - fogN), 0.0, 1.0);
          gl_FragColor = vec4(mix(c, fogC, f), .7 * (1.0 - f)); }` });
    const rain = new THREE.LineSegments(geo, mat); rain.frustumCulled = false; scene.add(rain);
    // share the field uniforms between clouds and rain
    ['texA','texB','mixF','shA','shB'].forEach(k => mat.uniforms[k] = cloudMat.uniforms[k]);

    // thunderstorm-strength cells (about 20 mm/h or heavier) in each picture: where flashes can happen
    const strong = grids.map(g => { const a4 = []; g.forEach((l, i) => { if (l >= 9) a4.push(i); }); return a4; });
    let flNext = 1, flT = -1; const flPos = new THREE.Vector3();
    function tickLightning(dt){
      const U = cloudMat.uniforms, list = strong[Math.min(Math.round(ft), strong.length - 1)];
      if (flT >= 0){ flT += dt; const t2 = flT; U.flA.value = t2 < .08 ? 1 : t2 < .16 ? .25 : t2 < .26 ? .9 : Math.max(0, .9 - (t2 - .26) * 5); if (t2 > .5){ flT = -1; U.flA.value = 0; } return; }
      flNext -= dt; if (flNext > 0 || !list || !list.length) return;
      const i = list[Math.floor(Math.random() * list.length)]; flPos.set(i % G - half + Math.random(), TOP + 1, Math.floor(i / G) - half + Math.random());
      U.flP.value.copy(flPos); flT = 0; flNext = .8 + Math.random() * (list.length > 40 ? 2 : 5);
    }
    const cents = grids.map(g => { let x = 0, z = 0, w = 0; g.forEach((l, i) => { if (l){ const q2 = l * l; x += (i % G - half + .5) * q2; z += (Math.floor(i / G) - half + .5) * q2; w += q2; } }); return w ? new THREE.Vector3(x / w, 0, z / w) : null; });
    const centAt = ft => { const k = Math.floor(ft), f = ft - k, a = cents[k], b = cents[Math.min(k + 1, cents.length - 1)] || a; return a && b ? a.clone().lerp(b, f) : (a || b); };
    let lastLabel = '';
    function show(ft){
      const k = Math.min(Math.floor(ft), frames.length - 1), f = ft - k, k2 = Math.min(k + 1, frames.length - 1), [sx, sy] = shifts[k];
      const U = cloudMat.uniforms; U.texA.value = texs[k]; U.texB.value = texs[k2]; U.mixF.value = k2 === k ? 0 : f;
      U.shA.value.set(sx * f / G, sy * f / G); U.shB.value.set(sx * (1 - f) / G, sy * (1 - f) / G); if (k2 === k) U.shB.value.set(0, 0);
      const tt = new Date((frames[k].t + (frames[k2].t - frames[k].t) * f) * 1000), ago = Math.round((Date.now() - tt) / 60000);
      const label = `${tt.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' })} · ${ago < 8 ? 'latest' : ago + ' min ago'}`;
      if (label !== lastLabel){ document.getElementById('r3Time').textContent = label; lastLabel = label; }
      document.getElementById('r3Slider').value = ft;
    }

    // camera: automatic drone moves (default) or free flying. Touching the view switches to free flying.
    const pin3 = new THREE.Vector3(px, 1.5, pz);
    let cx = 0, cz = 0, wsum = 0; grids[grids.length - 1].forEach((l, i) => { if (l){ const wgt = l * l; cx += (i % G - half) * wgt; cz += (Math.floor(i / G) - half) * wgt; wsum += wgt; } });
    const dir = wsum ? new THREE.Vector3(cx / wsum - px, 0, cz / wsum - pz) : new THREE.Vector3(0, 0, -1);
    if (dir.length() < 1) dir.set(0, 0, -1); dir.normalize();
    const rainC = () => centAt(ft) || cents.find(Boolean) || pin3;
    const LIM = half * 1.5, clampPos = p => { p.x = Math.max(-LIM, Math.min(LIM, p.x)); p.z = Math.max(-LIM, Math.min(LIM, p.z)); p.y = Math.max(hAt(p.x, p.z) + .3, Math.min(90, p.y)); };
    const MODES = {
      orbit:  t => { const a = t * .12 + Math.atan2(dir.z, dir.x) + Math.PI; return [new THREE.Vector3(px + Math.cos(a) * 30, 14, pz + Math.sin(a) * 30), pin3]; },
      through:t => { const c = rainC(), u = ((t * 5) % 140) - 70, p = new THREE.Vector3(c.x - dir.z * u, 0, c.z + dir.x * u); p.y = Math.max(3.6, hAt(p.x, p.z) + 1.5); return [p, p.clone().add(new THREE.Vector3(-dir.z * 12, -.6, dir.x * 12))]; },
      rise:   t => { const u = (t % 22) / 22, e = u * u * (3 - 2 * u); return [new THREE.Vector3(px - dir.x * (6 + 44 * e), 1.6 + 40 * e, pz - dir.z * (6 + 44 * e)), pin3]; },
      top:    t => { const a = t * .06, c = rainC(), mx = (px + c.x) / 2, mz = (pz + c.z) / 2; return [new THREE.Vector3(mx + Math.sin(a) * 6, 95, mz + Math.cos(a) * 6), new THREE.Vector3(mx, 0, mz)]; },
      chase:  t => { const c = rainC(), a = t * .18; return [new THREE.Vector3(c.x + Math.cos(a) * 22, 11, c.z + Math.sin(a) * 22), new THREE.Vector3(c.x, 3, c.z)]; },
      low:    t => { const a = t * .05, r = 40; const p = new THREE.Vector3(px + Math.cos(a) * r, 0, pz + Math.sin(a) * r); p.y = hAt(p.x, p.z) + 1.4; const l = new THREE.Vector3(px + Math.cos(a + .6) * r, 0, pz + Math.sin(a + .6) * r); l.y = hAt(l.x, l.z) + 1.6; return [p, l]; },
    };
    let mode = 'orbit', mT = 0, yaw = 0, pitch = -.38;
    const look = new THREE.Vector3(), want = new THREE.Vector3();
    { const [p0, l0] = MODES.orbit(0); cam.position.copy(p0); look.copy(l0); cam.lookAt(look); }
    const pad = document.getElementById('r3Pad'), chips = document.getElementById('r3Modes');
    // Fly myself: one joystick (up = forward, down = back, sideways = turn) and a height slider; the camera tilts itself
    const stick = document.getElementById('r3Stick'), knob = stick.querySelector('i'), alt = document.getElementById('r3Alt'), altK = alt.querySelector('i');
    let sx = 0, sy = 0, altV = .3, altCur = 0, tilt = 0;
    const altOf = v => .35 + v * v * 55;
    const setAlt = v => { altV = Math.max(0, Math.min(1, v)); altK.style.bottom = `calc(${altV * 100}% - ${altV * 44}px)`; };
    function setMode(m){
      if (m === 'free' && mode !== 'free'){ const d = look.clone().sub(cam.position); yaw = Math.atan2(-d.x, -d.z); altCur = cam.position.y; setAlt(Math.sqrt(Math.max(0, (cam.position.y - hAt(cam.position.x, cam.position.z) - .35) / 55))); }
      if (m === 'free') tilt = 0;
      mode = m; mT = 0; pad.style.display = m === 'free' ? '' : 'none';
      chips.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
    }
    chips.onclick = e => { const b = e.target.closest('button'); if (b) setMode(b.dataset.m); };
    setMode('orbit');
    stick.style.touchAction = alt.style.touchAction = 'none';
    stick.onpointerdown = e => { stick.setPointerCapture(e.pointerId); moveStick(e); };
    stick.onpointermove = e => { if (stick.hasPointerCapture(e.pointerId)) moveStick(e); };
    stick.onpointerup = stick.onpointercancel = () => { sx = sy = 0; knob.style.transform = ''; };
    function moveStick(e){ const r = stick.getBoundingClientRect(), R = r.width / 2; let dx = e.clientX - r.left - R, dy = e.clientY - r.top - R; const L = Math.hypot(dx, dy), m = R - 22;
      if (L > m){ dx *= m / L; dy *= m / L; } sx = dx / m; sy = dy / m; knob.style.transform = `translate(${dx}px,${dy}px)`; }
    alt.onpointerdown = e => { alt.setPointerCapture(e.pointerId); altMove(e); };
    alt.onpointermove = e => { if (alt.hasPointerCapture(e.pointerId)) altMove(e); };
    function altMove(e){ const r = alt.getBoundingClientRect(); setAlt(1 - (e.clientY - r.top - 22) / (r.height - 44)); }
    // touching the 3D view: drag sideways to turn; pinch to move forward/back
    const el = renderer.domElement; el.style.touchAction = 'none';
    const pts = new Map(); let pinch = 0;
    el.addEventListener('pointerdown', ev => { if (mode !== 'free') setMode('free'); el.setPointerCapture(ev.pointerId); pts.set(ev.pointerId, [ev.clientX, ev.clientY]); });
    el.addEventListener('pointermove', ev => {
      if (!pts.has(ev.pointerId)) return; const [ox, oy] = pts.get(ev.pointerId); pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
      if (pts.size === 1){ yaw -= (ev.clientX - ox) * .006; tilt = Math.max(-1.2, Math.min(.6, tilt - (ev.clientY - oy) * .006)); }
      else if (pts.size === 2){ const [a, b] = [...pts.values()], dd = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoomBy((dd - pinch) * .12); pinch = dd; }
    });
    const up = ev => { pts.delete(ev.pointerId); pinch = 0; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', ev => { ev.preventDefault(); if (mode !== 'free') setMode('free'); zoomBy(-ev.deltaY * .03); }, { passive: false });
    // zoom: move along where the camera is looking, so pinching in while looking down drops toward the ground
    function zoomBy(d){
      const f = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion), step = d * (.4 + (cam.position.y - hAt(cam.position.x, cam.position.z)) * .05);
      cam.position.addScaledVector(f, step); clampPos(cam.position); altCur = cam.position.y;
      setAlt(Math.sqrt(Math.max(0, (cam.position.y - hAt(cam.position.x, cam.position.z) - .35) / 55)));
    }
    function moveBy(d){ cam.position.x += -Math.sin(yaw) * d; cam.position.z += -Math.cos(yaw) * d; }

    let ft = frames.length - 1, playing = true, hold2 = 1.5, raf = 0, last = performance.now();
    const sl = document.getElementById('r3Slider'); sl.max = frames.length - 1; sl.step = 'any';
    sl.oninput = () => { playing = false; document.getElementById('r3Play').textContent = '▶'; ft = +sl.value; show(ft); };
    document.getElementById('r3Play').onclick = () => { playing = !playing; document.getElementById('r3Play').textContent = playing ? '❚❚' : '▶'; };
    document.getElementById('r3Play').textContent = '❚❚';
    document.getElementById('r3Home').onclick = () => setMode('orbit');
    document.getElementById('r3Credit').textContent = `Radar: ${bom.name} (${bom.km} km) © Bureau of Meteorology · Aerial imagery and map © State of Victoria (Department of Transport and Planning), CC BY 4.0 · Map © OpenStreetMap contributors · Heights exaggerated · Flashes mark storm-strength rain, not measured lightning · about ${Math.round(km)} km per square on the radar`;
    show(ft);
    const loop = now => {
      raf = requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (mode === 'free'){
        // speed grows with height so low flying feels close and high flying covers ground
        const speed = 2 + altV * altV * 34; yaw -= sx * dt * 1.4; if (Math.abs(sy) > .08) moveBy(-sy * dt * speed);
        const ground2 = hAt(cam.position.x, cam.position.z); altCur += (ground2 + altOf(altV) - altCur) * Math.min(1, dt * 3); cam.position.y = altCur;
        clampPos(cam.position); altCur = cam.position.y;
        const pitchWant = Math.max(-1.5, -.12 - altV * .75 + tilt); pitch += (pitchWant - pitch) * Math.min(1, dt * 3);
        cam.rotation.set(0, 0, 0); cam.rotateY(yaw); cam.rotateX(pitch);
        look.copy(cam.position).add(new THREE.Vector3(0, 0, -10).applyQuaternion(cam.quaternion));
      } else {
        mT += dt; const [p, l] = MODES[mode](mT), k = 1 - Math.exp(-dt * 1.6);
        want.copy(p); clampPos(want); cam.position.lerp(want, k); look.lerp(l, k); cam.lookAt(look);
      }
      if (playing){ if (ft >= frames.length - 1){ hold2 -= dt; if (hold2 <= 0){ ft = 0; hold2 = 1.5; } } else ft = Math.min(frames.length - 1, ft + dt / 1.1); show(ft); }
      tickLabels(dt); tickLightning(dt);
      scene.fog.far = 170 + cam.position.y * 2; scene.fog.near = 60 + cam.position.y;
      cloudMat.uniforms.fogN.value = mat.uniforms.fogN.value = scene.fog.near; cloudMat.uniforms.fogF.value = mat.uniforms.fogF.value = scene.fog.far;
      cloudMat.uniforms.scale.value = renderer.domElement.height / (2 * Math.tan(cam.fov * Math.PI / 360));
      mat.uniforms.t.value = now / 1000; dot.position.y = TOP + 2.2 + Math.sin(now / 400) * .2;
      renderer.render(scene, cam);
    };
    raf = requestAnimationFrame(loop);
    const onResize = () => { const w2 = host.clientWidth, h2 = host.clientHeight; renderer.setSize(w2, h2); cam.aspect = w2 / h2; cam.updateProjectionMatrix(); };
    addEventListener('resize', onResize);
    st = { addPlaces, stop(){ cancelAnimationFrame(raf); removeEventListener('resize', onResize); renderer.dispose(); ot.dispose(); geo.dispose(); cGeo.dispose(); texs.forEach(t => t.dispose()); gt.dispose(); renderer.domElement.remove(); } };
  }

  function close(keepOpen){ if (st){ st.stop(); st = null; } if (!keepOpen) document.getElementById('r3Page').classList.remove('open'); }
  window.Rain3D = { open, close };
})();
