// ============ データ定義 ============
const GEMS=[
 {n:'ルビー',c:'#e5486b',tc:'#fff'},
 {n:'サファイア',c:'#4a8cf0',tc:'#fff'},
 {n:'エメラルド',c:'#2fbf86',tc:'#fff'},
 {n:'トパーズ',c:'#f0a030',tc:'#2a1600'},
 {n:'ダイヤ',c:'#cfe6ff',tc:'#1a2440'}];
const NG=5, ND=4, DIA=4;                 // 宝石5種（ダイヤはワイルド）・ダイスは4つ
const GEM_TOTAL=12, DIA_TOTAL=5;         // 各宝石の総在庫（ダイヤは5個）
const gemTot=t=>t===DIA?DIA_TOTAL:GEM_TOTAL;
const GEM_CARD_DIST=[[1,5],[2,4],[3,2],[4,1]]; // 宝石カード 各種12枚の内訳 [個数,枚数]
const DIST_TOTAL=12;
const DIA_DIST=[[1,3],[2,1]];                // ダイヤの宝石カード 4枚（売れない）
const cardDist=t=>t===DIA?DIA_DIST.map(([c,q])=>[c,q/4]):GEM_CARD_DIST.map(([c,q])=>[c,q/DIST_TOTAL]);
const dsync=(d=G.dice)=>{d[DIA]=Math.max(d[0],d[1],d[2],d[3]);return d;}; // ダイヤ＝最高値
let WIN_GOLD=25, JEWEL_NEED=10, TREASURE_WIN=3, MONO_NEED=7;
const TR_SHOW=3; let CHEST_PER=[1,0,0,0]; // 宝箱つき宝石カード：各種の×1カードのうち1枚
const HAND_MAX=3, PIECE_MAX=5, SLOT_MAX=3, AFTERSHOCK=12, TAX_PER=3;
const TIMING={before:'事前',pre_reveal:'直前',passive:'常時',alt:'直前（採掘の代わり）',react:'誰かの崩落時'};

const TOOLS={
 pickaxe:{n:'ツルハシ',w:2,price:2,cons:true,t:'pre_reveal',qty:2,d:'選んだマスに宝石カードを追加で1枚置き、2枚まとめて重量判定する。'},
 rope:{n:'軽量ロープ',w:0,price:3,cons:false,t:'pre_reveal',qty:2,d:'このターンの合計重量を −2 する。'},
 survey:{n:'地質調査キット',w:1,price:1,cons:true,t:'before',qty:2,d:'宝石カード山札の一番上を見る。'},
 light:{n:'探索ライト',w:1,price:3,cons:false,t:'before',qty:1,d:'マスを1つ選び、その宝石カードを山札の下へ戻して新しく1枚置く（1ターン1回）。'},
 dynamite:{n:'ダイナマイト',w:2,price:3,cons:true,t:'pre_reveal',qty:2,d:'自分のマス以外のマス1つの地盤・宝石カードを山札の下へ戻す（ラウンド終了まで空きマス）。'},
 tape:{n:'キープアウトテープ',w:1,price:2,cons:true,t:'pre_reveal',qty:1,d:'選んだマスを自分の次の手番まで封鎖する。'},
 brush:{n:'発掘家のハケ',w:1,price:3,cons:false,t:'pre_reveal',qty:2,d:'d4を振り、偶数なら採掘成功時に宝石を +1 個得る。'},
 notice:{n:'怪盗の予告状',w:1,price:4,cons:true,t:'alt',qty:2,d:'採掘の代わりに他プレイヤー1人を指定し、その人の最も高い宝石を1d4個奪う。'},
 memo:{n:'市場操作の密書',w:0,price:2,cons:true,t:'pre_reveal',qty:2,d:'宝石ダイス1つの出目を ±1 する（直後の重量計算にも反映）。'},
 vault:{n:'金庫',w:3,price:4,cons:false,t:'passive',qty:2,d:'手元にある限り、イベントや道具で宝石を奪われない。'},
 lockpick:{n:'ピッキングキット',w:1,price:2,cons:true,t:'alt',qty:1,d:'怪盗の予告状と同時に使い、相手の金庫をこのターンだけ無効化する。'},
 crowbar:{n:'金庫破りのバール',w:2,price:3,cons:true,t:'pre_reveal',qty:1,d:'他プレイヤー1人の金庫を破壊し、その人の宝石を1個奪う。'},
 hook:{n:'強奪フック',w:1,price:3,cons:true,t:'pre_reveal',qty:1,d:'他プレイヤーの金庫を奪って手元へ。自分の採掘マスに重さ +3。'},
 broker:{n:'闇商人の紹介状',w:1,price:3,cons:true,t:'pre_reveal',qty:1,d:'道具山札から好きな1枚を手札に加え、山札をシャッフルする。'},
 junk:{n:'お気に入りのガラクタ',w:1,price:1,cons:true,t:'pre_reveal',qty:2,d:'道具山札の下3枚から1枚を手札に加え、残りは山札の下へ。'},
 magnet:{n:'古びた磁石',w:1,price:2,cons:true,t:'pre_reveal',qty:2,d:'マスに現物の宝石があれば、成功時に同種の宝石を +1 個得る。'},
 lantern:{n:'坑道のランタン',w:0,price:2,cons:true,t:'pre_reveal',qty:2,d:'崩落しても、自分のコマだけは手元に戻る。'},
 bribe:{n:'賄賂の金袋',w:0,price:1,cons:true,t:'pre_reveal',qty:2,d:'金貨2枚を払い、このターンの合計重量を −3 する。'},
 looter:{n:'火事場泥棒',w:1,price:3,cons:true,t:'react',qty:2,d:'誰かの採掘で崩落が起きたとき、プレイヤー1人の手札（無作為）か道具売り場から好きな1枚を盗む。'},
 seize:{n:'差し押さえ状',w:1,price:2,cons:true,t:'pre_reveal',qty:2,d:'他プレイヤー1人の手札から無作為に1枚を、道具山札の下へ戻させる。'},
 apprentice:{n:'手癖の悪い弟子',w:1,price:3,cons:true,t:'pre_reveal',qty:1,d:'他プレイヤー1人の手札から無作為に1枚を奪い、自分の手札に加える。'},
 scope:{n:'相場師の望遠鏡',w:1,price:2,cons:false,t:'pre_reveal',qty:1,d:'宝石ダイスを1つ選ぶ。次のラウンドの振り直しで、そのダイスは1が出ない（2〜4）。'},
};
const TREASURES={
 crown:{n:'古代王の王冠',cost:[1,0,0,3],d:'換金するたび、金貨 +1。'},
 dscale:{n:'地底竜の鱗',cost:[0,1,3,0],d:'自分が採掘するマスの硬度 +1。'},
 compass:{n:'星読みの羅針盤',cost:[0,3,0,1],d:'鉱夫を雇う費用 −1（最低1）。'},
 gpick:{n:'黄金のツルハシ',cost:[3,0,1,0],d:'採掘成功時、持ち帰れる宝石の上限 +1。'},
 hourglass:{n:'賢者の砂時計',cost:[0,2,1,1],d:'道具の価格 −1（最低1）。'},
 amulet:{n:'封印の護符',cost:[2,1,1,0],d:'崩落しても、置いたコマのうち1つは手元に戻る。'},
 chalice:{n:'炎の聖杯',cost:[3,1,0,0],d:'ラウンド開始時、金貨 +1。'},
 pearl:{n:'深海の真珠',cost:[1,3,0,0],d:'道具の所持上限 +1。'},
 fcrown:{n:'森の精の冠',cost:[0,0,3,1],d:'崩落しても、セットした道具は手元に戻る。'},
 mirror:{n:'氷晶の鏡',cost:[0,1,0,3],d:'イベントや道具で宝石を奪われない。'},
 oldmap:{n:'古代の地図',cost:[1,0,2,1],d:'採掘のたび、合計重量 −1。'},
 seal:{n:'王家の印章',cost:[2,1,1,1],d:'換金時、売った宝石の種類数ごとに金貨 +1。'},
};
const lossOf=h=>Math.max(1,Math.floor((h-2)/2));
const GROUND_DEF={
 goldloss:{n:'金貨喪失',k:'t',d:'手番プレイヤーは金貨を失う（硬度4–5:1枚／6–7:2枚／8–9:3枚）。'},
 chaos:{n:'市場の混乱',k:'t',d:'崩落マスの宝石と同種を最も多く持つプレイヤーが1個失う。'},
 gas:{n:'ガス噴出',k:'t',d:'盤上の現物宝石をすべて宝石置き場へ戻す。'},
 crack:{n:'地割れ',k:'t',d:'左右の隣接マスの宝石カードを公開し、硬度を半分（切り上げ）として連鎖崩落判定。'},
 direct:{n:'落盤の直撃',k:'t',d:'崩落させたプレイヤーは次のラウンドの採掘フェイズを行えない。'},
 vein:{n:'鉱脈の露出',k:'t',d:'崩落マスの宝石を1個、手番プレイヤーが獲得する（幸運）。'},
 luck:{n:'不幸中の幸い',k:'t',d:'セットした道具は失われず手元に戻る（幸運）。'},
 blessing:{n:'怪我の功名',k:'t',d:'コマも道具も失わず、崩落したマスの宝石を1個獲得する（幸運）。'},
 toxic:{n:'有害ガスの充満',k:'t',d:'手番プレイヤーの次の手番まで、他のプレイヤーは換金できない。'},
 shift:{n:'地殻変動',k:'t',d:'各マスの宝石カードを1マスずつ右へ移動（右端は左端へ）。'},
 limit:{n:'出力規制',k:'c',d:'1回の換金フェイズで売れる宝石は最大2個。'},
 shallow:{n:'浅層鉱脈',k:'c',d:'すべてのマスの硬度 −1。'},
 deep:{n:'深層岩盤',k:'c',d:'すべてのマスの硬度 +1。'},
 union:{n:'組合の賃料改定',k:'c',d:'鉱夫を雇う際のダイスの出目 +1。'},
 boom:{n:'特需ボーナス',k:'c',d:'換金時、売った宝石の種類数ごとに金貨 +1。'},
};
const GROUND_LIST=[[3,'blessing'],[3,'vein'],[4,'luck'],[4,'goldloss'],[4,'shallow'],[5,'luck'],[5,'goldloss'],[5,'chaos'],[5,'boom'],[6,'blessing'],[6,'goldloss'],[6,'gas'],[6,'shift'],[6,'limit'],[7,'goldloss'],[7,'chaos'],[7,'gas'],[7,'toxic'],[7,'union'],[8,'goldloss'],[8,'crack'],[8,'shift'],[8,'deep'],[8,'limit'],[9,'goldloss'],[9,'chaos'],[9,'vein'],[9,'crack'],[10,'direct'],[10,'toxic'],[10,'gas'],[11,'direct'],[11,'deep']];
const EVENTS={
 thief:{n:'宝石泥棒',qty:1,d:'ラウンド開始時、全員が1d4を振り、ひとつ前の手番のプレイヤーから最も高い宝石をその数だけ盗む（金庫所持者からは盗めない）。'},
 tax:{n:'重税',qty:1,d:`ラウンド開始時、手元の宝石${TAX_PER}個につき金貨1枚を支払う。足りない分は宝石を没収。`},
 fake:{n:'贋作騒動',qty:1,d:'出目が4の宝石ダイスは強制的に1になる。'},
 aftershock:{n:'落盤の余震',qty:1,d:`ラウンド開始時、手元の宝石の合計重量が${AFTERSHOCK}を超えるプレイヤーは最も重い宝石を1個失う。`},
 rush:{n:'採掘ラッシュ',qty:2,d:'このラウンド中、持ち帰れる宝石はコマ1つにつき3個まで。'},
 inflation:{n:'物価高騰',qty:1,d:'このラウンド中、道具の価格 +1。'},
 sale:{n:'バーゲンセール',qty:2,d:'このラウンド中、道具の価格 −1（最低1）。'},
 embargo:{n:'宝石の禁輸措置',qty:1,d:'このラウンド中、誰も換金できない。'},
 strike:{n:'鉱夫ストライキ',qty:2,d:'このラウンド中、マスに置けるコマは1つまで。'},
};
const COLORS=['#f4c65c','#c48bff','#ff8f63','#58e0d0'];
const TOOL_SCORE={looter:3,seize:2,apprentice:3,rope:6,bribe:5,lantern:5,brush:5,vault:3,notice:4,magnet:3,memo:3,scope:0,pickaxe:0,survey:0,light:0,dynamite:0,tape:0,lockpick:0,crowbar:0,hook:0,broker:0,junk:0};

// ============ ユーティリティ ============
const $=s=>document.querySelector(s);
const rnd=n=>Math.floor(Math.random()*n);
const d4=()=>1+rnd(4);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let uid=1, G=null, M=null, SPEED=1, GID=0;
const sleep=ms=>{const id=GID;return new Promise((r,j)=>setTimeout(()=>id===GID?r():j('stale'),ms*SPEED*(typeof ST!=='undefined'&&typeof cpuTurnNow==='function'&&cpuTurnNow()?1/ST.cpu:1)))};

// ============ ゲーム状態 ============
function newGame(slots){
 GID++;
 G={gid:Math.random().toString(36).slice(2,10),players:[],squares:[],dice:[1,1,1,1,1],gemDeck:[],groundDeck:[],toolDeck:[],shop:[null,null,null],slots:[],event:null,eventDeck:[],eventDiscard:[],trDeck:[],trShow:[],round:0,order:[],log:[],scope:new Set(),sellBan:null,over:false,cur:null,ui:{mode:'idle'},flash:{},status:''};
 slots.forEach((s,i)=>G.players.push({id:i,name:s.name,cpu:s.cpu,lvl:s.lvl==null?1:s.lvl,color:COLORS[i],gold:3,gems:[0,0,0,0,0],pieces:3,tools:[],treasures:[],skipRound:-1,vaultOff:false,risk:0.5+Math.random()*0.45,strat:(r=>r<0.2?'collect':r<0.4?'mono':r<0.7?'treasure':'gold')(Math.random()),usedLight:false}));
 DIA_DIST.forEach(([c,q])=>{for(let i=0;i<q;i++)G.gemDeck.push({id:uid++,type:DIA,count:c,chest:false});});
 for(let t=0;t<ND;t++)GEM_CARD_DIST.forEach(([c,q],ci)=>{for(let i=0;i<q;i++)G.gemDeck.push({id:uid++,type:t,count:c,chest:i<CHEST_PER[ci]});});
 for(const k in TREASURES)G.trDeck.push({id:uid++,key:k});shuffle(G.trDeck);
 shuffle(G.gemDeck);
 GROUND_LIST.forEach(([h,k])=>G.groundDeck.push({id:uid++,h,key:k}));shuffle(G.groundDeck);
 for(const k in TOOLS)for(let i=0;i<TOOLS[k].qty;i++)G.toolDeck.push({id:uid++,key:k});shuffle(G.toolDeck);
 for(const k in EVENTS)for(let i=0;i<EVENTS[k].qty;i++)G.eventDeck.push({id:uid++,key:k});shuffle(G.eventDeck);
 // 手番順：ダイスを振って大きい順（同値は振り直し）
 let pool=G.players.map(p=>p.id), rolls={};
 const ranked=[];
 const rankGroup=ids=>{ if(ids.length===1){ranked.push(ids[0]);return;}
  const r={};ids.forEach(id=>{r[id]=1+rnd(6);if(rolls[id]==null)rolls[id]=r[id];});
  const vals=[...new Set(ids.map(id=>r[id]))].sort((a,b)=>b-a);
  vals.forEach(v=>rankGroup(ids.filter(id=>r[id]===v)));};
 rankGroup(pool);
 G.order=ranked;
 log('手番決めのダイス: '+G.players.map(p=>`${pn(p)} ${rolls[p.id]}`).join('、'));
 G.players.forEach(p=>p.tools.push(G.toolDeck.shift()));
 for(let i=0;i<G.players.length+1;i++)G.squares.push({ground:G.groundDeck.shift(),gem:G.gemDeck.shift(),phys:[0,0,0,0,0],blockedBy:null,revealed:false,extra:null});
 refillShop();refillTr();
 for(let i=0;i<ND;i++)G.dice[i]=d4();dsync();
}
function stock(t){let n=gemTot(t);G.players.forEach(p=>n-=p.gems[t]);G.squares.forEach(s=>n-=s.phys[t]);return n;}
const hasSlot=k=>G.slots.filter(c=>c.key===k).length;
const effHard=sq=>Math.max(1,sq.ground.h+hasSlot('deep')-hasSlot('shallow'));
const evIs=k=>!!(G.event&&G.event.key===k);
const hasTr=(p,k)=>p&&p.treasures?p.treasures.filter(c=>c.key===k).length:0;
const curP=()=>G&&G.cur!=null?G.players[G.cur]:null;
const handMax=p=>HAND_MAX+hasTr(p,'pearl');
const gfB=c=>c.count+(c.chest?'c':'');
const trShort=(p,cost)=>cost.reduce((s,n,t)=>s+(t===DIA?0:Math.max(0,n-p.gems[t])),0);
const canDeliver=(p,c)=>!!(c&&trShort(p,TREASURES[c.key].cost)<=p.gems[DIA]);
const guardName=p=>p.tools.some(c=>c.key==='vault')&&!p.vaultOff?'金庫':'氷晶の鏡';
const hasVault=p=>(p.tools.some(c=>c.key==='vault')&&!p.vaultOff)||hasTr(p,'mirror')>0;
const ownsVault=p=>p.tools.some(c=>c.key==='vault');
const toolPrice=(x,pp)=>{const k=typeof x==='object'?x.key:x;let v=TOOLS[k].price-hasTr(pp||curP(),'hourglass');if(evIs('inflation'))v++;if(evIs('sale'))v=Math.max(1,v-1);if(typeof x==='object'){const i=G.shop.indexOf(x);if(i>=0)v-=shopDisc(i);}return Math.max(1,v);};
const shopDisc=i=>G.round>=2?[2,1,0][i]||0:0;
const physW=(sq,dice=G.dice)=>sq.phys.reduce((s,n,t)=>s+n*dice[t],0);
const handW=p=>p.gems.reduce((s,n,t)=>s+n*G.dice[t],0);
const sellBanned=p=>evIs('embargo')||!!(G.sellBan&&G.sellBan.by!==p.id);
const maxPieces=p=>evIs('strike')?Math.min(1,p.pieces):p.pieces;
const capPer=()=>evIs('rush')?3:2;
const sumGems=p=>p.gems.reduce((a,b)=>a+b,0);
const jewelCount=p=>sumGems(p)+p.gems[DIA];               // ジュエラー：ダイヤは2個分
const monoCount=(p,t)=>p.gems[t]+p.gems[DIA];              // 市場独占：ダイヤを足せる
const monoBest=p=>Math.max(...[0,1,2,3].map(t=>monoCount(p,t)));
const monoType=p=>[0,1,2,3].reduce((b,t)=>p.gems[t]>p.gems[b]?t:b,0);
const sqSelectable=(i,p)=>{const s=G.squares[i];return !!(s&&s.ground&&(s.blockedBy==null||s.blockedBy===p.id));};
function bestGemType(pl){let b=-1;for(let t=0;t<NG;t++){if(pl.gems[t]<=0)continue;if(b<0||G.dice[t]>G.dice[b]||(G.dice[t]===G.dice[b]&&pl.gems[t]>pl.gems[b]))b=t;}return b;}
function takeTool(p,id){const i=p.tools.findIndex(c=>c.id===id);return i>=0?p.tools.splice(i,1)[0]:null;}
function takeToolKey(p,k){const i=p.tools.findIndex(c=>c.key===k);return i>=0?p.tools.splice(i,1)[0]:null;}
function refillShop(){const keep=G.shop.filter(Boolean);while(keep.length<3&&G.toolDeck.length)keep.push(G.toolDeck.shift());G.shop=[0,1,2].map(i=>keep[i]||null);}
function shopRotate(){const c=G.shop[0];if(c){G.shop[0]=null;G.toolDeck.push(c);log(`道具売り場：一番左の${TOOLS[c.key].n}は山札へ戻り、残りは左へ。右に新しい道具が並んだ`);fxq({type:'shopout',i:0,key:c.key});}refillShop();}
function refillTr(){const keep=G.trShow.filter(Boolean);while(keep.length<TR_SHOW&&G.trDeck.length)keep.push(G.trDeck.shift());G.trShow=[...Array(TR_SHOW)].map((_,i)=>keep[i]||null);}
function fxq(o){(G.fxQ||(G.fxQ=[])).push(o);}
function log(html,cls=''){G.log.unshift({html,cls});if(G.log.length>250)G.log.pop();}
const pn=p=>`<b style="color:${p.color}">${esc(p.name)}</b>`;
const gn=t=>`<span class="gk" style="--c:${GEMS[t].c}">${GEMS[t].n}</span>`;
const gemChip=(t,n)=>`<span class="gem" title="${GEMS[t].n}">${gimg(t,16)}${n}</span>`;
const coin=n=>`<span class="coin"></span>${n}`;

// ============ 重量計算（プレビュー・CPU共通） ============
function planInfo(plan,pp){
 const P=pp||curP();const sq=G.squares[plan.sq];const dice=[...G.dice];
 let toolW=0,mod=-hasTr(P,'oldmap'),extra=0,pick=false;
 for(const t of plan.tools){const k=t.key;toolW+=TOOLS[k].w;
  if(k==='memo'&&t.opt){dice[t.opt.die]=clamp(dice[t.opt.die]+t.opt.delta,1,4);dsync(dice);}
  if(k==='rope')mod-=2;if(k==='bribe')mod-=3;if(k==='hook')extra+=3;if(k==='pickaxe')pick=true;}
 const pw=physW(sq,dice);
 const fixed=pw+toolW+plan.pieces+extra+mod;
 const add=(m,w,p)=>m.set(w,(m.get(w)||0)+p);
 let dist=new Map();
 if(sq.revealed)add(dist,sq.gem.count*dice[sq.gem.type],1);
 else for(const [c,q] of cardDist(sq.gem.type))add(dist,c*dice[sq.gem.type],q);
 if(pick){const m2=new Map();for(const [w,p] of dist)for(let t=0;t<NG;t++)for(const [c,q] of cardDist(t))add(m2,w+c*dice[t],p*(t===DIA?4:12)/52*q);dist=m2;}
 const H=effHard(sq)+hasTr(P,'dscale');let pc=0,minW=Infinity,maxW=0;
 for(const [w,p] of dist){const tw=Math.max(0,fixed+w);if(tw>H)pc+=p;minW=Math.min(minW,tw);maxW=Math.max(maxW,tw);}
 return {fixed,toolW,mod,extra,dice,H,pc,minW,maxW,physW:pw};
}

// ============ メインループ ============
async function gameLoop(resume){
 try{
  if(!resume){
  log('ゲーム開始！ 手番順: '+G.order.map(i=>pn(G.players[i])).join(' → '),'round');
  }
  let first=resume||null;            // 途中から再開（ホスト交代）: {idx, phase}
  while(!G.over){
   if(!first){G.round++;G.loopAt='start';await roundStart();}
   G.loopAt='turns';
   const si=first?first.idx:0;
   for(let k=si;k<G.order.length;k++){
    const pid=G.order[k],p=G.players[pid];G.cur=pid;const ph=first&&k===si?first.phase:1;
    if(ph<=1){if(typeof autoSave==='function')autoSave(k,1);turnStart(p);
    if(!p.cpu&&G.players.filter(x=>!x.cpu).length>1)log(`${pn(p)}の番です`);
    render();if(typeof turnBanner==='function')await turnBanner(p);
    G.phase=1;await minePhase(p);render();}
    if(ph<=2){G.phase=2;if(typeof autoSave==='function')autoSave(k,2);await sellPhase(p);render();}
    G.phase=3;if(typeof autoSave==='function')autoSave(k,3);await shopPhase(p);refillShop();render();
   }
   first=null;G.cur=null;G.loopAt='end';if(typeof autoSave==='function')autoSave(G.order.length,1);
   await roundEnd();render();
  }
 }catch(e){if(e!=='stale'){console.error(e);if(G){log('エラー: '+esc(e&&e.message||e),'bad');render();}}}
}
function turnStart(p){
 G.squares.forEach(s=>{if(s.blockedBy===p.id)s.blockedBy=null;});
 if(G.sellBan&&G.sellBan.by===p.id)G.sellBan=null;
 G.players.forEach(x=>x.vaultOff=false);
 p.usedLight=false;
}
async function roundStart(){
 G.status=`ラウンド ${G.round} 開始`;log(`── ラウンド ${G.round} ──`,'round');await roundTitle(G.round);
 G.players.forEach(p=>{const n=hasTr(p,'chalice');if(n){p.gold+=n;log(`炎の聖杯: ${pn(p)}は金貨${n}枚を得た`,'good');}});
 if(!G.event)return;
 const k=G.event.key;
 log(`イベント「${EVENTS[k].n}」: ${EVENTS[k].d}`);
 if(k==='thief'){
  const snap=G.players.map(x=>[...x.gems]);const moves=[];
  G.order.forEach((tid,i)=>{const vid=G.order[(i-1+G.order.length)%G.order.length];if(vid===tid)return;const v=G.players[vid];
   if(hasVault(v)){log(`宝石泥棒: ${pn(v)}は${guardName(v)}で守られた`);return;}
   const n=d4();const s=[...snap[vid]];let left=n;const got=[0,0,0,0,0];
   [0,1,2,3,4].sort((a,b)=>G.dice[b]-G.dice[a]).forEach(t=>{const q=Math.min(left,s[t]);got[t]=q;left-=q;});
   moves.push({tid,vid,got,n});});
  moves.forEach(m=>{const v=G.players[m.vid],t=G.players[m.tid];const txt=[];
   m.got.forEach((q,ty)=>{q=Math.min(q,v.gems[ty]);if(q>0){v.gems[ty]-=q;t.gems[ty]+=q;txt.push(gn(ty)+'×'+q);}});
   log(`宝石泥棒: ${pn(t)}（d4=${m.n}）が${pn(v)}から ${txt.join('、')||'何も'} 盗んだ`,txt.length?'bad':'');});
 }
 if(k==='tax'){G.players.forEach(p=>{const owe=Math.floor(sumGems(p)/TAX_PER);if(!owe)return;const pay=Math.min(owe,p.gold);p.gold-=pay;let def=owe-pay;const lost=[];
  while(def>0&&sumGems(p)>0){const t=[0,1,2,3,4].filter(x=>p.gems[x]>0).sort((a,b)=>G.dice[a]-G.dice[b])[0];p.gems[t]--;lost.push(GEMS[t].n);def--;}
  log(`重税: ${pn(p)}は金貨${pay}枚を支払った${lost.length?`（不足分として${lost.join('・')}を没収）`:''}`,'bad');});}
 if(k==='aftershock'){G.players.forEach(p=>{const w=handW(p);if(w>AFTERSHOCK){const t=[0,1,2,3,4].filter(x=>p.gems[x]>0).sort((a,b)=>G.dice[b]-G.dice[a])[0];p.gems[t]--;log(`落盤の余震: ${pn(p)}（重量${w}）は${gn(t)}を1個落とした`,'bad');}});}
 render();await sleep(700);
}
async function roundEnd(){
 G.status=`ラウンド ${G.round} 終了の処理中…`;render();
 {const w=checkWin();if(w){gameOver(w);return;}}
 await bannerShow(`ラウンド ${G.round} 終了`,['空きマスを補充','相場ダイスを振り直し','道具売り場の入れ替え（左を戻して詰める）','道具山札をシャッフル','次のイベントを公開']);
 G.squares.forEach(s=>{if(!s.ground){s.ground=G.groundDeck.shift();s.gem=G.gemDeck.shift();s.revealed=false;s.phys=[0,0,0,0,0];}});
 bannerStep(0);render();await sleep(700);
 for(let i=0;i<ND;i++){let r=d4();if(G.scope.has(i))while(r===1)r=d4();G.dice[i]=r;}dsync();
 G.scope.clear();
 bannerStep(1);await diceFx('相場の変動');
 shopRotate();bannerStep(2);render();await sleep(900);
 shuffle(G.toolDeck);fxq({type:'shuffle'});bannerStep(3);render();await sleep(800);
 if(G.event)G.eventDiscard.push(G.event);
 if(!G.eventDeck.length){G.eventDeck=shuffle(G.eventDiscard);G.eventDiscard=[];}
 G.event=G.eventDeck.shift();bannerStep(4);
 log(`相場が変動: ${GEMS.slice(0,ND).map((g,t)=>gn(t)+G.dice[t]).join(' ')}（${gn(DIA)}の重さ${G.dice[DIA]}）`);
 log(`次ラウンドのイベント「${EVENTS[G.event.key].n}」`);
 if(G.event.key==='fake'){const ch=[];G.dice.slice(0,ND).forEach((v,t)=>{if(v===4){G.dice[t]=1;ch.push(GEMS[t].n);}});dsync();log(`贋作騒動: ${ch.length?ch.join('・')+'のダイスが4→1':'該当なし'}`,ch.length?'bad':'');}
 render();await sleep(900);bannerHide();
 render();await sleep(300);
}
function checkWin(){
 const c=[];
 G.players.forEach(p=>{const mono=[0,1,2,3].filter(t=>monoCount(p,t)>=MONO_NEED).sort((a,b)=>monoCount(p,b)-monoCount(p,a))[0];
  if(mono!=null)c.push({p,rank:3,score:monoCount(p,mono),why:`市場独占（${GEMS[mono].n}${monoCount(p,mono)}個分${p.gems[DIA]?'・ダイヤ込み':''}）`});
  else if(jewelCount(p)>=JEWEL_NEED)c.push({p,rank:2,score:jewelCount(p),why:`ジュエラー（宝石${jewelCount(p)}個分${p.gems[DIA]?'・ダイヤは2個分':''}）`});
  else if(p.treasures.length>=TREASURE_WIN)c.push({p,rank:1.5,score:p.treasures.length,why:`名誉探窟家（お宝${p.treasures.length}つ）`});
  else if(p.gold>=WIN_GOLD)c.push({p,rank:1,score:p.gold,why:`宝石成金（金貨${p.gold}枚）`});});
 if(!c.length)return null;
 c.sort((a,b)=>b.rank-a.rank||b.score-a.score);return c[0];
}
function gameOver(w){
 G.over=true;G.cur=null;G.status='ゲーム終了';G.winner=w;
 log(`${pn(w.p)}の勝利！ ${w.why}`,'good');render();
 if(typeof showResult==='function'){showResult(w);return;}
 modalAsk({title:'ゲーム終了',state:{},view:()=>`<p class="win">${pn(w.p)} の勝利</p><p>${w.why} ・ ${G.round}ラウンド</p>
  <div class="rules"><table><tr><th>プレイヤー</th><th>金貨</th><th>宝石</th><th>お宝</th></tr>${G.players.map(p=>`<tr><td>${pn(p)}</td><td>${p.gold}</td><td>${p.gems.map((n,t)=>gemChip(t,n)).join('')}</td><td>${p.treasures.length}</td></tr>`).join('')}</table></div>
  <div class="row end"><button class="btn" data-mact="close">盤面を見る</button><button class="btn primary" data-mact="again">もう一度遊ぶ</button></div>`,act:(s,a)=>({done:a})})
 .then(a=>{if(a==='again'){GID++;G=null;render();}});
}

// ============ 採掘フェイズ ============
async function minePhase(p){
 if(p.skipRound===G.round){log(`${pn(p)}は落盤の直撃で採掘できない`,'bad');await sleep(500);return;}
 if(p.pieces===0&&!p.tools.some(c=>c.key==='notice')&&p.cpu){log(`${pn(p)}は手元にコマがなく採掘できない`);await sleep(400);return;}
 let act;
 if(p.cpu){G.status=`${p.name}が採掘先を検討中…`;render();await sleep(800);act=cpuMine(p);}
 else act=await new Promise(res=>{G.ui={mode:'mine',sq:null,pieces:1,sel:{},lightArm:null,notice:false,nTarget:null,nPick:false,resolve:res};render();});
 G.ui={mode:'idle'};
 if(act.type==='mine')await execMine(p,act.plan);
 else if(act.type==='notice')await execNotice(p,act.target,act.pick,act.types);
 else log(`${pn(p)}は採掘しなかった`);
 await enforceHand(p);
}
function blast(j){const s=G.squares[j];if(!s||!s.ground)return;G.groundDeck.push(s.ground);G.gemDeck.push(s.gem);s.ground=null;s.gem=null;s.phys=[0,0,0,0,0];s.revealed=false;s.blockedBy=null;}
async function execMine(p,plan){
 const i=plan.sq,sq=G.squares[i];
 p.pieces-=plan.pieces;
 const set=plan.tools.map(t=>({card:takeTool(p,t.id),opt:t.opt||{}})).filter(x=>x.card);
 log(`${pn(p)}がマス${i+1}にコマ${plan.pieces}個を配置${set.length?'（道具: '+set.map(x=>TOOLS[x.card.key].n).join('、')+'）':''}`);
 G.status=`${p.name}がマス${i+1}を採掘中…`;G.ui={mode:'idle',hl:i};render();await sleep(800);
 let mod=-hasTr(p,'oldmap'),extraW=0,lantern=false,brush=false,magnet=false;const extra=[];
 const physBefore=[...sq.phys];
 for(const {card,opt} of set){
  const k=card.key;
  if(k==='memo'){const o=G.dice[opt.die];G.dice[opt.die]=clamp(o+opt.delta,1,4);dsync();log(`市場操作の密書: ${gn(opt.die)}のダイス ${o}→${G.dice[opt.die]}`);}
  else if(k==='scope'){G.scope.add(opt.die);log(`相場師の望遠鏡: 次ラウンド${gn(opt.die)}のダイスは2〜4になる`);}
  else if(k==='dynamite'){if(opt.sq!=null&&opt.sq!==i){blast(opt.sq);log(`ダイナマイト: マス${opt.sq+1}を爆破！`,'bad');}}
  else if(k==='tape'){sq.blockedBy=p.id;log(`キープアウトテープ: マス${i+1}を封鎖`);}
  else if(k==='pickaxe'){const c=G.gemDeck.shift();if(c)extra.push(c);log('ツルハシ: 宝石カードを1枚追加');}
  else if(k==='crowbar'){const tg=G.players[opt.target];if(tg){const vi=tg.tools.findIndex(c=>c.key==='vault');if(vi>=0){G.toolDeck.push(tg.tools.splice(vi,1)[0]);log(`金庫破りのバール: ${pn(tg)}の金庫を破壊`,'bad');}
   const t=hasTr(tg,'mirror')?-2:bestGemType(tg);if(t===-2)log(`${pn(tg)}の氷晶の鏡に阻まれた`);else if(t>=0){tg.gems[t]--;p.gems[t]++;log(`${pn(p)}は${pn(tg)}から${gn(t)}を1個奪った`);}else log(`${pn(tg)}は宝石を持っていなかった`);}}
  else if(k==='hook'){const tg=G.players[opt.target];if(tg){const vi=tg.tools.findIndex(c=>c.key==='vault');if(vi>=0){p.tools.push(tg.tools.splice(vi,1)[0]);extraW+=3;log(`強奪フック: ${pn(tg)}の金庫を奪った（重さ+3）`,'bad');}}}
  else if(k==='seize'){const tg=G.players[opt.target];if(tg&&tg.tools.length){const c=tg.tools.splice(rnd(tg.tools.length),1)[0];G.toolDeck.push(c);log(`差し押さえ状: ${pn(tg)}の${TOOLS[c.key].n}を道具山札の下へ`,'bad');fxq({type:'toolmove',from:tg.id,to:null,key:c.key});}}
  else if(k==='apprentice'){const tg=G.players[opt.target];if(tg&&tg.tools.length){const c=tg.tools.splice(rnd(tg.tools.length),1)[0];p.tools.push(c);log(`手癖の悪い弟子: ${pn(tg)}から道具を1枚奪った${p.cpu||(typeof NET!=='undefined'&&NET.on)?'':'（'+TOOLS[c.key].n+'）'}`,'bad');fxq({type:'toolmove',from:tg.id,to:p.id,key:c.key});}}
  else if(k==='broker')await brokerPick(p);
  else if(k==='junk')await junkPick(p);
  else if(k==='rope')mod-=2;
  else if(k==='bribe'){if(p.gold>=2){p.gold-=2;mod-=3;log('賄賂の金袋: 金貨2枚を払い重量−3');}}
  else if(k==='brush'){const r=d4();brush=r%2===0;log(`発掘家のハケ: d4=${r}${brush?' → 成功時+1個':' → 効果なし'}`);}
  else if(k==='magnet')magnet=true;
  else if(k==='lantern')lantern=true;
 }
 const toolW=set.reduce((s,x)=>s+TOOLS[x.card.key].w,0);
 const cards=[sq.gem,...extra];
 const cardW=cards.reduce((s,c)=>s+c.count*G.dice[c.type],0);
 const pw=physW(sq);
 const total=Math.max(0,cardW+pw+toolW+plan.pieces+extraW+mod);
 const H=effHard(sq)+hasTr(p,'dscale');const col=total>H;
 sq.revealed=true;sq.extra=extra;
 G.flash[i]={cls:col?'bad':'good',text:`重量 ${total} ${col?'＞':'≦'} 硬度 ${H}　${col?'崩落！':'成功！'}`};
 log(`公開: ${cards.map(c=>gn(c.type)+'×'+c.count).join(' ＋ ')} → 合計重量 ${total}（カード${cardW}＋現物${pw}＋道具${toolW}＋コマ${plan.pieces}${extraW?'＋フック'+extraW:''}${mod?' '+mod:''}）／ 硬度 ${H}${hasTr(p,'dscale')?'（鱗＋'+hasTr(p,'dscale')+'）':''}`,col?'bad':'good');
 render();await sleep(1500);
 delete G.flash[i];sq.extra=null;
 if(col)await collapse(p,i,plan,set,cards,lantern);
 else await success(p,i,plan,set,cards,physBefore,brush,magnet);
 G.ui={mode:'idle'};render();
}
async function collapse(p,i,plan,set,cards,lantern){
 const sq=G.squares[i],g=sq.ground,def=GROUND_DEF[g.key],ctype=sq.gem.type;
 log(`崩落！ 地盤カード「${def.n}」（硬度${g.h}・${def.k==='c'?'恒常':'一過性'}）`,'bad');
 const keepAll=g.key==='blessing',keepTools=keepAll||g.key==='luck'||hasTr(p,'fcrown')>0;
 if(lantern||keepAll){p.pieces+=plan.pieces;log(keepAll?'怪我の功名: コマは無事に戻った':'坑道のランタン: コマは無事に戻った','good');}
 else if(hasTr(p,'amulet')){p.pieces+=1;log(`封印の護符: コマ1つが手元に戻った${plan.pieces>1?`（残り${plan.pieces-1}個は鉱夫置き場へ）`:''}`,'good');}
 else log(`${pn(p)}のコマ${plan.pieces}個が鉱夫置き場へ`,'bad');
 if(keepTools){set.forEach(x=>p.tools.push(x.card));if(set.length)log(`${(g.key==='luck'||keepAll)?def.n:'森の精の冠'}: セットした道具は手元に戻った`,'good');}
 else set.forEach(x=>G.toolDeck.push(x.card));
 cards.forEach(c=>G.gemDeck.push(c));
 sq.phys=[0,0,0,0,0];
 if(def.k==='c'){if(G.slots.length>=SLOT_MAX){const old=G.slots.shift();G.groundDeck.push(old);log(`恒常効果「${GROUND_DEF[old.key].n}」が押し出された`);}G.slots.push(g);log(`恒常効果「${def.n}」が発動中: ${def.d}`);}
 else G.groundDeck.push(g);
 sq.ground=G.groundDeck.shift();sq.gem=G.gemDeck.shift();sq.revealed=false;
 if(def.k==='t')await groundEffect(p,g,i,ctype);
 await looterReact(p);
}
async function groundEffect(p,g,i,ctype){
 switch(g.key){
  case 'goldloss':{const n=Math.min(p.gold,lossOf(g.h));p.gold-=n;log(`金貨喪失: ${pn(p)}は金貨${n}枚を失った`,'bad');break;}
  case 'chaos':{const mx=Math.max(...G.players.map(x=>x.gems[ctype]));if(mx>0)G.players.filter(x=>x.gems[ctype]===mx).forEach(x=>{x.gems[ctype]--;log(`市場の混乱: ${pn(x)}は${gn(ctype)}を1個失った`,'bad');});else log('市場の混乱: 対象者なし');break;}
  case 'gas':G.squares.forEach(s=>s.phys=[0,0,0,0,0]);log('ガス噴出: 盤上の現物宝石がすべて宝石置き場へ','bad');break;
  case 'crack':for(const j of [i-1,i+1]){const s=G.squares[j];if(!s||!s.ground)continue;const w=s.gem.count*G.dice[s.gem.type]+physW(s);const hh=Math.ceil(effHard(s)/2);
    if(w>hh){log(`地割れ: マス${j+1}が連鎖崩落（重量${w}＞${hh}）`,'bad');G.groundDeck.push(s.ground);G.gemDeck.push(s.gem);s.phys=[0,0,0,0,0];s.ground=G.groundDeck.shift();s.gem=G.gemDeck.shift();s.revealed=false;}
    else{s.revealed=true;log(`地割れ: マス${j+1}は耐えた（重量${w}≦${hh}）。宝石カードは公開されたまま`);}}break;
  case 'direct':p.skipRound=G.round+1;log(`落盤の直撃: ${pn(p)}は次ラウンドの採掘フェイズを行えない`,'bad');break;
  case 'blessing':if(stock(ctype)>0){p.gems[ctype]++;log(`怪我の功名: ${pn(p)}は${gn(ctype)}を1個獲得！`,'good');}break;
  case 'vein':if(stock(ctype)>0){p.gems[ctype]++;log(`鉱脈の露出: ${pn(p)}は${gn(ctype)}を1個獲得！`,'good');}break;
  case 'toxic':G.sellBan={by:p.id};log(`有害ガスの充満: ${pn(p)}の次の手番まで、他のプレイヤーは換金できない`,'bad');break;
  case 'shift':{const idx=G.squares.map((s,k)=>s.ground?k:-1).filter(k=>k>=0);const gs=idx.map(k=>[G.squares[k].gem,G.squares[k].revealed]);
    idx.forEach((k,n)=>{const src=gs[(n-1+gs.length)%gs.length];G.squares[k].gem=src[0];G.squares[k].revealed=src[1];});log('地殻変動: 宝石カードが1マスずつ右へ移動');break;}
 }
}
async function success(p,i,plan,set,cards,physBefore,brush,magnet){
 const sq=G.squares[i],cap=plan.pieces*capPer();
 const cardAvail=[0,0,0,0,0];cards.forEach(c=>cardAvail[c.type]+=c.count);
 const avail=cardAvail.map((n,t)=>Math.min(n,stock(t))+sq.phys[t]);
 const take=await chooseTake(p,avail,cap+hasTr(p,'gpick'),hasTr(p,'gpick'));
 const got=[];
 take.forEach((n,t)=>{if(!n)return;const fp=Math.min(n,sq.phys[t]);sq.phys[t]-=fp;cardAvail[t]-=(n-fp);p.gems[t]+=n;got.push(gn(t)+'×'+n);});
 log(`採掘成功！ ${pn(p)}は ${got.join('、')||'何も'} を持ち帰った`,'good');
 const mt=cards[0].type;
 if(brush&&stock(mt)>0){p.gems[mt]++;log(`発掘家のハケ: ${gn(mt)}＋1`,'good');}
 if(magnet){const t=[0,1,2,3,4].filter(x=>physBefore[x]>0&&stock(x)>0).sort((a,b)=>G.dice[b]-G.dice[a])[0];if(t!==undefined){p.gems[t]++;log(`古びた磁石: ${gn(t)}＋1`,'good');}else log('古びた磁石: 効果なし');}
 if(cards.some(c=>c.chest))await chestOpen(p);
 p.pieces+=plan.pieces;
 set.forEach(x=>{if(TOOLS[x.card.key].cons)G.toolDeck.push(x.card);else p.tools.push(x.card);});
 const left=[];
 cardAvail.forEach((n,t)=>{const q=Math.min(n,stock(t));if(q>0){sq.phys[t]+=q;left.push(gn(t)+'×'+q);}});
 if(left.length)log(`残った宝石 ${left.join('、')} がマス${i+1}に置かれた`);
 cards.forEach(c=>G.gemDeck.push(c));sq.gem=G.gemDeck.shift();sq.revealed=false;
}
async function chooseTake(p,avail,cap,bonus=0){
 const tot=avail.reduce((a,b)=>a+b,0);
 if(tot<=cap)return [...avail];
 const greedy=[0,0,0,0,0];let left=cap;
 [0,1,2,3,4].sort((a,b)=>G.dice[b]-G.dice[a]).forEach(t=>{const q=Math.min(left,avail[t]);greedy[t]=q;left-=q;});
 if(p.cpu)return greedy;
 return modalAsk({owner:p.id,title:'持ち帰る宝石を選ぶ',state:{take:greedy},view:s=>{const sum=s.take.reduce((a,b)=>a+b,0);
  return `<p>持ち帰り上限 <b>${cap}</b>個（コマ${(cap-bonus)/capPer()}個 × ${capPer()}${bonus?'＋黄金のツルハシ'+bonus:''}）・選択中 <b>${sum}</b>個。残りはマス上に現物として置かれます。</p>
  ${avail.map((a,t)=>a?`<div class="sellrow"><span>${gemChip(t,'')}${GEMS[t].n}　<span class="mut sm">${t===DIA?`売れない・重さ${G.dice[t]}`:`1個=${G.dice[t]}金貨`}</span></span><button class="btn sm" data-mact="dec" data-v="${t}" ${s.take[t]<=0?'disabled':''}>−</button><b>${s.take[t]} / ${a}</b><button class="btn sm" data-mact="inc" data-v="${t}" ${s.take[t]>=a||sum>=cap?'disabled':''}>＋</button></div>`:'').join('')}
  <div class="row end"><button class="btn primary" data-mact="ok">決定</button></div>`;},
  act:(s,a,v)=>{const sum=s.take.reduce((x,y)=>x+y,0);if(a==='inc'&&sum<cap&&s.take[v]<avail[v])s.take[v]++;if(a==='dec'&&s.take[v]>0)s.take[v]--;if(a==='ok')return {done:s.take};return null;}});
}
async function execNotice(p,targetId,usePick,types){
 const tg=G.players[targetId];
 const nc=takeToolKey(p,'notice');if(nc)G.toolDeck.push(nc);
 log(`${pn(p)}は採掘の代わりに怪盗の予告状を${pn(tg)}へ送った`);
 if(usePick){const lc=takeToolKey(p,'lockpick');if(lc){G.toolDeck.push(lc);tg.vaultOff=true;log('ピッキングキット: 金庫を無効化');}}
 G.status=`${p.name}が盗みを働いている…`;render();await sleep(800);
 if(hasVault(tg)){log(`${pn(tg)}の${guardName(tg)}に阻まれた`);return;}
 const pool=((types&&types.length)?types:[bestGemType(tg)]).filter(t=>t>=0&&tg.gems[t]>0).sort((a,b)=>G.dice[b]-G.dice[a]);
 if(!pool.length){log(`${pn(tg)}は宝石を持っていなかった`);return;}
 const n=d4();let left=n;const got=[],moved=[0,0,0,0,0];
 for(const t of pool){const q=Math.min(left,tg.gems[t]);if(q>0){tg.gems[t]-=q;p.gems[t]+=q;left-=q;moved[t]=q;got.push(gn(t)+'×'+q);}}
 fxq({type:'steal',from:tg.id,to:p.id,arr:moved});
 log(`怪盗: d4=${n} → ${pn(tg)}から ${got.join('、')} を奪った`,'good');
}
async function looterReact(victim){
 for(const pid of G.order){const q=G.players[pid];if(q===victim)continue;const lc=q.tools.find(c=>c.key==='looter');if(!lc)continue;
  const opts=[];G.shop.forEach((c,i)=>{if(c)opts.push({kind:'shop',i,key:c.key});});G.players.forEach(o=>{if(o!==q&&o.tools.filter(c=>c.id!==lc.id).length)opts.push({kind:'player',pid:o.id});});
  if(!opts.length)continue;let ch;
  if(q.cpu){const sh=opts.filter(o=>o.kind==='shop').sort((a,b)=>toolScore(q,b.key)-toolScore(q,a.key))[0];const pl=opts.filter(o=>o.kind==='player').sort((a,b)=>G.players[b.pid].tools.length-G.players[a.pid].tools.length)[0];ch=sh&&toolScore(q,sh.key)>=3?sh:(pl||sh);}
  else ch=await modalAsk({owner:q.id,title:'火事場泥棒を使いますか？',state:{},view:()=>`<p>崩落の混乱に乗じて、道具を1枚盗めます。</p><div class="lbl mut sm">道具売り場から選ぶ</div><div class="picks">${opts.filter(o=>o.kind==='shop').map(o=>`<button type="button" data-mact="shop" data-v="${o.i}"><img src="${artU('tool',o.key)}" alt="${TOOLS[o.key].n}"></button>`).join('')||'<span class="mut sm">なし</span>'}</div><div class="lbl mut sm">プレイヤーの手札から無作為に1枚</div><div class="row">${opts.filter(o=>o.kind==='player').map(o=>`<button class="btn" data-mact="pl" data-v="${o.pid}">${esc(G.players[o.pid].name)}（${G.players[o.pid].tools.length}枚）</button>`).join('')}</div><div class="row end"><button class="btn ghost" data-mact="no">使わない</button></div>`,act:(s,a,v)=>a==='no'?{done:null}:a==='shop'?{done:{kind:'shop',i:+v}}:a==='pl'?{done:{kind:'player',pid:+v}}:null});
  if(!ch)continue;
  q.tools.splice(q.tools.indexOf(lc),1);G.toolDeck.push(lc);
  if(ch.kind==='shop'){const c=G.shop[ch.i];if(!c)continue;G.shop[ch.i]=null;refillShop();q.tools.push(c);log(`火事場泥棒: ${pn(q)}が売り場から${TOOLS[c.key].n}を盗んだ`,'bad');fxq({type:'buy',pid:q.id,key:c.key,i:ch.i});}
  else{const o=G.players[ch.pid];const c=o.tools.splice(rnd(o.tools.length),1)[0];q.tools.push(c);log(`火事場泥棒: ${pn(q)}が${pn(o)}の道具を1枚盗んだ`,'bad');fxq({type:'toolmove',from:o.id,to:q.id,key:c.key});}
  render();await showPlay('tool','looter',null,`${esc(q.name)}の火事場泥棒`,1200);
  await enforceHand(q);}
}
async function enforceHand(p){
 while(p.tools.length>handMax(p)){
  let idx;
  if(p.cpu){let mn=1e9;p.tools.forEach((c,k)=>{const s=toolScore(p,c.key);if(s<mn){mn=s;idx=k;}});}
  else idx=await modalAsk({owner:p.id,title:`道具の所持上限（${handMax(p)}枚）を超えました`,state:{},view:()=>`<p>道具山札の下へ戻す道具を1枚選んでください。</p><div class="picks">${p.tools.map((c,k)=>toolCardHTML(c,`data-mact="pick" data-v="${k}"`)).join('')}</div>`,act:(s,a,v)=>a==='pick'?{done:+v}:null});
  const c=p.tools.splice(idx,1)[0];G.toolDeck.push(c);log(`${pn(p)}は${TOOLS[c.key].n}を道具山札の下へ戻した`);
 }
}
async function brokerPick(p){
 if(!G.toolDeck.length)return;
 const keys=[...new Set(G.toolDeck.map(c=>c.key))];let k;
 if(p.cpu)k=keys.sort((a,b)=>toolScore(p,b)-toolScore(p,a))[0];
 else k=await modalAsk({owner:p.id,title:'闇商人の紹介状：山札から1枚選ぶ',state:{},view:()=>`<div class="picks">${keys.map(x=>toolCardHTML({key:x},`data-mact="pick" data-v="${x}"`,G.toolDeck.filter(c=>c.key===x).length)).join('')}</div>`,act:(s,a,v)=>a==='pick'?{done:v}:null});
 const ix=G.toolDeck.findIndex(c=>c.key===k);p.tools.push(G.toolDeck.splice(ix,1)[0]);shuffle(G.toolDeck);
 log(`${pn(p)}は闇商人から道具を1枚手に入れた`);
}
async function junkPick(p){
 if(!G.toolDeck.length)return;
 const n=Math.min(3,G.toolDeck.length),bottom=G.toolDeck.slice(-n);let idx;
 if(p.cpu){let b=-1;bottom.forEach((c,k)=>{const s=toolScore(p,c.key);if(idx==null||s>b){b=s;idx=k;}});}
 else idx=await modalAsk({owner:p.id,title:'お気に入りのガラクタ：下3枚から1枚選ぶ',state:{},view:()=>`<div class="picks">${bottom.map((c,k)=>toolCardHTML(c,`data-mact="pick" data-v="${k}"`)).join('')}</div>`,act:(s,a,v)=>a==='pick'?{done:+v}:null});
 const c=bottom[idx];G.toolDeck.splice(G.toolDeck.indexOf(c),1);p.tools.push(c);
 log(`${pn(p)}はガラクタの山から道具を1枚拾った`);
}
async function useSurvey(p,id){
 const c=takeTool(p,id);if(!c)return;G.toolDeck.push(c);const top=G.gemDeck[0];
 log(`${pn(p)}は地質調査キットで宝石山札を覗いた`);
 await modalAsk({owner:p.id,title:'地質調査キット',state:{},view:()=>`<p>宝石カード山札の一番上:</p><div class="biggem" style="--c:${GEMS[top.type].c};color:${GEMS[top.type].tc}">${GEMS[top.type].n} × ${top.count}</div><p class="mut sm">次の補充・入れ替え・ツルハシで出てくるカードです。</p><div class="row end"><button class="btn primary" data-mact="ok">閉じる</button></div>`,act:()=>({done:1})});
}
function useLight(p,i){const s=G.squares[i];if(!s||!s.ground)return;G.gemDeck.push(s.gem);s.gem=G.gemDeck.shift();s.revealed=false;p.usedLight=true;log(`${pn(p)}は探索ライトでマス${i+1}の宝石カードを入れ替えた`);}

// ============ 換金・買い物 ============
function execSell(p,arr){
 let gold=0,types=0;const txt=[];
 arr.forEach((q,t)=>{if(t===DIA)return;q=Math.min(q,p.gems[t]);if(q>0){p.gems[t]-=q;gold+=q*G.dice[t];types++;txt.push(gn(t)+'×'+q);}});
 const boom=types*hasSlot('boom'),seal=types*hasTr(p,'seal'),crown=types?hasTr(p,'crown'):0,bonus=boom+seal+crown;p.gold+=gold+bonus;fxq({type:'sell',pid:p.id,arr:[...arr]});
 log(`${pn(p)}は ${txt.join('、')} を売って金貨${gold}枚${boom?`（＋特需${boom}）`:''}${seal?`（＋印章${seal}）`:''}${crown?`（＋王冠${crown}）`:''}`);
}
async function sellPhase(p){
 if(p.cpu){await cpuDeliver(p);if(sellBanned(p)){if(sumGems(p))log(`${pn(p)}は換金できない`);return;}G.status=`${p.name}が換金中…`;render();await sleep(500);cpuSell(p);return;}
 if(!sumGems(p))return;
 const arr=await new Promise(res=>{G.ui={mode:'sell',sell:[0,0,0,0,0],resolve:res};render();});
 G.ui={mode:'idle'};
 if(!sellBanned(p)&&arr.some(n=>n>0))execSell(p,arr);
}
async function execDeliver(p,i){
 const c=G.trShow[i];if(!canDeliver(p,c))return false;const cost=TREASURES[c.key].cost;
 const paid=[0,0,0,0,0];cost.forEach((n,t)=>{const q=Math.min(n,p.gems[t]);p.gems[t]-=q;paid[t]+=q;paid[DIA]+=n-q;});p.gems[DIA]-=paid[DIA];G.trShow[i]=null;p.treasures.push(c);refillTr();
 fxq({type:'treasure',pid:p.id,key:c.key,i,arr:[...paid]});
 log(`${pn(p)}は ${paid.map((n,t)=>n?gn(t)+'×'+n:'').filter(Boolean).join('、')} を納品し、お宝「${TREASURES[c.key].n}」を獲得（${p.treasures.length}/${TREASURE_WIN}）`,'good');
 render();await showPlay('trf',c.key,null,`${esc(p.name)}がお宝を獲得（${p.treasures.length}/${TREASURE_WIN}）`,1500);return true;}
async function chestOpen(p){
 const c=G.trDeck.shift();if(!c){log('宝箱を見つけた…が、お宝の山札は空だった');return;}
 p.treasures.push(c);fxq({type:'treasure',pid:p.id,key:c.key,i:-1});
 log(`宝箱を発見！ ${pn(p)}はお宝「${TREASURES[c.key].n}」を手に入れた（${p.treasures.length}/${TREASURE_WIN}）`,'good');
 render();await showPlay('trf',c.key,null,`宝箱から出たお宝（${p.treasures.length}/${TREASURE_WIN}）`,1600);}
function hireRoll(p){const r=d4(),u=hasSlot('union'),c=hasTr(p||curP(),'compass');return {r,u,c,cost:Math.max(1,r+u-c)};}
function hireConfirm(p,h){p.gold-=h.cost;p.pieces++;log(`${pn(p)}は鉱夫を雇った（d4=${h.r}${h.u?'＋'+h.u:''}${h.c?'−'+h.c:''} → 金貨${h.cost}枚）`);fxq({type:'hire',pid:p.id});}
function execHire(p){
 if(p.pieces>=PIECE_MAX)return;
 const r=d4(),u=hasSlot('union'),cost=r+u;
 if(p.gold>=cost){p.gold-=cost;p.pieces++;log(`${pn(p)}は鉱夫を雇った（d4=${r}${u?'＋'+u:''} → 金貨${cost}枚）`);}
 else log(`${pn(p)}は鉱夫を雇えなかった（d4=${r}${u?'＋'+u:''} → 金貨${cost}枚が必要）`);
}
async function execBuy(p,idx){
 const c=G.shop[idx];if(!c)return;const pr=toolPrice(c);if(p.gold<pr)return;
 p.gold-=pr;p.tools.push(c);G.shop[idx]=null;fxq({type:'buy',pid:p.id,key:c.key,i:idx});log(`${pn(p)}は${TOOLS[c.key].n}を金貨${pr}枚で購入`);
 refillShop();await enforceHand(p);
}
async function shopPhase(p){
 if(p.cpu){G.status=`${p.name}が買い物中…`;render();await sleep(600);await cpuShop(p);return;}
 await new Promise(res=>{G.ui={mode:'shop',hired:false,resolve:res};render();});
 G.ui={mode:'idle'};
}

// ============ CPU ============
function toolScore(p,k){
 let s=TOOL_SCORE[k]??0;
 if(k==='vault')s=ownsVault(p)&&p.tools.filter(c=>c.key==='vault').length>0?(p.tools.filter(c=>c.key==='vault').length>1?0:3):(sumGems(p)>=5?7:3);
 if(k==='lockpick')s=p.tools.some(c=>c.key==='notice')?3:0;
 return s;
}
function cpuEval(p,plan){
 const sq=G.squares[plan.sq],info=planInfo(plan,p),t=sq.gem.type,v=info.dice[t],dv=trKeen(p)?3:1.5,gvv=tt=>tt===DIA?dv:info.dice[tt];
 const cap=plan.pieces*capPer()+hasTr(p,'gpick'),keys=plan.tools.map(x=>x.key),H=info.H;
 let toolCost=0;plan.tools.forEach(x=>{if(TOOLS[x.key].cons)toolCost+=TOOLS[x.key].price*0.6;});if(keys.includes('bribe'))toolCost+=2;
 const counts=sq.revealed?[[sq.gem.count,1]]:cardDist(sq.gem.type);
 const physVals=[];sq.phys.forEach((n,tt)=>{for(let k=0;k<n;k++)physVals.push(gvv(tt));});
 const st=stock(t);
 const groundPen=H>=11?5:lossOf(H)*0.8+0.5;
 const lose=(keys.includes('lantern')?0:Math.max(0,plan.pieces-hasTr(p,'amulet'))*2.8)+plan.tools.reduce((s,x)=>s+TOOLS[x.key].price*0.6,0)+(keys.includes('bribe')?2:0)+groundPen;
 let ev=0;
 for(const [c,pr] of counts){
  const total=Math.max(0,info.fixed+c*v);
  if(total>H)ev-=pr*lose*p.risk;
  else{const vals=[...physVals,...Array(Math.min(c,st)).fill(gvv(t))].sort((a,b)=>b-a).slice(0,cap);
   let g=vals.reduce((s,x)=>s+x,0);
   if(keys.includes("brush"))g+=0.5*gvv(t);
   if(p.strat==='collect')g+=Math.min(cap,c+physVals.length)*1.2;
   if(p.strat==='mono'&&(t===monoType(p)||t===DIA))g+=Math.min(cap,c)*(sumGems(p)?2:1.2);
   if(sq.revealed&&sq.gem.chest&&G.trDeck.length)g+=trKeen(p)?7:4;
   {const tg=trKeen(p)?trTarget(p):null;if(tg&&tg.cost[t]>p.gems[t])g+=1.5;}
   if(keys.includes('magnet')&&physVals.length)g+=Math.max(...physVals);
   ev+=pr*(g-toolCost);}
 }
 return ev;
}
// 勝利への近さ（0〜1）：つよいCPUがトップを狙うのに使う
function progressOf(o){return Math.max(o.gold/WIN_GOLD,o.treasures.length/TREASURE_WIN,jewelCount(o)/JEWEL_NEED,monoBest(o)/MONO_NEED);}
const cpuNoise=p=>[2.2,0.3,0.05][p.lvl==null?1:p.lvl];
function hardAdapt(p){ // つよいCPU：その時いちばん近い勝ち方に切り替える
 p.risk=0.9;const sc={gold:p.gold/WIN_GOLD,treasure:(p.treasures.length+0.4*(trTarget(p)&&trTarget(p).miss<=1?1:0))/TREASURE_WIN,collect:jewelCount(p)/JEWEL_NEED*0.9,mono:monoBest(p)/MONO_NEED*0.9};
 if(G.round>=2)p.strat=Object.entries(sc).sort((a,b)=>b[1]-a[1])[0][0];}
function cpuMine(p){
 if(p.lvl===2)hardAdapt(p);
 const maxK=maxPieces(p);let best={ev:0.25,act:{type:'skip'}};
 if(maxK>0){
  const uniq={};p.tools.forEach(c=>{if(['rope','bribe','lantern','brush','magnet','memo'].includes(c.key)&&!uniq[c.key])uniq[c.key]=c;});
  if(p.gold<2)delete uniq.bribe;
  const tl=Object.values(uniq);
  G.squares.forEach((s,i)=>{if(!sqSelectable(i,p))return;
   for(let k=1;k<=maxK;k++)for(let m=0;m<(1<<tl.length);m++){
    const tools=tl.filter((_,b)=>m>>b&1);if(tools.length>k)continue;
    if(tools.some(c=>c.key==='memo')&&G.dice[s.gem.type]<=1)continue;
    const plan={sq:i,pieces:k,tools:tools.map(c=>({id:c.id,key:c.key,opt:c.key==='memo'?{die:s.gem.type,delta:-1}:{}}))};
    const ev=cpuEval(p,plan)+Math.random()*cpuNoise(p);
    if(ev>best.ev)best={ev,act:{type:'mine',plan}};
   }});
 }
 if(p.tools.some(c=>c.key==='notice')){const pick=p.tools.some(c=>c.key==='lockpick');
  G.players.forEach(o=>{if(o.id===p.id)return;const vault=hasVault(o);if(vault&&!pick)return;const t=bestGemType(o);if(t<0)return;
   let e=0;for(let r=1;r<=4;r++)e+=Math.min(r,o.gems[t])/4;let ev=e*G.dice[t]-2;if(p.lvl===2)ev+=progressOf(o)>=0.75?2.5:0;if(p.lvl===0&&Math.random()<0.6)return;
   if(ev>best.ev)best={ev,act:{type:'notice',target:o.id,pick:vault}};});}
 if(best.act.type==='mine'&&!(p.lvl===0&&Math.random()<0.6)){const pl=best.act.plan;const lead=G.players.filter(o=>o.id!==p.id&&o.tools.length).sort((a,b)=>p.lvl===2?progressOf(b)-progressOf(a)||b.tools.length-a.tools.length:b.tools.length-a.tools.length)[0];
  if(lead)for(const k of ['apprentice','seize']){const c=p.tools.find(x=>x.key===k);if(c&&pl.tools.length<pl.pieces&&!pl.tools.some(x=>x.id===c.id)){const t2={...pl,tools:[...pl.tools,{id:c.id,key:k,opt:{target:lead.id}}]};if(cpuEval(p,t2)>0.2)best.act.plan=t2;}}}
 return best.act;
}
function trTarget(p){let best=null,bm=1e9;G.trShow.forEach((c,i)=>{if(!c)return;const cost=TREASURES[c.key].cost,miss=Math.max(0,trShort(p,cost)-p.gems[DIA]);if(miss<bm){bm=miss;best={c,i,cost,miss};}});return best;}
function trKeen(p){return p.strat==='treasure'||p.treasures.length>=1;}
async function cpuDeliver(p){
 const opts=G.trShow.map((c,i)=>({c,i})).filter(o=>canDeliver(p,o.c));if(!opts.length)return;
 const val=o=>TREASURES[o.c.key].cost.reduce((s,n,t)=>s+n*G.dice[t],0);opts.sort((a,b)=>val(a)-val(b));
 const o=opts[0],v=val(o);
 if((p.strat==='collect'||p.strat==='mono')&&p.treasures.length===0)return;
 if(p.lvl===0&&Math.random()<0.5)return;
 if(!(trKeen(p)||v<=7||p.treasures.length>=TREASURE_WIN-1))return;
 if(p.gold>=WIN_GOLD-4&&p.treasures.length<TREASURE_WIN-1&&p.strat!=='treasure')return;
 G.status=`${p.name}がお宝を納品中…`;render();await sleep(400);await execDeliver(p,o.i);}
function cpuSell(p){
 const lim=hasSlot('limit')?2:99,sell=[0,0,0,0,0];let n=0;
 const order=[0,1,2,3].sort((a,b)=>G.dice[b]-G.dice[a]);
 const units=[];order.forEach(t=>{for(let k=0;k<p.gems[t];k++)units.push(t);});
 const top=units.slice(0,lim);
 if(p.gold+top.reduce((s,t)=>s+G.dice[t],0)>=WIN_GOLD&&jewelCount(p)<JEWEL_NEED&&monoBest(p)<MONO_NEED){top.forEach(t=>sell[t]++);execSell(p,sell);return;}
 const jeweler=p.strat==='collect'||jewelCount(p)>=JEWEL_NEED-4,monoT=p.strat==='mono'||monoBest(p)>=MONO_NEED-2?monoType(p):-1;
 if(jeweler){if(p.gold>=3)return;const t=order.find(x=>p.gems[x]>0);if(t!=null){sell[t]=1;execSell(p,sell);}return;}
 const tg=trKeen(p)?trTarget(p):null;
 for(const t of order){
  let keep=0;if(t===monoT)keep=99;if(tg)keep=Math.max(keep,t===DIA?trShort(p,tg.cost):tg.cost[t]);
  const avail=Math.max(0,p.gems[t]-keep),v=G.dice[t];
  let want=v>=3?avail:v===2?(p.gold<6||avail>3?avail:0):(avail>4?avail-4:0);
  want=Math.min(want,lim-n);sell[t]=want;n+=want;
 }
 if(n)execSell(p,sell);
}
async function cpuShop(p){
 if(p.pieces<PIECE_MAX&&(p.pieces<3?p.gold>=4:p.pieces<4&&p.gold>=7)){const h=hireRoll(p);log(`${pn(p)}は雇用のダイスを振った：${h.r}${h.u?'＋'+h.u:''}`);if(p.gold>=h.cost&&h.cost<=(p.pieces<3?5:4)){hireConfirm(p,h);render();await sleep(600);return;}else{log(`${pn(p)}は雇わなかった`);return;}}
 for(let it=0;it<2;it++){
  if(p.gold>=WIN_GOLD-6)break;
  let best=-1,bs=0;
  G.shop.forEach((c,i)=>{if(!c)return;const pr=toolPrice(c);if(p.gold-pr<1)return;
   let s=toolScore(p,c.key)-pr*0.5;
   if(p.lvl===0)s=Math.random()*4-pr*0.3;
   if(p.tools.length>=handMax(p))s-=Math.min(...p.tools.map(x=>toolScore(p,x.key)))+1;
   if(s>bs){bs=s;best=i;}});
  if(best<0||bs<1.5)break;
  await execBuy(p,best);
 }
}

