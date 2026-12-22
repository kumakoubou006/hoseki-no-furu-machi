
// ============ オンライン対戦（Trystero + 公開Nostrリレー、P2P） ============
const APP_ID='kumakoubou006-hoseki-no-furu-machi';
const PAGE_URL='https://kumakoubou006.github.io/hoseki-no-furu-machi/';
const QS=new URLSearchParams(location.search);
const TEST_RELAY=QS.get('relay');            // テスト用：ローカルの中継
const NX={room:null,code:null,act:{},members:[],hostId:null,started:false,rm:{},hm:null,lastSt:'',fxOut:[],chat:[],chatSent:[],lobby:null,
 token:null,name:'',gid:null,syncT:0,leaving:false,tokens:{},resultShown:null};
const CODE_CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const genCode=()=>Array.from({length:6},()=>CODE_CH[Math.floor(Math.random()*CODE_CH.length)]).join('');
const myName=()=>{try{return localStorage.getItem('hoseki_name')||'';}catch(_){return '';}};
const setMyName=n=>{try{localStorage.setItem('hoseki_name',n);}catch(_){}};
const inviteURL=code=>`${PAGE_URL}?room=${code}`;
const onlineOK=()=>typeof Trystero!=='undefined'&&typeof RTCPeerConnection!=='undefined'&&typeof WebSocket!=='undefined';
const limitedEnv=()=>/claude\.ai|claudeusercontent|anthropic/.test(location.hostname)||location.protocol==='file:'&&!TEST_RELAY;
let ONLINE_ERR='';

// ---- 接続 ----
function netConfig(){const c={appId:APP_ID};if(TEST_RELAY){c.relayUrls=[TEST_RELAY];c.relayRedundancy=1;c.rtcConfig={iceServers:[]};}return c;}
function probeRelay(){return new Promise(res=>{if(!onlineOK())return res(false);let url=TEST_RELAY;try{url=url||(Trystero.defaultRelayUrls||[])[0];}catch(_){}
 if(!url)return res(true);let done=false;try{const ws=new WebSocket(url);const t=setTimeout(()=>{if(!done){done=true;try{ws.close();}catch(_){}res(false);}},6000);
  ws.onopen=()=>{if(!done){done=true;clearTimeout(t);ws.close();res(true);}};ws.onerror=()=>{if(!done){done=true;clearTimeout(t);res(false);}};}catch(_){res(false);}});}
function netJoin(roomId){
 const room=Trystero.joinRoom(netConfig(),roomId);NX.room=room;
 const mk=n=>{const [s,g]=room.makeAction(n);NX.act[n]={s,g};return [s,g];};
 const [sHb,gHb]=mk('hb');NX.seen={};gHb((d,pid)=>{NX.seen[pid]=Date.now();});
 clearInterval(NX.hbT);NX.hbT=setInterval(()=>{if(!NX.room)return;try{sHb(1);}catch(_){}const now=Date.now();
  if(NET.role==='host')NX.members.forEach(m=>{if(m.peer&&m.peer!==Trystero.selfId&&NX.seen[m.peer]&&now-NX.seen[m.peer]>12000){const pid=m.peer;delete NX.seen[pid];onPeerLeave(pid);}});
  else if(NET.role==='guest'&&NX.hostId&&NX.seen[NX.hostId]&&now-NX.seen[NX.hostId]>12000){const h=NX.hostId;delete NX.seen[h];onPeerLeave(h);}},3000);
 const [,gTm]=mk('tm');gTm((d,pid)=>{if(pid===NX.hostId){NX.timer=d&&d.seat!=null?{...d,at:Date.now()}:null;tmrPaint();if(d&&d.warn&&d.seat===NET.mySeat){_toast('持ち時間が残り少なくなっています');_buzz([30,60,30]);}}});
 const [,gHello]=mk('hello'),[,gLobby]=mk('lobby'),[,gSt]=mk('st'),[,gMd]=mk('md'),[,gEf]=mk('ef'),[,gAct]=mk('act'),[,gChat]=mk('chat'),[,gToast]=mk('toast');
 gHello((d,pid)=>{if(NET.role==='host')hostOnHello(d,pid);});
 gLobby((d,pid)=>{if(NET.role==='guest')guestOnLobby(d,pid);});
 gSt((d,pid)=>{if(NET.role==='guest'&&pid===NX.hostId)guestOnState(d);});
 gMd((d,pid)=>{if(NET.role==='guest'&&pid===NX.hostId){NX.hm=d&&d.m||null;renderModal();}});
 gEf((d,pid)=>{if(NET.role==='guest'&&pid===NX.hostId)guestOnEffect(d);});
 gAct((d,pid)=>{if(NET.role==='host')hostOnAct(d,pid);});
 gChat((d,pid)=>chatRecv(d,pid));
 gToast((d,pid)=>{if(pid===NX.hostId){if(d.buzz!=null)_buzz(d.buzz);else _toast(d.msg);}});
 room.onPeerJoin(pid=>{if(NET.role==='guest')NX.act.hello.s({name:NX.name,token:NX.token},pid);else if(NET.role==='host')sendLobby();});
 room.onPeerLeave(pid=>onPeerLeave(pid));
 return room;}
function netSend(n,d,to){const a=NX.act[n];if(!a)return;try{a.s(d,to);}catch(e){console.warn(e);}}
function peerOfSeat(seat){const m=NX.members.find(x=>x.seat===seat);return m?m.peer:null;}
function seatOfPeer(pid){const m=NX.members.find(x=>x.peer===pid);return m?m.seat:null;}

// ---- 部屋を作る／参加する ----
function roomTokenKey(code){return 'hoseki_tok_'+code;}
async function hostCreate(code){
 NET={on:true,role:'host',mySeat:0,seats:{}};NX.code=code||genCode();NX.token=sessionStorage.getItem(roomTokenKey(NX.code))||Math.random().toString(36).slice(2);
 sessionStorage.setItem(roomTokenKey(NX.code),NX.token);
 NX.members=[{peer:Trystero.selfId,seat:0,name:NX.name,token:NX.token,host:true}];NX.hostId=Trystero.selfId;NX.started=false;
 netJoin('room-'+NX.code);history.replaceState(null,'',location.pathname+'?room='+NX.code+(TEST_RELAY?'&relay='+encodeURIComponent(TEST_RELAY):''));
 SETUP.n=Math.max(SETUP.n,2);syncSlotsFromMembers();PAGE='prep';render();}
function guestJoin(code){
 NET={on:true,role:'guest',mySeat:-1,seats:{}};NX.code=code;NX.token=sessionStorage.getItem(roomTokenKey(code))||Math.random().toString(36).slice(2);
 sessionStorage.setItem(roomTokenKey(code),NX.token);NX.hostId=null;NX.members=[];NX.started=false;NX.lobby=null;
 netJoin('room-'+code);PAGE='prep';render();
 setTimeout(()=>{if(NET.on&&NET.role==='guest'&&!NX.hostId){toast('部屋が見つかりません。招待コードを確かめてください');}},20000);}
function netLeave(){NX.leaving=true;clearInterval(NX.hbT);try{NX.room&&NX.room.leave();}catch(_){}NX.room=null;NX.act={};NET={on:false,role:null,mySeat:0,seats:{}};NX.members=[];NX.hostId=null;NX.hm=null;NX.rm={};NX.started=false;
 if(MATCH.room){try{MATCH.room.leave();}catch(_){}MATCH.room=null;}
 history.replaceState(null,'',location.pathname+(TEST_RELAY?'?relay='+encodeURIComponent(TEST_RELAY):''));setTimeout(()=>NX.leaving=false,500);}

// ---- ホスト：参加者の管理 ----
function syncSlotsFromMembers(){
 const hum=NX.members.length;SETUP.n=clamp(Math.max(SETUP.n,hum),2,4);
 const cpuNames=['ガロ','ミナ','ボルト','セリ'];let ci=0;
 for(let i=0;i<4;i++){const m=NX.members.find(x=>x.seat===i);if(m)SETUP.slots[i]={name:m.name,cpu:false,peer:m.peer};else{while(NX.members.some(x=>x.name===cpuNames[ci]))ci++;SETUP.slots[i]={name:cpuNames[ci++%4],cpu:true,lvl:SETUP.slots[i]&&SETUP.slots[i].lvl!=null?SETUP.slots[i].lvl:1};}}}
function sendLobby(to){if(NET.role!=='host')return;
 netSend('lobby',{hostId:Trystero.selfId,members:NX.members.map(({peer,seat,name,host})=>({peer,seat,name,host})),setup:{tlim:SETUP.tlim,n:SETUP.n,gold:SETUP.gold,col:SETUP.col,tr:SETUP.tr,mono:SETUP.mono,slots:SETUP.slots.map(s=>({name:s.name,cpu:s.cpu,lvl:s.lvl}))},started:NX.started,code:NX.code,tokens:NX.started?Object.fromEntries(NX.members.map(m=>[m.seat,m.token])):null},to);}
function hostOnHello(d,pid){
 const name=String(d&&d.name||'ゲスト').slice(0,8),token=String(d&&d.token||'');
 let m=NX.members.find(x=>x.token&&x.token===token);
 if(m){m.peer=pid;m.name=m.name||name;if(G&&NX.started){const p=G.players[m.seat];if(p&&p.offline){p.rejoin=true;log(`${pn(p)}が戻ってきた（次の手番から本人が操作）`);}}}
 else{if(NX.started){netSend('toast',{msg:'このゲームはもう始まっています'},pid);return;}
  const used=NX.members.map(x=>x.seat);let seat=[0,1,2,3].find(s=>!used.includes(s));if(seat==null){netSend('toast',{msg:'部屋が満員です（4人まで）'},pid);return;}
  m={peer:pid,seat,name,token};NX.members.push(m);syncSlotsFromMembers();_toast(`${name}が参加しました`);sfx('hire');}
 render();sendLobby();if(G)scheduleSync(true);}
function onPeerLeave(pid){
 if(NX.leaving)return;
 if(MATCH.on&&MATCH.peers[pid]){delete MATCH.peers[pid];renderOnlineMaybe();return;}
 if(NET.role==='host'){const m=NX.members.find(x=>x.peer===pid);if(!m)return;
  if(!NX.started){NX.members=NX.members.filter(x=>x!==m);syncSlotsFromMembers();_toast(`${m.name}が退出しました`);render();sendLobby();return;}
  m.peer=null;const p=G&&G.players[m.seat];if(p&&!p.cpu){p.cpu=true;p.offline=true;p.rejoin=false;log(`${pn(p)}の接続が切れたので、CPUが代わりに遊びます`,'bad');_toast(`${m.name}の接続が切れました（CPUが代行）`);releaseSeat(m.seat);render();}}
 else if(NET.role==='guest'&&pid===NX.hostId)hostMigrate();}
// 切断された席の、待ち状態の操作を片づける
function releaseSeat(seat){
 const st=NX.rm[seat]||[];NX.rm[seat]=[];st.forEach(m=>{const r=autoModal(m);try{m.res(r);}catch(_){}});
 if(G&&G.cur===seat&&G.ui&&G.ui.resolve){const p=G.players[seat],u=G.ui;
  if(u.mode==='mine')u.resolve(cpuMine(p));else if(u.mode==='sell')u.resolve([0,0,0,0,0]);else if(u.mode==='shop')u.resolve();}}
function autoModal(m){const html=m.view(m.state);const pref=['ok','yes','no','close','pick','shop','pl'];
 for(const a of pref){const re=new RegExp(`data-mact="${a}"(?: data-v="([^"]*)")?`);const mt=html.match(re);if(mt){try{const r=m.act(m.state,a,mt[1]);if(r&&('done' in r))return r.done;}catch(_){}}}return null;}

// ---- ホスト：状態の同期 ----
function viewFor(seat){ // その席から見えない情報（他人の手札・山札の中身・裏向きの宝石カードの枚数）を伏せる
 const hideC=c=>c&&c.key==='vault'?c:{id:c.id,key:'_'};
 return {...G,players:G.players.map(p=>p.id===seat?p:{...p,tools:p.tools.map(hideC)}),toolDeck:G.toolDeck.map(c=>({id:c.id,key:'_'})),eventDeck:(G.eventDeck||[]).map(c=>({id:c.id,key:'_'})),trDeck:G.trDeck.map(c=>({id:c.id,key:'_'})),
  gemDeck:G.gemDeck.map(c=>({id:c.id,type:c.type,count:0,chest:false})),squares:G.squares.map(s=>({...s,ground:s.ground?{...s.ground,key:'_'}:s.ground,gem:s.revealed||!s.gem?s.gem:{id:s.gem.id,type:s.gem.type,count:0,chest:false}})),groundDeck:G.groundDeck.map(c=>({id:c.id,h:c.h,key:'_'}))};}
function serializeG(seat){const src=seat==null?G:viewFor(seat);return JSON.stringify(src,(k,v)=>{if(k==='resolve'||k==='fxQ')return undefined;if(k==='log'&&Array.isArray(v))return v.slice(0,60);if(v instanceof Set)return {__set:[...v]};return v;});}
function scheduleSync(force){if(NET.role!=='host'||!NX.room)return;if(NX.syncT&&!force)return;clearTimeout(NX.syncT);NX.syncT=setTimeout(()=>{NX.syncT=0;doSync();},force?0:70);}
function doSync(){if(NET.role!=='host'||!NX.room)return;
 if(!G){if(NX.lastSt!=='nog'){NX.lastSt='nog';netSend('st',{g:null});}return;}
 const full=serializeG(),fx=NX.fxOut.splice(0);if(full===NX.lastSt&&!fx.length)return;NX.lastSt=full;
 const meta={fx,members:NX.members.map(({peer,seat,name,host})=>({peer,seat,name,host})),started:NX.started};
 // ホスト交代に備えて、ゲームの全情報は次のホスト候補（席が一番前の参加者）にだけ送る
 const heir=NX.members.filter(m=>m.peer&&!m.host).sort((a,b)=>a.seat-b.seat)[0];
 NX.members.forEach(m=>{if(!m.peer||m.host)return;const isHeir=heir&&m.peer===heir.peer;const fxm=fx.map(f=>f.type==='toolmove'&&f.to!=null&&f.to!==m.seat&&f.from!==m.seat?{...f,key:'_'}:f);netSend('st',{...meta,fx:fxm,g:serializeG(m.seat),full:isHeir?full:null,tokens:isHeir?Object.fromEntries(NX.members.map(x=>[x.seat,x.token])):null},m.peer);});}
function sendModal(seat){const pid=peerOfSeat(seat);if(!pid)return;const st=NX.rm[seat]||[];const m=st[st.length-1];
 netSend('md',{m:m?{title:m.title,html:m.view(m.state)}:null},pid);}
function netEf(fn,args,seat){if(NET.role!=='host'||!NX.room)return;doSync();const to=seat!=null?peerOfSeat(seat):undefined;if(seat!=null&&!to)return;netSend('ef',{fn,args},to);}

// ---- ホスト：参加者の操作を代行 ----
function hostOnAct(d,pid){const seat=seatOfPeer(pid);if(seat==null||!G&&d.k!=='h')return;
 let pr=null;ACT_SEAT=seat;
 try{
  if(d.k==='mact'){const st=NX.rm[seat]||[];const m=st[st.length-1];if(m){const r=m.act(m.state,d.a,d.v);if(r&&('done' in r)){const i=st.indexOf(m);if(i>=0)st.splice(i,1);m.res(r.done);}sendModal(seat);}}
  else if(d.k==='h'){if(!['menu','settings','rules','terms','gohome','gohome-prep','start','np','scpu','again'].includes(d.a))pr=handle(d.a,d.v);}
  else if(d.k==='tap'){onBoardTap(d.u);}
  else if(d.k==='gh'){onGhostTap(d.g);}
  else{const p=G.players[seat];
   if(d.k==='dt'){const c=p.tools.find(x=>x.id===d.id);if(c)pr=dropTool(p,c,d.tg);}
   else if(d.k==='dm')dropMeeple(p,d.tg);
   else if(d.k==='dg')dropGem(p,d.t,d.tg);
   else if(d.k==='ds')pr=dropShop(p,d.i,d.tg,d.inHand);}
 }catch(e){if(e!=='stale')console.error(e);}finally{ACT_SEAT=null;}
 Promise.resolve(pr).catch(e=>{if(e!=='stale')console.error(e);}).then(()=>{render();});
 render();}

// ---- 参加者：受信 ----
function guestOnLobby(d,pid){
 NX.hostId=d.hostId;NX.members=d.members||[];NX.code=d.code||NX.code;if(d.tokens)NX.tokens=d.tokens;
 const me=NX.members.find(x=>x.peer===Trystero.selfId);NET.mySeat=me?me.seat:-1;
 if(d.setup){Object.assign(SETUP,{tlim:d.setup.tlim,n:d.setup.n,gold:d.setup.gold,col:d.setup.col,tr:d.setup.tr,mono:d.setup.mono});d.setup.slots.forEach((s,i)=>SETUP.slots[i]={name:s.name,cpu:s.cpu,lvl:s.lvl});}
 NX.started=!!d.started;if(!NX.started&&G){G=null;NX.hm=null;NX.resultShown=null;}
 render();}
function guestOnState(d){
 if(d.members){NX.members=d.members;const me=NX.members.find(x=>x.peer===Trystero.selfId);if(me)NET.mySeat=me.seat;}
 if(d.tokens)NX.tokens=d.tokens;if(d.started!=null)NX.started=d.started;
 if(!d.g){if(G){G=null;render();}return;}
 const rev=(k,v)=>v&&typeof v==='object'&&Array.isArray(v.__set)?new Set(v.__set):v;const ng=JSON.parse(d.g,rev);NX.fullG=d.full?JSON.parse(d.full,rev):null;
 const fresh=!G||G.gid!==ng.gid;G=ng;G.fxQ=(d.fx||[]).slice();
 if(fresh){PAGE='prep';NX.resultShown=null;if(BUILT&&S3.ok){S3.snap=true;S3.region=null;S3.root.clear();S3.anims=[];S3.zoom=1;S3.pan=[0,0];S3.fxSeen=0;S3.roll=null;buildEnv();frameCam();}if(BUILT)buildLabels();}
 render();
 if(G.over&&G.winner&&NX.resultShown!==G.gid){NX.resultShown=G.gid;setTimeout(()=>showResult(G.winner),400);}}
const EF={};
function guestOnEffect(d){const f=EF[d.fn];if(!f)return;let a=d.args||[];if(d.fn==='turnBanner')a=[G&&G.players[a[0]]];Promise.resolve().then(()=>f(...a)).catch(()=>{});}

// ---- 参加者：操作の転送 ----
const GUEST_LOCAL=['menu','settings','rules','terms','tab','ptab','sheet','zoom','tutoff','viewtool','viewtr','gemdie','event','slot','pinfo','nosell','viewsq','chat','chatsend','chatpre','invcopy','invx','online-leave','gohome','again','share'];
function guestSend(d){if(!NX.hostId){toast('ホストとつながっていません');return;}netSend('act',d,NX.hostId);}
// ラッパー（ホストやオフラインでは元の関数をそのまま使う）
const _handleN=handle;handle=async function(a,v){
 if(NET.on&&NET.role==='guest'&&G&&!GUEST_LOCAL.includes(a)){guestSend({k:'h',a,v});const tk={mine:'flip',sellok:'sell',endturn:'tutshop'}[a];if(tk)tutDone(tk==='tutshop'?'shop':tk);return;}
 return _handleN(a,v);};
const _onBoardTap=onBoardTap;onBoardTap=function(u){if(NET.on&&NET.role==='guest'){
 if(u&&['deck','trdeck','mat'].includes(u.kind))return _onBoardTap(u);guestSend({k:'tap',u});return;}return _onBoardTap(u);};
const _onGhostTap=onGhostTap;onGhostTap=function(g){if(NET.on&&NET.role==='guest'){guestSend({k:'gh',g});return;}return _onGhostTap(g);};
const _dropTool=dropTool;dropTool=async function(p,c,tg){if(NET.on&&NET.role==='guest'){if(c)guestSend({k:'dt',id:c.id,tg});return;}return _dropTool(p,c,tg);};
const _dropMeeple=dropMeeple;dropMeeple=function(p,tg){if(NET.on&&NET.role==='guest'){guestSend({k:'dm',tg});tutDone('meeple');return;}return _dropMeeple(p,tg);};
const _dropGem=dropGem;dropGem=function(p,t,tg){if(NET.on&&NET.role==='guest'){if(t===DIA){toast('ダイヤは売れません');return;}guestSend({k:'dg',t,tg});return;}return _dropGem(p,t,tg);};
const _dropShop=dropShop;dropShop=async function(p,i,tg,inHand){if(NET.on&&NET.role==='guest'){guestSend({k:'ds',i,tg,inHand});return;}return _dropShop(p,i,tg,inHand);};
// ホストのポップアップ（参加者向け）をクリック
document.addEventListener('click',e=>{if(!(NET.on&&NET.role==='guest'&&!M&&NX.hm))return;const m=e.target.closest('#modal [data-mact]');if(!m)return;e.stopPropagation();e.preventDefault();if(m.disabled)return;guestSend({k:'mact',a:m.dataset.mact,v:m.dataset.v});},true);

// ---- ポップアップの振り分け ----
const _modalAskN=modalAsk;modalAsk=function(cfg){
 if(!(NET.on&&NET.role==='host'))return _modalAskN(cfg);
 const owner=('owner' in cfg)?cfg.owner:(ACT_SEAT!=null?ACT_SEAT:NET.mySeat);
 if(owner==null||owner===NET.mySeat||!peerOfSeat(owner))return owner!=null&&owner!==NET.mySeat&&G&&G.players[owner]&&G.players[owner].cpu?Promise.resolve(autoModal(cfg)):_modalAskN(cfg);
 return new Promise(res=>{(NX.rm[owner]||(NX.rm[owner]=[])).push({...cfg,res});sendModal(owner);});};
const _renderModalN=renderModal;renderModal=function(){
 if(NET.on&&NET.role==='guest'&&!M&&NX.hm){const el=$('#modal');el.className='show';el.innerHTML=`<div class="mbox" role="dialog" aria-modal="true"><h3 class="t">${NX.hm.title}</h3><div>${NX.hm.html}</div></div>`;return;}
 return _renderModalN();};
// ---- トースト・手応えの振り分け ----
const _toast=toast;toast=function(msg){if(NET.on&&NET.role==='host'&&ACT_SEAT!=null&&ACT_SEAT!==NET.mySeat){const pid=peerOfSeat(ACT_SEAT);if(pid)netSend('toast',{msg},pid);return;}return _toast(msg);};
const _buzz=buzz;buzz=function(p){if(NET.on&&NET.role==='host'&&ACT_SEAT!=null&&ACT_SEAT!==NET.mySeat){const pid=peerOfSeat(ACT_SEAT);if(pid)netSend('toast',{buzz:p==null?14:p},pid);return;}return _buzz(p);};
// ---- 演出の中継（ホスト→参加者） ----
[['showPlay',()=>showPlay,f=>showPlay=f],['bannerShow',()=>bannerShow,f=>bannerShow=f],['bannerStep',()=>bannerStep,f=>bannerStep=f],['bannerHide',()=>bannerHide,f=>bannerHide=f],['roundTitle',()=>roundTitle,f=>roundTitle=f],['turnBanner',()=>turnBanner,f=>turnBanner=f]].forEach(([n,get,set])=>{
 const orig=get();EF[n]=orig;set(function(...a){if(NET.on&&NET.role==='host')netEf(n,n==='turnBanner'?[a[0]&&a[0].id]:a);return orig(...a);});});
// 自分だけに見せる演出（最初の道具など）
async function showPlayTo(seat,kind,a,b,cap,ms){
 if(!NET.on||seat===NET.mySeat)return EF.showPlay(kind,a,b,cap,ms);
 netEf('showPlay',[kind,a,b,cap,ms],seat);await sleep(300);}
// 飛ぶ演出（fxq）も参加者へ
const _fxq=fxq;fxq=function(o){_fxq(o);if(NET.on&&NET.role==='host')NX.fxOut.push(o);};
// 描画のたびに同期
const _renderN=render;render=function(){_renderN();if(NET.on&&NET.role==='host'){if(G)scheduleSync();else{doSync();}}};
// 手番のはじめに、戻ってきた人を本人に戻す
const _turnStart=turnStart;turnStart=function(p){if(p.rejoin){p.cpu=false;p.offline=false;p.rejoin=false;}return _turnStart(p);};

// ---- ホスト交代 ----
function hostMigrate(){
 const old=NX.hostId,oldSeat=seatOfPeer(old);const peers=new Set([Trystero.selfId,...(NX.room?Object.keys(NX.room.getPeers()):[])]);
 const cand=NX.members.filter(m=>m.peer&&m.peer!==old&&peers.has(m.peer)).sort((a,b)=>a.seat-b.seat)[0];
 if(!cand){_toast('ホストとの接続が切れました');return;}
 NX.hostId=cand.peer;
 if(cand.peer!==Trystero.selfId){_toast(`ホストが抜けたため、${cand.name}が新しいホストになりました`);return;}
 // 自分が新しいホスト
 NET.role='host';NX.members=NX.members.map(m=>m.peer===old?{...m,peer:null,host:false}:m.peer===Trystero.selfId?{...m,host:true}:m);
 NX.members.forEach(m=>{m.token=m.token||(NX.tokens&&NX.tokens[m.seat])||null;});
 const meM=NX.members.find(m=>m.peer===Trystero.selfId);if(meM)meM.token=NX.token;
 NX.hm=null;M=null;renderModal();
 _toast('ホストが抜けたため、あなたが新しいホストになりました');
 if(!NX.started||!G){NX.members=NX.members.filter(m=>m.peer);syncSlotsFromMembers();render();sendLobby();return;}
 if(!NX.fullG){_toast('ゲームの続きを引き継げませんでした');return;}
 {const keep=G.fxQ||[];G=NX.fullG;G.fxQ=keep;NX.fullG=null;}
 if(oldSeat!=null&&G.players[oldSeat]){const p=G.players[oldSeat];p.cpu=true;p.offline=true;log(`${pn(p)}（元ホスト）が抜けたので、CPUが代わりに遊びます`,'bad');}
 G.players.forEach(p=>{const m=NX.members.find(x=>x.seat===p.id);if(!p.cpu&&(!m||!m.peer)){p.cpu=true;p.offline=true;}});
 if(G.over){render();sendLobby();scheduleSync(true);return;}
 const idx=G.cur!=null?Math.max(0,G.order.indexOf(G.cur)):(G.loopAt==='end'?G.order.length:0);
 const phase=G.cur!=null?(G.phase||1):1;
 G.stage=null;G.ui={mode:'idle'};delete G.flash;G.flash={};GID++;
 sendLobby();render();scheduleSync(true);
 gameLoop({idx,phase});}

// ---- ランダムマッチ（共通ロビーで2〜4人） ----
const MATCH={on:false,room:null,peers:{},since:0,timer:0,send:null};
function matchStart(){
 if(!onlineOK()){toast('この環境ではオンライン対戦を使えません');return;}
 MATCH.on=true;MATCH.peers={};MATCH.since=Date.now();const room=Trystero.joinRoom(netConfig(),'lobby-v1');MATCH.room=room;
 const [sW,gW]=room.makeAction('want'),[sGo,gGo]=room.makeAction('go');MATCH.send=sW;
 gW((d,pid)=>{if(!MATCH.on)return;MATCH.peers[pid]={name:String(d&&d.name||'ゲスト').slice(0,8),seen:Date.now(),at:d&&d.at||Date.now()};renderOnlineMaybe();});
 gGo((d,pid)=>{if(!MATCH.on||!d||!Array.isArray(d.members)||!d.members.includes(Trystero.selfId))return;const code=d.code;matchStop();NX.autoStart=null;guestJoin(code);});
 room.onPeerJoin(pid=>sW({name:NX.name,at:MATCH.since},pid));room.onPeerLeave(pid=>{delete MATCH.peers[pid];renderOnlineMaybe();});
 const tick=()=>{if(!MATCH.on)return;sW({name:NX.name,at:MATCH.since});const now=Date.now();Object.keys(MATCH.peers).forEach(k=>{if(now-MATCH.peers[k].seen>9000)delete MATCH.peers[k];});
  const ids=[Trystero.selfId,...Object.keys(MATCH.peers)].sort();const leader=ids[0]===Trystero.selfId;
  if(leader&&ids.length>=2){const oldest=Math.min(...Object.values(MATCH.peers).map(p=>p.seen-0));const ready=ids.length>=4||now-MATCH.since>12000&&now-Math.max(...Object.values(MATCH.peers).map(p=>p.at||now))>4000;
   if(ready){const mem=ids.slice(0,4),code=genCode();sGo({code,members:mem});const want=mem.length;matchStop();NX.autoStart={want,until:Date.now()+15000};SETUP.n=Math.max(2,want);hostCreate(code);return;}}
  renderOnlineMaybe();MATCH.timer=setTimeout(tick,2000);};
 tick();renderOnlineMaybe();}
function matchStop(){MATCH.on=false;clearTimeout(MATCH.timer);try{MATCH.room&&MATCH.room.leave();}catch(_){}MATCH.room=null;MATCH.peers={};}
// ランダムマッチで集まったら自動で開始
setInterval(()=>{const a=NX.autoStart;if(!a||NET.role!=='host'||NX.started)return;if(NX.members.length>=a.want||Date.now()>a.until&&NX.members.length>=2){NX.autoStart=null;SETUP.n=Math.max(2,NX.members.length);syncSlotsFromMembers();hostStartGame();}else if(Date.now()>a.until+15000){NX.autoStart=null;}},1000);

// ---- ゲーム開始（ホスト） ----
function hostStartGame(){
 if(NET.role!=='host')return;syncSlotsFromMembers();
 auInit();WIN_GOLD=SETUP.gold;JEWEL_NEED=SETUP.col;MONO_NEED=SETUP.mono;TREASURE_WIN=SETUP.tr;
 const sl=SETUP.slots.slice(0,SETUP.n).map(s=>({name:s.name,cpu:s.cpu,lvl:s.lvl==null?1:s.lvl}));
 NX.started=true;newGame(sl);sendLobby();render();scheduleSync(true);gameLoop();}

// ---- チャット ----
const CHAT_PRE=['よろしく！','ナイス！','うわぁ…','ありがとう','ちょっと待って','おつかれさま！'];
let CHAT_OPEN=false;
function chatSend(text){text=String(text||'').replace(/\s+/g,' ').trim().slice(0,80);if(!text||!NET.on)return;
 const now=Date.now();NX.chatSent=NX.chatSent.filter(t=>now-t<10000);if(NX.chatSent.length>=5||NX.chatSent.length&&now-NX.chatSent[NX.chatSent.length-1]<1500){toast('少し待ってから送ってください');return;}
 NX.chatSent.push(now);const me=NX.members.find(m=>m.peer===Trystero.selfId);const msg={name:me?me.name:NX.name,seat:me?me.seat:-1,text};netSend('chat',msg);chatAdd(msg,true);}
function chatRecv(d,pid){if(!d||typeof d.text!=='string')return;const m=NX.members.find(x=>x.peer===pid);chatAdd({name:m?m.name:String(d.name||'?').slice(0,8),seat:m?m.seat:-1,text:d.text.slice(0,80)},false);}
function chatAdd(msg,mineMsg){NX.chat.push({...msg,mine:mineMsg,t:Date.now()});if(NX.chat.length>60)NX.chat.shift();
 if(!CHAT_OPEN){const b=document.getElementById('chatbub');if(b){b.innerHTML=`<b style="color:${COLORS[msg.seat]||'#fff'}">${esc(msg.name)}</b> ${esc(msg.text)}`;b.className='show';clearTimeout(b.__t);b.__t=setTimeout(()=>b.className='',3500);}
  NX.unread=(NX.unread||0)+(mineMsg?0:1);}
 renderChat();}
function renderChat(){let el=document.getElementById('chatp');if(!el)return;const btn=document.getElementById('chatbtn');
 if(btn){btn.hidden=!NET.on;btn.querySelector('i').textContent=NX.unread?NX.unread:'';}
 if(!CHAT_OPEN||!NET.on){el.className='';return;}
 el.className='show';el.innerHTML=`<div class="chh"><b>チャット</b><button class="btn sm ghost" data-chat="close">閉じる</button></div>
 <div class="chlog">${NX.chat.map(m=>`<div class="${m.mine?'me':''}"><b style="color:${COLORS[m.seat]||'#ddd'}">${esc(m.name)}</b>${esc(m.text)}</div>`).join('')||'<span class="mut sm">まだメッセージはありません</span>'}</div>
 <div class="chpre">${CHAT_PRE.map(t=>`<button class="btn sm" data-chat="pre" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div>
 <form class="chin" data-chat="form"><input type="text" maxlength="80" placeholder="80文字まで" aria-label="メッセージ"><button class="btn primary sm" type="submit">送る</button></form>`;
 const lg=el.querySelector('.chlog');lg.scrollTop=lg.scrollHeight;}
document.addEventListener('click',e=>{const c=e.target.closest('[data-chat]');if(!c||c.tagName==='FORM')return;e.stopPropagation();
 if(c.dataset.chat==='open'){CHAT_OPEN=!CHAT_OPEN;NX.unread=0;renderChat();}else if(c.dataset.chat==='close'){CHAT_OPEN=false;renderChat();}else if(c.dataset.chat==='pre')chatSend(c.dataset.v);},true);
document.addEventListener('submit',e=>{const f=e.target.closest('[data-chat=form]');if(!f)return;e.preventDefault();const i=f.querySelector('input');chatSend(i.value);i.value='';i.focus();});

// ---- オンライン画面 ----
function renderOnlineMaybe(){if(!G&&PAGE==='online')render();}
function onlineView(){
 const lim=limitedEnv(),ok=onlineOK();const code=QS.get('room')||'';
 if(MATCH.on){const n=1+Object.keys(MATCH.peers).length;return `<div class="card-panel"><div class="prephead t">ランダムマッチ</div><div class="hirebox"><span class="spin"></span><div>対戦相手を探しています…（今 ${n}人）<br><span class="mut sm">2〜4人そろうと自動で始まります</span></div></div><div class="row end"><button class="btn" data-act="match-stop">やめる</button></div></div>`;}
 return `<div class="card-panel"><div class="prephead t">オンライン対戦</div>
 ${lim||!ok||ONLINE_ERR?`<p class="warn">${ONLINE_ERR||'このページ（claude.ai のプレビューやファイルを直接開いた状態など）では通信が制限されているため、オンライン対戦を使えないことがあります。'}公開ページ <a href="${PAGE_URL}" target="_blank" rel="noopener">${PAGE_URL.replace('https://','')}</a> で遊んでください。</p>`:''}
 <div class="lbl">あなたの名前</div><input type="text" id="oname" maxlength="8" value="${esc(myName()||'')}" placeholder="8文字まで" aria-label="あなたの名前">
 <div class="onbtns"><button class="btn primary big" data-act="room-create">部屋を作る</button><button class="btn big" data-act="match-start">ランダムマッチ</button></div>
 <div class="lbl">招待コードで参加</div><div class="row"><input type="text" id="ocode" maxlength="6" value="${esc(code)}" placeholder="例：AB3XQ9" aria-label="招待コード" style="flex:1;text-transform:uppercase"><button class="btn" data-act="room-join">参加する</button></div>
 <p class="mut sm">オンライン対戦では、通信のためにあなたのIPアドレスが対戦相手と中継サーバー（Nostrリレー・STUN）に伝わります。くわしくは<button class="linkbtn" data-act="terms">利用規約・プライバシー</button>。</p>
 <div class="row"><button class="btn ghost" data-act="gohome">ホームに戻る</button></div></div>`;}
function invitePanel(){const host=NET.role==='host',url=inviteURL(NX.code||'');
 const mem=[0,1,2,3].slice(0,Math.max(SETUP.n,NX.members.length)).map(i=>{const m=NX.members.find(x=>x.seat===i);return `<div class="mem" style="--pc:${COLORS[i]}"><span class="pdot"></span><b>${esc(m?m.name:SETUP.slots[i].name)}</b><small>${m&&m.peer===Trystero.selfId?'あなた':m?(m.host?'ホスト':m.peer?'参加中':'切断'):'CPU'}</small></div>`;}).join('');
 return `<div class="card-panel invite"><div class="row" style="align-items:center"><div style="flex:1"><div class="lbl" style="margin:0">招待コード</div><div class="code t">${esc(NX.code||'------')}</div></div><button class="btn sm" data-chat="open" style="position:relative">💬 チャット</button></div>
 ${host?`<div class="row"><button class="btn sm" data-act="invcopy" style="flex:1">招待リンクをコピー</button><button class="btn sm" data-act="invx" style="flex:1">Xで招待</button></div>`:''}
 <div class="mems">${mem}</div>
 <div class="row" style="align-items:center"><span class="lbl" style="margin:0;flex:1">1手の持ち時間</span>${host?`<select data-chg="stlim" aria-label="1手の持ち時間">${[[60,'60秒'],[90,'90秒'],[120,'120秒'],[0,'なし']].map(([v,l])=>`<option value="${v}" ${SETUP.tlim==v?'selected':''}>${l}</option>`).join('')}</select>`:`<b>${SETUP.tlim?SETUP.tlim+'秒':'なし'}</b>`}</div>
 ${host?`<p class="mut sm">招待リンクを送って、友だちが入ったら「ゲーム開始」。空いた席はCPUが入ります。</p>`:`<p class="mut sm">${NX.hostId?'ホストがゲームを始めるのを待っています。準備画面は見るだけで操作できません。':'部屋に接続しています…'}</p>`}</div>`;}

// ---- 画面のつなぎ込み ----
const _renderSetupOn=renderSetup;
renderSetup=function(){
 if(PAGE==='online'&&!NET.on){$('#game').hidden=true;const el=$('#setup');el.hidden=false;if(!el.__bg){el.__bg=1;el.style.backgroundImage=`url(${titleBg()})`;}el.innerHTML=`<div class="inner">${logoHTML().replace('class="logo t"','class="logo t small"')}${onlineView()}</div>`;return;}
 _renderSetupOn();
 if(PAGE==='home'){const hb=document.querySelector('.homebtns');if(hb&&!hb.querySelector('[data-act=online]')){const b=document.createElement('button');b.className='btn big';b.dataset.act='online';b.textContent='オンライン対戦';hb.insertBefore(b,hb.children[1]);}}
 if(PAGE==='prep'&&NET.on){const inner=document.querySelector('#setup .inner');if(!inner)return;const panel=inner.querySelector('.card-panel');
  const wrap=document.createElement('div');wrap.innerHTML=invitePanel();inner.insertBefore(wrap.firstChild,panel);
  // 席：参加者は人間で固定、空き席はCPU
  inner.querySelectorAll('[data-act=scpu]').forEach(b=>{const i=+b.dataset.v;b.disabled=true;b.textContent=NX.members.some(m=>m.seat===i)?'人間':'CPU';});
  inner.querySelectorAll('input[data-chg=sname]').forEach(x=>x.disabled=true);
  inner.querySelectorAll('[data-act=np]').forEach(b=>{if(+b.dataset.v<NX.members.length)b.disabled=true;});
  const startRow=inner.querySelector('[data-act=start]')&&inner.querySelector('[data-act=start]').parentElement;
  if(NET.role==='guest'){panel.querySelectorAll('button,select,input').forEach(x=>x.disabled=true);panel.classList.add('readonly');if(startRow)startRow.innerHTML=`<button class="btn ghost" data-act="online-leave" style="flex:1">部屋を出る</button>`;}
  else if(startRow){startRow.innerHTML=`<button class="btn ghost" data-act="online-leave">部屋を出る</button><button class="btn primary" data-act="start" style="flex:1">ゲーム開始</button>`;}
  if(NET.role==='host')sendLobby();}
 renderChat();
};
const _handleOn=handle;
handle=async function(a,v){
 if(a==='online'){PAGE='online';ONLINE_ERR='';render();probeRelay().then(ok=>{if(!ok){ONLINE_ERR='中継サーバーにつながりませんでした。';renderOnlineMaybe();}});return;}
 if(a==='room-create'||a==='room-join'||a==='match-start'){const n=(document.getElementById('oname')||{}).value;const nm=String(n||'').trim().slice(0,8);if(!nm){toast('名前を入れてください');return;}NX.name=nm;setMyName(nm);
  if(!onlineOK()){toast('この環境ではオンライン対戦を使えません');return;}
  if(a==='room-create'){hostCreate();return;}
  if(a==='match-start'){matchStart();return;}
  const code=String((document.getElementById('ocode')||{}).value||'').trim().toUpperCase();if(!/^[A-Z0-9]{6}$/.test(code)){toast('招待コードは6文字です');return;}guestJoin(code);return;}
 if(a==='match-stop'){matchStop();render();return;}
 if(a==='invcopy'){const u=inviteURL(NX.code);try{await navigator.clipboard.writeText(u);toast('招待リンクをコピーしました');}catch(_){prompt('招待リンク',u);}return;}
 if(a==='invx'){const u=inviteURL(NX.code);window.open(`https://x.com/intent/post?text=${encodeURIComponent('『宝石の降る街』で一緒に遊ぼう！ 招待コード：'+NX.code)}&url=${encodeURIComponent(u)}`,'_blank','noopener');return;}
 if(a==='online-leave'){const ok=await modalAsk({owner:NET.mySeat,title:'部屋を出ますか？',state:{},view:()=>`<p>${NET.role==='host'&&!NX.started?'部屋はなくなり、参加者も退出します。':'この部屋から抜けます。'}</p><div class="row end"><button class="btn" data-mact="no">やめる</button><button class="btn primary" data-mact="yes">部屋を出る</button></div>`,act:(s,x)=>({done:x})});if(ok!=='yes')return;
  netLeave();GID++;PAGE='online';if(G)restartToTitle();else render();return;}
 if(a==='start'&&NET.on){if(NET.role==='host')hostStartGame();return;}
 if(a==='again'&&NET.on){if(NET.role==='host'){GID++;M=null;renderModal();NX.started=false;PAGE='prep';restartToTitle();sendLobby();scheduleSync(true);}else{M=null;renderModal();}return;}
 if(a==='np'&&NET.on&&NET.role==='host'){SETUP.n=Math.max(+v,NX.members.length);syncSlotsFromMembers();render();return;}
 return _handleOn(a,v);};
// メニューの「ホームに戻る」はオンラインなら部屋を抜ける
const _restartToTitle=restartToTitle;restartToTitle=function(){if(NET.on&&PAGE==='home'){netLeave();}return _restartToTitle();};
// 起動時：招待リンクなら参加画面へ
if(QS.get('room')){PAGE='online';}

// ---- 1手の持ち時間（オンライン）：過ぎたらCPUが代わりに1手指す ----
if(SETUP.tlim==null)SETUP.tlim=90;
const TL={key:null,t0:0,warned:false};
function pendingDecision(){
 // 参加者のポップアップ待ち
 for(const s in NX.rm){if(NX.rm[s]&&NX.rm[s].length){const m=NX.rm[s][NX.rm[s].length-1];if(m.owner!=null||G.cur===+s)return {seat:+s,kind:'rm'};}}
 // ホスト自身のゲーム中ポップアップ（持ち帰る宝石など）
 if(M&&M.res&&M.owner===NET.mySeat)return {seat:NET.mySeat,kind:'lm'};
 const p=G.cur!=null?G.players[G.cur]:null;
 if(p&&!p.cpu&&G.ui&&G.ui.resolve&&['mine','sell','shop'].includes(G.ui.mode))return {seat:p.id,kind:'ui'};
 return null;}
function timeoutAct(d){const p=G.players[d.seat];
 // その人の待ち（ポップアップ・手番の選択）をまとめて片づける
 const st=NX.rm[d.seat]||[];while(st.length){const m=st.pop();try{m.res(autoModal(m));}catch(_){}}sendModal(d.seat);
 if(d.seat===NET.mySeat&&M&&M.res){const m=M;M=null;renderModal();try{m.res(autoModal(m));}catch(_){}}
 const u=G.ui;if(G.cur===d.seat&&u&&u.resolve){if(u.mode==='mine')u.resolve(cpuMine(p));else if(u.mode==='sell')u.resolve([0,0,0,0,0]);else if(u.mode==='shop')u.resolve();}
 log(`${pn(p)}の持ち時間が切れたので、CPUが代わりに指しました`,'bad');render();}
setInterval(()=>{
 if(NET.role!=='host'||!NX.room)return;
 const lim=+SETUP.tlim||0;let d=(lim&&G&&!G.over&&NX.started)?pendingDecision():null;
 if(!d){if(TL.key){TL.key=null;NX.timer=null;netSend('tm',{seat:null});tmrPaint();}return;}
 const key=[d.seat,G.round,G.cur,G.phase,d.seat!==G.cur?'off':''].join('|');
 if(key!==TL.key){TL.key=key;TL.t0=Date.now();TL.warned=false;}
 const left=Math.max(0,Math.ceil(lim-(Date.now()-TL.t0)/1000));let warn=false;
 if(left<=15&&!TL.warned){TL.warned=true;warn=true;if(d.seat===NET.mySeat){_toast('持ち時間が残り少なくなっています');_buzz([30,60,30]);}}
 NX.timer={seat:d.seat,left,at:Date.now()};netSend('tm',{seat:d.seat,left,warn});tmrPaint();
 if(left<=0){TL.key=null;timeoutAct(d);}
},1000);
function tmrPaint(){const el=document.getElementById('tmr');if(!el)return;const t=NX.timer;
 if(!NET.on||!t||t.seat==null||!G||G.over){el.className='';return;}
 const left=Math.max(0,t.left-Math.floor((Date.now()-t.at)/1000)),p=G.players[t.seat];if(!p){el.className='';return;}
 el.className='show'+(left<=15?' low':'');el.innerHTML=`<span style="color:${p.color}">${esc(t.seat===NET.mySeat?'あなた':p.name)}</span> の持ち時間 <b>${left}</b>秒`;}
setInterval(tmrPaint,500);
