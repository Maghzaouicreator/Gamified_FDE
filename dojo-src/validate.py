import json, sys, re
sys.path.insert(0,'/home/claude/dojo')
import helper
d=json.load(open('/home/claude/build/dojo.json'))
bad=0;n=0
def reps():
    for t in d['tracks']:
        for l in t['lessons']:
            for i,r in enumerate(l['reps']): yield t,l['id']+'#'+str(i),r
        for i,r in enumerate(t['boss']['steps']): yield t,t['id']+'-boss#'+str(i),r
for t,rid,r in reps():
    lang=r.get('lang') or t['lang']
    if r['k']=='code' and lang in('py','sql'):
        n+=1
        if lang=='py':
            tests=[x for x in r.get('tests',[]) if 'src' not in x and 'nosrc' not in x]
            res=helper._run({'kind':'py','code':r['sol'],'pre':r.get('pre'),'tests':tests})
            ok=not res['error'] and all(x['pass'] for x in res['results'])
            for x in r.get('tests',[]):
                if 'src' in x and not re.search(x['src'],r['sol'],re.M): ok=False;print('  src fail',x)
            st=helper._run({'kind':'py','code':r['starter'],'tests':tests})
            spass=not st['error'] and st['results'] and all(x['pass'] for x in st['results'])
            if not ok or spass: bad+=1;print('PY FAIL',rid,res['error'],[x for x in res['results'] if not x['pass']][:2],'starter passes' if spass else '')
        else:
            res=helper._sql({'setup':d['sql']['helix'],'code':r['sol'],'sol':r['sol'],'ordered':r.get('ordered'),'chk':r.get('chk')})
            if res['error'] or not all(x['pass'] for x in res['results']) or (not r.get('chk') and not res['rows']): bad+=1;print('SQL FAIL',rid,res['error'],res['rows'][:2])
            elif not r.get('chk'): print('  sql ok',rid,res['count'],'rows',str(res['rows'][:1])[:80])
            else: print('  sql chk',rid,res['results'])
    if r['k']=='learn' and r.get('run') and (r.get('lang') or t['lang']) in ('py','sql'):
        lg=r.get('lang') or t['lang']
        res=helper._sql({'setup':d['sql']['helix'],'code':r['code']}) if lg=='sql' else helper._run({'kind':'py','code':r['code']})
        if res['error']: bad+=1;print('LEARN FAIL',rid,res['error'])
print('checked',n,'code reps; failures',bad)
