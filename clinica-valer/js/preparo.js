(() => {
const $ = s => document.querySelector(s), pd = $('#pd'), ph = $('#ph'), rot = $('#roteiro'), falta = $('#falta'); if (!pd) return;
/* MODELO de colonoscopia com sedacao. Horas contadas para tras, a partir do exame.
   Trocar pelos passos do medico da clinica: [horas antes (ou 'vespera HH'), titulo, texto, minutos no calendario] */
const PASSOS = [
  ['vespera 8', 'Comida leve', 'Pouca fibra o dia inteiro. Nada de semente, casca ou verdura crua.'],
  ['vespera 20', 'Primeira dose', 'Tome como está na receita e fique perto do banheiro.'],
  [4, 'Segunda dose', 'A outra metade, no dia do exame.'],
  [2, 'Jejum total', 'Nem água, até o exame terminar.'],
  [1, 'Saia de casa', 'Com o seu acompanhante. Na volta, quem dirige é ele.'],
  [0, 'Exame', '3º andar, salas 301 e 302. Leve documento e pedido médico.']];
const dois = n => String(n).padStart(2, '0'), sem = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], hora = d => `${d.getHours()}h${d.getMinutes() ? dois(d.getMinutes()) : ''}`;
const iso = d => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
const h = new Date(), ini = new Date(h.getFullYear(), h.getMonth(), h.getDate() + 7); while (ini.getDay() !== 2) ini.setDate(ini.getDate() + 1);
pd.min = iso(h); pd.value = iso(ini); ph.value = '540'; let lista = [];
function monta() {
  if (!pd.value) return; const [a, m, d] = pd.value.split('-').map(Number), min = +ph.value, ex = new Date(a, m - 1, d, Math.floor(min / 60), min % 60);
  const fds = [0, 6].includes(ex.getDay()), dias = Math.round((new Date(a, m - 1, d) - new Date(h.getFullYear(), h.getMonth(), h.getDate())) / 864e5);
  const tarde = ex.getDay() === 5 && min >= 960, foi = dias >= 0 && ex < h, fora = fds || dias < 0 || tarde || foi;
  falta.textContent = fds ? 'A clínica atende de segunda a sexta. Escolha outro dia.' : dias < 0 ? 'Esse dia já passou. Escolha outro.' : tarde ? 'Na sexta a clínica fecha às 16h. Escolha outra hora.' : foi ? 'Essa hora já passou. Escolha outra.' : dias === 0 ? 'É hoje.' : dias === 1 ? 'É amanhã: o preparo já começou.' : `Faltam ${dias} dias. O preparo começa ${sem[new Date(a, m - 1, d - 1).getDay()]}, ${dois(new Date(a, m - 1, d - 1).getDate())}/${dois(new Date(a, m - 1, d - 1).getMonth() + 1)}.`;
  lista = PASSOS.map(([q, t, x]) => { const w = typeof q === 'string' ? new Date(a, m - 1, d - 1, +q.split(' ')[1]) : new Date(ex - q * 36e5); return { w, t, x }; });
  rot.innerHTML = lista.map(p => `<li class="parada"><small>${sem[p.w.getDay()]}, ${hora(p.w)}</small><h3>${p.t}</h3><p>${p.x}</p></li>`).join('');
  rot.style.opacity = fora ? .35 : 1;
  const texto = `Preparo da colonoscopia na Clínica Valer, ${sem[ex.getDay()]}, ${dois(d)}/${dois(m)}, às ${hora(ex)}:\n` + lista.map(p => `${sem[p.w.getDay()]}, ${hora(p.w)}: ${p.t}. ${p.x}`).join('\n') + '\nVale sempre o roteiro que a clínica entregou.';
  const ac = $('#acomp'); $('#ics').disabled = fora;
  if (fora) { ac.removeAttribute('href'); ac.setAttribute('aria-disabled', 'true'); } else { ac.href = 'https://wa.me/?text=' + encodeURIComponent(texto); ac.removeAttribute('aria-disabled'); } window.dispatchEvent(new Event('roteiro'));
}
// linha do calendario tem no maximo 75 bytes; o resto segue na linha de baixo, com um espaco
const dobra = l => { const o = []; let a = '', n = 0; for (const k of l) { const t = new TextEncoder().encode(k).length; if (n + t > (o.length ? 74 : 75)) { o.push(a); a = ''; n = 0; } a += k; n += t; } return [...o, a].join('\r\n '); };
$('#ics').addEventListener('click', () => {
  const f = d => `${d.getFullYear()}${dois(d.getMonth() + 1)}${dois(d.getDate())}T${dois(d.getHours())}${dois(d.getMinutes())}00`, e = s => s.replace(/([,;])/g, '\\$1');
  const c = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Clinica Valer//Preparo//PT', 'CALSCALE:GREGORIAN', ...lista.flatMap((p, i) => ['BEGIN:VEVENT', `UID:preparo-${f(p.w)}-${i}@valer`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(p.w)}`, `DTEND:${f(new Date(+p.w + 18e5))}`, `SUMMARY:${e(p.t)} (colonoscopia)`, `DESCRIPTION:${e(p.x)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${e(p.t)}`, 'TRIGGER:-PT15M', 'END:VALARM', 'END:VEVENT']), 'END:VCALENDAR', ''].map(dobra).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([c], { type: 'text/calendar;charset=utf-8' })); a.download = 'preparo-colonoscopia.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); window.__ics = c;
});
pd.addEventListener('change', monta); ph.addEventListener('change', monta); monta();
})();
