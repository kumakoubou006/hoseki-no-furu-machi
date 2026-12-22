const fs=require('fs');const code=fs.readFileSync(''+require('path').join(__dirname,'../src/engine_processed.js')+'','utf8');
const stubs=`var MONO=12,render=()=>{},showPlay=async()=>{},diceFx=async()=>{},setupSequence=async()=>{},bannerShow=async()=>{},bannerStep=()=>{},bannerHide=()=>{},roundTitle=async()=>{},modalAsk=async()=>null,buzz=()=>{},artU=()=>'',gimg=()=>'',toast=()=>{};\n`;
const src=stubs+code.replace("const mono=p.gems.findIndex(n=>n>=GEM_TOTAL);","const mono=p.gems.findIndex(n=>n>=MONO);").replace(/const sleep=ms=>\{[^\n]*\n/,"const sleep=ms=>Promise.resolve();\n")+"\nmodule.exports={newGame,gameLoop,get G(){return G},set(o){if(o.gold)WIN_GOLD=o.gold;if(o.col)JEWEL_NEED=o.col;if(o.tr)TREASURE_WIN=o.tr;if(o.mono)MONO=o.mono;if(o.chest)CHEST_PER[0]=o.chest[0],CHEST_PER[1]=o.chest[1];if(o.add)for(const k in TREASURES){const c=TREASURES[k].cost;for(let i=0;i<o.add;i++){const t=c.indexOf(Math.max(...c));c[t]++;}}}};";
const m={exports:{}};new Function('module','document','window',src)(m,{querySelector:()=>({}),getElementById:()=>null},{});
const api=m.exports;if(process.argv[3])api.set(JSON.parse(process.argv[3]));
(async()=>{const N=+process.argv[2]||300,R=[],why={},col=[0,0];let err=0,eff={};
 for(let g=0;g<N;g++){const np=2+g%3;const LV=process.env.LV?process.env.LV.split(',').map(Number):null;api.newGame(Array.from({length:LV?LV.length:np},(_,i)=>({name:'C'+i,cpu:true,lvl:LV?LV[i]:1})));const G=api.G;if(process.env.HR)G.players[0].risk=+process.env.HR;if(process.env.HS)G.players[0].strat=process.env.HS;
  try{await Promise.race([api.gameLoop(),new Promise((_,j)=>setTimeout(()=>j('timeout'),5000))]);}catch(e){err++;console.log('ERR',e);continue;}
  const el=G.log.find(l=>l.html.startsWith('エラー'));if(el){err++;console.log(el.html);}
  if(!G.over)continue;R.push(G.round);const w=G.winner.why.split('（')[0];why[w]=(why[w]||0)+1;
  col[0]+=G.log.filter(l=>l.html.startsWith('崩落！')).length;col[1]+=G.log.filter(l=>l.html.startsWith('公開:')).length;
  eff['納品']=(eff['納品']||0)+G.log.filter(l=>l.html.includes('を納品し')).length;eff['宝箱']=(eff['宝箱']||0)+G.log.filter(l=>l.html.startsWith('宝箱を発見')).length;const ws=G.winner.p.strat;eff['seat'+G.winner.p.id]=(eff['seat'+G.winner.p.id]||0)+1;G.players.forEach(p=>{if(p.strat==='collect'){eff.cN=(eff.cN||0)+1;eff.cMin=(eff.cMin||0)+0;eff.cSum=(eff.cSum||0)+p.gems.reduce((a,b)=>a+b,0);}eff.mx=(eff.mx||0)+Math.max(...p.gems);eff.pN=(eff.pN||0)+1;});eff['win_'+ws]=(eff['win_'+ws]||0)+1;
  ['火事場泥棒','差し押さえ状','手癖の悪い弟子','不幸中の幸い','怪我の功名'].forEach(k=>eff[k]=(eff[k]||0)+G.log.filter(l=>l.html.includes(k+':')||l.html.includes('「'+k+'」')).length);}
 R.sort((a,b)=>a-b);console.log('games',R.length,'err',err,'median',R[R.length>>1],'avg',(R.reduce((a,b)=>a+b,0)/R.length).toFixed(1),'min',R[0],'max',R[R.length-1]);
 console.log('wins',why,'collapse',(col[0]/col[1]).toFixed(2),'mines/game',(col[1]/R.length).toFixed(1),eff);process.exit(0);})();
