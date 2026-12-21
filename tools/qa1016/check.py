from playwright.sync_api import sync_playwright
import http.server,threading,functools,os

class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
httpd=http.server.ThreadingHTTPServer(('127.0.0.1',0),H)
threading.Thread(target=httpd.serve_forever,daemon=True).start()
url='http://127.0.0.1:%d/'%httpd.server_port
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
 errors=[]
 def tab(w,h):
  c=b.new_context(viewport=dict(width=w,height=h),service_workers='block',is_mobile=w<500,has_touch=w<500)
  c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
  c.add_init_script("if(!localStorage.hyakusou)localStorage.hyakusou=JSON.stringify({name:'QA',share:false,tutDone:1})")
  c.add_init_script("window.addEventListener('unhandledrejection',e=>console.log('REJECTION',JSON.stringify(e.reason)))")
  t=c.new_page();t.on('console',lambda msg:print(msg.text) if 'REJECTION' in msg.text else None);t.on('pageerror',lambda e:(errors.append(str(e)),print('ERROR',e,e.stack)));t.goto(url+'?lite&nointro',wait_until='domcontentloaded');t.wait_for_selector('.ttl');t.wait_for_timeout(500)
  print(t.evaluate("()=>[GVER,innerWidth,innerHeight,mode,typeof gdPush,typeof rpFlushQ]"))
  return t
 a=tab(1280,720);m=tab(390,844)
 setup="""v=>{window.nativeFetch=fetch.bind(window);GD.tok='test';GD.exp=Date.now()+60000;GD.fid='qa';localStorage.hy_gdrive='1';window.remote=v;window.writes=0;window.fetch=async(u,o)=>{if(!String(u).includes('googleapis.com/'))return nativeFetch(u,o);if(o.method==='PATCH'){writes++;remote=JSON.parse(o.body)}return Response.json(remote)}}"""
 a.evaluate(setup,{'t':1,'j':'{"data":{"hyakusou":"{}"}}'})
 save=a.evaluate("""async()=>{localStorage.hy_ct='2';S.ch='noct';S.d=0;start();G.hp=23;persist();localStorage.hyakusou=JSON.stringify({...SV,stones:37});return await gdPush()?remote:null}""")
 assert save
 if save:
  m.evaluate(setup,save)
  pull=m.evaluate("""async()=>{await gdPull();return [JSON.parse(localStorage.hyakusou).stones,JSON.parse(localStorage.hyakusou_run||'{}').hp,!!document.querySelector('#cldAsk')]}""")
  print('pull',pull);assert pull[:2]==[37,23]
 fail=a.evaluate("""async()=>{showTitle();window.fetch=async(u,o)=>{if(!String(u).includes('googleapis.com/'))return nativeFetch(u,o);if(o.method==='GET')return new Response('',{status:503});writes++;return Response.json({})};writes=0;return [mode,await gdPush(),writes]}""")
 print("blocked",fail);assert fail[1:]==[False,0]
 conflict=tab(844,390)
 conflict.evaluate(setup,save)
 check=conflict.evaluate("""async()=>{localStorage.hyakusou=JSON.stringify({name:'QA',stat:{pt:500},stones:88});localStorage.hy_ct='2';await gdPull();return [!!document.querySelector('#cldAsk'),JSON.parse(localStorage.hyakusou).stones,writes]}""")
 print('blocked conflict',check);assert check==[True,88,0]
 manual=a.evaluate("""async()=>{localStorage.hy_gmail='test@example.invalid';const d=document.createElement('div');d.id='gDr';document.body.prepend(d);gdUI();await document.querySelector('#gdNow').onclick();return [document.querySelector('#gdM').textContent,writes]}""")
 print('blocked manual',manual);assert '保存できません' in manual[0] and manual[1]==0
 print('boss',a.evaluate("""()=>{S.ch='noct';S.d=0;start();G.floor=10;fight(1);rpRec();return [B.e.n,RPM.length,RPM[0]?.ss.length]}"""))

 a.wait_for_timeout(200)
 print('queue',a.evaluate("""async()=>{B.bt=2;rpRec();const f=RPM[0];f.ss.push({...f.ss.at(-1),t:3});B.over=1;clearInterval(IV);showTitle();Object.defineProperty(navigator,'webdriver',{value:false});SV.share=true;SV.name='QA';window.docs={};window.fail=true;ON.canW=true;ON.suid='qa';ON.init=Promise.resolve({doc:key=>({set:async v=>{if(fail)throw Error('offline');docs[key]=v},get:async()=>({exists:!!docs[key],data:()=>docs[key]})})});await rpEnqF(f,0,'test');clearTimeout(RPK.tm);await rpFlushQ();return rpQ().length}"""))
 a.wait_for_timeout(1200)
 print('replay',a.evaluate("""async()=>{fail=false;await rpFlushQ();await rpOpen('test_qa',0);return [rpQ().length,Object.keys(docs),RP.on,RP.o?.ss.length]}"""))
 a.wait_for_function("RP.last>=1",timeout=25000)
 result=a.evaluate("()=>[rpQ().length,RP.on,RP.last,!!document.querySelector('#rpc')]")
 print('playback',result);assert result[0]==0 and result[1] and result[2]>=1 and result[3]

 state=a.evaluate("""async()=>{let reject;const old=new Promise((_,r)=>reject=r);docs.bad={j:JSON.stringify({g:{},ss:[]})};ON.init=Promise.resolve({doc:key=>({get:()=>key.includes('late')?old:Promise.resolve({data:()=>docs.bad})})});const id=RP.id;const late=rpOpen('late',0);await new Promise(r=>setTimeout(r,30));rpOCancel();reject(Error('late'));await late;await rpOpen('empty',0);return [RP.id===id,!!window.RPV,RP.o.ss.length]}""")
 print('replay guard',state);assert state==[True,True,2]
 assert not errors,errors
