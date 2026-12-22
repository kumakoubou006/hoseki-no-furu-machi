
// ============ ホーム・準備・設定・あそびかた・規約 ============
const AUTHOR={name:'@kuma_koubou006',url:'https://x.com/kuma_koubou006'};
const REPO_ISSUES='https://github.com/kumakoubou006/hoseki-no-furu-machi/issues';
let PAGE='home';
// ---- 設定（端末に保存） ----
const ST=Object.assign({bgm:0.55,sfx:0.8,mute:false,cpu:1,lite:false},(()=>{try{return JSON.parse(localStorage.getItem('hoseki_settings')||'null')||{};}catch(_){return {};}})());
function stSave(){try{localStorage.setItem('hoseki_settings',JSON.stringify(ST));}catch(_){}}
function stApply(){
 AU.vol.bgm=ST.bgm;AU.vol.sfx=ST.sfx;AU.on.bgm=ST.bgm>0;AU.on.sfx=ST.sfx>0;
 if(AU.ctx){const t=AU.ctx.currentTime;AU.master.gain.setTargetAtTime(ST.mute?0:0.9,t,0.05);AU.bgm.gain.setTargetAtTime(ST.bgm,t,0.1);AU.sfx.gain.setTargetAtTime(ST.sfx,t,0.05);}
 if(S3.ok){S3.r.setPixelRatio(ST.lite?1:Math.min(window.devicePixelRatio||1,2));S3.r.shadowMap.enabled=!ST.lite&&!S3.mobile;S3.lite=ST.lite;resize3D();}
 document.body.classList.toggle('lite',!!ST.lite);
}
stApply();
// 旧設定（BGM/効果音オンオフ）からの移行
auSet=function(kind,on){ST[kind]=on?(kind==='bgm'?0.55:0.8):0;stSave();stApply();};
const _auInit=auInit;auInit=function(){const had=!!AU.ctx;_auInit();if(!had&&AU.ctx)stApply();};
// CPUの手番だけ早送り
const cpuTurnNow=()=>!!(G&&G.cur!=null&&G.players[G.cur]&&G.players[G.cur].cpu);

function settingsView(){
 const sl=(k,l)=>`<label class="setrow"><span>${l}</span><input type="range" min="0" max="1" step="0.05" value="${ST[k]}" data-set="${k}" aria-label="${l}"><b>${Math.round(ST[k]*100)}</b></label>`;
 return `${sl('bgm','BGM 音量')}${sl('sfx','効果音 音量')}
 <div class="setrow"><span>ミュート</span><button class="btn sm ${ST.mute?'on':''}" data-mact="mute">${ST.mute?'オン（無音）':'オフ'}</button></div>
 <div class="setrow"><span>CPU早送り</span><div class="seg">${[[1,'ふつう'],[2,'2倍'],[4,'4倍']].map(([v,l])=>`<button class="btn sm ${ST.cpu==v?'on':''}" data-mact="cpu" data-v="${v}">${l}</button>`).join('')}</div></div>
 <div class="setrow"><span>軽い表示<small class="mut">影・高解像度・細かい演出を省く</small></span><button class="btn sm ${ST.lite?'on':''}" data-mact="lite">${ST.lite?'オン':'オフ'}</button></div>
 <div class="setrow"><span>チュートリアル</span><button class="btn sm" data-mact="tut">もう一度見る</button></div>
 <p class="mut sm">設定はこの端末のブラウザに保存されます。</p>${closeBtn()}`;}
function showSettings(){modalAsk({title:'設定',state:{},view:settingsView,act:(s,a,v)=>{
 if(a==='mute'){ST.mute=!ST.mute;}else if(a==='cpu'){ST.cpu=+v;}else if(a==='lite'){ST.lite=!ST.lite;}
 else if(a==='tut'){TUT={on:true,done:{}};try{localStorage.removeItem('hoseki_tut_v1');}catch(_){}toast('次の自分の手番からチュートリアルを表示します');}
 else if(a==='ok')return {done:1};
 stSave();stApply();return null;}});}
document.addEventListener('input',e=>{const el=e.target.closest&&e.target.closest('[data-set]');if(!el)return;ST[el.dataset.set]=+el.value;const b=el.parentElement.querySelector('b');if(b)b.textContent=Math.round(ST[el.dataset.set]*100);stApply();});
document.addEventListener('change',e=>{const el=e.target.closest&&e.target.closest('[data-set]');if(!el)return;stSave();if(el.dataset.set==='sfx'&&typeof sfx==='function')sfx('coin');});

// ---- ホーム／準備画面 ----
const logoHTML=()=>`<div class="logo-wrap"><div class="logo-gems">${[3,1,4,0,2].map((t,i)=>`<span style="--i:${i}">${gimg(t,i===2?44:30)}</span>`).join('')}</div><h1 class="logo t">宝石の降る街</h1><div class="logo-en">THE CITY OF FALLING GEMS</div></div>`;
const _renderSetup=renderSetup;
renderSetup=function(){
 $('#game').hidden=true;const el=$('#setup');el.hidden=false;
 if(!el.__bg){el.__bg=1;el.style.backgroundImage=`url(${titleBg()})`;}
 if(PAGE==='home'){
  el.innerHTML=`<div class="inner home">${logoHTML()}<p class="tag">天井に宝石が実る地下都市。掘るか、退くか。</p>
  <div class="homebtns"><button class="btn primary big" data-act="gohome-prep">ゲームを始める</button>
  <button class="btn big" data-act="rules">あそびかた</button><button class="btn big" data-act="settings">設定</button></div>
  <p class="mut sm" id="sndhint" style="text-align:center">${AU.ctx&&AU.ctx.state==='running'?'':'画面に触れると音楽が流れます'}</p>
  <footer class="homefoot"><a href="${AUTHOR.url}" target="_blank" rel="noopener">作者：${AUTHOR.name}</a><button class="linkbtn" data-act="terms">利用規約・プライバシー</button></footer></div>`;
  return;}
 _renderSetup();
 const inner=el.querySelector('.inner');if(!inner)return;
 inner.querySelector('.logo')&&inner.querySelector('.logo').classList.add('small');
 const tag=inner.querySelector('.tag');if(tag)tag.remove();
 const startRow=inner.querySelector('[data-act=start]').parentElement;
 startRow.innerHTML=`<button class="btn ghost" data-act="gohome">ホームに戻る</button><button class="btn primary" data-act="start" style="flex:1">ゲーム開始</button>`;
 const snd=inner.querySelector('[data-act=titlebgm]');if(snd)snd.parentElement.remove();
 const h=document.createElement('div');h.className='prephead t';h.textContent='ゲームの準備';inner.insertBefore(h,inner.querySelector('.card-panel'));
};

// ---- あそびかた（タブ・表・アイコン。数値はゲームデータから） ----
const HOW_TABS=[['basic','基本'],['turn','流れ'],['win','勝ち方'],['gem','宝石'],['ground','地盤'],['tool','道具'],['event','イベント'],['tr','お宝']];
function howHTML(tab){
 const tt=(rows,head,cls='')=>`<div class="scroll"><table class="${cls}"><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>`;
 const im=(k,a,b)=>`<img class="hicon" src="${artU(k,a,b)}" alt="">`;
 const coinI='<span class="coin"></span>';
 const cl=items=>`<div class="clist">${items.map(([ic,name,meta,desc])=>`<div class="ci">${ic}<div><div class="cn"><b>${name}</b>${meta.map(m=>`<span class="tagc">${m}</span>`).join('')}</div><div class="cd">${desc}</div></div></div>`).join('')}</div>`;
 const tabs=`<div class="howtabs">${HOW_TABS.map(([k,l])=>`<button class="${tab===k?'on':''}" data-mact="tab" data-v="${k}">${l}</button>`).join('')}</div>`;
 let b='';
 if(tab==='basic')b=tt([
  [im('gb',0),'<b>天井</b>','宝石カード。裏で種類だけ見える'],
  ['<span class="hbig">⛏</span>','<b>街区</b>','コマを置いて掘る。残った宝石が乗る'],
  [im('grb',7),'<b>地層</b>','地盤カード。数字＝硬度'],
  ['<span class="d4mini">3</span>','<b>相場</b>',`ダイスの目＝宝石1個の価格（${coinI}）と重さ`],
  [im('trb','x'),'<b>お宝の間</b>','宝石を納品してお宝をもらう']],['','場所','意味'])+
  `<div class="howkey"><b>重さ ≦ 硬度</b> なら成功、<b>重さ ＞ 硬度</b> なら崩落</div>`+
  tt([['宝石カード','個数 × ダイスの目'],['現物の宝石','ダイスの目 × 個数'],['道具','カードの重さ'],['コマ','1つにつき 1']],['重さに入るもの','重さ']);
 else if(tab==='turn')b=tt([
  ['①','採掘','マスにコマを置き、道具をセットして天井のカードをめくる'],
  ['②','換金','宝石を換金所へ。お宝の納品もここ（1ターン1回）'],
  ['③','買い物','鉱夫を雇う か 道具を買う（どちらか一方）'],
  ['🔁','ラウンド終了','勝利判定 → 補充 → 相場ダイス → 道具売り場の入れ替え → イベント']],['','やること','内容'])+
  tt([['成功','コマ1つにつき'+capPer()+'個まで持ち帰る。残りはマスに置かれる'],['崩落','地盤の効果。コマ・道具・宝石を失う']],['結果','どうなる'])+
  tt([['雇う','鉱夫置き場をタップ → ダイス → 雇うか決める（ダイスを振ったら道具は買えない）'],['買う','カードを選んで「購入する」（2ラウンド目から 左−2・中−1）']],['買い物','手順']);
 else if(tab==='win')b=tt([
  ['1',`<b>市場独占</b>`,`1種類の宝石を${G?MONO_NEED:SETUP.mono}個分（${gimg(DIA,16)}を足せる）`],
  ['2',`<b>ジュエラー</b>`,`宝石を合計${G?JEWEL_NEED:SETUP.col}個分（${gimg(DIA,16)}は2個分）`],
  ['3',`<b>名誉探窟家</b>`,`お宝を${G?TREASURE_WIN:SETUP.tr}つ`],
  ['4',`<b>宝石成金</b>`,`${coinI}${G?WIN_GOLD:SETUP.gold}枚以上`]],['優先','勝ち方','条件'])+`<p class="mut sm">判定はラウンド終了時。同じラウンドに複数人なら上の順、同じ勝ち方なら数の多い人。</p>`;
 else if(tab==='gem')b=tt(GEMS.map((g,t)=>[gimg(t,22),`<b>${g.n}</b>`,t===DIA?'売れない':`${coinI}目`,t===DIA?'最高の目':'目',gemTot(t)]),['','宝石','価格','重さ','在庫'])+`<p class="mut sm">目＝その宝石の相場ダイスの目。宝石カードは4種が各${DIST_TOTAL}枚（${GEM_CARD_DIST.map(([c,q])=>`×${c}:${q}`).join('・')}）、ダイヤ${DIA_DIST.reduce((a,x)=>a+x[1],0)}枚（${DIA_DIST.map(([c,q])=>`×${c}:${q}`).join('・')}）。</p>`+
  `<div class="howkey">${gimg(DIA,18)} ダイヤ：お宝の納品で足りない宝石の代わり・市場独占に足せる・ジュエラーでは2個分</div>`+
  `<p class="mut sm">${chimg(14)} 宝箱つきの宝石カード（4種の×1に1枚ずつ）を掘り当てると、お宝山札から1枚。</p>`;
 else if(tab==='ground')b=`<p class="mut sm">崩落したときに表になり、効果が出る。恒常効果は場に残る（最大${SLOT_MAX}枚）。</p>`+cl(GROUND_LIST.map(([h,k])=>[im('grf',k,h),GROUND_DEF[k].n,['硬度'+h,GROUND_DEF[k].k==='c'?'恒常':['vein','luck','blessing'].includes(k)?'幸運':'一過性'],GROUND_DEF[k].d]));
 else if(tab==='tool')b=cl(Object.keys(TOOLS).map(k=>{const d=TOOLS[k];return [im('tool',k),d.n,[coinI+d.price,'重さ'+d.w,d.cons?'消耗':'非消耗',TIMING[d.t],d.qty+'枚'],d.d];}))+`<p class="mut sm">直前の道具はマスに置いたときだけ使え、重さが加わる。事前の道具は手元で使い、重さは加わらない。</p>`;
 else if(tab==='event')b=`<p class="mut sm">ラウンド終了時に1枚公開され、次のラウンドの間だけ効く。</p>`+cl(Object.keys(EVENTS).map(k=>[im('ev',k),EVENTS[k].n,[EVENTS[k].qty+'枚'],EVENTS[k].d]));
 else if(tab==='tr')b=cl(Object.keys(TREASURES).map(k=>{const d=TREASURES[k];return [im('trf',k),d.n,[costChips(d.cost,null)],d.d];}))+`<p class="mut sm">表向き${TR_SHOW}枚から、②換金のときに1ターン1回納品できる。お宝は奪われない。</p>`;
 return tabs+`<div class="rules how">${b}</div>`;}
showRules=function(tab='basic'){modalAsk({title:'あそびかた',state:{tab},view:s=>howHTML(s.tab)+closeBtn(),act:(s,a,v)=>{if(a==='tab'){s.tab=v;return null;}return {done:1};}});};

// ---- 利用規約・プライバシー ----
function termsHTML(tab){
 const tabs=`<div class="howtabs">${[['terms','利用規約'],['privacy','プライバシー']].map(([k,l])=>`<button class="${tab===k?'on':''}" data-mact="tab" data-v="${k}">${l}</button>`).join('')}</div>`;
 const terms=`<h4>利用規約</h4><ul>
 <li>本ゲームは無料で遊べるブラウザゲームです。</li>
 <li>ゲーム内の金貨・宝石・お宝はすべて架空のもので、現実のお金や物と交換することはできません。</li>
 <li>本ゲームを現実の賭け事に使うことを禁止します。</li>
 <li>ゲームの内容は予告なく変更・終了することがあります。本ゲームの利用によって生じた損害について、作者は責任を負いません。</li>
 <li>イラスト・文章・音楽はすべて本ゲームのために作られたものです。</li></ul>`;
 const priv=`<h4>プライバシーポリシー</h4><ul>
 <li>アクセス解析や広告は使っていません。個人情報を集めたり、外部に送ったりしません。</li>
 <li>ゲームに必要なデータはすべて1つのファイルに入っており、ひとりで遊んでいる間は外部のサーバーへ通信しません。</li>
 <li>この端末のブラウザに保存するもの：設定（音量・ミュート・CPU早送り・軽い表示）、チュートリアルを見たかどうか、ひとり用ゲームの途中経過（続きから用）、戦績、オンライン対戦の名前、部屋に戻るための合言葉（タブを閉じると消えます）。ブラウザのデータを消すと消えます。</li>
 <li>プレイヤー名は端末の中だけで使います。オンライン対戦の名前だけは、次に使えるよう端末に保存します。</li></ul>
 <h4>オンライン対戦</h4><ul><li>対戦相手と直接つながる仕組み（WebRTC）を使います。つながるために、あなたのIPアドレスが対戦相手と、相手を探すための中継サーバー（公開されている Nostr リレー）や STUN サーバーに伝わります。</li><li>オンライン対戦の名前・チャット・ゲームの操作は、同じ部屋の参加者に送られます。チャットは保存されません。</li><li>部屋に入るまで、外部との通信は行いません。</li><li>結果画像を共有するとき、オンラインの相手の名前は初期設定で「プレイヤーA」のように伏せます。</li></ul>`;
 return tabs+`<div class="rules">${tab==='terms'?terms:priv}<h4>お問い合わせ</h4><ul><li>GitHub の Issues：${REPO_ISSUES?`<a href="${REPO_ISSUES}" target="_blank" rel="noopener">${REPO_ISSUES.replace('https://','')}</a>`:'公開先のリポジトリの Issues'}</li><li>作者の X：<a href="${AUTHOR.url}" target="_blank" rel="noopener">${AUTHOR.name}</a></li></ul><p class="mut sm">作者：${AUTHOR.name}</p></div>`;}
function showTerms(tab='terms'){modalAsk({title:'利用規約・プライバシー',state:{tab},view:s=>termsHTML(s.tab)+closeBtn(),act:(s,a,v)=>{if(a==='tab'){s.tab=v;return null;}return {done:1};}});}

// ---- 入力の追加 ----
const _handle=handle;
handle=async function(a,v){
 if(a==='gohome-prep'){auInit();PAGE='prep';render();$('#setup').scrollTop=0;return;}
 if(a==='gohome'){PAGE='home';render();$('#setup').scrollTop=0;return;}
 if(a==='settings'){showSettings();return;}
 if(a==='terms'){showTerms();return;}
 if(a==='menu'){const r=await modalAsk({title:'メニュー',state:{},view:()=>`<div class="menulist"><button class="btn" data-mact="rules">あそびかた</button><button class="btn" data-mact="settings">設定</button><button class="btn" data-mact="terms">利用規約・プライバシー</button><button class="btn bad" data-mact="home">ホームに戻る</button></div>${closeBtn()}`,act:(s,x)=>({done:x})});
  if(r==='rules')showRules();else if(r==='settings')showSettings();else if(r==='terms')showTerms();
  else if(r==='home'){const ok=await modalAsk({title:'ホームに戻りますか？',state:{},view:()=>`<p>${NET.on?'この部屋から抜けます（あなたの席はCPUが代わりに遊びます）。':'ゲームは自動で保存されています。ホームの「続きから」で再開できます。'}</p><div class="row end"><button class="btn" data-mact="no">続ける</button><button class="btn primary" data-mact="yes">ホームに戻る</button></div>`,act:(s,x)=>({done:x})});
   if(ok==='yes'){GID++;PAGE='home';restartToTitle();}}
  return;}
 if(a==='again'){PAGE='prep';}
 return _handle(a,v);
};

// ---- 手番のバナー ----
async function turnBanner(p){const el=$('#turnb');if(!el||!G)return;G.status=`${p.name}の番`;render();
 el.innerHTML=`<div class="tbn" style="--pc:${p.color}"><span class="tbn-r">ラウンド ${G.round}</span><b>${esc(p.name)}</b><span>${p.cpu?'の番':'の番です'}</span></div>`;el.className='show';
 if(!p.cpu){buzz([12]);sfx('flip');}
 try{await sleep(p.cpu?650:900);}finally{el.className='';}}
