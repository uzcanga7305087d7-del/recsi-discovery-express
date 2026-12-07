a=open('_src/app.js').read()
def rep(o,n):
    global a
    assert o in a,o[:70]
    a=a.replace(o,n,1)
rep("const N1=5,N2=20,NT=25;","const N1=5,N2=20,NT=25,N3=10,NM=35;")
rep("let S={step:0,p1:{},meta:{empresa:'',contacto:'',consultor","let S={step:0,p1:{},imp:{},meta:{empresa:'',contacto:'',puesto:'',celular:'',email:'',decision:'',consultor")
rep("S.p1=S.p1||{};if(S.otroText)","S.p1=S.p1||{};S.imp=S.imp||{};if(S.otroText)")
rep("st<=NT?('Checklist '+(st-N1)+' de 20'):st===NT+1?'Trazabilidad del reto':'Resultado'","st<=NT?('Checklist '+(st-N1)+' de 20'):st<=NM?('Impacto y decisión '+(st-NT)+' de 10'):st===NM+1?'Trazabilidad del reto':'Resultado'")
rep("st/(NT+2)*100","st/(NM+2)*100")
rep("  if(st===NT+1)return renderReto();","  if(st<=NM)return renderCtx(IMP[st-NT-1]);\n  if(st===NM+1)return renderReto();")
rep("${S.step===NT?'Trazabilidad del reto →':'Siguiente →'}","${S.step===NT?'Módulo de impacto y decisión →':'Siguiente →'}")
rep("$('back').onclick=()=>{S.step=NT+1;save();render();};","$('back').onclick=()=>{S.step=NM+1;save();render();};")
rep("function renderCtx(q){\n  const a=S.p1[q.id]||{l:'',ev:''}","function renderCtx(q){\n  const ST=q.mod?S.imp:S.p1;\n  const a=ST[q.id]||{l:'',ev:''}")
rep("const cur=()=>{S.p1[q.id]=S.p1[q.id]||{l:'',ev:''};return S.p1[q.id];};","const cur=()=>{ST[q.id]=ST[q.id]||{l:'',ev:''};return ST[q.id];};")
rep("const x=S.p1[q.id];if(!x||!x.l){note('Elige una opción para continuar.')","const x=ST[q.id];if(!x||!x.l){note('Elige una opción para continuar.')")
rep("${q.id==='P6'||q.id==='P7'?'Gemba Walk en piso':'Encuadre'}","${q.mod?'Impacto y decisión':q.id==='P6'||q.id==='P7'?'Gemba Walk en piso':'Encuadre'}")
rep("S.ans={};S.p1={};S.reto.links=null","S.ans={};S.p1={};S.imp={};S.reto.links=null")
rep('''<div class="field"><label>Contacto y puesto</label><input id="f_contacto" value="${esc(m.contacto)}"></div>''','''<div class="row"><div class="field"><label>Nombre del contacto</label><input id="f_contacto" value="${esc(m.contacto)}"></div><div class="field"><label>Puesto</label><input id="f_puesto" value="${esc(m.puesto)}" placeholder="Ej. Gerente de Producción"></div></div>
  <div class="row"><div class="field"><label>Celular</label><input type="tel" id="f_celular" value="${esc(m.celular)}" placeholder="+52 81 0000 0000"></div><div class="field"><label>Correo electrónico</label><input type="email" id="f_email" value="${esc(m.email)}" placeholder="nombre@empresa.com"></div></div>
  <div class="field"><label>Participación en la toma de decisiones</label><select id="f_decision"><option value="">Selecciona una opción</option>${['Decisor final','Influye directamente en la decisión','Recopila información para reportar a un decisor','Sin participación en la decisión'].map(o=>`<option ${m.decision===o?'selected':''}>${o}</option>`).join('')}</select></div>''')
rep("['empresa','contacto','area','consultor','fecha']","['empresa','contacto','puesto','celular','email','decision','area','consultor','fecha']")
i=a.index("function metaHTML()");j=a.index("\n",i)
a=a[:i]+'''function metaHTML(){const m=S.meta;const r=(l,v)=>`<td><b>${l}</b></td><td>${esc(v||'—')}</td>`;return `<table class="p-meta"><tr>${r('Empresa',m.empresa)}${r('Fecha',m.fecha)}</tr><tr>${r('Contacto',m.contacto)}${r('Puesto',m.puesto)}</tr><tr>${r('Celular',m.celular)}${r('Correo',m.email)}</tr><tr>${r('Decisión',m.decision)}${r('Consultor',m.consultor)}</tr><tr>${r('Sector',SECTORS[S.sector].n)}${r('Área',m.area)}</tr></table>`;}'''+a[j:]
rep("function riesgo(idx)","""function impactRead(){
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
function riesgo(idx)""")
rep("  B.push({h:'4. Matriz de beneficios y prioridad de solución'","""  const im=impactRead(),pk=packageFor(c.idx),T=im.txt;
  B.push({h:'3.1 Impacto económico y decisión (declarado por el cliente)',p:[
   `Costo de no actuar: ${im.lvl}. Horas perdidas por semana: ${T('M1')} Costo mensual estimado: ${T('M2')}`,
   `Si el problema sigue 6 meses: ${T('M3')} Urgencia: ${T('M4')} Valor de resolverlo: ${T('M5')}`,
   `Decisión y adopción: ${im.ready}. Responsable interno: ${T('M6')} Aprueba: ${T('M7')} Objeción probable: ${T('M8')}`,
   `Objetivo a 3–6 meses: ${T('M9')} Información hoy: ${T('M10')}`,
   `Paquete sugerido como punto de partida: ${pk.n}. ${pk.d} Las cifras de impacto son declaradas por el cliente y se validan con datos en el gemba de confirmación.`]});
  B.push({h:'4. Matriz de beneficios y prioridad de solución'""")
rep("+riesgo(c.idx)+'\\n\\n💡","+riesgo(c.idx)+'\\n• Impacto de no actuar (declarado): '+impactRead().lvl+'\\n\\n💡")
rep("sin costo.';\n}","sin costo.';\n}") if False else None
rep("para que el CPU tenga mayor margen.\\n\\n📄","para que el CPU tenga mayor margen.\\n• *Paquete sugerido:* '+packageFor(c.idx).n+'\\n\\n📄")
rep("async function downloadPdfFile()","""function docFileName(){return pdfFileName().replace(/\\.pdf$/,'.doc');}
function makeDocBlob(){
  const css='body{font-family:Arial,sans-serif;font-size:11pt}h1{font-size:18pt;color:#0C2340}h2{font-size:13pt;color:#0C2340;border-left:3pt solid #D85A30;padding-left:6pt}table{border-collapse:collapse;width:100%}th{background:#0C2340;color:#fff;text-align:left;font-size:9pt}td,th{border:1px solid #ccc;padding:3pt;font-size:9pt}.p-meta td{border:none;font-size:10pt}.p-eyebrow{font-size:8pt;color:#0C2340}.p-footer{font-size:8pt;color:#666}';
  const html='<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>Diagnóstico Gemba Walk</title><style>'+css+'</style></head><body>'+buildPrintHTML()+'</body></html>';
  return new Blob(['\\ufeff',html],{type:'application/msword'});
}
async function downloadDocFile(){try{savePdf(makeDocBlob(),docFileName());note('Versión editable descargada (se abre en Word y Google Docs).',true);}catch(e){note('No se pudo generar la versión editable.',false);}}
async function shareDocFile(){try{const f=new File([makeDocBlob()],docFileName(),{type:'application/msword'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Diagnóstico Gemba Walk RECSI CNC (editable)',text:waText()});}
  else{savePdf(makeDocBlob(),docFileName());note('Se descargó la versión editable. Adjúntala en WhatsApp o correo.',false);}
}catch(e){if(e&&e.name==='AbortError')return;note('No se pudo compartir la versión editable.',false);}}
async function downloadPdfFile()""")
rep('<button class="btn" id="dl">Descargar PDF</button>','<button class="btn" id="dl">Descargar PDF</button><button class="btn" id="sd">Compartir versión editable (Word)</button><button class="btn" id="dd">Descargar versión editable (Word)</button>')
rep("$('sh').onclick=sharePdf;","$('sh').onclick=sharePdf;$('sd').onclick=shareDocFile;$('dd').onclick=downloadDocFile;")
open('_src/app.js','w').write(a)
d=open('_src/data.js').read()
if 'const IMP=' not in d:
    d+=open('_src/imp.js').read()
open('_src/data.js','w').write(d)
