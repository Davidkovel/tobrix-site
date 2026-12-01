/* Заставка 3D: як працює машина TOBRIX.
   Тютюн засипається в бункер → порожня гільза з магазина опускається на носик → машина набиває її тютюном →
   готова сигарета падає в лоток; цикл прискорюється, лічильник на екрані машини росте → TOBRIX → сайт. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const intro = document.querySelector('[data-intro]');
let feito = false;
function fim(rapido) {
  if (feito) return; feito = true;
  if (!intro) { dispatchEvent(new Event('intro:fim')); return; }
  intro.classList.add('nome', 'sai');
  if (rapido) intro.style.animationDuration = '.35s';
  setTimeout(() => dispatchEvent(new Event('intro:fim')), rapido ? 150 : 250);
  setTimeout(() => intro.remove(), rapido ? 450 : 800);
}
window.__introFim = fim;

if (!intro) fim(true);
else iniciar();

function iniciar() {
  const tel = innerWidth <= 820 || innerWidth < innerHeight;
  const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, tel ? 1.6 : 2));
  r.setSize(innerWidth, innerHeight);
  r.setClearColor(0x0e0b09, 1);
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.0;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  intro.prepend(r.domElement);

  const cena = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r);
  cena.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  cena.environmentIntensity = 0.55;

  const cam = new THREE.PerspectiveCamera(tel ? 50 : 30, innerWidth / innerHeight, 0.05, 40);
  const camA = tel ? new THREE.Vector3(-0.35, 3.6, 10.2) : new THREE.Vector3(0.4, 2.2, 5.6);
  const camB = tel ? new THREE.Vector3(-0.45, 2.3, 7.4) : new THREE.Vector3(-0.15, 1.55, 4.5);
  const olhaA = new THREE.Vector3(-0.35, 0.8, 0), olhaB = new THREE.Vector3(-0.55, 0.62, 0.1);
  cam.position.copy(camA); cam.lookAt(olhaA);

  cena.add(new THREE.HemisphereLight(0xfff1dc, 0x140e08, 0.5));
  const sol = new THREE.DirectionalLight(0xffe6c4, 2.4);
  sol.position.set(2, 5, 4); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -3.5, right: 3.5, top: 3.5, bottom: -2, near: 1, far: 14 });
  cena.add(sol);
  const contra = new THREE.DirectionalLight(0xd49a52, 1.6); contra.position.set(-4, 2.5, -3); cena.add(contra);

  const chao = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.5 }));
  chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.add(chao);

  // матеріали
  const corpoM = new THREE.MeshStandardMaterial({ color: 0x1f1a16, metalness: 0.55, roughness: 0.38 });
  const ambarM = new THREE.MeshStandardMaterial({ color: 0xc98a45, metalness: 0.75, roughness: 0.3 });
  const acoM = new THREE.MeshStandardMaterial({ color: 0xc9c9c9, metalness: 1, roughness: 0.22 });
  const vidroM = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, roughness: 0.05, metalness: 0, depthWrite: false });
  const arestaM = new THREE.LineBasicMaterial({ color: 0xf2ede4, transparent: true, opacity: 0.35 });
  const caixa = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; cena.add(o); return o; };
  const vidro = (w, h, d, x, y, z) => {
    const g = new THREE.BoxGeometry(w, h, d);
    const o = new THREE.Mesh(g, vidroM); o.position.set(x, y, z); cena.add(o);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(g), arestaM); e.position.copy(o.position); cena.add(e);
    return o;
  };

  // машина
  caixa(1.7, 0.75, 0.95, corpoM, 0.25, 0.375, 0);                 // корпус
  caixa(1.72, 0.06, 0.97, ambarM, 0.25, 0.78, 0);                  // бурштинова кромка
  caixa(0.04, 0.5, 0.6, ambarM, -0.62, 0.42, 0);                   // бокова пластина біля носика
  const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.42, 24), acoM);
  noz.rotation.z = Math.PI / 2; noz.position.set(-0.83, 0.5, 0); noz.castShadow = true; cena.add(noz);
  vidro(0.9, 0.75, 0.7, 0.55, 1.19, 0);                            // бункер
  caixa(0.9, 0.02, 0.7, corpoM, 0.55, 0.815, 0);
  // екран з лічильником
  const tx = document.createElement('canvas'); tx.width = 256; tx.height = 128;
  const gx = tx.getContext('2d');
  const ecraT = new THREE.CanvasTexture(tx); ecraT.colorSpace = THREE.SRGBColorSpace;
  const ecra = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), new THREE.MeshBasicMaterial({ map: ecraT, toneMapped: false }));
  ecra.position.set(0.55, 0.45, 0.476); cena.add(ecra);
  let conta = -1;
  const pintarEcra = (n) => {
    if (n === conta) return; conta = n;
    gx.fillStyle = '#0b0907'; gx.fillRect(0, 0, 256, 128);
    gx.strokeStyle = 'rgba(201,138,69,.5)'; gx.lineWidth = 3; gx.strokeRect(4, 4, 248, 120);
    gx.fillStyle = '#c98a45'; gx.font = '600 20px Archivo, sans-serif'; gx.fillText('TOBRIX', 18, 34);
    gx.fillStyle = 'rgba(242,237,228,.5)'; gx.font = '16px Archivo, sans-serif'; gx.fillText('шт', 206, 104);
    gx.fillStyle = '#f2ede4'; gx.font = '600 58px Archivo, sans-serif'; gx.textAlign = 'right'; gx.fillText(String(n), 196, 106); gx.textAlign = 'left';
    ecraT.needsUpdate = true;
  };
  pintarEcra(0);
  // поршень, що штовхає тютюн (видно через бункер)
  const pistao = caixa(0.5, 0.06, 0.06, acoM, 0.05, 0.9, 0);

  // магазин гільз і лоток
  const MX = -1.32;
  vidro(0.98, 0.95, 0.16, MX, 1.27, 0);
  caixa(0.98, 0.03, 0.16, corpoM, MX, 0.785, 0).visible = false;
  const lotY = 0.0, lotZ = 0.55;
  caixa(1.0, 0.03, 0.62, corpoM, MX, 0.015, lotZ);
  caixa(1.0, 0.16, 0.03, corpoM, MX, 0.08, lotZ + 0.3);
  caixa(1.0, 0.16, 0.03, corpoM, MX, 0.08, lotZ - 0.3);
  caixa(0.03, 0.16, 0.62, corpoM, MX - 0.5, 0.08, lotZ);
  caixa(0.03, 0.16, 0.62, corpoM, MX + 0.5, 0.08, lotZ);

  // гільза
  const tc = document.createElement('canvas'); tc.width = 128; tc.height = 128;
  const gc = tc.getContext('2d'); gc.fillStyle = '#c98a45'; gc.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 420; i++) { gc.fillStyle = ['#9c6229', '#a86d32', '#e0a868'][i % 3]; gc.beginPath(); gc.arc(Math.random() * 128, Math.random() * 128, Math.random() * 2 + 0.4, 0, 7); gc.fill(); }
  const cortica = new THREE.CanvasTexture(tc); cortica.colorSpace = THREE.SRGBColorSpace;
  const R = 0.052, L = 0.84, LF = 0.2, LP = L - LF;
  const papelM = new THREE.MeshStandardMaterial({ color: 0xf6f2ea, roughness: 0.5, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
  const filtroM = new THREE.MeshStandardMaterial({ map: cortica, roughness: 0.8 });
  const tabacoM = new THREE.MeshStandardMaterial({ color: 0x7a4a22, roughness: 0.9 });
  const gPapel = new THREE.CylinderGeometry(R, R, LP, 28, 1, true), gFiltro = new THREE.CylinderGeometry(R, R, LF, 28), gNuc = new THREE.CylinderGeometry(R * 0.92, R * 0.92, 1, 16);
  function gilza() {
    const g = new THREE.Group(), eixo = new THREE.Group();
    const papel = new THREE.Mesh(gPapel, papelM); papel.position.y = -L / 2 + LF + LP / 2; papel.castShadow = true;
    const filtro = new THREE.Mesh(gFiltro, filtroM); filtro.position.y = -L / 2 + LF / 2; filtro.castShadow = true;
    const nuc = new THREE.Mesh(gNuc, tabacoM); nuc.visible = false;
    eixo.add(papel, filtro, nuc); eixo.rotation.z = -Math.PI / 2; // вісь уздовж X: фільтр ліворуч, відкритий кінець праворуч
    g.add(eixo); cena.add(g);
    g.userData = { nuc, f: 0 };
    return g;
  }
  const encher = (g, f) => {
    const { nuc } = g.userData; g.userData.f = f;
    const h = LP * Math.max(0.0001, f); nuc.visible = f > 0.001;
    nuc.scale.y = h; nuc.position.y = L / 2 - h / 2; // тютюн заходить з відкритого кінця до фільтра
  };

  // стопка в магазині
  const PASSO = 0.112, BASE = 0.86;
  const filaM = [];
  for (let i = 0; i < 8; i++) { const g = gilza(); g.position.set(MX, BASE + i * PASSO, 0); filaM.push(g); }

  // тютюн у бункері (купа) + струмінь, що сиплеться зверху
  const QN = tel ? 1400 : 2400, SN = tel ? 260 : 420;
  const gF = new THREE.BoxGeometry(1, 1, 1);
  const fM = new THREE.MeshStandardMaterial({ roughness: 0.95 });
  const cores = [0x6b4421, 0x8f5c2c, 0x4a2c13, 0x7a4e24, 0xa26a33].map((h) => new THREE.Color(h));
  const pilha = new THREE.InstancedMesh(gF, fM, QN), jato = new THREE.InstancedMesh(gF, fM, SN);
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), eu = new THREE.Euler(), pv = new THREE.Vector3(), sv = new THREE.Vector3();
  const B = { x0: 0.12, x1: 0.98, z0: -0.33, z1: 0.33, y0: 0.83 };
  const PI = [];
  for (let k = 0; k < QN; k++) {
    pilha.setColorAt(k, cores[k % 5]);
    const u = Math.random();
    PI.push({ x: B.x0 + Math.random() * (B.x1 - B.x0), z: B.z0 + Math.random() * (B.z1 - B.z0), y: B.y0 + Math.pow(u, 0.8) * 0.5, r: [Math.random() * 6, Math.random() * 6, Math.random() * 6], s: [0.018 + Math.random() * 0.014, 0.005, 0.012 + Math.random() * 0.012] });
  }
  const JS = [];
  for (let k = 0; k < SN; k++) { jato.setColorAt(k, cores[k % 5]); JS.push({ t0: Math.random() * 0.85, x: 0, z: 0, r: Math.random() * 6, s: 0.017 + Math.random() * 0.012 }); }
  pilha.castShadow = true; cena.add(pilha, jato);
  const nada = new THREE.Matrix4().makeScale(0, 0, 0);

  // цикли набивання (прискорюються)
  const ciclos = []; let t = 0.55, d = 1.05;
  for (let i = 0; i < 7; i++) { ciclos.push({ t0: t, d }); t += d * 0.78; d = Math.max(0.34, d * 0.72); }
  const T_NOME = t + 0.15, T_SAI = T_NOME + 0.55;
  const prontas = [];
  const lugarLoto = (n) => new THREE.Vector3(MX + 0.05, 0.085 + Math.floor(n / 5) * 0.1, lotZ - 0.22 + (n % 5) * 0.11);

  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const cl = (v) => Math.max(0, Math.min(1, v));
  const fx = (p, a, b) => cl((p - a) / (b - a));
  let t0 = 0, acabou = false, nome = false;

  const saltar = () => { if (!acabou) { acabou = true; fim(true); } };
  addEventListener('pointerdown', saltar, { once: true });
  addEventListener('keydown', saltar, { once: true });
  addEventListener('wheel', saltar, { once: true, passive: true });
  addEventListener('touchmove', saltar, { once: true, passive: true });
  addEventListener('resize', () => { r.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); });

  function quadro(agora) {
    if (acabou) { setTimeout(() => r.dispose(), 900); return; }
    const T = (agora - t0) / 1000;

    // рівень тютюну: росте під час засипання, трохи падає з кожною сигаретою
    const feitas = ciclos.filter((c) => T > c.t0 + c.d * 0.75).length;
    const nivel = 0.08 + 0.42 * ease(fx(T, 0.05, 0.95)) - feitas * 0.03;
    for (let k = 0; k < QN; k++) {
      const p = PI[k];
      if (p.y > B.y0 + nivel) { pilha.setMatrixAt(k, nada); continue; }
      eu.set(p.r[0], p.r[1], p.r[2]); qq.setFromEuler(eu); pv.set(p.x, p.y, p.z); sv.set(p.s[0], p.s[1], p.s[2]);
      m4.compose(pv, qq, sv); pilha.setMatrixAt(k, m4);
    }
    pilha.instanceMatrix.needsUpdate = true;
    // струмінь зверху (як із мішка) — перша секунда
    for (let k = 0; k < SN; k++) {
      const j = JS[k], u = (T - j.t0) / 0.55;
      if (T > 1.15 || u < 0 || u > 1) { jato.setMatrixAt(k, nada); continue; }
      const y = 2.7 - u * u * (2.7 - (B.y0 + nivel));
      const abre = 0.04 + u * 0.22;
      pv.set(0.55 + Math.sin(k * 12.9) * abre, y, Math.cos(k * 7.3) * abre * 0.7);
      eu.set(j.r + T * 6, j.r, j.r * 2); qq.setFromEuler(eu); sv.set(j.s, 0.006, j.s * 0.7);
      m4.compose(pv, qq, sv); jato.setMatrixAt(k, m4);
    }
    jato.instanceMatrix.needsUpdate = true;

    // поршень ходить, коли набиває
    let empurra = 0;

    ciclos.forEach((c, i) => {
      const p = (T - c.t0) / c.d;
      if (p < 0) return;
      const g = c.g || (c.g = filaM.shift() || gilza());
      if (!c.resto && filaM.length) { c.resto = true; }
      const yN = 0.5;
      if (p <= 1) {
        // 0–.22 опускається з магазина на вісь носика; .22–.36 насувається на носик; .36–.72 набивання; .72–1 знімається і падає в лоток
        const a = ease(fx(p, 0, 0.22)), b = ease(fx(p, 0.22, 0.36)), f = fx(p, 0.36, 0.72), e = ease(fx(p, 0.72, 0.86)), q = fx(p, 0.84, 1);
        const xIni = MX, xNoz = -0.62 - 0.03 - L / 2 + 0.33;
        let x = xIni + (xNoz - xIni) * b - (xNoz - xIni + 0.25) * e;
        let y = BASE + (yN - BASE) * a;
        let z = 0;
        if (q > 0) { const alvo = lugarLoto(i); x = x + (alvo.x - x) * q; y = yN + (alvo.y - yN) * (q * q); z = alvo.z * q; g.rotation.y = q * 0.15 * (i % 2 ? 1 : -1); }
        g.position.set(x, y, z);
        encher(g, f);
        if (f > 0 && f < 1) empurra = Math.sin(f * Math.PI);
      } else if (!c.feito) {
        c.feito = true; const a = lugarLoto(i); g.position.copy(a); encher(g, 1); prontas.push(g);
      }
    });
    // стопка в магазині опускається на місце забраної гільзи
    filaM.forEach((g, k) => { const alvo = BASE + k * PASSO; g.position.y += (alvo - g.position.y) * 0.25; });
    pistao.position.x = 0.05 - empurra * 0.28;
    pintarEcra(ciclos.filter((c) => T > c.t0 + c.d * 0.72).length);

    const kc = ease(fx(T, 0.9, T_SAI));
    cam.position.lerpVectors(camA, camB, kc);
    pv.lerpVectors(olhaA, olhaB, kc); cam.lookAt(pv);
    r.render(cena, cam);

    if (T >= T_NOME && !nome) { nome = true; intro.classList.add('nome'); }
    if (T >= T_SAI) { acabou = true; fim(false); setTimeout(() => r.dispose(), 900); return; }
    requestAnimationFrame(quadro);
  }
  intro.classList.add('pronto');
  requestAnimationFrame((a) => { t0 = a; quadro(a); });
}
