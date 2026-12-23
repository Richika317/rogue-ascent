/* v1034: 結果の「画像で保存」。倒れた・踏破した画面と、履歴の詳細から使う */
(()=>{
const W=1200,P=44,IN=W-P*2;
const FN='"Zen Antique","MF Mincho","Hiragino Sans","Noto Sans JP",sans-serif';
const GOLD='#e9c98a',TX='#f3ead6',MU='#b9ad95';
const D={en:{'踏破！':'CLEAR!','力尽きた…':'Defeated…','100階を踏破した':'Cleared floor 100','プレイヤー':'Player','クリア時間':'Clear time','プレイ時間':'Play time','レベル':'Level','最大HP':'Max HP','最大MP':'Max MP','所持金':'Gold','奇跡の石':'Miracle stones','デッキ':'Deck','強化したカード':'Upgraded cards','枚':'','スペシャル':'Specials','装備中':'Equipped','アクセサリー':'Accessories','アイテムスロット':'Item slot','なし':'None','ダメージ':'damage','クリティカル！':'Critical!','指輪①':'Ring 1','指輪②':'Ring 2','首飾り①':'Necklace 1','首飾り②':'Necklace 2'},
zh:{'踏破！':'通关！','力尽きた…':'力竭倒下…','100階を踏破した':'通关第100层','プレイヤー':'玩家','クリア時間':'通关时间','プレイ時間':'游玩时间','レベル':'等级','最大HP':'最大HP','最大MP':'最大MP','所持金':'金币','奇跡の石':'奇迹之石','デッキ':'牌组','強化したカード':'强化的卡牌','枚':'张','スペシャル':'必杀卡','装備中':'装备中','アクセサリー':'饰品','アイテムスロット':'道具栏','なし':'无','ダメージ':'伤害','クリティカル！':'暴击！','指輪①':'戒指①','指輪②':'戒指②','首飾り①':'项链①','首飾り②':'项链②'},
ko:{'踏破！':'클리어!','力尽きた…':'쓰러졌다…','100階を踏破した':'100층 클리어','プレイヤー':'플레이어','クリア時間':'클리어 시간','プレイ時間':'플레이 시간','レベル':'레벨','最大HP':'최대 HP','最大MP':'최대 MP','所持金':'소지금','奇跡の石':'기적의 돌','デッキ':'덱','強化したカード':'강화한 카드','枚':'장','スペシャル':'스페셜','装備中':'장착 중','アクセサリー':'장신구','アイテムスロット':'아이템 슬롯','なし':'없음','ダメージ':'피해','クリティカル！':'크리티컬!','指輪①':'반지①','指輪②':'반지②','首飾り①':'목걸이①','首飾り②':'목걸이②'}};
const t=s=>D[document.documentElement.lang]?.[s]??(window.Stage?.t?.(s)||s);
const li=src=>new Promise(r=>{if(!src)return r(null);const m=new Image();m.onload=()=>r(m);m.onerror=()=>r(null);m.src=src});
const srcOf=h=>{const d=document.createElement('div');d.innerHTML=h||'';return d.querySelector('img')?.getAttribute('src')||''};
const el=h=>{const d=document.createElement('div');d.innerHTML=h;return d};
/* 言葉の途中で折り返さない */
function lines(x,s,w,max){const out=[];let l='';const seg=typeof Intl!=='undefined'&&Intl.Segmenter?[...new Intl.Segmenter(document.documentElement.lang||'ja',{granularity:'word'}).segment(s)].map(v=>v.segment):[...s];
 const u=[];for(const q of seg)(u.length&&/^[、。，．）」』】！？!?,.%％ー・：:;)]/.test(q)||u.length&&/[（「『【(+＋×]$/.test(u[u.length-1]))?u[u.length-1]+=q:u.length&&/[0-9０-９A-Za-z]$/.test(u[u.length-1])&&/^[ぁ-んァ-ヶ一-龠%％]/.test(q)&&!/^[はがをにでとも]$/.test(q)?u[u.length-1]+=q:u.push(q);
 for(const q of u){if(l&&x.measureText(l+q).width>w){out.push(l.trimEnd());l=q.trimStart()}else l+=q}if(l.trim())out.push(l);
 if(max&&out.length>max){out.length=max;out[max-1]=out[max-1].slice(0,-1)+'…'}return out}
async function build(h,name){
 const c=document.createElement('canvas');c.width=W;c.height=6000;const x=c.getContext('2d');x.textBaseline='alphabetic';
 try{await Promise.all([document.fonts.load('40px "Zen Antique"','力尽きた'),document.fonts.ready])}catch(e){}
 const T=(s,px,py,sz,col,al,sh)=>{x.font=sz+'px '+FN;x.fillStyle=col||TX;x.textAlign=al||'left';x.textBaseline='alphabetic';if(sh){x.shadowColor='#000c';x.shadowBlur=sh}x.fillText(s,px,py);x.shadowBlur=0;return x.measureText(s).width};
 /* 枠からはみ出す長さなら小さくする */
 const TF=(s,px,py,sz,w,col,al,sh)=>{x.font=sz+'px '+FN;while(sz>12&&x.measureText(s).width>w)x.font=--sz+'px '+FN;return T(s,px,py,sz,col,al,sh)};
 const box=(px,py,w,h)=>{x.fillStyle='rgba(12,22,38,.86)';x.strokeStyle='#9c7c4e';x.lineWidth=2;x.beginPath();x.roundRect?x.roundRect(px,py,w,h,12):x.rect(px,py,w,h);x.fill();x.stroke()};
 const head=(s,py)=>{const w=T(s,P+22,py,30,GOLD);x.fillStyle='#caa367';x.save();x.translate(P+7,py-11);x.rotate(Math.PI/4);x.fillRect(-6,-6,12,12);x.restore();const g=x.createLinearGradient(P+w+40,0,W-P,0);g.addColorStop(0,'#caa367');g.addColorStop(1,'transparent');x.fillStyle=g;x.fillRect(P+w+40,py-11,IN-w-40,2)};
 x.fillStyle='#0b1322';x.fillRect(0,0,W,c.height);
 /* 上の絵 */
 const TOP=560,bg=await li('images/bg/title.jpg');
 if(bg){const s=Math.max(W/bg.width,TOP/bg.height);x.save();x.beginPath();x.rect(0,0,W,TOP);x.clip();x.drawImage(bg,(W-bg.width*s)/2,(TOP-bg.height*s)/2,bg.width*s,bg.height*s);x.restore()}
 let g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(8,13,25,.88)');g.addColorStop(.6,'rgba(8,13,25,.5)');g.addColorStop(1,'rgba(8,13,25,.2)');x.fillStyle=g;x.fillRect(0,0,W,TOP);
 /* 踏破は笑顔、負けは傷の立ち絵。自分の記録なら、いま選んでいるスキンで */
 const sb=(CH[h.ch]?.st||'').replace(/_st$/,''),me=!name||name===SV.name,ph=v=>{const u='images/chars/'+sb+'_'+v+'.png';try{return me&&typeof skFix==='function'?skFix(u):u}catch(e){return u}};
 const st=sb?await li(ph(h.win?'lg':'dmg'))||await li(ph('st')):null;
 if(st){/* 絵の上の透明な余白を除いて、頭が切れない位置に */
  let y0=0,y1=1;try{const q=document.createElement('canvas');q.width=60;q.height=100;const z=q.getContext('2d',{willReadFrequently:true});z.drawImage(st,0,0,60,100);const d=z.getImageData(0,0,60,100).data,R=[];for(let r=0;r<100;r++){let n=0;for(let i=0;i<60;i++)if(d[(r*60+i)*4+3]>60)n++;if(n)R.push(r)}y0=R[0]/100;y1=(R[R.length-1]+1)/100}catch(e){}
  const tall=(y1-y0)*st.height/st.width>1.1,ww=tall?Math.min(560,Math.max(400,900*st.width/st.height)):520,h2=ww*st.height/st.width;
  x.save();x.beginPath();x.rect(0,0,W,TOP);x.clip();x.drawImage(st,W-P-250-ww/2,tall?34-Math.max(0,y0*h2-6):TOP-50-y1*h2,ww,h2);x.restore()}
 g=x.createLinearGradient(0,TOP-170,0,TOP);g.addColorStop(0,'rgba(11,19,34,0)');g.addColorStop(1,'#0b1322');x.fillStyle=g;x.fillRect(0,TOP-170,W,172);
 const lg=await li('images/ui/title_logo.png');if(lg)x.drawImage(lg,P-14,26,330,330*lg.height/lg.width);
 const LW=640;
 T(t(h.win?'踏破！':'力尽きた…'),P,232,74,h.win?'#ffe08a':TX,'left',14);
 const fl=h.win?t('100階を踏破した'):({en:`Reached floor ${h.f}`,zh:`攻略至第${h.f}层`,ko:`${h.f}층까지 공략`})[document.documentElement.lang]||h.f+'階 まで攻略した';TF(fl,P,286,38,LW,'#ffd24a','left',10);
 const cn=t(CH[h.ch]?.n||h.ch);let nw=T(cn,P,354,42,TX,'left',10);T('Lv '+(+h.lv||0),P+nw+22,354,34,'#ffd24a','left',10);
 let y=392;if(name){let s=name;try{const own=name===SV.name,q=own&&window.TTL?.name(TTL.cur());if(q)s+='　〔'+q+'〕'}catch(e){}TF(t('プレイヤー')+'　'+s,P,y,24,LW,MU,'left',8);y+=38}
 T(new Date(h.t||Date.now()).toLocaleString(document.documentElement.lang||'ja',{dateStyle:'medium',timeStyle:'short'}),P,y,24,MU,'left',8);
 if(h.cm){x.font='26px '+FN;const L=lines(x,'「'+String(h.cm).slice(0,40)+'」',LW,2);L.forEach((s,i)=>T(s,P,y+44+i*34,26,'#dff0ff','left',8))}
 y=TOP+8;
 /* 数字 */
 const dk=(h.deck||[]).filter(k=>CARDS[String(k).split('+')[0]]),up=dk.filter(k=>/\+\d/.test(k)).length;
 const N=[[h.win?'クリア時間':'プレイ時間',h.ct?fmtT(h.ct):'―'],['レベル',+h.lv||0],['最大HP',+h.hp||0],['最大MP',+h.mp||0],['所持金',h.gold!=null?(+h.gold||0)+'G':'―'],['奇跡の石','+'+(+h.st||0)],['デッキ',dk.length+t('枚')],['強化したカード',up+t('枚')]];
 const nW=(IN-3*14)/4;N.forEach(([a,b],i)=>{const px=P+(i%4)*(nW+14),py=y+(i>3?104:0);box(px,py,nW,90);TF(t(a),px+nW/2,py+31,21,nW-20,MU,'center');TF(String(b),px+nW/2,py+72,36,nW-20,TX,'center')});y+=226;
 /* 負けた相手 */
 if(!h.win&&h.kn){const ch2=h.kcd?232:128;box(P,y,IN,ch2);const ic=h.ke?await li(srcOf(em(h.ke,'eico'))):null;let px=P+24;if(ic){const s=Math.min(100/ic.width,100/ic.height);x.drawImage(ic,px+50-ic.width*s/2,y+ch2/2-ic.height*s/2,ic.width*s,ic.height*s);px+=124}
  const w=W-P-px-(h.kcd?150:20),en=document.documentElement.lang!=='ja'&&document.documentElement.lang;
  TF(en?t(h.kn)+' · '+t(h.kc):`${h.kn} の「${h.kc}」でやられた`,px,y+ch2/2-(h.kd>0?10:-10),32,w,TX);
  if(h.kd>0){let q=px;if(h.kr)q+=T(t('クリティカル！'),px,y+ch2/2+42,32,'#ffd24a')+16;T(h.kd+' '+t('ダメージ'),q,y+ch2/2+42,38,'#ff7a68')}
  if(h.kcd)try{await drawCard(x,el(cardH(h.kcd,h.kcd.v)),W-P-134,y+14,114,li)}catch(e){}
  y+=ch2+26}
 /* カードは、その冒険の強さで描く */
 const g0=G;let sp=[],dc=[];
 try{G={ch:h.ch,d:0,floor:1,lv:h.lv,exp:0,gold:0,bonus:0,deck:dk,spl:{...(h.spl||{})},spe:h.spe,acc:h.acc||[null,null,null,null],inv:[],hp:h.hp};
  const ks=Object.keys(h.spl||{}).filter(k=>CARDS[k]);if(h.spe&&CARDS[h.spe]&&!ks.includes(h.spe))ks.unshift(h.spe);
  sp=ks.map(k=>[k,el(cz(k))]);dc=dkSort([...dk]).map(k=>el(cz(k)));
 }catch(e){console.log(e)}finally{G=g0}
 const grid=async(L,cols,w,gap,ex,f)=>{const hh=Math.round(w*458/256),n=Math.min(cols,L.length),x0=P+(IN-(cols*w+(cols-1)*gap))/2;for(let i=0;i<L.length;i++){const px=x0+(i%cols)*(w+gap),py=y+Math.floor(i/cols)*(hh+gap+ex);if(f)await f(L[i],px,py,w,hh);else await drawCard(x,L[i],px,py,w,li)}y+=Math.ceil(L.length/cols)*(hh+gap+ex)};
 if(sp.length){y+=22;head(t('スペシャル')+'　'+sp.length,y);y+=26;
  await grid(sp,6,166,20,sp.length?56:0,async([k,e],px,py,w,hh)=>{if(k===h.spe){x.save();x.shadowColor='#ffd76a';x.shadowBlur=26;x.fillStyle='#ffd76a';x.fillRect(px+8,py+8,w-16,hh-16);x.restore()}await drawCard(x,e,px,py,w,li);const lv=(h.spl||{})[k];TF(t(CARDS[k].n),px+w/2,py+hh+26,22,w+18,k===h.spe?'#ffe08a':TX,'center');const su=[lv?'★'+lv:'',k===h.spe?t('装備中'):''].filter(Boolean).join('　');if(su)T(su,px+w/2,py+hh+51,19,'#ffd24a','center')})}
 /* アクセサリー */
 const A=[];SLO.forEach(i=>{const a=(h.acc||[])[i];if(a&&ACC[a])A.push([SLN[i],a])});(h.inv||[]).filter(a=>a&&ACC[a]).forEach(a=>A.push(['アイテムスロット',a]));
 y+=22;head(t('アクセサリー'),y);y+=22;
 if(!A.length){T(t('なし'),P+22,y+26,24,MU);y+=44}
 const aw=(IN-14)/2;for(let i=0;i<A.length;i+=2){const row=A.slice(i,i+2).map(([s,a])=>{x.font='21px '+FN;return[s,a,lines(x,t(ACC[a].d),aw-104,5)]}),hh=Math.max(...row.map(r=>r[2].length))*28+82;
  for(let j=0;j<row.length;j++){const[s,a,L]=row[j],px=P+j*(aw+14);box(px,y,aw,hh);const ic=await li(srcOf(ACC[a].e));if(ic)x.drawImage(ic,px+14,y+hh/2-33,66,66);else T(ACC[a].e.replace(/<[^>]*>/g,''),px+47,y+hh/2+18,46,TX,'center');
   T(t(s),px+92,y+28,18,MU);TF(t(ACC[a].n),px+92,y+58,27,aw-104,'#ffe6a6');L.forEach((q,n)=>T(q,px+92,y+88+n*28,21,TX))}
  y+=hh+14}
 y+=30;head(t('デッキ')+'　'+dk.length+t('枚'),y);y+=26;
 await grid(dc,7,146,14,0);
 y+=30;T('ローグ・アセント ～メニー・フェイツ～　'+GVER,W/2,y+6,22,MU,'center');y+=44;
 x.strokeStyle='#c9a45c';x.lineWidth=4;x.strokeRect(10,10,W-20,y-20);x.strokeStyle='#6b5a34';x.lineWidth=1.5;x.strokeRect(18,18,W-36,y-36);
 const o=document.createElement('canvas');o.width=W;o.height=y;o.getContext('2d').drawImage(c,0,0);return o}
window.resShare=async function(hist){
 const bt=document.querySelector('.rshare');if(bt?.disabled)return;const old=bt?.innerHTML;if(bt){bt.disabled=true;(bt.querySelector('.sb-label')||bt).textContent=t('作成中…')}
 try{
  let h,name;if(hist)[h,name]=window.SHX;else{h=G.hrec&&(SV.hist||[])[0]||mkHistObj(!!G.finalCleared,1);name=SV.name}
  const cv=await build(h,name||''),bl=await new Promise(r=>cv.toBlob(r,'image/png')),fn='rogue-ascent-result.png';
  let shared=0;try{const f=new File([bl],fn,{type:'image/png'});if(/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});shared=1}}catch(e){if(e&&e.name=='AbortError')shared=1}
  if(!shared){const d=window.claude&&claude.use?await claude.use('downloads').catch(()=>null):null;if(d)await d.save({filename:fn,data:bl});else{const u=URL.createObjectURL(bl),a=document.createElement('a');a.href=u;a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}}
 }catch(e){console.log('Error',e);try{toast(t('画像を作れませんでした'),1)}catch(_){}}
 if(bt){bt.disabled=false;bt.innerHTML=old}};
})();
