/* TOBRIX — catálogo, ficha, vídeos, cabeçalho. Sem laço contínuo: só eventos e IntersectionObserver. */
(() => {
  const TEL = '+380932651714';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (n) => n.toLocaleString('uk-UA').replace(/\s/g, ' ');

  // Каталог Олексія, 01–12 (тип, шт/год, ціна $). Фото з цеху: 03, 04, 11.
  const T = {
    nab: 'Набиває готові гільзи тютюном. Тютюн засипається в бункер, машина сама подає гільзу на носик і набиває — оператор лише знімає готові сигарети.',
    ukl: 'Укладає готові сигарети рядами, як у пачці. Ставиться після набивної машини.',
    pak: 'Обгортає пачку плівкою: рулон, подача, обрізка — на одній машині.',
    aks: 'Шнекова система 24 В, два мотори: подрібнює й рівномірно подає тютюн. Підходить до всіх машин.',
  };
  const M = [
    { n: '01', nome: 'Механічна', c: 'nab', v: 8000, p: 8500, vid: 1 },
    { n: '02', nome: 'Механічна', c: 'nab', v: 5000, p: 0 },
    { n: '03', nome: 'Механічна', c: 'nab', v: 8000, p: 4000, real: 1 },
    { n: '04', nome: 'Пневматична', c: 'nab', v: 4000, p: 2670, real: 1 },
    { n: '05', nome: 'Механічна', c: 'nab', v: 3500, p: 1800, vid: 1 },
    { n: '06', nome: 'Пневматична', c: 'nab', v: 3500, p: 2100, vid: 1 },
    { n: '07', nome: 'Пневматична', c: 'nab', v: 1800, p: 1600 },
    { n: '08', nome: '2 ряди', sub: 'конфігурація 10–10 шт', c: 'ukl', v: 500, p: 1900, vid: 1 },
    { n: '09', nome: '3 ряди', sub: 'конфігурація 7–6–7 шт', c: 'ukl', v: 500, p: 1850 },
    { n: '10', nome: '3 ряди', sub: 'конфігурація 7–6–7 шт', c: 'ukl', v: 500, p: 1850 },
    { n: '11', nome: 'Пакувальна', c: 'pak', v: 500, p: 2500, real: 1, vid: 1 },
    { n: '12', nome: 'Бункер-подрібнювач', sub: 'шнек 24 В · два мотори', c: 'aks', v: 0, p: 550 },
  ];
  const preco = (m) => m.p ? `${fmt(m.p)}<small>&nbsp;$</small>` : 'Ціна за дзвінком';
  const play = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';

  /* ---- grelha ---- */
  const grelha = $('[data-grelha]');
  grelha.innerHTML = M.map((m, i) => `
    <button class="m" data-i="${i}" data-c="${m.c}" aria-label="TOBRIX №${m.n}, ${m.nome}: деталі">
      <div class="m-foto${m.real ? ' real' : ''}">
        <img src="img/m/${m.n}-s.webp" srcset="img/m/${m.n}-s.webp 400w, img/m/${m.n}.webp 800w" sizes="(max-width:720px) 46vw, (max-width:1080px) 46vw, 31vw" width="400" height="500" alt="" loading="lazy" decoding="async">
        <span class="m-n">№${m.n}</span>
        ${m.vid ? `<span class="m-video">${play}<span>Відео</span></span>` : ''}
      </div>
      <div class="m-info">
        <h3 class="m-nome">${m.nome}</h3>
        ${m.sub ? `<p class="m-sub">${m.sub}</p>` : ''}
        ${m.v ? `<p class="m-vel">${fmt(m.v)} шт/год</p>` : ''}
        <p class="m-preco${m.p ? '' : ' q'}">${preco(m)}</p>
      </div>
      <span class="m-ver">Деталі й замовлення <svg viewBox="0 0 24 24"><use href="#i-seta"/></svg></span>
    </button>`).join('');
  const cards = $$('.m', grelha);

  /* ---- entradas ---- */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const col = el.classList.contains('m') ? [...el.parentNode.children].filter((c) => !c.classList.contains('fora')).indexOf(el) % (innerWidth > 1080 ? 3 : 2) : 0;
    el.style.transitionDelay = col * 90 + 'ms';
    el.classList.add('in'); io.unobserve(el);
    setTimeout(() => (el.style.transitionDelay = ''), 1400);
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-entra]').concat(cards).forEach((el) => io.observe(el));

  /* ---- filtros ---- */
  const fbtn = $$('[data-filtros] button');
  fbtn.forEach((b) => b.addEventListener('click', () => {
    fbtn.forEach((x) => x.setAttribute('aria-selected', x === b));
    const f = b.dataset.f;
    cards.forEach((c) => {
      const ok = f === '*' || c.dataset.c === f;
      c.classList.toggle('fora', !ok);
      if (ok && !calmo) { c.classList.remove('in'); requestAnimationFrame(() => requestAnimationFrame(() => io.observe(c))); }
    });
    const cat = $('#mashyny');
    if (cat.getBoundingClientRect().top < -40) grelha.scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'start' });
  }));

  /* ---- ficha ---- */
  const fi = $('[data-ficha]'), fm = $('[data-fmedia]'), fimg = $('[data-fimg]'), fvid = $('[data-fvid]'), fplay = $('[data-fplay]');
  let atual = -1, voltarA = null;
  function mostra(i, dir = 0) {
    const vis = cards.filter((c) => !c.classList.contains('fora')).map((c) => +c.dataset.i);
    const lista = vis.includes(i) ? vis : M.map((_, k) => k);
    atual = i; const m = M[i];
    const pinta = () => {
      fm.classList.toggle('real', !!m.real);
      fimg.src = `img/m/${m.n}.webp`; fimg.alt = `TOBRIX №${m.n}: ${m.nome}`;
      fvid.pause(); fvid.hidden = true; fvid.removeAttribute('src'); fimg.hidden = false;
      fplay.hidden = !m.vid;
      $('[data-fn]').textContent = `TOBRIX · №${m.n}`;
      $('[data-fnome]').textContent = m.nome;
      $('[data-fsub]').textContent = m.sub || { nab: 'Машина для набивання гільз', ukl: 'Укладання в пачку', pak: 'Пакування в плівку', aks: 'Аксесуар до машин' }[m.c];
      $('[data-fvel]').hidden = !m.v; $('[data-fv]').textContent = m.v ? fmt(m.v) : '';
      $('[data-fp]').innerHTML = m.p ? `${fmt(m.p)} $` : 'за дзвінком';
      $('[data-ftxt]').textContent = T[m.c];
      const k = lista.indexOf(i);
      $('[data-fpos]').textContent = `${k + 1} / ${lista.length}`;
      fi.dataset.ant = lista[(k - 1 + lista.length) % lista.length];
      fi.dataset.seg = lista[(k + 1) % lista.length];
    };
    if (dir && !calmo) {
      fm.style.setProperty('--dx', dir * -40 + 'px'); fm.classList.add('troca');
      setTimeout(() => { pinta(); fm.style.setProperty('--dx', dir * 40 + 'px');
        fimg.decode().catch(() => {}).then(() => requestAnimationFrame(() => fm.classList.remove('troca'))); }, 220);
    } else pinta();
    history.replaceState(null, '', '#m' + m.n);
  }
  function abre(i) {
    voltarA = document.activeElement;
    mostra(i);
    document.documentElement.classList.add('ficha-on');
    fi.showModal();
    $('[data-doca]').classList.add('fora');
  }
  function fecha() {
    fvid.pause();
    fi.close();
  }
  fi.addEventListener('close', () => {
    document.documentElement.classList.remove('ficha-on');
    history.replaceState(null, '', location.pathname + location.search);
    if (voltarA) voltarA.focus({ preventScroll: true });
    doca();
  });
  grelha.addEventListener('click', (e) => { const c = e.target.closest('.m'); if (c) abre(+c.dataset.i); });
  $('[data-ffecha]').addEventListener('click', fecha);
  fi.addEventListener('click', (e) => { if (e.target === fi) fecha(); });
  $('[data-fant]', fi).addEventListener('click', () => mostra(+fi.dataset.ant, -1));
  $('[data-fseg]', fi).addEventListener('click', () => mostra(+fi.dataset.seg, 1));
  fi.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') mostra(+fi.dataset.seg, 1);
    if (e.key === 'ArrowLeft') mostra(+fi.dataset.ant, -1);
  });
  fplay.addEventListener('click', () => {
    const m = M[atual];
    fvid.poster = `video/tov/${m.n}.webp`; fvid.src = `video/tov/${m.n}.mp4`;
    fvid.hidden = false; fimg.hidden = true; fplay.hidden = true; fvid.play().catch(() => {});
  });
  // arrastar: para os lados troca de máquina; no telemóvel, puxar a folha para baixo fecha-a
  let x0 = 0, y0 = 0, ar = 0, eixo = '';
  fi.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; eixo = ''; ar = $('.f-corpo').scrollTop; }, { passive: true });
  fi.addEventListener('touchmove', (e) => {
    const dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0;
    if (!eixo && Math.hypot(dx, dy) > 10) eixo = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (eixo === 'y' && ar <= 0 && dy > 0 && innerWidth <= 720) { fi.classList.add('puxa'); fi.style.transform = `translateY(${dy}px)`; }
  }, { passive: true });
  fi.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    fi.classList.remove('puxa'); fi.style.transform = '';
    if (eixo === 'x' && Math.abs(dx) > 60 && e.target.closest('.f-media')) mostra(+(dx < 0 ? fi.dataset.seg : fi.dataset.ant), dx < 0 ? 1 : -1);
    if (eixo === 'y' && ar <= 0 && dy > 120 && innerWidth <= 720) fecha();
  });
  const h = location.hash.match(/^#m(\d\d)$/);
  if (h) { const i = M.findIndex((m) => m.n === h[1]); if (i >= 0) addEventListener('load', () => abre(i)); }

  /* ---- vídeos ---- */
  const VID = ['01', '05', '06', '08', '11'];
  const fita = $('[data-fita]');
  fita.innerHTML = VID.map((n) => { const m = M.find((x) => x.n === n);
    return `<figure class="v"><div class="v-ecra"><video muted loop playsinline preload="none" poster="video/tov/${n}.webp" data-src="video/tov/${n}.mp4"></video></div>
      <figcaption><span>№${n} · ${m.nome.toLowerCase()}${m.v ? ' · ' + fmt(m.v) + ' шт/год' : ''}</span><button data-abre="${M.indexOf(m)}">Деталі →</button></figcaption></figure>`; }).join('');
  fita.addEventListener('click', (e) => { const b = e.target.closest('[data-abre]'); if (b) abre(+b.dataset.abre); });
  const vio = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting && e.intersectionRatio > 0.55) { if (!v.src) v.src = v.dataset.src; if (!calmo) v.play().catch(() => {}); }
    else v.pause();
  }), { threshold: [0, 0.55, 1] });
  $$('video', fita).forEach((v) => vio.observe(v));
  const passo = () => ($('.v', fita).offsetWidth + 20);
  $('[data-fant]:not(.ficha *)')?.addEventListener('click', () => fita.scrollBy({ left: -passo(), behavior: 'smooth' }));
  $('[data-fseg]:not(.ficha *)')?.addEventListener('click', () => fita.scrollBy({ left: passo(), behavior: 'smooth' }));

  // vídeo do herói: pausa fora de vista (bateria do iPhone)
  const hv = $('.heroi video');
  new IntersectionObserver(([e]) => { if (e.isIntersecting) hv.play().catch(() => {}); else hv.pause(); }).observe(hv);

  /* ---- passos «як працює»: acendem conforme o scroll (lido 1x por frame só quando há scroll) ---- */
  const yak = $('#yak'), passos = $$('[data-passos] li');
  const docaEl = $('[data-doca]'), rod = $('#kontakt'), base = $('.rod-base');
  let baseT = 0, sobeAnt = -1;
  let yakT = 0, yakH = 1, rodT = 0, vh = innerHeight, pedido = false, rolou = null;
  function medir() { vh = innerHeight; yakT = yak.offsetTop; yakH = yak.offsetHeight - vh; rodT = rod.offsetTop; baseT = base.getBoundingClientRect().top + scrollY - 14; }
  function sobe() { const v = Math.max(0, Math.round(vh - (baseT - scrollY))); if (v !== sobeAnt) { sobeAnt = v; docaEl.style.setProperty('--sobe', v); } }
  function doca() { sobe(); docaEl.classList.toggle('fora', fi.open || menuAberto || !rolou || (innerWidth <= 720 && scrollY + vh > rodT + vh * 0.35)); }
  function quadro() {
    pedido = false;
    const y = scrollY, p = (y - yakT) / yakH;
    // mesmos limites que a máquina 3D (js/cig.js): bunker, shnek, gilza, porshen, lotok
    let k = 0; [0, 0.3, 0.45, 0.58, 0.8].forEach((v, i) => { if (p >= v) k = i; });
    passos.forEach((li, i) => { li.classList.toggle('on', i < k); li.classList.toggle('ativo', i === k); });
    const r = y > vh * 0.6; if (r !== rolou) { rolou = r; document.body.classList.toggle('rolou', r); }
    doca();
  }

  /* ---- menu de ecrã inteiro (telemóvel) ---- */
  const menu = $('[data-menu]'), mb = $('[data-menu-botao]');
  let menuAberto = false;
  $('[data-menu-lista]').innerHTML = M.map((m, i) => `<button data-i="${i}" style="transition-delay:${60 + i * 30}ms"><img src="img/m/${m.n}-s.webp" alt="" width="52" height="52" loading="lazy"><span>${m.nome}<small>№${m.n}${m.v ? ' · ' + fmt(m.v) + ' шт/год' : ''}</small></span><em>${m.p ? fmt(m.p) + ' $' : 'дзвінок'}</em></button>`).join('');
  function menuSet(v) {
    menuAberto = v; mb.setAttribute('aria-expanded', v);
    document.documentElement.classList.toggle('menu-on', v);
    if (v) { menu.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('aberto'))); }
    else { menu.classList.remove('aberto'); setTimeout(() => { if (!menuAberto) menu.hidden = true; }, calmo ? 0 : 500); }
    doca();
  }
  mb.addEventListener('click', () => menuSet(!menuAberto));
  menu.addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]'); if (b) { menuSet(false); abre(+b.dataset.i); return; }
    if (e.target.closest('a')) menuSet(false);
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuAberto) menuSet(false); });
  addEventListener('scroll', () => { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }, { passive: true });
  addEventListener('resize', () => { medir(); quadro(); });
  addEventListener('load', () => { medir(); quadro(); });
  medir(); quadro();

  $$('[data-topo-link]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: calmo ? 'auto' : 'smooth' }); }));
  // Підбір: повзунок за швидкістю → найдешевша набивна машина, що її тягне
  (() => {
    const r = $('[data-pick-r]'); if (!r) return;
    const nab = M.map((m, i) => ({ ...m, i })).filter((m) => m.c === 'nab');
    const V = [...new Set(nab.map((m) => m.v))].sort((a, b) => a - b);
    const escolhe = (v) => nab.filter((m) => m.v >= v && m.p).sort((a, b) => a.p - b.p || a.v - b.v)[0];
    const out = $('[data-pick-n]'), img = $('[data-pick-img]'), esc = $('[data-pick-esc]');
    r.max = V.length - 1;
    esc.innerHTML = V.map((v, k) => `<button type="button" data-k="${k}">${fmt(v)}</button>`).join('');
    let atual = null, cont = 0;
    function conta(de, para) {
      if (calmo) { out.textContent = fmt(para); return; }
      const t0 = performance.now(), id = ++cont;
      const f = (t) => { if (id !== cont) return; const k = Math.min(1, (t - t0) / 500), e = 1 - Math.pow(1 - k, 4);
        out.textContent = fmt(Math.round((de + (para - de) * e) / 50) * 50); if (k < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }
    function poe(k, ini) {
      const v = V[k], m = escolhe(v);
      r.value = k; r.style.setProperty('--p', (k / (V.length - 1)) * 100 + '%');
      $$('button', esc).forEach((b, j) => b.classList.toggle('on', j === k));
      ini ? (out.textContent = fmt(v)) : conta(Number(out.textContent.replace(/\D/g, '')) || v, v);
      $('[data-pick-nome]').textContent = `№${m.n} · ${m.nome}`;
      $('[data-pick-info]').textContent = `${fmt(m.v)} шт/год · ${fmt(m.p)} $`;
      if (atual !== m.n) {
        atual = m.n; const src = `img/m/${m.n}.webp`;
        if (ini) img.src = src;
        else { img.classList.add('troca'); setTimeout(() => { img.src = src; img.decode().catch(() => {}).then(() => img.classList.remove('troca')); }, 200); }
      }
      $('[data-pick-m]').dataset.i = m.i;
    }
    r.addEventListener('input', () => poe(+r.value));
    esc.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) poe(+b.dataset.k); });
    $('[data-pick-m]').addEventListener('click', (e) => abre(+e.currentTarget.dataset.i));
    poe(Math.max(0, V.indexOf(3500)), true);
  })();
})();
