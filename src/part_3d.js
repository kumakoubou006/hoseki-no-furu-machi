// ============ 3D 卓上ボード ============
const COLW=3.2, CARD_W=1.7, CARD_H=2.38;
const S3={ok:false,ds:[],anims:[],fxSeen:0,texCache:{},zoom:1,pan:[0,0],hudH:0,shake:0,base:[0,0]};
let LO=null;
const TEX=c=>{const k=c.__k||(c.__k=Math.random());if(!S3.texCache[k]){const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;S3.texCache[k]=t;}return S3.texCache[k];};
function texArt(kind,a,b){return TEX(artC(kind,a,b));}
// 鉱夫置き場の並び（プレイヤーごとに1列）
const poolRowZ=(L,r)=>L.shopZ-0.78+(L.n>1?r*1.5/(L.n-1):0.75),poolColX=(L,j)=>{const pw=L.poolR-L.poolL,st=Math.min(0.5,(pw-0.5)/PIECE_MAX);return (L.poolL+L.poolR)/2+(j-(PIECE_MAX-1)/2)*st;};
// 手元マットのお宝の枠
const TRM={z:1.25,st:mw=>Math.min(0.86,(mw-1.55)/3),cw:mw=>Math.min(0.66,TRM.st(mw)-0.1),ch:mw=>TRM.cw(mw)*1.39,x:(mw,k)=>-mw/2+1.05+TRM.st(mw)/2+k*TRM.st(mw)};
function makeLayout(n,wide){const W=Math.max(n*COLW+1.2,14);const L={n,W,wide:false,z0:-5.5,zEnd:18.3,trZ:16.62,colX:i=>(i-(n-1)/2)*COLW,gemZ:-3.65,tileZ:-0.3,gndZ:3.0,diceZ:6.75,row2Z:9.75,shopZ:12.95,
 diceX:t=>-W/2+1.55+t*2.3,dieP:t=>[-W/2+1.55+t*2.3-0.45,6.65],matZ:-7.95,matD:4.0,zTop:-10.05,eventX:W/2-1.6,slotX:k=>-W/2+1.4+k*2.1,
 deckP:k=>k===2?[-W/2+1.4,12.95]:[W/2-1.4-(1-k)*2.1,9.75],shopX:i=>-W/2+4.2+i*2.6,exL:-W/2+5.6+1.15,exR:W/2-3.5-1.15,exZ:9.75,poolL:-W/2+4.2+2*2.6+1.25,poolR:W/2-0.35,trX:i=>-W/2+4.2+i*2.6,trDeckX:-W/2+1.4,diaX:Math.min(-W/2+1.55+4*2.3,W/2-1.6-2.0),stockX:t=>t===DIA?Math.min(-W/2+1.55+4*2.3,W/2-1.6-2.0):-W/2+1.55+t*2.3+0.5};
 L.xMin=-W/2;L.xMax=W/2;L.sideMin=-W/2;L.sideMax=W/2;L.matX0=-W/2;L.matW=W;
 if(wide){ // 横長：道具売り場とお宝の間を盤面の右へ
  const SX=W+0.8;L.wide=true;L.zEnd=11.7;L.xMax=W/2+SX;L.sideMin=W/2+0.4;L.sideMax=L.xMax;
  L.shopX=i=>-W/2+4.2+i*2.6+SX;L.trX=i=>-W/2+4.2+i*2.6+SX;L.trDeckX=-W/2+1.4+SX;L.poolL+=SX;L.poolR+=SX;
  // 右の列を上から「手元マット → 道具売り場 → お宝の間」で埋める（空白を残さない）
  L.matX0=L.sideMin+0.3;L.matW=L.sideMax-0.3-L.matX0;L.matZ=L.z0+0.45+L.matD/2;L.zTop=L.z0;
  const s0=L.matZ+L.matD/2+0.35,s2=L.zEnd-0.25,s1=(s0+s2)/2;L.shopTop=s0;L.shopEnd=s1;L.trTop=s1;L.trEnd=s2;
  L.shopZ=(s0+0.75+s1-0.6)/2;L.trZ=(s1+0.75+s2-0.95)/2;
  const dp=L.deckP;L.deckP=k=>k===2?[-W/2+1.4+SX,L.shopZ]:dp(k);}
 return L;}

function init3D(){
 if(!window.THREE){document.getElementById('fallback').style.display='flex';return;}
 try{
  const st=document.getElementById('stage');
  const lite=typeof ST!=='undefined'&&ST.lite;const r=new THREE.WebGLRenderer({antialias:!lite,powerPreference:'high-performance'});
  r.setPixelRatio(lite?1:Math.min(window.devicePixelRatio||1,2));r.outputEncoding=THREE.sRGBEncoding;
  const mobile=Math.min(innerWidth,innerHeight)<700;S3.mobile=mobile;
  r.shadowMap.enabled=!mobile&&!lite;r.shadowMap.type=THREE.PCFSoftShadowMap;
  st.insertBefore(r.domElement,st.firstChild);
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x0d0912);
  const cam=new THREE.PerspectiveCamera(34,1,0.5,200);
  scene.add(new THREE.HemisphereLight(0xfff2e0,0x2a1a30,0.7));
  const key=new THREE.DirectionalLight(0xfff0dc,0.75);key.position.set(6,20,10);key.castShadow=!mobile;key.shadow.mapSize.set(2048,2048);
  Object.assign(key.shadow.camera,{left:-14,right:14,top:14,bottom:-14,far:60});scene.add(key);scene.add(key.target);
  const lamp=new THREE.PointLight(0xffc27a,0.55,60,1.5);lamp.position.set(0,14,2);scene.add(lamp);
  Object.assign(S3,{ok:true,r,scene,cam,st,mobile,root:new THREE.Group()});scene.add(S3.root);
  buildEnv();
  window.addEventListener('resize',resize3D);if(window.ResizeObserver){S3.ro=new ResizeObserver(resize3D);S3.ro.observe(st);}resize3D();
  bindPointer();
  const loop=t=>{requestAnimationFrame(loop);tick(t);};requestAnimationFrame(loop);
 }catch(e){console.error(e);S3.ok=false;document.getElementById('fallback').style.display='flex';}
}
function mat(c,o={}){return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.85,metalness:0.05},o));}

// ---- ボードのイラスト ----
function boardArt(L){
 const W=L.W,WT=L.xMax-L.xMin,D=L.zEnd-L.z0,P=Math.floor(Math.min(140,2048/Math.max(WT,D)));
 const [c,x]=cv(Math.round(WT*P),Math.round(D*P));const U=v=>(v-L.xMin)*P,V=z=>(z-L.z0)*P,R=rng(91);
 const yC=V(-2.25),yS=V(1.5),yM=V(4.6),w=c.width,h=c.height,mw=Math.round(W*P);
 const sx0=L.wide?U(L.sideMin)+P*0.15:P*0.3,saw=L.wide?w-P*0.3-sx0:w-P*0.6,shopBot=L.wide?V(L.shopEnd)-P*0.18:h-P*0.3,trBot=L.wide?V(L.trEnd):h-P*0.3;
 // 天井
 let g=x.createLinearGradient(0,0,0,yC);g.addColorStop(0,'#1b1233');g.addColorStop(1,'#3a2a5e');x.fillStyle=g;x.fillRect(0,0,mw,yC);
 for(let i=0;i<90;i++){x.fillStyle=`rgba(0,0,0,${0.1+R()*0.15})`;x.beginPath();x.arc(R()*mw,R()*yC,8+R()*40,0,7);x.fill();}
 for(let i=0;i<Math.round(W*7);i++){const t=Math.floor(R()*4),px=R()*mw,len=(0.25+R()*0.9)*P,wd=(0.05+R()*0.12)*P,py=R()*yC*0.35;
  x.save();x.shadowColor=GEMS[t].c;x.shadowBlur=P*0.25;x.globalAlpha=0.45+R()*0.45;const gg=x.createLinearGradient(px,py,px,py+len);gg.addColorStop(0,GEMS[t].lt);gg.addColorStop(1,GEMS[t].c);x.fillStyle=gg;
  x.beginPath();x.moveTo(px-wd,py);x.lineTo(px+wd,py);x.lineTo(px,py+len);x.closePath();x.fill();x.restore();}
 for(let i=0;i<Math.round(W*2);i++)sparkle(x,R()*mw,R()*yC,P*(0.04+R()*0.08));
 // 地下都市
 g=x.createLinearGradient(0,yC,0,yS);g.addColorStop(0,'#2a1d44');g.addColorStop(1,'#3d2a3a');x.fillStyle=g;x.fillRect(0,yC,mw,yS-yC);
 const lg=x.createRadialGradient(mw/2,yS,10,mw/2,yS,mw*0.7);lg.addColorStop(0,'rgba(255,170,90,.35)');lg.addColorStop(1,'rgba(255,170,90,0)');x.fillStyle=lg;x.fillRect(0,yC,mw,yS-yC);
 [['#2f2148',0.55],['#241938',0.75],['#1a1229',0.95]].forEach(([col,k],li)=>{for(let px=-20;px<mw;){const bw=(0.35+R()*0.6)*P,bh=(0.4+R()*1.6*k)*P,base=yC+(yS-yC)*k+P*0.25;x.fillStyle=col;x.fillRect(px,base-bh,bw,bh+P);
  if(R()>.35){x.beginPath();x.moveTo(px-3,base-bh);x.lineTo(px+bw/2,base-bh-(0.2+R()*0.3)*P);x.lineTo(px+bw+3,base-bh);x.fill();}
  for(let wy=base-bh+P*0.12;wy<base-P*0.1;wy+=P*0.2)for(let wx=px+P*0.07;wx<px+bw-P*0.1;wx+=P*0.15)if(R()>.55){x.fillStyle=`rgba(255,${190+R()*40},100,${0.45+li*0.18})`;x.fillRect(wx,wy,P*0.06,P*0.08);x.fillStyle=col;}
  px+=bw+R()*P*0.15;}});
 // 地層
 let yy=yS;while(yy<yM){const hh=(0.25+R()*0.45)*P;x.fillStyle=['#7a5232','#5e3c22','#8c6038','#4a2e1a','#6a4428'][Math.floor(R()*5)];x.beginPath();x.moveTo(0,yy);for(let k=0;k<=12;k++)x.lineTo(k*mw/12,yy+(R()-.5)*P*0.12);x.lineTo(mw,yy+hh+P*0.1);x.lineTo(0,yy+hh+P*0.1);x.closePath();x.fill();yy+=hh;}
 for(let i=0;i<Math.round(W*40);i++){x.fillStyle=`rgba(${R()>.5?'230,210,180':'20,10,5'},${0.15+R()*0.3})`;x.beginPath();x.ellipse(R()*mw,yS+R()*(yM-yS),P*(0.02+R()*0.06),P*(0.02+R()*0.04),R()*3,0,7);x.fill();}
 // 相場エリア（真鍮と木の盤）
 g=x.createLinearGradient(0,yM,0,h);g.addColorStop(0,'#3a2817');g.addColorStop(1,'#22160c');x.fillStyle=g;x.fillRect(0,yM,mw,h-yM);
 for(let i=0;i<60;i++){x.strokeStyle=`rgba(0,0,0,${0.08+R()*0.1})`;x.lineWidth=1+R()*2;x.beginPath();const yy2=yM+R()*(h-yM);x.moveTo(0,yy2);x.bezierCurveTo(mw*0.3,yy2+(R()-.5)*20,mw*0.6,yy2+(R()-.5)*20,mw,yy2);x.stroke();}
 x.fillStyle='#d9ad55';x.fillRect(0,yM-P*0.04,mw,P*0.08);
 const label=(t,cx,cy,sz,col='#f3e2c0',font=FB,weight='bold')=>{x.font=`${font===FT?'900':weight} ${sz*P}px ${font}`;x.textAlign='center';x.textBaseline='middle';x.fillStyle='rgba(0,0,0,.55)';x.fillText(t,cx+2,cy+2);x.fillStyle=col;x.fillText(t,cx,cy);};
 const crest=(cx,cz,r,col)=>{x.save();x.translate(U(cx),V(cz));x.strokeStyle=col;x.lineWidth=P*0.035;x.beginPath();for(let k=0;k<6;k++){const a=Math.PI/3*k-Math.PI/2;x.lineTo(Math.cos(a)*r*P,Math.sin(a)*r*P);}x.closePath();x.stroke();x.beginPath();x.moveTo(0,-r*P);x.lineTo(0,r*P);x.moveTo(-r*P*0.87,-r*P*0.5);x.lineTo(r*P*0.87,r*P*0.5);x.moveTo(r*P*0.87,-r*P*0.5);x.lineTo(-r*P*0.87,r*P*0.5);x.globalAlpha=0.5;x.stroke();x.restore();};
 const note=(cx,cz,lines,col,sz=0.14)=>lines.forEach((t,k)=>label(t,U(cx),V(cz+(k-(lines.length-1)/2)*sz*1.45),sz,col,FB,'bold'));
 const slot=(cx,cz,sw,sh,col='rgba(255,226,160,.75)',fill='rgba(0,0,0,.28)')=>{x.save();rr(x,U(cx)-sw*P/2,V(cz)-sh*P/2,sw*P,sh*P,P*0.12);x.fillStyle=fill;x.fill();x.setLineDash([P*0.12,P*0.08]);x.lineWidth=P*0.035;x.strokeStyle=col;x.stroke();x.restore();};
 // 帯の見出し（左端）
 x.save();x.translate(P*0.32,0);x.rotate(-Math.PI/2);
 [['天 井',(0+yC)/2],['街 区',(yC+yS)/2],['地 層',(yS+yM)/2]].forEach(([t,yv])=>{x.font=`900 ${0.3*P}px ${FT}`;x.textAlign='center';x.fillStyle='rgba(255,236,190,.55)';x.fillText(t,-yv,P*0.1);});x.restore();
 for(let i=0;i<L.n;i++){const cx=L.colX(i);
  slot(cx,L.gemZ,CARD_W+0.22,CARD_H+0.22);label('天井の鉱脈',U(cx),V(L.gemZ-CARD_H/2-0.32),0.2,'#e8dcff');
  // 街区の広場
  x.save();rr(x,U(cx)-1.4*P,V(L.tileZ)-1.2*P,2.8*P,2.4*P,P*0.25);const pg=x.createRadialGradient(U(cx),V(L.tileZ),5,U(cx),V(L.tileZ),1.6*P);pg.addColorStop(0,'#8a7a92');pg.addColorStop(1,'#5a4a68');x.fillStyle=pg;x.fill();
  x.clip();for(let k=0;k<70;k++){x.strokeStyle='rgba(30,20,40,.35)';x.lineWidth=2;x.beginPath();x.ellipse(U(cx)-1.4*P+R()*2.8*P,V(L.tileZ)-1.2*P+R()*2.4*P,P*0.13,P*0.09,0,0,7);x.stroke();}x.restore();
  x.save();rr(x,U(cx)-1.4*P,V(L.tileZ)-1.2*P,2.8*P,2.4*P,P*0.25);x.lineWidth=P*0.05;x.strokeStyle='#d9ad55';x.stroke();x.restore();
  label(`マス ${i+1}`,U(cx),V(L.tileZ+0.95),0.26,'#fff3d6',FT,'');
  slot(cx,L.gndZ,CARD_W+0.22,CARD_H+0.22,'rgba(255,214,150,.8)','rgba(20,10,5,.35)');label('地盤',U(cx),V(L.gndZ+CARD_H/2+0.3),0.22,'#ffe0b0');}
 // 相場
 label('相場　ダイスの目 ＝ 宝石1個の価格（重さも同じ）',U(L.diceX(0)-0.9)+P*3.9,V(L.diceZ-1.35),0.24,'#ffe7b0');
 for(let t=0;t<4;t++){const cx=L.diceX(t);x.save();rr(x,U(cx)-1.0*P,V(L.diceZ)-1.0*P,2.0*P,2.0*P,P*0.2);x.fillStyle='rgba(0,0,0,.35)';x.fill();x.lineWidth=P*0.04;x.strokeStyle=GEMS[t].c;x.stroke();x.restore();
  x.fillStyle='rgba(255,255,255,.06)';rr(x,U(cx+0.08)-0,V(L.diceZ-0.75),0.84*P,1.3*P,P*0.1);x.fill();label('置き場',U(cx+0.5),V(L.diceZ-0.88),0.13,'rgba(255,240,210,.7)');label(GEMS[t].n,U(cx),V(L.diceZ+0.8),0.2,GEMS[t].lt);}
 {const cx=L.diaX;x.save();rr(x,U(cx)-0.85*P,V(L.diceZ)-1.0*P,1.7*P,2.0*P,P*0.2);x.fillStyle='rgba(0,0,0,.35)';x.fill();x.lineWidth=P*0.04;x.strokeStyle=GEMS[DIA].lt;x.setLineDash([P*0.08,P*0.05]);x.stroke();x.restore();
  label('ダイヤ',U(cx),V(L.diceZ-0.82),0.2,'#ffffff');label('ワイルド・売れない',U(cx),V(L.diceZ+0.62),0.13,'#e6f2ff');label('重さ＝最高値',U(cx),V(L.diceZ+0.85),0.13,'rgba(230,242,255,.8)');}
 slot(L.eventX,L.diceZ,CARD_W+0.2,CARD_H+0.2,'rgba(255,204,102,.85)','rgba(60,35,5,.45)');crest(L.eventX,L.diceZ-0.45,0.42,'rgba(255,204,102,.45)');note(L.eventX,L.diceZ+0.45,['ラウンドの','はじめにめくる'],'rgba(255,220,150,.75)');label('イベント',U(L.eventX),V(L.diceZ-CARD_H/2-0.25),0.2,'#ffd98a');
 for(let k=0;k<3;k++){slot(L.slotX(k),L.row2Z,CARD_W+0.2,CARD_H+0.2,'rgba(184,168,255,.85)','rgba(30,20,60,.55)');crest(L.slotX(k),L.row2Z-0.45,0.4,'rgba(184,168,255,.45)');note(L.slotX(k),L.row2Z+0.45,k===1?['イベントの','長く続く効果','がここに残る']:['空き'],'rgba(207,196,255,.7)');label(`恒常効果 ${k+1}`,U(L.slotX(k)),V(L.row2Z-CARD_H/2-0.25),0.18,'#cfc4ff');}
 ['宝石山札','地盤山札','道具山札'].forEach((t,k)=>{const [dx,dz]=L.deckP(k);slot(dx,dz,CARD_W+0.2,CARD_H+0.2,'rgba(255,226,160,.6)');label(t,U(dx),V(dz-CARD_H/2-0.25),0.18);});
 // 換金所
 {const ex0=L.exL,ex1=L.exR,ew=ex1-ex0;x.save();rr(x,U(ex0),V(L.exZ-1.25),ew*P,2.5*P,P*0.18);const eg=x.createLinearGradient(0,V(L.exZ-1.25),0,V(L.exZ+1.25));eg.addColorStop(0,'#4a3512');eg.addColorStop(1,'#2a1d08');x.fillStyle=eg;x.fill();x.lineWidth=P*0.05;x.strokeStyle='#f4c65c';x.stroke();
  x.setLineDash([P*0.08,P*0.06]);x.lineWidth=P*0.02;x.strokeStyle='rgba(244,198,92,.45)';x.beginPath();x.moveTo(U(ex0+ew/2),V(L.exZ-1.0));x.lineTo(U(ex0+ew/2),V(L.exZ+1.0));x.moveTo(U(ex0+0.15),V(L.exZ+0.05));x.lineTo(U(ex1-0.15),V(L.exZ+0.05));x.stroke();x.restore();
  for(let t=0;t<4;t++){const cx=(ex0+ex1)/2+(t%2?1:-1)*ew/4,cz=L.exZ+(t<2?-0.55:0.6);x.save();x.globalAlpha=0.22;x.fillStyle=GEMS[t].c;x.beginPath();x.moveTo(U(cx),V(cz-0.32));x.lineTo(U(cx+0.3),V(cz));x.lineTo(U(cx),V(cz+0.32));x.lineTo(U(cx-0.3),V(cz));x.closePath();x.fill();x.restore();label(GEMS[t].n,U(cx+ew/4-0.42),V(cz+0.36),0.12,GEMS[t].lt);}
  label('換金所',U(ex0+ew/2),V(L.exZ-1.48),0.22,'#ffe7b0',FT,'');label('宝石を置いて「換金する」',U(ex0+ew/2),V(L.exZ+1.45),0.15,'#f3e2c0');}
 if(L.wide){const sg=x.createLinearGradient(0,0,0,h);sg.addColorStop(0,'#2c1d10');sg.addColorStop(1,'#1a1009');x.fillStyle=sg;x.fillRect(mw,0,w-mw,h);
  for(let i=0;i<50;i++){x.strokeStyle=`rgba(0,0,0,${0.08+R()*0.1})`;x.lineWidth=1+R()*2;x.beginPath();const yy2=R()*h;x.moveTo(mw,yy2);x.bezierCurveTo(mw+(w-mw)*0.3,yy2+(R()-.5)*20,mw+(w-mw)*0.6,yy2+(R()-.5)*20,w,yy2);x.stroke();}
  x.fillStyle='#d9ad55';x.fillRect(mw+P*0.15,0,P*0.08,h);}
 // 道具売り場
 const sy=L.wide?V(L.shopTop):V(L.shopZ-CARD_H/2-0.62);x.fillStyle='rgba(120,70,20,.35)';x.fillRect(sx0,sy,saw,shopBot-sy);
 x.save();x.fillStyle='#7a2b2b';x.beginPath();const aw=saw;for(let k=0;k<=12;k++){const ax=sx0+aw*k/12;x.lineTo(ax,sy);x.lineTo(ax+aw/24,sy+P*0.22);}x.lineTo(sx0+aw,sy);x.closePath();x.fill();
 for(let k=0;k<12;k+=2){x.fillStyle='#f0e2c0';x.fillRect(sx0+aw*k/12,sy-P*0.08,aw/12,P*0.08);}x.restore();
 label('道具売り場',U(L.shopX(1)),L.wide?V(L.shopTop+0.42):V(L.shopZ-CARD_H/2-0.38),0.26,'#ffe7b0',FT,'');
 for(let i=0;i<3;i++){slot(L.shopX(i),L.shopZ,CARD_W+0.2,CARD_H+0.2,'rgba(255,214,120,.9)','rgba(40,20,5,.4)');}
 label('タップで選択・長押しで効果',U(L.shopX(1)),V(L.shopZ+CARD_H/2+0.3),0.16,'#f3e2c0');
 {const p0=L.poolL,p1=L.poolR,pw=p1-p0;x.save();rr(x,U(p0),V(L.shopZ-1.2),pw*P,2.4*P,P*0.2);x.fillStyle='rgba(30,22,50,.55)';x.fill();x.lineWidth=P*0.04;x.strokeStyle='#b8a8ff';x.setLineDash([P*0.1,P*0.07]);x.stroke();x.restore();
  {const n=L.n,rows=PIECE_MAX;for(let r=0;r<n;r++){const z=poolRowZ(L,r);for(let j=0;j<rows;j++){const xx=poolColX(L,j);x.save();x.fillStyle='rgba(184,168,255,.16)';x.beginPath();x.arc(U(xx),V(z),P*0.16,0,Math.PI*2);x.fill();x.restore();}}}
  label('鉱夫置き場',U(p0+pw/2),V(L.shopZ-1.42),0.2,'#d8ceff',FT,'');label('タップで雇用',U(p0+pw/2),V(L.shopZ+1.42),0.15,'#cfc4ff');}
 // お宝の間
 {const ty=L.wide?V(L.trTop):V(L.trZ-CARD_H/2-0.62);x.save();const vg=x.createLinearGradient(0,ty,0,trBot);vg.addColorStop(0,'#5a1630');vg.addColorStop(1,'#2a0816');x.fillStyle=vg;x.fillRect(sx0,ty,saw,trBot-ty);
  x.beginPath();x.rect(sx0,ty,saw,trBot-ty);x.clip();x.strokeStyle='rgba(244,198,92,.10)';x.lineWidth=P*0.02;for(let k=sx0-h;k<w;k+=P*0.35){x.beginPath();x.moveTo(k,ty);x.lineTo(k+(h-ty),h);x.stroke();}x.restore();x.save();
  x.fillStyle='#f4c65c';x.fillRect(sx0,ty-P*0.04,saw,P*0.08);x.restore();
  label('お宝の間',U(L.trX(1)),L.wide?V(L.trTop+0.42):V(L.trZ-CARD_H/2-0.38),0.26,'#ffe7b0',FT,'');
  slot(L.trDeckX,L.trZ,CARD_W+0.2,CARD_H+0.2,'rgba(244,198,92,.7)','rgba(40,5,20,.45)');label('お宝山札',U(L.trDeckX),V(L.trZ-CARD_H/2-0.25),0.18,'#ffd9e4');
  for(let i=0;i<TR_SHOW;i++)slot(L.trX(i),L.trZ,CARD_W+0.2,CARD_H+0.2,'rgba(255,214,120,.9)','rgba(40,5,20,.45)');
  label('カード右上の宝石を納品して獲得',U(L.trX(1)),V(L.trZ+CARD_H/2+0.3),0.16,'#ffe0ea');
  const ix=(L.poolL+L.poolR)/2;x.save();rr(x,U(L.poolL),V(L.trZ-1.2),(L.poolR-L.poolL)*P,2.4*P,P*0.2);x.fillStyle='rgba(20,4,12,.55)';x.fill();x.lineWidth=P*0.04;x.strokeStyle='#f4c65c';x.stroke();x.restore();
  label('名誉探窟家',U(ix),V(L.trZ-0.8),0.24,'#ffe7b0',FT,'');label(`お宝を${TREASURE_WIN}つで勝利`,U(ix),V(L.trZ-0.3),0.2,'#fff3d6',FB,'bold');
  label('入手：納品 ／ 宝箱の',U(ix),V(L.trZ+0.25),0.15,'#ffd9e4',FB,'normal');label('宝石カードを採掘',U(ix),V(L.trZ+0.55),0.15,'#ffd9e4',FB,'normal');
  chestDrawB(x,U(ix),V(L.trZ+0.95)+P*0.05,P*0.45);}
 // 外枠
 x.lineWidth=P*0.12;x.strokeStyle='#6b4a14';x.strokeRect(P*0.06,P*0.06,w-P*0.12,h-P*0.12);x.lineWidth=P*0.04;x.strokeStyle='#e3b862';x.strokeRect(P*0.16,P*0.16,w-P*0.32,h-P*0.32);
 return c;}
function chestDrawB(x,cx,cy,s){if(typeof chestDraw==='function')chestDraw(x,cx,cy,s);}
function woodTex(){const [c,x]=cv(512,512);x.fillStyle='#3a2416';x.fillRect(0,0,512,512);const R=rng(5);for(let i=0;i<140;i++){x.strokeStyle=`rgba(${R()>.5?'90,60,35':'20,10,5'},${0.2+R()*0.3})`;x.lineWidth=1+R()*3;x.beginPath();const y=R()*512;x.moveTo(0,y);x.bezierCurveTo(170,y+(R()-.5)*30,340,y+(R()-.5)*30,512,y);x.stroke();}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(8,8);t.encoding=THREE.sRGBEncoding;return t;}

// ---- 共有ジオメトリ ----
const GEO={},GMAT={},PMAT={};
function gemGeo(t){if(GEO['g'+t])return GEO['g'+t];let g;
 if(t===0){g=new THREE.OctahedronGeometry(0.5,0);g.scale(0.85,1.15,0.85);}
 else if(t===1)g=new THREE.CylinderGeometry(0.42,0.3,0.55,6);
 else if(t===2){g=new THREE.CylinderGeometry(0.36,0.36,0.62,8);g.scale(1.1,1,0.7);}
 else if(t===3){g=new THREE.IcosahedronGeometry(0.42,0);g.scale(0.82,1.18,0.72);}
 else g=new THREE.LatheGeometry([new THREE.Vector2(0,-0.42),new THREE.Vector2(0.5,0.05),new THREE.Vector2(0.38,0.2),new THREE.Vector2(0,0.2)],8);
 return GEO['g'+t]=g;}
function gemMat(t,ghost){const k=t+(ghost?'g':'');if(GMAT[k])return GMAT[k];const c=new THREE.Color(GEMS[t].c);
 return GMAT[k]=new THREE.MeshStandardMaterial({color:c,emissive:c.clone().multiplyScalar(t===DIA?0.3:0.4),roughness:0.12,metalness:0.25,flatShading:true,transparent:!!ghost,opacity:ghost?0.5:1});}
function meepleGeo(){if(GEO.meeple)return GEO.meeple;const s=new THREE.Shape();
 s.moveTo(0,0.28);s.lineTo(0.16,0);s.lineTo(0.48,0);s.quadraticCurveTo(0.42,0.22,0.24,0.42);s.lineTo(0.5,0.54);s.quadraticCurveTo(0.54,0.64,0.44,0.66);s.lineTo(0.11,0.66);
 s.absarc(0,0.8,0.178,-0.905,Math.PI+0.905,false);
 s.lineTo(-0.44,0.66);s.quadraticCurveTo(-0.54,0.64,-0.5,0.54);s.lineTo(-0.24,0.42);s.quadraticCurveTo(-0.42,0.22,-0.48,0);s.lineTo(-0.16,0);s.lineTo(0,0.28);
 const g=new THREE.ExtrudeGeometry(s,{depth:0.24,bevelEnabled:true,bevelSize:0.035,bevelThickness:0.035,bevelSegments:2,curveSegments:10});g.translate(0,0,-0.12);g.scale(0.85,0.85,0.85);return GEO.meeple=g;}
function pieceMat(color,ghost){const k=color+(ghost?'g':'');return PMAT[k]||(PMAT[k]=new THREE.MeshStandardMaterial({color:new THREE.Color(color),roughness:0.55,transparent:!!ghost,opacity:ghost?0.45:1}));}
function cardMesh(){const geo=new THREE.BoxGeometry(CARD_W,CARD_H,0.03);const edge=mat(0xe8dcc0,{roughness:0.7});
 const f=()=>new THREE.MeshStandardMaterial({roughness:0.62,metalness:0,emissive:0xffffff,emissiveIntensity:0.32});
 const m=new THREE.Mesh(geo,[edge,edge,edge,edge,f(),f()]);m.castShadow=true;m.receiveShadow=true;return m;}
function setFace(m,face,tex){const mm=m.material[face];if(mm.map!==tex){mm.map=tex;mm.emissiveMap=tex;mm.needsUpdate=true;}}
function flatHolder(x,z){const g=new THREE.Group();g.position.set(x,0.03,z);g.rotation.x=-Math.PI/2;S3.root.add(g);return g;}
// holder ローカル(x,y,z) = ワールド(x,-z,y)
function d4FaceTex(n,t){const [c,x]=cv(256,256),g=GEMS[t];x.fillStyle=g.c;x.fillRect(0,0,256,256);
 x.beginPath();x.moveTo(6,250);x.lineTo(250,250);x.lineTo(128,40);x.closePath();const gr=x.createLinearGradient(0,40,0,250);gr.addColorStop(0,g.lt);gr.addColorStop(1,g.c);x.fillStyle=gr;x.fill();x.lineWidth=8;x.strokeStyle=g.dk;x.stroke();
 x.font=`900 110px ${FT}`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=t===3?'#2a1600':'#fff';x.strokeStyle=t===3?'#fff':g.dk;x.lineWidth=6;x.strokeText(n,128,182);x.fillText(n,128,182);
 const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;return tx;}
function makeD4(t){const geo=new THREE.TetrahedronGeometry(0.78,0);const uv=geo.attributes.uv;
 for(let f=0;f<4;f++){uv.setXY(f*3,0,0);uv.setXY(f*3+1,1,0);uv.setXY(f*3+2,0.5,0.866);}uv.needsUpdate=true;geo.clearGroups();for(let f=0;f<4;f++)geo.addGroup(f*3,3,f);
 const mats=[0,1,2,3].map(f=>{const tx=d4FaceTex(f+1,t);return new THREE.MeshStandardMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:0.3,roughness:0.35,metalness:0.1,flatShading:true});});
 const m=new THREE.Mesh(geo,mats);m.castShadow=true;const p=geo.attributes.position,q=[];
 for(let f=0;f<4;f++){const a=new THREE.Vector3().fromBufferAttribute(p,f*3),b=new THREE.Vector3().fromBufferAttribute(p,f*3+1),c=new THREE.Vector3().fromBufferAttribute(p,f*3+2);
  const n=new THREE.Vector3().subVectors(b,a).cross(new THREE.Vector3().subVectors(c,a)).normalize(),cen=a.clone().add(b).add(c).multiplyScalar(1/3);
  const q1=new THREE.Quaternion().setFromUnitVectors(n,new THREE.Vector3(0,0,1));const dir=c.clone().sub(cen).applyQuaternion(q1);
  q.push(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),Math.PI/2-Math.atan2(dir.y,dir.x)).multiply(q1));}
 m.userData.faceQ=q;return m;}
function hitBox(w,d,x,z,data,hh=0.6){const m=new THREE.Mesh(new THREE.BoxGeometry(w,hh,d),new THREE.MeshBasicMaterial({visible:false}));m.position.set(x,hh/2,z);m.userData=data;S3.root.add(m);S3.hits.push(m);return m;}

function buildEnv(){
 const n=G.squares.length;LO=makeLayout(n,wantWide());const L=LO,D=L.zEnd-L.z0,cz=(L.z0+L.zEnd)/2;S3.hits=[];
 // テーブル
 const table=new THREE.Mesh(new THREE.PlaneGeometry(120,120),new THREE.MeshStandardMaterial({map:woodTex(),roughness:0.8}));table.rotation.x=-Math.PI/2;table.position.y=-0.32;table.receiveShadow=true;S3.root.add(table);
 // ボード
 const bt=new THREE.CanvasTexture(boardArt(L));bt.encoding=THREE.sRGBEncoding;bt.anisotropy=8;
 const side=mat(0x2a1a0e,{roughness:0.7});
 const board=new THREE.Mesh(new THREE.BoxGeometry(L.xMax-L.xMin,0.3,D),[side,side,new THREE.MeshStandardMaterial({map:bt,roughness:0.75,emissive:0xffffff,emissiveMap:bt,emissiveIntensity:0.18}),side,side,side]);
 board.position.set((L.xMin+L.xMax)/2,-0.15,cz);board.receiveShadow=true;S3.root.add(board);
 S3.ds=G.squares.map((_,i)=>{const x=L.colX(i);
  const ch=flatHolder(x,L.gemZ),cc=cardMesh();ch.add(cc);const cc2=cardMesh();cc2.visible=false;ch.add(cc2);
  const gh=flatHolder(x,L.gndZ),gc=cardMesh();gh.add(gc);
  const tile=new THREE.Group();tile.position.set(x,0,L.tileZ);S3.root.add(tile);
  const ringG=new THREE.EdgesGeometry(new THREE.BoxGeometry(2.9,0.02,2.5));const ring=new THREE.LineSegments(ringG,new THREE.LineBasicMaterial({color:0xf4c65c}));ring.position.y=0.03;ring.visible=false;tile.add(ring);
  const tc=document.createElement('canvas');tc.width=256;tc.height=16;const tx=tc.getContext('2d');for(let k=0;k<16;k++){tx.fillStyle=k%2?'#151515':'#f6c935';tx.fillRect(k*16,0,16,16);}const tt=new THREE.CanvasTexture(tc);tt.wrapS=THREE.RepeatWrapping;tt.repeat.set(8,1);
  const tape=new THREE.Group();[[0,-1.25,2.9,0],[0,1.25,2.9,0],[-1.45,0,2.5,1],[1.45,0,2.5,1]].forEach(([a,b,len,rot])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(len,0.18,0.05),new THREE.MeshBasicMaterial({map:tt}));m.position.set(a,0.35,b);if(rot)m.rotation.y=Math.PI/2;tape.add(m);});tape.visible=false;tile.add(tape);
  const pieces=new THREE.Group(),gems=new THREE.Group(),ghost=new THREE.Group(),tools=new THREE.Group();tile.add(pieces,gems,ghost,tools);
  hitBox(COLW*0.96,L.gndZ-L.gemZ+CARD_H+0.4,x,(L.gemZ+L.gndZ)/2,{kind:'col',i});hitBox(CARD_W+0.3,CARD_H+0.3,x,L.gemZ,{kind:'gemcard',i},1.2);
  return {i,x,ch,cc,cc2,gh,gc,tile,ring,tape,pieces,gems,ghost,tools,flipC:0,flipC2:0,flipG:0,sig:{}};});
 // ダイス
 S3.dice=GEMS.slice(0,ND).map((_,t)=>{const m=makeD4(t);m.scale.setScalar(0.72);m.position.set(L.dieP(t)[0],0.46,L.dieP(t)[1]);S3.root.add(m);hitBox(2,2,L.diceX(t),L.diceZ,{kind:'die',t});return m;});
 S3.diceShown=[0,0,0,0];
 // イベント・恒常効果・山札
 S3.evH=flatHolder(L.eventX,L.diceZ);S3.evC=cardMesh();S3.evH.add(S3.evC);hitBox(2,2.6,L.eventX,L.diceZ,{kind:'event'});
 S3.slotC=[0,1,2].map(k=>{const h=flatHolder(L.slotX(k),L.row2Z),c=cardMesh();h.add(c);hitBox(2,2.6,L.slotX(k),L.row2Z,{kind:'slot',k});return c;});
 S3.decks=[0,1,2].map(k=>{const [dx,dz]=L.deckP(k);const g=new THREE.Group();g.position.set(dx,0,dz);S3.root.add(g);
  const body=new THREE.Mesh(new THREE.BoxGeometry(CARD_W,1,CARD_H),mat(0xe8dcc0,{roughness:0.8}));body.castShadow=true;g.add(body);
  const top=new THREE.Mesh(new THREE.PlaneGeometry(CARD_W,CARD_H),new THREE.MeshStandardMaterial({roughness:0.6,emissive:0xffffff,emissiveIntensity:0.3}));top.rotation.x=-Math.PI/2;g.add(top);
  hitBox(2,2.6,dx,dz,{kind:'deck',k});return {g,body,top};});
 // 換金所
 {const ew=L.exR-L.exL,cx0=(L.exL+L.exR)/2;S3.exch=new THREE.Group();S3.exch.position.set(cx0,0,L.exZ);S3.root.add(S3.exch);S3.exCell=t=>[(t%2?1:-1)*ew/4,(t<2?-0.55:0.6)];
  for(let t=0;t<ND;t++){const [ox,oz]=S3.exCell(t);hitBox(ew/2+0.12,1.4,cx0+ox,L.exZ+oz,{kind:'exch',t},0.7);}
  hitBox(1.8,2.1,L.diaX,L.diceZ,{kind:'die',t:DIA});S3.exSig='';}
 // 宝石置き場
 S3.stock=GEMS.map((_,t)=>{const g=new THREE.Group();g.position.set(L.stockX(t),0,L.diceZ+(t===DIA?0.2:-0.15));S3.root.add(g);return g;});S3.stockSig=[];
 // プレイヤーの手元
 const np=G.players.length,gap=0.35,mw=(L.matW-gap*(np-1))/np;
 S3.mats=G.order.map((pid,k)=>{const p=G.players[pid],mx=L.matX0+mw/2+k*(mw+gap);const g=new THREE.Group();g.position.set(mx,L.wide?0.3:0,L.matZ);S3.root.add(g);
  const [mc,mxx]=cv(Math.round(mw*90),Math.round(L.matD*90));const W2=mc.width,H2=mc.height;const gg=mxx.createLinearGradient(0,0,0,H2);gg.addColorStop(0,'#2a2040');gg.addColorStop(1,'#1a1428');mxx.fillStyle=gg;mxx.fillRect(0,0,W2,H2);
  mxx.lineWidth=10;mxx.strokeStyle=p.color;mxx.strokeRect(5,5,W2-10,H2-10);mxx.fillStyle=p.color;mxx.fillRect(0,0,W2,34);mxx.font=`900 26px ${FT}`;mxx.textAlign='left';mxx.textBaseline='middle';mxx.fillStyle='#160d20';mxx.fillText(p.name+(p.cpu?'（CPU）':''),14,18);
  // お宝の枠（3つで名誉探窟家）
  {const MU=x=>(x+mw/2)*90,MV=z=>(z+L.matD/2)*90,tz=TRM.z,lx=-mw/2+0.35;
   mxx.fillStyle='rgba(255,210,120,.08)';mxx.fillRect(MU(lx-0.15),MV(tz-0.58),MU(mw/2-0.2)-MU(lx-0.15),MV(tz+0.58)-MV(tz-0.58));
   mxx.textAlign='center';mxx.fillStyle='#ffe2a0';mxx.font=`900 22px ${FT}`;mxx.fillText('お宝',MU(lx+0.38),MV(tz-0.12));mxx.font=`bold 13px ${FB}`;mxx.fillStyle='rgba(255,236,190,.75)';mxx.fillText(`${TREASURE_WIN}つで勝利`,MU(lx+0.38),MV(tz+0.2));
   for(let k=0;k<TREASURE_WIN;k++){const cx=TRM.x(mw,k),TW=TRM.cw(mw),TH=TRM.ch(mw);mxx.setLineDash([7,5]);mxx.lineWidth=3;mxx.strokeStyle='rgba(255,210,120,.75)';const x0=MU(cx-TW/2-0.04),y0=MV(tz-TH/2-0.04),ww=(TW+0.08)*90,hh=(TH+0.08)*90;mxx.fillStyle='rgba(20,10,0,.45)';mxx.fillRect(x0,y0,ww,hh);mxx.strokeRect(x0,y0,ww,hh);mxx.setLineDash([]);
    mxx.fillStyle='rgba(255,210,120,.35)';mxx.font=`900 30px ${FT}`;mxx.fillText(String(k+1),MU(cx),MV(tz)+2);}}
  const mt=new THREE.CanvasTexture(mc);mt.encoding=THREE.sRGBEncoding;
  const base=new THREE.Mesh(new THREE.BoxGeometry(mw,0.08,L.matD),[mat(0x140e20),mat(0x140e20),new THREE.MeshStandardMaterial({map:mt,roughness:0.9,emissive:0xffffff,emissiveMap:mt,emissiveIntensity:0.2}),mat(0x140e20),mat(0x140e20),mat(0x140e20)]);base.position.y=-0.25;base.receiveShadow=true;g.add(base);
  const ring=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(mw+0.15,0.02,L.matD+0.15)),new THREE.LineBasicMaterial({color:new THREE.Color(p.color)}));ring.position.y=-0.2;g.add(ring);
  const cont=new THREE.Group();cont.position.y=-0.21;g.add(cont);hitBox(mw,L.matD,mx,L.matZ,{kind:'mat',pid});
  const left=-mw/2+0.35,step=Math.min(0.7,(mw-0.5)/NG),piles=[0,1,2,3,4].map(t=>{const px=left+0.25+t*step;const r=new THREE.Mesh(new THREE.RingGeometry(0.26,0.36,28),new THREE.MeshBasicMaterial({color:0x6ff0ff,transparent:true,opacity:0.9,side:THREE.DoubleSide}));r.rotation.x=-Math.PI/2;r.position.set(px,-0.19,-0.95);r.visible=false;g.add(r);hitBox(step*0.95,1.1,mx+px,L.matZ-0.95,{kind:'pile',pid,t},0.9);return {r,px};});
  return {pid,g,cont,ring,mw,sig:'',piles};});
 S3.pool=new THREE.Group();S3.pool.position.set((L.poolL+L.poolR)/2,0,L.shopZ);S3.root.add(S3.pool);hitBox(L.poolR-L.poolL,2.4,(L.poolL+L.poolR)/2,L.shopZ,{kind:'pool'},0.9);S3.poolSig='';
 S3.poolRing=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(L.poolR-L.poolL+0.2,0.02,2.6)),new THREE.LineBasicMaterial({color:0xb8a8ff}));S3.poolRing.position.set((L.poolL+L.poolR)/2,0.04,L.shopZ);S3.poolRing.visible=false;S3.root.add(S3.poolRing);
 S3.shop=[0,1,2].map(i=>{const h=flatHolder(L.shopX(i),L.shopZ),c=cardMesh();h.add(c);hitBox(2.2,2.7,L.shopX(i),L.shopZ,{kind:'shop',i});return {h,c,id:null,A:null};});
 S3.trShow=[...Array(TR_SHOW)].map((_,i)=>{const h=flatHolder(L.trX(i),L.trZ),c=cardMesh();h.add(c);hitBox(2.2,2.7,L.trX(i),L.trZ,{kind:'trshow',i});return {h,c,id:null,A:null};});
 {const g=new THREE.Group();g.position.set(L.trDeckX,0,L.trZ);S3.root.add(g);const body=new THREE.Mesh(new THREE.BoxGeometry(CARD_W,1,CARD_H),mat(0xe8dcc0,{roughness:0.8}));body.castShadow=true;g.add(body);const top=new THREE.Mesh(new THREE.PlaneGeometry(CARD_W,CARD_H),new THREE.MeshStandardMaterial({roughness:0.6,emissive:0xffffff,emissiveIntensity:0.3,map:texArt('trb','x'),emissiveMap:texArt('trb','x')}));top.rotation.x=-Math.PI/2;g.add(top);hitBox(2,2.6,L.trDeckX,L.trZ,{kind:'trdeck'});S3.trDeck={g,body,top};}
 S3.trRing=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(TR_SHOW*2.6+0.4,0.02,CARD_H+0.7)),new THREE.LineBasicMaterial({color:0xf4c65c}));S3.trRing.position.set(L.trX(1),0.04,L.trZ);S3.trRing.visible=false;S3.root.add(S3.trRing);
 const sg=new THREE.EdgesGeometry(new THREE.BoxGeometry(3*2.6+0.4,0.02,CARD_H+0.7));S3.shopRing=new THREE.LineSegments(sg,new THREE.LineBasicMaterial({color:0xf4c65c}));S3.shopRing.position.set(L.shopX(1),0.04,L.shopZ);S3.shopRing.visible=false;S3.root.add(S3.shopRing);
}

// ---- カメラ ----
function resize3D(){if(!S3.ok)return;const w=S3.st.clientWidth,h=S3.st.clientHeight;if(!w||!h)return;S3.r.setSize(w,h,false);S3.cam.aspect=w/h;frameCam();
 if(G&&LO&&LO.wide!==wantWide()){clearTimeout(S3.rbT);S3.rbT=setTimeout(()=>{if(G&&LO&&LO.wide!==wantWide()){S3.root.clear();S3.anims=[];S3.region=null;buildEnv();frameCam();if(typeof buildLabels==='function')buildLabels();render();}},450);}}
const REG={all:L=>[L.zTop,L.zEnd,L.xMin,L.xMax],cols:L=>[L.z0+0.1,L.gndZ+CARD_H/2+0.55,-L.W/2+0.2,L.W/2-0.2],market:L=>[L.diceZ-1.5,L.row2Z+CARD_H/2+0.6,-L.W/2,L.W/2],shop:L=>[L.shopZ-CARD_H/2-0.75,L.shopZ+CARD_H/2+0.65,L.sideMin+0.2,L.sideMax-0.2],sell:L=>L.wide?[L.shopZ-CARD_H/2-0.75,L.zEnd-0.1,-L.W/2+0.2,L.xMax-0.2]:[L.row2Z-CARD_H/2-0.7,L.zEnd-0.1,-L.W/2+0.2,L.W/2-0.2],mats:L=>[L.matZ-L.matD/2-0.6,L.matZ+L.matD/2+0.2,L.matX0,L.matX0+L.matW]};
function wantWide(){const st=S3.st||document.getElementById('stage');if(!st)return false;const w=st.clientWidth,h=st.clientHeight;return !!(w&&h&&w/h>=1.3);}
function wantRegion(){if(!G||!S3.ok)return 'all';const w=S3.st.clientWidth,h=S3.st.clientHeight;S3.small=Math.min(w,h)<620||w<760;if(!S3.small||S3.userAll)return 'all';
 if(S3.roll)return 'market';if(G.stage)return 'cols';if(G.dealt!=null)return 'all';const c=G.cur!=null?G.players[G.cur]:null,u=G.ui;
 if(c&&mine(c)){if(u.mode==='mine')return u.notice?'mats':'cols';if(u.mode==='shop')return 'sell';}
 if(u.hl!=null)return 'cols';return 'all';}
function frameCam(){if(!S3.ok||!LO)return;const L=LO,cam=S3.cam,w=S3.st.clientWidth,h=S3.st.clientHeight;if(!w||!h)return;
 const reg=S3.region||'all',RB=REG[reg](L);
 cam.aspect=w/h;cam.clearViewOffset();
 const ang=reg==='all'?(cam.aspect<0.9?0.34:cam.aspect<1.3?0.48:0.6):(cam.aspect<0.9?0.42:0.55);const cz=(RB[0]+RB[1])/2,cx=(RB[2]+RB[3])/2;const dir=new THREE.Vector3(0,Math.cos(ang),Math.sin(ang));
 const pts=[];[RB[2],RB[3]].forEach(x=>[RB[0],RB[1]].forEach(z=>[0,0.8].forEach(y=>pts.push(new THREE.Vector3(x,y,z)))));
 const f=clamp(S3.hudH/h,0,0.45),hb=clamp((S3.handH||0)/h,0,0.3),m=0.035,top=1-2*f-m,bot=-1+2*hb+m,lft=-1+m,rgt=1-m;
 let d=30,bb;
 const place=()=>{cam.position.set(cx,0,cz).addScaledVector(dir,d);cam.lookAt(cx,0,cz);cam.updateMatrixWorld();cam.updateProjectionMatrix();
  bb=[1e9,-1e9,1e9,-1e9];pts.forEach(p=>{const v=p.clone().project(cam);bb[0]=Math.min(bb[0],v.x);bb[1]=Math.max(bb[1],v.x);bb[2]=Math.min(bb[2],v.y);bb[3]=Math.max(bb[3],v.y);});};
 for(let k=0;k<6;k++){place();const s=Math.max((bb[1]-bb[0])/(rgt-lft),(bb[3]-bb[2])/(top-bot));d*=s;}
 place();
 const base=[((bb[0]+bb[1])/2-(lft+rgt)/2)/2*w,(((top+bot)/2)-(bb[2]+bb[3])/2)/2*h];
 S3.tgt={pos:cam.position.clone(),look:new THREE.Vector3(cx,0,cz),base};
 if(!S3.curV||S3.snap){S3.curV={pos:S3.tgt.pos.clone(),look:S3.tgt.look.clone(),base:[...base]};S3.snap=false;}
 cam.position.copy(S3.curV.pos);cam.lookAt(S3.curV.look);S3.base=S3.curV.base;applyView();}
function camStep(dt){if(!S3.tgt||!S3.curV)return;const k=Math.min(1,dt*4.5),C=S3.curV,T=S3.tgt;
 C.pos.lerp(T.pos,k);C.look.lerp(T.look,k);C.base[0]+=(T.base[0]-C.base[0])*k;C.base[1]+=(T.base[1]-C.base[1])*k;
 S3.cam.position.copy(C.pos);S3.cam.lookAt(C.look);S3.cam.updateMatrixWorld();S3.base=C.base;applyView();}
function applyView(){const w=S3.st.clientWidth,h=S3.st.clientHeight,z=S3.zoom;
 const mx=(w*z-w)/2,my=(h*z-h)/2;S3.pan[0]=clamp(S3.pan[0],-mx,mx);S3.pan[1]=clamp(S3.pan[1],-my,my);
 const sx=(Math.random()-.5)*S3.shake*14,sy=(Math.random()-.5)*S3.shake*14;
 S3.cam.setViewOffset(w*z,h*z,mx+S3.base[0]*z+S3.pan[0]+sx,my+S3.base[1]*z+S3.pan[1]+sy,w,h);}
function setZoom(z,cx,cy){const w=S3.st.clientWidth,h=S3.st.clientHeight,old=S3.zoom;z=clamp(z,1,3);if(cx==null){cx=w/2;cy=h/2;}
 // 画面上の (cx,cy) を固定してズーム
 const px=(cx+S3.pan[0]+(w*old-w)/2),py=(cy+S3.pan[1]+(h*old-h)/2);
 S3.zoom=z;S3.pan[0]=px*z/old-cx-(w*z-w)/2;S3.pan[1]=py*z/old-cy-(h*z-h)/2;applyView();}
function maybeReframe(){if(!S3.ok)return;const h=document.getElementById('hud').offsetHeight,hh=(document.getElementById('hand3').__peek||0)+(()=>{const t=document.querySelector('#tut.show .tb');return t?t.offsetHeight+10:0;})();if(h!==S3.hudH||hh!==S3.handH){S3.hudH=h;S3.handH=hh;S3.st.style.setProperty('--hudh',h+'px');frameCam();}}
function focusSq(i){if(!S3.ok||S3.zoom<=1.05||!S3.ds[i])return;const [x,y]=project(S3.ds[i].x,0,LO.tileZ);const w=S3.st.clientWidth;S3.pan[0]+=x-w/2;applyView();}

function bindPointer(){
 const el=S3.r.domElement,P=new Map();let tap=null,pinch=null;
 el.addEventListener('pointerdown',e=>{
  if(P.size===0&&G){const t=boardTargetAt(e.clientX,e.clientY);clearTimeout(S3.lpT);S3.lpShown=false;const pk=t&&(t.kind==='shop'&&G.shop[t.i]?['tool',G.shop[t.i].key]:t.kind==='event'&&G.event?['ev',G.event.key]:t.kind==='slot'&&G.slots[t.k]?['grf',G.slots[t.k].key,G.slots[t.k].h]:t.kind==='trshow'&&G.trShow[t.i]?['trf',G.trShow[t.i].key]:null);
   if(pk)S3.lpT=setTimeout(()=>{S3.lpShown=true;peekShow(pk[0],pk[1],pk[2]);buzz(8);},380);}
  el.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(P.size===1)tap={x:e.clientX,y:e.clientY,t:performance.now(),moved:false,pan:[...S3.pan]};
  if(P.size===2){const [a,b]=[...P.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z:S3.zoom};tap=null;}});
 el.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&P.size===2){const [a,b]=[...P.values()],r=el.getBoundingClientRect();setZoom(pinch.z*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top);return;}
  if(tap){const dx=e.clientX-tap.x,dy=e.clientY-tap.y;if(Math.hypot(dx,dy)>8){tap.moved=true;clearTimeout(S3.lpT);}if(tap.moved&&S3.zoom>1){S3.pan[0]=tap.pan[0]-dx;S3.pan[1]=tap.pan[1]-dy;applyView();}}});
 const up=e=>{P.delete(e.pointerId);if(P.size<2)pinch=null;clearTimeout(S3.lpT);if(S3.lpShown){S3.lpShown=false;peekHide();tap=null;return;}if(!tap||P.size)return;const T=tap;tap=null;if(T.moved||performance.now()-T.t>500)return;
  const r=el.getBoundingClientRect(),v=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
  const rc=new THREE.Raycaster();rc.setFromCamera(v,S3.cam);const gh=rc.intersectObjects(S3.ds.flatMap(d=>d.ghost.children),true);if(gh.length&&gh[0].object.userData.g){onGhostTap(gh[0].object.userData.g);return;}const hits=rc.intersectObjects(S3.hits);if(hits.length)onBoardTap(hits[0].object.userData);};
 el.addEventListener('pointerup',up);el.addEventListener('pointercancel',e=>{P.delete(e.pointerId);pinch=null;tap=null;});
 el.addEventListener('wheel',e=>{e.preventDefault();const r=el.getBoundingClientRect();setZoom(S3.zoom*(e.deltaY<0?1.12:1/1.12),e.clientX-r.left,e.clientY-r.top);},{passive:false});
 el.addEventListener('dblclick',e=>{const r=el.getBoundingClientRect();setZoom(S3.zoom>1.3?1:2,e.clientX-r.left,e.clientY-r.top);});
}
function boardTargetAt(cx,cy){if(!S3.ok)return null;const r=S3.r.domElement.getBoundingClientRect();if(cx<r.left||cx>r.right||cy<r.top||cy>r.bottom)return null;
 const v=new THREE.Vector2((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1),rc=new THREE.Raycaster();rc.setFromCamera(v,S3.cam);const h=rc.intersectObjects(S3.hits);return h.length?h[0].object.userData:null;}
function onBoardTap(u){if(!u)return;
 if(u.kind==='gemcard'){const p=G.cur!=null?G.players[G.cur]:null;if(p&&mine(p)&&G.ui.mode==='mine'&&!G.ui.notice){if(G.ui.sq===u.i&&!planError(p)){handle('mine');return;}handle('sq',String(u.i));return;}showDistrict(u.i);return;}
 if(u.kind==='col')onDistrictTap(u.i);else if(u.kind==='die')handle('gemdie',String(u.t));else if(u.kind==='event'){if(G.event)handle('event');}
 else if(u.kind==='slot'){if(G.slots[u.k])handle('slot',String(u.k));}
 else if(u.kind==='exch'){tapExchange(u.t);}
 else if(u.kind==='pile'){tapPile(u.pid,u.t);}
 else if(u.kind==='mat'){handle('pinfo',String(u.pid));}
 else if(u.kind==='shop'){handle('shopsel',String(u.i));}
 else if(u.kind==='pool'){handle('poolhire');}
 else if(u.kind==='trshow'){handle('trcard',String(u.i));}
 else if(u.kind==='trdeck'){modalAsk({title:'お宝山札',state:{},view:()=>`<div class="cardview"><img src="${artU('trb','x')}" alt="お宝カードの裏"></div><p>残り <b>${G.trDeck.length}</b> 枚。<b>宝箱</b>が描かれた宝石カードの採掘に成功すると、この山札の一番上から1枚もらえます（中身はランダム）。</p>`+closeBtn(),act:()=>({done:1})});}
 else if(u.kind==='deck'){const nm=['宝石山札','地盤山札','道具山札'][u.k],cnt=[G.gemDeck.length,G.groundDeck.length,G.toolDeck.length][u.k];modalAsk({title:nm,state:{},view:()=>`<p>残り <b>${cnt}</b> 枚。${u.k===0?'一番上のカードの裏面に、次に出る宝石の種類が見えています。':u.k===1?'一番上のカードの裏面に、次に出る地盤の硬度が見えています。':'ラウンド終了時にシャッフルされます。'}</p>`+closeBtn(),act:()=>({done:1})});}}

// ---- 状態 → 3D ----
function sync3D(){
 if(!S3.ok||!G||!LO)return;
 const st=G.stage,cur=G.cur!=null?G.players[G.cur]:null,n=G.squares.length,L=LO;
 G.squares.forEach((s,i)=>{const d=S3.ds[i];if(!d)return;
  const empty=!s.ground,dl=G.dealt,vG=!empty&&(dl==null||dl>i),vC=!empty&&(dl==null||dl>n+i);
  d.ch.visible=vC;d.gh.visible=vG;
  if(vC&&d.dealtC!==s.gem.id){d.dealtC=s.gem.id;d.dealCA={t:0,from:L.deckP(0)};sfx('deal');}
  if(vG&&d.dealtG!==s.ground.id){d.dealtG=s.ground.id;d.dealGA={t:0,from:L.deckP(1)};sfx('deal');}
  if(!empty){
   setFace(d.cc,4,texArt('gb',s.gem.type));setFace(d.cc,5,texArt('gf',s.gem.type,gfB(s.gem)));const nf=s.revealed?Math.PI:0;if(nf&&!d.flipC)sfx('flip');d.flipC=nf;
   const ex=s.extra&&s.extra[0];d.cc2.visible=!!ex;if(ex){setFace(d.cc2,4,texArt('gb',ex.type));setFace(d.cc2,5,texArt('gf',ex.type,gfB(ex)));d.cc2.position.set(0.5,0.35,0.05);d.flipC2=Math.PI;}else d.flipC2=0;
   const gf=st&&st.sq===i&&st.groundFace;setFace(d.gc,4,texArt('grb',s.ground.h));setFace(d.gc,5,gf?texArt('grf',gf.key,gf.h):GROUND_DEF[s.ground.key]?texArt('grf',s.ground.key,s.ground.h):texArt('grb',s.ground.h));d.flipG=gf?Math.PI:0;
  }
  const psig=empty?'':s.phys.join(',');if(d.sig.p!==psig){d.sig.p=psig;d.gems.clear();let k=0;if(!empty)s.phys.forEach((q,t)=>{for(let j=0;j<q;j++,k++){const m=new THREE.Mesh(gemGeo(t),gemMat(t));m.scale.setScalar(0.55);const col=k%4,row=Math.floor(k/4);m.position.set(0.25+col*0.33,0.18,-0.75+row*0.36);m.rotation.y=k*0.9;m.castShadow=true;d.gems.add(m);}});}
  const pc=st&&st.sq===i?st:null,psg=pc?pc.pid+':'+pc.pieces+':'+pc.tools.join('.'):'';
  if(d.sig.k!==psg){d.sig.k=psg;d.pieces.clear();d.tools.clear();if(pc){const col=G.players[pc.pid].color;const MT=S3.mats.find(M=>M.pid===pc.pid),fx0=MT?MT.g.position.x-d.x:0,fz0=MT?LO.matZ-LO.tileZ:-6;for(let j=0;j<pc.pieces;j++){const m=new THREE.Mesh(meepleGeo(),pieceMat(col));const tx2=-1.0+(j%3)*0.42,tz2=0.1+Math.floor(j/3)*0.55;m.position.set(fx0,0.03,fz0);m.userData.fly={f:[fx0,fz0],t:[tx2,tz2],k:-j*0.12};m.castShadow=true;d.pieces.add(m);}
   pc.tools.forEach((k2,j)=>{const tok=new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.22,0.06,24),[mat(0x6b4a14),new THREE.MeshStandardMaterial({map:texArt('tok',k2),roughness:0.6}),mat(0x6b4a14)]);const MT2=S3.mats.find(M=>M.pid===pc.pid);tok.position.set(-1.0+j*0.5,0.05,-0.8);if(MT2)tok.userData.fly={f:[MT2.g.position.x-d.x,LO.matZ-LO.tileZ],t:[-1.0+j*0.5,-0.8],k:-0.3-j*0.15,y:0.05};d.tools.add(tok);});}}
  const u=G.ui,gsg=(u.mode==='mine'&&u.sq===i&&cur&&mine(cur))?cur.color+':'+u.pieces+':'+Object.keys(u.sel||{}).join('.'):'';
  if(d.sig.g!==gsg){d.sig.g=gsg;d.ghost.clear();if(gsg){for(let j=0;j<u.pieces;j++){const m=new THREE.Mesh(meepleGeo(),pieceMat(cur.color,true));m.position.set(-1.0+(j%3)*0.42,0.03,0.1+Math.floor(j/3)*0.55);m.userData.g={m:1,i};const px=new THREE.Mesh(GEO.gp||(GEO.gp=new THREE.BoxGeometry(0.42,0.9,0.5)),new THREE.MeshBasicMaterial({visible:false}));px.position.y=0.35;px.userData.g={m:1,i};m.add(px);d.ghost.add(m);}
   Object.keys(u.sel).forEach((id,j)=>{const c=cur.tools.find(x=>x.id==id);if(!c)return;const tx=texArt('tool',c.key);const m=new THREE.Mesh(GEO.mini2||(GEO.mini2=new THREE.BoxGeometry(0.7,0.02,0.98)),[mat(0xe8dcc0),mat(0xe8dcc0),new THREE.MeshStandardMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:0.35}),mat(0xe8dcc0),mat(0xe8dcc0),mat(0xe8dcc0)]);m.position.set(0.35+j*0.42,0.05+j*0.02,0.45);m.rotation.y=-0.08*j;m.userData.noBob=1;m.userData.g={t:+id,i};d.ghost.add(m);});}}
  d.ring.visible=(u.mode==='mine'&&u.sq===i)||(st&&st.sq===i)||u.hl===i||(S3.dropHL&&S3.dropHL.kind==='col'&&S3.dropHL.i===i);d.tape.visible=s.blockedBy!=null;
 });
 // イベント・恒常効果
 S3.evH.visible=!!G.event;if(G.event)setFace(S3.evC,4,texArt('ev',G.event.key));
 S3.slotC.forEach((c,k)=>{const s=G.slots[k];c.parent.visible=!!s;if(s)setFace(c,4,texArt('grf',s.key,s.h));});
 // 宝石置き場
 S3.stock.forEach((g,t)=>{const n=stock(t);if(S3.stockSig[t]===n)return;S3.stockSig[t]=n;g.clear();for(let k=0;k<n;k++){const m=new THREE.Mesh(gemGeo(t),gemMat(t));m.scale.setScalar(0.3);m.position.set((k%3-1)*0.27,0.12+Math.floor(k/12)*0.1,-0.5+Math.floor((k%12)/3)*0.3);m.rotation.y=k*1.3;g.add(m);}});
 // 換金所（確定前の宝石）
 {const c=G.cur!=null?G.players[G.cur]:null,u=G.ui,arr=(c&&mine(c)&&u.mode==='shop'&&!u.sold&&u.sell)?u.sell:[0,0,0,0],sg=arr.join(',');
  if(sg!==S3.exSig){S3.exSig=sg;S3.exch.clear();arr.forEach((n,t)=>{if(t===DIA)return;const [ox,oz]=S3.exCell(t);for(let k=0;k<n;k++){const m=new THREE.Mesh(gemGeo(t),gemMat(t));m.scale.setScalar(0.34);m.position.set(ox+((k%3)-1)*0.3,0.14+Math.floor(k/6)*0.12,oz+(Math.floor((k%6)/3)-0.5)*0.32);m.rotation.y=k;m.castShadow=true;S3.exch.add(m);}});}}
 // 予告状：宝石の山の光
 {const c=G.cur!=null?G.players[G.cur]:null,u=G.ui,on=c&&mine(c)&&u.mode==='mine'&&u.notice&&u.steal;
  S3.mats.forEach(M=>{const p=G.players[M.pid];M.piles.forEach((pl,t)=>{let st=0;if(on&&M.pid!==c.id&&p.gems[t]>0){const sel=u.steal.pid===M.pid&&u.steal.types.includes(t),lock=hasVault(p)&&!u.nPick;if(sel)st=2;else if(!lock&&(u.steal.pid==null||u.steal.pid===M.pid))st=1;}pl.st=st;pl.r.visible=st>0;pl.r.material.color.set(st===2?0xf4c65c:0x6ff0ff);});});}
 // 手元
 S3.mats.forEach(M=>{const p=G.players[M.pid],onB=G.stage&&G.stage.pid===M.pid?G.stage.pieces:0,vaults=p.tools.filter(c=>c.key==='vault').length;
  const sig=[p.gold,p.gems.join(','),p.pieces,onB,p.tools.length,vaults,p.treasures.map(c=>c.key).join('.')].join('|');M.ring.visible=G.cur===M.pid||(S3.dropHL&&S3.dropHL.kind==='mat'&&S3.dropHL.pid===M.pid);if(sig===M.sig)return;M.sig=sig;const C=M.cont;C.clear();
  const w=M.mw,left=-w/2+0.35,zr1=-0.95,zr2=0.22;
  // 宝石（種類ごとの山）
  p.gems.forEach((n,t)=>{const cx=left+0.25+t*(Math.min(0.7,(w-0.5)/NG));for(let k=0;k<n;k++){const m=new THREE.Mesh(gemGeo(t),gemMat(t));m.scale.setScalar(0.27);m.position.set(cx+((k%2)-0.5)*0.22,0.1+Math.floor(k/6)*0.1,zr1-0.25+Math.floor((k%6)/2)*0.24);m.rotation.y=k;m.castShadow=true;C.add(m);}});
  // 金貨
  for(let k=0;k<p.gold;k++){const m=new THREE.Mesh(GEO.coin||(GEO.coin=new THREE.CylinderGeometry(0.15,0.15,0.045,18)),GMAT.coin||(GMAT.coin=mat(0xe3ae43,{metalness:0.7,roughness:0.3})));const st=Math.floor(k/10);m.position.set(left+0.05+st*0.34,0.03+(k%10)*0.048,zr2);m.castShadow=true;C.add(m);}
  // 鉱夫（雇用済み＝立つ、未雇用＝寝かせて半透明）
  const mx0=left+Math.max(1.1,0.05+Math.ceil(Math.max(1,p.gold)/10)*0.34+0.25);
  for(let k=0;k<p.pieces;k++){const m=new THREE.Mesh(meepleGeo(),pieceMat(p.color));m.scale.setScalar(0.55);m.position.set(mx0+k*0.27,0.02,zr2);C.add(m);}
  // 道具（伏せたカード。金庫は表向き）
  const tx=w/2-0.5;p.tools.forEach((c,k)=>{const m=new THREE.Mesh(GEO.mini||(GEO.mini=new THREE.BoxGeometry(0.62,0.015,0.87)),[mat(0xe8dcc0),mat(0xe8dcc0),new THREE.MeshStandardMaterial({map:c.key==='vault'?texArt('tool','vault'):texArt('tbk','x'),emissive:0xffffff,emissiveMap:c.key==='vault'?texArt('tool','vault'):texArt('tbk','x'),emissiveIntensity:0.3}),mat(0xe8dcc0),mat(0xe8dcc0),mat(0xe8dcc0)]);
   m.position.set(tx-k*0.18,0.02+k*0.016,-0.4+k*0.05);m.rotation.y=0.12*(k-1);C.add(m);});
  // お宝（表向き）
  p.treasures.forEach((c,k)=>{const tx2=texArt('trf',c.key);const m=new THREE.Mesh((M.trg||(M.trg=new THREE.BoxGeometry(TRM.cw(w),0.015,TRM.ch(w)))),[mat(0xe8dcc0),mat(0xe8dcc0),new THREE.MeshStandardMaterial({map:tx2,emissive:0xffffff,emissiveMap:tx2,emissiveIntensity:0.35}),mat(0xe8dcc0),mat(0xe8dcc0),mat(0xe8dcc0)]);m.position.set(k<TREASURE_WIN?TRM.x(w,k):TRM.x(w,TREASURE_WIN-1)-0.12*(k-TREASURE_WIN+1),0.05+k*0.016,TRM.z);C.add(m);});
 });
 // 鉱夫置き場（未雇用のコマ）
 {const arr=G.players.map(p=>PIECE_MAX-p.pieces-(G.stage&&G.stage.pid===p.id?G.stage.pieces:0)),sg=arr.join(',');if(sg!==S3.poolSig){S3.poolSig=sg;S3.pool.clear();let k=0;const pw=L.poolR-L.poolL,cols=Math.max(3,Math.floor(pw/0.42));
  G.order.forEach((pi,r)=>{const n=arr[pi];for(let j=0;j<n;j++,k++){const m=new THREE.Mesh(meepleGeo(),pieceMat(G.players[pi].color));m.scale.setScalar(0.6);m.position.set(poolColX(L,PIECE_MAX-n+j)-(L.poolL+L.poolR)/2,0.02,poolRowZ(L,r)-L.shopZ);m.castShadow=true;S3.pool.add(m);}});}
  const c=G.cur!=null?G.players[G.cur]:null;S3.poolRing.visible=!!(c&&mine(c)&&G.ui.mode==='shop'&&!G.ui.hired&&!G.ui.hireDone&&!G.ui.bought&&c.pieces<PIECE_MAX);}
 // 道具売り場
 S3.shop.forEach((sl,i)=>{const c=G.shop[i];if(!sl.coins){sl.coins=new THREE.Group();S3.root.add(sl.coins);}sl.coins.position.set(L.shopX(i)-0.55,0,L.shopZ-0.75);{const n=c?shopDisc(i):0;if(sl.cn!==n){sl.cn=n;sl.coins.clear();for(let k=0;k<n;k++){const m=new THREE.Mesh(GEO.coin||(GEO.coin=new THREE.CylinderGeometry(0.15,0.15,0.045,18)),GMAT.coin||(GMAT.coin=mat(0xe3ae43,{metalness:0.7,roughness:0.3})));m.scale.setScalar(1.25);m.position.set(0,0.1+k*0.06,0);m.castShadow=true;sl.coins.add(m);}if(n)sfx('coin');}sl.coins.position.y=(G.ui.mode==='shop'&&G.ui.shopSel===i)?0.32:0;}
 sl.h.visible=!!c;sl.h.position.y=(G.ui.mode==='shop'&&G.ui.shopSel===i)?0.35:0.03;if(c){setFace(sl.c,4,texArt('tool',c.key));if(sl.id!==c.id){const pv=S3.shopPrev&&S3.shopPrev[c.id];sl.id=c.id;sl.A={t:0,from:pv!=null&&pv!==i?[L.shopX(pv),L.shopZ]:L.deckP(2)};}}else sl.id=null;});
 S3.shopPrev={};G.shop.forEach((c,i)=>{if(c)S3.shopPrev[c.id]=i;});
 S3.trShow.forEach((sl,i)=>{const c=G.trShow[i];sl.h.visible=!!c;const hot=c&&cur&&mine(cur)&&G.ui.mode==='shop'&&canDeliver(cur,c)&&!G.ui.delivered;sl.h.position.y=hot?0.22:0.03;if(c){setFace(sl.c,4,texArt('trf',c.key));if(sl.id!==c.id){sl.id=c.id;sl.A={t:0,from:[L.trDeckX,L.trZ]};}}else sl.id=null;sl.hot=hot;});
 {const D=S3.trDeck,hgt=Math.max(0.03,Math.min(0.5,G.trDeck.length*0.03));D.body.scale.y=hgt;D.body.position.y=hgt/2;D.top.position.y=hgt+0.002;D.g.visible=G.trDeck.length>0;S3.trRing.visible=!!(cur&&mine(cur)&&G.ui.mode==='shop'&&!G.ui.delivered&&G.trShow.some(c=>canDeliver(cur,c)));}
 {const p=G.cur!=null?G.players[G.cur]:null;S3.shopRing.visible=!!(p&&mine(p)&&G.ui.mode==='shop');}
 // 山札
 [[G.gemDeck,G.gemDeck[0]?texArt('gb',G.gemDeck[0].type):null],[G.groundDeck,G.groundDeck[0]?texArt('grb',G.groundDeck[0].h):null],[G.toolDeck,texArt('tbk','x')]].forEach(([dk,tex],k)=>{const D=S3.decks[k],hgt=Math.max(0.03,Math.min(0.9,dk.length*0.02));D.body.scale.y=hgt;D.body.position.y=hgt/2;D.top.position.y=hgt+0.002;D.g.visible=dk.length>0;if(tex&&D.top.material.map!==tex){D.top.material.map=tex;D.top.material.emissiveMap=tex;D.top.material.needsUpdate=true;}});
 if(G.fxSeq&&G.fxSeq!==S3.fxSeen){S3.fxSeen=G.fxSeq;playFx(G.fxLast);}
 while(G.fxQ&&G.fxQ.length)playFly(G.fxQ.shift());
}
function faceToCam(m,v){const h=new THREE.Object3D();h.position.copy(m.position);h.up.set(0,1,0);h.lookAt(S3.cam.position);return h.quaternion.clone().multiply(m.userData.faceQ[v-1]);}
function playFx(f){if(!f)return;const L=LO;
 if(f.type==='dice'){sfx('dice');S3.zoom=1;S3.pan=[0,0];applyView();S3.roll={t:0,vals:f.vals,title:f.title,spin:S3.dice.map(()=>new THREE.Vector3(Math.random()*16-8,Math.random()*16-8,Math.random()*16-8)),settled:false};
  S3.dice.forEach((m,t)=>{m.position.set(L.dieP(t)[0]+(Math.random()-.5)*0.8,4.5+t*0.5,L.dieP(t)[1]+(Math.random()-.5)*0.6);m.userData.vy=0;m.userData.tq=faceToCam({position:new THREE.Vector3(L.dieP(t)[0],0.46,L.dieP(t)[1]),userData:m.userData},f.vals[t]);});rollUI(true);return;}
 const d=S3.ds[f.sq];if(!d)return;
 if(f.type==='collapse'){sfx('collapse');buzz&&navigator.vibrate&&(()=>{try{navigator.vibrate([60,40,120]);}catch(_){}})();S3.shake=1;d.tile.userData.sink=1;
  for(let k=0;k<(S3.lite?3:8);k++){const m=new THREE.Mesh(gemGeo(f.t),gemMat(f.t));m.scale.setScalar(0.35+Math.random()*0.3);m.position.set(d.x+(Math.random()-.5)*2.4,6+Math.random()*3,L.tileZ+(Math.random()-.5)*2);m.castShadow=true;S3.root.add(m);S3.anims.push({m,v:new THREE.Vector3((Math.random()-.5),0,(Math.random()-.5)),life:2.4,spin:Math.random()*6,fall:true});}
  for(let k=0;k<(S3.lite?6:24);k++){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(0.07+Math.random()*0.1,0),mat(0x6e5a4a,{flatShading:true}));m.position.set(d.x+(Math.random()-.5)*2.6,5+Math.random()*3,L.tileZ+(Math.random()-.5)*2.2);S3.root.add(m);S3.anims.push({m,v:new THREE.Vector3((Math.random()-.5)*1.5,0,(Math.random()-.5)*1.5),life:2,spin:Math.random()*8,fall:true});}
 }else if(f.type==='success'){sfx('success');
  for(let k=0;k<(S3.lite?5:16);k++){const m=new THREE.Mesh(new THREE.OctahedronGeometry(0.07,0),new THREE.MeshBasicMaterial({color:0xfff2b0,transparent:true}));m.position.set(d.x+(Math.random()-.5)*2,0.3,L.tileZ+(Math.random()-.5)*1.8);S3.root.add(m);S3.anims.push({m,v:new THREE.Vector3((Math.random()-.5)*0.8,2.5+Math.random()*2,0),life:1.2,spin:6,spark:true});}}}

function matPos(pid){const M=S3.mats.find(m=>m.pid===pid);return M?new THREE.Vector3(M.g.position.x,0.1,LO.matZ):new THREE.Vector3(0,0,LO.matZ);}
function fly(mesh,from,to,dur=0.8,delay=0,h=2.5,end){mesh.position.copy(from);S3.root.add(mesh);S3.anims.push({m:mesh,flyT:-delay,dur,from:from.clone(),to:to.clone(),h,end,life:99});}
function playFly(f){if(!S3.ok||!LO)return;const L=LO;
 if(f.type==='sell'){setTimeout(()=>sfx('coin'),700);const to=new THREE.Vector3((L.exL+L.exR)/2,0.2,L.exZ);let k=0;f.arr.forEach((n,t)=>{for(let j=0;j<n;j++,k++){const m=new THREE.Mesh(gemGeo(t),gemMat(t));m.scale.setScalar(0.34);fly(m,matPos(f.pid),to,0.7,k*0.07,2.5,()=>S3.root.remove(m));}});
  for(let j=0;j<Math.min(8,k+1);j++){const c=new THREE.Mesh(GEO.coin||(GEO.coin=new THREE.CylinderGeometry(0.15,0.15,0.045,18)),GMAT.coin||(GMAT.coin=mat(0xe3ae43,{metalness:0.7,roughness:0.3})));fly(c,to,matPos(f.pid),0.7,0.7+k*0.07+j*0.06,2.5,()=>S3.root.remove(c));}}
 else if(f.type==='steal'){sfx('steal');let k=0;f.arr.forEach((n,t)=>{for(let j=0;j<n;j++,k++){const m=new THREE.Mesh(gemGeo(t),gemMat(t));m.scale.setScalar(0.36);fly(m,matPos(f.from),matPos(f.to),0.9,k*0.1,3,()=>S3.root.remove(m));}});}
 else if(f.type==='buy'){if(G.players[f.pid].cpu)sfx('buy');const c=cardMesh();setFace(c,4,TOOLS[f.key]?texArt('tool',f.key):texArt('tbk','x'));c.rotation.x=-Math.PI/2;const sp=new THREE.Vector3(L.shopX(f.i),0.1,L.shopZ);fly(c,sp,matPos(f.pid),0.9,0,3.5,()=>S3.root.remove(c));}
 else if(f.type==='shuffle'){S3.shuf=1;}
 else if(f.type==='shopout'){const c=cardMesh();setFace(c,4,TOOLS[f.key]?texArt('tool',f.key):texArt('tbk','x'));c.rotation.x=-Math.PI/2;fly(c,new THREE.Vector3(L.shopX(f.i),0.1,L.shopZ),new THREE.Vector3(L.deckP(2)[0],0.4,L.deckP(2)[1]),0.9,0,2.5,()=>S3.root.remove(c));sfx('deal');}
 else if(f.type==='toolmove'){sfx('steal');const c=cardMesh();setFace(c,4,texArt('tbk','x'));c.rotation.x=-Math.PI/2;c.scale.setScalar(0.5);const to=f.to!=null?matPos(f.to):new THREE.Vector3(L.deckP(2)[0],0.2,L.deckP(2)[1]);fly(c,matPos(f.from),to,0.9,0,3,()=>S3.root.remove(c));}
 else if(f.type==='treasure'){sfx('success');const c=cardMesh();setFace(c,4,texArt('trf',f.key));c.rotation.x=-Math.PI/2;const sp=f.i>=0?new THREE.Vector3(L.trX(f.i),0.1,L.trZ):new THREE.Vector3(L.trDeckX,0.5,L.trZ);fly(c,sp,matPos(f.pid),1.0,0.15,4,()=>S3.root.remove(c));
  if(f.arr){let k=0;f.arr.forEach((n,t)=>{for(let j=0;j<n;j++,k++){const m=new THREE.Mesh(gemGeo(t),gemMat(t));m.scale.setScalar(0.34);fly(m,matPos(f.pid),new THREE.Vector3(L.stockX(t),0.2,L.diceZ),0.8,k*0.08,2.5,()=>S3.root.remove(m));}});}}
 else if(f.type==='hire'){if(G.players[f.pid].cpu)sfx('hire');S3.hirePulse={pid:f.pid,t:0};}}
let lastT=0;
function tick(t){
 const dt=Math.min(0.05,(t-lastT)/1000||0.016);lastT=t;if(!G||!S3.ok||!LO)return;
 {const r=wantRegion();if(r!==S3.region){S3.region=r;S3.zoom=1;S3.pan=[0,0];frameCam();}}
 camStep(dt);
 if(S3.shake>0){S3.shake=Math.max(0,S3.shake-dt*1.3);}
 const ease=k=>1-Math.pow(1-k,3);
 const deal=(A,mesh,holder)=>{if(!A)return null;A.t+=dt;const k=Math.min(1,A.t/0.6),e=ease(k);
  const dx=A.from[0]-holder.position.x,dz=A.from[1]-holder.position.z;mesh.position.set(dx*(1-e),-dz*(1-e),Math.sin(e*Math.PI)*1.6+0.0);mesh.rotation.z=(1-e)*1.8;return k>=1?null:A;};
 S3.ds.forEach(d=>{
  d.dealCA=deal(d.dealCA,d.cc,d.ch);d.dealGA=deal(d.dealGA,d.gc,d.gh);
  [[d.cc,'flipC'],[d.cc2,'flipC2'],[d.gc,'flipG']].forEach(([m,k])=>{m.rotation.y+=(d[k]-m.rotation.y)*Math.min(1,dt*7);if(!(m===d.cc&&d.dealCA)&&!(m===d.gc&&d.dealGA)&&m!==d.cc2)m.position.z=Math.abs(Math.sin(m.rotation.y))*0.9;});
  [...d.pieces.children,...d.tools.children].forEach(m=>{const F=m.userData.fly;if(!F)return;F.k+=dt/0.7;if(F.k<0)return;const k=Math.min(1,F.k),e=1-Math.pow(1-k,3);m.position.set(F.f[0]+(F.t[0]-F.f[0])*e,(F.y||0.03)+Math.sin(e*Math.PI)*2.2,F.f[1]+(F.t[1]-F.f[1])*e);if(k>=1){m.userData.fly=null;buzzSoft&&buzzSoft();}});
  d.pieces.children.forEach(m=>{const u=m.userData.drop;if(!u)return;if(u.delay>0){u.delay-=dt;return;}u.v-=dt*20;m.position.y+=u.v*dt;if(m.position.y<=u.y){m.position.y=u.y;u.v=Math.abs(u.v)>2?-u.v*0.3:0;if(!u.v)m.userData.drop=null;}});
  d.ghost.children.forEach((m,k)=>{if(!m.userData.noBob)m.position.y=0.03+Math.abs(Math.sin(t/300+k))*0.12;});
  const tu=d.tile.userData;if(tu.sink>0){tu.sink=Math.max(0,tu.sink-dt*0.8);d.tile.position.y=-Math.sin(tu.sink*Math.PI)*0.15;}else d.tile.position.y=0;
  const dh=S3.dropHL&&S3.dropHL.kind==='col'&&S3.dropHL.i===d.i;d.ring.visible=d.ring.visible||dh;if(d.ring.visible)d.ring.material.color.setHSL(dh?0.5:tu.sink>0?0:0.12,0.9,0.55+Math.sin(t/(dh?120:250))*0.15);
 });
 S3.shop.forEach(sl=>{sl.A=deal(sl.A,sl.c,sl.h);});
 if(S3.trShow)S3.trShow.forEach(sl=>{sl.A=deal(sl.A,sl.c,sl.h);});
 if(S3.trRing&&S3.trRing.visible)S3.trRing.material.color.setHSL(0.95,0.8,0.6+Math.sin(t/220)*0.2);
 if(S3.mats)S3.mats.forEach(M=>M.piles&&M.piles.forEach(pl=>{if(pl.r.visible){const sc=pl.st===2?1.15:1+Math.sin(t/180)*0.12;pl.r.scale.set(sc,sc,sc);}}));
 if(S3.shopRing.visible)S3.shopRing.material.color.setHSL(0.12,0.9,0.5+Math.sin(t/220)*0.2);
 if(S3.poolRing&&S3.poolRing.visible)S3.poolRing.material.color.setHSL(0.72,0.8,0.6+Math.sin(t/220)*0.2);
 // ダイス
 if(S3.roll){const R=S3.roll;R.t+=dt;
  S3.dice.forEach((m,t)=>{if(R.t<1.3){m.userData.vy-=dt*24;m.position.y+=m.userData.vy*dt;if(m.position.y<0.46){m.position.y=0.46;m.userData.vy=-m.userData.vy*0.42;}
    const sp=R.spin[t].clone().multiplyScalar(Math.max(0.15,1-R.t/1.3));m.rotation.x+=sp.x*dt;m.rotation.y+=sp.y*dt;m.rotation.z+=sp.z*dt;}
   else{const hx=LO.dieP(t)[0],hz=LO.dieP(t)[1];m.position.x+=(hx-m.position.x)*Math.min(1,dt*8);m.position.z+=(hz-m.position.z)*Math.min(1,dt*8);m.position.y+=(0.46-m.position.y)*Math.min(1,dt*10);m.quaternion.slerp(m.userData.tq,Math.min(1,dt*9));}});
  if(R.t>1.75&&!R.settled){R.settled=true;S3.diceShown=[...R.vals];rollUI(true,true);}
  if(R.t>3.3){S3.roll=null;rollUI(false);}
 }else{S3.dice.forEach((m,t)=>{if(S3.diceShown[t]!==G.dice[t]){S3.diceShown[t]=G.dice[t];m.userData.tq=faceToCam(m,G.dice[t]);}if(m.userData.tq)m.quaternion.slerp(m.userData.tq,Math.min(1,dt*8));});}
 if(S3.shuf>0){S3.shuf=Math.max(0,S3.shuf-dt*1.2);const D=S3.decks[2].g;D.rotation.y=Math.sin(S3.shuf*30)*0.25*S3.shuf;D.position.y=Math.abs(Math.sin(S3.shuf*15))*0.3*S3.shuf;}
 for(let k=S3.anims.length-1;k>=0;k--){const a=S3.anims[k];
  if(a.flyT!=null){a.flyT+=dt/a.dur;if(a.flyT<0){a.m.visible=false;continue;}a.m.visible=true;const q=Math.min(1,a.flyT),e=1-Math.pow(1-q,2.2);a.m.position.lerpVectors(a.from,a.to,e);a.m.position.y+=Math.sin(e*Math.PI)*a.h;a.m.rotation.y+=dt*6;if(q>=1){if(a.end)a.end();S3.anims.splice(k,1);}continue;}
  a.life-=dt;if(a.fall)a.v.y-=dt*9.8;a.m.position.addScaledVector(a.v,dt);a.m.rotation.x+=a.spin*dt;a.m.rotation.y+=a.spin*dt*0.7;
  if(a.fall&&a.m.position.y<0.15&&a.v.y<0){a.m.position.y=0.15;a.v.y*=-0.3;a.v.x*=0.6;a.v.z*=0.6;}
  if(a.spark)a.m.material.opacity=Math.max(0,a.life/1.2);
  if(a.life<=0){S3.root.remove(a.m);S3.anims.splice(k,1);}}
 S3.r.render(S3.scene,S3.cam);
 placeLabels();
}
// ---- HTMLラベル ----
const _v=typeof THREE!=='undefined'?new THREE.Vector3():null;
function project(x,y,z){_v.set(x,y,z).project(S3.cam);const w=S3.st.clientWidth,h=S3.st.clientHeight;return [(_v.x+1)/2*w,(1-_v.y)/2*h];}
function placeLabels(){if(!S3.ok||!LO)return;const L=document.getElementById('labels');if(!L.__els)return;
 const c0=project(LO.colX(0),0,LO.tileZ),c1=project(LO.colX(0)+COLW,0,LO.tileZ),colPx=Math.abs(c1[0]-c0[0]),sz=colPx<95?'xs':colPx<150?'s':'';if(L.dataset.sz!==sz)L.dataset.sz=sz;
 S3.ds.forEach((d,i)=>{const el=L.__els[i];if(el){const [x,y]=project(d.x,0,LO.tileZ-1.05);el.style.left=x+'px';el.style.top=y+'px';}
  const pe=L.__price&&L.__price[i];if(pe){const [px,py]=project(d.x,0.05,LO.gemZ+CARD_H/2+0.05);pe.style.left=px+'px';pe.style.top=py+'px';}
  const ce=L.__cue&&L.__cue[i];if(ce&&ce.style.display!=='none'){const [cx2,cy2]=project(d.x,0.1,LO.gemZ);ce.style.left=cx2+'px';ce.style.top=cy2+'px';}
  const f=L.__flash[i];if(f){const [fx,fy]=project(d.x,0.6,LO.tileZ);f.style.left=fx+'px';f.style.top=fy+'px';}});
 if(L.__mat&&S3.mats)S3.mats.forEach((M,k)=>{const e=L.__mat[k];if(!e)return;const [x,y]=project(M.g.position.x,0,LO.matZ-LO.matD/2-0.05);e.style.left=x+'px';e.style.top=y+'px';const a2=project(M.g.position.x-M.mw/2,0,LO.matZ),b2=project(M.g.position.x+M.mw/2,0,LO.matZ);e.classList.toggle('tight',Math.abs(b2[0]-a2[0])<118);});
 if(L.__ex){const [x,y]=project((LO.exL+LO.exR)/2,0.05,LO.exZ-1.3);L.__ex.style.left=x+'px';L.__ex.style.top=y+'px';}
 if(L.__dia){const [x,y]=project(LO.diaX,0.05,LO.diceZ+1.05);L.__dia.style.left=x+'px';L.__dia.style.top=y+'px';}
 if(L.__tr)L.__tr.forEach((e,i)=>{const [x,y]=project(LO.trX(i),0.05,LO.trZ+CARD_H/2+0.02);e.style.left=x+'px';e.style.top=y+'px';});
 if(L.__shop)L.__shop.forEach((e,i)=>{const [x,y]=project(LO.shopX(i),0.05,LO.shopZ+CARD_H/2+0.02);e.style.left=x+'px';e.style.top=y+'px';});
 // 上の情報バーに重なる札は隠す／お宝の必要宝石は札の幅に収める
 {const top=(S3.hudH||0)+4;[...L.children].forEach(e=>{if(!e.classList.contains('dl'))return;const y=parseFloat(e.style.top);e.style.visibility=(!isNaN(y)&&y<top)?'hidden':'';});
  if(L.__tr){const a=project(LO.trX(0)-CARD_W/2,0,LO.trZ+CARD_H/2),b=project(LO.trX(0)+CARD_W/2,0,LO.trZ+CARD_H/2),cw=Math.max(40,Math.abs(b[0]-a[0])+6);const tiny=cw<64;L.__tr.forEach(e=>{const pt=e.firstChild;if(pt&&pt.style)pt.style.maxWidth=cw+'px';if(tiny)e.style.visibility='hidden';});}}
 tutPos();
 if(S3.roll&&S3.roll.settled){const ui=document.getElementById('rollui');ui.querySelectorAll('.rl').forEach((e,t)=>{const [x,y]=project(LO.diceX(t),0,LO.diceZ+1.15);e.style.left=x+'px';e.style.top=y+'px';});}}
function rollUI(on,settled){const el=document.getElementById('rollui');if(!el)return;if(!on){el.className='';el.innerHTML='';return;}
 const R=S3.roll||{vals:G.dice,title:''};el.className='show';
 el.innerHTML=(document.getElementById('banner').classList.contains('show')?'':`<div class="rt">${esc(R.title||'宝石ダイスを振る')}</div>`)+(settled||!S3.ok?GEMS.slice(0,ND).map((g,t)=>`<div class="rl" style="${S3.ok?'':`left:${20+t*20}%;top:50%`}"><b>${gimg(t,16)}<span class="coin"></span>${R.vals[t]}</b><small>重さ${R.vals[t]}</small></div>`).join(''):'');placeLabels();}
function onDistrictTap(i){const p=G&&G.cur!=null?G.players[G.cur]:null;if(p&&mine(p)&&G.ui.mode==='mine'&&!G.ui.notice){handle('sq',String(i));return;}showDistrict(i);}
