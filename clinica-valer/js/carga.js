// Tela de carregamento: o nome se escreve no ritmo do que ja chegou (fontes e foto)
// e depois ocupa o lugar dele no topo. window.__carga avisa a abertura da pagina quando pode comecar.
(() => {
const raiz = document.documentElement, C = document.getElementById('carga');
let solta; window.__carga = new Promise(r => solta = r);
const fim = () => { raiz.classList.remove('carregando'); solta(); };
if (!C || !raiz.classList.contains('carregando')) return fim();
const parado = matchMedia('(prefers-reduced-motion:reduce)').matches, svg = C.querySelector('svg'), nome = C.querySelector('.nome'), img = C.querySelector('.marinho'), pano = C.querySelector('.pano');
let volta = false; try { volta = !!sessionStorage.getItem('valer-carga'); sessionStorage.setItem('valer-carga', 1); } catch (e) {}
setTimeout(fim, 9000);
C.addEventListener('wheel', e => e.preventDefault(), { passive: false });

// o que precisa chegar antes de abrir
let feitos = 0, total = 0;
const conta = p => { total++; Promise.resolve(p).catch(() => {}).then(() => feitos++); };
const foto = u => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = u; });
conta(document.fonts ? Promise.all(['600 20px Kod', '400 18px Liv'].map(f => document.fonts.load(f))) : 0);
conta(new Promise(r => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', r, { once: true }) : r()));
conta(foto('assets/gabriela.webp'));

// cada letra ocupa no tempo o tamanho do seu traco
const camadas = [...svg.querySelectorAll('g')].map(g => [...g.children]), tam = camadas[0].map(p => { p.removeAttribute('pathLength'); const t = p.getTotalLength(); p.setAttribute('pathLength', 1); return t; });
const soma = tam.reduce((a, b) => a + b), ini = tam.map((_, i) => tam.slice(0, i).reduce((a, b) => a + b, 0) / soma), parte = tam.map(t => t / soma);
const risca = v => camadas.forEach(c => c.forEach((p, i) => { const n = Math.min(1, Math.max(0, (v - ini[i]) / parte[i])); p.style.visibility = n > 0 ? 'visible' : 'hidden'; p.style.strokeDashoffset = 1 - n; }));
const suave = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;

const limite = performance.now() + 6000, minimo = parado || volta ? 300 : 900; let t0 = 0, ant = 0, v = 0;
if (parado) { svg.style.display = 'none'; img.style.opacity = 1; }
function passo(t) {
  if (!raiz.classList.contains('carregando')) return fim();
  if (!t0) t0 = ant = t;
  const alvo = t > limite ? 1 : feitos / total; v = Math.min(alvo, v + (t - ant) / minimo); ant = t;
  if (!parado) risca(suave(v));
  v < 1 ? requestAnimationFrame(passo) : sai();
}
async function sai() {
  if (parado) { const a = C.animate({ opacity: [1, 0] }, { duration: 200, fill: 'forwards' }); await a.finished; return fim(); }
  // a linha vira a letra marinho e o nome vai para o topo
  const de = nome.getBoundingClientRect(), pa = document.querySelector('.marca img').getBoundingClientRect(), e = pa.width / de.width, jeito = 'cubic-bezier(.65,0,.2,1)', dur = volta ? 420 : 620;
  nome.style.left = de.left + 'px'; nome.style.top = de.top + 'px'; nome.style.width = de.width + 'px'; nome.style.transform = 'none';
  img.animate({ opacity: [0, 1] }, { duration: dur * .45, fill: 'forwards', easing: 'ease-out' });
  svg.animate({ opacity: [1, 0] }, { duration: dur * .3, delay: dur * .4, fill: 'forwards' });
  const voo = nome.animate({ transform: ['none', `translate(${pa.left - de.left}px,${pa.top - de.top}px) scale(${e})`] }, { duration: dur, delay: dur * .2, easing: jeito, fill: 'forwards' });
  pano.animate({ opacity: [1, 0] }, { duration: dur * .7, delay: dur * .5, fill: 'forwards' });
  setTimeout(solta, dur * .6);
  await voo.finished.catch(() => {}); fim();
}
requestAnimationFrame(passo);
})();
