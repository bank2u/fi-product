// Loads every page at desktop and phone width: no script errors, no sideways overflow, links to ready pages exist.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),out=process.argv[2]||'/tmp';
(async()=>{const b=await chromium.launch();let bad=0;
const files=fs.readdirSync(root).filter(f=>f.endsWith('.html'));
for(const f of files)for(const [w,h] of [[1280,900],[390,844]]){
  const pg=await b.newPage({viewport:{width:w,height:h}});const errs=[];
  pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>m.type()==='error'&&errs.push(m.text()));
  await pg.goto('file://'+path.join(root,f));await pg.waitForTimeout(1200);
  const sw=await pg.evaluate(()=>document.documentElement.scrollWidth);
  const broken=await pg.evaluate(()=>[...document.querySelectorAll('a[href$=".html"]')].map(a=>a.getAttribute('href')));
  const missing=[...new Set(broken)].filter(x=>!fs.existsSync(path.join(root,x)));
  const okp=!errs.length&&sw<=w&&!missing.length;if(!okp)bad++;
  console.log(okp?'OK  ':'FAIL',f,w,errs.join(' | '),sw>w?'overflow '+sw:'',missing.length?'missing '+missing:'');
  await pg.screenshot({path:path.join(out,f.replace('.html','')+'-'+w+'.png'),fullPage:true});await pg.close();}
await b.close();process.exitCode=bad?1:0;})();
