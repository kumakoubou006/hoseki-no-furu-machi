// ============ オンライン（共通の判定） ============
let NET={on:false,role:null,mySeat:0,seats:{}},ACT_SEAT=null;
// 操作できるプレイヤーか：CPUでなく、オンラインなら自分の席（ホストは参加者の操作を代行中ならその席）
function mine(p){if(!p||p.cpu)return false;if(!NET.on)return true;return p.id===NET.mySeat||(NET.role==='host'&&ACT_SEAT===p.id);}
// ============ モーダル ============
function modalAsk(cfg){return new Promise(res=>{M={...cfg,res};renderModal();});}
function renderModal(){const el=$('#modal');if(!M){el.className='';el.innerHTML='';return;}el.className='show';el.innerHTML=`<div class="mbox" role="dialog" aria-modal="true"><h3 class="t">${M.title}</h3><div>${M.view(M.state)}</div></div>`;}
const closeBtn=(l='閉じる')=>`<div class="row end"><button class="btn primary" data-mact="ok">${l}</button></div>`;
function showCard(kind,a,b,extra=''){modalAsk({title:'カード',state:{},view:()=>`<div class="cardview"><img src="${artU(kind,a,b)}" alt=""></div>${extra}${closeBtn()}`,act:()=>({done:1})});}

function toolCardHTML(c,attrs='',cnt=null){return `<button type="button" ${attrs} aria-label="${TOOLS[c.key].n}"><img src="${artU('tool',c.key)}" alt="">${cnt!=null?`<small class="mut" style="display:block;text-align:center">山札に${cnt}枚</small>`:''}</button>`;}
// ============ 描画 ============
let SETUP={gold:25,col:10,tr:3,mono:7,n:3,slots:[{name:'あなた',cpu:false},{name:'ガロ',cpu:true},{name:'ミナ',cpu:true},{name:'ボルト',cpu:true}]};
let TAB='act',SHEET_MIN=false,BUILT=false;
function render(){
 if(!G){renderSetup();return;}
 $('#setup').hidden=true;$('#game').hidden=false;
 if(!BUILT){BUILT=true;init3D();buildLabels();}
 renderHUD();renderTabs();renderSheet();renderHand();renderTut();updateLabels();maybeReframe();sync3D();
 if(!S3.ok)renderFallback();
 const focus=G.stage?G.stage.sq:G.ui.hl!=null?G.ui.hl:(G.ui.mode==='mine'&&G.ui.sq!=null?G.ui.sq:null);
 if(focus!=null&&focus!==S3.lastFocus){S3.lastFocus=focus;focusSq(focus);}
 if(focus==null)S3.lastFocus=null;
}
function renderSetup(){
 $('#game').hidden=true;const el=$('#setup');el.hidden=false;
 if(!el.__bg){el.__bg=1;el.style.backgroundImage=`url(${titleBg()})`;}
 el.innerHTML=`<div class="inner"><h1 class="logo t">宝石の降る街</h1><p class="tag">天井に宝石が実る地下都市。掘るか、退くか。</p>
 <div class="card-panel"><div class="lbl">プレイ人数</div><div class="row">${[2,3,4].map(n=>`<button class="btn ${SETUP.n==n?'on':''}" data-act="np" data-v="${n}" style="flex:1">${n}人</button>`).join('')}</div>
 <div class="lbl">プレイヤー（タップで人間／CPUを切替）</div>
 ${SETUP.slots.slice(0,SETUP.n).map((s,i)=>`<div class="slotrow" style="--pc:${COLORS[i]}"><span class="pdot"></span><input type="text" id="pname${i}" data-chg="sname" data-v="${i}" value="${esc(s.name)}" maxlength="8" aria-label="プレイヤー${i+1}の名前"><button class="btn sm ${s.cpu?'':'on'}" data-act="scpu" data-v="${i}" style="min-width:64px">${s.cpu?'CPU':'人間'}</button>${s.cpu?`<select class="lvsel" data-chg="slv" data-v="${i}" aria-label="CPUの強さ">${['やさしい','ふつう','つよい'].map((l,k)=>`<option value="${k}" ${(s.lvl==null?1:s.lvl)==k?'selected':''}>${l}</option>`).join('')}</select>`:''}</div>`).join('')}
 <div class="lbl">勝利条件の数値（調整用）</div>
 <div class="row wincfg"><select data-chg="sgold" aria-label="宝石成金の金貨">${[20,25,30,35].map(v=>`<option value="${v}" ${SETUP.gold==v?'selected':''}>成金 ${v}枚</option>`).join('')}</select><select data-chg="scol" aria-label="ジュエラーの宝石の数">${[9,10,11,12].map(v=>`<option value="${v}" ${SETUP.col==v?'selected':''}>宝石 ${v}個</option>`).join('')}</select><select data-chg="smono" aria-label="市場独占の数">${[6,7,8].map(v=>`<option value="${v}" ${SETUP.mono==v?'selected':''}>独占 ${v}個</option>`).join('')}</select><select data-chg="str" aria-label="名誉探窟家のお宝の数">${[2,3,4].map(v=>`<option value="${v}" ${SETUP.tr==v?'selected':''}>お宝 ${v}つ</option>`).join('')}</select></div>
 <div class="row" style="margin-top:14px"><button class="btn ghost" data-act="rules">ルール</button><button class="btn primary" data-act="start" style="flex:1">街へ降りる</button></div></div>
 <div class="row" style="justify-content:center;margin-top:12px"><button class="btn sm ${AU.on.bgm?'on':''}" data-act="titlebgm">♪ 音楽 ${AU.on.bgm?'オン':'オフ'}</button><span class="mut sm" id="sndhint">${AU.ctx&&AU.ctx.state==='running'?'':'画面に触れると音楽が流れます'}</span></div>
 <div class="wins"><div><b>市場独占</b>1種類の宝石を${SETUP.mono}個分（ダイヤで補える）</div><div><b>ジュエラー</b>宝石を${SETUP.col}個分（種類は自由・ダイヤは2個分）</div><div><b>宝石成金</b>金貨${SETUP.gold}枚以上</div><div><b>名誉探窟家</b>お宝を${SETUP.tr}つ</div></div></div>`;
}
function renderHUD(){
 const cur=G.cur!=null?G.players[G.cur]:null;
 $('#hud').innerHTML=`<div class="hrow"><button class="chip" data-act="menu" aria-label="メニュー" style="font-size:18px">☰</button><span class="hround">${G.round?'R'+G.round:'準備'}</span>
  <span class="hround">相場</span>${GEMS.slice(0,ND).map((g,t)=>`<button class="chip mchip" data-act="gemdie" data-v="${t}" aria-label="${g.n} 1個の価格${G.dice[t]} 在庫${stock(t)}"><span class="d4" style="--c:${g.c};--k:${t===3?'#2a1600':'#fff'}"><b>${G.dice[t]}</b></span><span class="pr"><span><span class="coin"></span><b>${G.dice[t]}</b></span><small>在庫${stock(t)}</small></span></button>`).join('')}<button class="chip mchip dchip" data-act="gemdie" data-v="4" aria-label="ダイヤ（ワイルド・売れない） 重さ${G.dice[DIA]} 在庫${stock(DIA)}">${gimg(DIA,22)}<span class="pr"><span><small>重さ</small><b>${G.dice[DIA]}</b></span><small>在庫${stock(DIA)}</small></span></button>
  ${G.event?`<button class="chip echip" data-act="event">${EVENTS[G.event.key].n}</button>`:''}
  ${G.slots.map((c,k)=>`<button class="chip slotchip" data-act="slot" data-v="${k}">${GROUND_DEF[c.key].n}</button>`).join('')}
  ${G.sellBan?`<span class="chip badge bad">有害ガス：換金停止</span>`:''}${NET.on?`<button class="chip" id="chatbtn" data-chat="open" aria-label="チャット">💬<i>${NX.unread||''}</i></button>`:''}</div>
 <div class="hrow">${G.order.map(id=>{const p=G.players[id];return `<button class="chip pchip ${G.cur===id?'cur':''}" style="--pc:${p.color}" data-act="pinfo" data-v="${id}" aria-label="${esc(p.name)}の持ち物"><span class="pn">${esc(p.name)}</span><span class="pg"><span class="coin"></span><b>${p.gold}</b></span><span class="gs">${p.gems.map((n,t)=>`<span class="${n?'':'z'}">${gimg(t,15)}<b>${n}</b></span>`).join('')}</span><span class="pm"><i class="mp"></i>${p.pieces}<i class="cb"></i>${p.tools.length}<span class="ptr ${p.treasures.length?'':'z'}">${chimg(14)}${p.treasures.length}/${TREASURE_WIN}</span></span></button>`;}).join('')}</div>`;
}
function renderTabs(){
 const cur=G.cur!=null?G.players[G.cur]:null,need=cur&&mine(cur)&&G.ui.mode!=='idle';
 const T=[['act','行動'+(need&&TAB!=='act'?'<span class="dot"></span>':'')],['shop','道具売り場'],['pl','状況'],['log','ログ']];
 $('#tabs').innerHTML=T.map(([k,l])=>`<button class="tab ${TAB===k?'on':''}" data-act="tab" data-v="${k}">${l}</button>`).join('');
 $('#sheet').classList.toggle('min',SHEET_MIN);
}
function renderSheet(){
 const sc=$('#sc'),top=sc.scrollTop,prevTab=sc.__tab;
 sc.innerHTML=TAB==='act'?renderAct():TAB==='shop'?renderShopTab():TAB==='pl'?renderPlayers():renderLog();
 if(prevTab===TAB)sc.scrollTop=top;sc.__tab=TAB;
}
const phaseHead=(n,p)=>`<div class="phead"><div class="phases">${['採掘','取引'].map((s,i)=>`<span class="${i+1===n?'on':''}">${'①②'[i]}${s}</span>`).join('')}</div><div class="who">${pn(p)} <span class="coin"></span>${p.gold} ・ ⛏${p.pieces}</div></div>`;
function handRow(p){if(!p.tools.length)return `<div class="mut sm" style="margin:4px 0 8px">手札の道具：なし</div>`;
 return `<div class="hand">${p.tools.map(c=>`<button class="hc" data-act="viewtool" data-v="${c.key}" aria-label="${TOOLS[c.key].n}"><img src="${artU('tool',c.key)}" alt=""></button>`).join('')}</div>`;}
function renderAct(){
 const u=G.ui,p=G.cur!=null?G.players[G.cur]:null;
 if(G.over)return `<div class="status">ゲーム終了 — ${G.winner?pn(G.winner.p)+'の勝利（'+G.winner.why+'）':''}</div><div class="row"><button class="btn primary" data-act="again" style="flex:1">もう一度遊ぶ</button></div>`;
 const human=p&&mine(p)?p:(G.players.filter(x=>!x.cpu).length===1?G.players.find(x=>!x.cpu):null);
 let h='';
 if(p&&!p.cpu&&!mine(p)&&u.mode!=='idle')return `<div class="status"><span class="spin"></span>${esc(p.name)}が操作中…</div>${G.log.slice(0,3).map(l=>`<div class="l ${l.cls}">${l.html}</div>`).join('')}`;
 if(u.mode==='mine')h=renderMine(p);
 else if(u.mode==='sell')h=renderSell(p);
 else if(u.mode==='shop')h=renderShopPhase(p);
 else h=`<div class="status"><span class="spin"></span>${esc(p&&!p.cpu&&!mine(p)?p.name+'が操作中…':(G.status||'進行中…'))}</div>${G.log.slice(0,3).map(l=>`<div class="l ${l.cls}">${l.html}</div>`).join('')}`;
 return h;
}
function buildPlan(p){const u=G.ui;return {sq:u.sq,pieces:u.pieces,tools:Object.entries(u.sel).map(([id,opt])=>{const c=p.tools.find(x=>x.id==id);return c?{id:c.id,key:c.key,opt}:null;}).filter(Boolean)};}
function toolUsable(p,k,sqi){if(k==='seize'||k==='apprentice')return G.players.some(x=>x.id!==p.id&&x.tools.length);if(k==='bribe')return p.gold>=2;if(k==='hook')return G.players.some(x=>x.id!==p.id&&ownsVault(x));if(k==='dynamite')return G.squares.some((s,j)=>j!==sqi&&s.ground);return true;}
function defaultOpt(p,k,sqi){const opps=G.players.filter(x=>x.id!==p.id);
 if(k==='memo')return {die:G.squares[sqi].gem.type,delta:-1};if(k==='scope')return {die:G.squares[sqi].gem.type};
 if(k==='dynamite')return {sq:G.squares.findIndex((s,j)=>j!==sqi&&s.ground)};if(k==='crowbar')return {target:opps[0].id};
 if(k==='hook'){const o=opps.find(x=>ownsVault(x));return {target:o?o.id:null};}
 if(k==='seize'||k==='apprentice'){const o=[...opps].filter(x=>x.tools.length).sort((a,b)=>b.tools.length-a.tools.length)[0];return {target:o?o.id:null};}return {};}
function planError(p){const u=G.ui;if(u.sq==null)return 'マスを選んでください';if(!sqSelectable(u.sq,p))return 'このマスは選べません';
 if(u.pieces<1||u.pieces>maxPieces(p))return 'コマ数が不正です';const ids=Object.keys(u.sel);if(ids.length>u.pieces)return '道具はコマ数までしかセットできません';
 for(const id of ids){const c=p.tools.find(x=>x.id==id);if(!c)continue;const o=u.sel[id];
  if(c.key==='bribe'&&p.gold<2)return '賄賂の金袋には金貨2枚が必要です';
  if(c.key==='dynamite'&&(o.sq==null||o.sq<0||o.sq===u.sq||!G.squares[o.sq].ground))return 'ダイナマイトの対象マスを選んでください';
  if(c.key==='hook'&&o.target==null)return '金庫を持つ相手がいません';
  if((c.key==='seize'||c.key==='apprentice')&&o.target==null)return '道具を持つ相手がいません';}return '';}
const riskOf=i=>Math.round(planInfo({sq:i,pieces:1,tools:[]}).pc*100);
const rkCls=r=>r>=50?'hi':r>=25?'mid':'lo';
function renderMine(p){
 const u=G.ui;let h=phaseHead(1,p);
 if(u.notice)return h+renderNotice(p);
 const pre=p.tools.filter(c=>c.key==='survey'||(c.key==='light'&&!p.usedLight));
 const notice=p.tools.find(c=>c.key==='notice');
 if(pre.length)h+=`<div class="row"><span class="mut sm">事前道具：</span>${pre.map(c=>`<button class="btn sm" data-act="${c.key==='survey'?'survey':'lightarm'}" data-v="${c.id}">${TOOLS[c.key].n}</button>`).join('')}</div>`;
 if(u.lightArm!=null)h+=`<div class="hint">探索ライト：入れ替えるマスを3D画面か下のボタンで選んでください <button class="btn sm" data-act="lightcancel">やめる</button></div>`;
 if(p.pieces===0||maxPieces(p)===0)h+=`<p class="warn">手元にコマがないため採掘できません。</p>`;
 else{
  h+=`<div class="sqpick" role="group" aria-label="採掘マス">${G.squares.map((s,i)=>s.ground?`<button class="btn ${u.sq===i?'on':''}" data-act="sq" data-v="${i}" ${(u.lightArm==null&&!sqSelectable(i,p))?'disabled':''}><span>マス${i+1}</span><small>${s.blockedBy!=null&&s.blockedBy!==p.id?'封鎖中':GEMS[s.gem.type].n+'・硬度'+effHard(s)}</small></button>`:`<button class="btn" disabled><span>マス${i+1}</span><small>爆破済</small></button>`).join('')}</div>`;
  if(u.sq==null)h+=`<div class="hint">盤上の列をタップしてマスを選ぶか、鉱夫コマや道具をマスへ運んでください。${notice?'怪盗の予告状は盤上へ引き出すと使えます。':''}</div>`;
  else h+=renderPlanEditor(p);
 }
 const err=u.sq!=null&&p.pieces>0?planError(p):'';
 h+=`<div class="actbar"><button class="btn ghost" data-act="skipmine">採掘しない</button>${u.sq!=null?`<button class="btn ghost" data-act="redo">選び直す</button>`:''}${u.sq!=null&&p.pieces>0?`<button class="btn primary" data-act="mine" ${err?'disabled':''}>めくる</button>`:''}</div>`;
 if(err&&u.sq!=null)h+=`<div class="warn sm" style="text-align:right">${err}</div>`;
 return h;
}
function renderPlanEditor(p){
 const u=G.ui,sq=G.squares[u.sq],plan=buildPlan(p),info=planInfo(plan),mk=maxPieces(p),t=sq.gem.type,v=info.dice[t],ids=Object.keys(u.sel);
 const S=Math.max(info.H,info.fixed)+1,pct=x=>clamp(x/S*100,0,100),hasPick=plan.tools.some(x=>x.key==='pickaxe');
 let h=`<div class="cmp">
 <div class="crow"><b class="t">マス${u.sq+1}</b><span>${gimg(t,18)} ${GEMS[t].n} ${t===DIA?`重さ${v}・売れない`:`1個<span class="coin"></span>${v}`}</span><span>硬度 <b>${info.H}</b></span><button class="btn sm ghost" data-act="viewsq" data-v="${u.sq}">詳細</button></div>
 <div class="crow"><span>置くコマ</span><div class="stepper"><button class="btn round" data-act="pc" data-v="-1" ${u.pieces<=1?'disabled':''} aria-label="減らす">−</button><b>${u.pieces}</b><button class="btn round" data-act="pc" data-v="1" ${u.pieces>=mk?'disabled':''} aria-label="増やす">＋</button></div><span class="mut sm">手元${p.pieces}${evIs('strike')?'・スト中は1':''}／持ち帰り${u.pieces*capPer()}個まで</span></div>
 <div class="wline"><div class="bar"><div class="bfix" style="width:${pct(Math.max(0,info.fixed))}%"></div><div class="bh" style="left:${pct(info.H)}%"></div></div>
 <div class="sm">宝石カード以外の重さ <b>${info.fixed}</b>（現物${info.physW}＋コマ${plan.pieces}＋道具${info.toolW}${info.extra?'＋フック'+info.extra:''}${info.mod?'　軽減'+info.mod:''}）＋ ${sq.revealed?`宝石カード ${sq.gem.count*v}`:`${GEMS[t].n} ${v}×？個`}${hasPick?' ＋ ツルハシの追加カード':''} ／ 硬度 <b>${info.H}</b></div></div>
 <div class="lbl mut sm">セットした道具（${ids.length}/${u.pieces}）</div>`;
 if(!ids.length)h+=`<div class="dropnote">手札のカードを持ち上げて、盤上のマスへドラッグするとセットできます</div>`;
 else h+=ids.map(id=>{const c=p.tools.find(x=>x.id==id);if(!c)return '';const d=TOOLS[c.key];return `<div class="setchip"><img src="${artU('tool',c.key)}" alt=""><div class="tb"><b>${d.n}</b> <span class="mut sm">重さ${d.w}</span>${optEditor(p,c,u.sel[id])}</div><button class="btn round sm" data-act="tool" data-v="${c.id}" aria-label="${d.n}を手札に戻す">×</button></div>`;}).join('');
 return h+`</div>`;
}
function optEditor(p,c,o){const opps=G.players.filter(x=>x.id!==p.id);
 const sel=(f,opts,label)=>`<select data-chg="opt" data-id="${c.id}" data-f="${f}" aria-label="${label}">${opts.map(([v,l])=>`<option value="${v}" ${o[f]==v?'selected':''}>${esc(l)}</option>`).join('')}</select>`;
 const dieOpts=GEMS.slice(0,ND).map((g,t)=>[t,`${g.n}（${G.dice[t]}）`]);
 switch(c.key){
  case 'memo':return `<div class="opt">${sel('die',dieOpts,'ダイス')}${sel('delta',[[-1,'−1'],[1,'＋1']],'増減')}</div>`;
  case 'scope':return `<div class="opt">${sel('die',dieOpts,'守るダイス')}</div>`;
  case 'dynamite':return `<div class="opt">${sel('sq',G.squares.map((s,j)=>j!==G.ui.sq&&s.ground?[j,`マス${j+1}を爆破`]:null).filter(Boolean),'爆破するマス')}</div>`;
  case 'crowbar':return `<div class="opt">${sel('target',opps.map(x=>[x.id,x.name+(ownsVault(x)?'（金庫）':'')]),'対象')}</div>`;
  case 'hook':return `<div class="opt">${sel('target',opps.filter(ownsVault).map(x=>[x.id,x.name]),'対象')}</div>`;
  case 'seize':case 'apprentice':return `<div class="opt">${sel('target',opps.filter(x=>x.tools.length).map(x=>[x.id,`${x.name}（${x.tools.length}枚）`]),'対象')}</div>`;}
 return '';}
function previewHTML(sq,info,plan){
 const t=sq.gem.type,v=info.dice[t],S=Math.max(info.H,info.fixed)+1,pct=x=>clamp(x/S*100,0,100),hasPick=plan.tools.some(x=>x.key==='pickaxe');
 return `<div class="preview"><div class="bar"><div class="bfix" style="width:${pct(Math.max(0,info.fixed))}%"></div><div class="bh" style="left:${pct(info.H)}%"></div></div>
  <div class="kv"><span>分かっている重さ</span><b>${info.fixed}</b></div>
  <div class="kv subk"><span>現物宝石${info.physW} ＋ コマ${plan.pieces} ＋ 道具${info.toolW}${info.extra?` ＋ フック${info.extra}`:''}${info.mod?` ${info.mod}`:''}</span></div>
  <div class="kv"><span>＋ 宝石カード</span><b>${sq.revealed?`${GEMS[t].n}×${sq.gem.count} ＝ ${sq.gem.count*v}`:`${GEMS[t].n} 1個${v} × ？個`}</b></div>
  ${hasPick?'<div class="kv subk"><span>＋ ツルハシで追加される宝石カード（種類も個数も不明）</span></div>':''}
  <div class="kv"><span>地盤の硬度（この数を超えると崩落）</span><b>${info.H}</b></div></div>`;
}
function renderNotice(p){
 const u=G.ui,s=u.steal||{pid:null,types:[]},pick=p.tools.some(c=>c.key==='lockpick');
 let h=`<div class="hint">怪盗の予告状：相手の手元で<b>光っている宝石の山</b>をタップして選びます（選べるのは1人だけ）。もう一度タップで解除。実行すると4面ダイスの数だけ、選んだ山から高い順に奪います。</div>`;
 h+=s.pid!=null?`<div class="exsum"><b>${esc(G.players[s.pid].name)}</b>${s.types.map(t=>`<span>${gimg(t,20)}${GEMS[t].n}</span>`).join('')}</div>`:`<div class="exsum"><span class="mut">まだ選んでいません</span></div>`;
 if(pick&&!u.nPick)h+=`<div class="mut sm">ピッキングキットを盤上へ引き出すと、金庫を持つ相手も選べます</div>`;
 if(u.nPick)h+=`<div class="mut sm">ピッキングキット使用中（金庫を無効化）</div>`;
 return h+`<div class="actbar"><button class="btn ghost" data-act="noticeback">やめる</button><button class="btn primary" data-act="nsteal" ${s.types.length?'':'disabled'}>盗む（4面ダイス）</button></div>`;
}
const costChips=(cost,p,short)=>{const ok=p&&trShort(p,cost)<=p.gems[DIA];return cost.map((n,t)=>n?`<span class="cc ${p&&p.gems[t]<n?(ok?'wild':'lack'):''}">${gimg(t,16)}${n}</span>`:'').join('')+(!short&&p&&ok&&trShort(p,cost)>0?`<span class="cc wild">（${gimg(DIA,14)}${trShort(p,cost)}で代用）</span>`:'');};
function trPanel(p){const u=G.ui;
 const rows=G.trShow.map((c,i)=>c?`<button class="trc ${canDeliver(p,c)&&!u.delivered?'ok':''}" data-act="trcard" data-v="${i}" data-peek="trf:${c.key}" aria-label="${TREASURES[c.key].n}"><img src="${artU('trf',c.key)}" alt="" draggable="false"><b>${TREASURES[c.key].n}</b><span class="cost">${costChips(TREASURES[c.key].cost,p)}</span></button>`:'').join('');
 return `<div class="lbl mut sm">お宝の納品（1ターンに1回）・${chimg(14)} ${p.treasures.length}/${TREASURE_WIN}${u.delivered?'　<b style="color:var(--gold)">このターンは納品済み</b>':''}</div><div class="trlist ${u.delivered?'done':''}">${rows||'<span class="mut sm">お宝は残っていません</span>'}</div>`;}
function renderSell(p){
 const u=G.ui;let h=phaseHead(2,p);
 if(sellBanned(p))return h+`<p class="warn">${evIs('embargo')?'宝石の禁輸措置':'有害ガスの充満'}により、今は換金できません（お宝の納品はできます）。</p>${trPanel(p)}<div class="actbar"><button class="btn primary" data-act="sellok">買い物へ</button></div>`;
 const lim=hasSlot('limit')?2:Infinity,sum=u.sell.reduce((a,b)=>a+b,0),gold=u.sell.reduce((s,n,t)=>s+n*G.dice[t],0),bonus=u.sell.filter(n=>n>0).length*hasSlot('boom');
 h+=`<div class="hint">下の宝石を<b>タップ</b>するか、上へ引き出して盤上の<b>換金所</b>へ運びます。置いた宝石はタップで戻せます。${lim<9?' <b>出力規制：2個まで</b>':''}${hasSlot('boom')?' 特需：種類ごと＋'+hasSlot('boom'):''}</div>`;
 h+=`<div class="exsum">${sum?u.sell.map((n,t)=>n?`<span>${gimg(t,20)}×${n}</span>`:'').join(''):'<span class="mut">換金所はまだ空です</span>'}<span class="to">→ <span class="coin"></span><b>${gold+bonus}</b></span></div>`;
 h+=trPanel(p);
 h+=`<div class="actbar">${sum?`<button class="btn ghost" data-act="sellclear">全部戻す</button><button class="btn primary" data-act="sellok">換金を確定</button>`:`<button class="btn primary" data-act="sellok">売らずに買い物へ</button>`}</div>`;
 return h;
}
function shopGrid(can,p){const sel=G.ui.mode==='shop'?G.ui.shopSel:null;return `<div class="shop">${G.shop.map((c,i)=>c?`<div class="tc ${sel===i?'sel':''}"><button style="background:none;border:0;padding:0;cursor:pointer" data-act="${can?'shopsel':'viewtool'}" data-v="${can?i:c.key}" data-peek="tool:${c.key}" aria-label="${TOOLS[c.key].n}"><img src="${artU('tool',c.key)}" alt="" draggable="false"></button><span class="mut sm" style="text-align:center">${toolPrice(c)<toolPrice(c.key)?`<s>${toolPrice(c.key)}</s> `:''}<span class="coin"></span>${toolPrice(c)}${shopDisc(i)?` <span class="badge gold">−${shopDisc(i)}</span>`:''}</span></div>`:`<div class="tc empty">補充待ち</div>`).join('')}</div>`;}
function sellBlock(p){
 // 換金（1ターンに1回）。人の手番では買い物・納品と同じ「②取引」の中で行う
 const u=G.ui,can=p.gems.some((n,t)=>t!==DIA&&n>0);
 if(u.sold)return `<div class="lbl mut sm">換金</div><div class="exsum">このターンは換金しました</div>`;
 if(sellBanned(p))return `<div class="lbl mut sm">換金</div><p class="warn">${evIs('embargo')?'宝石の禁輸措置':'有害ガスの充満'}により、今は換金できません（お宝の納品と買い物はできます）。</p>`;
 if(!can)return `<div class="lbl mut sm">換金</div><div class="exsum"><span class="mut">売れる宝石を持っていません</span></div>`;
 const lim=hasSlot('limit')?2:Infinity,sum=u.sell.reduce((a,b)=>a+b,0),gold=u.sell.reduce((s,n,t)=>s+n*G.dice[t],0),bonus=u.sell.filter(n=>n>0).length*hasSlot('boom');
 return `<div class="lbl mut sm">換金（1ターンに1回）</div><div class="hint">下の宝石を<b>タップ</b>するか、上へ引き出して盤上の<b>換金所</b>へ。置いた宝石はタップで戻せます。${lim<9?' <b>出力規制：2個まで</b>':''}${hasSlot('boom')?' 特需：種類ごと＋'+hasSlot('boom'):''}</div>
 <div class="exsum">${sum?u.sell.map((n,t)=>n?`<span>${gimg(t,20)}×${n}</span>`:'').join(''):'<span class="mut">換金所はまだ空です</span>'}<span class="to">→ <span class="coin"></span><b>${gold+bonus}</b></span></div>
 ${sum?`<div class="row end"><button class="btn ghost" data-act="sellclear">全部戻す</button><button class="btn primary" data-act="sellok">換金する</button></div>`:''}`;}
function renderShopPhase(p){
 const u=G.ui,H=u.hire;let h=phaseHead(2,p);
 h+=`<div class="hint">換金・お宝の納品・道具の購入（または鉱夫の雇用）を、好きな順番でできます。</div>`;
 h+=sellBlock(p);
 h+=trPanel(p);
 h+=`<div class="lbl mut sm">買い物（道具の購入か鉱夫の雇用のどちらか一方）</div>`;
 if(H==='rolling')h+=`<div class="hirebox"><span class="d4big roll"><b>?</b></span><div>雇用費のダイスを振っています…</div></div>`;
 else if(H&&H.cost!=null)h+=`<div class="hirebox"><span class="d4big"><b>${H.r}</b></span><div>出目 ${H.r}${H.u?'＋組合'+H.u:''}${H.c?'−羅針盤'+H.c:''} → 雇用費 <span class="coin"></span><b>${H.cost}</b><div class="row" style="margin:6px 0 0"><button class="btn" data-act="hireno">雇わない</button><button class="btn primary" data-act="hireyes" ${p.gold<H.cost?'disabled':''}>${p.gold<H.cost?'金貨が足りません':'雇う'}</button></div></div></div>`;
 else if(u.hired)h+=`<div class="exsum">鉱夫を雇いました。このターンは道具を買えません</div>`;
 else if(u.hireDone)h+=`<div class="exsum">雇用のダイスを振ったので、このターンは道具を買えません</div>`;
 const canBuy=!u.hired&&!u.hireDone&&!u.hire;
 if(canBuy){const c=u.shopSel!=null?G.shop[u.shopSel]:null;
  h+=`<div class="hint">道具売り場のカードを<b>タップで選択</b>、<b>長押しで効果</b>。${u.bought?'':'鉱夫を雇うときは盤上の<b>鉱夫置き場</b>をタップ。'}</div>`;
  h+=c?`<div class="sum"><img src="${artU('tool',c.key)}" alt=""><div style="flex:1"><b>${TOOLS[c.key].n}</b><div class="k">${TOOLS[c.key].d}</div></div><div><div class="k">価格</div><b><span class="coin"></span>${toolPrice(c)}</b></div></div>`:'';}
 h+=shopGrid(canBuy,p);
 const staged=!u.sold&&u.sell&&u.sell.some(n=>n>0);
 return h+`<div class="actbar">${canBuy&&u.shopSel!=null&&G.shop[u.shopSel]?`<button class="btn primary" data-act="buysel" ${p.gold<toolPrice(G.shop[u.shopSel])?'disabled':''}>購入する</button>`:''}<button class="btn ${canBuy&&u.shopSel!=null?'':'primary'}" data-act="endturn">${staged?'売らずにターン終了':'ターン終了'}</button></div>`;
}
function renderShopTab(){const p=G.cur!=null?G.players[G.cur]:null,can=G.ui.mode==='shop'&&p&&mine(p);
 return `<div class="lbl mut sm">道具売り場（山札${G.toolDeck.length}枚）${can?'':'・自分の「②取引」で購入できます'}</div>${shopGrid(can,p)}`;}
function renderPlayers(){
 const humans=G.players.filter(x=>!x.cpu).length;
 const bar=(v,m)=>`<i><span style="width:${clamp(v/m*100,0,100)}%"></span></i>`;
 return `${G.slots.length?`<div class="lbl mut sm">恒常効果（${G.slots.length}/${SLOT_MAX}）</div><div class="slots">${G.slots.map(c=>`<div class="slot"><b>${GROUND_DEF[c.key].n}</b> — ${GROUND_DEF[c.key].d}</div>`).join('')}</div>`:''}
 <div class="lbl mut sm">プレイヤー（手番順）</div>${G.order.map(id=>{const p=G.players[id],cur=G.cur===id,show=NET.on?p.id===NET.mySeat:(!p.cpu&&(humans===1||cur)),minG=Math.min(...p.gems),maxG=Math.max(...[0,1,2,3].map(t=>p.gems[t]+p.gems[DIA])),vaults=p.tools.filter(c=>c.key==='vault').length;
  return `<div class="pl ${cur?'cur':''}" style="--pc:${p.color}"><div class="plh"><b>${esc(p.name)}</b>${p.cpu?'<span class="badge">CPU</span>':''}${vaults?'<span class="badge gold">金庫</span>':''}${p.skipRound>=G.round?'<span class="badge bad">落盤</span>':''}<span class="g"><span class="coin"></span>${p.gold}</span></div>
  <div class="plgems">${p.gems.map((n,t)=>`<span class="gem">${gimg(t)}${n}</span>`).join('')}<span class="mut" style="margin-left:auto">コマ ${p.pieces}/5</span></div>
  ${p.treasures.length?`<div class="row" style="margin:4px 0">${p.treasures.map(c=>`<button class="tchip trchip" data-act="viewtr" data-v="${c.key}">${chimg(14)} ${TREASURES[c.key].n}</button>`).join('')}</div>`:''}
  <div class="row" style="margin:4px 0">${show?(p.tools.length?p.tools.map(c=>`<button class="tchip" data-act="viewtool" data-v="${c.key}">${TOOLS[c.key].n}</button>`).join(''):'<span class="mut sm">道具なし</span>'):`<span class="mut sm">道具 ${p.tools.length}枚（非公開）</span>`}</div>
  <div class="prog"><div>成金 ${p.gold}/${WIN_GOLD}${bar(p.gold,WIN_GOLD)}</div><div>宝石 ${jewelCount(p)}/${JEWEL_NEED}${bar(jewelCount(p),JEWEL_NEED)}</div><div>独占 ${monoBest(p)}/${MONO_NEED}${bar(monoBest(p),MONO_NEED)}</div><div>お宝 ${p.treasures.length}/${TREASURE_WIN}${bar(p.treasures.length,TREASURE_WIN)}</div></div></div>`;}).join('')}`;
}
function renderLog(){return G.log.slice(0,150).map(l=>`<div class="l ${l.cls}">${l.html}</div>`).join('');}
function buildLabels(){const L=$('#labels');L.innerHTML='';L.__els=[];L.__flash=[];L.__price=[];L.__ex=(()=>{const e=document.createElement('div');e.className='dl exl';L.appendChild(e);return e;})();L.__cue=G.squares.map(()=>{const e=document.createElement('div');e.className='dl cue';e.innerHTML='<span>タップでめくる</span>';e.style.display='none';L.appendChild(e);return e;});L.__mat=G.order.map(id=>{const p=G.players[id],e=document.createElement('div');e.className='dl matl';e.innerHTML=`<span class="mn" style="--pc:${p.color}">${esc(p.name)}</span>`;L.appendChild(e);return e;});L.__shop=[0,1,2].map(()=>{const e=document.createElement('div');e.className='dl shopl';L.appendChild(e);return e;});L.__dia=(()=>{const e=document.createElement('div');e.className='dl shopl';L.appendChild(e);return e;})();L.__tr=[...Array(TR_SHOW)].map(()=>{const e=document.createElement('div');e.className='dl shopl trl';L.appendChild(e);return e;});G.squares.forEach((_,i)=>{const d=document.createElement('div');d.className='dl';L.appendChild(d);L.__els[i]=d;const pe=document.createElement('div');pe.className='dl price';L.appendChild(pe);L.__price[i]=pe;});}
function updateLabels(){const L=$('#labels');if(!L.__els)return;
 if(L.__ex){const c=G.cur!=null?G.players[G.cur]:null,u2=G.ui,on=c&&mine(c)&&u2.mode==='shop'&&!u2.sold&&u2.sell&&u2.sell.some(n=>n>0);if(on){const g=u2.sell.reduce((s,n,t)=>s+n*G.dice[t],0),b=u2.sell.filter(n=>n>0).length*hasSlot('boom');L.__ex.innerHTML=`<span class="pt"><span class="coin"></span><b>${g+b}</b></span>`;L.__ex.style.display='';}else L.__ex.style.display='none';}
 {const c=G.cur!=null?G.players[G.cur]:null,u2=G.ui;L.__cue&&L.__cue.forEach((e,i)=>{e.style.display=(c&&mine(c)&&u2.mode==='mine'&&!u2.notice&&u2.sq===i&&!planError(c))?'':'none';});}
 if(L.__dia)L.__dia.innerHTML=`<span class="pt"><small>重さ</small><b>${G.dice[DIA]}</b></span>`;
 L.__mat&&L.__mat.forEach((e,k)=>{const p=G.players[G.order[k]];if(!p)return;const sg=p.name+'|'+p.treasures.length;if(e.__sg===sg)return;e.__sg=sg;e.innerHTML=`<span class="mn" style="--pc:${p.color}"><span class="nm">${esc(p.name)}</span><span class="mtr ${p.treasures.length?'':'z'}">${chimg(12)}${p.treasures.length}/${TREASURE_WIN}</span></span>`;});
 L.__tr&&L.__tr.forEach((e,i)=>{const c=G.trShow[i];e.style.display=c?'':'none';if(c){const p=curP(),me=p&&mine(p)?p:null;e.innerHTML=`<span class="pt">${costChips(TREASURES[c.key].cost,me,1)}</span>`;}});
 L.__shop&&L.__shop.forEach((e,i)=>{const c=G.shop[i];e.style.display=c?'':'none';if(c){const pr=toolPrice(c),base=toolPrice(c.key);e.innerHTML=`<span class="pt">${pr<base?`<s>${base}</s>`:''}<span class="coin"></span><b>${pr}</b></span>`;}});
 G.squares.forEach((s,i)=>{const el=L.__els[i];if(!s.ground){el.innerHTML=`<span class="nm">マス${i+1} 爆破済</span>`;}
  else{const sel=(G.ui.mode==='mine'&&G.ui.sq===i)||(G.stage&&G.stage.sq===i),H=effHard(s),mod=H-s.ground.h;
   el.innerHTML=`<span class="nm ${sel?'sel':''}">マス${i+1}</span><span class="sub">${s.blockedBy!=null?`<span class="badge bad">封鎖</span>`:''}${mod?`<span class="badge gold">硬度${H}</span>`:''}${s.phys.some(n=>n)?`<span class="badge">現物${physW(s)}</span>`:''}</span>`;}
  const pe=L.__price[i];if(pe){const n=G.squares.length,vis=s.ground&&(G.dealt==null||G.dealt>n+i);pe.style.display=vis?'':'none';if(vis){const t=s.gem.type;pe.innerHTML=`<span class="pt"><span class="coin"></span><b>${G.dice[t]}</b><small>重さ${G.dice[t]}</small></span>`;}}
  const f=G.flash[i];if(f&&!L.__flash[i]){const fe=document.createElement('div');fe.className='flash '+f.cls;fe.textContent=f.text;L.appendChild(fe);L.__flash[i]=fe;}
  else if(!f&&L.__flash[i]){L.__flash[i].remove();L.__flash[i]=null;}});
 if(!S3.ok)return;placeLabels();}
function renderFallback(){const el=$('#fallback');el.innerHTML=G.squares.map((s,i)=>s.ground?`<div style="flex:none;width:130px;text-align:center"><img style="width:100%;border-radius:8px" src="${s.revealed?artU('gf',s.gem.type,gfB(s.gem)):artU('gb',s.gem.type)}" alt=""><div class="sm">マス${i+1} ${s.phys.map((n,t)=>n?gimg(t,14)+n:'').join('')}</div><img style="width:100%;border-radius:8px" src="${artU('grb',s.ground.h)}" alt=""></div>`:`<div style="width:130px">爆破済</div>`).join('');
 el.querySelectorAll('div').forEach((d,i)=>{});}
function showPlayer(id){const p=G.players[id],humans=G.players.filter(x=>!x.cpu).length,show=NET.on?p.id===NET.mySeat:(!p.cpu&&(humans===1||G.cur===id));
 const bar=(v,m)=>`<i style="display:block;height:6px;border-radius:3px;background:#ffffff14;margin-top:3px;overflow:hidden"><span style="display:block;height:100%;width:${clamp(v/m*100,0,100)}%;background:${p.color}"></span></i>`;
 modalAsk({title:`${esc(p.name)}${p.cpu?'（CPU）':''}`,state:{},view:()=>`
 <div class="pgrid">${p.gems.map((n,t)=>`<div class="pgem"><img src="${artU('gi',t,64)}" alt=""><b>${n}</b><small>${GEMS[t].n}</small><small class="mut">${t===DIA?'売れない':`1個<span class="coin"></span>${G.dice[t]}`}</small></div>`).join('')}</div>
 <div class="row" style="justify-content:space-around;font-size:17px"><span><span class="coin"></span><b>${p.gold}</b> 金貨</span><span>鉱夫 <b>${p.pieces}</b>/5</span><span>宝石の価値 <span class="coin"></span><b>${p.gems.reduce((s,n,t)=>s+(t===DIA?0:n*G.dice[t]),0)}</b></span></div>
 <div class="lbl mut sm">道具（${p.tools.length}/${handMax(p)}）</div><div class="picks">${p.tools.map(c=>show||c.key==='vault'?`<button type="button" data-mact="tool" data-v="${c.key}"><img src="${artU('tool',c.key)}" alt="${TOOLS[c.key].n}"></button>`:`<button type="button" disabled><img src="${artU('tbk','x')}" alt="伏せた道具"></button>`).join('')||'<span class="mut sm">なし</span>'}</div>
 ${p.cpu?'<p class="mut sm">CPUの道具は伏せられています（金庫だけは公開）。</p>':''}
 <div class="lbl mut sm">お宝（${p.treasures.length}/${TREASURE_WIN}）</div><div class="picks">${p.treasures.map(c=>`<button type="button" data-mact="tr" data-v="${c.key}"><img src="${artU('trf',c.key)}" alt="${TREASURES[c.key].n}"></button>`).join('')||'<span class="mut sm">なし</span>'}</div>
 <div class="lbl mut sm">勝利条件までの距離</div>
 <div class="sm">宝石成金 ${p.gold}/${WIN_GOLD}${bar(p.gold,WIN_GOLD)}</div><div class="sm" style="margin-top:6px">名誉探窟家（お宝）${p.treasures.length}/${TREASURE_WIN}${bar(p.treasures.length,TREASURE_WIN)}</div><div class="sm" style="margin-top:6px">ジュエラー（宝石の合計・ダイヤは2個分）${jewelCount(p)}/${JEWEL_NEED}${bar(jewelCount(p),JEWEL_NEED)}</div><div class="sm" style="margin-top:6px">市場独占（最多の種類＋ダイヤ）${monoBest(p)}/${MONO_NEED}${bar(monoBest(p),MONO_NEED)}</div>${closeBtn()}`,
 act:(s,a,v)=>a==='tool'?(showCard('tool',v),{done:1}):a==='tr'?(showCard('trf',v),{done:1}):{done:1}});}
function showDistrict(i){const s=G.squares[i];if(!s||!s.ground)return;const H=effHard(s);
 modalAsk({title:`マス${i+1}`,state:{},view:()=>`<div class="cardview"><img src="${s.revealed?artU('gf',s.gem.type,gfB(s.gem)):artU('gb',s.gem.type)}" alt="宝石カード"><img src="${artU('grb',s.ground.h)}" alt="地盤カード"></div>
  <p>天井：${gimg(s.gem.type)} ${GEMS[s.gem.type].n}（1個の重さ ${G.dice[s.gem.type]}）${s.revealed?` × ${s.gem.count}（公開中）${s.gem.chest?' ・ <b>宝箱つき</b>（採掘成功でお宝1枚）':''}`:' × ？'}<br>地盤：硬度 <b>${H}</b>${H!==s.ground.h?`（元${s.ground.h}）`:''}<br>現物宝石：${s.phys.some(n=>n)?s.phys.map((n,t)=>n?gimg(t)+n:'').join(' ')+`（重さ${physW(s)}）`:'なし'}${s.blockedBy!=null?`<br><span class="warn">${esc(G.players[s.blockedBy].name)}が封鎖中</span>`:''}</p>${closeBtn()}`,act:()=>({done:1})});}

function showRules(){modalAsk({title:'ルール・カード一覧',state:{},view:()=>rulesHTML()+closeBtn(),act:()=>({done:1})});}

// ============ 入力 ============
async function handle(a,v){
 if(a==='titlebgm'){auInit();auSet('bgm',!AU.on.bgm);render();return;}
 if(a==='np'){SETUP.n=+v;render();return;}
 if(a==='scpu'){SETUP.slots[+v].cpu=!SETUP.slots[+v].cpu;render();return;}
 if(a==='start'){auInit();WIN_GOLD=SETUP.gold;JEWEL_NEED=SETUP.col;MONO_NEED=SETUP.mono;TREASURE_WIN=SETUP.tr;const sl=SETUP.slots.slice(0,SETUP.n).map((s,i)=>{const el=document.getElementById('pname'+i);return {name:(el&&el.value.trim())||s.name,cpu:s.cpu,lvl:s.lvl==null?1:s.lvl};});
  await waitFonts();newGame(sl);if(BUILT){location.hash='';}render();gameLoop();return;}
 if(a==='rules'){showRules();return;}
 if(a==='again'){GID++;M=null;renderModal();restartToTitle();return;}
 if(a==='zoom'){if(!S3.ok)return;if(v==='0'){S3.userAll=!S3.userAll;S3.zoom=1;S3.pan=[0,0];const b=document.querySelector('#zoomui [data-v="0"]');if(b)b.textContent=S3.userAll?'自動':'全体';applyView();}else setZoom(S3.zoom*(v==='1'?1.4:1/1.4));return;}
 if(a==='tab'){TAB=v;SHEET_MIN=false;render();return;}
 if(a==='sheet'){SHEET_MIN=!SHEET_MIN;render();setTimeout(resize3D,300);return;}
 if(a==='ptab'){TAB='pl';SHEET_MIN=false;render();return;}
 if(a==='pinfo'){showPlayer(+v);return;}
 if(a==='nosell'){toast('ダイヤは売れません（お宝の納品や独占に使えます）');return;}
 if(a==='viewtr'){showCard('trf',v);return;}
 if(a==='shopsel'&&!(G&&G.cur!=null&&mine(G.players[G.cur])&&G.ui.mode==='shop')){const c=G.shop[+v];if(c)showCard('tool',c.key,null,'<p class="mut sm" style="text-align:center">自分の「②取引」で購入できます</p>');return;}
 if(a==='trcard'){const i=+v,c=G&&G.trShow[i];if(!c)return;const p=curP(),u=G.ui;
  if(!(p&&mine(p)&&u.mode==='shop')){showCard('trf',c.key,null,`<p class="mut sm" style="text-align:center">納品に必要な宝石：${costChips(TREASURES[c.key].cost,null)}<br>自分の「②取引」のとき、1ターンに1回納品できます</p>`);return;}
  if(u.delivered){showCard('trf',c.key,null,'<p class="mut sm" style="text-align:center">このターンはもう納品しました</p>');return;}
  const cost=TREASURES[c.key].cost,ok=canDeliver(p,c);
  const r2=await modalAsk({title:ok?'お宝を獲得しますか？':'宝石が足りません',state:{},view:()=>`<div class="cardview"><img src="${artU('trf',c.key)}" alt="${TREASURES[c.key].n}"></div><p><b>${TREASURES[c.key].n}</b>：${TREASURES[c.key].d}</p><p>納品する宝石：<span class="costrow">${costChips(cost,p)}</span></p><p class="mut sm">${ok?'納品した宝石は宝石置き場へ戻ります。納品は1ターンに1回です。':'赤い宝石が足りません。'}</p><div class="row end"><button class="btn ghost" data-mact="no">${ok?'やめる':'閉じる'}</button>${ok?'<button class="btn primary" data-mact="yes">納品する</button>':''}</div>`,act:(s,x)=>({done:x})});
  if(r2!=='yes'||G.ui!==u||u.delivered)return;u.delivered=true;await execDeliver(p,i);if(u.sell)for(let t=0;t<NG;t++)u.sell[t]=Math.min(u.sell[t],p.gems[t]);buzz([10,40,20]);render();return;}
 if(a==='poolhire'){const c=G&&G.cur!=null?G.players[G.cur]:null,u=G&&G.ui;if(!(c&&mine(c)&&u.mode==='shop')){toast('鉱夫置き場：自分の「②取引」で鉱夫を雇えます');return;}
  if(u.hired||u.hire){return;}if(u.hireDone){toast('このターンはもう雇用のダイスを振りました');return;}if(u.bought){toast('道具を購入したターンは鉱夫を雇えません');return;}if(c.pieces>=PIECE_MAX){toast('鉱夫は上限の5人です');return;}
  const r=await modalAsk({title:'鉱夫を雇いますか？',state:{},view:()=>`<p>4面ダイスを振って雇用費を決めます（出目${hasSlot('union')?'＋'+hasSlot('union'):''}${hasTr(c,'compass')?'−'+hasTr(c,'compass')+'（羅針盤）':''}と同じ枚数の金貨）。費用を見てから、雇うかどうか選べます。</p><p class="warn">ダイスを振ると、このターンは道具を購入できなくなります。</p><p class="mut sm">所持金 <span class="coin"></span>${c.gold}</p><div class="row end"><button class="btn" data-mact="no">やめる</button><button class="btn primary" data-mact="yes">ダイスを振る</button></div>`,act:(s,x)=>({done:x})});
  if(r!=='yes')return;u.shopSel=null;u.hire='rolling';sfx('dice');render();await sleep(950);if(G.ui!==u)return;u.hire=hireRoll(c);buzz([10,40,20]);log(`${pn(c)}は雇用のダイスを振った：${u.hire.r}${u.hire.u?'＋'+u.hire.u:''}`);render();return;}
 if(a==='buysel'){const c=G&&G.cur!=null?G.players[G.cur]:null,u=G&&G.ui;if(!(c&&mine(c)&&u.mode==='shop')||u.shopSel==null)return;const card=G.shop[u.shopSel];if(!card)return;const pr=toolPrice(card);
  if(u.hired||u.hireDone){toast('雇用のダイスを振ったターンは道具を買えません');return;}if(c.gold<pr){toast(`金貨が足りません（${pr}枚必要）`);return;}
  const r=await modalAsk({title:'道具を購入しますか？',state:{},view:()=>`<div class="cardview"><img src="${artU('tool',card.key)}" alt="" style="width:min(40vw,180px)"></div><p style="text-align:center"><b>${TOOLS[card.key].n}</b> を <span class="coin"></span><b>${pr}</b> で購入します。</p>${u.bought?'':'<p class="warn" style="text-align:center">購入すると、このターンは鉱夫を雇えません。</p>'}<div class="row end"><button class="btn" data-mact="no">やめる</button><button class="btn primary" data-mact="yes">購入する</button></div>`,act:(s,x)=>({done:x})});
  if(r!=='yes'||G.ui!==u)return;const idx=u.shopSel;u.shopSel=null;await execBuy(c,idx);u.bought=true;buzz();sfx('buy');render();return;}
 if(a==='tutoff'){TUT.on=false;try{localStorage.setItem('hoseki_tut_v1','1');}catch(_){}render();return;}
 if(a==='shopcard'){const i=+v,c=G.shop[i];if(!c)return;const p=G.cur!=null?G.players[G.cur]:null,can=G.ui.mode==='shop'&&p&&mine(p)&&!G.ui.hired,pr=toolPrice(c);
  const r=await modalAsk({title:'道具売り場',state:{},view:()=>`<div class="cardview"><img src="${artU('tool',c.key)}" alt=""></div><p style="text-align:center">価格 <span class="coin"></span><b>${pr}</b>${pr!==TOOLS[c.key].price?`（元${TOOLS[c.key].price}）`:''}${can?` ・ 所持金 <span class="coin"></span>${p.gold}`:''}</p>${can?`<div class="row end"><button class="btn" data-mact="no">やめる</button><button class="btn primary" data-mact="buy" ${p.gold<pr?'disabled':''}>${p.gold<pr?'金貨が足りません':'買う'}</button></div>`:`<p class="mut sm" style="text-align:center">自分の手番の「②取引」で購入できます</p>${closeBtn()}`}`,act:(s,x)=>({done:x})});
  if(r==='buy'&&G.ui.mode==='shop'){if(G.ui.hired){toast('雇用したターンは道具を買えません');return;}await execBuy(p,i);G.ui.bought=true;buzz();render();}return;}
 if(a==='viewtool'){showCard('tool',v);return;}
 if(a==='viewsq'){showDistrict(+v);return;}
 if(a==='gemdie'&&+v===DIA){modalAsk({title:'ダイヤ（ワイルド）',state:{},view:()=>`<div class="cardview"><img src="${artU('gb',DIA)}" alt=""></div><p>ダイヤは<b>どの宝石としても使える</b>特別な宝石です。<br>・<b>売ることはできない</b><br>・重さ：その時いちばん高いダイスの目（今は <b>${G.dice[DIA]}</b>）<br>・お宝の納品：足りない宝石の代わりに渡せる<br>・市場独占：独占したい宝石の数に足せる<br>・ジュエラー：1個で2個分と数える<br>在庫 ${stock(DIA)} / ${DIA_TOTAL}（宝石カードは4枚だけ）</p>${closeBtn()}`,act:()=>({done:1})});return;}
 if(a==='gemdie'){const t=+v;modalAsk({title:GEMS[t].n,state:{},view:()=>`<div class="cardview"><img src="${artU('gb',t)}" alt=""></div><p>現在のダイス目 <b>${G.dice[t]}</b>：1個の売値も重さも${G.dice[t]}。<br>在庫 ${stock(t)} / ${GEM_TOTAL}${G.scope.has(t)?'<br>相場師の望遠鏡：次のラウンドは2〜4':''}</p>${closeBtn()}`,act:()=>({done:1})});return;}
 if(a==='event'){showCard('ev',G.event.key);return;}
 if(a==='slot'){const c=G.slots[+v];if(c)showCard('grf',c.key,c.h,`<p class="mut sm" style="text-align:center">恒常効果スロットで発動中</p>`);return;}
 if(a==='menu'){const r=await modalAsk({title:'メニュー',state:{},view:()=>`<div class="row"><button class="btn" data-mact="rules" style="flex:1">ルール・カード一覧</button></div><div class="row"><label class="sm mut" style="flex:1">CPUの速さ <select data-chg="speed" style="width:100%">${[[1.7,'ゆっくり'],[1,'ふつう'],[0.4,'はやい']].map(([s,l])=>`<option value="${s}" ${SPEED==s?'selected':''}>${l}</option>`).join('')}</select></label></div><div class="row"><button class="btn ${AU.on.bgm?'on':''}" data-mact="bgm" style="flex:1">BGM ${AU.on.bgm?'オン':'オフ'}</button><button class="btn ${AU.on.sfx?'on':''}" data-mact="sfx" style="flex:1">効果音 ${AU.on.sfx?'オン':'オフ'}</button></div><div class="row"><button class="btn" data-mact="tut" style="flex:1">チュートリアルをもう一度</button></div><div class="row"><button class="btn" data-mact="title" style="flex:1">タイトルへ戻る（ゲームは失われます）</button></div>${closeBtn()}`,act:(s,x)=>{if(x==='bgm'){auInit();auSet('bgm',!AU.on.bgm);return null;}if(x==='sfx'){auInit();auSet('sfx',!AU.on.sfx);return null;}return {done:x};}});
  if(r==='rules')showRules();if(r==='tut'){TUT={on:true,done:{}};try{localStorage.removeItem('hoseki_tut_v1');}catch(_){}render();}if(r==='title'){GID++;restartToTitle();}return;}
 if(!G||G.cur==null)return;
 const u=G.ui,p=G.players[G.cur];if(!mine(p))return;
 const fin=val=>{const r=u.resolve;G.ui={mode:'idle'};r&&r(val);};
 switch(a){
  case 'sq':{if(u.mode!=='mine')return;const i=+v;if(u.lightArm!=null){useLight(p,i);u.lightArm=null;render();return;}if(!sqSelectable(i,p))return;if(u.sq!==i){u.sq=i;u.pieces=1;u.sel={};}TAB='act';SHEET_MIN=false;render();break;}
  case 'pc':{u.pieces=clamp(u.pieces+(+v),1,Math.max(1,maxPieces(p)));const ids=Object.keys(u.sel);while(ids.length>u.pieces)delete u.sel[ids.pop()];render();break;}
  case 'tool':{const id=+v,c=p.tools.find(x=>x.id===id);if(!c)return;if(id in u.sel)delete u.sel[id];else if(Object.keys(u.sel).length<u.pieces)u.sel[id]=defaultOpt(p,c.key,u.sq);render();break;}
  case 'survey':await useSurvey(p,+v);render();break;
  case 'lightarm':u.lightArm=+v;render();break;
  case 'lightcancel':u.lightArm=null;render();break;
  case 'mine':if(planError(p))return;tutDone('flip');buzz(20);fin({type:'mine',plan:buildPlan(p)});break;
  case 'skipmine':fin({type:'skip'});break;
  case 'redo':u.sq=null;u.pieces=1;u.sel={};u.lightArm=null;toast('置いたコマと道具を手元に戻しました');render();break;
  case 'notice':u.notice=true;u.steal={pid:null,types:[]};u.nPick=false;render();break;
  case 'noticeback':u.notice=false;u.steal=null;u.nPick=false;render();break;
  case 'ntarget':u.nTarget=+v;render();break;
  case 'npick':u.nPick=!u.nPick;render();break;
  case 'nsteal':{const s=u.steal;if(!s||!s.types.length)return;buzz(20);fin({type:'notice',target:s.pid,pick:u.nPick&&p.tools.some(c=>c.key==='lockpick'),types:[...s.types]});break;}
  case 'sell':{if(u.sold)return;const [t,d]=v.split(',').map(Number),lim=hasSlot('limit')?2:Infinity,sum=u.sell.reduce((x,y)=>x+y,0);if(d>0&&(sum>=lim||u.sell[t]>=p.gems[t]))return;u.sell[t]=clamp(u.sell[t]+d,0,p.gems[t]);render();break;}
  case 'sellmax':{if(u.sold)return;const lim=hasSlot('limit')?2:Infinity;let left=lim;u.sell=[0,0,0,0,0];[0,1,2,3,4].sort((x,y)=>G.dice[y]-G.dice[x]).forEach(t=>{const q=Math.min(left,p.gems[t]);u.sell[t]=q;left-=q;});render();break;}
  case 'sellclear':u.sell=[0,0,0,0,0];render();break;
  case 'sellok':{if(u.mode!=='shop'||u.sold)return;tutDone('sell');const arr=u.sell;u.sell=[0,0,0,0,0];if(sellBanned(p)||!arr.some(n=>n>0))return render();u.sold=true;execSell(p,arr);buzz([10,30,10]);render();break;}
  case 'hire_old':{if(u.mode!=='shop'||u.hired||u.hire||u.hireDone)return;if(u.bought){toast('道具を買ったターンは雇えません');return;}u.hire='rolling';render();await sleep(950);if(G.ui!==u)return;u.hire=hireRoll();buzz([10,40,20]);log(`${pn(p)}は雇用のダイスを振った：${u.hire.r}${u.hire.u?'＋'+u.hire.u:''}`);render();break;}
  case 'hireyes':{if(!u.hire||u.hire==='rolling'||p.gold<u.hire.cost)return;hireConfirm(p,u.hire);u.hire=null;u.hired=true;buzz();sfx('hire');render();break;}
  case 'hireno':{u.hire=null;u.hireDone=true;log(`${pn(p)}は雇わなかった`);render();break;}
  case 'shopsel':{if(u.mode!=='shop'||u.hired||u.hireDone||u.hire)return;if(LASTPK&&LASTPK.block&&performance.now()-LASTPK.block<400)return;const i=+v;u.shopSel=u.shopSel===i?null:i;buzz(8);render();break;}
  case 'buy':if(u.mode==='shop'){if(u.hired){toast('雇用したターンは道具を買えません');return;}await execBuy(p,+v);u.bought=true;buzz();render();}break;
  case 'endturn':tutDone('shop');fin();break;
 }
}
function restartToTitle(){G=null;if(S3.ok){S3.ds.forEach(d=>S3.root.remove(d.g));S3.root.clear();S3.ds=[];S3.anims=[];}BUILT_ENV=false;render();}
let BUILT_ENV=false;
const _newGame=newGame;
newGame=function(sl){_newGame(sl);G.dealt=0;if(S3.ok){S3.snap=true;S3.region=null;S3.root.clear();S3.anims=[];S3.zoom=1;S3.pan=[0,0];S3.fxSeen=0;S3.roll=null;buildEnv();frameCam();}if(BUILT)buildLabels();};
function waitFonts(){if(!document.fonts||!document.fonts.load)return Promise.resolve();return Promise.race([Promise.all([document.fonts.load('900 40px "Zen Kaku Gothic New"'),document.fonts.load('20px "Zen Kaku Gothic New"'),document.fonts.load('bold 20px "Zen Kaku Gothic New"')]),new Promise(r=>setTimeout(r,2500))]).then(()=>{ART.c={};ART.u={};if(S3.texCache)S3.texCache={};}).catch(()=>{});}
function onClick(e){
 const m=e.target.closest('[data-mact]');
 if(m&&M){if(m.disabled)return;const r=M.act(M.state,m.dataset.mact,m.dataset.v);if(r&&('done' in r)){const res=M.res;M=null;renderModal();res(r.done);}else renderModal();return;}
 if(M&&e.target.id==='modal'){return;}
 const el=e.target.closest('[data-act]');if(!el||el.disabled)return;
 handle(el.dataset.act,el.dataset.v).catch(err=>{if(err!=='stale')console.error(err);});
}
function onChange(e){const el=e.target,c=el.dataset&&el.dataset.chg;if(!c)return;
 if(c==='sname'){SETUP.slots[+el.dataset.v].name=el.value.trim()||('P'+(+el.dataset.v+1));return;}
 if(c==='speed'){SPEED=+el.value;return;}
 if(c==='sgold'){SETUP.gold=+el.value;render();return;}
 if(c==='scol'){SETUP.col=+el.value;render();return;}
 if(c==='str'){SETUP.tr=+el.value;render();return;}
 if(c==='slv'){SETUP.slots[+el.dataset.v].lvl=+el.value;return;}
 if(c==='stlim'){SETUP.tlim=+el.value;render();if(NET.role==='host')sendLobby();return;}
 if(c==='smono'){SETUP.mono=+el.value;render();return;}
 if(c==='opt'&&G&&G.ui.mode==='mine'){const o=G.ui.sel[el.dataset.id];if(o){o[el.dataset.f]=+el.value;render();}}}
document.addEventListener('click',onClick);
$('#stage').addEventListener('scroll',e=>{e.target.scrollTop=0;e.target.scrollLeft=0;});
document.addEventListener('change',onChange);
auInit();if(AU.ctx)AU.ctx.onstatechange=()=>{const h=document.getElementById('sndhint');if(h&&AU.ctx.state==='running')h.textContent='';};
render();
waitFonts().then(()=>{if(!G){const el=$('#setup');el.__bg=0;render();}});

// ============ 演出：カード提示・準備・ダイス ============
async function showPlay(kind,a,b,cap,ms=1400){
 const el=document.getElementById('play');if(!el||!G)return;rollUI(false);
 el.innerHTML=`<div class="pc"><img src="${artU(kind,a,b)}" alt=""><div class="cap">${cap}</div></div>`;el.className='show';
 try{await sleep(ms);}finally{el.className='';el.innerHTML='';}
}
async function diceFx(title){G.fxSeq=(G.fxSeq||0)+1;G.fxLast={type:'dice',vals:[...G.dice],title};render();if(!S3.ok)rollUI(true,true);await sleep(3500);if(!S3.ok)rollUI(false);}
async function setupSequence(){
 const n=G.squares.length;G.dealt=0;G.status='準備フェイズ：盤面を整えています';render();await sleep(500);
 log('準備：各マスに地盤カードと宝石カードを裏向きで配置');
 for(let k=1;k<=2*n;k++){G.dealt=k;render();await sleep(k===n?450:280);}
 G.dealt=null;render();await sleep(300);
 log('準備：宝石ダイスを振って初期相場を決定 → '+GEMS.slice(0,ND).map((g,t)=>gn(t)+'＝金貨'+G.dice[t]+'枚').join(' ')+`（${gn(DIA)}は売れない・重さ${G.dice[DIA]}）`);
 G.status='準備フェイズ：宝石ダイスを振って初期相場を決めます';render();
 await diceFx('初期相場を決める');
 for(const p of G.players){if(!p.cpu&&p.tools[0])await showPlayTo(p.id,'tool',p.tools[0].key,null,`${esc(p.name)}の最初の道具`,1600);}
}

// ============ 手札（画面下） ============
function handOwner(){if(!G)return null;if(NET.on)return G.players[NET.mySeat]||null;const c=G.cur!=null?G.players[G.cur]:null;if(c&&mine(c))return c;const hs=G.players.filter(x=>!x.cpu);return hs.length===1?hs[0]:null;}
function freeMeeples(p){const u=G.ui;return p.pieces-(u.mode==='mine'&&G.cur===p.id&&u.sq!=null?u.pieces:0);}
function renderHand(){const el=$('#hand3');const p=handOwner();if(!p){el.innerHTML='';el.__peek=0;return;}
 const sel=G.ui&&G.ui.mode==='mine'&&G.cur===p.id?G.ui.sel||{}:{};const shown=p.tools.map((c,k)=>[c,k]).filter(([c])=>!(c.id in sel));const n=shown.length;
 const fm=freeMeeples(p),myTurn=G.cur===p.id&&G.ui.mode==='mine';
 const sellMode=G.cur===p.id&&G.ui.mode==='shop'&&!G.ui.sold&&!sellBanned(p)&&p.gems.some((n,t)=>t!==DIA&&n>0);
 let h=`<div class="hlbl">${sellMode?`${esc(p.name)}の宝石`:`${esc(p.name)}の手札 ${p.tools.length}/${handMax(p)}`}</div><button class="htr ${p.treasures.length?'':'z'}" data-act="pinfo" data-v="${p.id}" aria-label="${esc(p.name)}のお宝 ${p.treasures.length}/${TREASURE_WIN}">${chimg(14)}<b>${p.treasures.length}</b>/${TREASURE_WIN}${p.treasures.map(c=>`<img src="${artU('trf',c.key)}" alt="${TREASURES[c.key].n}">`).join('')}</button>`;
 if(sellMode)h+=`<div class="gtoks">${p.gems.map((n,t)=>{const a=n-(G.ui.sell[t]||0);return t===DIA?`<div class="gtok nosell" data-act="nosell" aria-label="ダイヤ（売れない）${n}個"><img src="${artU('gi',t,64)}" alt="" draggable="false"><b>${n}</b><i>売れない</i></div>`:`<div class="gtok ${a>0?'live':''}" data-drag="gem" data-v="${t}" aria-label="${GEMS[t].n} 残り${a}"><img src="${artU('gi',t,64)}" alt="" draggable="false"><b>${a}</b></div>`;}).join('')}</div>`;
 else h+=`<div class="mtok ${myTurn&&fm>0?'live':''}" data-drag="meeple" style="--pc:${p.color}" aria-label="鉱夫コマ 残り${fm}"><i></i><b>${fm}</b><small>鉱夫</small></div>`;
// 換金中は道具を使わないので、宝石が見えるよう道具カードを出さない
 if(!sellMode)h+=n?shown.map(([c,k],j)=>{const rot=(j-(n-1)/2)*5;return `<div class="hcard" data-drag="card" data-v="${k}" style="--r:${rot}deg;--i:${j}" role="button" tabindex="0" aria-label="${TOOLS[c.key].n}：${esc(TOOLS[c.key].d)}"><img src="${artU('tool',c.key)}" alt="" draggable="false"></div>`;}).join(''):`<div class="hempty">${p.tools.length?'手札はすべて盤上にセット中':'手札の道具はありません'}</div>`;
 el.innerHTML=h;el.classList.toggle('selling',sellMode);const card=el.querySelector('.hcard');el.__peek=card?Math.round(card.offsetWidth*1.406*0.3)+6:34;el.style.setProperty('--peek',el.__peek+'px');}
// ============ ドラッグ操作（手札・コマ・売り場） ============
let DR=null,DRAG_END=0;
document.addEventListener('dragstart',e=>{if(e.target.closest&&e.target.closest('#hand3,#stage'))e.preventDefault();});
function toast(msg){if(/できません|ません|ください|選べません/.test(msg))sfx('error');const el=$('#toast');if(!el)return;el.textContent=msg;el.className='show';clearTimeout(el.__t);el.__t=setTimeout(()=>{el.className='';},1900);}
function peekShow(kind,a,b,cap='指を離すと閉じます・上へ引き出すとつかめます'){const el=$('#peek');el.innerHTML=`<img src="${artU(kind,a,b)}" alt=""><div class="cap">${cap}</div>`;el.className='show';}
function peekHide(){const el=$('#peek');if(el){el.className='';}}
function startDrag(d,e){d.moving=true;clearTimeout(d.timer);peekHide();const g=document.createElement('div');g.id='dragghost';
 if(d.type==='meeple'){const p=handOwner();g.innerHTML=`<div class="gm" style="--pc:${p.color}"></div>`;g.classList.add('meeple');}
 else if(d.type==='gem'){g.innerHTML=`<img src="${artU('gi',d.t,64)}" alt="">`;g.classList.add('gemg');}
 else g.innerHTML=`<img src="${artU('tool',d.key)}" alt="">`;
 document.body.appendChild(g);d.g=g;if(d.el)d.el.classList.add('dragging');document.body.classList.add('dragmode');moveDrag(d,e);}
function moveDrag(d,e){d.g.style.left=e.clientX+'px';d.g.style.top=e.clientY+'px';const t=boardTargetAt(e.clientX,e.clientY),key=t?JSON.stringify(t):'';
 if(key!==d.tk){d.tk=key;const ok=t&&(d.type==='shop'?(t.kind==='mat'):d.type==='gem'?(t.kind==='exch'):(t.kind==='col'||t.kind==='mat'));S3.dropHL=ok?t:null;d.g.classList.toggle('over',!!S3.dropHL);if(G)sync3D();}
 if(d.type==='shop'){const inHand=e.clientY>$('#stage').getBoundingClientRect().bottom-120;d.g.classList.toggle('over',inHand||!!S3.dropHL);d.inHand=inHand;}}
function beginPress(d,e){DR=d;d.x=e.clientX;d.y=e.clientY;d.moving=false;
 if(d.type==='card')d.timer=setTimeout(()=>{if(DR===d&&!d.moving){d.peeked=true;peekShow('tool',d.key);buzz(8);}},380);}
window.startBoardShopDrag=(i,e)=>{const c=G.shop[i];if(!c)return false;beginPress({type:'shop',i,key:c.key},e);return true;};
let PK=null;
document.addEventListener('pointerdown',e=>{const t=e.target.closest('[data-peek]');if(!t)return;const [k,a]=t.dataset.peek.split(':');PK={x:e.clientX,y:e.clientY,shown:false,tm:setTimeout(()=>{PK.shown=true;peekShow(k,a,null,'指を離すと閉じます');buzz(8);},380)};});
document.addEventListener('pointermove',e=>{if(PK&&Math.hypot(e.clientX-PK.x,e.clientY-PK.y)>10){clearTimeout(PK.tm);if(PK.shown)peekHide();PK=null;}});
document.addEventListener('pointerup',()=>{if(!PK)return;clearTimeout(PK.tm);if(PK.shown){peekHide();PK.block=performance.now();}LASTPK=PK;PK=null;});
let LASTPK=null;
document.addEventListener('pointerdown',e=>{if(!G)return;const t=e.target.closest('[data-drag]');if(!t)return;const p=handOwner();if(!p)return;
 const d={type:t.dataset.drag,el:t};if(d.type==='gem')d.t=+t.dataset.v;if(d.type==='card'){const c=p.tools[+t.dataset.v];if(!c)return;d.k=+t.dataset.v;d.key=c.key;d.card=c;}
 beginPress(d,e);try{t.setPointerCapture(e.pointerId);}catch(_){}e.preventDefault();});
document.addEventListener('pointermove',e=>{const d=DR;if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y,dist=Math.hypot(dx,dy);
 if(!d.moving){if(dist<8)return;clearTimeout(d.timer);
  // 手札は「上へ引き出した」ときにつかむ。横滑りではつかまない
  if((d.type==='card'||d.type==='meeple'||d.type==='gem')&&dy>-22){if(d.peeked&&dist>30){peekHide();d.peeked=false;}return;}
  if(d.type==='shop'&&dist<14)return;startDrag(d,e);}
 moveDrag(d,e);e.preventDefault();},{passive:false});
document.addEventListener('pointerup',async e=>{const d=DR;if(!d)return;DR=null;clearTimeout(d.timer);peekHide();
 if(!d.moving){if(d.type==='card'&&!d.peeked)toast('長押しで効果、上へ引き出してつかめます');if(d.type==='meeple'&&!d.peeked)toast('鉱夫コマを上へ引き出して、採掘するマスへ運んでください');if(d.type==='gem'){dropGem(handOwner(),d.t,{kind:'exch'});render();}if(d.type==='shop')handle('shopcard',String(d.i));return;}
 DRAG_END=performance.now();d.g.remove();if(d.el)d.el.classList.remove('dragging');document.body.classList.remove('dragmode');
 const t=boardTargetAt(e.clientX,e.clientY);S3.dropHL=null;
 try{const p=handOwner();if(d.type==='card')await dropTool(p,d.card,t);else if(d.type==='meeple')dropMeeple(p,t);else if(d.type==='gem')dropGem(p,d.t,t);else if(d.type==='shop')await dropShop(p,d.i,t,d.inHand);}catch(err){if(err!=='stale')console.error(err);}render();});
document.addEventListener('pointercancel',()=>{const d=DR;if(!d)return;clearTimeout(d.timer);peekHide();if(d.g)d.g.remove();if(d.el)d.el.classList.remove('dragging');document.body.classList.remove('dragmode');DR=null;S3.dropHL=null;});
function dropMeeple(p,tg){const u=G.ui;if(!p||G.cur!==p.id||u.mode!=='mine'){toast('鉱夫コマは自分の「①採掘」のときに置けます');return;}
 if(!tg||tg.kind!=='col'){toast('採掘するマス（列）へ運んでください');return;}const i=tg.i;if(!sqSelectable(i,p)){toast('このマスは選べません');return;}
 if(u.notice)u.notice=false;
 if(u.sq!==i){if(u.sq!=null&&Object.keys(u.sel).length)toast(`マス${i+1}に移しました（道具は手札に戻りました）`);u.sq=i;u.pieces=1;u.sel={};TAB='act';SHEET_MIN=false;buzz();tutDone('meeple');return;}
 if(u.pieces>=maxPieces(p)){toast(evIs('strike')?'ストライキ中はコマ1つまでです':'これ以上置ける鉱夫がいません');return;}u.pieces++;buzz();toast(`マス${i+1}の鉱夫 ${u.pieces}人`);}
async function dropShop(p,i,tg,inHand){const u=G.ui;const ok=(tg&&tg.kind==='mat'&&p&&tg.pid===p.id)||inHand;if(!ok){toast('自分の手元か画面下の手札へ運ぶと購入できます');return;}
 if(!p||G.cur!==p.id||u.mode!=='shop'){toast('購入は自分の「②取引」のときにできます');return;}const c=G.shop[i];if(!c)return;const pr=toolPrice(c);
 if(p.gold<pr){toast(`金貨が足りません（${pr}枚必要）`);return;}if(u.hired){toast('雇用したターンは道具を買えません');return;}await execBuy(p,i);u.bought=true;buzz();toast(`${TOOLS[c.key].n}を購入`);}
async function dropTool(p,c,tg){
 if(!p||!c)return;const u=G.ui,k=c.key,d=TOOLS[k];
 if(!mine(p)||G.cur!==p.id||u.mode!=='mine'){toast('道具は自分の「①採掘」のときに使えます');return;}
 if(k==='vault'){toast('金庫は手元にあるだけで効果があります');return;}
 if(k==='looter'){toast('火事場泥棒は、誰かの崩落が起きたときに使うか聞かれます');return;}
 if(k==='survey'){if(!tg){toast('盤上にドラッグすると使えます');return;}await useSurvey(p,c.id);return;}
 if(k==='light'){if(p.usedLight){toast('探索ライトは1ターン1回です');return;}if(tg&&tg.kind==='col'&&G.squares[tg.i].ground){useLight(p,tg.i);toast(`マス${tg.i+1}の宝石カードを入れ替えました`);}else toast('入れ替えたいマスへドラッグしてください');return;}
 if(k==='notice'){if(!tg){toast('盤上へ引き出すと使えます');return;}u.notice=true;u.steal={pid:null,types:[]};u.nPick=false;TAB='act';SHEET_MIN=false;buzz();toast('盗みたい相手の宝石の山をタップしてください');return;}
 if(k==='lockpick'){if(u.notice){u.nPick=true;buzz();toast('ピッキングキットで金庫を開けます');}else toast('ピッキングキットは怪盗の予告状と一緒に使います');return;}
 if(!tg||tg.kind!=='col'){toast('採掘するマス（列）へドラッグしてください');return;}
 const i=tg.i;if(!sqSelectable(i,p)){toast('このマスは選べません');return;}
 if(u.notice)u.notice=false;
 if(u.sq!==i){u.sq=i;u.pieces=1;u.sel={};}
 if(!toolUsable(p,k,i)){toast(k==='bribe'?'金貨が2枚必要です':k==='hook'?'金庫を持つ相手がいません':(k==='seize'||k==='apprentice')?'道具を持っている相手がいません':'今は使えません');return;}
 if(Object.keys(u.sel).length>=u.pieces){if(u.pieces<maxPieces(p)){u.pieces++;toast(`コマを${u.pieces}個に増やして${d.n}をセット`);}else{toast('道具はコマの数までしかセットできません');return;}}
 else toast(`${d.n}をマス${i+1}にセット`);
 u.sel[c.id]=defaultOpt(p,k,i);TAB='act';SHEET_MIN=false;buzz();tutDone('meeple');
}

// ============ 換金・予告状・取り消し ============
function buzz(p=14){try{navigator.vibrate&&navigator.vibrate(p);}catch(_){}sfx(Array.isArray(p)?'dice':p>=20?'flip':'place');}
function buzzSoft(){}
function dropGem(p,t,tg){const u=G.ui;if(t===DIA){toast('ダイヤは売れません');return;}if(!p||G.cur!==p.id||u.mode!=='shop'||u.sold){toast(u.sold?'換金は1ターンに1回です':'換金は自分の「②取引」のときにできます');return;}
 if(sellBanned(p)){toast('今は換金できません');return;}if(!tg||tg.kind!=='exch'){toast('盤上の換金所へ運んでください');return;}
 const lim=hasSlot('limit')?2:Infinity,sum=u.sell.reduce((a,b)=>a+b,0);if(sum>=lim){toast('出力規制中：換金は2個までです');return;}
 if(u.sell[t]>=p.gems[t]){toast('もう持っていません');return;}u.sell[t]++;buzz();}
function tapExchange(t){const c=G.cur!=null?G.players[G.cur]:null,u=G.ui;if(!(c&&mine(c)&&u.mode==='shop'&&!u.sold)){toast(u.sold?'このターンはもう換金しました':'換金所：自分の「②取引」で宝石を置けます');return;}
 const tt=u.sell[t]>0?t:u.sell.findIndex(n=>n>0);if(tt<0)return;u.sell[tt]--;buzz(8);toast(`${GEMS[tt].n}を手元に戻しました`);render();}
function tapPile(pid,t){const u=G.ui,c=G.cur!=null?G.players[G.cur]:null;
 if(!(c&&mine(c)&&u.mode==='mine'&&u.notice&&u.steal)){showPlayer(pid);return;}
 if(pid===c.id){toast('自分の宝石は選べません');return;}const tg=G.players[pid];if(tg.gems[t]<=0)return;
 if(hasVault(tg)&&!u.nPick){toast('金庫に守られています（ピッキングキットを盤上へ引き出すと開けられます）');return;}
 const s=u.steal;if(s.pid!=null&&s.pid!==pid){toast(`${G.players[s.pid].name}の宝石を選択中です。選択を外すと変えられます`);return;}
 const k=s.types.indexOf(t);if(k>=0)s.types.splice(k,1);else s.types.push(t);s.pid=s.types.length?pid:null;buzz(10);render();}
function onGhostTap(g){const c=G.cur!=null?G.players[G.cur]:null,u=G.ui;if(!(c&&mine(c)&&u.mode==='mine'))return;
 if(g.t!=null){delete u.sel[g.t];buzz(8);toast('道具を手札に戻しました');}
 else if(g.m){if(u.pieces>1){u.pieces--;const ids=Object.keys(u.sel);while(ids.length>u.pieces)delete u.sel[ids.pop()];toast(`鉱夫を1人戻しました（${u.pieces}人）`);}else{u.sq=null;u.pieces=1;u.sel={};toast('鉱夫を手元に戻しました');}buzz(8);}
 render();}
// ============ ラウンドの区切り ============
async function bannerShow(title,steps){const el=$('#banner');el.innerHTML=`<div class="bt t">${esc(title)}</div><ol>${steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`;el.className='show';await sleep(900);}
function bannerStep(i){const li=document.querySelectorAll('#banner li')[i];if(li)li.classList.add('done');sfx('tick');}
function bannerHide(){const el=$('#banner');el.className='';}
async function roundTitle(n){sfx('gong');const el=$('#rtitle');el.innerHTML=`<div class="t">ラウンド ${n}</div>${G.event?`<small>イベント：${esc(EVENTS[G.event.key].n)}</small>`:''}`;el.className='show';await sleep(1300);el.className='';}
// ============ チュートリアル ============
let TUT={on:false,done:{}};
try{TUT.on=!localStorage.getItem('hoseki_tut_v1');}catch(_){TUT.on=true;}
function tutDone(k){if(!TUT.on||TUT.done[k])return;TUT.done[k]=1;if(['meeple','flip','sell','shop'].every(x=>TUT.done[x])){TUT.on=false;try{localStorage.setItem('hoseki_tut_v1','1');}catch(_){}}}
function tutStep(){if(!TUT.on||!G||G.over)return null;const c=G.cur!=null?G.players[G.cur]:null,u=G.ui;if(!c||!mine(c))return null;
 if(u.mode==='mine'&&!u.notice){if(u.sq==null&&!TUT.done.meeple)return {k:'meeple',text:'① 右下の鉱夫コマを上へ引き出して、掘りたいマスへ運ぼう（もう一度運ぶと鉱夫が増える）'};
  if(u.sq!=null&&!TUT.done.flip)return {k:'flip',text:'② 道具は長押しで効果、引き出してマスへ。準備ができたら光る天井のカードをタップ'};}
 if(u.mode==='shop'&&!u.sold&&!TUT.done.sell&&!sellBanned(c)&&c.gems.some((n,t)=>t!==DIA&&n>0))return {k:'sell',text:'③ 宝石をタップすると換金所へ（タップで戻す）→「換金する」。お宝の納品・道具の購入も同じ手順で、順番は自由です'};
 if(u.mode==='shop'&&!TUT.done.shop)return {k:'shop',text:'④ 雇用と道具の購入はどちらか一方。雇う→鉱夫置き場をタップ／買う→カードを選んで「購入する」'};
 return null;}
function renderTut(){const el=$('#tut');const st=tutStep();if(!st){el.className='';el.innerHTML='';TUT.cur=null;return;}
 if(TUT.cur!==st.k){TUT.cur=st.k;el.innerHTML=`<div class="tb">${st.text}<button class="btn sm ghost" data-act="tutoff">閉じる</button></div><div class="hand" aria-hidden="true"></div>`;}el.className='show';}
function tutPos(){const el=$('#tut');if(!TUT.cur||!el.classList.contains('show')||!S3.ok||!LO)return;const hand=el.querySelector('.hand');if(!hand)return;
 const st=S3.st.getBoundingClientRect(),rel=r=>[r.left+r.width/2-st.left,r.top+r.height/2-st.top];let a=null,b=null;const u=G.ui;
 const mid=Math.floor(G.squares.length/2);
 if(TUT.cur==='meeple'){const m=$('.mtok');if(m)a=rel(m.getBoundingClientRect());b=project(LO.colX(mid),0,LO.tileZ);}
 else if(TUT.cur==='flip'&&u.sq!=null){a=project(LO.colX(u.sq),0.1,LO.gemZ);b=a;}
 else if(TUT.cur==='sell'){const g=$('.gtok.live');if(g)a=rel(g.getBoundingClientRect());b=project((LO.exL+LO.exR)/2,0,LO.exZ);}
 else if(TUT.cur==='shop'){a=project(LO.shopX(1),0,LO.shopZ);b=a;}
 if(!a||!b){hand.style.display='none';return;}hand.style.display='';hand.style.setProperty('--ax',a[0]+'px');hand.style.setProperty('--ay',a[1]+'px');hand.style.setProperty('--bx',b[0]+'px');hand.style.setProperty('--by',b[1]+'px');}
