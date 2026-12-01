/* Заставка 3D: сигарети падають, тютюн розсипається, потім тютюн злітає вихором
   і заповнює гільзи, вони стають у ряд — і відкривається сайт. Three.js r170, ~3 с, пропуск кліком. */
const intro = document.querySelector('[data-intro]');
const fim = (() => {
  let feito = false;
  return (rapido) => {
    if (feito) return; feito = true;
    if (!intro) { dispatchEvent(new Event('intro:fim')); return; }
    intro.classList.add('nome', 'sai');
    if (rapido) intro.style.animationDuration = '.35s';
    setTimeout(() => dispatchEvent(new Event('intro:fim')), rapido ? 150 : 250);
    setTimeout(() => intro.remove(), rapido ? 450 : 800);
  };
})();

// якщо Three не завантажився вчасно — сайт не чекає
const sos = setTimeout(() => fim(true), 2200);

(async () => {
  if (!intro) return fim(true);
  let THREE;
  try { THREE = await import('https://unpkg.com/three@0.170.0/build/three.module.min.js'); }
  catch (e) { return fim(true); }
  clearTimeout(sos);

  const telemovel = innerWidth <= 820;
  const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, telemovel ? 1.6 : 2));
  r.setSize(innerWidth, innerHeight);
  r.setClearColor(0x0e0b09, 1);
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  intro.prepend(r.domElement);

  const cena = new THREE.Scene();
  cena.fog = new THREE.Fog(0x0e0b09, 7, 13);
  const cam = new THREE.PerspectiveCamera(telemovel ? 46 : 32, innerWidth / innerHeight, 0.05, 40);
  const camA = telemovel ? new THREE.Vector3(0, 4.4, 5.6) : new THREE.Vector3(0, 3.1, 4.6);
  const camB = telemovel ? new THREE.Vector3(0, 2.6, 4.4) : new THREE.Vector3(0, 1.75, 3.5);
  const olhar = new THREE.Vector3(0, 0.35, 0);
  cam.position.copy(camA); cam.lookAt(olhar);

  cena.add(new THREE.HemisphereLight(0xfff1dc, 0x1a120a, 0.55));
  const sol = new THREE.DirectionalLight(0xffe2b8, 2.6);
  sol.position.set(2.5, 5, 2.5); sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 12 });
  sol.shadow.radius = 4;
  cena.add(sol);
  const contra = new THREE.DirectionalLight(0xd49a52, 1.4);
  contra.position.set(-3, 2, -3); cena.add(contra);

  const chao = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.45 }));
  chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.add(chao);
  // ponto de luz quente no chão
  const brilho = new THREE.Mesh(new THREE.CircleGeometry(2.6, 48), new THREE.MeshBasicMaterial({ color: 0x2a1c10, transparent: true, opacity: 0.55 }));
  brilho.rotation.x = -Math.PI / 2; brilho.position.y = 0.001; cena.add(brilho);

  // textura da cortiça (filtro)
  const tx = document.createElement('canvas'); tx.width = 128; tx.height = 128;
  const g = tx.getContext('2d'); g.fillStyle = '#c98a45'; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 420; i++) { g.fillStyle = ['#9c6229', '#a86d32', '#e0a868', '#b87a3a'][i % 4]; g.globalAlpha = 0.7; g.beginPath(); g.arc(Math.random() * 128, Math.random() * 128, Math.random() * 2.2 + 0.4, 0, 7); g.fill(); }
  const cortica = new THREE.CanvasTexture(tx); cortica.colorSpace = THREE.SRGBColorSpace; cortica.wrapS = cortica.wrapT = THREE.RepeatWrapping; cortica.repeat.set(2, 1);

  const R = 0.055, L = 1.0, LF = 0.24, LP = L - LF;
  const matPapel = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.5, side: THREE.DoubleSide, transparent: true, opacity: 0.62, depthWrite: false });
  const matFiltro = new THREE.MeshStandardMaterial({ map: cortica, roughness: 0.8 });
  const matTabaco = new THREE.MeshStandardMaterial({ color: 0x8a5528, roughness: 0.9 });
  const geoPapel = new THREE.CylinderGeometry(R, R, LP, 28, 1, true);
  const geoFiltro = new THREE.CylinderGeometry(R, R, LF, 28);
  const geoNucleo = new THREE.CylinderGeometry(R * 0.93, R * 0.93, 1, 18);
  const geoAnel = new THREE.CylinderGeometry(R * 1.01, R * 1.01, 0.012, 28, 1, true);
  const matAnel = new THREE.MeshStandardMaterial({ color: 0xe9c48f, roughness: 0.4, metalness: 0.3 });

  const N = 7, cigs = [];
  for (let i = 0; i < N; i++) {
    const grp = new THREE.Group();
    const papel = new THREE.Mesh(geoPapel, matPapel); papel.position.y = -L / 2 + LF + LP / 2; papel.castShadow = true;
    const filtro = new THREE.Mesh(geoFiltro, matFiltro); filtro.position.y = -L / 2 + LF / 2; filtro.castShadow = true;
    const anel = new THREE.Mesh(geoAnel, matAnel); anel.position.y = -L / 2 + LF;
    const nucleo = new THREE.Mesh(geoNucleo, matTabaco);
    grp.add(papel, filtro, anel, nucleo);
    const c = {
      grp, nucleo, fill: 1, caiu: false, tCaiu: 0,
      p: new THREE.Vector3((i - 3) * 0.55 + (Math.random() - 0.5) * 0.3, 2.6 + Math.random() * 1.4, (Math.random() - 0.5) * 1.2),
      v: new THREE.Vector3((Math.random() - 0.5) * 0.6, 0, (Math.random() - 0.5) * 0.4),
      q: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.PI / 2 + (Math.random() - 0.5) * 0.9)),
      w: new THREE.Vector3((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 9),
      atraso: i * 0.07 + Math.random() * 0.08,
      recebe: 0, total: 0,
    };
    grp.position.copy(c.p); grp.quaternion.copy(c.q);
    cena.add(grp); cigs.push(c);
  }
  const pousar = (c) => {
    // deitada no chão, a rolar devagar
    const e = new THREE.Euler(0, Math.random() * Math.PI * 2, Math.PI / 2);
    c.qChao = new THREE.Quaternion().setFromEuler(e);
  };
  const ponta = (c, alvo) => alvo.set(0, L / 2, 0).applyQuaternion(c.grp.quaternion).add(c.grp.position);
  const eixo = (c, alvo) => alvo.set(0, 1, 0).applyQuaternion(c.grp.quaternion);

  // тютюн: дрібні пластинки
  const M = telemovel ? 900 : 1600;
  const geoFolha = new THREE.BoxGeometry(1, 1, 1);
  const matFolha = new THREE.MeshStandardMaterial({ roughness: 0.95 });
  const folhas = new THREE.InstancedMesh(geoFolha, matFolha, M);
  folhas.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const cores = [0x6b4421, 0x8f5c2c, 0x4a2c13, 0x7a4e24, 0xa26a33].map((h) => new THREE.Color(h));
  const P = [];
  for (let k = 0; k < M; k++) {
    folhas.setColorAt(k, cores[k % cores.length]);
    P.push({ dono: k % N, vivo: false, p: new THREE.Vector3(), v: new THREE.Vector3(), rot: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
      wr: (Math.random() - 0.5) * 14, s: new THREE.Vector3(0.022 + Math.random() * 0.02, 0.004 + Math.random() * 0.004, 0.014 + Math.random() * 0.016),
      voa: 0, t0: 0, de: new THREE.Vector3(), ctl: new THREE.Vector3(), chegou: false });
    cigs[k % N].total++;
  }
  folhas.count = M;
  cena.add(folhas);
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), zero = new THREE.Vector3(0, 0, 0), tmp = new THREE.Vector3(), dir = new THREE.Vector3();
  const escondido = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let k = 0; k < M; k++) folhas.setMatrixAt(k, escondido);

  const T_LEVANTA = 1.25, T_ENCHE = 1.4, T_NOME = 2.35, T_SAI = 2.85;
  const alvoCig = (i) => new THREE.Vector3((i - (N - 1) / 2) * (telemovel ? 0.2 : 0.22), L / 2 + 0.002, 0.35);
  const qPe = new THREE.Quaternion();

  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const cl = (v) => Math.max(0, Math.min(1, v));
  let t0 = performance.now(), ant = t0, acabou = false, nome = false;

  const saltar = () => { acabou = true; fim(true); };
  addEventListener('pointerdown', saltar, { once: true });
  addEventListener('keydown', saltar, { once: true });
  addEventListener('wheel', saltar, { once: true, passive: true });
  addEventListener('touchmove', saltar, { once: true, passive: true });

  addEventListener('resize', () => { r.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); });

  function quadro(agora) {
    if (acabou) { r.dispose(); return; }
    const t = (agora - t0) / 1000;
    const dt = Math.min(0.033, (agora - ant) / 1000); ant = agora;

    // сигарети
    cigs.forEach((c, i) => {
      if (t < T_LEVANTA) {
        if (t < c.atraso) return;
        if (!c.caiu) {
          c.v.y -= 9.8 * dt; c.p.addScaledVector(c.v, dt);
          const dq = new THREE.Quaternion().setFromEuler(new THREE.Euler(c.w.x * dt, c.w.y * dt, c.w.z * dt));
          c.q.multiply(dq);
          if (c.p.y <= R + 0.002) {
            c.p.y = R; c.caiu = true; c.tCaiu = t; pousar(c);
            // тютюн вилітає з відкритого кінця
            ponta(c, tmp); eixo(c, dir); dir.y = Math.abs(dir.y) * 0.2; dir.normalize();
            let n = 0;
            for (const f of P) {
              if (f.dono !== i || f.vivo) continue;
              f.vivo = true; f.p.copy(tmp).addScalar((Math.random() - 0.5) * 0.04); f.p.y = Math.max(f.p.y, 0.06);
              const sp = 1.2 + Math.random() * 2.2;
              f.v.set(dir.x * sp + (Math.random() - 0.5) * 1.6, 0.8 + Math.random() * 2.2, dir.z * sp + (Math.random() - 0.5) * 1.6);
              n++;
            }
          }
        } else {
          // відскок і заспокоєння
          c.q.slerp(c.qChao, 1 - Math.pow(0.0005, dt));
          c.v.multiplyScalar(Math.pow(0.05, dt)); c.v.y = 0; c.p.addScaledVector(c.v, dt);
          c.fill = Math.max(0.12, 1 - (t - c.tCaiu) / 0.35);
        }
      } else {
        // встають у ряд фільтром донизу
        if (!c.qIni) { c.qIni = c.q.clone(); c.pIni = c.p.clone(); }
        const k = ease(cl((t - T_LEVANTA - i * 0.03) / 0.65));
        const a = alvoCig(i);
        c.p.lerpVectors(c.pIni, a, k); c.p.y += Math.sin(k * Math.PI) * 0.35;
        c.q.slerpQuaternions(c.qIni, qPe, k);
        c.fill = 0.12 + 0.88 * (c.total ? c.recebe / c.total : 1);
      }
      c.grp.position.copy(c.p); c.grp.quaternion.copy(c.q);
      const h = LP * cl(c.fill);
      c.nucleo.scale.set(1, Math.max(0.001, h), 1);
      c.nucleo.position.y = -L / 2 + LF + h / 2;
    });

    // тютюн
    for (let k = 0; k < M; k++) {
      const f = P[k];
      if (!f.vivo || f.chegou) continue;
      if (t >= T_ENCHE && !f.voa) {
        f.voa = 1; f.t0 = T_ENCHE + (k / M) * 0.75 + Math.random() * 0.12; f.de.copy(f.p);
      }
      if (f.voa && t >= f.t0) {
        const a = alvoCig(f.dono); const topo = tmp.set(a.x, L + 0.02, a.z);
        const u = cl((t - f.t0) / 0.55), e = u * u * (3 - 2 * u);
        f.ctl.set((f.de.x + topo.x) / 2 + Math.sin(k) * 0.5, 1.6 + (k % 7) * 0.08, (f.de.z + topo.z) / 2 + Math.cos(k) * 0.5);
        const a1 = 1 - e;
        f.p.set(a1 * a1 * f.de.x + 2 * a1 * e * f.ctl.x + e * e * topo.x, a1 * a1 * f.de.y + 2 * a1 * e * f.ctl.y + e * e * topo.y, a1 * a1 * f.de.z + 2 * a1 * e * f.ctl.z + e * e * topo.z);
        f.rot.x += f.wr * dt; f.rot.z += f.wr * dt;
        if (u >= 1) { f.chegou = true; cigs[f.dono].recebe++; folhas.setMatrixAt(k, escondido); continue; }
      } else if (!f.voa) {
        f.v.y -= 9.8 * dt; f.p.addScaledVector(f.v, dt);
        if (f.p.y <= f.s.y) { f.p.y = f.s.y; f.v.y *= -0.22; f.v.x *= 0.62; f.v.z *= 0.62; f.wr *= 0.5; }
        else { f.rot.x += f.wr * dt; f.rot.y += f.wr * 0.5 * dt; }
        if (f.p.y <= f.s.y + 0.001) { f.v.x *= Math.pow(0.02, dt); f.v.z *= Math.pow(0.02, dt); f.rot.x *= 0.9; f.rot.z *= 0.9; }
      }
      qq.setFromEuler(f.rot);
      m4.compose(f.p, qq, f.s);
      folhas.setMatrixAt(k, m4);
    }
    folhas.instanceMatrix.needsUpdate = true;

    // камера повільно наближається
    const kc = ease(cl((t - 0.9) / 2.0));
    cam.position.lerpVectors(camA, camB, kc);
    cam.lookAt(olhar);

    r.render(cena, cam);

    if (t >= T_NOME && !nome) { nome = true; intro.classList.add('nome'); }
    if (t >= T_SAI) { acabou = true; fim(false); setTimeout(() => r.dispose(), 900); return; }
    requestAnimationFrame(quadro);
  }
  intro.classList.add('pronto');
  requestAnimationFrame((a) => { t0 = a; ant = a; quadro(a); });
})();
