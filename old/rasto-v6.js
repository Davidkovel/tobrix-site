/* Слід за гільзою (як кільватер яхти): крихти тютюну лишаються на сторінці й відпливають угору,
   гільза хитається від швидкості прокрутки, лічильник «набито N гільз». */
(function () {
  const cv = document.querySelector('[data-rasto]');
  const obj = document.querySelector('[data-objeto]');
  const cont = document.querySelector('[data-contador] b');
  if (!cv || !obj || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = cv.getContext('2d');
  const doc = document.documentElement;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let W = 0, H = 0, left = 0;
  function medir() {
    const r = cv.getBoundingClientRect();
    W = r.width; H = r.height; left = r.left;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  medir(); addEventListener('resize', medir);

  const cores = ['#6b4421', '#8f5c2c', '#a26a33', '#4a2c13', '#c98a45'];
  const migalhas = [];
  let yAnt = scrollY, vel = 0, rot = 0, ativo = false, ultimoN = -1;

  function quadro(agora) {
    const y = scrollY, dy = y - yAnt; yAnt = y;
    vel += (dy - vel) * 0.25;
    rot += (Math.max(-3, Math.min(3, vel * 0.12)) - rot) * 0.08;
    obj.style.setProperty('--orot', rot.toFixed(2) + 'deg');

    const vis = parseFloat(getComputedStyle(obj).opacity) || 0;
    const r = obj.getBoundingClientRect();
    const os = obj.style;
    const fill = parseFloat(os.getPropertyValue('--fill')) || 0;
    const entra = parseFloat(os.getPropertyValue('--entra')) || 0;
    const tubo = parseFloat(os.getPropertyValue('--tubo')) || 0;
    // boca da gílza (topo aberto) no ecrã: no viewBox y = 30 - 130·(1 - entra)
    const sx = r.left + r.width / 2 - left;
    const sy = r.top + r.height * ((30 - 130 * (1 - entra)) / 380);
    const aEncher = vis > 0.3 && tubo > 0.5 && fill > 0.02 && fill < 0.99 && entra < 0.05;
    const n = aEncher ? Math.min(9, 1 + Math.abs(dy) * 0.4) : 0;
    for (let i = 0; i < n; i++) {
      migalhas.push({ x: sx + (Math.random() - 0.5) * 46, y: sy - 40 - Math.random() * 140, vx: 0, vy: 1 + Math.random() * 2,
        s: 1.2 + Math.random() * 2, c: cores[(Math.random() * cores.length) | 0], rot: Math.random() * 3, alvo: sy });
    }
    ctx.clearRect(0, 0, W, H);
    for (let i = migalhas.length - 1; i >= 0; i--) {
      const m = migalhas[i];
      m.vy += 0.35; m.x += (sx - m.x) * 0.09; m.y += m.vy; m.rot += 0.2;
      if (m.y >= m.alvo - 2 || migalhas.length > 400) { migalhas.splice(i, 1); continue; }
      ctx.globalAlpha = 0.95;
      ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.rot); ctx.fillStyle = m.c; ctx.fillRect(-m.s, -m.s * 0.35, m.s * 2, m.s * 0.7); ctx.restore();
    }
    ctx.globalAlpha = 1;

    const prog = parseFloat(doc.style.getPropertyValue('--prog')) || 0;
    doc.style.setProperty('--cvis', vis > 0.5 ? '1' : '0');
    doc.style.setProperty('--esteira', Math.max(0, Math.round(r.top + r.height * 0.12)) + 'px');
    if (r.width) doc.style.setProperty('--esteira-x', Math.round(r.left + r.width / 2) + 'px');
    if (cont) {
      const N = parseInt(obj.style.getPropertyValue('--feitas')) || 0;
      if (N !== ultimoN) { ultimoN = N; cont.textContent = N.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
    }
    if (migalhas.length || Math.abs(rot) > 0.05 || Math.abs(dy) > 0) requestAnimationFrame(quadro);
    else ativo = false;
  }
  const acorda = () => { if (!ativo) { ativo = true; yAnt = scrollY; requestAnimationFrame(quadro); } };
  addEventListener('scroll', acorda, { passive: true });
  acorda();
})();
