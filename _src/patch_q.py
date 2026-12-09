import re
a=open('_src/app.js').read()
def rep(o,n):
    global a
    assert o in a,o[:70]
    a=a.replace(o,n,1)
rep("reto:{texto:''","reto:{medicion:'',texto:''")
rep("('Encuadre '+(st+2)+' de 7')","('Encuadre '+(st+3)+' de 8')")
rep("Encuadre de 7 preguntas","Encuadre de 8 preguntas")
rep("Continuar al encuadre (preguntas 3 a 7) →","Continuar al encuadre (preguntas 4 a 8) →")
# pregunta 2 (reto) -> nueva redacción + nueva pregunta de medición
i=a.index('<div class="field"><label>Pregunta 2 ·');j=a.index('</div>',i)+6
a=a[:i]+'''<h2>Pregunta 1 · Principal reto del área</h2><div class="field"><label>¿Cuál es hoy el principal reto de su área que, si logran resolverlo desde raíz, tendría el mayor impacto en los resultados de su operación?</label><textarea id="f_reto" rows="3" placeholder="En palabras del cliente">${esc(S.reto.texto)}</textarea></div>
  <h2>Pregunta 2 · Medición actual del impacto</h2><div class="field"><label>¿Cómo están midiendo actualmente el impacto de ese reto en costos, tiempos, calidad o productividad?</label><textarea id="f_med" rows="3" placeholder="Indicador, frecuencia y quién lo mide. Si no se mide, escribe «No se mide».">${esc(S.reto.medicion||'')}</textarea></div>'''+a[j:]
a=a.replace("<h2>Pregunta 1 · Sector o nicho industrial a diagnosticar</h2>","<h2>Pregunta 3 · Sector o nicho industrial a diagnosticar</h2>")
rep("const rt=$('f_reto');if(rt)S.reto.texto=rt.value;","const rt=$('f_reto');if(rt)S.reto.texto=rt.value;const rm=$('f_med');if(rm)S.reto.medicion=rm.value;")
rep("if(!S.reto.texto.trim()){note('Registra el máximo reto en palabras del cliente.');return;}","if(!S.reto.texto.trim()){note('Registra el principal reto en palabras del cliente.');return;}if(!(S.reto.medicion||'').trim()){note('Registra cómo miden hoy el impacto del reto (o escribe «No se mide»).');return;}")
# reporte
rep("   `Reto principal según el cliente: «${S.reto.texto}».`,","   `Principal reto del área según el cliente: «${S.reto.texto}».`,\n   `Cómo se mide hoy el impacto del reto: «${S.reto.medicion||'sin registro'}».${/^\\s*(no se mide|no|nada|ninguno|ninguna|no medimos)/i.test(S.reto.medicion||'')?' Sin medición actual: la primera acción es establecer la línea base del reto (costo, tiempo, calidad y productividad).':''}`,")
open('_src/app.js','w').write(a)
