
// ============ 結果画面と共有（結果画像・Xに投稿・画像を保存・ほかのアプリで共有） ============
const isMobile=()=>matchMedia('(pointer:coarse)').matches||/iPhone|iPad|Android/i.test(navigator.userAgent);
function assetOf(p){return p.gold+p.gems.reduce((s,n,t)=>s+(t===DIA?0:n*G.dice[t]),0);}
function rankList(w){const others=G.players.filter(p=>p!==w.p).sort((a,b)=>assetOf(b)-assetOf(a)||b.treasures.length-a.treasures.length);return [w.p,...others];}
// 共有用の名前：オンラインの相手（人間）は初期設定で伏せる
function shareName(p,show){if(!NET.on||show||p.cpu&&!p.offline||p.id===NET.mySeat)return p.name;
 const hum=G.players.filter(x=>x.id!==NET.mySeat&&!(x.cpu&&!x.offline));return 'プレイヤー'+'ABCD'[Math.max(0,hum.indexOf(p))];}
function hasHiddenNames(){return NET.on&&G.players.some(p=>p.id!==NET.mySeat&&!(p.cpu&&!p.offline));}
function dateStr(){const d=new Date();return `${d.getFullYear()}/${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')}`;}
// 1200×630 の結果画像
function makeResultCanvas(w,show){
 const [c,x]=cv(1200,630);const bg=titleCanvas();x.drawImage(bg,0,-260,1200,1200*bg.height/bg.width);
 x.fillStyle='rgba(10,6,20,.62)';x.fillRect(0,0,1200,630);
 const gold=x.createLinearGradient(0,40,0,120);gold.addColorStop(0,'#fff7d6');gold.addColorStop(.6,'#f4c65c');gold.addColorStop(1,'#c98a2a');
 x.font=`900 64px ${FT}`;x.textAlign='left';x.textBaseline='alphabetic';x.fillStyle='#3a2008';x.fillText('宝石の降る街',58,113);x.fillStyle=gold;x.fillText('宝石の降る街',54,108);
 x.font=`20px ${FB}`;x.fillStyle='#e6dcffcc';x.fillText(`結果  ${dateStr()} ・ ${G.round}ラウンド`,58,148);
 for(let t=0;t<5;t++)drawGem(x,[3,1,4,0,2][t],930+t*52,82,t===2?26:19);
 // 勝者
 rr(x,54,176,1092,120,22);x.fillStyle='rgba(244,198,92,.14)';x.fill();x.lineWidth=3;x.strokeStyle='#f4c65c';x.stroke();
 x.font=`900 26px ${FT}`;x.fillStyle='#f4c65c';x.fillText('WINNER',84,222);
 x.font=`900 50px ${FT}`;x.fillStyle=w.p.color;x.fillText(shareName(w.p,show),84,278);const nw=x.measureText(shareName(w.p,show)).width;
 x.font=`bold 28px ${FB}`;x.fillStyle='#fff3d6';x.fillText(w.why,84+nw+28,276);
 // 順位
 const list=rankList(w);list.forEach((p,i)=>{const y=346+i*66;rr(x,54,y,1092,56,14);x.fillStyle=i===0?'rgba(255,255,255,.10)':'rgba(255,255,255,.05)';x.fill();
  x.font=`900 30px ${FT}`;x.fillStyle=i===0?'#f4c65c':'#d8ceff';x.fillText(`${i+1}位`,78,y+39);
  x.beginPath();x.arc(178,y+28,10,0,7);x.fillStyle=p.color;x.fill();
  x.font=`bold 28px ${FB}`;x.fillStyle='#fff';x.fillText(shareName(p,show)+(p.cpu&&!p.offline?'（CPU）':''),200,y+38);
  // 金貨・宝石・お宝
  let gx=640;x.beginPath();x.arc(gx,y+28,13,0,7);x.fillStyle='#e3ae43';x.fill();x.font=`900 26px ${FT}`;x.fillStyle='#ffe9b0';x.fillText(p.gold,gx+20,y+38);gx+=96;
  p.gems.forEach((n,t)=>{drawGem(x,t,gx,y+28,13,false);x.fillStyle=n?'#fff':'#ffffff55';x.font=`bold 24px ${FB}`;x.fillText(n,gx+17,y+37);gx+=58;});
  chestDraw(x,gx+12,y+30,30);x.fillStyle='#ffd98a';x.font=`900 26px ${FT}`;x.fillText(p.treasures.length,gx+34,y+38);});
 x.font=`18px ${FB}`;x.fillStyle='#d8ceffaa';x.textAlign='right';x.fillText(PAGE_URL.replace('https://',''),1146,612);
 return c;}
// OGP（Xカード）用 1200×630
function makeOgpCanvas(){const [c,x]=cv(1200,630);const bg=titleCanvas();x.drawImage(bg,0,-180,1200,1200*bg.height/bg.width);
 const vg=x.createLinearGradient(0,0,0,630);vg.addColorStop(0,'rgba(10,6,20,.15)');vg.addColorStop(1,'rgba(10,6,20,.75)');x.fillStyle=vg;x.fillRect(0,0,1200,630);
 for(let t=0;t<5;t++)drawGem(x,[3,1,4,0,2][t],600+(t-2)*86,200,t===2?46:32);
 const gold=x.createLinearGradient(0,260,0,380);gold.addColorStop(0,'#fff7d6');gold.addColorStop(.6,'#f4c65c');gold.addColorStop(1,'#c98a2a');
 x.textAlign='center';x.font=`900 112px ${FT}`;x.fillStyle='#3a2008';x.fillText('宝石の降る街',606,376);x.fillStyle=gold;x.fillText('宝石の降る街',600,368);
 x.font=`bold 32px ${FB}`;x.fillStyle='#fff3d6';x.fillText('天井に宝石が実る地下都市。掘るか、退くか。',600,440);
 x.font=`26px ${FB}`;x.fillStyle='#e6dcffdd';x.fillText('ブラウザで遊べるボードゲーム ・ CPU対戦 ・ オンライン2〜4人',600,500);
 x.font=`20px ${FB}`;x.fillStyle='#d8ceffaa';x.fillText(PAGE_URL.replace('https://',''),600,590);return c;}
function canvasBlob(c){return new Promise(r=>c.toBlob(b=>r(b),'image/png'));}
function downloadCanvas(c,name){const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download=name;document.body.appendChild(a);a.click();a.remove();}
function shareText(w,show){return `『宝石の降る街』で${shareName(w.p,show)}が${w.why.split('（')[0]}で勝利！（${G.round}ラウンド）`;}
async function shareX(w,show){const c=makeResultCanvas(w,show),text=shareText(w,show)+' #宝石の降る街';
 if(isMobile()&&navigator.canShare){try{const f=new File([await canvasBlob(c)],'hoseki-result.png',{type:'image/png'});if(navigator.canShare({files:[f]})){await navigator.share({files:[f],text:text+' '+PAGE_URL});return;}}catch(e){if(e&&e.name==='AbortError')return;}}
 downloadCanvas(c,'hoseki-result.png');toast('結果画像を保存しました。Xの投稿画面で添付してください');
 window.open(`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(PAGE_URL)}`,'_blank','noopener');}
async function shareOther(w,show){const c=makeResultCanvas(w,show),text=shareText(w,show);
 if(!navigator.share){toast('この端末では共有メニューを使えません。「画像を保存」をお使いください');return;}
 try{const f=new File([await canvasBlob(c)],'hoseki-result.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],text,url:PAGE_URL});else await navigator.share({text,url:PAGE_URL});}catch(e){}}
function showResult(w){
 G.over=true;const canAgain=!NET.on||NET.role==='host';
 modalAsk({owner:null,title:'ゲーム終了',state:{show:false,img:null},view:s=>{if(!s.img)s.img=makeResultCanvas(w,s.show).toDataURL('image/png');
  return `<p class="win">${pn(w.p)} の勝利</p><p>${w.why} ・ ${G.round}ラウンド</p>
  <img class="resimg" src="${s.img}" alt="結果画像">
  ${hasHiddenNames()?`<label class="chk"><input type="checkbox" data-mact="mask" ${s.show?'checked':''}> 共有する画像に相手の名前を表示する</label>`:''}
  <div class="sharebtns"><button class="btn primary" data-mact="x">Xに投稿</button><button class="btn" data-mact="save">画像を保存</button><button class="btn" data-mact="other">ほかのアプリで共有</button></div>
  <div class="row end"><button class="btn" data-mact="close">盤面を見る</button>${canAgain?'<button class="btn primary" data-mact="again">もう一度遊ぶ</button>':'<span class="mut sm" style="align-self:center">次のゲームはホストが始めます</span>'}</div>`;},
  act:(s,a)=>{if(a==='mask'){s.show=!s.show;s.img=null;return null;}
   if(a==='x'){shareX(w,s.show);return null;}if(a==='save'){downloadCanvas(makeResultCanvas(w,s.show),'hoseki-result.png');return null;}if(a==='other'){shareOther(w,s.show);return null;}
   return {done:a};}})
 .then(a=>{if(a==='again'){if(NET.on)handle('again');else{GID++;G=null;PAGE='prep';render();}}});}
