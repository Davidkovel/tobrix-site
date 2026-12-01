/* Пачка, що збирається по ходу сторінки. Один цикл rAF, без зміни розмітки під час скролу. */
(function () {
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setTimeout(() => document.querySelector(".heroi")?.classList.add("vivo"), 600);
  const fonte = document.querySelector('[data-objeto] .obj-svg');
  const cenas = [...document.querySelectorAll('[data-cena]')];
  if (!fonte || !cenas.length) return;
  const cl = (v) => Math.max(0, Math.min(1, v));
  const suave = (t) => t * t * (3 - 2 * t);
  const faixa = (p, a, b) => cl((p - a) / (b - a));
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 20 фільтрів зверху пачки: два ряди по 10
  function fileiras() {
    const ns = 'http://www.w3.org/2000/svg';
    const g = document.createElementNS(ns, 'g');
    g.setAttribute('class', 'o-fileiras');
    for (let r = 0; r < 2; r++) for (let i = 0; i < 10; i++) {
      const c = document.createElementNS(ns, 'circle');
      c.setAttribute('cx', (50 + i * 15 + (r ? 7.5 : 0)).toFixed(1));
      c.setAttribute('cy', r ? 196 : 182);
      c.setAttribute('r', '7.2');
      c.setAttribute('fill', 'url(#cortica)');
      c.setAttribute('stroke', '#a46b31');
      c.setAttribute('stroke-width', '.8');
      g.appendChild(c);
    }
    return g;
  }

  // кожна сцена отримує власну копію малюнка з унікальними id
  const objs = cenas.map((cena, n) => {
    const svg = fonte.cloneNode(true);
    const suf = '-c' + n;
    svg.querySelectorAll('[id]').forEach((e) => { e.id += suf; });
    svg.querySelectorAll('*').forEach((e) => {
      for (const a of ['fill', 'clip-path', 'stroke']) {
        const v = e.getAttribute(a);
        if (v && v.includes('url(#')) e.setAttribute(a, v.replace(/url\(#([^)]+)\)/, `url(#$1${suf})`));
      }
    });
    const fil = fileiras();
    fil.querySelectorAll('circle').forEach((c) => c.setAttribute('fill', `url(#cortica${suf})`));
    svg.insertBefore(fil, svg.querySelector('.o-frente'));
    const alvo = cena.querySelector('.cena-obj');
    alvo.appendChild(svg);
    return alvo;
  });

  const doca = document.querySelector('.doca-tel');
  let apanhou = false;

  // стан пачки для кожної сцени (p — 0..1 прогрес сцени)
  const estados = [
    (p) => ({ fill: suave(faixa(p, 0.12, 0.78)), entra: 0, caixa: 0, tubo: 1, fil: 0, filme: 0, calor: 0, fita: 0 }),
    (p) => ({ fill: 1, entra: suave(faixa(p, 0.2, 0.62)), caixa: faixa(p, 0.08, 0.4), tubo: 1 - faixa(p, 0.55, 0.72), fil: suave(faixa(p, 0.58, 0.85)), filme: 0, calor: 0, fita: 0 }),
    (p) => ({ fill: 1, entra: 1, caixa: 1, tubo: 0, fil: 1, filme: faixa(p, 0.1, 0.5), calor: faixa(p, 0.48, 0.72) * (1 - 0.75 * faixa(p, 0.8, 0.95)), fita: 0 }),
    (p) => ({ fill: 1, entra: 1, caixa: 1, tubo: 0, fil: 1, filme: 1, calor: 0.25 * (1 - faixa(p, 0, 0.2)), fita: suave(faixa(p, 0.08, 0.42)) }),
  ];

  let pedido = false;
  function pintar() {
    pedido = false;
    const vh = innerHeight, vw = innerWidth;
    cenas.forEach((cena, n) => {
      const r = cena.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      const p = cl(-r.top / Math.max(1, r.height - vh));
      const st = estados[Math.min(n, estados.length - 1)](p);
      const o = objs[n];
      for (const k in st) o.style.setProperty('--' + k, st[k].toFixed(3));
      // підпис: з'являється на початку, тримається, зникає наприкінці
      const lo = faixa(p, 0.02, 0.16) * (1 - faixa(p, 0.84, 0.98));
      cena.style.setProperty('--lo', lo.toFixed(3));
      // поява / вихід об'єкта
      let vy = (1 - suave(faixa(p, 0, 0.14))) * vh * 0.35, vx = 0, vs = 0.85 + 0.15 * suave(faixa(p, 0, 0.14));
      const ultima = n === cenas.length - 1;
      if (ultima && doca) {
        // фінал: пачка летить на кнопку дзвінка
        const f = suave(faixa(p, 0.55, 0.92));
        const d = doca.getBoundingClientRect(), b = o.getBoundingClientRect();
        const cx = b.left + b.width / 2 - (parseFloat(o.style.getPropertyValue('--vx')) || 0);
        const cy = b.top + b.height / 2 - (parseFloat(o.style.getPropertyValue('--vy')) || 0);
        vx = (d.left + d.width / 2 - cx) * f;
        vy += (d.top + d.height / 2 - cy) * f;
        vs *= 1 - 0.86 * f;
        o.style.opacity = (1 - faixa(p, 0.9, 0.97)).toFixed(3);
        if (p > 0.93 && !apanhou) { apanhou = true; doca.classList.remove('apanha'); void doca.offsetWidth; doca.classList.add('apanha'); }
        if (p < 0.85) apanhou = false;
      } else {
        vy -= suave(faixa(p, 0.86, 1)) * vh * 0.3;
        o.style.opacity = (1 - faixa(p, 0.9, 1)).toFixed(3);
      }
      o.style.setProperty('--vx', vx.toFixed(1) + 'px');
      o.style.setProperty('--vy', vy.toFixed(1) + 'px');
      o.style.setProperty('--vs', vs.toFixed(3));
      cena.querySelectorAll('.cena-passos i').forEach((i, k) => i.classList.toggle('on', k <= n));
    });
  }
  const pede = () => { if (!pedido) { pedido = true; requestAnimationFrame(pintar); } };
  if (!calmo) { addEventListener('scroll', pede, { passive: true }); addEventListener('resize', pede); }
  pintar();
  if (calmo) objs.forEach((o, n) => { const st = estados[n](1); for (const k in st) o.style.setProperty('--' + k, st[k]); });
})();
