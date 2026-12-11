/* TOBRIX — a assinatura: uma gilza 3D que atravessa a página e uma máquina 3D que mostra como se enche.
   Herói: a gilza gira vazia na diagonal. «Як працює»: voa para o magazine da máquina; com o scroll o bunker enche,
   o shnek gira, a gilza desce para o bico, o pistão empurra o tabaco (a gilza enche-se), cai no tabuleiro.
   Catálogo: o showroom claro sobe por cima. Contacto: a gilza regressa cheia e fica de pé.
   Desenha só quando está visível; para quando a aba fica escondida. */
import * as THREE from '../vendor/three.module.min.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';

const canvas = document.querySelector('[data-cig]');
const etq3d = document.querySelector('[data-etq3d]');
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (p, a, b) => ease(cl((p - a) / (b - a)));

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { canvas.remove(); document.documentElement.classList.add('sem3d'); throw e; }
canvas.addEventListener('webglcontextlost', () => { vivo = false; document.documentElement.classList.add('sem3d'); dispatchEvent(new Event('resize')); });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.8;
const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
camera.position.set(0, 0, 10);
const key = new THREE.DirectionalLight(0xfff1dc, 2.2); key.position.set(-3, 4, 6); scene.add(key);
const rim = new THREE.DirectionalLight(0xc9d8ff, 1.6); rim.position.set(4, 1, -5); scene.add(rim);

/* ---- texturas desenhadas em canvas (sem ficheiros) ---- */
function tex(w, h, fn, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}
const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
const papel = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#f5f2ec'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(120,110,95,${rnd() * 0.05})`; g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); }
  for (let x = 0; x < w; x += 7) { g.fillStyle = 'rgba(0,0,0,.025)'; g.fillRect(x, 0, 1, h); }
  g.save(); g.translate(w * 0.26, h * 0.86); g.rotate(-Math.PI / 2);
  g.fillStyle = '#b08a55'; g.font = '500 30px Archivo, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('T O B R I X', 0, 0); g.restore();
});
const cortica = tex(1024, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d39a55'); gr.addColorStop(1, '#c88a45');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5200; i++) {
    const r = rnd() * 2.6 + 0.6; g.fillStyle = rnd() < 0.6 ? `rgba(150,85,30,${0.25 + rnd() * 0.35})` : `rgba(240,200,140,${0.25 + rnd() * 0.3})`;
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, r * 1.5, r, 0, 0, 7); g.fill();
  }
  g.fillStyle = '#e9c98b'; g.fillRect(0, 8, w, 5); g.fillRect(0, 20, w, 2);
});
const fibra = tex(256, 256, (g, w, h) => {
  g.fillStyle = '#efebe2'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2500; i++) { g.strokeStyle = `rgba(160,150,130,${rnd() * 0.18})`; g.beginPath(); const x = rnd() * w, y = rnd() * h; g.moveTo(x, y); g.lineTo(x + rnd() * 10 - 5, y + rnd() * 10 - 5); g.stroke(); }
});
const tabaco = tex(256, 256, (g, w, h) => {
  g.fillStyle = '#6a4220'; g.fillRect(0, 0, w, h);
  const cs = ['#8c5a2b', '#4a2b12', '#a8733a', '#5d3818', '#7a4c22'];
  for (let i = 0; i < 1400; i++) { g.strokeStyle = cs[i % 5]; g.lineWidth = 1 + rnd() * 2.2; g.beginPath(); const x = rnd() * w, y = rnd() * h; g.moveTo(x, y); g.quadraticCurveTo(x + rnd() * 16 - 8, y + rnd() * 16 - 8, x + rnd() * 24 - 12, y + rnd() * 24 - 12); g.stroke(); }
}, true);

/* ---- a gilza: comprimento 1, raio 0.047; filtro em -x, boca em +x ---- */
const R = 0.047, FL = 0.3, PL = 0.7, X0 = -0.5 + FL;
const uFill = { value: 0 };
function comTabaco(mat, forte) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uFill = uFill; sh.uniforms.uTob = { value: tabaco };
    sh.fragmentShader = 'uniform float uFill; uniform sampler2D uTob;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      float tb = smoothstep(uFill + .012, uFill - .012, vMapUv.y);
      vec3 tob = texture2D(uTob, vMapUv * vec2(2.5, 5.)).rgb;
      diffuseColor.rgb = mix(diffuseColor.rgb, ${forte ? 'tob * 1.15' : 'diffuseColor.rgb * (tob * 1.9 + .12)'}, tb * ${forte ? '1.0' : '.72'});`);
  };
  mat.customProgramCacheKey = () => (forte ? 'tob-in' : 'tob-out');
  return mat;
}
const mPapel = new THREE.MeshStandardMaterial({ map: papel, roughness: 0.72 });
const mCortica = new THREE.MeshStandardMaterial({ map: cortica, roughness: 0.5, metalness: 0.05 });
const mFim = new THREE.MeshStandardMaterial({ map: fibra, roughness: 0.95 });
const gil = new THREE.Group();
const geoP = new THREE.CylinderGeometry(R, R, PL, 96, 1, true); geoP.rotateZ(-Math.PI / 2); geoP.translate(X0 + PL / 2, 0, 0);
gil.add(new THREE.Mesh(geoP, comTabaco(new THREE.MeshStandardMaterial({ map: papel, roughness: 0.72 }), false)));
const geoI = new THREE.CylinderGeometry(R * 0.985, R * 0.985, PL, 64, 1, true); geoI.rotateZ(-Math.PI / 2); geoI.translate(X0 + PL / 2, 0, 0);
gil.add(new THREE.Mesh(geoI, comTabaco(new THREE.MeshStandardMaterial({ map: papel, color: 0xb9b2a6, roughness: 0.9, side: THREE.BackSide }), true)));
const geoF = new THREE.CylinderGeometry(R * 1.004, R * 1.004, FL, 96, 1, false); geoF.rotateZ(-Math.PI / 2); geoF.translate(-0.5 + FL / 2, 0, 0);
gil.add(new THREE.Mesh(geoF, [mCortica, mFim, mFim]));
const aro = new THREE.Mesh(new THREE.RingGeometry(R * 0.985, R, 64), new THREE.MeshStandardMaterial({ color: 0xf5f2ec, roughness: 0.7, side: THREE.DoubleSide }));
aro.rotation.y = Math.PI / 2; aro.position.x = 0.5; gil.add(aro);
const frente = new THREE.Mesh(new THREE.CircleGeometry(R * 0.98, 48), new THREE.MeshStandardMaterial({ map: tabaco, roughness: 1 }));
frente.rotation.y = Math.PI / 2; gil.add(frente);

const eixo = new THREE.Group(); eixo.add(gil);
const pivo = new THREE.Group(); pivo.add(eixo);
scene.add(pivo);

/* ---- a máquina (unidades locais: ~1.84 de largura) ---- */
const mGraf = new THREE.MeshStandardMaterial({ color: 0x1f1d1b, roughness: 0.42, metalness: 0.35 });
const mLatao = new THREE.MeshStandardMaterial({ color: 0xc39556, roughness: 0.28, metalness: 1 });
const mCromo = new THREE.MeshStandardMaterial({ color: 0xdadada, roughness: 0.16, metalness: 1 });
const mAcril = new THREE.MeshStandardMaterial({ color: 0xe8f0f4, transparent: true, opacity: 0.13, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });
const mAresta = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3 });
const mTab = new THREE.MeshStandardMaterial({ map: tabaco, roughness: 1 });

const maq = new THREE.Group(); const mq = new THREE.Group(); maq.add(mq); mq.position.set(-0.42, -0.66, 0);
scene.add(maq);
function poe(geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); mq.add(m); return m; }
function acril(geo, x, y, z, ry = 0) {
  const m = poe(geo, mAcril, x, y, z, 0, ry); m.renderOrder = 2;
  const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 20), mAresta); m.add(l); return m;
}
const ZF = 0.46; // plano da frente das peças
poe(new RoundedBoxGeometry(1.3, 0.78, 0.78, 4, 0.05), mGraf, 0, 0.45, 0);
for (const [x, z] of [[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]]) poe(new THREE.CylinderGeometry(0.035, 0.045, 0.06, 20), mCromo, x, 0.03, z);
poe(new THREE.BoxGeometry(1.24, 0.012, 0.01), mLatao, 0, 0.8, 0.392);
// bunker (pirâmide invertida de acrílico) e o tabaco lá dentro
const BK = { x: -0.05, y: 0.93, z: ZF, h: 0.44, rb: 0.1, rt: 0.36 };
acril(new THREE.CylinderGeometry(BK.rt, BK.rb, BK.h, 4, 1, true), BK.x, BK.y + BK.h / 2, BK.z, Math.PI / 4);
poe(new THREE.CylinderGeometry(0.075, 0.075, 0.09, 24), mLatao, BK.x, 0.885, BK.z);
const tabBk = poe(new THREE.BufferGeometry(), mTab, BK.x, BK.y + 0.005, BK.z, 0, Math.PI / 4);
let nivelGeo = -1;
function nivel(h) {
  const q = Math.round(h * 40) / 40; if (q === nivelGeo) return; nivelGeo = q;
  tabBk.visible = q > 0.01; if (!tabBk.visible) return;
  const hh = BK.h * 0.92 * q, r = BK.rb * 0.92 + (BK.rt - BK.rb) * 0.92 * q;
  const g = new THREE.CylinderGeometry(r, BK.rb * 0.92, hh, 4, 1, false); g.translate(0, hh / 2, 0);
  tabBk.geometry.dispose(); tabBk.geometry = g;
}
// calha com o shnek (à vista) e câmara
acril(new THREE.BoxGeometry(0.12, 0.28, 0.12), BK.x, 0.72, ZF);
const shnek = new THREE.Group(); shnek.position.set(BK.x, 0.6, ZF); mq.add(shnek);
{
  const pts = []; for (let i = 0; i <= 160; i++) { const t = i / 160, a = t * Math.PI * 2 * 5; pts.push(new THREE.Vector3(Math.cos(a) * 0.036, t * 0.24, Math.sin(a) * 0.036)); }
  shnek.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, 0.009, 8), mLatao));
  const eix = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.26, 12), mCromo); eix.position.y = 0.12; shnek.add(eix);
}
poe(new RoundedBoxGeometry(0.18, 0.17, 0.17, 3, 0.02), mGraf, BK.x, 0.5, ZF);
poe(new THREE.TorusGeometry(0.06, 0.008, 10, 40), mLatao, BK.x, 0.5, ZF + 0.088);
// pistão (à esquerda) e bico (à direita)
poe(new RoundedBoxGeometry(0.2, 0.11, 0.11, 3, 0.02), mGraf, -0.44, 0.5, ZF);
const pistao = poe(new THREE.CylinderGeometry(0.016, 0.016, 0.22, 16), mCromo, -0.27, 0.5, ZF, 0, 0, Math.PI / 2);
poe(new THREE.CylinderGeometry(0.026, 0.026, 0.3, 24), mCromo, 0.19, 0.5, ZF, 0, 0, Math.PI / 2);
// magazine de gilzas
{
  const MW = 0.89, MH = 0.38, MD = 0.13, MX = 0.78, MY = 0.79;
  acril(new THREE.PlaneGeometry(MW, MH), MX, MY, ZF + MD / 2);
  acril(new THREE.PlaneGeometry(MW, MH), MX, MY, ZF - MD / 2);
  acril(new THREE.PlaneGeometry(MD, MH), MX - MW / 2, MY, ZF, Math.PI / 2);
}
// ecrã com contador
const ecraC = document.createElement('canvas'); ecraC.width = 256; ecraC.height = 150;
const ecraT = new THREE.CanvasTexture(ecraC); ecraT.colorSpace = THREE.SRGBColorSpace;
let ecraN = -1;
function ecra(n) {
  if (n === ecraN) return; ecraN = n;
  const g = ecraC.getContext('2d'); g.fillStyle = '#0d0f10'; g.fillRect(0, 0, 256, 150);
  g.fillStyle = '#8e8880'; g.font = '500 20px Archivo, Arial'; g.fillText('TOBRIX · PCS', 18, 36);
  g.fillStyle = '#e2b877'; g.font = '300 64px Archivo, Arial'; g.fillText(String(n).padStart(5, '0'), 16, 112);
  g.fillStyle = '#3c8f5a'; g.beginPath(); g.arc(232, 30, 7, 0, 7); g.fill();
  ecraT.needsUpdate = true;
}
poe(new THREE.PlaneGeometry(0.3, 0.176), new THREE.MeshBasicMaterial({ map: ecraT, toneMapped: false }), -0.42, 0.69, 0.393);
// paragem de emergência (vermelha) e interruptor
poe(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 32), new THREE.MeshStandardMaterial({ color: 0xe8c21c, roughness: 0.5 }), -0.2, 0.69, 0.4, Math.PI / 2);
poe(new THREE.CylinderGeometry(0.034, 0.038, 0.04, 32), new THREE.MeshStandardMaterial({ color: 0xc0281e, roughness: 0.35 }), -0.2, 0.69, 0.425, Math.PI / 2);
poe(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 20), new THREE.MeshStandardMaterial({ color: 0x3c8f5a, roughness: 0.4 }), -0.2, 0.25, 0.4, Math.PI / 2);
// tabuleiro inclinado
const TZ = 0.53; // tabuleiro à frente do corpo (corpo acaba em z 0.39)
const tab = new THREE.Group(); tab.position.set(0.93, 0.2, TZ); tab.rotation.z = -0.1; mq.add(tab);
{
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.016, 0.28), mGraf); tab.add(b);
  for (const z of [-0.134, 0.134]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.07, 0.012), mLatao); w.position.set(0, 0.043, z); tab.add(w); }
  const fim = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.07, 0.28), mLatao); fim.position.set(0.456, 0.043, 0); tab.add(fim);
  const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 10), mCromo); pe.position.set(0.38, -0.1, 0); tab.add(pe);
}
// gilzas de apoio: vazias no magazine, prontas no tabuleiro (instanciadas)
const S = 0.85, gR = R * S, gP = PL * S, gF = FL * S;
const geoPapel = new THREE.CylinderGeometry(gR, gR, gP, 32); geoPapel.rotateZ(Math.PI / 2);
const geoFilt = new THREE.CylinderGeometry(gR * 1.004, gR * 1.004, gF, 32); geoFilt.rotateZ(Math.PI / 2);
const nMag = 3;
const iPapel = new THREE.InstancedMesh(geoPapel, mPapel, nMag), iFilt = new THREE.InstancedMesh(geoFilt, mCortica, nMag);
mq.add(iPapel, iFilt);
// no tabuleiro (coordenadas do tabuleiro: chão em y 0.008): 3 em baixo, 2 por cima, a principal cai no topo
const TABG = [[0.048, -0.084], [0.048, 0], [0.048, 0.084], [0.121, -0.042], [0.121, 0.042]];
const tPapel = new THREE.InstancedMesh(geoPapel, mPapel, TABG.length), tFilt = new THREE.InstancedMesh(geoFilt, mCortica, TABG.length);
tab.add(tPapel, tFilt);
const dm = new THREE.Object3D();
function gilzaEm(j, x, y, z, rz = 0) { // x = centro; filtro à direita (+x), boca à esquerda
  dm.position.set(x - gF / 2, y, z); dm.rotation.set(0, 0, rz); dm.scale.setScalar(1); dm.updateMatrix(); iPapel.setMatrixAt(j, dm.matrix);
  dm.position.set(x + gP / 2, y, z); dm.updateMatrix(); iFilt.setMatrixAt(j, dm.matrix);
}
const XC = 0.78, YMAG = [0.645, 0.73, 0.815, 0.9];
{ const o = new THREE.Object3D();
  TABG.forEach(([y, z], k) => { o.position.set(-gF / 2, y, z); o.updateMatrix(); tPapel.setMatrixAt(k, o.matrix); o.position.set(gP / 2, y, z); o.updateMatrix(); tFilt.setMatrixAt(k, o.matrix); }); }
tab.updateMatrix();
const NO_TAB = new THREE.Vector3(0, 0.194, 0).applyMatrix4(tab.matrix); // lugar da principal: em cima das duas de cima
const XN = 0.465; // centro da gilza no bico: a boca encosta à câmara (x 0.04)
// migalhas a cair no bunker
const NP = 90;
const mig = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.012, 0), mTab, NP); mig.frustumCulled = false; mq.add(mig);
const sem = Array.from({ length: NP }, () => ({ f: rnd(), x: (rnd() - 0.5) * 0.26, z: (rnd() - 0.5) * 0.22, s: 0.7 + rnd() * 0.7, w: rnd() * 6 }));
// encaixe da gilza principal na máquina: boca virada para o bico (-x)
const encaixe = new THREE.Object3D(); encaixe.scale.setScalar(S); mq.add(encaixe);
// etiquetas dos passos: ponto 3D -> rótulo HTML
const ETQ = [['Бункер', [0.2, 1.37, ZF]], ['Шнек', [0.03, 0.74, ZF + 0.06]], ['Магазин гільз', [1.2, 0.98, ZF]], ['Поршень · носик', [-0.3, 0.42, ZF + 0.06]], ['Лоток', [1.36, 0.22, TZ]]];
const LIM = [0, 0.3, 0.45, 0.58, 0.8];

/* ---- linha do tempo da máquina: p = 0..1 ao longo da secção ---- */
function linha(p) {
  const fill = seg(p, 0.6, 0.79);
  const nivelT = seg(p, 0.02, 0.28) * (1 - 0.25 * seg(p, 0.3, 0.8));
  let x = XC, y = YMAG[0], z = ZF, rz = 0;
  if (p >= 0.45) y = lerp(YMAG[0], 0.5, seg(p, 0.45, 0.51));
  if (p >= 0.51) x = lerp(XC, XN, seg(p, 0.51, 0.58));
  if (p >= 0.8) x = lerp(XN, NO_TAB.x, seg(p, 0.8, 0.86));
  if (p >= 0.86) { const d = seg(p, 0.86, 0.95); y = lerp(0.5, NO_TAB.y, d); z = lerp(ZF, NO_TAB.z, d); rz = 0.1 * d; }
  const pis = p > 0.58 && p < 0.8 ? (0.5 - 0.5 * Math.cos(((p - 0.58) / 0.22) * Math.PI * 10)) * 0.07 : 0;
  const desce = seg(p, 0.5, 0.58) * 0.085;
  let k = 0; LIM.forEach((v, i) => { if (p >= v) k = i; });
  return { fill, nivelT, x, y, z, rz, pis, desce, k, n: 1247 + (p > 0.9 ? 1 : 0) };
}

/* ---- coreografia livre da gilza ---- */
const POSE = {
  d: {
    heroi: { x: 0.74, y: 0.42, l: 0.40, rz: 28, f: 0, o: 1 },
    yak: { x: 0.7, y: 0.36, l: 0.3, rz: 0, f: 1, o: 1 },
    sai: { x: 0.5, y: 0.6, l: 0.55, rz: -6, f: 1, o: 1 },
    fora: { x: 1.2, y: 0.25, l: 0.4, rz: 80, f: 1, o: 0 },
    fim: { x: 0.76, y: 0.52, l: 0.36, rz: 74, f: 1, o: 1, el: 'kontakt' },
    maq: { x: 0.63, y: 0.5, w: 0.5, ry: -0.6, gira: 0.5 },
  },
  m: {
    heroi: { x: 0.55, y: 0.3, l: 0.7, rz: 30, f: 0, o: 1 },
    yak: { x: 0.6, y: 0.3, l: 0.4, rz: 0, f: 1, o: 1 },
    sai: { x: 0.5, y: 0.5, l: 0.8, rz: -6, f: 1, o: 1 },
    fora: { x: 1.3, y: 0.2, l: 0.6, rz: 80, f: 1, o: 0 },
    fim: { x: 0.5, y: 0.2, l: 0.62, rz: -10, f: 1, o: 1, el: 'kontakt' },
    maq: { x: 0.53, y: 0.37, w: 0.84, ry: -0.42, gira: 0.32 },
  },
};
let K = [], W = 0, H = 0, mob = false, els = {}, yT = 0, yH = 1, cT = 0;
function medir() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (w !== W || Math.abs(h - H) > 100) {
    W = w; H = h; mob = W <= 720;
    renderer.setPixelRatio(Math.min(devicePixelRatio, mob ? 1.75 : 2));
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
  }
  const vh = innerHeight, P = POSE[mob ? 'm' : 'd'];
  const yak = document.getElementById('yak'), cat = document.getElementById('mashyny'), rod = document.getElementById('kontakt');
  els = { kontakt: rod };
  yT = yak.offsetTop; yH = yak.offsetHeight - vh; cT = cat.offsetTop;
  const rT = rod.offsetTop;
  // order on the page: hero -> catalogue -> videos -> machine -> contact
  K = [
    [0, P.heroi, 0],
    [cT + vh * 0.4, P.fora, 0],
    [yT - vh * 0.6, P.fora, 0],
    [yT, P.yak, 1],
    [yT + yH, P.yak, 0],
    [rT - vh * 0.15, P.fim, 1],
    [1e7, P.fim, 0],
  ];
}

const atual = { x: 0.74, y: 0.42, l: 0.4, rz: 28, f: 0, o: 0, vol: 0, w: 0, p: 0 };
function alvo() {
  const y = scrollY;
  let i = 0; while (i < K.length - 2 && y >= K[i + 1][0]) i++;
  const [ya, A] = K[i], [yb, B, volta] = K[i + 1];
  const t = ease(cl((y - ya) / (yb - ya)));
  const yA = A.el ? (els[A.el].offsetTop - y) / innerHeight + A.y : A.y;
  const yB = B.el ? (els[B.el].offsetTop - y) / innerHeight + B.y : B.y;
  let voltas = 0; for (let j = 1; j <= i; j++) voltas += K[j][2] ? 1 : 0;
  const arco = volta ? Math.sin(t * Math.PI) : 0;
  const vh = innerHeight;
  // peso do encaixe na máquina: entra ao chegar à secção, sai quando o catálogo chega
  const w = Math.min(cl((y - (yT - vh * 0.75)) / (vh * 0.75 + yH * 0.06)), cl((yT + yH + vh * 0.3 - y) / (vh * 0.3)));
  return {
    x: lerp(A.x, B.x, t) + arco * (mob ? 0.18 : 0.12), y: lerp(yA, yB, t) - arco * 0.08,
    l: lerp(A.l, B.l, t) * (1 + arco * 0.12), rz: lerp(A.rz, B.rz, t), f: lerp(A.f, B.f, t), o: lerp(A.o, B.o, t),
    vol: (voltas + (volta ? t : 0)) * Math.PI * 2, w: ease(w), p: (y - yT) / yH,
  };
}

const vPass = new THREE.Vector3(), vB = new THREE.Vector3(), qB = new THREE.Quaternion(), sB = new THREE.Vector3(), eul = new THREE.Euler(), v3 = new THREE.Vector3();
let giro = 0, ultY = scrollY, rato = { x: 0, y: 0 }, ratoA = { x: 0, y: 0 }, etqK = -1, etqX = 0, etqY = 0, etqO = '';
let t0 = performance.now(), vivo = true;
function quadro(now) {
  if (!vivo) return;
  requestAnimationFrame(quadro);
  const dt = Math.min(0.05, (now - t0) / 1000); t0 = now;
  const a = alvo();
  const k = calmo ? 1 : 1 - Math.exp(-dt * 7);
  for (const p of ['x', 'y', 'l', 'rz', 'o', 'vol', 'w']) atual[p] += (a[p] - atual[p]) * k;
  atual.p += (a.p - atual.p) * (calmo ? 1 : 1 - Math.exp(-dt * 9));
  atual.f += (a.f - atual.f) * (calmo ? 1 : 1 - Math.exp(-dt * 5));
  const p = atual.p, vh = innerHeight;
  const ent = ease(cl((p * yH + vh) / vh)), sai = (scrollY - (yT + yH)) / vh;
  const maqVis = ent > 0.001 && sai < 1.3;
  const op = Math.round(cl(lerp(atual.o, 1, maqVis ? atual.w : 0)) * 100) / 100;
  if (canvas._op !== op) { canvas.style.opacity = op; canvas._op = op; }
  if (op < 0.01) return;

  const y = scrollY, dy = y - ultY; ultY = y;
  if (!calmo) giro += dt * 0.55 + dy * 0.004;
  ratoA.x += (rato.x - ratoA.x) * k; ratoA.y += (rato.y - ratoA.y) * k;

  const vhW = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360), vwW = vhW * camera.aspect;
  const larg = mob ? W : Math.min(W, H * 1.7), pxU = H / vhW;
  const P = POSE[mob ? 'm' : 'd'];

  // máquina: entra de baixo, roda devagar com o scroll, sobe com a página no fim da secção
  maq.visible = maqVis;
  let L = null;
  if (maq.visible) {
    const M = P.maq;
    maq.scale.setScalar(((M.w * larg) / pxU / 1.95) * (0.85 + 0.15 * ent));
    const my = M.y + (1 - ent) * 0.7 - Math.max(0, sai);
    maq.position.set((M.x - 0.5) * vwW, (0.5 - my) * vhW, 0);
    maq.rotation.set(0.16 + ratoA.y * 0.1, M.ry + cl(p) * M.gira + ratoA.x * 0.25, 0);
    L = linha(cl(p));
    nivel(L.nivelT);
    shnek.rotation.y = -p * 60;
    pistao.position.x = -0.27 + L.pis;
    ecra(L.n);
    for (let j = 0; j < nMag; j++) gilzaEm(j, XC, YMAG[j + 1] - L.desce, ZF);
    iPapel.instanceMatrix.needsUpdate = true; iFilt.instanceMatrix.needsUpdate = true;
    const despeja = p > 0 && p < 0.3 && !calmo;
    mig.visible = despeja;
    if (despeja) {
      const tt = now / 1000, topo = BK.y + BK.h * 0.92 * L.nivelT;
      for (let j = 0; j < NP; j++) {
        const s = sem[j], u = (s.f + tt * 0.7 * s.s) % 1;
        const hs = (BK.rb + (BK.rt - BK.rb) * 0.92 * L.nivelT) * 0.707 * 0.8, e = lerp(1.4, hs / 0.13, u);
        dm.position.set(BK.x + s.x * e, lerp(1.75, topo, u), BK.z + s.z * e);
        dm.rotation.set(s.w + tt * 3, s.w * 2 + tt * 2, 0);
        dm.scale.setScalar(u > 0.96 ? 0 : s.s); dm.updateMatrix(); mig.setMatrixAt(j, dm.matrix);
      }
      mig.instanceMatrix.needsUpdate = true;
    }
    encaixe.position.set(L.x, L.y, L.z); encaixe.rotation.set(0, Math.PI, L.rz);
    // ponto de passagem fora da máquina: à direita do magazine (entrada) ou acima/à frente do tabuleiro (saída)
    vPass.set(L.x + 1.5, L.y, L.z);
  }

  // gilza: pose livre misturada com o encaixe na máquina
  const esc = (atual.l * larg) / pxU;
  pivo.position.set((atual.x - 0.5) * vwW, (0.5 - atual.y) * vhW + (calmo ? 0 : Math.sin(now / 1400) * 0.03), 0);
  pivo.scale.setScalar(esc);
  eul.set(ratoA.y * 0.25 + 0.12, (mob ? -0.18 : -0.38) + ratoA.x * 0.35 + atual.vol, (atual.rz * Math.PI) / 180);
  pivo.quaternion.setFromEuler(eul);
  const w = maq.visible ? atual.w : 0;
  if (w > 0.001) {
    // duas etapas: livre -> ponto de passagem (já alinhada e à escala), depois a direito até ao encaixe
    maq.updateMatrixWorld(true);
    encaixe.matrixWorld.decompose(vB, qB, sB);
    mq.localToWorld(vPass);
    const w1 = ease(cl(w / 0.6)), w2 = ease(cl((w - 0.6) / 0.4));
    pivo.position.lerp(vPass, w1).lerp(vB, w2);
    pivo.quaternion.slerp(qB, w1); pivo.scale.setScalar(lerp(esc, sB.x, w1));
  }
  eixo.rotation.x = giro * (1 - w);
  const f = lerp(atual.f, L ? L.fill : 0, w);
  uFill.value = f * 1.02;
  frente.position.x = X0 + Math.max(0.004, f) * PL - 0.002;
  frente.visible = f > 0.01;

  // rótulo do passo ativo, preso ao ponto 3D
  const mostra = L && p > -0.02 && p < 1.0 && ent > 0.9;
  if (mostra) {
    if (L.k !== etqK) { etqK = L.k; etq3d.lastChild.textContent = ETQ[L.k][0]; etq3d._w = etq3d.offsetWidth; }
    v3.set(...ETQ[L.k][1]); mq.localToWorld(v3); v3.project(camera);
    const px = Math.min(W - (etq3d._w || 120) - 6, Math.round(((v3.x + 1) / 2) * W)), py = Math.round(((1 - v3.y) / 2) * H);
    if (px !== etqX || py !== etqY) { etqX = px; etqY = py; etq3d.style.transform = `translate(${px - 5}px,${py - 5}px)`; }
  }
  const o = mostra ? '1' : '0';
  if (o !== etqO) { etqO = o; etq3d.style.opacity = o; }
  renderer.render(scene, camera);
}

let ok = false;
function arranca() {
  medir();
  const a = alvo(); Object.assign(atual, a, { o: 0 });
  canvas.style.transition = 'none';
  requestAnimationFrame((n) => { t0 = n; quadro(n); });
  ok = true;
}
addEventListener('resize', () => ok && medir());
addEventListener('load', () => ok && medir());
new ResizeObserver(() => ok && medir()).observe(document.body);
document.addEventListener('visibilitychange', () => { vivo = !document.hidden; if (vivo) requestAnimationFrame((n) => { t0 = n; quadro(n); }); });
if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', (e) => { rato.x = e.clientX / innerWidth - 0.5; rato.y = e.clientY / innerHeight - 0.5; }, { passive: true });
document.fonts.ready.then(arranca);
