/* TOBRIX — um só laço rAF: lê o scroll, escreve só o que muda. */
(() => {
  const doc = document.documentElement;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const suave = (t) => t * t * (3 - 2 * t);

  /* ---- a assinatura: a gilza que percorre a página ---- */
  const obj = document.querySelector('[data-objeto]');
  const etapas = [...document.querySelectorAll('[data-etapa]')];
  let vw = 0, vh = 0, ow = 0, oh = 0, ancoras = [], telemovel = false;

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
    ultimo = '';
  }

  let ultimo = '';
  function pintar() {
    const y = scrollY;
    let i = 0;
    while (i < ancoras.length - 1 && y >= ancoras[i + 1].a) i++;
    const A = ancoras[i], B = ancoras[i + 1] || A;
    const t = B === A ? 0 : cl((y - A.a) / (B.a - A.a));
    const s = A.e + (B.e - A.e) * t;
    const m = suave(cl((t - 0.4) / 0.6));
    let x = A.x + (B.x - A.x) * m, yy = A.y + (B.y - A.y) * m, sc = A.s + (B.s - A.s) * m;
    if (telemovel) { x = 0.86; yy = 0.66; sc = i === 0 && t < 0.4 ? 1.5 : 1; }

    const v = {
      ox: (x * vw - ow / 2).toFixed(1) + 'px',
      oy: (yy * vh - oh / 2).toFixed(1) + 'px',
      os: sc.toFixed(3),
      fill: cl((s - 0.12) / 0.88).toFixed(3),
      entra: suave(cl((s - 1.6) / 0.4)).toFixed(3),
      caixa: cl((s - 1.45) / 0.35).toFixed(3),
      tubo: (1 - cl((s - 2.0) / 0.25)).toFixed(3),
      filme: cl((s - 2.05) / 0.75).toFixed(3),
      calor: (cl((s - 2.85) / 0.3) * (1 - 0.7 * cl((s - 3.45) / 0.4))).toFixed(3),
      fita: cl((s - 3.75) / 0.6).toFixed(3),
    };
    const chave = Object.values(v).join();
    if (chave === ultimo) return;
    ultimo = chave;
    for (const k in v) obj.style.setProperty('--' + k, v[k]);
  }

  /* ---- barra de contacto (telemóvel) ---- */
  const barra = document.querySelector('[data-barra]');
  const pedido = document.getElementById('pedido');
  let barraOn = null;
  function barraTel() {
    const r = pedido.getBoundingClientRect();
    const on = scrollY > vh * 0.7 && r.top > vh * 0.9;
    if (on !== barraOn) { barraOn = on; barra.classList.toggle('on', on); }
  }

  let pedidoQuadro = false;
  function quadro() { pedidoQuadro = false; pintar(); if (telemovel) barraTel(); }
  addEventListener('scroll', () => { if (!pedidoQuadro) { pedidoQuadro = true; requestAnimationFrame(quadro); } }, { passive: true });
  let rz;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { medir(); pintar(); }, 120); });
  addEventListener('load', () => { medir(); pintar(); });
  medir(); pintar();
  if (!calmo) {
    obj.classList.add('abre');
    setTimeout(() => obj.classList.remove('abre'), 1400);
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
    const passo = () => cartoes[0].offsetWidth + 28;
    const ir = (d) => pista.scrollBy({ left: d * passo(), behavior: calmo ? 'auto' : 'smooth' });
    c.querySelector('[data-ant]').onclick = () => ir(-1);
    c.querySelector('[data-seg]').onclick = () => ir(1);
    pista.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); ir(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); ir(-1); } });
    let atual = -1;
    pista.addEventListener('scroll', () => {
      const i = Math.min(cartoes.length - 1, Math.round(pista.scrollLeft / passo()));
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
      pista.scrollTo({ left: alvo, behavior: calmo ? 'auto' : 'smooth' });
    };
    pista.addEventListener('pointerup', solta); pista.addEventListener('pointercancel', solta);
  });

  /* ---- pedido: a nota regista cada escolha; envio = SMS já escrito ---- */
  const form = document.querySelector('[data-pedido]');
  const nota = (k) => document.querySelector(`[data-nota="${k}"]`);
  const ler = () => ({
    maq: [...form.querySelectorAll('[data-campo="maq"] input:checked')].map((i) => i.value).join(', '),
    vol: (form.querySelector('[data-campo="vol"] input:checked') || {}).value || '',
    nome: form.nome.value.trim(),
    cidade: form.cidade.value.trim(),
  });
  const visto = {};
  form.addEventListener('input', () => {
    const d = ler();
    for (const k in d) {
      const b = nota(k), val = d[k] || '—';
      if (b.textContent === val) continue;
      b.textContent = val;
      b.classList.remove('novo'); void b.offsetWidth; b.classList.add('novo');
      visto[k] = true;
    }
    form.querySelector('[data-erro]').hidden = true;
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = ler();
    if (!d.maq || !d.nome) { form.querySelector('[data-erro]').hidden = false; return; }
    const txt = `Добрий день! Мене звати ${d.nome}${d.cidade ? ', ' + d.cidade : ''}. Цікавить: ${d.maq}${d.vol ? ' (' + d.vol + ')' : ''}. Підкажіть ціну, будь ласка.`;
    location.href = 'sms:+380932651714?&body=' + encodeURIComponent(txt);
  });
})();
