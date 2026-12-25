// 本編の自動プレイで、10階ごとのボスに着いたときのレベルを数える（マルチの BAL.lvs の元）。
// node tools/hl/bosslv.js index.html --n 6 --seed 9100000 --out lv.json [--all-cards] [--chars war,mage]
const fs=require('fs'),path=require('path'),src=fs.readFileSync(path.join(__dirname,'run.js'),'utf8');
const hook="run(`window.__blv=[];{const f=fight;fight=function(b){try{if(b&&G&&G.floor%10==0&&!(G.sim))window.__blv.push([G.ch,G.floor,G.lv])}catch(e){}return f.apply(this,arguments)}}`);";
const k='run(`document.querySelectorAll(\'#nmd\')';if(!src.includes(k))throw Error('run.js が変わっています');
const s=src.replace(k,()=>hook+k).replace("R.bootMs =","R.blv=JSON.parse(run('JSON.stringify(window.__blv)'));R.bootMs =");
const m=new module.constructor(path.join(__dirname,'run.js'));m.filename=path.join(__dirname,'run.js');m.paths=module.paths;
m._compile(s.replace('if (require.main === module) main()','if (true) main()'),m.filename);
