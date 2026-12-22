// ============ サウンド（Web Audio で合成：BGM と効果音） ============
const AU={ctx:null,on:{bgm:true,sfx:true},vol:{bgm:0.55,sfx:0.8},last:{}};
try{const s=JSON.parse(localStorage.getItem('hoseki_audio')||'null');if(s)Object.assign(AU.on,s);}catch(_){}
function auSave(){try{localStorage.setItem('hoseki_audio',JSON.stringify(AU.on));}catch(_){}}
function auInit(){
 if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume().catch(()=>{});return;}
 try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C();AU.ctx=c;
  AU.master=c.createGain();AU.master.gain.value=0.9;AU.master.connect(c.destination);
  // 洞窟の残響（合成インパルス）
  const len=c.sampleRate*3.2,ir=c.createBuffer(2,len,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6);}
  AU.rev=c.createConvolver();AU.rev.buffer=ir;AU.revG=c.createGain();AU.revG.gain.value=0.32;AU.rev.connect(AU.revG);AU.revG.connect(AU.master);
  AU.bgm=c.createGain();AU.bgm.gain.value=AU.on.bgm?AU.vol.bgm:0;AU.bgm.connect(AU.master);AU.bgm.connect(AU.rev);
  AU.sfx=c.createGain();AU.sfx.gain.value=AU.on.sfx?AU.vol.sfx:0;AU.sfx.connect(AU.master);AU.sfxRev=c.createGain();AU.sfxRev.gain.value=0.25;AU.sfx.connect(AU.sfxRev);AU.sfxRev.connect(AU.rev);
  const nb=c.createBuffer(1,c.sampleRate,c.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;AU.noise=nb;
  bgmStart();
 }catch(e){AU.ctx=null;}
}
function auSet(kind,on){AU.on[kind]=on;auSave();if(!AU.ctx)return;const g=kind==='bgm'?AU.bgm:AU.sfx;g.gain.setTargetAtTime(on?AU.vol[kind]:0,AU.ctx.currentTime,0.2);}
document.addEventListener('pointerdown',()=>auInit(),{capture:true});document.addEventListener('keydown',()=>auInit(),{capture:true});
// ---- 部品 ----
function tone(dest,{f=440,t=0,dur=0.4,type='sine',a=0.005,g=0.3,rel=null,f2=null,det=0}){const c=AU.ctx,o=c.createOscillator(),gn=c.createGain(),st=c.currentTime+t;
 o.type=type;o.frequency.setValueAtTime(f,st);if(f2)o.frequency.exponentialRampToValueAtTime(f2,st+dur);o.detune.value=det;
 gn.gain.setValueAtTime(0.0001,st);gn.gain.exponentialRampToValueAtTime(g,st+a);gn.gain.exponentialRampToValueAtTime(0.0001,st+(rel??dur));o.connect(gn);gn.connect(dest);o.start(st);o.stop(st+(rel??dur)+0.05);}
function noise(dest,{t=0,dur=0.2,g=0.3,f=1200,q=1,type='bandpass',f2=null}){const c=AU.ctx,s=c.createBufferSource(),fl=c.createBiquadFilter(),gn=c.createGain(),st=c.currentTime+t;s.buffer=AU.noise;s.loop=true;
 fl.type=type;fl.frequency.setValueAtTime(f,st);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,st+dur);fl.Q.value=q;gn.gain.setValueAtTime(g,st);gn.gain.exponentialRampToValueAtTime(0.0001,st+dur);
 s.connect(fl);fl.connect(gn);gn.connect(dest);s.start(st);s.stop(st+dur+0.05);}
// ---- 効果音 ----
function sfx(name){if(!AU.ctx||!AU.on.sfx)return;const now=performance.now();if(AU.last[name]&&now-AU.last[name]<60)return;AU.last[name]=now;const D=AU.sfx;
 try{switch(name){
  case 'place':tone(D,{f:180,f2:90,dur:0.12,type:'triangle',g:0.35});noise(D,{dur:0.06,g:0.15,f:900});break;
  case 'deal':noise(D,{dur:0.12,g:0.12,f:3000,f2:1200,q:0.7});break;
  case 'flip':noise(D,{dur:0.18,g:0.18,f:1800,f2:4000,q:0.8});tone(D,{f:520,t:0.05,dur:0.12,type:'triangle',g:0.08});break;
  case 'coin':[0,0.06,0.12].forEach((t,i)=>{tone(D,{f:1568+i*200,t,dur:0.25,type:'square',g:0.05});tone(D,{f:2637+i*150,t,dur:0.18,g:0.05});});break;
  case 'gem':tone(D,{f:1760,dur:0.5,g:0.12});tone(D,{f:2637,t:0.02,dur:0.45,g:0.07});break;
  case 'dice':for(let i=0;i<9;i++)noise(D,{t:i*0.07+Math.random()*0.03,dur:0.05,g:0.22*(1-i/11),f:2200+Math.random()*1500,q:3});tone(D,{f:300,t:0.65,dur:0.08,type:'triangle',g:0.15});break;
  case 'success':[523,659,784,1047].forEach((f,i)=>tone(D,{f,t:i*0.07,dur:0.6,type:'triangle',g:0.12}));tone(D,{f:2093,t:0.3,dur:0.8,g:0.05});break;
  case 'collapse':tone(D,{f:70,f2:30,dur:1.6,type:'sawtooth',g:0.35});noise(D,{dur:1.8,g:0.5,f:300,f2:80,type:'lowpass'});for(let i=0;i<10;i++)noise(D,{t:0.2+i*0.12+Math.random()*0.1,dur:0.08,g:0.25,f:600+Math.random()*900,q:2});break;
  case 'buy':tone(D,{f:880,dur:0.15,type:'triangle',g:0.15});tone(D,{f:1318,t:0.08,dur:0.3,type:'triangle',g:0.12});sfx2('coin');break;
  case 'hire':tone(D,{f:196,dur:0.25,type:'triangle',g:0.2});tone(D,{f:294,t:0.12,dur:0.35,type:'triangle',g:0.2});break;
  case 'steal':noise(D,{dur:0.25,g:0.18,f:500,f2:2500,q:2});tone(D,{f:660,f2:330,t:0.05,dur:0.25,type:'square',g:0.05});break;
  case 'click':tone(D,{f:1200,dur:0.04,type:'square',g:0.03});break;
  case 'error':tone(D,{f:220,dur:0.12,type:'square',g:0.05});tone(D,{f:185,t:0.1,dur:0.15,type:'square',g:0.05});break;
  case 'tick':tone(D,{f:1046,dur:0.12,type:'triangle',g:0.08});break;
  case 'gong':[110,165,220,330].forEach((f,i)=>tone(D,{f,dur:2.5,type:i%2?'triangle':'sine',g:0.12/(i+1),a:0.01}));noise(D,{dur:0.3,g:0.1,f:400});break;
  case 'peek':tone(D,{f:740,dur:0.1,type:'sine',g:0.06});break;
 }}catch(_){}}
function sfx2(n){const k=AU.last[n];AU.last[n]=0;sfx(n);if(k)AU.last[n]=performance.now();}
// ---- BGM：宝石の灯る鉱山街（Dドリア旋法・8分の6拍子。ハープ、笛、手太鼓、結晶のチャイム、遠くのツルハシ） ----
const BGM={bar:0,timer:null,next:0,mode:'title',cur:'title'};
// 場面ごとの曲調：title＝ゆったり（タイトル・準備）、game＝対戦中、climax＝だれかが勝利目前
const BCH2=[[50,53,57],[46,50,53],[48,52,55],[45,49,52],[50,53,57],[46,50,53],[43,46,50],[45,49,52]];// Dm B♭ C A Dm B♭ Gm A
const MEL2=[[[0,81,1],[1,77,1],[2,74,1],[3,81,1],[4,79,2]],[[0,77,1],[1,74,1],[2,70,1],[3,77,3]],[[0,76,1],[1,79,1],[2,84,1],[3,83,1],[4,79,2]],[[0,76,3],[3,73,3]],
 [[0,74,1],[1,77,1],[2,81,1],[3,86,3]],[[0,82,1],[1,81,1],[2,77,1],[3,74,3]],[[0,79,1],[1,77,1],[2,74,1],[3,70,1],[4,74,2]],[[0,73,2],[2,76,1],[3,81,3]]];
const BCH=[[50,53,57],[43,47,50],[50,53,57],[48,52,55],[50,53,57],[43,47,50],[48,52,55],[45,48,52]];// Dm G Dm C Dm G C Am
const MEL=[[[0,74,2],[2,77,1],[3,76,1],[4,74,2]],[[0,71,2],[2,74,1],[3,79,3]],[[0,81,2],[2,79,1],[3,77,1],[4,76,2]],[[0,72,3],[3,76,3]],
 [[0,74,2],[2,77,1],[3,81,3]],[[0,83,2],[2,81,1],[3,79,1],[4,77,2]],[[0,76,2],[2,79,1],[3,76,1],[4,72,2]],[[0,76,3],[3,74,3]]];
const mf=n=>440*Math.pow(2,(n-69)/12);
function bgmStart(){if(BGM.timer)return;BGM.next=AU.ctx.currentTime+0.3;BGM.timer=setInterval(bgmSched,200);}
function harp(D,f,t,g){tone(D,{f,t,dur:1.1,type:'triangle',a:0.003,g});tone(D,{f:f*2,t,dur:0.35,type:'sine',a:0.002,g:g*0.25});}
function flute(D,f,t,len,g){const c=AU.ctx,st=c.currentTime+t,o=c.createOscillator(),lfo=c.createOscillator(),lg=c.createGain(),gn=c.createGain(),fl=c.createBiquadFilter();
 o.type='sine';o.frequency.value=f;lfo.frequency.value=5.2;lg.gain.value=f*0.006;lfo.connect(lg);lg.connect(o.frequency);fl.type='lowpass';fl.frequency.value=f*4;
 gn.gain.setValueAtTime(0.0001,st);gn.gain.exponentialRampToValueAtTime(g,st+0.07);gn.gain.setValueAtTime(g*0.85,st+Math.max(0.08,len-0.12));gn.gain.exponentialRampToValueAtTime(0.0001,st+len+0.25);
 o.connect(fl);fl.connect(gn);gn.connect(D);o.start(st);lfo.start(st);o.stop(st+len+0.3);lfo.stop(st+len+0.3);
 noise(D,{t,dur:Math.min(0.12,len),g:g*0.15,f:f*2,q:2});}
function chime(D,f,t,g){tone(D,{f,t,dur:2.6,type:'sine',a:0.002,g});tone(D,{f:f*2.76,t,dur:1.2,type:'sine',a:0.002,g:g*0.3});tone(D,{f:f*5.4,t,dur:0.5,type:'sine',a:0.001,g:g*0.12});}
function bgmSched(){const c=AU.ctx;if(!c)return;if(c.state!=='running'){BGM.next=Math.max(BGM.next,c.currentTime+0.2);return;}
 while(BGM.next<c.currentTime+1.2){
  if(BGM.mode!==BGM.cur&&BGM.bar%2===0){BGM.cur=BGM.mode;BGM.bar=0;}
  const MD=BGM.cur,e8=60/(MD==='title'?126:MD==='climax'?192:168),barLen=e8*6;
  if(MD==='title'){bgmTitleBar(c,e8,barLen);continue;}if(MD==='climax'){bgmClimaxBar(c,e8,barLen);continue;}
  const t0=BGM.next-c.currentTime,bi=BGM.bar%8,sec=Math.floor(BGM.bar/8)%4,ch=BCH[bi],D=AU.bgm;
  // 低い持続（柔らかく支える）
  tone(D,{f:mf(ch[0]-12),t:t0,dur:barLen,type:'sine',a:0.3,g:0.07,rel:barLen+0.3});
  ch.forEach(n=>tone(D,{f:mf(n+12),t:t0,dur:barLen,type:'sine',a:0.6,g:0.012,rel:barLen+0.6}));
  // ハープの分散和音（8分の6のゆれ）
  const pat=[0,2,4,5,4,2],notes=[ch[0],ch[1],ch[2],ch[0]+12,ch[1]+12,ch[2]+12];
  pat.forEach((k,s)=>{if(sec===3&&s%3)return;harp(D,mf(notes[k]+12),t0+s*e8,s===0?0.06:0.04);});
  // 手太鼓（1拍目は深く、4拍目は軽く）
  if(sec!==3){tone(D,{f:110,f2:55,t:t0,dur:0.25,type:'sine',a:0.004,g:0.16});noise(D,{t:t0,dur:0.08,g:0.05,f:400,q:1});
   tone(D,{f:150,f2:80,t:t0+3*e8,dur:0.15,type:'sine',a:0.004,g:0.08});if(bi%2)noise(D,{t:t0+5*e8,dur:0.04,g:0.04,f:2500,q:3});}
  // 遠くのツルハシ（木と石の乾いた音、ときどき）
  if(sec===1&&(bi===1||bi===5)){[2,5].forEach(s=>{noise(D,{t:t0+s*e8,dur:0.03,g:0.06,f:3200,q:8});tone(D,{f:1900,t:t0+s*e8,dur:0.08,type:'square',a:0.001,g:0.006});});}
  // 笛の旋律（2・3周目。3周目は1オクターブ下でしっとり）
  if(sec===1||sec===2){const dn=sec===2?-12:0;MEL[bi].forEach(([s,n,l])=>flute(D,mf(n+dn),t0+s*e8,l*e8*0.95,sec===2?0.07:0.06));}
  // 結晶のチャイム（天井の宝石がきらめく）
  const pent=[86,89,91,93,96,98];if(bi%2===0||sec===3){const n=pent[Math.floor(Math.random()*pent.length)];chime(D,mf(n),t0+(Math.floor(Math.random()*6))*e8,sec===3?0.03:0.018);}
  BGM.bar++;BGM.next+=barLen;}}

// タイトル：太鼓なし、ゆったりしたハープと低い笛、チャイム多め
function bgmTitleBar(c,e8,barLen){const t0=BGM.next-c.currentTime,bi=BGM.bar%8,sec=Math.floor(BGM.bar/8)%2,ch=BCH[bi],D=AU.bgm;
 tone(D,{f:mf(ch[0]-12),t:t0,dur:barLen,type:'sine',a:0.6,g:0.06,rel:barLen+0.6});
 ch.forEach(n=>tone(D,{f:mf(n+12),t:t0,dur:barLen,type:'sine',a:1.0,g:0.014,rel:barLen+1.0}));
 [0,2,4].forEach((k,s)=>harp(D,mf([ch[0],ch[1],ch[2]][s]+12+(s===2?12:0)),t0+k*e8,0.045));
 if(sec===1)MEL[bi].forEach(([s,n,l])=>flute(D,mf(n-12),t0+s*e8,l*e8*0.95,0.055));
 const pent=[86,89,91,93,96,98];for(let k=0;k<2;k++)chime(D,mf(pent[Math.floor(Math.random()*6)]),t0+Math.floor(Math.random()*6)*e8,0.022);
 BGM.bar++;BGM.next+=barLen;}
// 勝利目前：速く、8分の刻みと低音の反復、高い笛
function bgmClimaxBar(c,e8,barLen){const t0=BGM.next-c.currentTime,bi=BGM.bar%8,sec=Math.floor(BGM.bar/8)%2,ch=BCH2[bi],D=AU.bgm;
 for(let s=0;s<6;s++)tone(D,{f:mf(ch[0]-12+(s%3===2?7:0)),t:t0+s*e8,dur:e8*0.9,type:'triangle',a:0.004,g:0.07});
 ch.forEach(n=>tone(D,{f:mf(n+12),t:t0,dur:barLen,type:'sawtooth',a:0.05,g:0.006,rel:barLen*0.6}));
 tone(D,{f:110,f2:50,t:t0,dur:0.25,type:'sine',a:0.003,g:0.2});tone(D,{f:110,f2:50,t:t0+3*e8,dur:0.22,type:'sine',a:0.003,g:0.15});
 for(let s=0;s<6;s++)noise(D,{t:t0+s*e8,dur:0.03,g:s%3===0?0.05:0.025,f:5000,q:4});
 if(bi%2===1)[1,4].forEach(s=>{noise(D,{t:t0+s*e8,dur:0.03,g:0.06,f:3200,q:8});tone(D,{f:1900,t:t0+s*e8,dur:0.06,type:'square',a:0.001,g:0.007});});
 MEL2[bi].forEach(([s,n,l])=>flute(D,mf(n+(sec?0:-12)),t0+s*e8,l*e8*0.9,0.06));
 if(bi===7)chime(D,mf(98),t0+5*e8,0.03);
 BGM.bar++;BGM.next+=barLen;}
