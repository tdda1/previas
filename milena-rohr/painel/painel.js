/* Painel da Milena: um cartão por link, liga e desliga, arrasta, e um botão Publicar.
   Demonstração: guarda só neste aparelho. Na versão final, publica() grava no servidor. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], CH = 'milena-painel-v3', CHP = 'demo-' + window.LINKS_BASE.pagina, copia = x => JSON.parse(JSON.stringify(x));
const el = (t, p = {}, ...f) => { const e = document.createElement(t); for (const [k, v] of Object.entries(p)) if (v != null) k in e && k !== 'list' ? e[k] = v : e.setAttribute(k, v); e.append(...f.flat().filter(x => x != null && x !== false)); return e; };
const sv = (d, vb = '0 0 30 18') => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', vb); s.setAttribute('aria-hidden', 'true'); s.innerHTML = d; return s; };
const SETA = () => sv('<path d="M2 4c8 2 10 11 13 11S20 6 28 4"/>'), PONTOS = () => sv([4, 13, 22].map(y => `<circle cx="4" cy="${y}" r="2"/><circle cx="12" cy="${y}" r="2"/>`).join(''), '0 0 16 26');
const limpo = t => (t || '').replace(/\s+/g, ' ').trim(), novoId = () => 'n' + Date.now().toString(36);
const site = u => { u = limpo(u); if (!u) return ''; if (!/^https?:\/\//i.test(u)) u = 'https://' + u; try { const x = new URL(u); return /^https?:$/.test(x.protocol) && x.hostname.includes('.') ? x.href.replace(/^http:/, 'https:') : ''; } catch { return ''; } };
/* o contato aceita um endereço ou só o número do WhatsApp, com DDD */
const contato = v => { const n = (v || '').replace(/\D/g, ''); if (!/[a-z]/i.test(v || '')) return n.length === 10 || n.length === 11 ? 'https://wa.me/55' + n : n.length === 12 || n.length === 13 ? 'https://wa.me/' + n : ''; return site(v); };
const yt = u => (site(u).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/|embed\/))([\w-]{11})/) || [])[1];
const ondeVai = u => { const x = new URL(u), h = x.hostname.replace(/^www\./, ''); return h === 'instagram.com' ? (/\/(reel|tv)\//.test(x.pathname) ? 'Vídeo no Instagram' : /\/p\//.test(x.pathname) ? 'Post no Instagram' : 'Perfil no Instagram') : h === 'ig.me' ? 'Direct do Instagram' : yt(u) ? 'Vídeo no YouTube' : h === 'chat.whatsapp.com' ? 'Grupo no WhatsApp' : /^(wa\.me|api\.whatsapp\.com)$/.test(h) ? 'Conversa no WhatsApp' : /hotmart\.com$/.test(h) ? 'Página na Hotmart' : h; };
const resumo = l => !site(l.link) ? 'Falta o endereço' : 'foto' in l && !l.foto ? 'Falta a imagem' : ondeVai(site(l.link));

/* ---- a página vira partes simples, e as partes viram o conteúdo da página */
const O = window.ORIGINAL, G = window.LINKS_CAMPOS, NP = ['alinha', 'mentoria', 'palestras', 'livros'], VAGA = ['v1', 'v2'], VIRA = {};
const dosCartoes = k => /^(po-(ordem|alinha|mentoria|palestras|livros)|v[12]-|fi-lista$|ct-direct$)/.test(k);
let ORIG, PUB, D, abertoId = null;
function le() {
  return copia({ contato: O['ct-direct'], t: Object.fromEntries(Object.entries(O).filter(([k]) => !dosCartoes(k))),
    portas: NP.map(k => ({ id: k, visivel: true, titulo: O[`po-${k}-nome`], texto: O[`po-${k}-texto`], chamada: O[`po-${k}-chamada`], link: O[`po-${k}-link`], foto: O[`po-${k}-foto`] })),
    videos: VAGA.map(k => ({ id: k, visivel: true, titulo: O[k + '-rotulo'], link: O[k + '-link'], foto: O[k + '-foto'], frase: O[k + '-frase'], fonte: O[k + '-fonte'] })),
    outros: O['fi-lista'].map((x, i) => ({ id: 'o' + i, visivel: true, titulo: x.t, texto: x.s, link: x.u })) });
}
function pagina(e) {
  const c = { ...copia(e.t), 'ct-direct': contato(e.contato), 'po-ordem': e.portas.map(p => ({ id: p.id, ver: p.visivel })), 'fi-lista': e.outros.filter(l => l.visivel && limpo(l.titulo)).map(l => ({ t: limpo(l.titulo), s: limpo(l.texto), u: site(l.link) })) };
  e.portas.forEach(p => { const k = `po-${p.id}-`; c[k + 'nome'] = limpo(p.titulo); c[k + 'texto'] = limpo(p.texto); c[k + 'chamada'] = limpo(p.chamada); c[k + 'link'] = site(p.link); c[k + 'foto'] = p.foto; });
  e.videos.forEach((v, i) => { const k = VAGA[i] + '-'; c[k + 'ver'] = v.visivel; c[k + 'rotulo'] = limpo(v.titulo); c[k + 'link'] = site(v.link); c[k + 'frase'] = limpo(v.frase); c[k + 'fonte'] = limpo(v.fonte); c[k + 'foto'] = v.foto === O[k + 'foto'] ? v.foto : VIRA[v.foto] || v.foto; });
  return c;
}

/* ---- prévia: a página de verdade, sem mudar nada nela */
const fr = $('#previa iframe'); let ped, pronta = false;
function previa() { clearTimeout(ped); ped = setTimeout(() => { if (pronta) fr.contentWindow.LINKS.aplica(pagina(D)); }, 140); }
function liga() { if (!fr.getAttribute('src')) fr.src = '../index.html?painel#parado'; const w = fr.contentWindow; if (!w.LINKS || !w.document.body || w.document.readyState === 'loading') return setTimeout(liga, 80); pronta = true; w.document.addEventListener('click', ev => { if (ev.target.closest('a')) ev.preventDefault(); }); previa(); }
const mostra = s => { if (!pronta || !s) return; const w = fr.contentWindow; setTimeout(() => { const e = w.document.querySelector(s); if (e && e.offsetHeight) w.scrollTo({ top: s === '#inicio' ? 0 : Math.max(0, e.getBoundingClientRect().top + w.scrollY - Math.max(56, (w.innerHeight - e.offsetHeight) / 2)), behavior: 'instant' }); }, 180); };

/* ---- guardar e publicar */
const mudou = () => JSON.stringify(D) !== JSON.stringify(PUB);
function guarda(volta) { try { localStorage.setItem(CH, JSON.stringify({ D, PUB })); } catch { avisa('Esta imagem é grande demais para a demonstração. Escolha outra.'); volta?.(); return false; } estado(); previa(); return true; }
function estado() { const m = mudou(); $('#publicar').disabled = !m; $('#estado').textContent = m ? 'Falta publicar' : 'Tudo publicado'; $('#estado').classList.toggle('muda', m); const r = $('.rodape'); if (r) r.hidden = !m; }
let ta; function avisa(t, b, f) { const a = $('#aviso'), bt = $('button', a); $('span', a).textContent = t; bt.hidden = !b; bt.textContent = b || ''; bt.onclick = () => { a.hidden = true; f?.(); }; a.hidden = false; clearTimeout(ta); ta = setTimeout(() => a.hidden = true, b ? 7000 : 3800); }

/* ---- pecas da tela */
const campo = (nome, o, k, x = {}) => { const i = x.area ? el('textarea', { rows: 2, maxLength: x.max || 220, value: o[k] || '' }) : el('input', { type: x.tipo || 'text', inputMode: x.teclado, maxLength: x.max || 80, value: o[k] || '', placeholder: x.ex || '', autocomplete: 'off', autocapitalize: x.cru ? 'none' : null }); const cresce = () => { if (x.area) { i.style.height = 'auto'; i.style.height = i.scrollHeight + 3 + 'px'; } }; i.oninput = () => { o[k] = i.value; cresce(); x.muda?.(); guarda(); }; if (x.foco) i.onfocus = () => mostra(x.foco); requestAnimationFrame(cresce); return el('label', { className: 'c' }, nome, x.dica && el('small', {}, ' ' + x.dica), i); };


function troca(rotulo, atual, poe, foco, lado, minimo, cl) {
  const im = el('img', { alt: 'Imagem atual', className: cl || '' }), i = el('input', { type: 'file', accept: 'image/*', ariaLabel: rotulo }), v = () => { const u = atual(); im.hidden = !u; if (u) im.src = u; };
  i.onchange = async () => { const a = i.files[0]; if (!a) return; try { const nova = await lado(a), volta = poe(nova); v(); guarda(() => { volta(); v(); }); setTimeout(() => mostra(foco), 900); } catch { avisa('Não consegui abrir esta foto. Tente outra.'); } i.value = ''; }; v();
  return el('div', { className: 'foto' }, im, el('label', { className: 'linha' }, rotulo, i));
}

/* a foto entra na proporção do lugar e no mesmo tom das outras da página */
const LUGAR = { porta: [720, 1146], v1: [900, 1125], v2: [1024, 1147], 'qu-foto': [993, 942], 'li-foto': [920, 1155] };
function recorta(b, [w, h], tom) {
  const r = w / h, larga = b.width / b.height > r, sw = larga ? b.height * r : b.width, sh = larga ? b.height : b.width / r, s = Math.min(1, w / sw), c = el('canvas', { width: Math.round(sw * s), height: Math.round(sh * s) }), g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, (b.width - sw) / 2, (b.height - sh) * .22, sw, sh, 0, 0, c.width, c.height);
  if (tom) { const t = tom === 'quente' ? [1, .945, .82] : [1, 1, 1], i = g.getImageData(0, 0, c.width, c.height), d = i.data; for (let k = 0; k < d.length; k += 4) { const l = d[k] * .299 + d[k + 1] * .587 + d[k + 2] * .114; d[k] = l * t[0]; d[k + 1] = l * t[1]; d[k + 2] = l * t[2]; } g.putImageData(i, 0, 0); }
  return c.toDataURL('image/jpeg', .86);
}
const para = (lugar, tom) => async a => { const b = await createImageBitmap(a, { imageOrientation: 'from-image' }); if (Math.min(b.width, b.height) < 600) avisa('Foto pequena: pode ficar borrada. Prefira a original, tirada da galeria.'); return recorta(b, LUGAR[lugar], tom); };
const mini = l => !l.foto ? '' : /^data:/.test(l.foto) ? l.foto : '../' + l.foto;
const imagem = (l, r, foco, lugar, tom) => troca(l.foto ? 'Trocar a imagem' : 'Escolher a imagem', () => mini(l), n => { const antes = l.foto; l.foto = n; r(); return () => { l.foto = antes; r(); }; }, foco, para(lugar, tom), 0, 'rec');
/* os dois vídeos podem trocar de lugar: cada foto já fica pronta para o lugar do outro */
const prepara = () => Promise.all(VAGA.map(async (k, i) => { const f = O[k + '-foto'], b = await createImageBitmap(await (await fetch('../' + f)).blob()); VIRA[f] = recorta(b, LUGAR[VAGA[1 - i]], i ? 'quente' : 'pb'); })).then(previa).catch(() => {});
const capaYT = async (id, k) => { const r = await fetch(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`); if (!r.ok) throw 0; return recorta(await createImageBitmap(await r.blob()), LUGAR[k], k === 'v1' ? 'quente' : 'pb'); };
/* lista que arrasta: serve para os links e para as palavras */
function lista(arr, op) {
  const cx = el('div', { className: 'lista' });
  const pinta = () => cx.replaceChildren(...arr.map(cartao));
  function cartao(l) {
    const b = el('b'), s = el('span'), mi = op.mini && el('img', { className: 'mini', alt: '', draggable: false }), r = () => { if (mi) { const u = mini(l); mi.classList.toggle('sem', !u); mi.classList.toggle('larga', !!op.larga); mi.onload = () => { if (mi.naturalWidth === 120 && /ytimg/.test(l.foto)) { l.foto = ''; r(); guarda(); } }; u ? mi.src = u : mi.removeAttribute('src'); } b.textContent = limpo(l.titulo) || op.vazio; s.textContent = op.resumo(l); s.className = /^Falta/.test(s.textContent) ? 'falta' : ''; }, ck = el('input', { type: 'checkbox', checked: l.visivel !== false, ariaLabel: 'Mostrar na página' }), abre = el('button', { type: 'button', className: 'abre', ariaExpanded: String(abertoId === l.id) }, mi, el('span', { className: 'tx' }, b, s)), peg = el('button', { type: 'button', className: 'pega', ariaLabel: 'Arrastar para mudar a ordem. No teclado, use as setas.' }, PONTOS()), c = el('div', { className: 'carta item' + (l.visivel !== false ? '' : ' apagado') }, peg, abre, el('label', { className: 'chave' }, ck, el('i')));
    r(); ck.onchange = () => { l.visivel = ck.checked; c.classList.toggle('apagado', !l.visivel); guarda(); };
    const dentro = () => el('div', { className: 'dentro' }, ...op.campos(l, r), el('div', { className: 'fim-carta' }, el('button', { type: 'button', className: 'linha apaga', textContent: 'Excluir', onclick: () => { const i = arr.indexOf(l); arr.splice(i, 1); pinta(); guarda(); avisa(op.sai, 'Desfazer', () => { arr.splice(i, 0, l); pinta(); guarda(); }); } }), el('button', { type: 'button', className: 'linha', textContent: 'Pronto', onclick: () => abre.click() })));
    if (abertoId === l.id) c.append(dentro());
    abre.onclick = () => { const era = abertoId === l.id; abertoId = era ? null : l.id; $$('.dentro', cx).forEach(x => x.remove()); $$('.abre', cx).forEach(x => x.setAttribute('aria-expanded', 'false')); if (!era) { c.append(dentro()); abre.setAttribute('aria-expanded', 'true'); mostra(op.foco(l)); } };
    peg.onkeydown = e => { const p = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!p) return; e.preventDefault(); const i = arr.indexOf(l), j = i + p; if (j < 0 || j >= arr.length) return; arr.splice(i, 1); arr.splice(j, 0, l); pinta(); guarda(); $$('.pega', cx)[j].focus(); };
    peg.onpointerdown = e => {
      if (e.button) return; e.preventDefault(); $$('.dentro', cx).forEach(x => x.remove()); abertoId = null; peg.setPointerCapture(e.pointerId);
      const cs = [...cx.children], de = cs.indexOf(c), al = c.offsetHeight + 12, y0 = e.clientY, s0 = scrollY; let para = de, ult = e.clientY, gira; c.classList.add('arrasta'); cs.forEach(x => x !== c && x.classList.add('desliza'));
      const move = () => { const dy = ult - y0 + scrollY - s0; c.style.transform = `translateY(${dy}px)`; para = Math.max(0, Math.min(cs.length - 1, de + Math.round(dy / al))); cs.forEach((x, i) => { if (x !== c) x.style.transform = i > de && i <= para ? `translateY(${-al}px)` : i < de && i >= para ? `translateY(${al}px)` : ''; }); };
      const anda = () => { const v = ult < 110 ? -9 : ult > innerHeight - 90 ? 9 : 0; if (v) { scrollBy(0, v); move(); } gira = requestAnimationFrame(anda); }; gira = requestAnimationFrame(anda);
      peg.onpointermove = m => { ult = m.clientY; move(); }; peg.onpointerup = peg.onpointercancel = () => { cancelAnimationFrame(gira); peg.onpointermove = peg.onpointerup = peg.onpointercancel = null; if (para !== de) { arr.splice(de, 1); arr.splice(para, 0, l); } pinta(); if (para !== de) guarda(); };
    };
    return c;
  }
  pinta(); cx.refaz = pinta; return cx;
}
const simples = (nome, desc, corpo, foco) => { const s = el('span', { textContent: desc() }), abre = el('button', { type: 'button', className: 'abre', ariaExpanded: 'false' }, el('b', { textContent: nome }), s), c = el('div', { className: 'carta item simples' }, abre, el('span', { className: 'seta' }, SETA())); abre.onclick = () => { const d = $(':scope>.dentro', c); if (d) { d.remove(); s.textContent = desc(); } else { c.append(el('div', { className: 'dentro' }, ...corpo())); mostra(foco); } abre.setAttribute('aria-expanded', String(!d)); }; return c; };


const chave = (k, foco) => { const i = el('input', { type: 'checkbox', checked: D.t[k], ariaLabel: 'Mostrar na página' }); i.onchange = () => { D.t[k] = i.checked; guarda(); if (i.checked) mostra(foco); }; return el('div', { className: 'mostrar' }, 'Mostrar na página', el('label', { className: 'chave' }, i, el('i'))); };
const endereco = (l, r, foco, muda) => { const er = el('p', { className: 'dica erro', textContent: 'Cole o endereço completo, como www.seusite.com.br' }), ve = () => er.hidden = !!site(l.link); ve(); return [campo('Link que abre', l, 'link', { teclado: 'url', cru: 1, max: 400, ex: 'Cole aqui', foco, muda: () => { ve(); r(); muda?.(); } }), er]; };
/* os textos das outras partes saem da mesma lista de campos que a página usa */
const partes = (nome, tira = []) => { const g = G.find(x => x.grupo === nome); return g.campos.filter(c => !tira.includes(c.id) && !dosCartoes(c.id)).flatMap(c => { const o = { max: c.max || (c.linhas > 2 ? 400 : 160), area: c.linhas ? 1 : 0, foco: g.vai };
  return [c.sub && el('h3', { textContent: c.sub }), c.tipo === 'mostra' ? chave(c.id, g.vai) : c.tipo === 'foto' ? troca('Trocar a imagem', () => mini({ foto: D.t[c.id] }), n => { const a = D.t[c.id]; D.t[c.id] = n; return () => { D.t[c.id] = a; }; }, g.vai, para(c.id, c.tom), 0, 'rec') : campo(c.nome, D.t, c.id, o)]; }); };
const parte = (nome, grupo, ver, desc, tira) => simples(nome, () => ver && !D.t[ver] ? 'Escondida' : limpo(D.t[desc]), () => partes(grupo, tira), G.find(x => x.grupo === grupo).vai);
function monta() {
  const pf = el('button', { type: 'button', className: 'perfil', ariaExpanded: 'false' }, el('img', { src: '../assets/retrato.webp', alt: '' }), el('div', {}, el('b', { className: 'ass', textContent: 'Milena Rohr' }), el('span', { textContent: 'Onde a pessoa fala com você' }))), pc = el('div', { className: 'carta' }, pf);
  pf.onclick = () => { const d = $('.dentro', pc); if (d) d.remove(); else { const er = el('p', { className: 'dica erro', textContent: 'Cole o endereço do seu direct ou escreva o seu WhatsApp com DDD.' }), ve = () => er.hidden = !!contato(D.contato); ve(); pc.append(el('div', { className: 'dentro' }, campo('Seu contato', D, 'contato', { cru: 1, max: 200, dica: 'direct do Instagram ou WhatsApp com DDD', muda: ve, foco: '#fim' }), er)); mostra('#fim'); } pf.setAttribute('aria-expanded', String(!d)); };
  const portas = lista(D.portas, { vazio: 'Link sem título', mini: 1, resumo, foco: () => '#portas', campos: (l, r) => [...endereco(l, r, '#portas'), imagem(l, r, '#portas', 'porta', l.id === 'livros' ? '' : 'quente'), campo('Título', l, 'titulo', { max: 24, muda: r, foco: '#portas' }), campo('Texto pequeno', l, 'texto', { area: 1, max: 80, dica: 'fica embaixo do título', foco: '#portas' }), campo('Chamada', l, 'chamada', { max: 30, dica: 'o que a pessoa toca', foco: '#portas' })] });
  const onde = l => D.videos.indexOf(l) ? '#aula' : '#pergunta';
  const videos = lista(D.videos, { vazio: 'Vídeo sem título', mini: 1, larga: 1, resumo, foco: onde, campos: (l, r) => {
    const cx = el('div'), v = () => VAGA[D.videos.indexOf(l)], pinta = () => cx.replaceChildren(imagem(l, r, onde(l), v(), v() === 'v1' ? 'quente' : 'pb')); pinta(); let id0 = yt(l.link);
    return [...endereco(l, r, onde(l), async () => { const id = yt(l.link); if (!id || id === id0) return; id0 = id; try { const f = await capaYT(id, v()); if (yt(l.link) !== id) return; l.foto = f; pinta(); r(); guarda(); } catch { avisa('Este vídeo não tem capa grande. Escolha uma imagem.'); } }), cx, campo('Texto do link', l, 'titulo', { max: 40, muda: r, foco: onde(l) }), campo('Frase ao lado', l, 'frase', { area: 1, max: 160, foco: onde(l) }), campo('De onde é a frase', l, 'fonte', { max: 60, foco: onde(l) })]; } });
  const outros = lista(D.outros, { vazio: 'Link sem título', resumo, sai: 'Link excluído.', foco: () => '#fim .lista', campos: (l, r) => [...endereco(l, r, '#fim .lista'), campo('Título', l, 'titulo', { max: 40, muda: r, foco: '#fim .lista' }), campo('Texto pequeno', l, 'texto', { max: 40, dica: 'fica ao lado do título', foco: '#fim .lista' })] });
  portas.classList.add('fixa'); videos.classList.add('fixa');
  const novo = () => { if (D.outros.length > 11) return avisa('Cabem até 12 links aqui. Exclua um para pôr outro.'); const l = { id: novoId(), visivel: true, titulo: '', texto: '', link: '' }; D.outros.unshift(l); abertoId = l.id; outros.refaz(); $('.dentro .c input', outros).focus(); guarda(); };
  const sec = (t, n) => el('div', { className: 'sec' }, el('h2', { textContent: t }), n && el('span', { className: 'nota', textContent: n }));
  $('#mesa').replaceChildren(pc, sec('Seus links', 'Arraste para mudar a ordem.'), portas, sec('Seus vídeos'), videos, sec('Outros links'), el('button', { type: 'button', className: 'ouro mais', textContent: '+ Adicionar link', onclick: novo }), outros,
    el('details', { className: 'outras' }, el('summary', {}, el('div', {}, el('b', { textContent: 'Outras partes da página' }), el('span', { textContent: 'Abertura, teste, quem é, livro e final' })), SETA()),
      parte('Abertura', 'Abertura', '', 'ab-frase2'), parte('Teste dos 7 dias', 'Teste dos 7 dias', '', 'te-pergunta'), parte('Título dos links', 'Portas', '', 'po-titulo'), parte('Quem é', 'Quem é', '', 'qu-titulo'), parte('Encontro da ALINHA', 'Encontro da ALINHA', 'al-ver', 'al-titulo'), parte('Livro', 'Livro', 'li-ver', 'li-titulo'), parte('Depoimento', 'Depoimento', 'de-ver', 'de-autor'), parte('Final', 'Final e outros links', '', 'fi-titulo')),
    el('p', { className: 'rodape', hidden: true }, el('button', { type: 'button', className: 'linha', textContent: 'Descartar mudanças', onclick: () => { const antes = copia(D); D = copia(PUB); abertoId = null; monta(); guarda(); avisa('Mudanças descartadas.', 'Desfazer', () => { D = antes; monta(); guarda(); }); } })));
  estado();
}
$('#publicar').onclick = () => {
  if (!contato(D.contato)) return avisa('Falta completar: o seu contato.');
  const sem = l => !limpo(l.titulo) || !site(l.link) || 'frase' in l && !limpo(l.frase), ruim = [...D.portas, ...D.videos, ...D.outros].find(l => l.visivel && (sem(l) || 'foto' in l && !l.foto));
  if (ruim) { abertoId = ruim.id; monta(); $('.lista .abre[aria-expanded=true]').scrollIntoView({ block: 'center' }); return avisa(sem(ruim) ? `Falta completar: ${limpo(ruim.titulo) || 'link sem título'}.` : `Falta a imagem de: ${limpo(ruim.titulo)}.`); }
  const era = PUB; PUB = copia(D); try { localStorage.setItem(CHP, JSON.stringify({ conteudo: pagina(PUB) })); } catch { PUB = era; return avisa('As imagens passaram do limite da demonstração. Troque uma por outra menor.'); }
  if (guarda(() => { PUB = era; estado(); })) avisa('Publicado! Na demonstração, vale só neste aparelho.');
};
$('#ver').onclick = () => { $('#aviso').hidden = true; $('#previa').classList.add('aberta'); history.pushState({ v: 1 }, ''); if (pronta) fr.contentWindow.dispatchEvent(new Event('resize')); previa(); }; $('#fecha').onclick = () => history.back(); addEventListener('popstate', () => $('#previa').classList.remove('aberta'));
$('#abrir').onclick = () => {
  ORIG = le(); let g; try { g = JSON.parse(localStorage.getItem(CH)); } catch {}
  const ok = g && [g.D, g.PUB].every(x => x && x.t && [x.portas, x.videos, x.outros].every(Array.isArray)); D = ok ? g.D : copia(ORIG); PUB = ok ? g.PUB : copia(ORIG);
  $('#entrar').hidden = true; $('#painel').hidden = false; document.body.className = ''; scrollTo(0, 0); monta(); liga(); prepara();
};
})();
