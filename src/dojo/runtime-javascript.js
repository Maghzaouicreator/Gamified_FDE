/* JavaScript in a throwaway worker */
function jsRun(code, tests, ms = 5000) {
  const pre = `const __o=[];const __f=v=>{try{return typeof v==='string'?v:v===undefined?'undefined':JSON.stringify(v)}catch{return String(v)}};console.log=console.info=console.warn=console.error=(...a)=>__o.push(a.map(v=>typeof v==='string'?v:__f(v)).join(' '));const __eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);self.onmessage=async()=>{const __r=[];let __e=null,__l=null;try{\n`;
  const off = pre.split('\n').length - 1;
  const T = (tests || [])
    .map(t => {
      const n = JSON.stringify(t.n || t.c || t.out || 'check');
      if (t.c)
        return `try{const g=await (${t.c});const x=(${t.e});const ok=__eq(g,x);__r.push({name:${n},pass:ok,msg:ok?'':'got '+__f(g)+', expected '+__f(x)})}catch(e){__r.push({name:${n},pass:false,msg:String(e&&e.message||e)})}`;
      if (t.out !== undefined)
        return `{const ok=__o.join('\\n').trim()===${JSON.stringify(String(t.out).trim())};__r.push({name:${n},pass:ok,msg:ok?'':'it printed '+JSON.stringify(__o.join('\\n').trim().slice(0,200))})}`;
      if (t.x)
        return `try{${t.x};__r.push({name:${n},pass:true})}catch(e){__r.push({name:${n},pass:false,msg:String(e&&e.message||e)})}`;
      return '';
    })
    .join('\n');
  const src =
    pre +
    code +
    `\n;\n${T}\n}catch(e){__e=(e&&e.name?e.name+': ':'')+(e&&e.message||String(e));const m=String(e&&e.stack||'').match(/:(\\d+):\\d+/);if(m)__l=+m[1]-${off}}postMessage({out:__o.join('\\n'),error:__e,line:__l,results:__r})}`;
  return new Promise(res => {
    let w;
    try {
      w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
    } catch (e) {
      return res({ error: String(e), results: [] });
    }
    const t = setTimeout(() => {
      w.terminate();
      res({
        error: `TimeoutError: your code ran longer than ${ms / 1000}s (an infinite loop?)`,
        results: [],
      });
    }, ms);
    w.onmessage = e => {
      clearTimeout(t);
      w.terminate();
      res(e.data);
    };
    w.onerror = e => {
      e.preventDefault();
      clearTimeout(t);
      w.terminate();
      res({ error: e.message || 'SyntaxError', line: e.lineno ? e.lineno - off : null, results: [] });
    };
    w.postMessage(1);
  });
}
