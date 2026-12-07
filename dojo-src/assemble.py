import json
helper=open('/home/claude/dojo/helper.py').read()
parts=[open(f'/home/claude/dojo/{f}').read() for f in ['sim.js','core.js','ui.js']]
src="/* FORWARD Dojo: hands-on training engine */\n(()=>{\nconst DJ=window.DJ={};\nconst PYHELP="+json.dumps(helper)+";\n"+"\n".join(parts)+"\nwindow.DJsim=Sim;\n})();\n"
open('/home/claude/build/dojo.js','w').write(src)
import shutil; shutil.copy('/home/claude/dojo/dojo.css','/home/claude/build/dojo.css')
print(len(src))
