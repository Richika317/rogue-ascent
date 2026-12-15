// Public browser identifiers only. Empty values disable each service.
window.MF_SERVICES={dsn:'',token:'',host:'https://us.i.posthog.com'}
window.mfLoad=function(name){
  return new Promise((resolve,reject)=>{
    const s=document.createElement('script')
    s.src='vendor/'+name+'.js?v='+window.MF_VERSION
    s.onload=resolve
    s.onerror=reject
    document.head.appendChild(s)
  })
}
window.mfPreview=async function(button,volume,audio){
  button.disabled=true
  try{
    if(!window.previewEffects) await mfLoad('libraries')
    await window.previewEffects(button,volume,audio)
  }catch{button.parentElement.querySelector('output').textContent='演出を読み込めませんでした'}
  finally{button.disabled=false}
}
window.mfOptions=function(){
  const {dsn,token}=MF_SERVICES
  const opt=(key,label)=>'<label style="display:block"><input type="checkbox" '+(localStorage.getItem('mf-'+key)==='yes'?'checked':'')+' onchange="localStorage.setItem(\'mf-'+key+'\',this.checked?\'yes\':\'no\')">'+label+'</label>'
  return (dsn||token)?'<div>任意のデータ送信（有効化は次回起動時）'+
    (dsn?opt('errors','Sentry にエラー発生と版を送信'):'')+
    (token?opt('stats','PostHog に起動と版を送信'):'')+
    '<a href="privacy.html" target="_blank" rel="noopener">送信内容の詳細</a></div>':''
}
window.addEventListener('load',()=>{
  try{
    const {dsn,token}=MF_SERVICES
    if((dsn && localStorage.getItem('mf-errors')==='yes') || (token && localStorage.getItem('mf-stats')==='yes'))
      mfLoad('diagnostics').catch(()=>{})
  }catch{}
})
