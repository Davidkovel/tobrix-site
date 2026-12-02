/* TOBRIX — um só laço rAF: lê o scroll, escreve só o que muda. */
(() => {
  const doc = document.documentElement;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const suave = (t) => t * t * (3 - 2 * t);

  /* ---- a assinatura: a gilza que percorre a página ---- */
  const obj = document.querySelector('[data-objeto]');
  const etapas = [...document.querySelectorAll('[data-etapa]')];
  let vw = 0, vh = 0, ow = 0, oh = 0, ancoras = [], telemovel = false, zapA = 1e9, matA = 1e9;

  function medir() {
    vw = innerWidth; vh = innerHeight;
    telemovel = vw <= 820;
    ow = obj.offsetWidth; oh = obj.offsetHeight;
    ancoras = etapas.map((el, i) => {
      const top = el.getBoundingClientRect().top + scrollY;
      return {
        a: i === 0 ? 0 : top - vh * 0.35,
        e: parseFloat(el.dataset.etapa),
        x: parseFloat(el.dataset.x), y: parseFloat(el.dataset.y), s: parseFloat(el.dataset.s),
      };
    });
    const zt = document.getElementById('zapaika') || document.getElementById('video'), mt = document.getElementById('materialy') || document.getElementById('kontakt');
    zapA = zt ? zt.getBoundingClientRect().top + scrollY : 1e9;
    matA = mt ? mt.getBoundingClientRect().top + scrollY : 1e9;
    ultimo = '';
  }

  let ultimo = '', etqAtual = '';
  const etqEl = obj.querySelector('[data-etq]');
  const filtros = [...obj.querySelectorAll('.o-f')];
  const semObj = [...document.querySelectorAll('[data-sem-obj]')];
  function pintar() {
    const y = scrollY;
    let i = 0;
    while (i < ancoras.length - 1 && y >= ancoras[i + 1].a) i++;
    const A = ancoras[i], B = ancoras[i + 1] || A;
    const t = B === A ? 0 : cl((y - A.a) / (B.a - A.a));
    const s = A.e + (B.e - A.e) * t;
    const m = suave(cl((t - 0.4) / 0.6));
    // herói: grande ao lado do título; depois vive na pista da direita
    const pista = telemovel ? 64 : 150;
    // herói limpo (vídeo + título ao centro): a gílza já espera na pista e só aparece ao sair do herói
    const h0 = { x: (doc.clientWidth - pista / 2) / vw, y: 0.46, s: 1 };
    const k = i === 0 ? suave(cl(t / 0.8)) : 1;
    const x = h0.x;
    const yy = h0.y + (0.46 - h0.y) * k, sc = h0.s + (1 - h0.s) * k;
    const nomes = ['Гільза', 'Набивання', 'Набивання', 'Пакування', 'Запайка', 'Плівка і стрічка'];
    const etq = nomes[Math.min(nomes.length - 1, Math.round(s < 1.75 ? Math.floor(s + 0.2) : s < 2.5 ? 3 : s < 3.6 ? 4 : 5))];
    if (etq !== etqAtual) { etqAtual = etq; etqEl.textContent = etq; }

    // ciclo contínuo: cada ~85% de ecrã uma gílza enche-se de tabaco e cai no maço; no fim o maço fecha (filme, selagem, fita)
    // enchimento contínuo até à secção «Запайка» (5 gílzas), aí filme + selagem a brilhar, em «Матеріали» a fita
    const fimEnc = zapA - vh * 0.55, P = Math.max(vh * 0.5, (fimEnc - vh * 0.6) / 7);
    const cc = Math.min(6.999, Math.max(0, (y - vh * 0.6) / P)), kc = Math.floor(cc), f = cc - kc;
    const fs = cl((y - fimEnc) / Math.max(1, (matA - vh * 0.4) - fimEnc));
    const fp = y > fimEnc ? 1 : 0;
    const fita = cl((y - (matA - vh * 0.4)) / (vh * 0.9));
    const fx = (p, a, b) => cl((p - a) / (b - a));
    const cheias = Math.min(10, Math.round((kc + (f > 0.92 ? 1 : 0)) * 10 / 7));
    const v = {
      ox: (x * vw - ow / 2).toFixed(1) + 'px',
      oy: (yy * vh - oh / 2).toFixed(1) + 'px',
      os: (sc * (telemovel ? 0.38 : 0.74)).toFixed(3),
      fill: (fp > 0 ? 1 : fx(f, 0.03, 0.8)).toFixed(3),
      entra: (fp > 0 ? 1 : suave(fx(f, 0.8, 0.95))).toFixed(3),
      caixa: '1',
      tubo: (fp > 0 ? 0 : (kc === 0 ? 1 : fx(f, 0, 0.03)) * (1 - fx(f, 0.94, 0.995))).toFixed(3),
      filme: fx(fs, 0, 0.3).toFixed(3),
      calor: (fx(fs, 0.25, 0.5) * (1 - 0.65 * fx(fs, 0.85, 1)) * (fita > 0 ? 1 - 0.7 * fita : 1)).toFixed(3),
      fita: fita.toFixed(3),
      etq: (k > 0.9 ? 1 : 0).toString(),
      vis: (suave(cl((y / vh - 0.45) / 0.35)) * (semObj.some((s) => { const r = s.getBoundingClientRect(); return r.top < vh * 0.8 && r.bottom > vh * 0.2; }) ? 0 : 1)).toFixed(3),
      cheias: String(fp > 0 ? 10 : cheias),
      feitas: String(kc + (f > 0.92 ? 1 : 0)),
    };
    doc.style.setProperty('--hq', cl(y / (vh * 0.7)).toFixed(3));
    doc.classList.toggle('passou', y > vh * 0.6);
    const chave = Object.values(v).join();
    if (chave === ultimo) return;
    ultimo = chave;
    for (const n in v) obj.style.setProperty('--' + n, v[n]);
    filtros.forEach((c, i) => c.classList.toggle('on', i < +v.cheias * 2));
    doc.style.setProperty('--prog', (y / Math.max(1, doc.scrollHeight - vh)).toFixed(4));
  }

  /* ---- barra de contacto (telemóvel) ---- */

  let pedidoQuadro = false;
  function quadro() { pedidoQuadro = false; pintar(); }
  addEventListener('scroll', () => { if (!pedidoQuadro) { pedidoQuadro = true; requestAnimationFrame(quadro); } }, { passive: true });
  let rz;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { medir(); pintar(); }, 120); });
  addEventListener('load', () => { medir(); pintar(); });
  medir(); pintar();
  const heroi = document.querySelector('.heroi');
  // заставка 3D (html.i3d) сама каже, коли закінчилась; без неї — коротка заставка-текст
  const vivo = () => heroi && heroi.classList.add('vivo');
  if (doc.classList.contains('i3d')) addEventListener('intro:fim', vivo, { once: true });
  else {
    setTimeout(vivo, calmo ? 0 : 1250);
    if (!calmo) setTimeout(() => document.querySelector('[data-intro]')?.remove(), 2400);
  }

  /* ---- entradas e números ---- */
  const fmt = (n, casas) => (casas ? n.toFixed(casas).replace('.', ',') : Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '));
  function contar(el) {
    const fim = parseFloat(el.dataset.conta), casas = +el.dataset.casas || 0;
    if (calmo) { el.textContent = fmt(fim, casas); return; }
    const t0 = performance.now(), dur = 1400;
    const passo = (agora) => {
      const p = cl((agora - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(fim * e, casas);
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }
  const io = new IntersectionObserver((es) => {
    for (const e of es) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('vis');
      e.target.querySelectorAll('[data-conta]').forEach(contar);
      if (e.target.matches('[data-conta]')) contar(e.target);
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('[data-entra], .cartao .num b[data-conta]').forEach((el) => io.observe(el));

  /* ---- carrossel: arrasto, setas, teclado, contador ---- */
  document.querySelectorAll('[data-carrossel]').forEach((c) => {
    const pista = c.querySelector('[data-pista]'), n = c.querySelector('[data-n]');
    const cartoes = [...pista.children], total = String(cartoes.length).padStart(2, '0');
    const passo = () => cartoes[0].offsetWidth + (parseFloat(getComputedStyle(pista).columnGap) || 0);
    const pos = (i) => Math.min(pista.scrollWidth - pista.clientWidth, cartoes[i].offsetLeft - cartoes[0].offsetLeft);
    const barra = c.querySelector('[data-prog-car]');
    const fim = () => pista.scrollWidth - pista.clientWidth;
    const indice = () => { if (pista.scrollLeft >= fim() - 4) return cartoes.length - 1; let m = 0; cartoes.forEach((_, i) => { if (Math.abs(pos(i) - pista.scrollLeft) < Math.abs(pos(m) - pista.scrollLeft)) m = i; }); return m; };
    let alvoI = null, animId = 0;
    const anima = (alvo) => {
      cancelAnimationFrame(animId);
      const de = pista.scrollLeft, t0 = performance.now(), dur = calmo ? 1 : 480;
      pista.style.scrollSnapType = 'none';
      const passoA = (t) => {
        const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        pista.scrollLeft = de + (alvo - de) * e;
        if (p < 1) animId = requestAnimationFrame(passoA); else { pista.style.scrollSnapType = ''; alvoI = null; }
      };
      animId = requestAnimationFrame(passoA);
    };
    const ir = (d) => {
      let i = (alvoI ?? indice()) + d;
      const agora = alvoI == null ? pista.scrollLeft : pos(alvoI);
      while (i > 0 && i < cartoes.length - 1 && Math.abs(pos(i) - agora) < 4) i += d;
      i = Math.max(0, Math.min(cartoes.length - 1, i)); alvoI = i; anima(pos(i));
    };
    c.querySelector('[data-ant]').onclick = () => ir(-1);
    c.querySelector('[data-seg]').onclick = () => ir(1);
    pista.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); ir(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); ir(-1); } });
    let atual = -1;
    pista.addEventListener('scroll', () => {
      const i = indice();
      const max = pista.scrollWidth - pista.clientWidth;
      if (barra) barra.style.transform = 'scaleX(' + (max > 0 ? (1 / cartoes.length) + (1 - 1 / cartoes.length) * pista.scrollLeft / max : 1).toFixed(4) + ')';
      if (i !== atual) { atual = i; n.textContent = String(i + 1).padStart(2, '0') + ' / ' + total; }
    }, { passive: true });
    let x0 = 0, s0 = 0, arr = false;
    pista.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      arr = true; x0 = e.clientX; s0 = pista.scrollLeft; pista.classList.add('arrasta'); pista.setPointerCapture(e.pointerId);
    });
    pista.addEventListener('pointermove', (e) => { if (arr) pista.scrollLeft = s0 - (e.clientX - x0); });
    const solta = (e) => {
      if (!arr) return;
      arr = false; pista.classList.remove('arrasta');
      const d = e.clientX - x0, p = passo();
      const alvo = Math.round((s0 - d) / p + (Math.abs(d) > 40 ? -Math.sign(d) * 0.3 : 0)) * p;
      anima(Math.max(0, Math.min(fim(), alvo)));
    };
    pista.addEventListener('pointerup', solta); pista.addEventListener('pointercancel', solta);
  });


  /* ---- vídeos em telemóveis: o do centro toca ---- */
  const tels = document.querySelector('[data-tels]');
  if (tels) {
    const fs = [...tels.querySelectorAll('.tel')], n = fs.length, tn = tels.querySelector('[data-tn]');
    let at = 0, visivel = false;
    const por = () => {
      const w = fs[0].offsetWidth, estreito = innerWidth <= 820;
      fs.forEach((f, i) => {
        let d = i - at; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
        const a = Math.abs(d);
        f.style.transform = `translateX(${d * w * (estreito ? 0.9 : 0.8)}px) scale(${a ? 0.82 : 1}) rotateY(${d * -14}deg)`;
        f.style.zIndex = 10 - a; f.style.opacity = a > 2 ? 0 : 1;
        f.classList.toggle('ativo', a === 0);
        const v = f.querySelector('video');
        if (a === 0 && visivel) { if (!v.getAttribute('src')) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
      });
      tn.textContent = String(at + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
    };
    const ir = (d) => { at = (at + d + n) % n; por(); };
    tels.querySelector('[data-tant]').onclick = () => ir(-1);
    tels.querySelector('[data-tseg]').onclick = () => ir(1);
    fs.forEach((f, i) => f.addEventListener('click', (e) => { if (i !== at) { e.preventDefault(); at = i; por(); } }));
    let x0 = null;
    tels.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    tels.addEventListener('touchend', (e) => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 40) ir(d < 0 ? 1 : -1); x0 = null; });
    new IntersectionObserver(([e]) => { visivel = e.isIntersecting; por(); }, { threshold: 0.35 }).observe(tels);
    addEventListener('resize', por);
    por();
  }

  /* ---- copiar o número ---- */
  document.querySelectorAll('[data-copia]').forEach((b) => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copia); b.textContent = 'Скопійовано ✓'; }
    catch (e) { b.textContent = b.dataset.copia; }
    setTimeout(() => { b.textContent = 'Скопіювати номер'; }, 2200);
  }));

  /* esconder a doca fixa quando o botão do bloco de preço está à vista (não duplicar) */
  const rd = document.querySelector('.rod-doca');
  if (rd && 'IntersectionObserver' in window) new IntersectionObserver((e) => doc.classList.toggle('ve-rod', e[0].isIntersecting || e[0].boundingClientRect.top < 0)).observe(rd);
})();
