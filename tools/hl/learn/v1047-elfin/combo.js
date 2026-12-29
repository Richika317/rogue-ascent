const {boot}=require('/home/claude/rogue-ascent/tools/hl/run.js');
(async()=>{const B=boot(process.argv[2],{norp:true}),run=B.run;
await new Promise(r=>{const t=setInterval(()=>{try{if(run("[...document.querySelectorAll('button')].some(x=>x.textContent.includes('冒険に出る'))")){clearInterval(t);r()}}catch(e){}},20)});
console.log(run(`(()=>{document.querySelectorAll('#nmd').forEach(x=>x.remove());SV.ch=Object.keys(CH);window.__fsim=1;S.ch='mage';start();
G.floor=100;G.lv=43;G.exp=0;const out=[];
const E0=mkEnemy(1);out.push('主HP '+(E0.max||E0.hp)+' 形態 '+JSON.stringify(E0.fh||E0.forms||''));
const go=(nm,acc,card,mu,mb,ch)=>{G.ch=ch||'mage';G.acc=acc;G.spl={sp_m1:5};G.hp=maxHP();const M=maxMP();let ds=[],ss=[],ns=[];for(let i=0;i<1500;i++){G.mp=M;B={e:{...E0,hp:1e9,max:1e9,deck:E0.deck},S:{p:nS(),e:nS()},pB:0,eB:0,n:0,log:'',hand:null,bt:0,nopop:0};if(mu)B.S.p.mgup={m:1.8,n:2};B.mbarAct=!!mb;B.mbar=mb?2:0;const c=mk(card);G.mp-=c.mp;play(c,1);ds.push(1e9-B.e.hp);ss.push(B.pB);ns.push(B.chain||0)}
 const q=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length*p)],av=a=>Math.round(a.reduce((x,y)=>x+y,0)/a.length);const c=mk(card);out.push([nm,'最大HP'+maxHP(),'最大MP'+M,'消費'+c.mp,'ダメ平均'+av(ds),'中央'+q(ds,.5),'上位1割'+q(ds,.9),'上位1%'+q(ds,.99),'盾平均'+av(ss),'上位1割'+q(ss,.9),'追撃平均'+(ns.reduce((a,b)=>a+b,0)/ns.length).toFixed(2)].join(' '))};
const N=[null,null,null,null],C=['mc2',null,null,null];
for(const k of ['a5+3+205+205','a9+3+205+205','a16+3+205+205','a4+3+205+205','sp_m1'])for(const [n,a] of [['素',N],['超連',C]])for(const [m,mu,mb] of [['',0,0],['+魔力',1,0],['+バリア',0,1],['+魔力+バリア',1,1]])go(k.split('+')[0]+' '+n+m,a,k,mu,mb);
for(const h of ['war','priest','noct','ast'])for(const k of ['a5+3+205+205'])go(h+' 雷撃 超連+魔力+バリア',C,k,1,1,h);
return out.join('\\n')})()`));process.exit()})()
