/* v1034: 結果の「画像で保存」。倒れた・踏破した画面と、履歴の詳細から使う。
   横画面（PC）では横長 buildWide、縦画面では縦長 build */
(()=>{
const W=1200,P=44,IN=W-P*2;
const FN='"Zen Antique","MF Mincho","Hiragino Sans","Noto Sans JP",sans-serif';
const GOLD='#e9c98a',TX='#f3ead6',MU='#b9ad95';
const D={en:{'踏破！':'CLEAR!','力尽きた…':'Defeated…','100階を踏破した':'Cleared floor 100','プレイヤー':'Player','クリア時間':'Clear time','プレイ時間':'Play time','レベル':'Level','最大HP':'Max HP','最大MP':'Max MP','所持金':'Gold','奇跡の石':'Miracle stones','デッキ':'Deck','強化したカード':'Upgraded cards','枚':'','スペシャル':'Specials','装備中':'Equipped','アクセサリー':'Accessories','アイテムスロット':'Item slot','なし':'None','ダメージ':'damage','クリティカル！':'Critical!','指輪①':'Ring 1','指輪②':'Ring 2','首飾り①':'Necklace 1','首飾り②':'Necklace 2'},
zh:{'踏破！':'通关！','力尽きた…':'力竭倒下…','100階を踏破した':'通关第100层','プレイヤー':'玩家','クリア時間':'通关时间','プレイ時間':'游玩时间','レベル':'等级','最大HP':'最大HP','最大MP':'最大MP','所持金':'金币','奇跡の石':'奇迹之石','デッキ':'牌组','強化したカード':'强化的卡牌','枚':'张','スペシャル':'特殊技','装備中':'装备中','アクセサリー':'饰品','アイテムスロット':'道具栏','なし':'无','ダメージ':'伤害','クリティカル！':'暴击！','指輪①':'戒指①','指輪②':'戒指②','首飾り①':'项链①','首飾り②':'项链②'},
ko:{'踏破！':'클리어!','力尽きた…':'쓰러졌다…','100階を踏破した':'100층 클리어','プレイヤー':'플레이어','クリア時間':'클리어 시간','プレイ時間':'플레이 시간','レベル':'레벨','最大HP':'최대 HP','最大MP':'최대 MP','所持金':'소지금','奇跡の石':'기적의 돌','デッキ':'덱','強化したカード':'강화한 카드','枚':'장','スペシャル':'스페셜','装備中':'장착 중','アクセサリー':'장신구','アイテムスロット':'아이템 슬롯','なし':'없음','ダメージ':'피해','クリティカル！':'크리티컬!','指輪①':'반지①','指輪②':'반지②','首飾り①':'목걸이①','首飾り②':'목걸이②'}};
const t=s=>D[document.documentElement.lang]?.[s]??(window.Stage?.t?.(s)||s);
const li=src=>new Promise(r=>{if(!src)return r(null);const m=new Image();m.onload=()=>r(m);m.onerror=()=>r(null);m.src=src});
const srcOf=h=>{const d=document.createElement('div');d.innerHTML=h||'';return d.querySelector('img')?.getAttribute('src')||''};
const el=h=>{const d=document.createElement('div');d.innerHTML=h;return d};
/* 言葉の途中で折り返さない */
function lines(x,s,w,max){const out=[];let l='';const seg=typeof Intl!=='undefined'&&Intl.Segmenter?[...new Intl.Segmenter(document.documentElement.lang||'ja',{granularity:'word'}).segment(s)].map(v=>v.segment):[...s];
 const u=[];for(const q of seg)(u.length&&/^[、。，．）」』】！？!?,.%％ー・：:;)]/.test(q)||u.length&&/[（「『【(+＋×]$/.test(u[u.length-1]))?u[u.length-1]+=q:u.length&&/[0-9０-９A-Za-z]$/.test(u[u.length-1])&&/^[ぁ-んァ-ヶ一-龠%％]/.test(q)&&!/^[はがをにでとも]$/.test(q)||u.length&&/[ァ-ヶー一-龠]$/.test(u[u.length-1])&&/^[ァ-ヶー]/.test(q)?u[u.length-1]+=q:u.push(q);
 for(const q of u){if(l&&x.measureText(l+q).width>w){out.push(l.trimEnd());l=q.trimStart()}else l+=q}if(l.trim())out.push(l);
 if(max&&out.length>max){out.length=max;out[max-1]=out[max-1].slice(0,-1)+'…'}return out}
/* 透明な余白を除いた、絵の上端と下端（0〜1） */
const edge=st=>{let y0=0,y1=1;try{const q=document.createElement('canvas');q.width=60;q.height=100;const z=q.getContext('2d',{willReadFrequently:true});z.drawImage(st,0,0,60,100);const d=z.getImageData(0,0,60,100).data,R=[];for(let r=0;r<100;r++){let n=0;for(let i=0;i<60;i++)if(d[(r*60+i)*4+3]>60)n++;if(n)R.push(r)}y0=R[0]/100;y1=(R[R.length-1]+1)/100}catch(e){}return[y0,y1]};
/* 踏破は笑顔、負けは傷の立ち絵。自分の記録なら、いま選んでいるスキンで */
const figure=async(h,name)=>{const sb=(CH[h.ch]?.st||'').replace(/_st$/,''),me=!name||name===SV.name,ph=v=>{const u='images/chars/'+sb+'_'+v+'.png';try{return me&&typeof skFix==='function'?skFix(u):u}catch(e){return u}};return sb?await li(ph(h.win?'lg':'dmg'))||await li(ph('st')):null};
const floorTx=h=>h.win?t('100階を踏破した'):({en:`Reached floor ${h.f}`,zh:`攻略至第${h.f}层`,ko:`${h.f}층까지 공략`})[document.documentElement.lang]||h.f+'階 まで攻略した';
/* プレイヤー名と、その横の称号の札。戻り値は幅 */
const RC={bronze:['#7a4a26','#e0a878'],silver:['#5c6673','#dfe6ee'],gold:['#7d5a14','#ffdf8a'],jade:['#1d5f47','#9ff0cc'],sapphire:['#1c3f86','#a9cbff'],ruby:['#7d1a2c','#ffb0bd'],amethyst:['#50277f','#dcbcff'],platinum:['#5f7480','#f2fbff'],diamond:['#2b6f8f','#d6f8ff'],orichalcum:['#ffcf4a','#3a1a00']};
const who=(x,T,h,name,px,py,w)=>{if(!name)return 0;let id='';try{id=name===SV.name?TTL.cur():(typeof ON!=='undefined'&&ON.pstat?.[h.uid]?.ttl)||''}catch(e){}
 const q=id&&window.TTL?.name(id)||'';let sz=30;const F=n=>x.font=n+'px '+FN,wd=()=>{F(sz);let r=x.measureText(name).width;if(q){F(sz*.8);r+=x.measureText(q).width+54}return r};while(sz>14&&wd()>w)sz--;
 const nw=T(name,px,py,sz,TX,'left',8);if(!q)return nw;F(sz*.8);const qw=x.measureText(q).width,bx=px+nw+16,bh=sz*1.3,by=py-sz*.98,[c0,c1]=RC[TTL.rk(id)]||RC.bronze,ori=TTL.rk(id)==='orichalcum',g=ori?x.createLinearGradient(bx,0,bx+qw+34,0):x.createLinearGradient(0,by,0,by+bh);if(ori)['#ffcf4a','#ff8a3d','#ff9fc6','#cfa6ff','#8fe0ff','#a6ffc9','#ffe36b'].forEach((v,i)=>g.addColorStop(i/6,v));else{g.addColorStop(0,c0);g.addColorStop(1,'#10131f')}
 x.fillStyle=g;x.strokeStyle=ori?'#fff2b0':c1;x.lineWidth=2;x.beginPath();x.roundRect?x.roundRect(bx,by,qw+34,bh,6):x.rect(bx,by,qw+34,bh);x.fill();x.stroke();T(q,bx+17,py-sz*.06,sz*.8,c1);return nw+16+qw+34};
const dateTx=h=>new Date(h.t||Date.now()).toLocaleString(document.documentElement.lang||'ja',{dateStyle:'medium',timeStyle:'short'});
const deckOf=h=>(h.deck||[]).filter(k=>CARDS[String(k).split('+')[0]]);
const numsOf=h=>{const dk=deckOf(h);return[[h.win?'クリア時間':'プレイ時間',h.ct?fmtT(h.ct):'―'],['レベル',+h.lv||0],['最大HP',+h.hp||0],['最大MP',+h.mp||0],['所持金',h.gold!=null?(+h.gold||0)+'G':'―'],['奇跡の石','+'+(+h.st||0)],['強化したカード',dk.filter(k=>/\+\d/.test(k)).length+t('枚')]]};
/* カードは、その冒険の強さで描く */
const cardsOf=h=>{const g0=G,dk=deckOf(h);let sp=[],dc=[];try{G={ch:h.ch,d:0,floor:1,lv:h.lv,exp:0,gold:0,bonus:0,deck:dk,spl:{...(h.spl||{})},spe:h.spe,acc:h.acc||[null,null,null,null],inv:[],hp:h.hp};
 const ks=Object.keys(h.spl||{}).filter(k=>CARDS[k]);if(h.spe&&CARDS[h.spe]&&!ks.includes(h.spe))ks.unshift(h.spe);
 sp=ks.map(k=>[k,el(cz(k))]);dc=dkSort([...dk]).map(k=>el(cz(k)))}catch(e){console.log(e)}finally{G=g0}return{sp,dc}};
const accsOf=h=>{const A=[];SLO.forEach(i=>{const a=(h.acc||[])[i];if(a&&ACC[a])A.push([SLN[i],a])});(h.inv||[]).filter(a=>a&&ACC[a]).forEach(a=>A.push(['アイテムスロット',a]));return A};
/* 描く道具 */
const tools=x=>{const T=(s,px,py,sz,col,al,sh)=>{x.font=sz+'px '+FN;x.fillStyle=col||TX;x.textAlign=al||'left';x.textBaseline='alphabetic';if(sh){x.shadowColor='#000c';x.shadowBlur=sh}x.fillText(s,px,py);x.shadowBlur=0;return x.measureText(s).width};
 /* 枠からはみ出す長さなら小さくする */
 const TF=(s,px,py,sz,w,col,al,sh)=>{x.font=sz+'px '+FN;while(sz>12&&x.measureText(s).width>w)x.font=--sz+'px '+FN;return T(s,px,py,sz,col,al,sh)};
 const box=(px,py,w,h)=>{x.fillStyle='rgba(12,22,38,.86)';x.strokeStyle='#9c7c4e';x.lineWidth=2;x.beginPath();x.roundRect?x.roundRect(px,py,w,h,12):x.rect(px,py,w,h);x.fill();x.stroke()};
 const head=(s,X,py,w0)=>{const w=T(s,X+22,py,30,GOLD);x.fillStyle='#caa367';x.save();x.translate(X+7,py-11);x.rotate(Math.PI/4);x.fillRect(-6,-6,12,12);x.restore();const g=x.createLinearGradient(X+w+40,0,X+w0,0);g.addColorStop(0,'#caa367');g.addColorStop(1,'transparent');x.fillStyle=g;x.fillRect(X+w+40,py-11,w0-w-40,2)};
 const tile=([a,b],px,py,w)=>{box(px,py,w,90);TF(t(a),px+w/2,py+31,21,w-16,MU,'center');TF(String(b),px+w/2,py+72,36,w-16,TX,'center')};
 const frame=(w,h)=>{x.strokeStyle='#c9a45c';x.lineWidth=4;x.strokeRect(10,10,w-20,h-20);x.strokeStyle='#6b5a34';x.lineWidth=1.5;x.strokeRect(18,18,w-36,h-36)};
 /* 負けた相手 */
 const foe=async(h,X,y,w0,ch2,cw)=>{box(X,y,w0,ch2);const ic=h.ke?await li(srcOf(em(h.ke,'eico'))):null;let px=X+24;if(ic){const s=Math.min(100/ic.width,100/ic.height);x.drawImage(ic,px+50-ic.width*s/2,y+ch2/2-ic.height*s/2,ic.width*s,ic.height*s);px+=124}
  const w=X+w0-px-(h.kcd?cw+36:20),en=document.documentElement.lang!=='ja'&&document.documentElement.lang;
  TF(en?t(h.kn)+' · '+t(h.kc):`${h.kn} の「${h.kc}」でやられた`,px,y+ch2/2-(h.kd>0?10:-10),32,w,TX);
  if(h.kd>0){let q=px;if(h.kr)q+=T(t('クリティカル！'),px,y+ch2/2+42,32,'#ffd24a')+16;T(h.kd+' '+t('ダメージ'),q,y+ch2/2+42,38,'#ff7a68')}
  if(h.kcd)try{await drawCard(x,el(cardH(h.kcd,h.kcd.v)),X+w0-cw-20,y+(ch2-cw*458/256)/2,cw,li)}catch(e){}};
 /* カードを並べる。戻り値は使った高さ */
 const grid=async(L,X,y,w0,cols,w,gap,ex,f)=>{const hh=Math.round(w*458/256),gx=(w0-cols*w)/(cols-1),x0=X;for(let i=0;i<L.length;i++){const px=x0+(i%cols)*(w+gx),py=y+Math.floor(i/cols)*(hh+gap+ex);if(f)await f(L[i],px,py,w,hh);else await drawCard(x,L[i],px,py,w,li)}return Math.ceil(L.length/cols)*(hh+gap+ex)};
 const spec=h=>async([k,e],px,py,w,hh)=>{if(k===h.spe){x.save();x.shadowColor='#ffd76a';x.shadowBlur=26;x.fillStyle='#ffd76a';x.fillRect(px+8,py+8,w-16,hh-16);x.restore()}await drawCard(x,e,px,py,w,li);const lv=(h.spl||{})[k];TF(t(CARDS[k].n),px+w/2,py+hh+26,22,w+18,k===h.spe?'#ffe08a':TX,'center');const su=[lv?'★'+lv:'',k===h.spe?t('装備中'):''].filter(Boolean).join('　');if(su)TF(su,px+w/2,py+hh+51,19,w+18,'#ffd24a','center')};
 /* アクセサリー（2列）。戻り値は使った高さ */
 const accs=async(A,X,y,w0)=>{const y0=y;if(!A.length){T(t('なし'),X+22,y+26,24,MU);return 44}
  const aw=(w0-14)/2;for(let i=0;i<A.length;i+=2){const row=A.slice(i,i+2).map(([s,a])=>{x.font='21px '+FN;return[s,a,lines(x,t(ACC[a].d),aw-104,5)]}),hh=Math.max(...row.map(r=>r[2].length))*28+76;
   for(let j=0;j<row.length;j++){const[s,a,L]=row[j],px=X+j*(aw+14);box(px,y,aw,hh);const ic=await li(srcOf(ACC[a].e));if(ic)x.drawImage(ic,px+14,y+hh/2-33,66,66);else T(ACC[a].e.replace(/<[^>]*>/g,''),px+47,y+hh/2+18,46,TX,'center');
    T(t(s),px+92,y+27,18,MU);TF(t(ACC[a].n),px+92,y+56,27,aw-104,'#ffe6a6');L.forEach((q,n)=>T(q,px+92,y+85+n*28,21,TX))}
   y+=hh+12}return y-y0};
 return{T,TF,box,head,tile,frame,foe,grid,spec,accs}};
const fonts=async()=>{try{await Promise.all([document.fonts.load('40px "Zen Antique"','力尽きた'),document.fonts.ready])}catch(e){}};
const FOOT=()=>'ローグ・アセント ～メニー・フェイツ～　'+GVER;
/* 横長：左に立ち絵、右に情報 */
async function buildWide(h,name){
 const WW=2400,X=690,R=WW-X-50,c=document.createElement('canvas');c.width=WW;c.height=2400;const x=c.getContext('2d');await fonts();
 const{T,TF,head,tile,foe,grid,spec,accs}=tools(x),lost=!h.win&&h.kn,LW=lost?R*.47:R;
 /* 見出し */
 let y=118;const w=T(t(h.win?'踏破！':'力尽きた…'),X,y,76,h.win?'#ffe08a':TX,'left',14);TF(floorTx(h),X+w+30,y-6,38,LW-w-30,'#ffd24a','left',10);
 const nw=T(t(CH[h.ch]?.n||h.ch),X,y+62,42,TX,'left',10);T('Lv '+(+h.lv||0),X+nw+22,y+62,34,'#ffd24a','left',10);
 const dw=(x.font='22px '+FN,x.measureText(dateTx(h)).width),pw=who(x,T,h,name,X,y+108,LW-dw-34);T(dateTx(h),X+(pw?pw+28:0),y+106,22,MU,'left',8);
 if(lost)await foe(h,X+R*.49,44,R*.51,178,82);
 y+=138;
 if(h.cm){TF('「'+String(h.cm).slice(0,40)+'」',X,y+14,28,R,'#dff0ff','left',8);y+=38}
 const N=numsOf(h),nW=(R-6*12)/7;N.forEach((n,i)=>tile(n,X+i*(nW+12),y,nW));y+=136;
 /* スペシャルとアクセサリーを横に並べる */
 const{sp,dc}=cardsOf(h),A=accsOf(h),many=sp.length>3,sw=sp.length?560:0,ax=X+(sw?sw+34:0);let hs=0;
 if(sp.length){head(t('スペシャル')+'　'+sp.length,X,y,sw);hs=await grid(sp,X,y+24,sw,many?5:3,many?92:160,many?20:26,56,spec(h))}
 head(t('アクセサリー'),ax,y,WW-50-ax);const ha=await accs(A,ax,y+24,WW-50-ax);
 y+=24+Math.max(hs,ha)+40;
 head(t('デッキ'),X,y,R);y+=24;
 y+=await grid(dc,X,y,R,10,Math.floor((R-9*16)/10)-14,16,0);
 T(FOOT(),WW-50,y+24,22,MU,'right');y+=56;
 const H=Math.max(1350,Math.round(y)),o=document.createElement('canvas');o.width=WW;o.height=H;const z=o.getContext('2d');
 z.fillStyle='#0b1322';z.fillRect(0,0,WW,H);
 const bg=await li('images/bg/pray.jpg');if(bg){const s=Math.max(WW/bg.width,H/bg.height);z.drawImage(bg,(WW-bg.width*s)/2,(H-bg.height*s)/2,bg.width*s,bg.height*s)}
 let g=z.createLinearGradient(0,0,WW,0);g.addColorStop(0,'rgba(8,13,25,.25)');g.addColorStop(.2,'rgba(8,13,25,.5)');g.addColorStop(.3,'rgba(9,15,28,.93)');g.addColorStop(1,'rgba(9,15,28,.93)');z.fillStyle=g;z.fillRect(0,0,WW,H);
 const st=await figure(h,name);
 if(st){const[y0,y1]=edge(st),tall=(y1-y0)*st.height/st.width>1.1;let h2=tall?H*1.12/(y1-y0):600*st.height/st.width,ww=h2*st.width/st.height;if(tall&&ww>960){h2*=960/ww;ww=960}
  const l=document.createElement('canvas');l.width=720;l.height=H;const q=l.getContext('2d');q.drawImage(st,335-ww/2,tall?50-y0*h2:H*.62-(y0+y1)/2*h2,ww,h2);
  /* 右端と下をなじませる */
  q.globalCompositeOperation='destination-out';g=q.createLinearGradient(560,0,690,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#000');q.fillStyle=g;q.fillRect(560,0,160,H);z.drawImage(l,0,0)}
 g=z.createLinearGradient(0,H-330,0,H);g.addColorStop(0,'rgba(9,15,28,0)');g.addColorStop(1,'rgba(9,15,28,.95)');z.fillStyle=g;z.fillRect(0,H-330,690,330);
 const lg=await li('images/ui/title_logo.png');if(lg)z.drawImage(lg,70,H-215,520,520*lg.height/lg.width);
 z.drawImage(c,0,0);tools(z).frame(WW,H);return o}
async function build(h,name){
 const c=document.createElement('canvas');c.width=W;c.height=6000;const x=c.getContext('2d');await fonts();
 const{T,TF,head,tile,frame,foe,grid,spec,accs}=tools(x);
 x.fillStyle='#0b1322';x.fillRect(0,0,W,c.height);
 /* 上の絵 */
 const TOP=560,bg=await li('images/bg/title.jpg');
 if(bg){const s=Math.max(W/bg.width,TOP/bg.height);x.save();x.beginPath();x.rect(0,0,W,TOP);x.clip();x.drawImage(bg,(W-bg.width*s)/2,(TOP-bg.height*s)/2,bg.width*s,bg.height*s);x.restore()}
 let g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(8,13,25,.88)');g.addColorStop(.6,'rgba(8,13,25,.5)');g.addColorStop(1,'rgba(8,13,25,.2)');x.fillStyle=g;x.fillRect(0,0,W,TOP);
 const st=await figure(h,name);
 if(st){const[y0,y1]=edge(st),tall=(y1-y0)*st.height/st.width>1.1,ww=tall?Math.min(560,Math.max(400,900*st.width/st.height)):520,h2=ww*st.height/st.width;
  x.save();x.beginPath();x.rect(0,0,W,TOP);x.clip();x.drawImage(st,W-P-250-ww/2,tall?34-Math.max(0,y0*h2-6):TOP-50-y1*h2,ww,h2);x.restore()}
 g=x.createLinearGradient(0,TOP-170,0,TOP);g.addColorStop(0,'rgba(11,19,34,0)');g.addColorStop(1,'#0b1322');x.fillStyle=g;x.fillRect(0,TOP-170,W,172);
 const lg=await li('images/ui/title_logo.png');if(lg)x.drawImage(lg,P-14,26,330,330*lg.height/lg.width);
 const LW=640;
 T(t(h.win?'踏破！':'力尽きた…'),P,232,74,h.win?'#ffe08a':TX,'left',14);TF(floorTx(h),P,286,38,LW,'#ffd24a','left',10);
 const nw=T(t(CH[h.ch]?.n||h.ch),P,354,42,TX,'left',10);T('Lv '+(+h.lv||0),P+nw+22,354,34,'#ffd24a','left',10);
 let y=392;if(name){y+=8;who(x,T,h,name,P,y,LW);y+=42}
 T(dateTx(h),P,y,24,MU,'left',8);
 if(h.cm){x.font='26px '+FN;lines(x,'「'+String(h.cm).slice(0,40)+'」',LW,2).forEach((s,i)=>T(s,P,y+44+i*34,26,'#dff0ff','left',8))}
 y=TOP+8;
 const nW=(IN-3*14)/4;numsOf(h).forEach((n,i)=>i<4?tile(n,P+i*(nW+14),y,nW):tile(n,P+(i-4)*((IN-28)/3+14),y+104,(IN-28)/3));y+=226;
 if(!h.win&&h.kn){const q=h.kcd?232:128;await foe(h,P,y,IN,q,114);y+=q+26}
 const{sp,dc}=cardsOf(h),A=accsOf(h);
 if(sp.length){y+=22;head(t('スペシャル')+'　'+sp.length,P,y,IN);y+=26;y+=await grid(sp,P,y,IN,6,166,20,56,spec(h))}
 y+=22;head(t('アクセサリー'),P,y,IN);y+=22;y+=await accs(A,P,y,IN);
 y+=30;head(t('デッキ'),P,y,IN);y+=26;y+=await grid(dc,P,y,IN,7,146,14,0);
 y+=30;T(FOOT(),W/2,y+6,22,MU,'center');y=Math.round(y+44);frame(W,y);
 const o=document.createElement('canvas');o.width=W;o.height=y;o.getContext('2d').drawImage(c,0,0);return o}
window.resShare=async function(hist){
 const bt=document.querySelector('.rshare');if(bt?.disabled)return;const old=bt?.innerHTML;if(bt){bt.disabled=true;(bt.querySelector('.sb-label')||bt).textContent=t('作成中…')}
 try{
  let h,name;if(hist)[h,name]=window.SHX;else{h=G.hrec&&(SV.hist||[])[0]||mkHistObj(!!G.finalCleared,1);name=SV.name}
  const cv=await(document.documentElement.classList.contains('vport')?build:buildWide)(h,name||''),bl=await new Promise(r=>cv.toBlob(r,'image/png')),fn='rogue-ascent-result.png';
  let shared=0;try{const f=new File([bl],fn,{type:'image/png'});if(/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});shared=1}}catch(e){if(e&&e.name=='AbortError')shared=1}
  if(!shared){const d=window.claude&&claude.use?await claude.use('downloads').catch(()=>null):null;if(d)await d.save({filename:fn,data:bl});else{const u=URL.createObjectURL(bl),a=document.createElement('a');a.href=u;a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}}
 }catch(e){console.log('Error',e);try{toast(t('画像を作れませんでした'),1)}catch(_){}}
 if(bt){bt.disabled=false;bt.innerHTML=old}};
})();
