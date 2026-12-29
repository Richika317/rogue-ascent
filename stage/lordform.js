/* 迷宮の主の最終形態への変身（本編とマルチで共用）
   闇と光が集まる → 一点に消えて静まる → 大爆発で最終形態が翼を広げる。SWAP で中身（絵・HP・曲）が替わる */
window.LordForm=(()=>{
 const T=5800,SWAP=2900,V='#a45cff',G='#ffe6a0',C=v=>v<0?0:v>1?1:v,eo=v=>1-Math.pow(1-C(v),3),ei=v=>Math.pow(C(v),3),R=(a,b)=>a+Math.random()*(b-a),PI2=Math.PI*2
 const on=()=>{try{return !window.__fsim&&!document.hidden&&!!window.Stage?.enabled()}catch(e){return false}}
 const src=n=>{const f='images/enemies/boss_lord'+n+'.webp';try{return f+(ASSET_H[f]?'?h='+ASSET_H[f]:'')}catch(e){return f}}
 const pic=n=>{const i=new Image();i.src=src(n);if(i.decode)i.decode().catch(()=>{});return i}
 let P=null
 /* 第二形態のうちに絵と音を読んでおく */
 const pre=()=>{if(!P)P=[pic(2),pic(3)];try{['grv2','brk','bolt','cutin2','cast','roar'].forEach(smp)}catch(e){}return P}
 const snd=(k,v=1,r=1)=>{try{if(!SMP[k]||mute||VOL.se<=0)return;const a=ac(),s=a.createBufferSource(),g=a.createGain();s.buffer=SMP[k];s.playbackRate.value=r;g.gain.value=VOL.se*SEM*v;s.connect(g);g.connect(seBus(a));s.start()}catch(e){}}
 const sil=(im,c)=>{const k=document.createElement('canvas'),w=k.width=380,h=k.height=Math.round(380*im.naturalHeight/im.naturalWidth),x=k.getContext('2d');x.drawImage(im,0,0,w,h);x.globalCompositeOperation='source-in';x.fillStyle=c;x.fillRect(0,0,w,h);return k}
 const orb=(c,m)=>{const k=document.createElement('canvas');k.width=k.height=128;const x=k.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(m,c);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return k}
 /* rect＝ボスの絵の画面上の場所、parent＝重ねる先、alive＝まだこの戦闘か */
 function run(rect,parent,z,alive){
  document.querySelectorAll('.lordfx').forEach(e=>e.remove())
  const [oldI,newI]=pre(),w=document.createElement('div'),cv=document.createElement('canvas'),wh=document.createElement('div')
  w.className='lordfx';w.style.zIndex=z;wh.className='lordfxW'
  w.append(cv,wh);parent.appendChild(w)
  const o=w.getBoundingClientRect(),W=w.clientWidth||innerWidth,H=w.clientHeight||innerHeight,kx=W/(o.width||W),ky=H/(o.height||H)
  const q=Math.min(1.5,window.devicePixelRatio||1,(window.Stage?.lite?760:1280)/Math.max(W,H));cv.width=Math.round(W*q);cv.height=Math.round(H*q)
  const c=cv.getContext('2d'),cx=(rect.left+rect.width/2-o.left)*kx,cy=(rect.top+rect.height/2-o.top)*ky,bw=rect.width*kx,bh=rect.height*ky,S=Math.max(W,H),U=Math.max(Math.min(W,H)*.5,Math.min(bw,bh)*.55)
  const oV=orb(V,.28),oG=orb('#ffd98a',.24),oD=orb('#5a1fc0',.35),dot=(im,x,y,r,a)=>{if(a<=0||r<=0)return;c.globalAlpha=Math.min(1,a);c.drawImage(im,x-r,y-r,r*2,r*2)}
  const N=window.Stage?.lite?70:130
  const st=Array.from({length:N},(_,i)=>({s:i%2,a:R(-1.1,1.1),d:R(.5,1.1)*S*.62,t:R(.25,1.9),l:R(.55,.95),r:R(2,5)}))
  const sh=Array.from({length:Math.round(N*.55)},()=>({a:R(0,PI2),v:R(.35,1.25)*S*.8,r:R(8,30)*S/1100,w:R(-7,7),g:Math.random()<.5,k:R(.3,.8)}))
  const fe=Array.from({length:Math.round(N*.45)},()=>({x:R(0,1)*W,y:R(-.5,.55)*H,v:R(.07,.18)*H,p:R(0,PI2),r:R(7,16)*S/1100,d:Math.random()<.5}))
  const ck=Array.from({length:11},(_,i)=>{let a=i/11*PI2+R(-.2,.2),x=0,y=0;return Array.from({length:7},()=>{a+=R(-.55,.55);const l=R(.05,.1);x+=Math.cos(a)*l*1.5;y+=Math.sin(a)*l;return[x,y]})})
  let sW,sW2,sD2,bolt=null,bt0=0,did=0,t0=performance.now(),hit={}
  const once=(k,f)=>{if(!hit[k]){hit[k]=1;f()}}
  try{if(typeof FGN!=='undefined'&&FGN&&AC&&!mute)FGN.gain.setTargetAtTime(0,AC.currentTime,.7)}catch(e){}
  snd('grv2',1,.8)
  const img=(im,s,a,dx=0,dy=0,sx=1)=>{if(a<=0)return;const r=im.width/im.height||1,h=Math.min(bh,bw/r)*s,ww=h*r*sx;c.globalAlpha=Math.min(1,a);c.drawImage(im,cx-ww/2+dx,cy-h/2+dy,ww,h)}
  const ring=(r,a,lw,col,rot,n,sq)=>{if(a<=0||r<=0)return;c.save();c.translate(cx,cy);c.scale(1,sq);c.rotate(rot);c.globalAlpha=Math.min(1,a);c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.arc(0,0,r,0,PI2);c.stroke();if(n){c.lineWidth=lw*.7;c.beginPath();c.arc(0,0,r*.9,0,PI2);for(let i=0;i<n;i++){const a1=i/n*PI2;c.moveTo(Math.cos(a1)*r*.9,Math.sin(a1)*r*.9);c.lineTo(Math.cos(a1)*r,Math.sin(a1)*r)}c.stroke();c.beginPath();for(let i=0;i<=8;i++){const a1=i*3/8*PI2;c[i?'lineTo':'moveTo'](Math.cos(a1)*r*.9,Math.sin(a1)*r*.9)}c.stroke()}c.restore()}
  const mkB=()=>{const a=R(0,PI2),r=S*.6;let x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;const p=[[x,y]];for(let i=1;i<9;i++){const k=i/9;p.push([x+(cx-x)*k+R(-1,1)*S*.045,y+(cy-y)*k+R(-1,1)*S*.045])}p.push([cx,cy]);return p}
  const line=(p,lw,col,a)=>{c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=lw;c.beginPath();p.forEach((v,i)=>c[i?'lineTo':'moveTo'](v[0],v[1]));c.stroke()}
  function draw(t){
   c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.clearRect(0,0,cv.width,cv.height)
   const s=t/1000,e=(t-SWAP)/1000,out=C((t-(T-750))/750)
   let q1=t<2450?ei(t/2450)*S*.014:e>0?Math.max(0,1-e/1.1)*S*.022:0
   c.setTransform(q,0,0,q,R(-1,1)*q1*q,R(-1,1)*q1*q)
   c.globalAlpha=(t<500?C(t/500)*.9:.9+.1*C((t-2300)/250))*(e>0?1-C((e-.15)/1.2)*.42:1)*(1-out);c.fillStyle='#06020f';c.fillRect(-S,-S,W+S*2,H+S*2)
   if(e<0){
    const g=C((t-350)/2000),im=C((t-2350)/330)
    c.globalCompositeOperation='lighter'
    dot(oD,cx,cy,U*(1.2+g*1.7)*(1-im),.75*g);ring(U*1.3*(1-im*.98),g*.8,2.5,V,s*.8,36,.94);ring(U*.95*(1-im*.98),g*.75,2,G,-s*1.15,24,.94);ring(U*1.75*(1-im*.98),g*.45,1.5,'#d8c2ff',-s*.4,60,.94)
    for(let i=0;i<3;i++){const k=(s*.95+i/3)%1;ring(U*3*(1-k)*(1-im),g*k*.65,1+5*k,i%2?G:V,0,0,1)}
    for(const p of st){const k=(s-p.t)/p.l;if(k<0||k>1)continue;const f=z=>{const d=p.d*(1-ei(z)*.98),a=(p.s?0:Math.PI)+p.a*(p.s?1:-1)+z*2.1;return[cx+Math.cos(a)*d,cy+Math.sin(a)*d*.8]},a=f(k),b=f(Math.max(0,k-.13));c.lineCap='round';line([b,a],p.r*(1+k),p.s?'#ffe9b8':'#8a3dff',.85*C(k*4));dot(p.s?oG:oV,a[0],a[1],p.r*4,.8*C(k*4))}
    c.globalCompositeOperation='source-over'
    const sc=(1+g*.05)*(1-ei(im)*.96),jx=R(-1,1)*g*g*7,sx=1-im*.9
    img(oldI,sc,(1-im)*(oldI.complete&&oldI.naturalWidth?1:0),jx,0,sx);if(sW)img(sW,sc,ei((t-500)/1750)*.96,jx,0,sx)
    c.globalCompositeOperation='lighter'
    const kn=Math.floor(C((t-350)/1500)*7);if(kn>0&&im<=0)for(const k of ck){const p=[[cx,cy]].concat(k.slice(0,kn).map(v=>[cx+v[0]*Math.min(bw,bh*2)*.8+jx,cy+v[1]*bh*1.1]));line(p,6,V,.55);line(p,2,'#fff',.95)}
    if(t>900&&t<2300){if(t-bt0>190-90*g){bt0=t;bolt=mkB();if(!did||t-did>520){did=t;snd('bolt',.5+.3*g,R(.85,1.15))}}if(bolt){const a=1-(t-bt0)/170;if(a>0){line(bolt,9,V,a*.55);line(bolt,2.6,'#fff',a)}}}
    dot(oV,cx,cy,U*(.25+g*.75)*(1-im),g*.9)
    /* 一点に消える */
    if(t>2350){const k=C((t-2350)/300),a=k*(1-C((t-2700)/190)*.55);c.globalAlpha=a;c.fillStyle='#fff';c.fillRect(cx-S*.5*k,cy-1.5,S*k,3);c.fillRect(cx-1.5,cy-S*.32*k,3,S*.64*k);dot(oG,cx,cy,U*.3*(1.15-k*.6),a)}
   }else{
    c.globalCompositeOperation='lighter'
    const rA=C(e/.25)*(1-C((e-1.5)/1.1));if(rA>0){c.save();c.translate(cx,cy);for(let i=0;i<20;i++){const a=i/20*PI2+s*.22*(i%2?1:-1),wd=.045+.03*Math.sin(i*2.3+s*3),g=c.createLinearGradient(0,0,Math.cos(a)*S*.85,Math.sin(a)*S*.85),k=i%2;g.addColorStop(0,k?'rgba(255,236,180,.8)':'rgba(150,80,255,.8)');g.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=rA*.55;c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.arc(0,0,S*.85,a-wd,a+wd);c.fill()}c.restore()}
    dot(oV,cx,cy,U*(1+eo(e/.6)*2.1),.95*(1-C((e-.3)/2.2)));for(let i=0;i<5;i++){const k=(e-i*.13)/1.05;if(k>0&&k<1)ring(S*.8*eo(k),(1-k),14*(1-k)+1,i%2?G:V,0,0,i>2?.35:1)}
    const m=C(e/.5)*(1-out);ring(U*1.35*(1.5-eo(e/.8)*.5),m*.5,2.5,G,-s*.5,36,.94);ring(U*1.8*(1.6-eo(e/.8)*.6),m*.38,2,V,s*.35,60,.94)
    c.globalCompositeOperation='source-over'
    const sc=1+(1-eo(e/.75))*.75,ok=newI.complete&&newI.naturalWidth,hold=1-C((t-(T-400))/400)
    if(ok){if(sD2)img(sD2,sc*1.04,.5*hold*C(e/.3),0,0);img(newI,sc,hold);c.globalCompositeOperation='lighter';if(sW2){img(sW2,sc,1-C((e-.12)/.8));const g=(e-.75)/1.1;if(g>0&&g<.95)img(sW2,1+g*.55,(1-g)*.32)}}
    c.globalCompositeOperation='lighter'
    for(const p of sh){const k=e/1.5;if(k>=1)break;const d=p.v*eo(k*p.k+.12),x=cx+Math.cos(p.a)*d,y=cy+Math.sin(p.a)*d+e*e*S*.05,a=p.w*e;c.globalAlpha=(1-k)*.9;c.fillStyle=p.g?'#ffeebf':'#a566ff';c.beginPath();for(let i=0;i<3;i++){const b=a+i*2.1,r=p.r*(i?1:1.7);c[i?'lineTo':'moveTo'](x+Math.cos(b)*r,y+Math.sin(b)*r)}c.fill()}
    c.globalCompositeOperation='source-over';const fa=C((e-.3)/.5)*(1-out)
    if(fa>0)for(const p of fe){const x=p.x+Math.sin(e*1.6+p.p)*26,y=p.y+p.v*e*1.7,a=Math.sin(e*1.6+p.p)*.9+.5;c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=fa*.92;c.fillStyle=p.d?'#241040':'#fff';c.strokeStyle=p.d?V:G;c.lineWidth=1;c.beginPath();c.moveTo(-p.r*1.5,0);c.quadraticCurveTo(0,-p.r*.62,p.r*1.5,0);c.quadraticCurveTo(0,p.r*.42,-p.r*1.5,0);c.fill();c.stroke();c.restore()}
   }
  }
  function frame(now){
   const t=window.__lordT!=null?window.__lordT:now-t0
   if(!w.isConnected)return
   if(t>=T||alive&&!alive()){w.remove();return}
   if(!sW&&oldI.complete&&oldI.naturalWidth)sW=sil(oldI,'#fff');if(!sW2&&newI.complete&&newI.naturalWidth){sW2=sil(newI,'#fff');sD2=sil(newI,'#7a35ff')}
   if(t>500)once('a',()=>snd('cast',.8,.75));if(t>2360)once('b',()=>snd('cutin2',.55,1.3))
   if(t>=SWAP)once('c',()=>{snd('brk',1.1,.8);snd('grv2',1,1.15);snd('roar',1.1,.75)})
   wh.style.opacity=t<SWAP-60?0:t<SWAP+90?1:Math.max(0,1-(t-SWAP-90)/620)
   try{draw(t)}catch(e){w.remove();console.warn('lordform',e);return}
   requestAnimationFrame(frame)}
  requestAnimationFrame(frame);return w}
 const css=document.createElement('style');css.textContent=`.lordfx{position:fixed;inset:0;pointer-events:none;overflow:hidden}.lordfx canvas{position:absolute;inset:0;width:100%;height:100%}.lordfxW{position:absolute;inset:0;background:radial-gradient(circle,#fff,#fffaf0 60%,#efe0ff);opacity:0}`;document.head.appendChild(css)
 return{T,SWAP,on,pre,run}
})()
