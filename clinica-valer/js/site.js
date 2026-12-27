(() => {
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const raiz = document.documentElement, T = $('#tela'), P = $('#pessoa'), ln = $('#linha'), topo = $('#topo');
const parado = matchMedia('(prefers-reduced-motion:reduce)').matches;
const pc = () => innerWidth >= 900;

/* ---------- abertura: a pessoa cresce ate onde o texto deixa ---------- */
function curva(svg, volta, alto) { const w = svg.clientWidth, h = svg.clientHeight; if (w) svg.firstElementChild.setAttribute('d', `M3 ${h - 6}H${w - volta - 4}Q${w - 4} ${h - 6} ${w - 4} ${h - 6 - volta}V${h - alto}`); }
function mede() {
  const W = T.clientWidth, A = T.clientHeight, s = T.style, larg = W >= 600 && W / A >= 1.12, curto = !larg && A < 640, px = (k, v) => s.setProperty(k, v + 'px'), R = 664 / 1254;
  T.classList.toggle('lado', larg); T.classList.toggle('pilha', !larg);
  const tt = $('.txt').offsetTop; let ph, pt, pl;
  if (larg) {
    const o = document.createRange(); o.selectNodeContents($('h1')); const fim = Math.max(...[...o.getClientRects()].map(r => r.right));
    ph = Math.min(A * .95, W * .62); pt = A - ph * .985; pl = Math.max(W * .545, fim - ph * R * .14); if (pl + ph * R > W - 24) { ph = (W - 24 - pl) / R; pt = A - ph * .985; }
    px('--n0', ph * .84); px('--n2', ph * .985); px('--gx', pl + ph * R + 26); px('--gy', A * .8); $('.quem').style.visibility = pl + ph * R + 190 > W ? 'hidden' : '';
  } else if (W >= 480) { pt = Math.max(84, A * .09); ph = Math.min((tt + 190 - pt), W * .86 / R); pl = (W - ph * R) / 2; px('--n0', tt - pt - 130); px('--n2', tt - pt + 34); }
  else { const e = Math.max(W / 390, Math.min(A / 844, (tt + 200) / 760)), y = curto ? (W < 350 ? -6 : -30) : 0; ph = 624 * e; pt = 128 * e + y; if (pt + ph * .3 > tt - 120) pt = Math.max(58, tt - 120 - ph * .3); pl = W / 2 - 190 * e; px('--n0', tt - pt - (curto ? 74 : 140)); px('--n2', tt - pt + 26); }
  px('--ph', ph); px('--pt', pt); px('--pl', pl);
  // a linha entra pela direita, passa atras dela na altura do ombro e desce pela margem
  const x = margem(), y1 = pt + ph * .33, y2 = larg ? A * .9 : Math.min(pt + ph * .6, tt - 60), xs = pl + ph * R * .22;
  $('#fio path').setAttribute('d', larg ? `M${W + 8} ${y1 - A * .1}C${W * .86} ${y1 - A * .02} ${pl + ph * R * .9} ${y1 + A * .24} ${pl + ph * R * .4} ${y1 + A * .3}S${W * .44} ${y2} ${W * .3} ${y2}H${x + 90}Q${x} ${y2} ${x} ${A + 2}` : `M${W + 8} ${y1 - 30}C${W * .84} ${y1} ${W * .78} ${y2 - 40} ${W * .5} ${y2 - 34}S${x} ${y2 - 40} ${x} ${y2 + 60}V${A + 2}`);
  const w = ln.clientWidth, h = ln.clientHeight; ln.firstElementChild.setAttribute('d', `M3 ${h - 6}H${w - 26}C${w - 8} ${h - 6} ${w - 4} ${h - 16} ${w - 4} ${h - 30}V${h - 46}`);
  curva($('.busca svg'), 22, 46); curva($('#envia svg'), 26, 56);
}

/* ---------- a linha: desce a frase, entra no caminho do exame e desenha cada parte ---------- */
const ORG = { // caixa de 100 x 190, entra e sai pelo meio
  1: ['M50 0C50 30 42 48 43 84S50 146 50 190', 'M60 8C59 38 53 54 54 86S60 142 60 172'],
  2: ['M50 0V24C52 11 64 5 76 9C100 18 100 74 86 103C73 130 44 138 30 124C21 115 10 116 9 129C8 147 26 153 37 160C47 167 50 176 50 190', 'M50 24C57 54 60 84 42 97C36 101 28 100 21 101M74 32C83 56 80 82 67 101'],
  3: ['M50 0V4Q50 13 59 13H76A11 11 0 0 1 76 35H23A11 11 0 0 0 23 57H83A11 11 0 0 1 83 79H18A11 11 0 0 0 18 101H79A11 11 0 0 1 79 123H25A11 11 0 0 0 25 145H41Q50 145 50 154V190', ''],
  4: ['M50 0V16M50 38V78C50 104 44 128 24 129C13 129 9 121 12 113a17 17 0 0 1 0 -19a17 17 0 0 1 0 -19a17 17 0 0 1 0 -19C8 46 6 27 25 25a18 18 0 0 1 17 0a18 18 0 0 1 17 0a18 18 0 0 1 17 0C95 27 93 46 89 56a17 17 0 0 1 0 19a17 17 0 0 1 0 19a17 17 0 0 1 0 19C90 134 66 134 57 145C51 153 50 168 50 190', 'M24 112V52Q24 38 38 38M62 38Q77 38 77 52V110'],
  5: ['M50 0V40C50 64 63 72 60 94C58 112 50 116 50 136', 'M61 36C62 58 73 70 71 92'],
};
const margem = () => { const W = T.clientWidth; return W >= 900 ? Math.max(120, W / 2 - 590) - 60 : W >= 600 ? 30 : 14; };
function fios() {
  const W = T.clientWidth, g = W >= 900, m = W >= 600, x = margem(), P0 = g ? Math.max(120, W / 2 - 590) : m ? 64 : 30, L = g ? 300 : m ? 180 : 92, c = m ? P0 + L / 2 : (P0 + $('.est[data-e="1"] .fala-est').offsetLeft - 12) / 2, k = g ? 2.55 : m ? 1.8 : Math.min(1.04, (c - 18) * 2 / 100);
  const f = $('#frase'); $('.fio path', f).setAttribute('d', `M${x} -2V${f.offsetHeight + 2}`);
  $$('.est').forEach(e => {
    const n = +e.dataset.e, H = e.offsetHeight, s = $('.fio', e), l = s.children[1], o = s.firstElementChild;
    if (!n) { const h = g ? 190 : 100; l.setAttribute('d', `M${x} -2V${H - h}C${x} ${H - h * .35} ${c} ${H - h * .65} ${c} ${H + 2}`); return; }
    const y = n === 1 ? 0 : 14; o.innerHTML = ORG[n].map((d, i) => d && `<path class="f${i + 1}" d="${d}"/>`).join('');
    o.setAttribute('transform', `translate(${c - 50 * k} ${y}) scale(${k})`); [...o.children].forEach(p => p.style.strokeWidth = (p.classList.contains('f2') ? (g ? 1.8 : 1.4) : (g ? 3.4 : 3)) / k);
    if (n < 5) l.setAttribute('d', `${y ? `M${c} -2V${y}` : ''}M${c} ${y + 190 * k}V${H + 2}`); else { l.setAttribute('d', `M${c} -2V${y}`); const b = s.lastElementChild; b.setAttribute('cx', c); b.setAttribute('cy', y + 136 * k + 4); b.setAttribute('r', g ? 9 : 5.5); }
  });
}

/* ---------- a mensagem se escreve com o que a pessoa toca ---------- */
const sel = { exame: [], consulta: [], plano: '', duvida: [], turno: '' };
const junta = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];
const min = s => /^[A-ZÁÉÍÓÚ]{2}|^pH/.test(s) ? s : s[0].toLowerCase() + s.slice(1);
const envia = $('#envia'), conta = $('#pedidos');
function escreve() {
  const it = [...sel.exame.map(min), ...sel.consulta.map(c => 'consulta de ' + min(c))], M = x => `<mark>${x}</mark>`;
  const plano = p => !p ? '' : p === 'Particular' ? ', particular' : /^Cart/.test(p) ? `, com o ${p}` : `, pelo plano ${p}`;
  const monta = f => {
    let t = 'Olá, quero agendar ' + (it.length ? junta(it.map(f)) : 'um atendimento');
    if (sel.plano) t += plano(sel.plano).replace(sel.plano === 'Particular' ? 'particular' : sel.plano, f(sel.plano === 'Particular' ? 'particular' : sel.plano));
    if (sel.turno) t += ', ' + f(sel.turno); t += '.';
    if (sel.duvida.length) t += ' ' + (sel.duvida.length > 1 ? 'Minhas dúvidas: ' : 'Minha dúvida: ') + sel.duvida.map(f).join(' ');
    return t;
  };
  $('#carta').innerHTML = '“' + monta(M) + '”';
  envia.href = 'https://wa.me/5527998983888?text=' + encodeURIComponent(monta(x => x));
  const n = sel.exame.length + sel.consulta.length + (sel.plano ? 1 : 0) + sel.duvida.length + (sel.turno ? 1 : 0);
  $('#limpa').hidden = !n; conta.classList.toggle('tem', !!n); $('span', conta).textContent = pc() ? `Sua mensagem, ${n}` : `Pedido ${n}`; conta.setAttribute('aria-label', `Ver a sua mensagem, com ${n} ${n === 1 ? 'escolha' : 'escolhas'}`);
}
document.addEventListener('click', e => {
  const b = e.target.closest('button[data-tipo]'); if (!b) return;
  const { tipo, nome } = b.dataset, on = b.getAttribute('aria-pressed') !== 'true';
  if (tipo === 'plano' || tipo === 'turno') { $$(`[data-tipo=${tipo}]`).forEach(x => x.setAttribute('aria-pressed', 'false')); sel[tipo] = on ? nome : ''; }
  else sel[tipo] = on ? [...sel[tipo], nome] : sel[tipo].filter(x => x !== nome);
  $$(`[data-tipo=${tipo}]`).forEach(x => { if (x.dataset.nome === nome) x.setAttribute('aria-pressed', on); });
  if (tipo === 'plano') $('#resp').innerHTML = on ? `<b>${nome} entrou na mensagem.</b>${nome === 'Particular' ? 'A equipe passa o valor no agendamento.' : 'A equipe confere a cobertura antes de marcar.'}` : 'Toque no seu para ele entrar na mensagem.';
  escreve();
});
$('#limpa').addEventListener('click', () => { Object.assign(sel, { exame: [], consulta: [], plano: '', duvida: [], turno: '' }); $$('[data-tipo][aria-pressed=true]').forEach(b => b.setAttribute('aria-pressed', 'false')); $('#resp').textContent = 'Toque no seu para ele entrar na mensagem.'; escreve(); });
escreve();

/* ---------- exames: grupos e busca que perdoa erro de escrita ---------- */
const grupos = $$('.grupo'); 
const abreG = (g, v) => { g.classList.toggle('aberto', v); $('h3 button', g).setAttribute('aria-expanded', v); };
grupos.forEach(g => $('h3 button', g).addEventListener('click', () => { abreG(g, !g.classList.contains('aberto')); }));
const limpo = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').trim();
const som = s => limpo(s).replace(/ph(?!m)/g, 'f').replace(/y/g, 'i').replace(/[sc]h/g, 'x').replace(/ss|c(?=[ei])|z/g, 's').replace(/[kq]u?/g, 'c').replace(/h/g, '').replace(/(.)\1/g, '$1');
function dist(a, b) { let l = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = i - 1; l[0] = i; for (let j = 1; j <= b.length; j++) { const q = l[j]; l[j] = Math.min(l[j] + 1, l[j - 1] + 1, p + (a[i - 1] !== b[j - 1])); p = q; } } return l[b.length]; }
const itens = $$('.dobra li').map(li => ({ li, w: som($('.item', li).dataset.nome + ' ' + li.dataset.k).split(' ').filter(Boolean), t: som($('.item', li).dataset.nome) }));
const bate = (q, i, solto) => i.t.includes(q) || i.w.some(w => w.startsWith(q) || (solto && q.length > 3 && (() => { const n = q.length > 7 ? 2 : 1; return dist(q, w.slice(0, q.length)) <= n || dist(q, w) <= n; })()));
$('#busca').addEventListener('input', e => {
  const qs = som(e.target.value).split(' ').filter(x => x.length > 1 && !['de', 'da', 'do', 'exame', 'para', 'com', 'eu', 'um'].includes(x)); let n = 0;
  const solto = !itens.some(i => qs.every(q => bate(q, i)));
  itens.forEach(i => { i.li.hidden = qs.length ? !qs.every(q => bate(q, i, solto)) : false; });
  grupos.forEach((g, k) => { const v = $$('li:not([hidden])', g).length; n += v; g.hidden = qs.length > 0 && !v; abreG(g, qs.length ? v > 0 : k === 1); });
  $('#nada').classList.toggle('v', qs.length > 0 && !n);
});

/* ---------- menu, tema e topo ---------- */
const folha = $('#folha'), abre = $('#abre');
function menu(v) { folha.classList.toggle('aberta', v); abre.setAttribute('aria-expanded', v); $('main').inert = v; topo.inert = v; raiz.style.overflow = v ? 'hidden' : ''; (v ? $('#fecha') : abre).focus({ preventScroll: true }); }
abre.addEventListener('click', () => menu(true)); $('#fecha').addEventListener('click', () => menu(false));
$$('a[href^="#"]', folha).forEach(a => a.addEventListener('click', () => menu(false), true));
addEventListener('keydown', e => { if (e.key === 'Escape' && folha.classList.contains('aberta')) menu(false); });
const tema = $('#tema'), furo = $('#tema .furo');
const pintaTema = () => { const e = raiz.dataset.tema === 'escuro'; tema.setAttribute('aria-label', e ? 'Mudar para o tema claro' : 'Mudar para o tema escuro'); $('meta[name=theme-color]').content = e ? '#0b1a31' : '#f5ede4'; furo.setAttribute('cx', e ? 16.5 : 30); furo.setAttribute('cy', e ? 10 : -4); $('#tema circle:not(.furo)').setAttribute('r', e ? 8.5 : 5); };
tema.addEventListener('click', () => { raiz.dataset.tema = raiz.dataset.tema === 'escuro' ? 'claro' : 'escuro'; pintaTema(); try { localStorage.setItem('tema', raiz.dataset.tema); } catch (e) {} });
pintaTema();
let ult = 0; addEventListener('scroll', () => { const y = scrollY; topo.classList.toggle('solto', y > innerHeight * .82); if (Math.abs(y - ult) > 7) { topo.classList.toggle('some', y > ult && y > innerHeight * .5); ult = y; } }, { passive: true });

const acerta = () => { mede(); fios(); };
let lg = 0; addEventListener('resize', () => { mede(); if (innerWidth !== lg) { lg = innerWidth; fios(); escreve(); } });
$$('.frase .p').forEach((p, i) => p.style.setProperty('--i', i));
$$('.busca path,#envia path').forEach(p => p.setAttribute('pathLength', 1)); $('#fio path').setAttribute('pathLength', 1);
acerta(); lg = innerWidth; document.fonts && document.fonts.ready.then(acerta); addEventListener('load', acerta);

/* ---------- as fotos de baixo so chegam quando a pagina ja esta pronta ---------- */
const poe = i => { if (i.dataset.src) { i.src = i.dataset.src; i.removeAttribute('data-src'); } };
const perto = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { poe(e.target); perto.unobserve(e.target); } }), { rootMargin: '900px 0px' });
$$('img[data-src]').forEach(i => perto.observe(i));
addEventListener('load', () => setTimeout(() => $$('img[data-src]').forEach(poe), 2600));
// os dois pesos de letra que so aparecem abaixo da abertura chegam na primeira rolagem ou no descanso
let pesos = 0;
const letras = () => { if (pesos++) return; Promise.all([['Kod', 'kodchasan-500', '500'], ['Liv', 'livvic-600', '600']].map(([f, a, w]) => new FontFace(f, `url(assets/${a}.woff2) format("woff2")`, { weight: w }).load())).then(l => { l.forEach(x => document.fonts.add(x)); acerta(); }).catch(() => {}); };
addEventListener('scroll', letras, { once: true, passive: true }); addEventListener('load', () => setTimeout(letras, 2600));

/* ---------- movimento: cada parte entra uma vez, a rolagem fica livre ---------- */
(window.__carga || Promise.resolve()).then(() => raiz.classList.add('pronta'));
if (parado) return;
const entra = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('v'); entra.unobserve(e.target); } }), { rootMargin: '0px 0px -14%' });
$$('h2,.frase,.est,.rio .fala,.diz,.fotos figure,.fachada,.busca,.envia').forEach(e => entra.observe(e));
})();
