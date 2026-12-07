import re
a=open('_src/app.js').read()
# 1) quitar savePdf, doc*, downloadPdfFile viejos
i=a.index("function savePdf(");j=a.index("\n",i)
a=a[:i]+"/*SAVEPDF*/"+a[j:]
i=a.index("function docFileName()");j=a.index("async function downloadPdfFile()")
k=a.index("\n",j)
a=a[:i]+"/*DOCS*/"+a[k:]
new=r'''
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
  else note(label+' guardado. Revisa tu carpeta de descargas.',true);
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
  const cell=(t,i,h)=>'<w:tc><w:tcPr><w:tcW w:w="'+w[i]+'" w:type="dxa"/>'+(h?'<w:shd w:val="clear" w:color="auto" w:fill="0C2340"/>':'')+'</w:tcPr><w:p><w:pPr><w:spacing w:after="20"/></w:pPr>'+wr(t,{sz:h?17:17,b:h,c:h?'FFFFFF':null})+'</w:p></w:tc>';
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
    if(b.table)x+=wtbl(b.table.rows,b.table.head,[600,1700,2900,1200,1300,1660],true);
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
'''
a=a.replace("/*SAVEPDF*/","").replace("/*DOCS*/",new)
# botones en resultado
a=a.replace('Compartir versión editable (Word)','Compartir Word editable').replace('Descargar versión editable (Word)','Descargar Word editable (.docx)')
a=a.replace('<button class="btn" id="dd">','<button class="btn" id="ev">Guardar evidencia (.json)</button><button class="btn" id="dd">')
a=a.replace("$('dd').onclick=downloadDocFile;","$('dd').onclick=downloadDocFile;$('ev').onclick=downloadEvidence;histPut();")
# share pdf fallback
a=a.replace("else{savePdf(b,n);note('El PDF se descargó en este equipo. Adjúntalo en WhatsApp (web o app) o en el correo.',false);}","else{saveMsg(await saveFile(b,n),'PDF');}")
# start screen: historial + importar
a=a.replace('''<button class="btn primary" id="go">''','''${histHTML()}
  <button class="btn primary" id="go">''',1)
a=a.replace("function renderStart(){","""function histHTML(){
  const h=histGet();
  return `<h2>Diagnósticos guardados</h2><p class="sub">Se guardan en este dispositivo al llegar al resultado. Para llevarlos a otro equipo usa «Guardar evidencia (.json)».</p>
  ${h.length?`<div class="links">${h.map((x,i)=>`<div class="lk"><span style="flex:1"><b>${esc(x.empresa)}</b> · ${esc(x.sectorName)} · ${esc(x.fecha)}</span><button class="btn" data-open="${i}">Abrir</button><button class="btn" data-del="${i}">✕</button></div>`).join('')}</div>`:'<p class="sub">Aún no hay diagnósticos guardados.</p>'}
  <div class="field"><label>Cargar una evidencia guardada (.json)</label><input type="file" id="f_imp" accept=".json,application/json"></div>`;
}
function renderStart(){""",1)
a=a.replace("  $('go').onclick=()=>{","""  document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{const x=histGet()[+b.dataset.open];if(x)openState(x.state);});
  document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(!confirm('¿Eliminar este diagnóstico guardado?'))return;const h=histGet();h.splice(+b.dataset.del,1);try{localStorage.setItem('recsi-gws-hist',JSON.stringify(h));}catch(e){}renderStart();});
  $('f_imp').onchange=e=>{if(e.target.files[0])importEvidence(e.target.files[0]);};
  $('go').onclick=()=>{""",1)
open('_src/app.js','w').write(a)
