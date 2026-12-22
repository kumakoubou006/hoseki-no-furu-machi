
// ============ ひとり用の自動保存と「続きから」／戦績 ============
const SAVE_KEY='hoseki_save_v1',STATS_KEY='hoseki_stats_v1';
function lsGet(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch(_){return null;}}
function lsSet(k,v){try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));return true;}catch(_){return false;}}
// ゲームループの区切り（各フェイズの始め・ラウンド終了の前）で呼ばれる
function autoSave(idx,phase){
 if(!G||G.over||NET.on||!G.players.some(p=>!p.cpu))return;
 const g=JSON.stringify(G,(k,v)=>{if(k==='resolve'||k==='fxQ')return undefined;if(k==='log'&&Array.isArray(v))return v.slice(0,80);if(v instanceof Set)return {__set:[...v]};return v;});
 lsSet(SAVE_KEY,{v:1,g,resume:{idx,phase},cfg:{gold:WIN_GOLD,col:JEWEL_NEED,tr:TREASURE_WIN,mono:MONO_NEED},at:Date.now(),round:G.round,names:G.players.map(p=>p.name)});}
function loadSave(){const s=lsGet(SAVE_KEY);return s&&s.v===1&&s.g?s:null;}
function clearSave(){lsSet(SAVE_KEY,null);}
function resumeSaved(){const sv=loadSave();if(!sv){toast('保存されたゲームがありません');return;}
 auInit();WIN_GOLD=sv.cfg.gold;JEWEL_NEED=sv.cfg.col;TREASURE_WIN=sv.cfg.tr;MONO_NEED=sv.cfg.mono;
 let ng;try{ng=JSON.parse(sv.g,(k,v)=>v&&typeof v==='object'&&Array.isArray(v.__set)?new Set(v.__set):v);}catch(_){toast('保存データを読み込めませんでした');clearSave();render();return;}
 GID++;G=ng;G.fxQ=[];G.ui={mode:'idle'};G.stage=null;G.flash={};G.dealt=null;G.over=false;PAGE='prep';
 if(S3.ok){S3.snap=true;S3.region=null;S3.root.clear();S3.anims=[];S3.zoom=1;S3.pan=[0,0];S3.fxSeen=G.fxSeq||0;S3.roll=null;buildEnv();frameCam();}if(BUILT)buildLabels();
 log('保存したところから再開しました','round');render();gameLoop(sv.resume);}
const fmtAgo=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?'たった今':m<60?`${m}分前`:m<1440?`${Math.round(m/60)}時間前`:`${Math.round(m/1440)}日前`;};

// ---- 戦績 ----
const LV_NAMES=['やさしい','ふつう','つよい'];
function statsGet(){return Object.assign({games:0,wins:0,streak:0,best:0,fastest:null,why:{},lv:{0:[0,0],1:[0,0],2:[0,0]},online:[0,0],last:null},lsGet(STATS_KEY)||{});}
function recordStats(w){
 if(!G||NX.recorded===G.gid)return;NX.recorded=G.gid;
 let me;if(NET.on)me=G.players[NET.mySeat];else{const hum=G.players.filter(p=>!p.cpu);if(!hum.length)return;me=hum.includes(w.p)?w.p:hum[0];}
 if(!me)return;const st=statsGet(),won=w.p===me,why=w.why.split('（')[0];
 st.games++;if(won){st.wins++;st.streak++;st.best=Math.max(st.best,st.streak);st.why[why]=(st.why[why]||0)+1;if(st.fastest==null||G.round<st.fastest)st.fastest=G.round;}else st.streak=0;
 if(NET.on){st.online[0]++;if(won)st.online[1]++;}
 else{const cpus=G.players.filter(p=>p.cpu);if(cpus.length){const lv=Math.max(...cpus.map(p=>p.lvl==null?1:p.lvl));st.lv[lv]=st.lv[lv]||[0,0];st.lv[lv][0]++;if(won)st.lv[lv][1]++;}}
 st.last=Date.now();lsSet(STATS_KEY,st);}
function statsView(){const s=statsGet(),pct=(w,g)=>g?Math.round(w/g*100)+'%':'—';
 const whyRows=['市場独占','ジュエラー','名誉探窟家','宝石成金'].map(k=>`<tr><td>${k}</td><td>${s.why[k]||0}回</td></tr>`).join('');
 return `<div class="statgrid"><div><b>${s.games}</b><small>遊んだ回数</small></div><div><b>${s.wins}</b><small>勝った回数</small></div><div><b>${pct(s.wins,s.games)}</b><small>勝率</small></div>
 <div><b>${s.best}</b><small>最高連勝</small></div><div><b>${s.streak}</b><small>いまの連勝</small></div><div><b>${s.fastest==null?'—':s.fastest+'R'}</b><small>最短の勝利</small></div></div>
 <div class="lbl mut sm">勝ち方の内訳</div><div class="scroll"><table>${whyRows}</table></div>
 <div class="lbl mut sm">相手ごとの成績</div><div class="scroll"><table><tr><th>相手</th><th>回数</th><th>勝ち</th><th>勝率</th></tr>${[0,1,2].map(k=>{const a=s.lv[k]||[0,0];return `<tr><td>CPU（${LV_NAMES[k]}）</td><td>${a[0]}</td><td>${a[1]}</td><td>${pct(a[1],a[0])}</td></tr>`;}).join('')}<tr><td>オンライン</td><td>${s.online[0]}</td><td>${s.online[1]}</td><td>${pct(s.online[1],s.online[0])}</td></tr></table></div>
 <p class="mut sm">戦績はこの端末のブラウザに保存されます。CPUの強さは、そのゲームでいちばん強いCPUで数えます。</p>
 <div class="row end"><button class="btn ghost" data-mact="reset">戦績を消す</button><button class="btn primary" data-mact="ok">閉じる</button></div>`;}
async function showStats(){const r=await modalAsk({owner:NET.on?NET.mySeat:undefined,title:'戦績',state:{},view:statsView,act:(s,a)=>({done:a})});
 if(r==='reset'){const ok=await modalAsk({title:'戦績を消しますか？',state:{},view:()=>`<p>これまでの戦績がすべて消え、元に戻せません。</p><div class="row end"><button class="btn" data-mact="no">やめる</button><button class="btn primary" data-mact="yes">消す</button></div>`,act:(s,a)=>({done:a})});if(ok==='yes'){lsSet(STATS_KEY,null);toast('戦績を消しました');}showStats();}}

// ---- つなぎ込み ----
const _showResultX=showResult;showResult=function(w){recordStats(w);if(!NET.on)clearSave();return _showResultX(w);};
const _renderSetupX=renderSetup;renderSetup=function(){_renderSetupX();
 if(PAGE==='home'&&!NET.on){const hb=document.querySelector('.homebtns');if(!hb)return;const sv=loadSave();
  if(sv&&!hb.querySelector('[data-act=resume]')){const b=document.createElement('button');b.className='btn primary big resume';b.dataset.act='resume';b.innerHTML=`続きから<small>ラウンド${sv.round}・${fmtAgo(sv.at)}</small>`;hb.insertBefore(b,hb.firstChild);const st=hb.querySelector('[data-act=gohome-prep]');if(st){st.classList.remove('primary');st.textContent='新しく始める';}}
  if(!hb.querySelector('[data-act=stats]')){const b=document.createElement('button');b.className='btn big';b.dataset.act='stats';b.textContent='戦績';hb.appendChild(b);}}};
const _handleX=handle;handle=async function(a,v){
 if(a==='resume'){resumeSaved();return;}
 if(a==='stats'){showStats();return;}
 if(a==='start'&&!NET.on){const sv=loadSave();if(sv){const ok=await modalAsk({title:'新しく始めますか？',state:{},view:()=>`<p>保存されている途中のゲーム（ラウンド${sv.round}）は消えます。</p><div class="row end"><button class="btn" data-mact="no">やめる</button><button class="btn primary" data-mact="yes">新しく始める</button></div>`,act:(s,x)=>({done:x})});if(ok!=='yes')return;clearSave();}}
 return _handleX(a,v);};

// ---- 場面ごとのBGM ----
function bgmModeNow(){if(!G||G.over||G.round<1)return 'title';
 const near=G.players.some(p=>progressOf(p)>=0.8);return near?'climax':'game';}
const _renderBgm=render;render=function(){_renderBgm();try{BGM.mode=bgmModeNow();}catch(_){}};
