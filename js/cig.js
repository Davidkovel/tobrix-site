/* TOBRIX — a assinatura: uma gilza 3D verdadeira que atravessa a página.
   Herói: gira vazia na diagonal. «Як працює»: dá uma volta, deita-se ao centro e enche-se de tabaco com o scroll.
   Catálogo: o showroom claro sobe por cima dela. Contacto: regressa já cheia e fica de pé ao lado do número.
   Desenha só quando está visível; para quando a aba fica escondida. */
import * as THREE from '../vendor/three.module.min.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';

const canvas = document.querySelector('[data-cig]');
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a, b, t) => a + (b - a) * t;

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { canvas.remove(); throw e; }
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.75;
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
  // impressão TOBRIX junto ao filtro (v pequeno = fundo do canvas)
  g.save(); g.translate(w * 0.26, h * 0.86); g.rotate(-Math.PI / 2);
  g.fillStyle = '#b08a55'; g.font = '600 30px "Inter Tight", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('T O B R I X', 0, 0); g.restore();
});
const cortica = tex(1024, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d39a55'); gr.addColorStop(1, '#c88a45');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5200; i++) {
    const r = rnd() * 2.6 + 0.6; g.fillStyle = rnd() < 0.6 ? `rgba(150,85,30,${0.25 + rnd() * 0.35})` : `rgba(240,200,140,${0.25 + rnd() * 0.3})`;
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, r * 1.5, r, 0, 0, 7); g.fill();
  }
  g.fillStyle = '#e9c98b'; g.fillRect(0, 8, w, 5); g.fillRect(0, 20, w, 2); // filete dourado junto ao papel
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
const R = 0.047, FL = 0.3, PL = 0.7, X0 = -0.5 + FL; // X0 = junção filtro/papel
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
const gil = new THREE.Group();
const geoP = new THREE.CylinderGeometry(R, R, PL, 96, 1, true); geoP.rotateZ(-Math.PI / 2); geoP.translate(X0 + PL / 2, 0, 0);
gil.add(new THREE.Mesh(geoP, comTabaco(new THREE.MeshStandardMaterial({ map: papel, roughness: 0.72, metalness: 0 }), false)));
const geoI = new THREE.CylinderGeometry(R * 0.985, R * 0.985, PL, 64, 1, true); geoI.rotateZ(-Math.PI / 2); geoI.translate(X0 + PL / 2, 0, 0);
gil.add(new THREE.Mesh(geoI, comTabaco(new THREE.MeshStandardMaterial({ map: papel, color: 0xb9b2a6, roughness: 0.9, side: THREE.BackSide }), true)));
const geoF = new THREE.CylinderGeometry(R * 1.004, R * 1.004, FL, 96, 1, false); geoF.rotateZ(-Math.PI / 2); geoF.translate(-0.5 + FL / 2, 0, 0);
const mFim = new THREE.MeshStandardMaterial({ map: fibra, roughness: 0.95 });
gil.add(new THREE.Mesh(geoF, [new THREE.MeshStandardMaterial({ map: cortica, roughness: 0.5, metalness: 0.05 }), mFim, mFim]));
const aro = new THREE.Mesh(new THREE.RingGeometry(R * 0.985, R, 64), new THREE.MeshStandardMaterial({ color: 0xf5f2ec, roughness: 0.7, side: THREE.DoubleSide }));
aro.rotation.y = Math.PI / 2; aro.position.x = 0.5; gil.add(aro);
// frente do tabaco dentro do tubo (só se vê pela boca)
const frente = new THREE.Mesh(new THREE.CircleGeometry(R * 0.98, 48), new THREE.MeshStandardMaterial({ map: tabaco, roughness: 1 }));
frente.rotation.y = Math.PI / 2; gil.add(frente);

/* ---- migalhas de tabaco que entram pela boca enquanto enche ---- */
const N = 140;
const mig = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.011, 0), new THREE.MeshStandardMaterial({ map: tabaco, roughness: 1, color: 0xb07a45 }), N);
mig.frustumCulled = false;
const sem = Array.from({ length: N }, () => ({ f: rnd(), a: rnd() * 6.283, r: 0.04 + rnd() * 0.22, s: 0.6 + rnd() * 0.8, w: rnd() * 6 }));
gil.add(mig);
const dm = new THREE.Object3D();

const eixo = new THREE.Group(); eixo.add(gil);   // gira em torno do próprio eixo
const pivo = new THREE.Group(); pivo.add(eixo);  // posição, inclinação, voltas
scene.add(pivo);

/* ---- coreografia: poses ancoradas às secções ---- */
// x,y: fração do ecrã; l: comprimento (fração da largura útil); rz: inclinação; f: enchimento; o: opacidade; el: y relativo ao topo de um elemento
const POSE = {
  d: {
    heroi: { x: 0.74, y: 0.42, l: 0.40, rz: 28, f: 0, o: 1 },
    yak0: { x: 0.5, y: 0.43, l: 0.62, rz: 0, f: 0, o: 1 },
    yak1: { x: 0.5, y: 0.43, l: 0.62, rz: 0, f: 1, o: 1 },
    sai: { x: 0.5, y: 0.6, l: 0.55, rz: -6, f: 1, o: 1 },
    fora: { x: 1.2, y: 0.25, l: 0.4, rz: 80, f: 1, o: 0 },
    fim: { x: 0.76, y: 0.52, l: 0.36, rz: 74, f: 1, o: 1, el: 'kontakt' },
  },
  m: {
    heroi: { x: 0.55, y: 0.3, l: 0.7, rz: 30, f: 0, o: 1 },
    yak0: { x: 0.5, y: 0.36, l: 0.7, rz: 0, f: 0, o: 1 },
    yak1: { x: 0.5, y: 0.36, l: 0.7, rz: 0, f: 1, o: 1 },
    sai: { x: 0.5, y: 0.5, l: 0.8, rz: -6, f: 1, o: 1 },
    fora: { x: 1.3, y: 0.2, l: 0.6, rz: 80, f: 1, o: 0 },
    fim: { x: 0.5, y: 0.2, l: 0.62, rz: -10, f: 1, o: 1, el: 'kontakt' },
  },
};
let K = [], W = 0, H = 0, mob = false, els = {};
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
  const yT = yak.offsetTop, yH = yak.offsetHeight - vh, cT = cat.offsetTop, rT = rod.offsetTop;
  K = [
    [0, P.heroi, 0],
    [yT, P.yak0, 1],          // 1 = dá uma volta inteira no caminho
    [yT + yH * 0.12, P.yak0, 0],
    [yT + yH * 0.88, P.yak1, 0],
    [cT - vh * 0.1, P.sai, 0],
    [cT + vh * 0.4, P.fora, 0],
    [rT - vh * 0.9, P.fora, 0],
    [rT - vh * 0.15, P.fim, 1],
    [1e7, P.fim, 0],
  ];
}

const atual = { x: 0.74, y: 0.42, l: 0.4, rz: 28, f: 0, o: 0, vol: 0 };
let giro = 0, sy = scrollY, ultY = scrollY, rato = { x: 0, y: 0 }, ratoA = { x: 0, y: 0 };
function alvo() {
  const y = scrollY;
  let i = 0; while (i < K.length - 2 && y >= K[i + 1][0]) i++;
  const [ya, A] = K[i], [yb, B, volta] = K[i + 1];
  const t = ease(cl((y - ya) / (yb - ya)));
  const yA = A.el ? (els[A.el].offsetTop - y) / innerHeight + A.y : A.y;
  const yB = B.el ? (els[B.el].offsetTop - y) / innerHeight + B.y : B.y;
  let voltas = 0; for (let j = 1; j <= i; j++) voltas += K[j][2] ? 1 : 0;
  const arco = volta ? Math.sin(t * Math.PI) : 0; // caminho em arco + volta completa
  return {
    x: lerp(A.x, B.x, t) + arco * (mob ? 0.18 : 0.12), y: lerp(yA, yB, t) - arco * 0.08,
    l: lerp(A.l, B.l, t) * (1 + arco * 0.12), rz: lerp(A.rz, B.rz, t), f: lerp(A.f, B.f, t), o: lerp(A.o, B.o, t),
    vol: (voltas + (volta ? t : 0)) * Math.PI * 2, enche: i >= 2 && i <= 3,
  };
}

let t0 = performance.now(), vivo = true, fps = [];
function quadro(now) {
  if (!vivo) return;
  requestAnimationFrame(quadro);
  const dt = Math.min(0.05, (now - t0) / 1000); t0 = now;
  const a = alvo();
  const k = calmo ? 1 : 1 - Math.exp(-dt * 7);
  for (const p of ['x', 'y', 'l', 'rz', 'o']) atual[p] += (a[p] - atual[p]) * k;
  atual.f += (a.f - atual.f) * (calmo ? 1 : 1 - Math.exp(-dt * 5));
  atual.vol += (a.vol - atual.vol) * k;
  const op = Math.round(cl(atual.o) * 100) / 100;
  if (canvas._op !== op) { canvas.style.opacity = op; canvas._op = op; }
  if (op < 0.01) return; // escondida: não desenha

  const y = scrollY, dy = y - ultY; ultY = y;
  if (!calmo) giro += dt * 0.55 + dy * 0.004;
  ratoA.x += (rato.x - ratoA.x) * k; ratoA.y += (rato.y - ratoA.y) * k;

  const vhW = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360), vwW = vhW * camera.aspect;
  const larg = mob ? W : Math.min(W, H * 1.7);
  const esc = (atual.l * larg) / (H / vhW);
  pivo.position.set((atual.x - 0.5) * vwW, (0.5 - atual.y) * vhW + (calmo ? 0 : Math.sin(now / 1400) * 0.03), 0);
  pivo.scale.setScalar(esc);
  pivo.rotation.set(ratoA.y * 0.25 + 0.12, (mob ? -0.18 : -0.38) + ratoA.x * 0.35 + atual.vol, (atual.rz * Math.PI) / 180);
  eixo.rotation.x = giro;

  uFill.value = atual.f * 1.02;
  frente.position.x = X0 + Math.max(0.004, atual.f) * PL - 0.002;
  frente.visible = atual.f > 0.01;

  // migalhas: correm em espiral para dentro da boca enquanto enche
  const fluxo = a.enche && atual.f < 0.985 ? 1 : 0;
  mig.visible = fluxo > 0 && !calmo;
  if (mig.visible) {
    const tt = now / 1000;
    for (let j = 0; j < N; j++) {
      const s = sem[j], u = (s.f + tt * 0.55 * s.s) % 1, ir = 1 - u;
      const ang = s.a + u * 4;
      dm.position.set(0.5 + ir * (0.08 + s.r * 1.6), Math.cos(ang) * s.r * ir * 0.6, Math.sin(ang) * s.r * ir * 0.6);
      dm.rotation.set(s.w + tt * 3, s.w * 2 + tt * 2, 0);
      dm.scale.setScalar(u > 0.97 ? 0 : 0.6 + s.s * 0.6);
      dm.updateMatrix(); mig.setMatrixAt(j, dm.matrix);
    }
    mig.instanceMatrix.needsUpdate = true;
  }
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
