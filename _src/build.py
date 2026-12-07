# Reconstruye gemba-sectorial/index.html desde _src (shell.html + data.js + app.js)
s=open('_src/shell.html').read()
open('gemba-sectorial/index.html','w').write(s.replace('/*DATA*/',open('_src/data.js').read()).replace('/*APP*/',open('_src/app.js').read()))
