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
  async function groundTexture(b, km){
    const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d');
    x.fillStyle = '#1B2430'; x.fillRect(0, 0, 1024, 1024);
    const [[s, w], [n, e]] = b, z = km >= 512 ? 7 : km >= 256 ? 8 : 9;
    const tx = lon => (lon + 180) / 360 * 2 ** z, ty = lat => { const r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 2 ** z; };
    const x0 = tx(w), x1 = tx(e), y0 = ty(n), y1 = ty(s), jobs = [];
    for (let X = Math.floor(x0); X <= Math.floor(x1); X++) for (let Y = Math.floor(y0); Y <= Math.floor(y1); Y++) jobs.push(new Promise(ok => {
      const im = new Image(); im.crossOrigin = 'anonymous';
      im.onload = () => { try { x.drawImage(im, (X - x0) / (x1 - x0) * 1024, (Y - y0) / (y1 - y0) * 1024, 1024 / (x1 - x0) + 1, 1024 / (y1 - y0) + 1); } catch {} ok(); };
      im.onerror = ok; im.src = `https://tile.openstreetmap.org/${z}/${X}/${Y}.png`;
    }));
    await Promise.all(jobs);
    x.fillStyle = 'rgba(10,16,28,.55)'; x.fillRect(0, 0, 1024, 1024);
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
  async function open(bom, here){
    const page = document.getElementById('r3Page'); page.classList.add('open');
    const msg = document.getElementById('r3Msg'); msg.textContent = 'Building the rain…'; msg.style.display = '';
    try { if (!THREE) THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js'); }
    catch { msg.textContent = '3D view couldn’t load. Check your connection.'; return; }
    close(true);
    const frames = bom.frames.slice(-10), base = bom.base + '/functions/v1/weather-radar?img=';
    let grids;
    try { grids = await Promise.all(frames.map(f => frameGrid(base + f.name + '&v=2'))); }
    catch { msg.textContent = 'Radar pictures didn’t load. Try again in a minute.'; return; }
    const [tex, elev] = await Promise.all([groundTexture(bom.bounds, bom.km), elevGrid(bom.bounds, bom.km)]);
    if (!page.classList.contains('open')) return;
    build(bom, here, frames, grids, tex, elev);
    msg.style.display = 'none';
  }

  function build(bom, here, frames, grids, groundCanvas, elev){
    const host = document.getElementById('r3View');
    const W = host.clientWidth, H = host.clientHeight;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W, H); host.appendChild(renderer.domElement);
    const scene = new THREE.Scene(); scene.background = new THREE.Color('#0B1220'); scene.fog = new THREE.Fog('#0B1220', 60, 170);
    const cam = new THREE.PerspectiveCamera(60, W / H, .1, 400);
    const half = G / 2, km = bom.km / G;     // scene units are grid cells; km per cell

    // ground
    const gt = new THREE.CanvasTexture(groundCanvas); gt.colorSpace = THREE.SRGBColorSpace; gt.anisotropy = 4;
    // heights: metres -> scene units (1 unit = 1 cell), stretched x3 so hills read; capped below the clouds
    const EX = 3, toU = m => Math.min(TOP - 1.5, m / 1000 * (G / bom.km) * EX);
    const hAtCell = (gx, gy) => toU(elev[Math.max(0, Math.min(G - 1, gy)) * G + Math.max(0, Math.min(G - 1, gx))]);
    const hAt = (x, z) => { const fx = x + half - .5, fz = z + half - .5, ix = Math.floor(fx), iz = Math.floor(fz), ax = fx - ix, az = fz - iz;
      return (hAtCell(ix, iz) * (1 - ax) + hAtCell(ix + 1, iz) * ax) * (1 - az) + (hAtCell(ix, iz + 1) * (1 - ax) + hAtCell(ix + 1, iz + 1) * ax) * az; };
    const gg = new THREE.PlaneGeometry(G, G, G - 1, G - 1), gp = gg.attributes.position;
    for (let i = 0; i < gp.count; i++) gp.setZ(i, hAtCell(i % G, Math.floor(i / G)));
    gg.computeVertexNormals();
    scene.add(new THREE.AmbientLight(0xffffff, 1.6)); const sunL = new THREE.DirectionalLight(0xffffff, 1.8); sunL.position.set(-40, 60, -20); scene.add(sunL);
    const ground = new THREE.Mesh(gg, new THREE.MeshLambertMaterial({ map: gt }));
    ground.rotation.x = -Math.PI / 2; scene.add(ground);
    const outer = new THREE.Mesh(new THREE.PlaneGeometry(G * 8, G * 8), new THREE.MeshBasicMaterial({ color: 0x131A27 }));
    outer.rotation.x = -Math.PI / 2; outer.position.y = -.05; scene.add(outer);

    // where you are
    const [[s, w], [n, e]] = bom.bounds;
    const px = (here.lon - w) / (e - w) * G - half, pz = (n - here.lat) / (n - s) * G - half;
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, TOP + 2, 12), new THREE.MeshBasicMaterial({ color: 0xFF2E78, transparent: true, opacity: .8 }));
    const ph = hAt(px, pz); pin.scale.y = (TOP + 2 - ph) / (TOP + 2); pin.position.set(px, ph + (TOP + 2 - ph) / 2, pz); scene.add(pin);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(.7, 16, 12), new THREE.MeshBasicMaterial({ color: 0xFF2E78 })); dot.position.set(px, TOP + 2.2, pz); scene.add(dot);

    // which cells ever have rain, and how heavy at most
    const peak = new Uint8Array(G * G); grids.forEach(g => g.forEach((v, i) => { if (v > peak[i]) peak[i] = v; }));
    const cells = []; peak.forEach((v, i) => { if (v) cells.push(i); });

    // clouds: one soft block per rainy cell, sized and coloured by the current frame
    const cloud = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: .32, depthWrite: false }), Math.max(1, cells.length));
    cloud.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(cloud);
    const cols = LEVELS.map(([r, g, b]) => new THREE.Color(r / 255, g / 255, b / 255));

    // rain: streaks spread over rainy cells, more in heavier cells; each streak is shown or hidden per frame
    const per = l => [0, 1, 1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 22][l];
    let total = 0; cells.forEach(i => total += per(peak[i]));
    const MAX = 70000, scaleN = total > MAX ? MAX / total : 1, drops = [];
    cells.forEach(i => { const n = Math.max(1, Math.round(per(peak[i]) * scaleN)); for (let k = 0; k < n; k++) drops.push(i); });
    const N = drops.length, pos = new Float32Array(N * 6), seed = new Float32Array(N * 2 * 3), vis = new Float32Array(N * 2), lv = new Float32Array(N * 2), rnd = new Float32Array(N);
    drops.forEach((i, d) => {
      const x = i % G - half + Math.random(), z = Math.floor(i / G) - half + Math.random(), ph = Math.random(); rnd[d] = Math.random();
      for (let t = 0; t < 2; t++){ pos.set([x, t, z], (d * 2 + t) * 3); seed.set([ph, t, 0], (d * 2 + t) * 3); }
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('seed', new THREE.BufferAttribute(seed, 3));
    const visA = new THREE.BufferAttribute(vis, 1), lvA = new THREE.BufferAttribute(lv, 1);
    visA.setUsage(THREE.DynamicDrawUsage); lvA.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('vis', visA); geo.setAttribute('lvl', lvA);
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { t: { value: 0 }, top: { value: TOP }, fogC: { value: new THREE.Color('#0B1220') } },
      vertexShader: `attribute vec3 seed; attribute float vis; attribute float lvl; uniform float t; uniform float top; varying float vV; varying float vL; varying float vD;
        void main(){ float sp = 9.0 + lvl * .5; float y = top - mod(seed.x * top + t * sp, top); vec3 p = vec3(position.x, y + seed.y * (.35 + lvl * .03), position.z);
          vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; vV = vis; vL = lvl; vD = -mv.z; }`,
      fragmentShader: `varying float vV; varying float vL; varying float vD; uniform vec3 fogC;
        void main(){ if (vV < .5) discard; vec3 c = mix(vec3(.75,.85,1.0), vec3(.4,.6,1.0), clamp(vL / 15.0, 0.0, 1.0)); float f = clamp((vD - 60.0) / 110.0, 0.0, 1.0);
          gl_FragColor = vec4(mix(c, fogC, f), .75 * (1.0 - f)); }`
    });
    const rain = new THREE.LineSegments(geo, mat); rain.frustumCulled = false; scene.add(rain);

    const cents = grids.map(g => { let x = 0, z = 0, w = 0; g.forEach((l, i) => { if (l){ const q2 = l * l; x += (i % G - half + .5) * q2; z += (Math.floor(i / G) - half + .5) * q2; w += q2; } }); return w ? new THREE.Vector3(x / w, 0, z / w) : null; });
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    function show(fi){
      const g = grids[fi];
      cells.forEach((i, k) => {
        const l = g[i], h = l ? .6 + l * .18 : 0;
        v.set(i % G - half + .5, TOP + h / 2, Math.floor(i / G) - half + .5); sc.set(l ? 1 : 0, h || .001, l ? 1 : 0);
        M.compose(v, q, sc); cloud.setMatrixAt(k, M); if (l) cloud.setColorAt(k, cols[l - 1]);
      });
      cloud.instanceMatrix.needsUpdate = true; if (cloud.instanceColor) cloud.instanceColor.needsUpdate = true;
      for (let d = 0; d < N; d++){ const i = drops[d], l = g[i], on = l && rnd[d] < per(l) / per(peak[i]) ? 1 : 0; vis[d * 2] = vis[d * 2 + 1] = on; lv[d * 2] = lv[d * 2 + 1] = l; }
      visA.needsUpdate = true; lvA.needsUpdate = true;
      const f = frames[fi], tt = new Date(f.t * 1000), ago = Math.round((Date.now() - tt) / 60000);
      document.getElementById('r3Time').textContent = `${tt.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' })} · ${ago < 8 ? 'latest' : ago + ' min ago'}`;
      document.getElementById('r3Slider').value = fi;
    }

    // camera: automatic drone moves (default) or free flying. Touching the view switches to free flying.
    const pin3 = new THREE.Vector3(px, 1.5, pz);
    let cx = 0, cz = 0, wsum = 0; grids[grids.length - 1].forEach((l, i) => { if (l){ const wgt = l * l; cx += (i % G - half) * wgt; cz += (Math.floor(i / G) - half) * wgt; wsum += wgt; } });
    const dir = wsum ? new THREE.Vector3(cx / wsum - px, 0, cz / wsum - pz) : new THREE.Vector3(0, 0, -1);
    if (dir.length() < 1) dir.set(0, 0, -1); dir.normalize();
    const rainC = () => cents[fi] || cents.find(Boolean) || pin3;
    const LIM = half * 1.5, clampPos = p => { p.x = Math.max(-LIM, Math.min(LIM, p.x)); p.z = Math.max(-LIM, Math.min(LIM, p.z)); p.y = Math.max(hAt(p.x, p.z) + .6, Math.min(90, p.y)); };
    const MODES = {
      orbit:  t => { const a = t * .12 + Math.atan2(dir.z, dir.x) + Math.PI; return [new THREE.Vector3(px + Math.cos(a) * 30, 14, pz + Math.sin(a) * 30), pin3]; },
      through:t => { const c = rainC(), u = ((t * 5) % 140) - 70, p = new THREE.Vector3(c.x - dir.z * u, 0, c.z + dir.x * u); p.y = Math.max(3.6, hAt(p.x, p.z) + 1.5); return [p, p.clone().add(new THREE.Vector3(-dir.z * 12, -.6, dir.x * 12))]; },
      rise:   t => { const u = (t % 22) / 22, e = u * u * (3 - 2 * u); return [new THREE.Vector3(px - dir.x * (3 + 46 * e), 1.4 + 40 * e, pz - dir.z * (3 + 46 * e)), pin3]; },
      top:    t => { const a = t * .06, c = rainC(), mx = (px + c.x) / 2, mz = (pz + c.z) / 2; return [new THREE.Vector3(mx + Math.sin(a) * 6, 95, mz + Math.cos(a) * 6), new THREE.Vector3(mx, 0, mz)]; },
      chase:  t => { const c = rainC(), a = t * .18; return [new THREE.Vector3(c.x + Math.cos(a) * 22, 11, c.z + Math.sin(a) * 22), new THREE.Vector3(c.x, 3, c.z)]; },
      low:    t => { const a = t * .05, r = 40; const p = new THREE.Vector3(px + Math.cos(a) * r, 0, pz + Math.sin(a) * r); p.y = hAt(p.x, p.z) + 1.4; const l = new THREE.Vector3(px + Math.cos(a + .6) * r, 0, pz + Math.sin(a + .6) * r); l.y = hAt(l.x, l.z) + 1.6; return [p, l]; },
    };
    let mode = 'orbit', mT = 0, yaw = 0, pitch = -.38, fwd = 0, climb = 0;
    const look = new THREE.Vector3(), want = new THREE.Vector3();
    { const [p0, l0] = MODES.orbit(0); cam.position.copy(p0); look.copy(l0); cam.lookAt(look); }
    const pad = document.getElementById('r3Pad'), chips = document.getElementById('r3Modes');
    function setMode(m){
      if (m === 'free' && mode !== 'free'){ const d = look.clone().sub(cam.position).normalize(); yaw = Math.atan2(-d.x, -d.z); pitch = Math.asin(Math.max(-1, Math.min(1, d.y))); }
      mode = m; mT = 0; pad.style.display = m === 'free' ? '' : 'none';
      chips.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
    }
    chips.onclick = e => { const b = e.target.closest('button'); if (b) setMode(b.dataset.m); };
    setMode('orbit');
    const el = renderer.domElement; el.style.touchAction = 'none';
    const pts = new Map(); let pinch = 0, midY = 0;
    el.addEventListener('pointerdown', ev => { if (mode !== 'free') setMode('free'); el.setPointerCapture(ev.pointerId); pts.set(ev.pointerId, [ev.clientX, ev.clientY]); });
    el.addEventListener('pointermove', ev => {
      if (!pts.has(ev.pointerId)) return; const [ox, oy] = pts.get(ev.pointerId); pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
      if (pts.size === 1){ yaw -= (ev.clientX - ox) * .005; pitch = Math.max(-1.45, Math.min(1.2, pitch - (ev.clientY - oy) * .005)); }
      else if (pts.size === 2){
        const [a, b] = [...pts.values()], dd = Math.hypot(a[0] - b[0], a[1] - b[1]), my = (a[1] + b[1]) / 2;
        if (pinch) moveBy((dd - pinch) * .12); if (midY) cam.position.y += (midY - my) * .05;
        pinch = dd; midY = my;
      }
    });
    const up = ev => { pts.delete(ev.pointerId); pinch = 0; midY = 0; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', ev => { ev.preventDefault(); if (mode !== 'free') setMode('free'); moveBy(-ev.deltaY * .03); }, { passive: false });
    function moveBy(d){ cam.position.x += -Math.sin(yaw) * Math.cos(pitch) * d; cam.position.z += -Math.cos(yaw) * Math.cos(pitch) * d; cam.position.y += Math.sin(pitch) * d; }
    const hold = (id, f) => { const b = document.getElementById(id); b.onpointerdown = e => { e.preventDefault(); f(1); }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => f(0); };
    hold('r3Fwd', on => fwd = on); hold('r3Back', on => fwd = -on); hold('r3Up', on => climb = on); hold('r3Down', on => climb = -on);

    let fi = frames.length - 1, playing = true, lastStep = 0, raf = 0, last = performance.now();
    const sl = document.getElementById('r3Slider'); sl.max = frames.length - 1;
    sl.oninput = () => { playing = false; document.getElementById('r3Play').textContent = '▶'; fi = +sl.value; show(fi); };
    document.getElementById('r3Play').onclick = () => { playing = !playing; document.getElementById('r3Play').textContent = playing ? '❚❚' : '▶'; };
    document.getElementById('r3Play').textContent = '❚❚';
    document.getElementById('r3Home').onclick = () => setMode('orbit');
    document.getElementById('r3Credit').textContent = `Radar: ${bom.name} (${bom.km} km) © Bureau of Meteorology · Map © OpenStreetMap contributors · Heights exaggerated · 1 grid square ≈ ${Math.round(km * 8)} km`;
    show(fi);
    const loop = now => {
      raf = requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (mode === 'free'){
        if (fwd) moveBy(fwd * dt * 18); if (climb) cam.position.y += climb * dt * 8;
        clampPos(cam.position); cam.rotation.set(0, 0, 0); cam.rotateY(yaw); cam.rotateX(pitch);
        look.copy(cam.position).add(new THREE.Vector3(0, 0, -10).applyQuaternion(cam.quaternion));
      } else {
        mT += dt; const [p, l] = MODES[mode](mT), k = 1 - Math.exp(-dt * 1.6);
        want.copy(p); clampPos(want); cam.position.lerp(want, k); look.lerp(l, k); cam.lookAt(look);
      }
      if (playing && now - lastStep > 700){ lastStep = now; fi = (fi + 1) % frames.length; show(fi); if (fi === frames.length - 1) lastStep = now + 1500; }
      scene.fog.far = 170 + cam.position.y * 2; scene.fog.near = 60 + cam.position.y;
      mat.uniforms.t.value = now / 1000; dot.position.y = TOP + 2.2 + Math.sin(now / 400) * .2;
      renderer.render(scene, cam);
    };
    raf = requestAnimationFrame(loop);
    const onResize = () => { const w2 = host.clientWidth, h2 = host.clientHeight; renderer.setSize(w2, h2); cam.aspect = w2 / h2; cam.updateProjectionMatrix(); };
    addEventListener('resize', onResize);
    st = { stop(){ cancelAnimationFrame(raf); removeEventListener('resize', onResize); renderer.dispose(); geo.dispose(); gt.dispose(); renderer.domElement.remove(); } };
  }

  function close(keepOpen){ if (st){ st.stop(); st = null; } if (!keepOpen) document.getElementById('r3Page').classList.remove('open'); }
  window.Rain3D = { open, close };
})();
