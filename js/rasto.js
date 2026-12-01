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
    rot += (Math.max(-9, Math.min(9, vel * 0.35)) - rot) * 0.12;
    obj.style.setProperty('--orot', rot.toFixed(2) + 'deg');

    const vis = parseFloat(getComputedStyle(obj).opacity) || 0;
    const r = obj.getBoundingClientRect();
    // точка, звідки сиплеться: верх гільзи (поки вона гільза) або верх пачки
    const caixa = parseFloat(obj.style.getPropertyValue('--caixa')) || 0;
    const sx = r.left + r.width / 2 - left;
    const sy = r.top + r.height * (caixa > 0.5 ? 0.4 : 0.09);
    const n = Math.min(14, Math.abs(dy) * 0.35) * vis;
    for (let i = 0; i < n; i++) {
      migalhas.push({ x: sx + (Math.random() - 0.5) * 6, y: sy + y + (Math.random() - 0.5) * Math.abs(dy), vx: (Math.random() - 0.5) * 0.35,
        s: 0.8 + Math.random() * 1.8, c: cores[(Math.random() * cores.length) | 0], t: agora, vida: 1400 + Math.random() * 1200 });
    }
    ctx.clearRect(0, 0, W, H);
    // тонка «піна» сліду над гільзою
    if (vis > 0.05) {
      const g = ctx.createLinearGradient(0, sy - H * 0.45, 0, sy);
      g.addColorStop(0, 'rgba(201,138,69,0)'); g.addColorStop(1, `rgba(201,138,69,${0.35 * vis * Math.min(1, 0.25 + Math.abs(vel) / 30)})`);
      ctx.fillStyle = g; ctx.fillRect(sx - 1, sy - H * 0.45, 2, H * 0.45);
    }
    for (let i = migalhas.length - 1; i >= 0; i--) {
      const m = migalhas[i], idade = (agora - m.t) / m.vida;
      if (idade >= 1) { migalhas.splice(i, 1); continue; }
      m.x += m.vx * (1 + idade * 2);
      const py = m.y - y;
      if (py < -10 || py > H + 10) continue;
      ctx.globalAlpha = (1 - idade) * 0.9;
      ctx.fillStyle = m.c;
      ctx.fillRect(m.x, py, m.s, m.s * 0.7);
    }
    ctx.globalAlpha = 1;

    const prog = parseFloat(doc.style.getPropertyValue('--prog')) || 0;
    doc.style.setProperty('--cvis', vis > 0.5 ? '1' : '0');
    if (cont) {
      const N = Math.round(prog * 9000);
      if (N !== ultimoN) { ultimoN = N; cont.textContent = N.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
    }
    if (migalhas.length || Math.abs(rot) > 0.05 || Math.abs(dy) > 0) requestAnimationFrame(quadro);
    else ativo = false;
  }
  const acorda = () => { if (!ativo) { ativo = true; yAnt = scrollY; requestAnimationFrame(quadro); } };
  addEventListener('scroll', acorda, { passive: true });
  acorda();
})();
