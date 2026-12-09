const SC={A:3,B:2,C:1,D:null};
const SRC={obs:'Observación directa',doc:'Evidencia documental',decl:'Declarado por el cliente'};
const N1=5,N2=20,NT=25,N3=10,NM=35;
const RETO_TYPES=['Costo por pieza','Capacidad','Calidad','Cumplimiento de entrega','Seguridad','Otro'];
let S={step:0,p1:{},imp:{},meta:{empresa:'',contacto:'',puesto:'',celular:'',email:'',decision:'',consultor:'Marco Antonio Soto',fecha:new Date().toISOString().slice(0,10),area:''},sector:'',qs:[],ans:{},reto:{medicion:'',texto:'',obs:'',tipo:'Costo por pieza',impacto:'',meta:'',links:null}};
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function save(){try{localStorage.setItem('recsi-gws',JSON.stringify(S));}catch(e){}}
function load(){try{const j=localStorage.getItem('recsi-gws');if(j){const o=JSON.parse(j);if(o&&o.sector&&o.step>0){S=o;S.qs=buildQuestions(S.sector);S.p1=S.p1||{};S.imp=S.imp||{};if(S.otroText)SECTORS.otro.n=S.otroText;return true;}}}catch(e){}return false;}
function note(t,ok){const n=$('note');n.textContent=t;n.className='note '+(ok?'ok':'warn');n.style.display=t?'block':'none';}
function status(a){if(!a||!a.l)return null;if(a.l==='D')return 'Hipótesis por validar';return a.src==='decl'?'Declarado no verificado':'Confirmado';}
function score(q){const a=S.ans[q.id];return a&&a.l?SC[a.l]:null;}
function compute(){
  const sc=S.qs.map(q=>({q,s:score(q),a:S.ans[q.id]})).filter(x=>x.a&&x.a.l);
  const num=sc.filter(x=>x.s!=null);
  const idx=num.length?Math.round(num.reduce((t,x)=>t+x.s,0)/(3*num.length)*100):null;
  const dims={};Object.keys(DIMS).forEach(d=>{const l=num.filter(x=>x.q.dim===d);dims[d]=l.length?Math.round(l.reduce((t,x)=>t+x.s,0)/(3*l.length)*100):null;});
  const cnt={conf:0,decl:0,hip:0};sc.forEach(x=>{const st=status(x.a);if(st==='Confirmado')cnt.conf++;else if(st==='Hipótesis por validar')cnt.hip++;else cnt.decl++;});
  return {idx,dims,cnt,num,sc};
}
const SEM={v:{c:'#1D9E75',ink:'#fff',label:'Óptimo',short:'Óptimo',msg:'Mantener y sostener'},a:{c:'#EF9F27',ink:'#1a1a1a',label:'Precaución',short:'Precaución',msg:'Vigilar y planear mejora'},r:{c:'#D8464A',ink:'#fff',label:'Acción correctiva',short:'Acción correctiva',msg:'Indispensable tomar acciones correctivas'},n:{c:'#888',ink:'#fff',label:'Sin datos',short:'Sin datos',msg:'Faltan respuestas'}};
function sem(p){const k=p==null?'n':p<50?'r':p<75?'a':'v';return Object.assign({k},SEM[k]);}
function level(p){return sem(p).label;}
function linksSel(){if(S.reto.links)return S.reto.links;return S.qs.filter(q=>score(q)===1).slice(0,5).map(q=>q.id);}
function retoRead(){
  const ids=linksSel(),sc=ids.map(id=>S.ans[id]&&S.ans[id].l?SC[S.ans[id].l]:null).filter(x=>x!=null);
  if(!ids.length||!sc.length)return {k:'hip',t:'Hipótesis por validar',d:'Ningún hallazgo medido respalda todavía el reto declarado; hay que verificarlo con datos en el gemba.'};
  const m=Math.min.apply(null,sc);
  if(m===1)return {k:'con',t:'Concordante',d:'Los hallazgos vinculados muestran brecha (respuesta C) alineada con el reto declarado.'};
  if(m===2)return {k:'par',t:'Parcialmente concordante',d:'Los hallazgos vinculados muestran avance parcial (B); el reto es real pero no es la brecha más grave.'};
  return {k:'dis',t:'Discrepancia',d:'Los hallazgos vinculados están en nivel A; el reto declarado no coincide con lo observado. Revisar si la causa está en otra área.'};
}
/* ---------- render ---------- */
function render(){
  const st=S.step;
  $('bar').style.width=(st===0?0:Math.min(100,st/(NM+2)*100))+'%';
  $('prog').textContent=st===0?'Encuadre':st<=N1?('Encuadre '+(st+3)+' de 8'):st<=NT?('Checklist '+(st-N1)+' de 20'):st<=NM?('Impacto y decisión '+(st-NT)+' de 10'):st===NM+1?'Trazabilidad del reto':'Resultado';
  note('');
  if(st===0)return renderStart();
  if(st<=N1)return renderCtx(P1[st-1]);
  if(st<=NT)return renderQ(S.qs[st-N1-1]);
  if(st<=NM)return renderCtx(IMP[st-NT-1]);
  if(st===NM+1)return renderReto();
  return renderResult();
}
function histHTML(){
  const h=histGet();
  return `<h2>Diagnósticos guardados</h2><p class="sub">Se guardan en este dispositivo al llegar al resultado. Para llevarlos a otro equipo usa «Guardar evidencia (.json)».</p>
  ${h.length?`<div class="links">${h.map((x,i)=>`<div class="lk"><span style="flex:1"><b>${esc(x.empresa)}</b> · ${esc(x.sectorName)} · ${esc(x.fecha)}</span><button class="btn" data-open="${i}">Abrir</button><button class="btn" data-del="${i}">✕</button></div>`).join('')}</div>`:'<p class="sub">Aún no hay diagnósticos guardados.</p>'}
  <div class="field"><label>Cargar una evidencia guardada (.json)</label><input type="file" id="f_imp" accept=".json,application/json"></div>`;
}
function renderStart(){
  const m=S.meta;
  $('main').innerHTML=`<h1>Diagnóstico Gemba Walk</h1><p class="sub">Metalmecánica · Encuadre de 8 preguntas y checklist de 20 preguntas por sector, con causa raíz y reporte.</p>
  <div class="field"><label>Empresa</label><input id="f_empresa" value="${esc(m.empresa)}" placeholder="Nombre de la empresa"></div>
  <div class="row"><div class="field"><label>Nombre del contacto</label><input id="f_contacto" value="${esc(m.contacto)}"></div><div class="field"><label>Puesto</label><input id="f_puesto" value="${esc(m.puesto)}" placeholder="Ej. Gerente de Producción"></div></div>
  <div class="row"><div class="field"><label>Celular</label><input type="tel" id="f_celular" value="${esc(m.celular)}" placeholder="+52 81 0000 0000"></div><div class="field"><label>Correo electrónico</label><input type="email" id="f_email" value="${esc(m.email)}" placeholder="nombre@empresa.com"></div></div>
  <div class="field"><label>Participación en la toma de decisiones</label><select id="f_decision"><option value="">Selecciona una opción</option>${['Decisor final','Influye directamente en la decisión','Recopila información para reportar a un decisor','Sin participación en la decisión'].map(o=>`<option ${m.decision===o?'selected':''}>${o}</option>`).join('')}</select></div>
  <div class="field"><label>Área o planta recorrida</label><input id="f_area" value="${esc(m.area)}"></div>
  <div class="row"><div class="field"><label>Consultor</label><input id="f_consultor" value="${esc(m.consultor)}"></div><div class="field"><label>Fecha</label><input type="date" id="f_fecha" value="${esc(m.fecha)}"></div></div>
  <h2>Pregunta 1 · Principal reto del área</h2><div class="field"><label>¿Cuál es hoy el principal reto de su área que, si logran resolverlo desde raíz, tendría el mayor impacto en los resultados de su operación?</label><textarea id="f_reto" rows="3" placeholder="En palabras del cliente">${esc(S.reto.texto)}</textarea></div>
  <h2>Pregunta 2 · Medición actual del impacto</h2><div class="field"><label>¿Cómo están midiendo actualmente el impacto de ese reto en costos, tiempos, calidad o productividad?</label><textarea id="f_med" rows="3" placeholder="Indicador, frecuencia y quién lo mide. Si no se mide, escribe «No se mide».">${esc(S.reto.medicion||'')}</textarea></div>
  <h2>Pregunta 3 · Sector o nicho industrial a diagnosticar</h2><div class="sectors">${Object.keys(SECTORS).map(k=>`<button class="sec ${S.sector===k?'on':''}" data-s="${k}"><span>${SECTORS[k].i}</span>${esc(SECTORS[k].n)}</button>`).join('')}</div>
  ${S.sector==='otro'?`<div class="field"><label>Describe el sector o el tipo de diagnóstico</label><input id="f_otro" value="${esc(S.otroText||'')}" placeholder="Ej.: fundición, ferroviario, diagnóstico de costos…"></div>`:''}
  ${histHTML()}
  <button class="btn primary" id="go">Continuar al encuadre (preguntas 4 a 8) →</button>`;
  document.querySelectorAll('.sec').forEach(b=>b.onclick=()=>{S.sector=b.dataset.s;readMeta();renderStart();});
  document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{const x=histGet()[+b.dataset.open];if(x)openState(x.state);});
  document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(!confirm('¿Eliminar este diagnóstico guardado?'))return;const h=histGet();h.splice(+b.dataset.del,1);try{localStorage.setItem('recsi-gws-hist',JSON.stringify(h));}catch(e){}renderStart();});
  $('f_imp').onchange=e=>{if(e.target.files[0])importEvidence(e.target.files[0]);};
  $('go').onclick=()=>{readMeta();if(!S.meta.empresa.trim()){note('Escribe el nombre de la empresa.');return;}if(!S.sector){note('Elige el sector del cliente.');return;}if(S.sector==='otro'&&!(S.otroText||'').trim()){note('Describe el sector o el tipo de diagnóstico.');return;}if(!S.reto.texto.trim()){note('Registra el principal reto en palabras del cliente.');return;}if(!(S.reto.medicion||'').trim()){note('Registra cómo miden hoy el impacto del reto (o escribe «No se mide»).');return;}
    S.qs=buildQuestions(S.sector);S.ans={};S.p1={};S.imp={};S.reto.links=null;S.step=1;save();render();window.scrollTo(0,0);};
}
function readMeta(){const ot=$('f_otro');if(ot){S.otroText=ot.value;SECTORS.otro.n=ot.value.trim()||'Otro sector o tipo de diagnóstico';}const rt=$('f_reto');if(rt)S.reto.texto=rt.value;const rm=$('f_med');if(rm)S.reto.medicion=rm.value;['empresa','contacto','puesto','celular','email','decision','area','consultor','fecha'].forEach(k=>{const e=$('f_'+k);if(e)S.meta[k]=e.value;});}
function renderQ(q){
  const a=S.ans[q.id]||{l:'',src:'obs',ev:''};
  $('main').innerHTML=`<div class="chips"><span class="chip">${esc(DIMS[q.dim].n)}</span><span class="chip alt">${esc(SECTORS[S.sector].n)}</span>${q.spec?'<span class="chip hot">Específica del sector</span>':''}</div>
  <h1 class="q">${esc(q.t)}</h1>
  <div class="hint">Qué observar: ${esc(q.hint)}</div>
  <div class="opts">${['A','B','C'].map(l=>`<button class="opt ${a.l===l?'on':''}" data-l="${l}"><b>${l}</b><span>${esc(q.o[l])}</span></button>`).join('')}
  <button class="opt d ${a.l==='D'?'on':''}" data-l="D"><b>D</b><span>No pude observarlo / sin evidencia (queda como hipótesis por validar)</span></button></div>
  <div class="field"><label>Fuente</label><select id="src">${Object.keys(SRC).map(k=>`<option value="${k}" ${a.src===k?'selected':''}>${SRC[k]}</option>`).join('')}</select></div>
  <div class="field"><label>Evidencia (dato, documento o lo que se vio)</label><textarea id="ev" rows="2" placeholder="Ej.: setup de 95 min cronometrado en la máquina 3">${esc(a.ev)}</textarea></div>
  <div class="nav"><button class="btn" id="back">← Atrás</button><button class="btn primary" id="next">${S.step===NT?'Módulo de impacto y decisión →':'Siguiente →'}</button></div>`;
  const cur=()=>{S.ans[q.id]=S.ans[q.id]||{l:'',src:'obs',ev:''};return S.ans[q.id];};
  document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{cur().l=b.dataset.l;save();document.querySelectorAll('.opt').forEach(x=>x.classList.toggle('on',x===b));});
  $('src').onchange=e=>{cur().src=e.target.value;save();};
  $('ev').oninput=e=>{cur().ev=e.target.value;save();};
  $('back').onclick=()=>{S.step--;save();render();window.scrollTo(0,0);};
  $('next').onclick=()=>{const x=S.ans[q.id];if(!x||!x.l){note('Elige una opción (A, B, C o D) para continuar.');return;}S.step++;save();render();window.scrollTo(0,0);};
}
function renderCtx(q){
  const ST=q.mod?S.imp:S.p1;
  const a=ST[q.id]||{l:'',ev:''},sug=q.sug&&q.sug[S.sector];
  const ks=Object.keys(q.o);
  $('main').innerHTML=`<div class="chips"><span class="chip">${q.mod?'Impacto y decisión':q.id==='P6'||q.id==='P7'?'Gemba Walk en piso':'Encuadre'}</span><span class="chip alt">${esc(SECTORS[S.sector].n)}</span></div>
  <h1 class="q">${esc(q.t)}</h1><div class="hint">${esc(q.hint)}</div>
  <div class="opts">${ks.map(l=>`<button class="opt ${a.l===l?'on':''}" data-l="${l}"><b>${l}</b><span>${esc(q.o[l])}${sug===l?' <em>(típica del sector)</em>':''}</span></button>`).join('')}</div>
  <div class="field"><label>Evidencia u observación</label><textarea id="ev" rows="2">${esc(a.ev)}</textarea></div>
  <div class="nav"><button class="btn" id="back">← Atrás</button><button class="btn primary" id="next">Siguiente →</button></div>`;
  const cur=()=>{ST[q.id]=ST[q.id]||{l:'',ev:''};return ST[q.id];};
  document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{cur().l=b.dataset.l;save();document.querySelectorAll('.opt').forEach(x=>x.classList.toggle('on',x===b));});
  $('ev').oninput=e=>{cur().ev=e.target.value;save();};
  $('back').onclick=()=>{S.step--;save();render();window.scrollTo(0,0);};
  $('next').onclick=()=>{const x=ST[q.id];if(!x||!x.l){note('Elige una opción para continuar.');return;}S.step++;save();render();window.scrollTo(0,0);};
}
function renderReto(){
  const r=S.reto,sel=linksSel();
  $('main').innerHTML=`<div class="chips"><span class="chip hot">Pregunta abierta · Gemba Walk</span></div>
  <h1 class="q">Máximo reto del cliente: validar su impacto en costo por pieza, capacidad, calidad o entrega</h1>
  <div class="hint">Confirma o ajusta el reto con lo que se observó en el piso y vincula las preguntas que lo explican.</div>
  <div class="field"><label>Reto según el cliente (textual)</label><textarea id="r_t" rows="3">${esc(r.texto)}</textarea></div>
  <div class="field"><label>Lo observado en el gemba que lo confirma o lo contradice</label><textarea id="r_o" rows="3">${esc(r.obs)}</textarea></div>
  <div class="row"><div class="field"><label>Tipo de impacto principal</label><select id="r_ty">${RETO_TYPES.map(t=>`<option ${r.tipo===t?'selected':''}>${t}</option>`).join('')}</select></div>
  <div class="field"><label>Impacto estimado</label><input id="r_i" value="${esc(r.impacto)}" placeholder="Ej.: 30 h/mes de máquina parada"></div></div>
  <div class="field"><label>Meta que desea el cliente</label><input id="r_m" value="${esc(r.meta)}" placeholder="Ej.: reducir setup de 90 a 45 min"></div>
  <h2>Trazabilidad: ¿qué preguntas explican este reto?</h2><p class="sub">Se sugieren las respuestas C. Ajusta marcando o desmarcando.</p>
  <div class="links">${S.qs.map(q=>{const a=S.ans[q.id];return `<label class="lk"><input type="checkbox" value="${q.id}" ${sel.includes(q.id)?'checked':''}><span><b>${q.id}</b> ${esc(DIMS[q.dim].n)} · respuesta ${a&&a.l?a.l:'—'}</span></label>`;}).join('')}</div>
  <div class="nav"><button class="btn" id="back">← Atrás</button><button class="btn primary" id="fin">Ver resultado y reporte →</button></div>`;
  const rd=()=>{r.texto=$('r_t').value;r.obs=$('r_o').value;r.tipo=$('r_ty').value;r.impacto=$('r_i').value;r.meta=$('r_m').value;r.links=[...document.querySelectorAll('.lk input:checked')].map(i=>i.value);save();};
  document.querySelectorAll('#main input,#main textarea,#main select').forEach(e=>e.addEventListener('input',rd));
  document.querySelectorAll('.lk input').forEach(e=>e.addEventListener('change',rd));
  $('back').onclick=()=>{rd();S.step--;save();render();};
  $('fin').onclick=()=>{rd();if(!r.texto.trim()){note('Registra el reto en palabras del cliente.');return;}S.step++;save();render();window.scrollTo(0,0);};
}
/* ---------- causa raíz (Fase 3) ---------- */
const DIM_MIT={D1:'SMED',D2:'CORTE',D3:'GDT',D4:'EMP',D5:'EMP'};
function dimAction(d,pct){
  const s=sem(pct),m=METHODS[DIM_MIT[d]];
  if(s.k==='r')return 'INDISPENSABLE: '+DIMS[d].fix+' Mitigación de errores: '+m.mit;
  if(s.k==='a')return 'PRECAUCIÓN: '+DIMS[d].fix+' Prevención: '+m.mit;
  if(s.k==='v')return 'Mantener el estándar actual y auditarlo periódicamente.';
  return 'Faltan respuestas medidas en esta dimensión.';
}
function causes(c){
  const g=d=>c.dims[d]==null?0:(100-c.dims[d])/10;
  const sig={EMP:0,SMED:0,CORTE:0,GDT:0},p=S.p1;
  const add=(k,v)=>{sig[k]+=v;};
  const l=id=>p[id]&&p[id].l;
  if(l('P4')==='A')add('EMP',2);if(l('P4')==='B'){add('EMP',1);add('CORTE',1);}if(l('P4')==='C')add('CORTE',1);
  if(l('P5')==='A')add('EMP',2);if(l('P5')==='B'){add('EMP',1);add('CORTE',1);}if(l('P5')==='C')add('EMP',1);
  if(l('P6')==='A'||l('P6')==='B')add('SMED',2);if(l('P6')==='C')add('GDT',1);
  if(l('P7')==='A')add('CORTE',2);if(l('P7')==='B')add('CORTE',1);if(l('P7')==='C'){add('GDT',1);add('CORTE',1);}
  if(S.sector==='talento')add('EMP',2);
  const base={SMED:g('D1'),CORTE:g('D2'),GDT:g('D3'),EMP:(g('D4')+g('D5'))/2};
  const r=Object.keys(base).map(k=>({k,v:Math.round((base[k]+sig[k]*1.5)*10)/10,sig:sig[k],gap:Math.round(base[k]*10)/10})).sort((x,y)=>y.v-x.v);
  return r;
}
function impactRead(){
  const g=id=>{const x=S.imp[id];return x&&x.l?'ABCD'.indexOf(x.l):null;};
  const sv=['M1','M2','M3','M4','M5'].map(g).filter(x=>x!=null);
  const avg=sv.length?sv.reduce((t,x)=>t+x,0)/sv.length:null;
  const lvl=avg==null?'Sin datos':avg>=2.25?'Alta':avg>=1.25?'Media':'Baja';
  const txt=id=>{const q=IMP.find(x=>x.id===id),x=S.imp[id];return x&&x.l?q.o[x.l]:'sin respuesta';};
  const resp=g('M6'),apr=g('M7');
  const ready=resp==null?'Sin datos':(resp<=1&&apr!=null&&apr<=1)?'Lista para decidir':(resp>=2||apr===3)?'Requiere definir responsable y decisor':'Parcial';
  return {avg,lvl,txt,ready};
}
function packageFor(idx){
  if(idx==null)return {n:'Por definir',d:'Faltan respuestas medidas para recomendar un paquete.'};
  if(idx<40)return {n:'Elite / Gold',d:'Madurez baja en varios frentes: intervención integral, con acompañamiento cercano.'};
  if(idx<65)return {n:'Silver / Gold',d:'Hay bases, pero con brechas relevantes: alcance medio priorizando las dimensiones críticas.'};
  if(idx<85)return {n:'Bronce / Silver',d:'Operación relativamente estable: diagnóstico focalizado y quick wins específicos.'};
  return {n:'Retainer de seguimiento',d:'Madurez alta: seguimiento periódico más que intervención mayor.'};
}
function riesgo(idx){const k=sem(idx).k;return k==='n'?'Sin datos':k==='r'?'Alto':k==='a'?'Medio':'Bajo';}
function waText(){
  const c=compute(),cs=causes(c),m=METHODS[cs[0].k],sec=SECTORS[S.sector];
  const reto=S.reto.texto.length>170?S.reto.texto.slice(0,167)+'…':S.reto.texto;
  return '🚨 *DIAGNÓSTICO DE CONSULTORÍA CNC & MANUFACTURA*\n🏢 *Empresa:* '+S.meta.empresa+'\n🏭 *Sector:* '+sec.n+'\n🎯 *Reto Principal:* '+reto+'\n\n📊 *Hallazgos Clave (Gemba Walk):*\n• Índice de madurez: '+(c.idx==null?'sin datos':c.idx+'/100 ('+level(c.idx)+')')+'\n• Causa Raíz Detectada: '+m.causa+'\n• Nivel de Riesgo Operativo: '+riesgo(c.idx)+'\n• Impacto de no actuar (declarado): '+impactRead().lvl+'\n\n💡 *Propuesta de Intervención Recomendada:*\n• *Metodología:* '+m.n+'\n• *Enfoque:* '+m.foco+'\n• *Beneficio Clave:* reducir al máximo posible el scrap, los paros y el desperdicio de herramental para que el CPU tenga mayor margen.\n• *Paquete sugerido:* '+packageFor(c.idx).n+'\n\n📄 *Informe Completo:* PDF adjunto para revisión de Dirección / Operaciones.\n🤝 *Siguiente Paso:* Coordinar Gemba Walk de confirmación presencial sin costo.';
}
/* ---------- reporte (modelo de bloques) ---------- */
function reportModel(){
  const c=compute(),sec=SECTORS[S.sector],rr=retoRead(),ids=linksSel(),cs=causes(c),m=METHODS[cs[0].k];
  const dl=Object.keys(c.dims).filter(d=>c.dims[d]!=null).sort((a,b)=>c.dims[a]-c.dims[b]);
  const weak=dl.slice(0,2),strong=dl[dl.length-1];
  const gaps=c.num.slice().sort((a,b)=>a.s-b.s).filter(x=>x.s<3).slice(0,6);
  const hips=c.sc.filter(x=>x.a.l==='D');
  const P=id=>{const q=P1.find(x=>x.id===id),a=S.p1[id];return a&&a.l?q.o[a.l]:'sin respuesta';};
  const B=[];
  B.push({h:'1. Resumen ejecutivo y perfil del diagnóstico',p:[
   `${S.meta.empresa}${S.meta.area?' · '+S.meta.area:''} · Sector: ${sec.n} (referencia: ${sec.norma}).`,
   `Principal reto del área según el cliente: «${S.reto.texto}».`,
   `Cómo se mide hoy el impacto del reto: «${S.reto.medicion||'sin registro'}».${/^\s*(no se mide|no|nada|ninguno|ninguna|no medimos)/i.test(S.reto.medicion||'')?' Sin medición actual: la primera acción es establecer la línea base del reto (costo, tiempo, calidad y productividad).':''}`,
   `Índice de madurez operativa: ${c.idx==null?'sin datos':c.idx+'/100 ('+level(c.idx)+')'} · Riesgo operativo: ${riesgo(c.idx)}. Respuestas: ${c.cnt.conf} confirmadas, ${c.cnt.decl} declaradas sin verificar, ${c.cnt.hip} hipótesis por validar.`,
   weak.length?`Mayor brecha: ${weak.map(d=>DIMS[d].n+' ('+c.dims[d]+'%)').join(' y ')}. Dimensión más sólida: ${DIMS[strong].n} (${c.dims[strong]}%).`:'Sin suficientes respuestas medidas para priorizar dimensiones.']});
  B.push({h:'2. Diagnóstico de causa raíz y síntomas críticos',p:[
   `Causa raíz dominante: ${m.causa}.`,
   `Encuadre: producción — ${P('P3')} Estabilidad — ${P('P4')} Documentación — ${P('P5')}`,
   `Gemba Walk: setups — ${P('P6')} Corte — ${P('P7')}`,
   'Ponderación de causas (brecha del checklist + señales del Gemba; mayor = más probable):'],
   ul:cs.map(x=>`${METHODS[x.k].causa}: ${x.v} (brecha ${x.gap}, señales ${x.sig})`)});
  B.push({h:'2.1 Reto operativo y concordancia',p:[
   S.reto.obs?`Observado en el gemba: ${S.reto.obs}`:'Observado en el gemba: sin registro.',
   `Impacto principal: ${S.reto.tipo}${S.reto.impacto?' · '+S.reto.impacto:''}${S.reto.meta?' · Meta: '+S.reto.meta:''}.`,
   `Preguntas vinculadas: ${ids.length?ids.join(', '):'ninguna'}. Resultado: ${rr.t}. ${rr.d}`]});
  B.push({h:'2.1 Semáforo por dimensión y acciones correctivas',p:['Verde (75–100): óptimo. Amarillo (50–74): precaución. Rojo (0–49): indispensable tomar acciones correctivas, con su mitigación de errores.',`Índice global: ${c.idx==null?'sin datos':c.idx+'/100 — '+sem(c.idx).label}.`],table:{head:['Dimensión','%','Semáforo','Acción y mitigación de errores'],rows:Object.keys(DIMS).sort((x,y)=>(c.dims[x]==null?101:c.dims[x])-(c.dims[y]==null?101:c.dims[y])).map(d=>[DIMS[d].n,c.dims[d]==null?'—':c.dims[d]+'%',{t:sem(c.dims[d]).label,bg:sem(c.dims[d]).c,ink:sem(c.dims[d]).ink},dimAction(d,c.dims[d])])},w:[2300,700,1500,4860]});
  B.push({h:'2.2 Matriz de hallazgos del checklist (trazabilidad)',table:{head:['ID','Dimensión','Respuesta','Fuente','Estatus','Evidencia'],rows:S.qs.map(q=>{const a=S.ans[q.id]||{};return [q.id,DIMS[q.dim].n,a.l?(a.l==='D'?'D · sin evidencia':a.l+' · '+q.o[a.l]):'—',a.l&&a.l!=='D'?SRC[a.src]:'—',status(a)||'—',a.ev||'—'];})}});
  B.push({h:'3. Propuesta de intervención técnica',p:[
   `Enfoque: ${m.foco}`,
   `Alcance: Fase 1 línea base y Gemba de confirmación (días 1–30); Fase 2 intervención al pie de máquina (días 31–60); Fase 3 estandarización y sostenimiento (días 61–90). Las horas de acompañamiento in-situ se definen con la línea base y el alcance acordado.`,
   `Propuesta de valor: ${m.n}. ${m.mit}`,
   'Entregables metodológicos:'],ul:m.ent.concat(weak.slice(0,2).map(d=>DIMS[d].fix))});
  const im=impactRead(),pk=packageFor(c.idx),T=im.txt;
  B.push({h:'3.1 Impacto económico y decisión (declarado por el cliente)',p:[
   `Costo de no actuar: ${im.lvl}. Horas perdidas por semana: ${T('M1')} Costo mensual estimado: ${T('M2')}`,
   `Si el problema sigue 6 meses: ${T('M3')} Urgencia: ${T('M4')} Valor de resolverlo: ${T('M5')}`,
   `Decisión y adopción: ${im.ready}. Responsable interno: ${T('M6')} Aprueba: ${T('M7')} Objeción probable: ${T('M8')}`,
   `Objetivo a 3–6 meses: ${T('M9')} Información hoy: ${T('M10')}`,
   `Paquete sugerido como punto de partida: ${pk.n}. ${pk.d} Las cifras de impacto son declaradas por el cliente y se validan con datos en el gemba de confirmación.`]});
  B.push({h:'4. Matriz de beneficios y prioridad de solución',p:['El objetivo es reducir al máximo posible el scrap, los paros y el consumo de herramental para que el costo por unidad (CPU) tenga mayor margen. El avance se mide contra la línea base del cliente; no es una garantía de resultado.'],
   ul:[
   'Prioridad 1 (corto plazo): reducir al máximo posible el scrap de arranque y eliminar los paros por setup.',
   'Prioridad 2 (mediano plazo): ampliar el margen del CPU, proteger el herramental y estandarizar SOP entre turnos.',
   'Prioridad 3 (largo plazo): emitir constancias oficiales (STPS DC-3 / SEP-CONOCER) y formar instructores internos.']
   .concat(gaps.length?['Brechas medidas a atender primero: '+gaps.map(x=>x.q.id+' ('+DIMS[x.q.dim].n.split('. ')[1]+')').join('; ')+'.']:[])
   .concat(hips.length?['Hipótesis por validar en el gemba de confirmación: '+hips.map(x=>x.q.id).join(', ')+'.']:[])});
  B.push({h:'5. Siguiente paso',p:['Coordinar el Gemba Walk de confirmación presencial, validar la línea base de los indicadores del reto y acordar el alcance de la fase 1 con el responsable del área.']});
  return {B,c};
}
function bHTML(B){return B.map(b=>`<h2>${esc(b.h)}</h2>`+(b.p?b.p.map(x=>`<p>${esc(x)}</p>`).join(''):'')+(b.ul?`<ul>${b.ul.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'')+(b.p2?`<p>${esc(b.p2)}</p>`:'')+(b.table?`<table class="p-table">${(()=>{const w=b.w||[600,1700,2900,1200,1300,1660],t=w.reduce((x,y)=>x+y,0);return `<colgroup>${w.map(x=>`<col style="width:${(x/t*100).toFixed(1)}%">`).join('')}</colgroup>`;})()}<thead><tr>${b.table.head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${b.table.rows.map(r=>`<tr>${r.map(x=>(x&&typeof x==='object')?`<td style="background:${x.bg};color:${x.ink};font-weight:bold">${esc(x.t)}</td>`:`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`:'')).join('');}
function metaHTML(){const m=S.meta;const r=(l,v)=>`<td><b>${l}</b></td><td>${esc(v||'—')}</td>`;return `<table class="p-meta"><tr>${r('Empresa',m.empresa)}${r('Fecha',m.fecha)}</tr><tr>${r('Contacto',m.contacto)}${r('Puesto',m.puesto)}</tr><tr>${r('Celular',m.celular)}${r('Correo',m.email)}</tr><tr>${r('Decisión',m.decision)}${r('Consultor',m.consultor)}</tr><tr>${r('Sector',SECTORS[S.sector].n)}${r('Área',m.area)}</tr></table>`;}
function buildPrintHTML(){const r=reportModel();return `<div class="p-eyebrow">RECSI CNC · Red Especializada y Certificada en Servicios de Ingeniería CNC</div><h1>Diagnóstico Gemba Walk · ${esc(SECTORS[S.sector].n)}</h1>${metaHTML()}${bHTML(r.B)}<div class="p-footer">RECSI CNC · Diagnóstico de consultoría. Los beneficios son hipótesis a validar con datos del cliente; este documento no sustituye una auditoría de cumplimiento.</div>`;}
function reportText(){const r=reportModel();let t='DIAGNÓSTICO GEMBA WALK · RECSI CNC\n'+S.meta.empresa+' · '+SECTORS[S.sector].n+' · '+S.meta.fecha+'\n\n';r.B.forEach(b=>{t+=b.h.toUpperCase()+'\n';(b.p||[]).forEach(x=>t+=x+'\n');(b.ul||[]).forEach(x=>t+='• '+x+'\n');if(b.p2)t+=b.p2+'\n';if(b.table)b.table.rows.forEach(r=>t+=r.map(x=>x&&typeof x==='object'?x.t:x).slice(0,4).join(' | ')+'\n');t+='\n';});return t;}
function gaugeHTML(c){
  const R=80,cx=100,cy=100,pt=v=>{const t=Math.PI*(1-v/100);return [cx+R*Math.cos(t),cy-R*Math.sin(t)];};
  const arc=(v0,v1,col)=>{const p0=pt(v0),p1=pt(v1);return `<path d="M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} A${R} ${R} 0 0 1 ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}" stroke="${col}" stroke-width="16" fill="none"/>`;};
  const s=sem(c.idx),n=c.idx==null?null:pt(c.idx),nd=n?[cx+(R-14)*(n[0]-cx)/R,cy+(R-14)*(n[1]-cy)/R]:null;
  return `<div class="gauge"><svg viewBox="0 0 200 118" role="img" aria-label="Índice ${c.idx==null?'sin datos':c.idx+' de 100, '+s.label}">${arc(0,50,'#D8464A')}${arc(50,75,'#EF9F27')}${arc(75,100,'#1D9E75')}${n?(()=>{const f=(k)=>[cx+k*(n[0]-cx)/R,cy+k*(n[1]-cy)/R];const p1=f(R-14),p2=f(R+8);return `<line x1="${p1[0].toFixed(1)}" y1="${p1[1].toFixed(1)}" x2="${p2[0].toFixed(1)}" y2="${p2[1].toFixed(1)}" stroke="#F3F1EA" stroke-width="4"/>`;})():''}<text x="100" y="90" text-anchor="middle" font-size="26" font-weight="700" fill="${s.c}">${c.idx==null?'—':c.idx}</text><text x="100" y="108" text-anchor="middle" font-size="9" fill="#F3F1EA">/100</text></svg>
  <div class="gl" style="background:${s.c};color:${s.ink}">${esc(s.label)} · ${esc(s.msg)}</div><div class="sub" style="text-align:center">${esc(S.meta.empresa)} · ${esc(SECTORS[S.sector].n)}</div></div>`;
}
function renderResult(){
  const r=reportModel(),c=r.c;
  $('main').innerHTML=`${gaugeHTML(c)}
  <div class="dimbars">${Object.keys(DIMS).map(d=>{const s=sem(c.dims[d]);return `<div class="db"><span>${DIMS[d].n}</span><div class="tr"><i style="width:${c.dims[d]||0}%;background:${s.c}"></i><u style="left:50%"></u><u style="left:75%"></u></div><b style="color:${s.c}">${c.dims[d]==null?'—':c.dims[d]+'%'}</b><em style="background:${s.c};color:${s.ink}">${s.short}</em></div>`;}).join('')}</div>
  <div class="legend"><span><i style="background:#1D9E75"></i>Verde · óptimo</span><span><i style="background:#EF9F27"></i>Amarillo · precaución</span><span><i style="background:#D8464A"></i>Rojo · acción correctiva indispensable</span></div>
  <div class="actions"><button class="btn primary" id="sh">Compartir PDF por WhatsApp →</button><button class="btn" id="dl">Descargar PDF</button><button class="btn" id="sd">Compartir Word editable</button><button class="btn" id="ev">Guardar evidencia (.json)</button><button class="btn" id="dd">Descargar Word editable (.docx)</button><button class="btn" id="cp">Copiar reporte completo</button><button class="btn" id="wc">Copiar resumen para WhatsApp</button><a class="btn" id="wa" target="_blank" rel="noopener">Abrir WhatsApp con el resumen</a></div>
  <p class="sub">En el celular se abre el menú de compartir (elige WhatsApp). En computadora el PDF se descarga para adjuntarlo.</p>
  <div class="report">${metaHTML()}${bHTML(r.B)}</div>
  <div class="nav"><button class="btn" id="back">← Editar respuestas</button><button class="btn" id="new">Nuevo diagnóstico</button></div>`;
  $('wa').href='https://wa.me/?text='+encodeURIComponent(waText());$('wc').onclick=async()=>{try{await navigator.clipboard.writeText(waText());note('Resumen copiado. Pégalo en WhatsApp.',true);}catch(e){note('No se pudo copiar automáticamente.');}};$('sh').onclick=sharePdf;$('sd').onclick=shareDocFile;$('dd').onclick=downloadDocFile;$('ev').onclick=downloadEvidence;histPut();$('dl').onclick=downloadPdfFile;
  $('cp').onclick=async()=>{try{await navigator.clipboard.writeText(reportText());note('Reporte copiado. Pégalo en WhatsApp o correo.',true);}catch(e){note('No se pudo copiar automáticamente.');}};
  $('back').onclick=()=>{S.step=NM+1;save();render();};
  $('new').onclick=()=>{if(confirm('¿Borrar este diagnóstico y empezar uno nuevo?')){try{localStorage.removeItem('recsi-gws');}catch(e){}location.reload();}};
}
/* ---------- PDF ---------- */
function pdfFileName(){const e=(S.meta.empresa||'diagnostico').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'');return 'Gemba-Walk-RECSI-CNC-'+e+'.pdf';}
function makePdfBlob(){return new Promise(function(res,rej){if(typeof html2pdf==='undefined'){rej(new Error('html2pdf no cargó'));return;}
  const el=document.createElement('div');el.className='pdf-doc';el.innerHTML=buildPrintHTML();
  html2pdf().set({margin:[10,10,12,10],filename:pdfFileName(),image:{type:'jpeg',quality:0.95},html2canvas:{scale:1.6,useCORS:true,backgroundColor:'#ffffff'},jsPDF:{unit:'mm',format:'letter',orientation:'portrait'},pagebreak:{mode:['css','legacy'],avoid:['li','tr','h2','h3']}}).from(el).outputPdf('blob').then(res).catch(rej);});}

async function sharePdf(){note('Generando el PDF, espera unos segundos…',true);
  try{const b=await makePdfBlob(),n=pdfFileName(),f=new File([b],n,{type:'application/pdf'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Diagnóstico Gemba Walk RECSI CNC',text:waText()});note('PDF listo. Elige WhatsApp en el menú para enviarlo.',true);}
    else{saveMsg(await saveFile(b,n),'PDF');}
  }catch(e){if(e&&e.name==='AbortError')return;note('No se pudo generar el PDF. Usa "Copiar reporte completo" y pégalo en WhatsApp.',false);}}

/* ---------- guardado de archivos (funciona en la app web y dentro del visor de artefactos) ---------- */
async function saveFile(blob,name){
  try{
    if(window.claude&&typeof claude.use==='function'){
      const dl=await claude.use('downloads');
      if(dl){await dl.save({filename:name,data:blob});return 'ok';}
    }
  }catch(e){
    if(e&&e.code==='declined')return 'declined';
    if(e&&e.code==='host_unavailable')return 'nohost';
  }
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(u);a.remove();},4000);return 'ok';
}
function saveMsg(r,label){
  if(r==='declined')note('Descarga cancelada. Puedes intentarlo de nuevo.',false);
  else if(r==='nohost')note('Esta app no puede guardar archivos. Ábrela en un navegador o en una computadora.',false);
  else note(label+': archivo guardado. Revisa tus descargas.',true);
}
async function downloadPdfFile(){note('Generando el PDF, espera unos segundos…',true);
  try{const b=await makePdfBlob();saveMsg(await saveFile(b,pdfFileName()),'PDF');}
  catch(e){note('No se pudo generar el PDF. Usa "Copiar reporte completo".',false);}}
/* ---------- Word editable (.docx real, sin librerías) ---------- */
function docFileName(){return pdfFileName().replace(/\.pdf$/,'.docx');}
const CRC=(function(){const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
function crc32(u){let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
function zipStore(files,type){
  const enc=new TextEncoder(),parts=[],cd=[];let off=0;
  files.forEach(f=>{const nm=enc.encode(f.name),d=enc.encode(f.data),crc=crc32(d),sz=d.length;
    const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(12,0x21,true);h.setUint32(14,crc,true);h.setUint32(18,sz,true);h.setUint32(22,sz,true);h.setUint16(26,nm.length,true);
    parts.push(new Uint8Array(h.buffer),nm,d);
    const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(14,0x21,true);c.setUint32(16,crc,true);c.setUint32(20,sz,true);c.setUint32(24,sz,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);
    cd.push(new Uint8Array(c.buffer),nm);off+=30+nm.length+sz;});
  const cdSize=cd.reduce((t,x)=>t+x.length,0),e=new DataView(new ArrayBuffer(22));
  e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cdSize,true);e.setUint32(16,off,true);
  return new Blob(parts.concat(cd,[new Uint8Array(e.buffer)]),{type:type});
}
const xe=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function wr(text,o){o=o||{};return '<w:r><w:rPr>'+(o.b?'<w:b/>':'')+(o.c?'<w:color w:val="'+o.c+'"/>':'')+'<w:sz w:val="'+(o.sz||21)+'"/></w:rPr><w:t xml:space="preserve">'+xe(text)+'</w:t></w:r>';}
function wp(text,o){o=o||{};return '<w:p><w:pPr><w:spacing w:before="'+(o.sp||0)+'" w:after="60"/>'+(o.bdr?'<w:pBdr><w:left w:val="single" w:sz="18" w:space="6" w:color="D85A30"/></w:pBdr>':'')+(o.ind?'<w:ind w:left="'+o.ind+'" w:hanging="220"/>':'')+'</w:pPr>'+wr(text,o)+'</w:p>';}
function wtbl(rows,head,w,borders){
  const tot=w.reduce((t,x)=>t+x,0),bd=borders?'<w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(s=>'<w:'+s+' w:val="single" w:sz="4" w:space="0" w:color="CCCCCC"/>').join('')+'</w:tblBorders>':'';
  const cell=(t,i,h)=>{const o=t&&typeof t==='object';const fill=h?'0C2340':o?t.bg.replace('#',''):null;const col=h?'FFFFFF':o?t.ink.replace('#',''):null;return '<w:tc><w:tcPr><w:tcW w:w="'+w[i]+'" w:type="dxa"/>'+(fill?'<w:shd w:val="clear" w:color="auto" w:fill="'+fill+'"/>':'')+'</w:tcPr><w:p><w:pPr><w:spacing w:after="20"/></w:pPr>'+wr(o?t.t:t,{sz:17,b:h||o,c:col})+'</w:p></w:tc>';};
  const tr=(r,h)=>'<w:tr>'+(h?'<w:trPr><w:tblHeader/></w:trPr>':'')+r.map((t,i)=>cell(t,i,h)).join('')+'</w:tr>';
  return '<w:tbl><w:tblPr><w:tblW w:w="'+tot+'" w:type="dxa"/>'+bd+'<w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="70" w:type="dxa"/><w:right w:w="70" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'+w.map(x=>'<w:gridCol w:w="'+x+'"/>').join('')+'</w:tblGrid>'+(head?tr(head,true):'')+rows.map(r=>tr(r,false)).join('')+'</w:tbl>';
}
function buildDocxBlob(){
  const m=S.meta,r=reportModel(),B=r.B;let x='';
  x+=wp('RECSI CNC · Red Especializada y Certificada en Servicios de Ingeniería CNC',{sz:16,c:'0C2340'});
  x+=wp('Diagnóstico Gemba Walk · '+SECTORS[S.sector].n,{sz:36,b:true,c:'0C2340',sp:60});
  const mr=[['Empresa',m.empresa,'Fecha',m.fecha],['Contacto',m.contacto,'Puesto',m.puesto],['Celular',m.celular,'Correo',m.email],['Decisión',m.decision,'Consultor',m.consultor],['Sector',SECTORS[S.sector].n,'Área',m.area]].map(q=>q.map(v=>v||'—'));
  x+=wtbl(mr,null,[1300,3380,1300,3380],false);
  B.forEach(b=>{
    x+=wp(b.h,{sz:26,b:true,c:'0C2340',sp:240,bdr:true});
    (b.p||[]).forEach(t=>x+=wp(t));
    (b.ul||[]).forEach(t=>x+=wp('•  '+t.replace(/^\d+\.\s/,''),{ind:360}));
    if(b.p2)x+=wp(b.p2);
    if(b.table)x+=wtbl(b.table.rows,b.table.head,b.w||[600,1700,2900,1200,1300,1660],true);
  });
  x+=wp('RECSI CNC · Diagnóstico de consultoría. Las cifras de impacto son declaradas por el cliente y los beneficios son hipótesis a validar con datos; este documento no sustituye una auditoría de cumplimiento.',{sz:16,c:'666666',sp:240});
  const doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+x+'<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>';
  return zipStore([
    {name:'[Content_Types].xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'},
    {name:'_rels/.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'},
    {name:'word/document.xml',data:doc}],'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
}
async function downloadDocFile(){try{saveMsg(await saveFile(buildDocxBlob(),docFileName()),'Word editable');}catch(e){note('No se pudo generar la versión editable.',false);}}
async function shareDocFile(){try{const b=buildDocxBlob(),f=new File([b],docFileName(),{type:b.type});
  if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Diagnóstico Gemba Walk RECSI CNC (editable)',text:waText()});}
  else saveMsg(await saveFile(b,docFileName()),'Word editable');
}catch(e){if(e&&e.name==='AbortError')return;note('No se pudo compartir la versión editable.',false);}}
/* ---------- evidencia: respaldo .json, historial y recarga ---------- */
function evidenceFileName(){return pdfFileName().replace(/^Gemba-Walk-/,'Evidencia-Gemba-').replace(/\.pdf$/,'.json');}
function snapshot(){return JSON.stringify({app:'recsi-gws',v:2,saved:new Date().toISOString(),state:S});}
async function downloadEvidence(){try{saveMsg(await saveFile(new Blob([snapshot()],{type:'application/json'}),evidenceFileName()),'Evidencia');}catch(e){note('No se pudo guardar la evidencia.',false);}}
function histGet(){try{return JSON.parse(localStorage.getItem('recsi-gws-hist')||'[]');}catch(e){return [];}}
function histPut(){try{const id=[S.meta.empresa,S.meta.fecha,S.sector].join('|'),h=histGet().filter(x=>x.id!==id);h.unshift({id,empresa:S.meta.empresa,fecha:S.meta.fecha,sector:S.sector,sectorName:SECTORS[S.sector].n,saved:new Date().toISOString(),state:S});localStorage.setItem('recsi-gws-hist',JSON.stringify(h.slice(0,40)));}catch(e){}}
function openState(st){S=st;S.p1=S.p1||{};S.imp=S.imp||{};S.qs=buildQuestions(S.sector);if(S.otroText)SECTORS.otro.n=S.otroText;S.step=NM+2;save();render();window.scrollTo(0,0);}
function importEvidence(file){const fr=new FileReader();fr.onload=()=>{try{const o=JSON.parse(fr.result);if(!o||o.app!=='recsi-gws'||!o.state||!o.state.sector)throw 0;openState(o.state);note('Evidencia cargada.',true);}catch(e){note('Ese archivo no es una evidencia válida de este diagnóstico.',false);}};fr.readAsText(file);}

load();render();

/* ---------- sin conexión + actualización automática ---------- */
function netStatus(){const n=$('net');if(!n)return;const on=navigator.onLine;const sw=('serviceWorker' in navigator)&&navigator.serviceWorker.controller;
  n.innerHTML=on?(sw?'<b>● En línea</b> · listo para usar sin internet · se actualiza solo':'<b>● En línea</b> · abre una vez para guardarla sin internet'):'<b class="off">● Sin conexión</b> · funcionando con la copia guardada; tus respuestas se conservan';}
window.addEventListener('online',netStatus);window.addEventListener('offline',netStatus);
if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0){
  window.addEventListener('load',()=>{
    let had=!!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(reg=>{
      const chk=()=>{if(navigator.onLine)reg.update().catch(()=>{});};chk();
      document.addEventListener('visibilitychange',()=>{if(!document.hidden)chk();});setInterval(chk,30*60*1000);
    }).catch(()=>{});
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had){note('Se instaló una versión nueva. Actualizando…',true);setTimeout(()=>location.reload(),900);}had=true;netStatus();});
    setTimeout(netStatus,600);
  });
}
netStatus();
