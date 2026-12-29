/* 迷宮の主の「ワールドエンド」（本編とマルチで共用）
   BGMが沈んで止まり鈍い音だけになる → 星の後ろに迷宮の主が立つ → 光の槍で星がひび割れる → 無音の闇 → 星が砕ける → 白い光の中で戦闘に戻る（HIT でダメージ）→ BGMが戻る */
window.WorldEnd=(()=>{
 const T=8600,BOOM=5700,HIT=7100,V='#8a3dff',G='#ffd98a',C=v=>v<0?0:v>1?1:v,eo=v=>1-Math.pow(1-C(v),3),ei=v=>Math.pow(C(v),3),R=(a,b)=>a+Math.random()*(b-a),PI2=Math.PI*2
 const NAME={ja:'ワールドエンド',en:'World End',zh:'世界终焉',ko:'월드 엔드'}
 const on=()=>{try{return !window.__fsim&&!document.hidden&&!!window.Stage?.enabled()&&!location.search.includes('oldfx')}catch(e){return false}}
 const orb=(c,m,w='#fff')=>{const k=document.createElement('canvas');k.width=k.height=128;const x=k.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,w);g.addColorStop(m,c);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return k}
 /* 星の絵（球に雲と大陸を描く。1回だけ作って使い回す） */
 let PL=null
 const planet=()=>{if(PL)return PL
  const n=window.Stage?.lite?300:440,k=document.createElement('canvas');k.width=k.height=n;const x=k.getContext('2d'),im=x.createImageData(n,n),d=im.data
  const h=(a,b,c)=>{let v=Math.imul(a,374761393)+Math.imul(b,668265263)+Math.imul(c,1274126177)|0;v=Math.imul(v^v>>>13,1103515245);return((v^v>>>16)>>>0)/4294967295}
  const ns=(a,b,c)=>{const A=Math.floor(a),B=Math.floor(b),D=Math.floor(c),s=t=>t*t*(3-2*t),u=s(a-A),v=s(b-B),w=s(c-D),l=(p,q,t)=>p+(q-p)*t;return l(l(l(h(A,B,D),h(A+1,B,D),u),l(h(A,B+1,D),h(A+1,B+1,D),u),v),l(l(h(A,B,D+1),h(A+1,B,D+1),u),l(h(A,B+1,D+1),h(A+1,B+1,D+1),u),v),w)}
  const fb=(a,b,c,o)=>{let s=0,m=.5;for(let i=0;i<o;i++){s+=ns(a,b,c)*m;a*=2.03;b*=2.03;c*=2.03;m*=.5}return s}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=(i+.5)/n*2-1,b=(j+.5)/n*2-1,r=a*a+b*b;if(r>1)continue
   const z=Math.sqrt(1-r),L=fb(a*2.1+7,b*2.1+3,z*2.1+5,5),cl=fb(a*3+20,b*5+9,z*3+2,4),ld=C((L-.5)*22),el=C((L-.5)*6)
   let r1=14+ld*(70+el*90),g1=46+ld*(74+el*48),b1=104-ld*(38-el*10);const cc=C((cl-.52)*7)*.85;r1+=(235-r1)*cc;g1+=(240-g1)*cc;b1+=(250-b1)*cc
   const s=C(-a*.55-b*.6+z*.62)*1.15+.05,rim=Math.pow(1-z,3),p=(j*n+i)*4;d[p]=r1*s+rim*60;d[p+1]=g1*s+rim*130;d[p+2]=b1*s+rim*230;d[p+3]=255*C((1-Math.sqrt(r))*n*.5)}
  x.putImageData(im,0,0);return PL=k}
 const pre=()=>{try{['grv2','brk','bolt','crit','fire'].forEach(smp)}catch(e){}try{planet()}catch(e){}}
 /* 効果音の共通の通り道（seBus）は大きい音を強く押さえるので、ここだけ別の通り道にして爆発を一番大きくする */
 const bus=a=>{if(a._we)return a._we;const l=a.createDynamicsCompressor();l.threshold.value=-5;l.knee.value=4;l.ratio.value=12;l.attack.value=.003;l.release.value=.18;const m=a.createGain();m.gain.value=1.6;l.connect(m);m.connect(a.destination);return a._we=l}
 const snd=(k,v=1,r=1)=>{try{if(!SMP[k]||mute||VOL.se<=0)return;const a=ac(),s=a.createBufferSource(),g=a.createGain();s.buffer=SMP[k];s.playbackRate.value=r;g.gain.value=VOL.se*.8*v;s.connect(g);g.connect(bus(a));s.start()}catch(e){}}
 /* 合成音。スマホの小さなスピーカーでも聞こえるように、低い音に倍音を混ぜる */
 const noise=a=>{if(a._wn)return a._wn;const b=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return a._wn=b}
 const syn={
  /* ぶーん：沈みこんで、うなりながら少しずつ大きくなる */
  drone(a,out,v,len){const t=a.currentTime,m=a.createGain(),f=a.createBiquadFilter(),os=[],lfo=a.createOscillator(),lg=a.createGain();f.type='lowpass';f.Q.value=2.5;f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(420,t+1.3);f.frequency.exponentialRampToValueAtTime(1300,t+len)
   m.gain.setValueAtTime(.0001,t);m.gain.exponentialRampToValueAtTime(.34*v,t+.12);m.gain.exponentialRampToValueAtTime(.2*v,t+1.4);m.gain.linearRampToValueAtTime(.36*v,t+len)
   for(const [ty,hz,g] of [['sawtooth',55,.5],['sawtooth',55.7,.5],['sawtooth',110.6,.28],['sine',41,.3],['triangle',220.6,.3]]){const o=a.createOscillator(),q=a.createGain();o.type=ty;o.frequency.setValueAtTime(hz*1.7,t);o.frequency.exponentialRampToValueAtTime(hz,t+.75);q.gain.value=g;o.connect(q);q.connect(f);os.push(o)}
   lfo.frequency.setValueAtTime(3,t);lfo.frequency.linearRampToValueAtTime(9,t+len);lg.gain.value=.07*v;lfo.connect(lg);lg.connect(m.gain);os.push(lfo);f.connect(m);m.connect(out);os.forEach(o=>{o.start(t);o.stop(t+len+.6)})
   return()=>{try{const n=a.currentTime;m.gain.cancelScheduledValues(n);m.gain.setTargetAtTime(0,n,.025);lg.gain.setTargetAtTime(0,n,.02)}catch(e){}}},
  /* 半音でぶつかる高い弦のうねりと、せり上がる風 */
  rise(a,out,v,len){const t=a.currentTime,m=a.createGain(),f=a.createBiquadFilter();f.type='bandpass';f.Q.value=.6;f.frequency.setValueAtTime(700,t);f.frequency.exponentialRampToValueAtTime(2600,t+len);m.gain.setValueAtTime(.0001,t);m.gain.exponentialRampToValueAtTime(.15*v,t+len);f.connect(m);m.connect(out);const s=[]
   for(const hz of [220,233.1,329.6,349.2,440,466.2]){const o=a.createOscillator(),q=a.createGain();o.type='sawtooth';o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*1.5,t+len);o.detune.value=R(-12,12);q.gain.value=.2;o.connect(q);q.connect(f);s.push(o)}
   const w=a.createBufferSource(),wf=a.createBiquadFilter(),wg=a.createGain();w.buffer=noise(a);w.loop=true;wf.type='bandpass';wf.Q.value=1.4;wf.frequency.setValueAtTime(300,t);wf.frequency.exponentialRampToValueAtTime(5200,t+len);wg.gain.value=.55;w.connect(wf);wf.connect(wg);wg.connect(m);s.push(w);s.forEach(o=>{o.start(t);o.stop(t+len+.3)})
   return()=>{try{m.gain.cancelScheduledValues(a.currentTime);m.gain.setTargetAtTime(0,a.currentTime,.015)}catch(e){}}},
  /* 心音 */
  beat(a,out,v){for(const d of [0,.2]){const t=a.currentTime+d,o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(48,t+.14);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime((d?.35:.55)*v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.24);o.connect(g);g.connect(out);o.start(t);o.stop(t+.3)}},
  /* 大爆発：腹に来る落ちる低音と、長い轟き */
  boom(a,out,v){const t=a.currentTime,c=new Float32Array(257);for(let i=0;i<257;i++)c[i]=Math.tanh((i/128-1)*3);const ws=a.createWaveShaper(),g=a.createGain(),o=a.createOscillator();ws.curve=c;o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(30,t+1.5);g.gain.setValueAtTime(.95*v,t);g.gain.exponentialRampToValueAtTime(.001,t+2.4);o.connect(ws);ws.connect(g);g.connect(out);o.start(t);o.stop(t+2.5)
   const w=a.createBufferSource(),f=a.createBiquadFilter(),q=a.createGain();w.buffer=noise(a);w.loop=true;f.type='lowpass';f.frequency.setValueAtTime(7000,t);f.frequency.exponentialRampToValueAtTime(140,t+2.6);q.gain.setValueAtTime(.8*v,t);q.gain.exponentialRampToValueAtTime(.001,t+3);w.connect(f);f.connect(q);q.connect(out);w.start(t);w.stop(t+3.1)}}
 const play=(k,...x)=>{try{if(mute||VOL.se<=0)return;const a=ac();if(!a)return;return syn[k](a,bus(a),VOL.se,...x)}catch(e){}}
 /* BGMを沈めて止める。返り値を呼ぶと元の音量・速さに戻る（途中で曲が替わっていたら何もしない） */
 const duck=()=>{let s=null,g=null,done=0;try{s=FS;g=FGN;if(s&&g&&AC){const t=AC.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.32);s.playbackRate.cancelScheduledValues(t);s.playbackRate.setValueAtTime(1,t);s.playbackRate.linearRampToValueAtTime(.45,t+1.1)}}catch(e){}
  return()=>{if(done)return;done=1;try{if(!s||FS!==s||!AC)return;const t=AC.currentTime;s.playbackRate.cancelScheduledValues(t);s.playbackRate.setValueAtTime(1,t);g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.45*VOL.bgm*(BGG[FK]||1),t+1.4)}catch(e){}}}
 /* o＝{parent,z,img:ボスの絵,alive,impact,real:1なら戦闘速度の設定によらず等速} */
 function run(o){
  document.querySelectorAll('.wendfx').forEach(e=>e.__end?e.__end():e.remove())
  const w=document.createElement('div'),cv=document.createElement('canvas'),wh=document.createElement('div'),tx=document.createElement('div')
  w.className='wendfx';w.style.zIndex=o.z||900;wh.className='wendW';tx.innerHTML='<b>'+[...(NAME[document.documentElement.lang.slice(0,2)]||NAME.ja)].map((s,i)=>`<span style="--i:${i}">${s==' '?'&nbsp;':s}</span>`).join('')+'</b><i></i>'
  w.append(cv,tx,wh);(o.parent||document.body).appendChild(w)
  const W=w.clientWidth||innerWidth,H=w.clientHeight||innerHeight,S=Math.max(W,H),M=Math.min(W,H),lite=window.Stage?.lite,q=Math.min(1.5,window.devicePixelRatio||1,(lite?760:1280)/S);cv.width=Math.round(W*q);cv.height=Math.round(H*q)
  const c=cv.getContext('2d'),cx=W/2,cy=H*(H>W?.56:.6),r0=M*(H>W?.27:.235),N=lite?90:170,pl=planet(),oV=orb(V,.26),oG=orb('#ff9a3c',.22),oB=orb('#4fa8ff',.3),oD=orb('#3a0f86',.3,'#4a18a0'),oN=orb('#173a78',.3,'#1d4a92')
  const boss=new Image();if(o.img)boss.src=o.img;let rim=null
  const star=Array.from({length:N},()=>({a:R(0,PI2),d:R(.04,1),r:R(.5,1.9),k:R(0,9)}))
  const ck=Array.from({length:lite?11:16},(_,i,A)=>{let a=i/16*PI2*1.45+R(-.2,.2),x=0,y=0;const p=[[0,0]];for(let j=0;j<8;j++){a+=R(-.6,.6);x+=Math.cos(a)*.145;y+=Math.sin(a)*.145;if(x*x+y*y>.96)break;p.push([x,y])}return p})
  /* 砕けた星のかけら */
  const sh=[];{const rg=[0,.36,.7,1],sg=[5,9,13];for(let k=0;k<3;k++)for(let i=0;i<sg[k];i++){const a0=i/sg[k]*PI2+R(-.08,.08),a1=(i+1)/sg[k]*PI2+R(-.05,.08),m=(a0+a1)/2,rm=(rg[k]+rg[k+1])/2;sh.push({p:[[a0,rg[k]],[a0,rg[k+1]],[m,rg[k+1]*1.02],[a1,rg[k+1]],[a1,rg[k]]].map(([a,r])=>[Math.cos(a)*r,Math.sin(a)*r]),x:Math.cos(m)*rm,y:Math.sin(m)*rm,v:R(.6,1.5),w:R(-2.4,2.4),z:R(.3,2.6)})}}
  const eb=Array.from({length:N},()=>({a:R(0,PI2),v:R(.25,1.5),r:R(1,4.5),g:Math.random()<.7})),ash=Array.from({length:Math.round(N*.5)},()=>({x:R(-.05,1.05)*W,y:R(-.3,1)*H,v:R(.05,.16)*H,p:R(0,PI2),r:R(1.5,4)}))
  const clk=o.real?()=>performance.now():()=>window.Stage?.now?Stage.now():performance.now(),t0=clk(),hit={},once=(k,f)=>{if(!hit[k]){hit[k]=1;f()}},back=duck()
  let stopD=play('drone',(BOOM-900)/1000),stopR=null,ended=0
  const strike=()=>once('hit',()=>{w.style.pointerEvents='none';try{o.impact?.()}catch(e){console.error(e)}setTimeout(back,700)})
  const end=()=>{if(ended)return;ended=1;stopD?.();stopR?.();w.remove();strike()};w.__end=end
  const dot=(im,x,y,r,a)=>{if(a<=0||r<=0)return;c.globalAlpha=Math.min(1,a);c.drawImage(im,x-r,y-r,r*2,r*2)}
  const ring=(x,y,r,a,lw,col,sq=1,rot=0,n=0)=>{if(a<=0||r<=0)return;c.save();c.translate(x,y);c.scale(1,sq);c.rotate(rot);c.globalAlpha=Math.min(1,a);c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.arc(0,0,r,0,PI2);if(n)for(let i=0;i<n;i++){const b=i/n*PI2,l=i%5?.96:.9;c.moveTo(Math.cos(b)*r,Math.sin(b)*r);c.lineTo(Math.cos(b)*r*l,Math.sin(b)*r*l)}c.stroke();c.restore()}
  const beams=(x,y,a,n,col,len,rot)=>{if(a<=0)return;c.save();c.translate(x,y);for(let i=0;i<n;i++){const b=i/n*PI2+rot*(i%2?1:-1),wd=.03+.03*Math.abs(Math.sin(i*2.7+rot*5)),g=c.createLinearGradient(0,0,Math.cos(b)*len,Math.sin(b)*len);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=a;c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.arc(0,0,len,b-wd,b+wd);c.fill()}c.restore()}
  function draw(t){
   const s=t/1000,e=(t-BOOM)/1000,im=C((t-4650)/430),pw=C((t-3000)/1500)
   c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.clearRect(0,0,cv.width,cv.height)
   if(t>=HIT){/* 戦闘に戻る：灰と火の粉が降る */
    c.setTransform(q,0,0,q,0,0);const f=1-C((t-HIT-300)/(T-HIT-350));for(const p of ash){const k=(t-HIT)/1000,x=p.x+Math.sin(k*2+p.p)*14,y=p.y+p.v*k*2.2;c.globalAlpha=f*.9;c.fillStyle=p.p>3?'#ffb35c':'#d8d0e8';c.beginPath();c.arc(x,y,p.r,0,PI2);c.fill()}return}
   const qk=e<0?pw*S*.006*(1-im):Math.max(0,1-e/1.3)*S*.026;c.setTransform(q,0,0,q,R(-1,1)*qk*q,R(-1,1)*qk*q)
   c.globalAlpha=C(t/750);c.fillStyle='#030108';c.fillRect(-S,-S,W+S*2,H+S*2)
   if(e<0){
    const zi=eo((t-500)/2600),g=C((t-600)/1100)*(1-im)
    c.globalCompositeOperation='lighter'
    dot(oD,cx,cy-H*.12,S*.62,.75*g);dot(oD,W*.12,H*.9,S*.38,.35*g);dot(oN,W*.95,H*.1,S*.34,.3*g)
    c.fillStyle='#dfe6ff';for(const p of star){const d=p.d*S*(.55+.25*zi)*(1-ei(im)*.98);c.globalAlpha=C((t-450)/900)*(.45+.5*Math.sin(s*2+p.k)**2)*(1-im);c.fillRect(cx+Math.cos(p.a+s*.012)*d,cy+Math.sin(p.a+s*.012)*d,p.r,p.r)}
    /* 星の後ろに立つ、世界より大きな迷宮の主 */
    const b=C((t-1500)/1500);if(b>0&&boss.naturalWidth){const ar=boss.naturalWidth/boss.naturalHeight,h=Math.max(H*(H>W?.62:1.04),0),bw=Math.min(h*ar,W*(H>W?1.75:1.15)),bh=bw/ar,by=H>W?.58:.5,y=cy-r0*.55+(1-eo(b))*H*.16
     const sc=1+.05*s/5;c.globalCompositeOperation='lighter';dot(oV,cx,y-bh*.12,bw*.62,.55*b*(1-im));beams(cx,y-bh*.1,.13*b*(1-im),14,'rgba(190,130,255,.9)',S*.8,s*.09)
     c.globalCompositeOperation='source-over';if(rim){c.globalAlpha=b*(1-im)*.8;c.drawImage(rim,cx-bw*sc*1.02/2,y-bh*sc*1.02*by,bw*sc*1.02,bh*sc*1.02)}
     c.globalAlpha=b*(1-im);c.drawImage(boss,cx-bw*sc/2,y-bh*sc*by,bw*sc,bh*sc);if(sD){c.globalAlpha=(1-im)*b*(.72-.42*pw);c.drawImage(sD,cx-bw*sc/2,y-bh*sc*by,bw*sc,bh*sc)}}
    /* 滅びの輪 */
    c.globalCompositeOperation='lighter';const k=C((t-2300)/1100)*(1-im);ring(cx,cy,r0*1.5*(1.5-.5*eo(k)),k*.8,2,G,1,s*.35,60);ring(cx,cy,r0*1.85*(1.6-.6*eo(k)),k*.6,1.6,'#c9a2ff',1,-s*.25,36);ring(cx,cy,r0*1.62,k*.55,3,V,.28,0);ring(cx,cy,r0*2.15,k*.4,1.5,G,.34,0)
    /* 星 */
    const pa=C((t-650)/900),r=r0*(.35+.65*zi)*(1-ei(im)*.985)*(1+.012*Math.sin(s*22)*pw),px=cx+R(-1,1)*pw*pw*4,py=cy
    dot(oB,px,py,r*1.55,.5*pa*(1-pw));dot(oG,px,py,r*(1.5+pw*.7),pw*.9*(1-im*.4));c.globalCompositeOperation='source-over';c.save();c.translate(px,py);c.rotate(-.35+s*.035);c.globalAlpha=pa;c.drawImage(pl,-r,-r,r*2,r*2)
    if(pw>0){c.globalCompositeOperation='lighter';c.beginPath();c.arc(0,0,r*.995,0,PI2);c.clip();dot(oG,0,0,r*1.35*pw,.8*pw);c.lineJoin=c.lineCap='round';for(const p of ck){const n=pw*1.25*(p.length-1);if(n<=0)continue;const path=()=>{c.beginPath();c.moveTo(0,0);for(let i=1;i<p.length&&i<=n+1;i++){const f=Math.min(1,n-i+1);if(f<=0)break;c.lineTo((p[i-1][0]+(p[i][0]-p[i-1][0])*f)*r,(p[i-1][1]+(p[i][1]-p[i-1][1])*f)*r)}c.stroke()};c.globalAlpha=.75;c.strokeStyle='#ff6a1f';c.lineWidth=r*.055;path();c.globalAlpha=1;c.strokeStyle='#fff3cf';c.lineWidth=r*.02;path()}c.globalAlpha=ei((t-4000)/800);c.fillStyle='#fff';c.fillRect(-r,-r,r*2,r*2)}c.restore()
    /* 天から落ちる光の槍 */
    c.globalCompositeOperation='lighter';const l=(t-2900)/1000;if(l>0&&im<1){const y=-H*.1+(cy+H*.1)*C(l/.13),wd=r0*(.05+.12*pw+.03*Math.sin(s*50))*(1-im);for(const [m,col,a] of [[4.5,'#6a20ff',.35],[2,'#c78bff',.6],[.7,'#fff',1]]){const gr=c.createLinearGradient(cx-wd*m,0,cx+wd*m,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,col);gr.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=a*(1-im);c.fillStyle=gr;c.fillRect(cx-wd*m,-H*.1,wd*m*2,y+H*.1)}const f=1-C(l/.8);dot(oV,cx,cy,r0*3*(1.2-f*.5),f);ring(cx,cy,r0*(1+eo(l/1)*4),1-C(l/1),7*(1-C(l))+1,'#e6ccff')}
    /* 無音の闇：一点だけが脈打つ */
    if(im>=.55){const z=C((t-4950)/200)*(1-C((t-BOOM+90)/80)),bt=Math.max(Math.exp(-Math.pow((t-5130)/90,2)),.8*Math.exp(-Math.pow((t-5330)/90,2)));dot(oG,cx,cy,M*(.012+.05*bt),z);c.globalAlpha=z*(.25+.6*bt);c.fillStyle='#fff';c.fillRect(cx-M*.22*bt,cy-.8,M*.44*bt,1.6)}
   }else{
    c.globalCompositeOperation='lighter'
    dot(oG,cx,cy,S*(.22+eo(e/.7)*.6),1-C((e-.35)/1.2));dot(oV,cx,cy,S*(.3+eo(e/1.1)*.7),.42*(1-C((e-.5)/1.1)));beams(cx,cy,.3*(1-C((e-.5)/.9)),26,'rgba(255,170,80,1)',S*1.05,e*.35)
    for(let i=0;i<6;i++){const k=(e-i*.11)/1.15;if(k>0&&k<1)ring(cx,cy,S*.95*eo(k),1-k,22*(1-k)+1,i%2?V:'#ffe2ac',i%3==2?.26:1)}
    c.globalCompositeOperation='source-over';const a=1-C((e-.95)/.45);for(const p of sh){const d=eo(e/1.7)*p.v*S*.62,L=Math.hypot(p.x,p.y)||.1,zo=1+e*p.z*1.5;c.save();c.translate(cx+p.x*r0+p.x/L*d,cy+p.y*r0+p.y/L*d);c.rotate(p.w*e);c.scale(zo,zo);c.globalAlpha=a;c.beginPath();p.p.forEach((v,i)=>c[i?'lineTo':'moveTo']((v[0]-p.x)*r0,(v[1]-p.y)*r0));c.closePath();c.save();c.clip();c.drawImage(pl,(-1-p.x)*r0,(-1-p.y)*r0,r0*2,r0*2);c.restore();c.globalCompositeOperation='lighter';c.strokeStyle='#ff7a22';c.lineWidth=5/zo;c.stroke();c.strokeStyle='#fff2c8';c.lineWidth=1.6/zo;c.stroke();c.restore()}
    c.globalCompositeOperation='lighter';for(const p of eb){const k=e/1.4;if(k>1)break;const d=p.v*S*.75*eo(k),d2=p.v*S*.75*eo(k-.05);c.globalAlpha=1-k;c.strokeStyle=p.g?'#ffc46b':'#b98cff';c.lineWidth=p.r;c.beginPath();c.moveTo(cx+Math.cos(p.a)*d2,cy+Math.sin(p.a)*d2);c.lineTo(cx+Math.cos(p.a)*d,cy+Math.sin(p.a)*d);c.stroke()}
    dot(orbW,cx,cy,S*(.12+ei((e-.55)/.8)*1.9),.95)
   }
  }
  const orbW=orb('#fff',.5);let sD=null
  const sil=col=>{const k=document.createElement('canvas'),W=k.width=420,H=k.height=Math.round(420*boss.naturalHeight/boss.naturalWidth),x=k.getContext('2d');x.drawImage(boss,0,0,W,H);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,W,H);return k}
  function frame(){
   if(ended)return
   const t=window.__wendT!=null?window.__wendT:clk()-t0
   if(!w.isConnected||o.alive&&!o.alive()){hit.hit=1;setTimeout(back,0);return end()}
   if(!sD&&boss.complete&&boss.naturalWidth){sD=sil('#0a0318');rim=sil('#a35bff')}
   if(t>1500)once('r',()=>{stopR=play('rise',3.2)});if(t>2900)once('b',()=>{snd('bolt',1,.7);snd('grv2',.9,.7)});if(t>3700)once('b2',()=>snd('bolt',.6,1.1))
   if(t>4680)once('q',()=>{stopD?.();stopR?.();stopD=stopR=null});if(t>5060)once('h',()=>play('beat'))
   if(t>=BOOM)once('x',()=>{play('boom');snd('brk',1.1,.65);snd('crit',.9,.6);snd('fire',.9,.7)})
   tx.className='wendT'+(t>1900?' on':'')+(t>4250?' off':'')
   wh.style.opacity=t<BOOM-30?0:t<BOOM+110?1:t<BOOM+500?Math.max(0,1-(t-BOOM-110)/390):t<HIT-420?0:t<HIT?C((t-HIT+420)/330):Math.max(0,1-(t-HIT)/950)
   if(t>=HIT)strike();if(t>=T)return end()
   try{draw(t)}catch(x){console.warn('worldend',x);return end()}
   requestAnimationFrame(frame)}
  requestAnimationFrame(frame);return w}
 const css=document.createElement('style');css.textContent=`.wendfx{position:fixed;inset:0;overflow:hidden;pointer-events:auto;touch-action:none}.wendfx canvas,.wendW{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.wendW{background:radial-gradient(circle at 50% 58%,#fff,#fffdf6 60%,#fff3df);opacity:0}
.wendT{position:absolute;left:0;right:0;top:9%;text-align:center;white-space:nowrap;pointer-events:none;opacity:0}.wendT.on{opacity:1}.wendT.off{opacity:0;filter:blur(9px);transform:scale(1.08);transition:all .45s ease-in}.wendT b{display:inline-block;font-weight:400;font-size:clamp(30px,min(12vh,10.4vw),96px);line-height:1.2;letter-spacing:.1em;text-indent:.1em;color:#fff;text-shadow:0 0 8px #000,0 0 22px #a04dff,0 0 60px #6a20ff,0 3px 6px #000}.wendT span{display:inline-block;opacity:0}.wendT.on span{animation:wendL 1s cubic-bezier(.1,.8,.2,1) forwards;animation-delay:calc(var(--i)*.11s)}
.wendT i{display:block;height:2px;width:min(76%,680px);margin:.3em auto 0;background:linear-gradient(90deg,transparent,#b98cff 25%,#fff 50%,#b98cff 75%,transparent);transform:scaleX(0)}.wendT.on i{transform:none;transition:transform 1.6s .3s cubic-bezier(.1,.7,.2,1)}@keyframes wendL{0%{opacity:0;transform:scale(2.6);filter:blur(12px)}100%{opacity:1;transform:none;filter:none}}`;document.head.appendChild(css)
 return{T,BOOM,HIT,on,pre,run,syn,bus,duck}
})()
