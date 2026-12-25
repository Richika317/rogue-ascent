/* Explicit local development profile. Ordinary web/app/trial saves remain untouched.
   ?dev=1 is a convenience, not an authentication or server-side anti-cheat boundary. */
(()=>{
 window.MF_DEV=false
 const url=new URL(location.href)
 if(window.EDITION==='trial'||(window.PLATFORM&&window.PLATFORM!=='web'))return
 if(url.searchParams.get('dev')!=='1'){
  // 通常版のタイトルにもデバッグの入口を出す（開発モードを開くだけ。セーブは別）。配布するときは config.js の DEBUG_BUTTON を false に
  if(window.DEBUG_BUTTON)window.MFEnterDev=()=>{url.searchParams.set('dev','1');location.assign(url.href)}
  return
 }
 try{
  const real=window.localStorage,prefix='mf-dev:'
  const keys=()=>Array.from({length:real.length},(_,i)=>real.key(i)).filter(k=>k&&k.startsWith(prefix))
  const isolated={
   get length(){return keys().length},
   key(i){const k=keys()[Number(i)];return k===undefined?null:k.slice(prefix.length)},
   getItem(k){return real.getItem(prefix+String(k))},
   setItem(k,v){real.setItem(prefix+String(k),String(v))},
   removeItem(k){real.removeItem(prefix+String(k))},
   clear(){for(const k of keys())real.removeItem(k)}
  }
  // Test storage permission before switching; fail closed if unavailable.
  isolated.setItem('__probe','1');isolated.removeItem('__probe')
  Object.defineProperty(window,'localStorage',{configurable:true,value:isolated})
  if(window.localStorage!==isolated)throw Error('storage isolation failed')
  window.MF_EXT=window.EXT_URL   // マルチの部屋さがしだけが使う（セーブや履歴は送らない）
  window.EXT_URL=''
  window.MF_DEV=true
  window.MFMainSave=()=>real.getItem('hyakusou')   // マルチの報酬：いつものセーブの開放状況とオン・オフを読むだけ（書かない）
  window.MFExitDev=()=>{const u=new URL(location.href);u.searchParams.delete('dev');location.assign(u.href)}
 }catch(e){
  // No debug actions are offered when isolated storage cannot be installed.
  window.MF_DEV=false
  console.warn('Developer profile unavailable')
 }
})()
