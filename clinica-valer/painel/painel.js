/* Painel da Clínica Valer: uma lista, uma ficha e o botão Salvar. Nesta demonstração tudo fica guardado só neste navegador. */
(()=>{
const $=s=>document.querySelector(s),copia=x=>JSON.parse(JSON.stringify(x)),igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b),corpo=document.body,largo=matchMedia('(min-width:900px)');
const el=(t,p={},...f)=>{const e=document.createElement(t);for(const[k,v]of Object.entries(p))k in e?e[k]=v:e.setAttribute(k,v);e.append(...f.filter(x=>x!=null&&x!==false));return e};
const CH='valer-painel-v1',le=()=>{try{const x=JSON.parse(localStorage.getItem(CH));return x&&x.v?x:null}catch{return null}},poe=v=>{try{localStorage.setItem(CH,JSON.stringify(v));return true}catch{return false}};
const limpo=x=>x.replaceAll(String.fromCharCode(160),' ').replace(/\s+/g,' ').trim(),so=x=>x.replace(/\D/g,'');

/* ---- o que pode mudar em cada parte: cada campo sabe ler da página e escrever nela */
const t=(k,nome,sel,o)=>({k,nome,sel,tipo:'texto',max:60,le:d=>limpo(d.querySelector(sel).textContent),poe:(d,x)=>{d.querySelector(sel).textContent=x},...o});
const foto=(k,sel,alt)=>({k,nome:'Foto',tipo:'foto',le:d=>{const e=d.querySelector(sel);return e.getAttribute('src')||e.dataset.src},poe:(d,x,v)=>{const e=d.querySelector(sel);e.removeAttribute('data-src');e.src=x;e.alt=v(alt)||alt;e.style.aspectRatio=e.getAttribute('width')+'/'+e.getAttribute('height');e.style.objectFit='cover'}});
const dep=i=>[{...t('d'+i,'O que o paciente disse',`.d${i}`,{area:1,max:260}),le:d=>limpo(d.querySelector(`.d${i}`).firstChild.textContent).replace(/[“”]/g,''),poe:(d,x)=>{d.querySelector(`.d${i}`).firstChild.textContent='“'+x+'”'}},t('a'+i,'De quem e onde',`.d${i} small`,{max:60})];
/* uma lista de nomes que se tira e se acrescenta; o é o nome de quando a página nasceu */
const nomes=(k,nome,um,sel,o)=>({k,nome,um,tipo:'lista',max:44,le:d=>[...d.querySelectorAll(sel+' button[data-tipo]')].map(b=>{const x={o:b.dataset.nome,n:b.dataset.nome},e=b.querySelector('.desc');if(e)x.d=limpo(e.textContent);return x}),
 poe:(d,l)=>{const c=d.querySelector(sel),bs=[...c.querySelectorAll('button[data-tipo]')],peca=b=>b.closest('li')||b,mapa=Object.fromEntries(bs.map(b=>[b.dataset.nome,peca(b)])),molde=peca(bs[0]).cloneNode(true),tipo=bs[0].dataset.tipo;
  for(const b of tipo==='exame'?d.querySelectorAll('.est button[data-tipo]'):[]){if(!(b.dataset.nome in mapa))continue;const x=l.find(x=>x.o===b.dataset.nome);if(!x)b.remove();else if(x.n!==x.o){b.dataset.nome=x.n;b.querySelector('.tx').textContent=x.n}}
  c.replaceChildren(...l.flatMap(x=>{const p=mapa[x.o]||molde.cloneNode(true),b=p.matches('button')?p:p.querySelector('button');if(!mapa[x.o]&&p.dataset.k)p.dataset.k='';b.dataset.nome=x.n;b.querySelector('.tx').textContent=x.n;if('d'in x)b.querySelector('.desc').textContent=x.d;return[p,' ']}))},...o});
const QUANDO=[...[...Array(18)].map((_,i)=>['vespera '+(i+6),`Um dia antes, às ${i+6}h`]),...[...Array(12)].map((_,i)=>[12-i,i===11?'1 hora antes':`${12-i} horas antes`]),[0,'Na hora do exame']];
const passo=i=>({nome:'Passo '+(i+1),campos:[{k:'q'+i,nome:'Quando',tipo:'escolha',opcoes:QUANDO,le:()=>passos[i][0]},{k:'t'+i,nome:'Título',tipo:'texto',max:34,le:()=>passos[i][1]},{k:'x'+i,nome:'Texto',tipo:'texto',area:1,max:140,le:()=>passos[i][2]}]});
const fone=x=>{const n=so(x).replace(/^55(?=\d{10,11}$)/,'');return/^[1-9]\d(9\d{8}|[2-5]\d{7})$/.test(n)?n:null},mostraFone=n=>`(${n.slice(0,2)}) ${n.slice(2,-4)}-${n.slice(-4)}`,confereFone=y=>{const n=fone(y);return n?{x:mostraFone(n)}:{m:'Confira o número, com DDD.'}};
const GRUPOS=['Aparelho digestivo','Coração e pulmão','Saúde da mulher','Imagem','Procedimentos'],junta=l=>l.map(x=>x.n).join(', ');
const PARTES={
capa:{nome:'Capa',sub:'h1',grupos:[{campos:[t('h1','Frase de abertura','h1',{area:1,max:60}),t('sub','Texto','.txt .sub',{area:1,max:130}),t('quem','Profissional da foto','.quem b',{max:32}),{k:'cargo',nome:'O que faz',tipo:'texto',max:40,le:d=>limpo(d.querySelector('.quem').lastChild.textContent),poe:(d,x)=>{d.querySelector('.quem').lastChild.textContent=x}}]}]},
frase:{nome:'Frase dos atendimentos',sub:'texto',grupos:[{campos:[t('texto','Texto','.frase p',{area:1,max:190,poe:(d,x)=>d.querySelector('.frase p').replaceChildren(...x.split(' ').flatMap(p=>{const s=d.createElement('span');s.className='p';s.textContent=p;return[s,' ']}))})]}]},
fotos:{nome:'Fotos da clínica',sub:o=>[1,2,3].map(i=>valor(o,'fotos','l'+i)).join(', ')+', Fachada',grupos:[...[1,2,3].map(i=>({nome:'Foto '+i,campos:[foto('f'+i,`.f${i} img`,'l'+i),t('l'+i,'Legenda',`.f${i} figcaption`,{max:40})]})),{nome:'Fachada',campos:[foto('f4','#fachada img','Fachada do prédio da clínica')]}]},
dep:{nome:'Depoimentos',sub:'d1',grupos:[{nome:'Primeiro',campos:dep(1)},{nome:'Segundo',campos:dep(2)}]},
...Object.fromEntries(GRUPOS.map((g,i)=>['ex'+i,{nome:i<4?'Exames: '+g:g,sub:o=>junta(valor(o,'ex'+i,'l')),grupos:[{campos:[nomes('l',g,i<4?'exame':'procedimento',`#g${i} ul`)]}]}])),
cons:{nome:'Consultas',sub:o=>junta(valor(o,'cons','l')),grupos:[{campos:[t('lead','Texto','#especialidades .lead',{area:1,max:130})]},{nome:'Especialidades',campos:[nomes('l','Especialidades','especialidade','.rio')]}]},
conv:{nome:'Convênios',sub:o=>junta(valor(o,'conv','l')),grupos:[{nome:'Convênios',campos:[nomes('l','Convênios','convênio','.planos ul:not(.o)')]},{nome:'Sem convênio',campos:[nomes('s','Sem convênio','opção','.planos ul.o')]}]},
prep:{nome:'Preparo da colonoscopia',sub:o=>[0,1,2,3,4,5].map(i=>valor(o,'prep','t'+i)).join(', '),grupos:[0,1,2,3,4,5].map(passo)},
duv:{nome:'Dúvidas',sub:o=>valor(o,'duv','l').map(x=>x.n).join(' '),grupos:[{campos:[nomes('l','Dúvidas','dúvida','.duvs>div',{max:60})]}]},
cont:{nome:'Contato, endereço e horário',sub:o=>valor(o,'cont','fone')+', '+valor(o,'cont','rua'),grupos:[{campos:[
 {k:'zap',nome:'WhatsApp que recebe os pedidos',tipo:'texto',max:20,fone:1,confere:confereFone,le:d=>mostraFone(fone(d.querySelector('.agenda').href.match(/wa\.me\/(\d+)/)[1]))},
 {k:'fone',nome:'Telefone',tipo:'texto',max:20,fone:1,confere:confereFone,le:d=>limpo(d.querySelector('#chegar a[href^="tel:"]').textContent),poe:(d,x)=>d.querySelectorAll('a[href^="tel:"]').forEach(a=>{a.href='tel:+55'+so(x);if(/\d/.test(a.textContent))a.textContent=x})},
 t('h2','Prédio e andar','#chegar h2',{max:44}),t('rua','Rua, número e salas','.conta>div:nth-child(1) b',{area:1,max:70}),t('cidade','Bairro, cidade e CEP','.conta>div:nth-child(1) p',{area:1,max:70}),
 t('sem','Horário de segunda a quinta','.conta>div:nth-child(3) b:nth-of-type(1)',{area:1,max:50}),t('sex','Horário de sexta','.conta>div:nth-child(3) b:nth-of-type(2)',{area:1,max:50})]}]}};
const ids=Object.keys(PARTES),campos=p=>p.grupos.flatMap(g=>g.campos);

/* ---- o que veio pronto na página */
const pronto={};let passos=[],casa='';const RP=/const PASSOS = (\[[\s\S]*?\]);\n/,busca=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u);return r.text()};
const base=(async()=>{const[h,p]=await Promise.all([busca('../index.html'),busca('../js/preparo.js')]);casa=h;passos=Function('return '+p.match(RP)[1])();const d=new DOMParser().parseFromString(h,'text/html');for(const id of ids)for(const c of campos(PARTES[id]))pronto[id+'.'+c.k]=c.le(d)})();base.catch(()=>{});
let D=le()||{v:{}};
const valor=(o,id,k)=>o.v[id+'.'+k]??pronto[id+'.'+k],grava=(o,id,k,x)=>{const q=id+'.'+k;if(igual(x,pronto[q]))delete o.v[q];else o.v[q]=x},src=x=>x.startsWith('data:')?x:'../'+x;

/* ---- o site com as mudanças: a página nasce já com elas, como na versão final */
window.siteComMudancas=async()=>{await base;const d=new DOMParser().parseFromString(casa,'text/html'),tem=q=>q in D.v;
 for(const id of ids)for(const c of campos(PARTES[id]))if(c.poe&&tem(id+'.'+c.k))c.poe(d,D.v[id+'.'+c.k],k=>pronto[id+'.'+k]&&valor(D,id,k));
 if(tem('capa.quem')||tem('capa.cargo'))d.querySelector('#pessoa').alt=valor(D,'capa','quem')+', '+valor(D,'capa','cargo');
 if(tem('cont.rua')||tem('cont.cidade')){const e=valor(D,'cont','rua')+', '+valor(D,'cont','cidade'),[m,w]=d.querySelectorAll('.conta>div:nth-child(1) a');m.href='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent('Clínica Valer, '+e);w.href='https://waze.com/ul?q='+encodeURIComponent(e)+'&navigate=yes'}
 const troca=async(arq,f)=>{const s=d.querySelector(`script[src="${arq}"]`),n=d.createElement('script');n.textContent=f(await busca('../'+arq));s.replaceWith(n)};
 if(tem('cont.zap')){const n=x=>x.replace(/wa\.me\/\d+/g,'wa.me/55'+so(D.v['cont.zap']));d.querySelectorAll('a[href*="wa.me/"]').forEach(a=>{a.setAttribute('href',n(a.getAttribute('href')))});await troca('js/site.js',n)}
 if(Object.keys(D.v).some(q=>q.startsWith('prep.'))){const l=passos.map((_,i)=>['q','t','x'].map(k=>valor(D,'prep',k+i))).map(([q,...x])=>[q,...x.map(y=>y.replace(/&/g,'e').replace(/[<>]/g,''))]);await troca('js/preparo.js',s=>s.replace(RP,()=>'const PASSOS = '+JSON.stringify(l)+';\n'))}
 return'<!doctype html>'+d.documentElement.outerHTML};

/* ---- a lista */
const avisa=x=>document.querySelectorAll('.nota').forEach(e=>e.textContent=x);
function lista(){$('#itens').replaceChildren(...ids.map(id=>{const p=PARTES[id];return el('li',{},el('a',{href:'#'+id,'aria-current':String(rota===id)},el('b',{textContent:p.nome}),el('span',{textContent:typeof p.sub==='function'?p.sub(D):valor(D,id,p.sub)})))}));$('#volta-tudo').hidden=igual(D,{v:{}})}

/* ---- a ficha */
function lerFoto(arq){return new Promise((ok,erro)=>{const u=URL.createObjectURL(arq),i=new Image;i.onerror=()=>erro('Não consegui abrir essa imagem.');i.onload=()=>{URL.revokeObjectURL(u);const g=Math.max(i.naturalWidth,i.naturalHeight);if(g<1000)return erro('Essa foto é pequena e perderia nitidez. Envie uma com 1000 px ou mais.');const k=Math.min(1,1500/g),c=el('canvas',{width:Math.round(i.naturalWidth*k),height:Math.round(i.naturalHeight*k)}),x=c.getContext('2d');x.fillStyle='#e8dfd4';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.84))};i.src=u})}
let rota='',mudou=false,salva=null,num=0,espera=[];
function ficha(id){const R=copia(D),p=PARTES[id],checa=[],mexeu=()=>{mudou=true;avisa('')};mudou=false;espera=[];
 /* uma caixa de texto com o aviso embaixo */
 const caixa=(c,x,guarda)=>{const er=el('em',{className:'erro',id:'e'+ ++num,role:'alert'}),i=el(c.area?'textarea':'input',{value:x,maxLength:c.max,'aria-describedby':er.id});if(c.area){i.rows=1;i.onkeydown=e=>{if(e.key==='Enter')e.preventDefault()}}else i.type=c.fone?'tel':'text';
  const cresce=()=>{if(c.area){i.style.height='auto';i.style.height=i.scrollHeight+3+'px'}};espera.push(cresce);
  const ok=()=>{const y=limpo(i.value);let m='',g=y;if(!y)m='Escreva alguma coisa aqui.';else if(c.confere){const r=c.confere(y,i);m=r.m||'';g=r.x??y}er.textContent=m;m?i.setAttribute('aria-invalid','true'):i.removeAttribute('aria-invalid');if(!m){guarda(g);if(c.fone)i.value=g}return m?i:null};
  i.oninput=()=>{cresce();mexeu();if(er.textContent)ok()};return{no:el('label',{className:'campo'},el('b',{textContent:c.nome}),i,er),ok,i}};
 const campo=c=>{const x=valor(R,id,c.k),q=id+'.'+c.k;
  if(c.tipo==='foto'){const er=el('em',{className:'erro',id:'e'+ ++num,role:'alert'}),im=el('img',{alt:''}),i=el('input',{type:'file',accept:'image/*','aria-label':'Trocar a foto','aria-describedby':er.id}),v0=el('button',{type:'button',className:'fio',textContent:'Voltar à foto original'}),mostra=y=>{im.src=src(y);v0.hidden=y===pronto[q]},troca=y=>{grava(R,id,c.k,y);mostra(y);er.textContent='';mexeu()};mostra(x);
   v0.onclick=()=>{troca(pronto[q]);i.focus()};i.onchange=async()=>{const a=i.files[0];if(!a)return;try{troca(await lerFoto(a))}catch(e){er.textContent=typeof e==='string'?e:'Não consegui abrir essa imagem.'}i.value=''};
   return el('div',{className:'foto','data-k':c.k},im,el('div',{},el('label',{},'Trocar a foto',i),v0),er)}
  if(c.tipo==='escolha'){const s=el('select',{onchange:()=>{grava(R,id,c.k,c.opcoes[s.selectedIndex][0]);mexeu()}},...c.opcoes.map(([v,n])=>el('option',{value:String(v),textContent:n})));s.selectedIndex=c.opcoes.findIndex(o=>o[0]===x);return el('label',{className:'campo','data-k':c.k},el('b',{textContent:c.nome}),s)}
  if(c.tipo==='lista')return linhas(c,copia(x));
  const b=caixa(c,x,y=>grava(R,id,c.k,y));b.no.dataset.k=c.k;checa.push(b.ok);return b.no};
 /* nomes que se tiram e se acrescentam */
 function linhas(c,l){const longa='d'in l[0],vivas=new Map,caixaL=el('div',{className:'linhas'+(longa?'':' curta')}),guarda=()=>grava(R,id,c.k,l),um=c.um[0].toUpperCase()+c.um.slice(1);
  const fem=/ção$|dade$|ida$/.test(c.um);
  const linha=x=>{const outros=()=>l.filter(y=>y!==x).map(y=>y.n.toLowerCase()).concat(/^ex/.test(id)?ids.filter(z=>/^ex/.test(z)&&z!==id).flatMap(z=>valor(D,z,'l').map(y=>y.n.toLowerCase())):[]);
   const a=caixa({nome:longa?'Nome':um,max:c.max,area:!longa&&c.max>50,confere:y=>outros().includes(y.toLowerCase())?{m:`Esse nome já está na lista.`}:{x:y}},x.n,y=>{x.n=y;guarda()}),b=longa&&caixa({nome:'Explicação',area:1,max:120},x.d,y=>{x.d=y;guarda()});
   const no=el('div',{className:'linha'},a.no,b&&b.no,el('button',{type:'button',className:'tirar',textContent:'Tirar','aria-label':'Tirar '+(x.n||c.um),onclick:()=>{if(l.length===1){avisa('Deixe pelo menos '+(fem?'uma.':'um.'));return}const irma=no.nextElementSibling||no.previousElementSibling;l.splice(l.indexOf(x),1);vivas.delete(x);no.remove();guarda();mexeu();irma.querySelector('.tirar').focus()}}));vivas.set(x,[a,b]);return no};
  caixaL.append(...l.map(linha));checa.push(()=>{for(const v of vivas.values())for(const b of v)if(b){const e=b.ok();if(e)return e}return null});
  return el('div',{'data-k':c.k},caixaL,el('button',{type:'button',className:'fio',textContent:'Acrescentar '+c.um,onclick:()=>{const x=longa?{n:'',d:''}:{n:''};l.push(x);const no=linha(x);caixaL.append(no);guarda();mexeu();espera.slice(-2).forEach(f=>f());no.querySelector('input,textarea').focus()}}))}
 salva=async()=>{const erros=checa.map(x=>x()).filter(Boolean);if(erros.length){erros[0].focus({preventScroll:true});erros[0].scrollIntoView({block:'center'});return false}if(!poe(R)){avisa('As fotos passaram do espaço deste aparelho. Use uma foto menor.');return false}D=R;mudou=false;return true};
 const fo=el('form',{noValidate:true,autocomplete:'off',onsubmit:async e=>{e.preventDefault();if(!await salva())return;const hora=new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}).replace(':','h'),y=scrollY;if(largo.matches){lista();ficha(id);scrollTo(0,y);$('#salvar').focus({preventScroll:true})}else ir('');avisa('Salvo às '+hora+'.')}},
  el('header',{},el('button',{type:'button',id:'voltar',className:'fio',textContent:'Voltar',onclick:()=>ir('')}),el('h2',{textContent:p.nome,tabIndex:-1}),el('p',{className:'nota',role:'status'}),el('button',{className:'papel',id:'salvar',textContent:'Salvar'})),
  el('div',{className:'campos'},el('h1',{textContent:p.nome,tabIndex:-1}),...p.grupos.flatMap(g=>g.nome?[el('div',{className:'grupo',role:'group','aria-label':g.nome},el('h3',{textContent:g.nome}),...g.campos.map(campo))]:g.campos.map(campo))));
 $('#ficha').replaceChildren(fo);espera.forEach(x=>x())}

/* ---- perguntas */
function pergunta(titulo,texto,botoes){const d=$('#pergunta');d.querySelector('h2').textContent=titulo;d.querySelector('p').textContent=texto;return new Promise(ok=>{d.returnValue='';d.querySelector('div').replaceChildren(...botoes.map((b,i)=>el('button',{type:'button',className:i?'fio':'papel',textContent:b,onclick:()=>d.close(b)})));d.onclose=()=>ok(d.returnValue);d.showModal()})}
$('#volta-tudo').onclick=async()=>{if(await pergunta('Desfazer todas as mudanças?','O site volta a ser como era no começo.',['Desfazer','Cancelar'])!=='Desfazer')return;D={v:{}};poe(D);mudou=false;const r=rota;rota='';if(largo.matches&&location.hash.slice(1)===r)troca();else ir(largo.matches?r:'');avisa('O site voltou ao começo.');if(!largo.matches)scrollTo(0,0)};

/* ---- caminhos: o voltar do aparelho também funciona */
let rolagem=0;const ir=x=>{if(location.hash.slice(1)===x)return troca();if(x)location.hash=x;else{history.pushState(null,'',location.pathname+location.search);troca()}};
$('#fecha-ver').onclick=()=>ir(rota);
async function troca(){let x=location.hash.slice(1);if(x!=='ver'&&!ids.includes(x))x='';
 if(mudou&&x!==rota){history.pushState(null,'','#'+rota);if($('#pergunta').open)return;const r=await pergunta('Salvar antes de sair?','Você mudou esta parte e ainda não salvou.',['Salvar','Sair sem salvar']);if(r==='Salvar'){if(!await salva())return}else if(r==='Sair sem salvar')mudou=false;else return;return ir(x)}
 const tinha=$('#ver iframe');if(x==='ver'){if(tinha)return;$('#ver').append(el('iframe',{title:'O site com as suas mudanças',src:'pagina.html'}));$('#ver').hidden=false;$('#painel').inert=true;$('#fecha-ver').focus({preventScroll:true});return}
 if(tinha){tinha.remove();$('#ver').hidden=true;$('#painel').inert=false;if(x===rota){$('#lista header .fio').focus({preventScroll:true});return}}
 if(!rota&&!largo.matches)rolagem=scrollY;const era=rota;rota=x||(largo.matches?'capa':'');avisa('');corpo.classList.toggle('na-ficha',!!rota);
 lista();if(rota){ficha(rota);scrollTo(0,0);if(x)$(largo.matches?'#ficha h2':'#ficha h1').focus({preventScroll:true})}else{$('#ficha').replaceChildren();scrollTo(0,rolagem);if(era)$(`#itens a[href="#${era}"]`)?.focus({preventScroll:true})}}
addEventListener('hashchange',troca);addEventListener('popstate',()=>{if(!location.hash)troca()});largo.addEventListener('change',()=>{if(!mudou&&!corpo.classList.contains('fora'))troca()});
addEventListener('beforeunload',e=>{if(mudou)e.preventDefault()});addEventListener('resize',()=>espera.forEach(x=>x()));
$('#abrir').onclick=async()=>{try{await base}catch{$('#entrar small').textContent='Não consegui abrir o site agora. Confira a internet e recarregue a página.';return}corpo.classList.remove('fora');$('#entrar').hidden=true;$('#painel').hidden=false;troca();document.fonts.ready.then(()=>espera.forEach(x=>x()))};
corpo.dataset.pronto=1;
})();
