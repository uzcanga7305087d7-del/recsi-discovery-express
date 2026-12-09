a=open('_src/app.js').read()
def rep(o,n):
    global a
    assert o in a,o[:70]
    a=a.replace(o,n,1)
# semáforo
rep("function level(p){if(p==null)return 'Sin datos';return p<40?'Crítico':p<65?'En riesgo':p<85?'Estable':'Óptimo';}","""const SEM={v:{c:'#1D9E75',ink:'#fff',label:'Óptimo',short:'Óptimo',msg:'Mantener y sostener'},a:{c:'#EF9F27',ink:'#1a1a1a',label:'Precaución',short:'Precaución',msg:'Vigilar y planear mejora'},r:{c:'#D8464A',ink:'#fff',label:'Acción correctiva',short:'Acción correctiva',msg:'Indispensable tomar acciones correctivas'},n:{c:'#888',ink:'#fff',label:'Sin datos',short:'Sin datos',msg:'Faltan respuestas'}};
function sem(p){const k=p==null?'n':p<50?'r':p<75?'a':'v';return Object.assign({k},SEM[k]);}
function level(p){return sem(p).label;}""")
rep("function riesgo(idx){return idx==null?'Sin datos':idx<50?'Alto':idx<75?'Medio':'Bajo';}","function riesgo(idx){const k=sem(idx).k;return k==='n'?'Sin datos':k==='r'?'Alto':k==='a'?'Medio':'Bajo';}")
# mitigación por dimensión
rep("function causes(c){","""const DIM_MIT={D1:'SMED',D2:'CORTE',D3:'GDT',D4:'EMP',D5:'EMP'};
function dimAction(d,pct){
  const s=sem(pct),m=METHODS[DIM_MIT[d]];
  if(s.k==='r')return 'INDISPENSABLE: '+DIMS[d].fix+' Mitigación de errores: '+m.mit;
  if(s.k==='a')return 'PRECAUCIÓN: '+DIMS[d].fix+' Prevención: '+m.mit;
  if(s.k==='v')return 'Mantener el estándar actual y auditarlo periódicamente.';
  return 'Faltan respuestas medidas en esta dimensión.';
}
function causes(c){""")
# sección en el reporte
rep("  B.push({h:'2.2 Matriz de hallazgos del checklist (trazabilidad)'","""  B.push({h:'2.1 Semáforo por dimensión y acciones correctivas',p:['Verde (75–100): óptimo. Amarillo (50–74): precaución. Rojo (0–49): indispensable tomar acciones correctivas, con su mitigación de errores.',`Índice global: ${c.idx==null?'sin datos':c.idx+'/100 — '+sem(c.idx).label}.`],table:{head:['Dimensión','%','Semáforo','Acción y mitigación de errores'],rows:Object.keys(DIMS).sort((x,y)=>(c.dims[x]==null?101:c.dims[x])-(c.dims[y]==null?101:c.dims[y])).map(d=>[DIMS[d].n,c.dims[d]==null?'—':c.dims[d]+'%',{t:sem(c.dims[d]).label,bg:sem(c.dims[d]).c,ink:sem(c.dims[d]).ink},dimAction(d,c.dims[d])])},w:[2300,700,1500,4860]});
  B.push({h:'2.2 Matriz de hallazgos del checklist (trazabilidad)'""")
# renderers de celdas con color
rep("<tbody>${b.table.rows.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody>","<tbody>${b.table.rows.map(r=>`<tr>${r.map(x=>(x&&typeof x==='object')?`<td style=\"background:${x.bg};color:${x.ink};font-weight:bold\">${esc(x.t)}</td>`:`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody>")
rep("if(b.table)b.table.rows.forEach(r=>t+=r[0]+' | '+r[2]+' | '+r[4]+'\\n');","if(b.table)b.table.rows.forEach(r=>t+=r.map(x=>x&&typeof x==='object'?x.t:x).slice(0,4).join(' | ')+'\\n');")
# docx celdas coloreadas
rep("const cell=(t,i,h)=>'<w:tc><w:tcPr><w:tcW w:w=\"'+w[i]+'\" w:type=\"dxa\"/>'+(h?'<w:shd w:val=\"clear\" w:color=\"auto\" w:fill=\"0C2340\"/>':'')+'</w:tcPr><w:p><w:pPr><w:spacing w:after=\"20\"/></w:pPr>'+wr(t,{sz:h?17:17,b:h,c:h?'FFFFFF':null})+'</w:p></w:tc>';",
"const cell=(t,i,h)=>{const o=t&&typeof t==='object';const fill=h?'0C2340':o?t.bg.replace('#',''):null;const col=h?'FFFFFF':o?t.ink.replace('#',''):null;return '<w:tc><w:tcPr><w:tcW w:w=\"'+w[i]+'\" w:type=\"dxa\"/>'+(fill?'<w:shd w:val=\"clear\" w:color=\"auto\" w:fill=\"'+fill+'\"/>':'')+'</w:tcPr><w:p><w:pPr><w:spacing w:after=\"20\"/></w:pPr>'+wr(o?t.t:t,{sz:17,b:h||o,c:col})+'</w:p></w:tc>';};")
rep("x+=wtbl(b.table.rows,b.table.head,[600,1700,2900,1200,1300,1660],true);","x+=wtbl(b.table.rows,b.table.head,b.w||[600,1700,2900,1200,1300,1660],true);")
# gráfica en pantalla
i=a.index("  $('main').innerHTML=`<div class=\"score\">");j=a.index("  <div class=\"actions\">")
a=a[:i]+"""  $('main').innerHTML=`${gaugeHTML(c)}
  <div class="dimbars">${Object.keys(DIMS).map(d=>{const s=sem(c.dims[d]);return `<div class="db"><span>${DIMS[d].n}</span><div class="tr"><i style="width:${c.dims[d]||0}%;background:${s.c}"></i><u style="left:50%"></u><u style="left:75%"></u></div><b style="color:${s.c}">${c.dims[d]==null?'—':c.dims[d]+'%'}</b><em style="background:${s.c};color:${s.ink}">${s.short}</em></div>`;}).join('')}</div>
  <div class="legend"><span><i style="background:#1D9E75"></i>Verde · óptimo</span><span><i style="background:#EF9F27"></i>Amarillo · precaución</span><span><i style="background:#D8464A"></i>Rojo · acción correctiva indispensable</span></div>
"""+a[j:]
rep("function renderResult(){","""function gaugeHTML(c){
  const R=80,cx=100,cy=100,pt=v=>{const t=Math.PI*(1-v/100);return [cx+R*Math.cos(t),cy-R*Math.sin(t)];};
  const arc=(v0,v1,col)=>{const p0=pt(v0),p1=pt(v1);return `<path d="M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} A${R} ${R} 0 0 1 ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}" stroke="${col}" stroke-width="16" fill="none"/>`;};
  const s=sem(c.idx),n=c.idx==null?null:pt(c.idx),nd=n?[cx+(R-14)*(n[0]-cx)/R,cy+(R-14)*(n[1]-cy)/R]:null;
  return `<div class="gauge"><svg viewBox="0 0 200 118" role="img" aria-label="Índice ${c.idx==null?'sin datos':c.idx+' de 100, '+s.label}">${arc(0,50,'#D8464A')}${arc(50,75,'#EF9F27')}${arc(75,100,'#1D9E75')}${nd?`<line x1="${cx}" y1="${cy}" x2="${nd[0].toFixed(1)}" y2="${nd[1].toFixed(1)}" stroke="#F3F1EA" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="5" fill="#F3F1EA"/>`:''}<text x="100" y="90" text-anchor="middle" font-size="26" font-weight="700" fill="${s.c}">${c.idx==null?'—':c.idx}</text><text x="100" y="108" text-anchor="middle" font-size="9" fill="#F3F1EA">/100</text></svg>
  <div class="gl" style="background:${s.c};color:${s.ink}">${esc(s.label)} · ${esc(s.msg)}</div><div class="sub" style="text-align:center">${esc(S.meta.empresa)} · ${esc(SECTORS[S.sector].n)}</div></div>`;
}
function renderResult(){""")
open('_src/app.js','w').write(a)
s=open('_src/shell.html').read()
s=s.replace(".dimbars{display:grid;gap:8px;margin-bottom:16px}.db{display:grid;grid-template-columns:130px 1fr 44px;gap:8px;align-items:center;font-size:12px}.tr{height:8px;background:var(--line)}.tr i{display:block;height:100%;background:var(--teal)}.db b{text-align:right}",
".gauge{max-width:340px;margin:6px auto 14px}.gauge svg{width:100%;display:block}.gl{text-align:center;font-weight:700;padding:8px 10px;margin:4px 0 6px;font-size:14px}\n.dimbars{display:grid;gap:12px;margin-bottom:10px}.db{display:grid;grid-template-columns:1fr auto;gap:4px 8px;align-items:center;font-size:13px}.db span{grid-column:1/3}.tr{position:relative;height:12px;background:var(--line);grid-column:1}.tr i{display:block;height:100%}.tr u{position:absolute;top:-2px;bottom:-2px;width:2px;background:var(--paper);opacity:.55}.db b{text-align:right;min-width:40px}.db em{grid-column:1/3;justify-self:start;font-style:normal;font-size:11px;font-weight:700;padding:2px 8px;letter-spacing:.04em}\n.legend{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12px;margin:6px 0 14px;color:rgba(243,241,234,.8)}.legend i{display:inline-block;width:10px;height:10px;margin-right:5px}")
open('_src/shell.html','w').write(s)
