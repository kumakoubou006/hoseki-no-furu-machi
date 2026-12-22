// ============ イラスト生成（Canvas 2D） ============
const FT='"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif', FB='"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif';
const CW=512,CH=720;
const ART={c:{},u:{}};
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];}
function rr(x,X,y,w,h,r){x.beginPath();x.moveTo(X+r,y);x.arcTo(X+w,y,X+w,y+h,r);x.arcTo(X+w,y+h,X,y+h,r);x.arcTo(X,y+h,X,y,r);x.arcTo(X,y,X+w,y,r);x.closePath();}
function poly(x,P){x.beginPath();P.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();}
function rng(s){s=(s*9301+49297)%233280||7;return ()=>(s=(s*9301+49297)%233280)/233280;}
function wrapText(x,text,cx,y,maxW,lh,maxL=7){const lines=[];let line='';for(const ch of text){if(x.measureText(line+ch).width>maxW&&line){lines.push(line);line=ch;}else line+=ch;}if(line)lines.push(line);lines.slice(0,maxL).forEach((l,i)=>x.fillText(l,cx,y+i*lh));return lines.length;}
function sparkle(x,cx,cy,r){x.save();x.fillStyle='rgba(255,255,255,.95)';x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,rr2=i%2?r*0.22:r;x.lineTo(cx+Math.cos(a)*rr2,cy+Math.sin(a)*rr2);}x.closePath();x.fill();x.restore();}

function gemPoly(t,cx,cy,r){const P=[];
 const ring=(n,rot,sx=1,sy=1)=>{for(let i=0;i<n;i++){const a=rot+i*2*Math.PI/n;P.push([cx+Math.cos(a)*r*sx,cy+Math.sin(a)*r*sy]);}};
 if(t===0)ring(6,-Math.PI/2,0.84,1.04);
 else if(t===1)ring(8,Math.PI/8,1,1);
 else if(t===2){const w=r*0.78,h=r*1.02,c=r*0.3;P.push([cx-w+c,cy-h],[cx+w-c,cy-h],[cx+w,cy-h+c],[cx+w,cy+h-c],[cx+w-c,cy+h],[cx-w+c,cy+h],[cx-w,cy+h-c],[cx-w,cy-h+c]);}
 else if(t===3)ring(10,-Math.PI/2,0.8,1.06);
 else ring(16,0);
 return P;}
function drawGem(x,t,cx,cy,r,glow=true){
 const P=gemPoly(t,cx,cy,r),g=GEMS[t];
 x.save();
 if(glow){x.shadowColor=g.c;x.shadowBlur=r*0.6;}
 poly(x,P);x.fillStyle=g.dk;x.fill();x.shadowBlur=0;
 P.forEach((a,i)=>{const b=P[(i+1)%P.length];x.beginPath();x.moveTo(cx,cy);x.lineTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.closePath();x.globalAlpha=0.5+((i*37)%5)/10;x.fillStyle=i%2?g.c:g.lt;x.fill();});
 x.globalAlpha=1;
 const k=t===2?0.55:0.5,T=P.map(([a,b])=>[cx+(a-cx)*k,cy+(b-cy)*k]);
 poly(x,T);x.globalAlpha=0.8;x.fillStyle=g.lt;x.fill();x.globalAlpha=1;
 if(t===2){const T2=P.map(([a,b])=>[cx+(a-cx)*0.78,cy+(b-cy)*0.78]);x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=Math.max(1,r*0.03);poly(x,T2);x.stroke();}
 x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=Math.max(1,r*0.045);poly(x,P);x.stroke();poly(x,T);x.stroke();
 P.forEach((p,i)=>{x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(T[i][0],T[i][1]);x.stroke();});
 sparkle(x,cx-r*0.28,cy-r*0.34,r*0.24);
 x.restore();}

function frame(x,col='#d9ad55',inner='#6b4a14'){
 x.save();x.lineWidth=10;x.strokeStyle=inner;rr(x,10,10,CW-20,CH-20,30);x.stroke();
 x.lineWidth=4;x.strokeStyle=col;rr(x,18,18,CW-36,CH-36,24);x.stroke();
 x.lineWidth=1.5;rr(x,28,28,CW-56,CH-56,18);x.stroke();
 [[34,34,1,1],[CW-34,34,-1,1],[34,CH-34,1,-1],[CW-34,CH-34,-1,-1]].forEach(([a,b,sx,sy])=>{x.fillStyle=col;x.beginPath();x.moveTo(a,b);x.lineTo(a+34*sx,b);x.lineTo(a,b+34*sy);x.closePath();x.fill();x.beginPath();x.arc(a+10*sx,b+10*sy,5,0,7);x.fillStyle=inner;x.fill();});
 x.restore();}
function rockBg(x,c1,c2,seed,specks='#ffffff'){
 const g=x.createLinearGradient(0,0,0,CH);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(0,0,CW,CH);
 const R=rng(seed);
 for(let i=0;i<60;i++){x.fillStyle=`rgba(0,0,0,${0.08+R()*0.15})`;x.beginPath();const cx=R()*CW,cy=R()*CH,r=10+R()*50;for(let k=0;k<7;k++){const a=k/7*6.28;x.lineTo(cx+Math.cos(a)*r*(0.6+R()*0.5),cy+Math.sin(a)*r*(0.6+R()*0.5));}x.fill();}
 for(let i=0;i<140;i++){x.fillStyle=specks;x.globalAlpha=R()*0.25;x.fillRect(R()*CW,R()*CH,2,2);}x.globalAlpha=1;}
function title(x,text,y,size,col='#fff2cf'){x.save();x.font=`900 ${size}px ${FT}`;x.textAlign='center';x.fillStyle='rgba(0,0,0,.55)';x.fillText(text,CW/2+2,y+3);x.fillStyle=col;x.fillText(text,CW/2,y);x.restore();}
function ribbon(x,y,h,col){x.save();x.fillStyle=col;x.beginPath();x.moveTo(40,y);x.lineTo(CW-40,y);x.lineTo(CW-60,y+h/2);x.lineTo(CW-40,y+h);x.lineTo(40,y+h);x.lineTo(60,y+h/2);x.closePath();x.fill();x.restore();}

// ---- アイコン ----
function chestDraw(x,cx,cy,s,open=false){const u=s/2;x.save();x.translate(cx,cy);
 const gl=x.createRadialGradient(0,-u*0.1,u*0.1,0,0,u*1.1);gl.addColorStop(0,'rgba(255,214,110,.55)');gl.addColorStop(1,'rgba(255,214,110,0)');x.fillStyle=gl;x.fillRect(-u*1.2,-u*1.2,u*2.4,u*2.4);
 const body=x.createLinearGradient(0,-u*0.1,0,u*0.75);body.addColorStop(0,'#9a5a26');body.addColorStop(1,'#5a3012');
 rr(x,-u*0.85,-u*0.05,u*1.7,u*0.8,u*0.08);x.fillStyle=body;x.fill();x.lineWidth=u*0.06;x.strokeStyle='#2e1606';x.stroke();
 if(open){x.fillStyle='#ffe9a0';x.beginPath();x.ellipse(0,-u*0.05,u*0.78,u*0.18,0,0,7);x.fill();[[-.4,'#e0405f'],[0,'#3f7fe8'],[.4,'#21b47a']].forEach(([px,c])=>{x.fillStyle=c;x.beginPath();x.arc(px*u,-u*0.14,u*0.12,0,7);x.fill();});}
 x.beginPath();x.moveTo(-u*0.85,-u*0.05);x.lineTo(-u*0.85,-u*0.35);x.quadraticCurveTo(0,-u*0.95,u*0.85,-u*0.35);x.lineTo(u*0.85,-u*0.05);x.closePath();
 const lid=x.createLinearGradient(0,-u*0.8,0,0);lid.addColorStop(0,'#b8733a');lid.addColorStop(1,'#7a4419');x.fillStyle=lid;x.fill();x.stroke();
 x.fillStyle='#e8b64a';[-0.55,0.55].forEach(px=>{x.fillRect(px*u-u*0.09,-u*0.68+Math.abs(px)*0.32*u,u*0.18,u*1.43-Math.abs(px)*0.32*u);});
 x.fillRect(-u*0.85,-u*0.1,u*1.7,u*0.12);
 rr(x,-u*0.17,-u*0.2,u*0.34,u*0.4,u*0.06);x.fillStyle='#f4d06a';x.fill();x.strokeStyle='#5a3a08';x.lineWidth=u*0.04;x.stroke();
 x.fillStyle='#3a2405';x.beginPath();x.arc(0,-u*0.05,u*0.06,0,7);x.fill();x.fillRect(-u*0.025,-u*0.05,u*0.05,u*0.15);
 sparkle(x,u*0.7,-u*0.7,u*0.22);sparkle(x,-u*0.75,-u*0.45,u*0.14);x.restore();}
function icon(x,key,cx,cy,s){
 const u=s/2,L=(a,b,c,d,w=0.09,col='#f3e2b4')=>{x.beginPath();x.moveTo(cx+a*u,cy+b*u);x.lineTo(cx+c*u,cy+d*u);x.lineWidth=w*u;x.strokeStyle=col;x.lineCap='round';x.stroke();};
 const C=(a,b,r,fill,stroke,w=0.07)=>{x.beginPath();x.arc(cx+a*u,cy+b*u,r*u,0,7);if(fill){x.fillStyle=fill;x.fill();}if(stroke){x.lineWidth=w*u;x.strokeStyle=stroke;x.stroke();}};
 const R=(a,b,w,h,fill,rad=0.08,rot=0)=>{x.save();x.translate(cx+a*u,cy+b*u);x.rotate(rot);rr(x,-w*u/2,-h*u/2,w*u,h*u,rad*u);x.fillStyle=fill;x.fill();x.restore();};
 const P=(pts,fill,stroke,w=0.06)=>{poly(x,pts.map(([a,b])=>[cx+a*u,cy+b*u]));if(fill){x.fillStyle=fill;x.fill();}if(stroke){x.lineWidth=w*u;x.strokeStyle=stroke;x.stroke();}};
 const Q=(a,b,c,d,e,f,w,col)=>{x.beginPath();x.moveTo(cx+a*u,cy+b*u);x.quadraticCurveTo(cx+c*u,cy+d*u,cx+e*u,cy+f*u);x.lineWidth=w*u;x.strokeStyle=col;x.lineCap='round';x.stroke();};
 const cloud=(col)=>{[[-.35,.1,.32],[.05,-.12,.4],[.4,.12,.3],[0,.2,.33]].forEach(([a,b,r])=>C(a,b,r,col));};
 const arrow=(a,b,c,d,col)=>{L(a,b,c,d,0.12,col);const ang=Math.atan2(d-b,c-a);P([[c,d],[c-0.3*Math.cos(ang-0.5),d-0.3*Math.sin(ang-0.5)],[c-0.3*Math.cos(ang+0.5),d-0.3*Math.sin(ang+0.5)]],col);};
 const gem=(t,a,b,r)=>drawGem(x,t,cx+a*u,cy+b*u,r*u,false);
 const coinI=(a,b,r)=>{C(a,b,r,'#e3ae43','#fff0b8',0.06);C(a,b,r*0.62,null,'#9a6a18',0.05);};
 const strata=()=>{['#8a5a33','#6e4527','#a0703f','#5a381f'].forEach((c,i)=>R(0,-0.45+i*0.3,1.5,0.28,c,0.04));};
 x.save();
 switch(key){
  case 'chest':chestDraw(x,cx,cy+.1*u,s*0.95);break;
  case 'crown':P([[-.75,.35],[-.8,-.45],[-.4,-.05],[0,-.65],[.4,-.05],[.8,-.45],[.75,.35]],'#f4c65c','#8a5a10',0.06);R(0,.45,1.6,.25,'#d9a43a',0.04);gem(0,0,.45,.13);gem(1,-.5,.45,.1);gem(2,.5,.45,.1);C(0,-.68,.09,'#fff2b0');C(-.8,-.48,.07,'#fff2b0');C(.8,-.48,.07,'#fff2b0');break;
  case 'dscale':[[0,-.35],[-.35,.05],[.35,.05],[0,.45]].forEach(([a,b])=>{P([[a,b-.4],[a+.35,b],[a,b+.4],[a-.35,b]],'#2fa37a','#0c4a33',0.05);L(a,b-.3,a,b+.3,0.04,'#8af0c4');});break;
  case 'compass':C(0,0,.72,'#d9a43a','#6b4a14',0.08);C(0,0,.58,'#1d2a4a');for(let i=0;i<8;i++){const ag=i*Math.PI/4;L(Math.cos(ag)*.45,Math.sin(ag)*.45,Math.cos(ag)*.55,Math.sin(ag)*.55,0.05,'#f3e2b4');}P([[0,-.5],[.12,0],[0,.5],[-.12,0]],'#e0405f');P([[0,.5],[.12,0],[-.12,0]],'#e8e8f0');sparkle(x,cx+.5*u,cy-.55*u,.2*u);C(0,0,.07,'#f4c65c');break;
  case 'gpick':L(-.6,.65,.45,-.4,0.15,'#8a5a20');Q(-.05,-.85,.75,-.75,.85,.05,0.18,'#f4c65c');Q(-.05,-.85,.75,-.75,.85,.05,0.06,'#fff2b0');sparkle(x,cx+.6*u,cy-.75*u,.22*u);break;
  case 'hourglass':R(0,-.7,1.1,.14,'#8a5a20',0.04);R(0,.7,1.1,.14,'#8a5a20',0.04);P([[-.42,-.62],[.42,-.62],[.06,0],[.42,.62],[-.42,.62],[-.06,0]],'rgba(200,230,255,.35)','#e8e0c8',0.05);P([[-.25,-.42],[.25,-.42],[0,-.06]],'#f4c65c');P([[-.32,.6],[.32,.6],[0,.3]],'#f4c65c');L(0,-.05,0,.32,0.03,'#f4c65c');break;
  case 'amulet':Q(-.5,-.85,0,-.2,.5,-.85,0.05,'#d9a43a');P([[0,-.4],[.5,0],[0,.75],[-.5,0]],'#6b4a8a','#f4c65c',0.07);C(0,.05,.18,'#b8a8ff');x.fillStyle='#fff';x.font=`900 ${.22*u}px ${FT}`;x.textAlign='center';x.textBaseline='middle';x.fillText('封',cx,cy+.06*u);break;
  case 'chalice':C(0,-.75,.25,'rgba(255,140,60,.5)');P([[-.15,-.95],[.05,-.6],[.2,-.85],[.12,-.5],[-.12,-.5]],'#ff8a3d');P([[-.55,-.45],[.55,-.45],[.3,.05],[-.3,.05]],'#e3ae43','#8a5a10',0.05);R(0,.3,.16,.5,'#c08a2a',0.03);R(0,.62,.75,.16,'#e3ae43',0.05);gem(0,0,-.22,.13);break;
  case 'pearl':x.save();x.beginPath();x.ellipse(cx,cy+.25*u,.85*u,.35*u,0,0,Math.PI);x.fillStyle='#4a6a8a';x.fill();x.beginPath();x.ellipse(cx,cy+.05*u,.85*u,.38*u,0,Math.PI,0);x.fillStyle='#6a8aaa';x.fill();x.restore();{const pg=x.createRadialGradient(cx-.12*u,cy-.2*u,2,cx,cy-.05*u,.38*u);pg.addColorStop(0,'#ffffff');pg.addColorStop(1,'#b8c8e0');x.fillStyle=pg;x.beginPath();x.arc(cx,cy-.05*u,.36*u,0,7);x.fill();}sparkle(x,cx+.3*u,cy-.35*u,.16*u);break;
  case 'fcrown':x.beginPath();x.ellipse(cx,cy+.1*u,.7*u,.42*u,0,0,7);x.lineWidth=.14*u;x.strokeStyle='#6a4a20';x.stroke();for(let i=0;i<9;i++){const ag=i/9*Math.PI*2;const px=Math.cos(ag)*.7,py=.1+Math.sin(ag)*.42;x.save();x.translate(cx+px*u,cy+py*u);x.rotate(ag+1);x.beginPath();x.ellipse(0,0,.22*u,.1*u,0,0,7);x.fillStyle=i%2?'#3fbf7a':'#2a9a5a';x.fill();x.restore();}C(0,-.32,.12,'#ff8fb0');C(-.45,-.18,.09,'#fff2b0');C(.45,-.18,.09,'#fff2b0');break;
  case 'mirror':R(0,.62,.2,.5,'#9aa3b2',0.05);x.beginPath();x.ellipse(cx,cy-.15*u,.55*u,.68*u,0,0,7);x.fillStyle='#c8dcf0';x.fill();x.lineWidth=.1*u;x.strokeStyle='#e8f2ff';x.stroke();P([[-.3,-.55],[-.05,-.6],[-.4,.1],[-.5,-.1]],'rgba(255,255,255,.7)');sparkle(x,cx+.3*u,cy-.45*u,.2*u);sparkle(x,cx-.45*u,cy+.35*u,.14*u);break;
  case 'oldmap':P([[-.8,-.55],[-.3,-.7],[.25,-.55],[.8,-.7],[.8,.6],[.25,.72],[-.3,.6],[-.8,.72]],'#e8d3a0','#8a6a3a',0.05);L(-.3,-.7,-.3,.6,0.03,'#b89a62');L(.25,-.55,.25,.72,0.03,'#b89a62');x.setLineDash([.08*u,.07*u]);Q(-.6,.4,-.1,-.4,.4,.1,0.05,'#8a3a2a');x.setLineDash([]);L(.45,.0,.6,.2,0.07,'#b3202f');L(.6,0,.45,.2,0.07,'#b3202f');break;
  case 'seal':C(0,.05,.68,'#b3202f','#6a0f1a',0.06);for(let i=0;i<10;i++){const ag=i*Math.PI/5;C(Math.cos(ag)*.66,.05+Math.sin(ag)*.66,.12,'#b3202f');}C(0,.05,.45,null,'#f4c65c',0.05);P([[-.3,.2],[-.32,-.15],[-.15,.02],[0,-.25],[.15,.02],[.32,-.15],[.3,.2]],'#f4c65c');break;
  case 'pickaxe':L(-.6,.65,.45,-.4,0.14,'#a8743d');Q(-.05,-.85,.75,-.75,.85,.05,0.16,'#c9d2dc');break;
  case 'rope':[.6,.45,.3].forEach(r=>{x.beginPath();x.ellipse(cx,cy,r*u,r*u*0.62,0,0,7);x.lineWidth=0.11*u;x.strokeStyle='#d8b57a';x.stroke();});Q(.6,0,.8,.5,.4,.8,0.11,'#d8b57a');break;
  case 'survey':C(-.15,-.15,.48,'#1d3550','#d9e6f5',0.12);gem(1,-.15,-.15,.22);L(.2,.2,.7,.7,0.18,'#a8743d');break;
  case 'light':P([[-.1,-.15],[.85,-.7],[.85,.4]],'rgba(255,230,140,.45)');R(-.4,0,.75,.38,'#56607a',0.1,-0.2);C(-.02,-.07,.14,'#fff1a8');break;
  case 'dynamite':[-.32,0,.32].forEach(a=>R(a,.15,.28,1,'#d23b3b',0.12));R(0,.1,1,.12,'#3a2a20',0.03);Q(0,-.38,.25,-.7,.5,-.6,0.06,'#c9b48a');sparkle(x,cx+.55*u,cy-.62*u,.22*u);break;
  case 'tape':x.translate(cx,cy);x.rotate(-0.5);for(let i=-4;i<4;i++){x.fillStyle=i%2?'#1c1c1c':'#f6c935';x.fillRect(i*.25*u,-.22*u,.25*u,.44*u);}x.setTransform(1,0,0,1,0,0);break;
  case 'brush':R(-.25,-.25,.22,1,'#a8743d',0.08,-0.75);R(.32,.32,.55,.4,'#5a4630',0.06,-0.75);for(let i=0;i<6;i++)L(.25+i*.06,.62-i*.06,.45+i*.06,.82-i*.06,0.05,'#e7d3a8');break;
  case 'notice':R(0,0,1.4,.95,'#efe2c2',0.06);P([[-.7,-.47],[0,.1],[.7,-.47]],null,'#a08a5a',0.06);C(0,.1,.2,'#b3202f');x.fillStyle='#ffd';x.font=`900 ${.22*u}px ${FT}`;x.textAlign='center';x.textBaseline='middle';x.fillText('怪',cx,cy+.1*u);break;
  case 'memo':R(0,0,1.2,1.3,'#e8d8b0',0.04);R(0,-.65,1.4,.2,'#b89a62',0.1);R(0,.65,1.4,.2,'#b89a62',0.1);arrow(-.25,.3,-.25,-.35,'#2f7d4f');arrow(.25,-.3,.25,.35,'#b3202f');break;
  case 'vault':R(0,.05,1.4,1.3,'#6b7280',0.12);R(0,.05,1.2,1.1,'#4b5260',0.08);C(0,.05,.32,'#9aa3b2','#d8dde6',0.06);for(let i=0;i<8;i++){const a=i*Math.PI/4;L(Math.cos(a)*.2,.05+Math.sin(a)*.2,Math.cos(a)*.3,.05+Math.sin(a)*.3,0.04,'#2b2f38');}L(.45,-.2,.45,.3,0.1,'#d8dde6');break;
  case 'lockpick':Q(-.7,.5,0,.1,.5,-.4,0.07,'#cfd6df');L(.5,-.4,.7,-.35,0.07,'#cfd6df');Q(-.6,.7,.1,.4,.6,-.1,0.07,'#e3b04a');L(.6,-.1,.62,-.3,0.07,'#e3b04a');C(-.65,.6,.16,'#7a5530');break;
  case 'crowbar':L(-.5,.7,.35,-.45,0.18,'#c0392b');Q(.35,-.45,.55,-.8,.8,-.6,0.18,'#c0392b');L(-.5,.7,-.7,.6,0.18,'#c0392b');break;
  case 'hook':L(.1,-.9,.1,-.1,0.08,'#d8b57a');x.beginPath();x.arc(cx-.12*u,cy+.15*u,.32*u,-0.2,Math.PI*1.05);x.lineWidth=.16*u;x.strokeStyle='#c9d2dc';x.stroke();L(-.43,.17,-.5,-.05,0.16,'#c9d2dc');break;
  case 'broker':R(0,.45,1.5,.16,'#1b1b22',0.06);R(0,-.05,.9,.9,'#1b1b22',0.08);R(0,.25,.92,.16,'#7b3fbf',0.02);C(.3,-.6,.1,'#f4c65c');break;
  case 'junk':{x.save();x.translate(cx,cy);for(let i=0;i<10;i++){x.rotate(Math.PI/5);x.fillStyle='#9aa3b2';x.fillRect(-.1*u,-.7*u,.2*u,.25*u);}x.restore();C(0,0,.5,'#9aa3b2');C(0,0,.2,'#3a3f4a');L(.4,.5,.75,.85,0.12,'#a8743d');break;}
  case 'magnet':x.beginPath();x.arc(cx,cy-.05*u,.5*u,Math.PI,0,true);x.lineWidth=.32*u;x.strokeStyle='#cf3a3a';x.stroke();R(-.5,-.3,.32,.4,'#cf3a3a',0.02);R(.5,-.3,.32,.4,'#cf3a3a',0.02);R(-.5,-.58,.32,.18,'#dfe4ea',0.02);R(.5,-.58,.32,.18,'#dfe4ea',0.02);break;
  case 'lantern':C(0,.05,.75,'rgba(255,190,90,.22)');R(0,-.72,.5,.1,'#4a3a2a',0.03);x.beginPath();x.arc(cx,cy-.85*u,.16*u,Math.PI,0);x.lineWidth=.06*u;x.strokeStyle='#4a3a2a';x.stroke();R(0,.05,.7,1.1,'#ffcf6e',0.2);R(0,.05,.7,1.1,'rgba(74,58,42,.0)');[-.35,.35].forEach(a=>L(a,-.5,a,.6,0.08,'#4a3a2a'));R(0,.65,.85,.14,'#4a3a2a',0.04);C(0,.05,.14,'#fff6d0');break;
  case 'bribe':C(0,.25,.6,'#c79a46');P([[-.25,-.32],[.25,-.32],[.4,-.6],[-.4,-.6]],'#c79a46');L(-.3,-.3,.3,-.3,0.08,'#6b4a14');x.fillStyle='#5a3d0c';x.font=`900 ${.5*u}px ${FT}`;x.textAlign='center';x.textBaseline='middle';x.fillText('金',cx,cy+.28*u);break;
  case 'scope':x.save();x.translate(cx,cy-.15*u);x.rotate(-0.45);rr(x,-.8*u,-.16*u,1.6*u,.32*u,.08*u);x.fillStyle='#b88a3e';x.fill();rr(x,.45*u,-.21*u,.4*u,.42*u,.06*u);x.fillStyle='#8a6326';x.fill();x.restore();L(0,0,-.4,.8,0.07,'#6b5a44');L(0,0,.4,.8,0.07,'#6b5a44');L(0,0,0,.8,0.07,'#6b5a44');break;
  case 'looter':cloud('rgba(255,140,60,.55)');P([[-.5,.6],[-.3,.1],[-.1,.4],[.1,-.1],[.3,.3],[.5,.6]],'#ff8a3d');R(.1,-.25,.7,.45,'#5a4630',0.06);L(-.25,-.48,.45,-.48,0.06,'#c9b48a');C(.42,-.1,.08,'#f4c65c');break;
  case 'seize':R(0,0,1.2,1.4,'#efe2c2',0.05);[-.35,-.1,.15].forEach(b=>L(-.4,b,.4,b,0.06,'#8a7650'));C(.3,.45,.28,'#b3202f');x.fillStyle='#fff';x.font=`900 ${.26*u}px ${FT}`;x.textAlign='center';x.textBaseline='middle';x.fillText('押',cx+.3*u,cy+.46*u);break;
  case 'apprentice':C(0,-.45,.25,'#e8c9a0');R(0,.2,.6,.75,'#6b4a8a',0.2);P([[-.25,-.62],[.25,-.62],[.3,-.48],[-.3,-.48]],'#1b1b22');L(.25,.1,.75,-.15,0.12,'#e8c9a0');R(.8,-.2,.35,.48,'#efe2c2',0.04,0.3);break;
  // 地盤
  case 'luck':C(0,0,.62,'rgba(83,220,165,.25)');R(-.15,.1,.5,.4,'#5a4630',0.05,-0.2);x.beginPath();x.moveTo(cx-.2*u,cy-.55*u);x.bezierCurveTo(cx-.8*u,cy-.95*u,cx-.9*u,cy-.2*u,cx,cy+.25*u);x.bezierCurveTo(cx+.9*u,cy-.2*u,cx+.8*u,cy-.95*u,cx+.2*u,cy-.55*u);x.fillStyle='rgba(83,220,165,.0)';x.fill();
   [[-.35,-.35],[.35,-.35],[-.35,.35],[.35,.35]].forEach(([a,b])=>{x.save();x.translate(cx+a*u*0.6,cy+b*u*0.6-0.15*u);x.rotate(Math.atan2(b,a));x.beginPath();x.ellipse(0,0,.26*u,.17*u,0,0,7);x.fillStyle='#53dca5';x.fill();x.restore();});C(0,-.15,.1,'#2e7a4e');L(0,-.05,.15,.6,0.07,'#2e7a4e');break;
  case 'blessing':P([[0,-.85],[.22,-.25],[.85,-.2],[.35,.15],[.55,.8],[0,.42],[-.55,.8],[-.35,.15],[-.85,-.2],[-.22,-.25]],'#f4c65c','#fff3c4',0.04);gem(2,0,0,.25);break;
  case 'goldloss':coinI(0,0,.65);P([[-.1,-.68],[.08,-.2],[-.12,.1],[.1,.68]],null,'#2a1a08',0.1);arrow(.6,-.4,.6,.6,'#ff6175');break;
  case 'chaos':gem(0,0,0,.4);x.beginPath();x.arc(cx,cy,.68*u,0.3,2.6);x.lineWidth=.1*u;x.strokeStyle='#ffb860';x.stroke();x.beginPath();x.arc(cx,cy,.68*u,3.4,5.7);x.stroke();break;
  case 'gas':cloud('#7fcf6a');C(-.15,-.05,.08,'#2e5a24');C(.2,-.05,.08,'#2e5a24');break;
  case 'crack':strata();P([[-.15,-.75],[.12,-.35],[-.12,-.05],[.15,.3],[-.05,.75]],null,'#ff9a3d',0.12);P([[-.15,-.75],[.12,-.35],[-.12,-.05],[.15,.3],[-.05,.75]],null,'#1a0d05',0.05);break;
  case 'direct':[[-.35,-.5,.28],[.3,-.2,.34],[-.1,.35,.3]].forEach(([a,b,r])=>P([[a-r,b],[a-r*0.3,b-r],[a+r*0.8,b-r*0.6],[a+r,b+r*0.4],[a,b+r]],'#7a6552','#3a2d22',0.05));arrow(.6,-.6,.6,.6,'#ff6175');break;
  case 'vein':for(let i=0;i<8;i++){const a=i*Math.PI/4;L(Math.cos(a)*.5,Math.sin(a)*.5,Math.cos(a)*.85,Math.sin(a)*.85,0.07,'#fff2b0');}gem(4,0,0,.45);break;
  case 'toxic':cloud('#9a6ad6');L(-.25,-.1,-.05,.1,0.07,'#2a1840');L(-.05,-.1,-.25,.1,0.07,'#2a1840');L(.1,-.1,.3,.1,0.07,'#2a1840');L(.3,-.1,.1,.1,0.07,'#2a1840');break;
  case 'shift':x.beginPath();x.arc(cx,cy,.6*u,-2.6,-0.3);x.lineWidth=.12*u;x.strokeStyle='#8fc7ff';x.stroke();P([[.57,-.18],[.75,.1],[.35,.05]],'#8fc7ff');x.beginPath();x.arc(cx,cy,.6*u,0.5,2.8);x.stroke();P([[-.57,.18],[-.75,-.1],[-.35,-.05]],'#8fc7ff');gem(2,0,0,.25);break;
  case 'limit':R(0,.1,1.4,1.1,'#4b3a6a',0.08);[-.4,0,.4].forEach(a=>L(a,-.45,a,.65,0.1,'#c9c2e6'));x.fillStyle='#f4c65c';x.font=`900 ${.7*u}px ${FT}`;x.textAlign='center';x.textBaseline='middle';x.fillText('2',cx,cy+.1*u);break;
  case 'shallow':strata();arrow(0,.55,0,-.75,'#53dca5');break;
  case 'deep':strata();arrow(0,-.6,0,.75,'#ff6175');break;
  case 'union':R(-.25,-.1,.2,1.1,'#a8743d',0.06,0.6);R(.05,-.5,.7,.3,'#9aa3b2',0.06,0.6);coinI(.45,.45,.3);arrow(.45,.05,.45,-.5,'#ff6175');break;
  case 'boom':[[-.5,.3],[-.15,.05],[.2,-.2],[.55,-.5]].forEach(([a,h],i)=>R(a,.4+(h-0.4)/2+0.2,.26,.8-h+.4,'#53dca5',0.04));sparkle(x,cx+.6*u,cy-.7*u,.22*u);break;
  // イベント
  case 'thief':P([[-.85,-.15],[-.3,-.35],[0,-.2],[.3,-.35],[.85,-.15],[.6,.25],[.2,.2],[0,.05],[-.2,.2],[-.6,.25]],'#1b1b22');C(-.38,-.05,.12,'#f4c65c');C(.38,-.05,.12,'#f4c65c');break;
  case 'tax':R(-.1,0,1,1.3,'#e8d8b0',0.05);[-.35,-.1,.15].forEach(b=>L(-.45,b,.25,b,0.06,'#8a7650'));coinI(.45,.45,.35);break;
  case 'fake':gem(0,0,0,.6);P([[-.1,-.6],[.1,-.1],[-.1,.2],[.12,.6]],null,'#1a0d05',0.08);break;
  case 'aftershock':x.beginPath();x.moveTo(cx-.9*u,cy);[[-.6,0],[-.45,-.5],[-.3,.5],[-.15,-.7],[0,.7],[.15,-.4],[.3,.35],[.45,0],[.9,0]].forEach(([a,b])=>x.lineTo(cx+a*u,cy+b*u));x.lineWidth=.08*u;x.strokeStyle='#ff9a3d';x.stroke();break;
  case 'rush':L(-.6,.6,.5,-.5,0.12,'#a8743d');Q(.0,-.85,.7,-.7,.8,0,0.13,'#c9d2dc');L(.6,.6,-.5,-.5,0.12,'#a8743d');Q(0,-.85,-.7,-.7,-.8,0,0.13,'#c9d2dc');break;
  case 'inflation':coinI(-.15,.15,.55);arrow(.55,.5,.55,-.65,'#ff6175');break;
  case 'sale':P([[-.7,-.2],[-.2,-.7],[.7,-.7],[.7,.2],[.2,.7]].map(([a,b])=>[a,b]),'#f4c65c');C(.35,-.35,.1,'#3a2a12');x.fillStyle='#3a2a12';x.font=`900 ${.42*u}px ${FT}`;x.textAlign='center';x.textBaseline='middle';x.fillText('−1',cx-.05*u,cy+.05*u);break;
  case 'embargo':R(0,0,1.3,1.1,'#8a6326',0.06);L(-.65,0,.65,0,0.06,'#5a3d12');L(-.6,-.5,.6,.5,0.14,'#ff6175');L(.6,-.5,-.6,.5,0.14,'#ff6175');break;
  case 'strike':L(0,-.1,0,.9,0.1,'#a8743d');R(0,-.35,1.3,.75,'#efe2c2',0.06);x.fillStyle='#b3202f';x.font=`900 ${.36*u}px ${FT}`;x.textAlign='center';x.textBaseline='middle';x.fillText('休業',cx,cy-.33*u);break;
 }
 x.restore();
}

// ---- カード ----
function gemCardBack(t){const [c,x]=cv(CW,CH),g=GEMS[t];
 rockBg(x,'#2a2340','#120d22',11+t*17);
 const R=rng(5+t);x.globalAlpha=0.5;for(let i=0;i<7;i++){x.beginPath();let px=R()*CW,py=R()*CH;x.moveTo(px,py);for(let k=0;k<5;k++){px+=(R()-.5)*160;py+=(R()-.5)*160;x.lineTo(px,py);}x.lineWidth=2+R()*3;x.strokeStyle=g.c;x.stroke();}x.globalAlpha=1;
 const rg=x.createRadialGradient(CW/2,330,10,CW/2,330,240);rg.addColorStop(0,g.c+'88');rg.addColorStop(1,'transparent');x.fillStyle=rg;x.fillRect(0,0,CW,CH);
 x.fillStyle='#ffffff';x.font=`26px ${FB}`;x.textAlign='center';x.globalAlpha=.75;x.fillText('天 井 の 鉱 脈',CW/2,92);x.globalAlpha=1;
 drawGem(x,t,CW/2,330,150);
 title(x,g.n,560,64);
 x.fillStyle='#e7dcff';x.font=`bold 34px ${FB}`;x.textAlign='center';x.fillText('× ？',CW/2,t===DIA?612:630);if(t===DIA){x.font=`22px ${FB}`;x.fillStyle='#fff';x.fillText('ワイルド：どの宝石としても使える',CW/2,652);}
 frame(x);return c;}
function gemCardFront(t,n0){const chest=String(n0).endsWith('c'),n=parseInt(n0);const [c,x]=cv(CW,CH),g=GEMS[t];
 const bg=x.createRadialGradient(CW/2,300,20,CW/2,300,520);bg.addColorStop(0,g.lt);bg.addColorStop(.45,g.c);bg.addColorStop(1,g.dk);x.fillStyle=bg;x.fillRect(0,0,CW,CH);
 const R=rng(31+t*7+n);for(let i=0;i<40;i++)sparkle(x,R()*CW,R()*CH*0.8,3+R()*7);
 const pos={1:[[256,300]],2:[[170,300],[342,300]],3:[[256,220],[160,380],[352,380]],4:[[170,220],[342,220],[170,390],[342,390]]}[n]||[[256,300]];
 const r=n===1?150:n===2?95:90;pos.forEach(([a,b])=>drawGem(x,t,a,b,r));
 ribbon(x,520,70,'rgba(20,12,30,.72)');
 title(x,`${g.n}  × ${n}`,572,48);
 x.fillStyle='#fff';x.font=`24px ${FB}`;x.textAlign='center';x.fillText(chest?'宝箱：お宝カードを1枚獲得':t===DIA?'売れない・重さ ＝ 最高のダイスの目':'重さ ＝ 個数 × ダイスの目',CW/2,640);
 if(chest){x.fillStyle='rgba(20,12,30,.55)';x.beginPath();x.arc(CW-104,112,78,0,7);x.fill();x.lineWidth=5;x.strokeStyle='#f4c65c';x.stroke();chestDraw(x,CW-104,122,120,true);}
 frame(x,chest?'#ffd36a':'#f6dc9a');return c;}
function strataBg(x,h,seed){const R=rng(seed);const dark=(h-4)/8;let y=0;const cols=['#8b5e34','#6f4628','#a27242','#5d3a20','#7c5a3c','#4a2f1c','#93683d','#3d2717'];
 while(y<CH){const hh=50+R()*90;x.fillStyle=cols[Math.floor(R()*cols.length)];x.beginPath();x.moveTo(0,y);for(let k=0;k<=8;k++)x.lineTo(k*CW/8,y+(R()-.5)*24);x.lineTo(CW,y+hh+20);x.lineTo(0,y+hh+20);x.closePath();x.fill();y+=hh;}
 for(let i=0;i<120;i++){x.fillStyle=`rgba(${R()>.5?'230,210,180':'20,10,5'},${0.15+R()*0.3})`;x.beginPath();x.ellipse(R()*CW,R()*CH,2+R()*9,2+R()*6,R()*3,0,7);x.fill();}
 x.fillStyle=`rgba(10,5,20,${0.15+dark*0.5})`;x.fillRect(0,0,CW,CH);}
function groundCardBack(h){const [c,x]=cv(CW,CH);strataBg(x,h,h*13+3);
 x.fillStyle='rgba(0,0,0,.45)';x.beginPath();x.arc(CW/2,330,150,0,7);x.fill();
 x.lineWidth=8;x.strokeStyle='#d9ad55';x.beginPath();x.arc(CW/2,330,140,0,7);x.stroke();
 x.font=`900 190px ${FT}`;x.textAlign='center';x.textBaseline='middle';x.fillStyle='rgba(0,0,0,.6)';x.fillText(h,CW/2+4,342);x.fillStyle='#ffe0a0';x.fillText(h,CW/2,336);x.textBaseline='alphabetic';
 ribbon(x,530,64,'rgba(20,10,5,.75)');title(x,'地盤  硬度',578,40,'#ffd98a');
 x.fillStyle='#f3e2c0';x.font=`22px ${FB}`;x.textAlign='center';x.fillText('重さがこの数を超えると崩落',CW/2,640);
 frame(x,'#d9ad55','#3a2410');return c;}
function groundCardFront(key,h){const [c,x]=cv(CW,CH),d=GROUND_DEF[key],good=['vein','luck','blessing'].includes(key),perm=d.k==='c';
 const bg=x.createLinearGradient(0,0,0,CH);bg.addColorStop(0,perm?'#3b2e63':good?'#1e4a3a':'#4a2a1c');bg.addColorStop(1,perm?'#1a1433':good?'#0c2219':'#1d0f0a');x.fillStyle=bg;x.fillRect(0,0,CW,CH);
 const R=rng(h*7+key.length);for(let i=0;i<50;i++){x.fillStyle=`rgba(255,255,255,${R()*0.06})`;x.beginPath();x.arc(R()*CW,R()*CH,4+R()*30,0,7);x.fill();}
 x.fillStyle=perm?'#9b8cf0':good?'#53dca5':'#ff8a5b';rr(x,CW/2-90,52,180,40,20);x.fill();x.fillStyle='#160d08';x.font=`bold 24px ${FB}`;x.textAlign='center';x.fillText(perm?'恒常効果':good?'幸運':'一過性',CW/2,80);
 x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.arc(CW/2,245,120,0,7);x.fill();
 icon(x,key,CW/2,245,190);
 title(x,d.n,430,d.n.length>5?44:52);
 x.fillStyle='#f6ead0';x.font=`26px ${FB}`;x.textAlign='center';wrapText(x,d.d,CW/2,490,CW-110,38,5);
 x.fillStyle='rgba(0,0,0,.5)';x.beginPath();x.arc(70,CH-72,32,0,7);x.fill();x.fillStyle='#ffd98a';x.font=`900 30px ${FT}`;x.textBaseline='middle';x.fillText(h,70,CH-70);x.textBaseline='alphabetic';
 frame(x,perm?'#b8a8ff':'#d9ad55');return c;}
function toolCard(key){const [c,x]=cv(CW,CH),d=TOOLS[key];
 rockBg(x,'#3a2b52','#1a1229',key.length*31,'#f4c65c');
 const rg=x.createRadialGradient(CW/2,260,10,CW/2,260,200);rg.addColorStop(0,'rgba(255,200,120,.45)');rg.addColorStop(1,'rgba(255,200,120,0)');x.fillStyle=rg;x.fillRect(0,0,CW,CH);
 x.fillStyle='rgba(255,220,160,.10)';rr(x,60,105,CW-120,320,30);x.fill();
 icon(x,key,CW/2,265,270);
 // 価格
 x.beginPath();x.arc(80,82,44,0,7);const cg=x.createRadialGradient(68,70,5,80,82,44);cg.addColorStop(0,'#fff0b8');cg.addColorStop(1,'#c08a2a');x.fillStyle=cg;x.fill();x.lineWidth=4;x.strokeStyle='#6b4a14';x.stroke();
 x.fillStyle='#3a2405';x.font=`900 44px ${FT}`;x.textAlign='center';x.textBaseline='middle';x.fillText(d.price,80,86);
 // 重さ
 x.fillStyle='#2a2238';rr(x,CW-130,48,82,70,14);x.fill();x.strokeStyle='#9aa3b2';x.lineWidth=3;x.stroke();x.fillStyle='#e9e4f5';x.font=`16px ${FB}`;x.fillText('重さ',CW-89,68);x.font=`900 36px ${FT}`;x.fillText(d.w,CW-89,100);
 x.textBaseline='alphabetic';
 title(x,d.n,465,d.n.length>7?36:d.n.length>5?42:50);
 x.fillStyle=d.cons?'#ffb860':'#8fe0c0';x.font=`bold 22px ${FB}`;x.textAlign='center';x.fillText(`${d.cons?'消耗':'非消耗'} ・ ${TIMING[d.t]}`,CW/2,505);
 x.fillStyle='#efe6ff';x.font=`25px ${FB}`;wrapText(x,d.d,CW/2,552,CW-100,36,4);
 frame(x);return c;}
function eventCard(key){const [c,x]=cv(CW,CH),d=EVENTS[key];
 rockBg(x,'#5a3a14','#22140a',key.length*13,'#ffd98a');
 x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.arc(CW/2,250,130,0,7);x.fill();icon(x,key,CW/2,250,210);
 x.fillStyle='#ffd98a';x.font=`22px ${FB}`;x.textAlign='center';x.fillText('E V E N T',CW/2,80);
 title(x,d.n,450,d.n.length>5?42:52);x.fillStyle='#fbefd6';x.font=`25px ${FB}`;wrapText(x,d.d,CW/2,510,CW-100,36,5);
 frame(x,'#ffcc66');return c;}
function toolBack(){const [c,x]=cv(CW,CH);rockBg(x,'#3a2b52','#1a1229',77,'#f4c65c');
 x.save();x.translate(CW/2,CH/2);for(let i=0;i<12;i++){x.rotate(Math.PI/6);x.fillStyle='rgba(244,198,92,.12)';x.fillRect(-8,40,16,200);}x.restore();
 x.beginPath();x.arc(CW/2,CH/2-20,110,0,7);x.fillStyle='rgba(0,0,0,.35)';x.fill();x.lineWidth=6;x.strokeStyle='#d9ad55';x.stroke();
 icon(x,'pickaxe',CW/2,CH/2-20,150);title(x,'道 具',CH-120,54);frame(x);return c;}
function velvet(x,seed){const bg=x.createRadialGradient(CW/2,260,30,CW/2,360,560);bg.addColorStop(0,'#7a1f3a');bg.addColorStop(.6,'#3e0f24');bg.addColorStop(1,'#1a0610');x.fillStyle=bg;x.fillRect(0,0,CW,CH);
 const R=rng(seed);for(let i=0;i<26;i++)sparkle(x,R()*CW,R()*CH,2+R()*5);x.strokeStyle='rgba(244,198,92,.12)';x.lineWidth=2;for(let i=-CH;i<CW;i+=36){x.beginPath();x.moveTo(i,0);x.lineTo(i+CH,CH);x.stroke();}}
function treasureFront(key){const [c,x]=cv(CW,CH),d=TREASURES[key];velvet(x,key.length*17);
 x.fillStyle='rgba(0,0,0,.32)';x.beginPath();x.arc(CW/2,280,140,0,7);x.fill();x.lineWidth=5;x.strokeStyle='rgba(244,198,92,.6)';x.stroke();
 icon(x,key,CW/2,280,230);
 x.fillStyle='#f4c65c';rr(x,34,40,120,40,20);x.fill();x.fillStyle='#3a0a1a';x.font=`900 24px ${FT}`;x.textAlign='center';x.textBaseline='middle';x.fillText('お 宝',94,61);
 // 必要な宝石（右上）
 const types=d.cost.map((n,t)=>[n,t]).filter(([n])=>n>0),bw=types.length*62+18;x.fillStyle='rgba(10,4,12,.78)';rr(x,CW-34-bw,34,bw,62,16);x.fill();x.lineWidth=3;x.strokeStyle='#f4c65c';x.stroke();
 types.forEach(([n,t],k)=>{const gx=CW-34-bw+18+k*62+14;drawGem(x,t,gx,65,17,false);x.font=`900 30px ${FT}`;x.textAlign='left';x.fillStyle='#000';x.fillText(n,gx+18,69);x.fillStyle='#fff';x.fillText(n,gx+16,67);});
 x.textBaseline='alphabetic';title(x,d.n,470,d.n.length>6?40:48,'#ffe7b0');
 x.fillStyle='#fbe9ee';x.font=`26px ${FB}`;x.textAlign='center';wrapText(x,d.d,CW/2,525,CW-70,36,3);
 x.fillStyle='rgba(255,226,160,.7)';x.font=`20px ${FB}`;x.fillText('名誉探窟家：お宝を集めて勝利',CW/2,CH-46);
 frame(x,'#f4c65c','#5a1020');return c;}
function treasureBack(){const [c,x]=cv(CW,CH);velvet(x,9);
 x.save();x.translate(CW/2,CH/2-30);for(let i=0;i<16;i++){x.rotate(Math.PI/8);x.fillStyle='rgba(244,198,92,.10)';x.fillRect(-10,60,20,230);}x.restore();
 chestDraw(x,CW/2,CH/2-20,300);title(x,'お 宝',CH-110,56,'#ffe7b0');frame(x,'#f4c65c','#5a1020');return c;}
function chestIcon(size=64){const [c,x]=cv(size,size);chestDraw(x,size/2,size/2+size*0.06,size*0.82);return c;}
function gemIcon(t,size=64){const [c,x]=cv(size,size);drawGem(x,t,size/2,size/2,size*0.4,false);return c;}
function toolToken(key){const [c,x]=cv(256,256);const g=x.createRadialGradient(128,110,10,128,128,128);g.addColorStop(0,'#4a3a6a');g.addColorStop(1,'#1d1530');x.fillStyle=g;x.beginPath();x.arc(128,128,124,0,7);x.fill();x.lineWidth=10;x.strokeStyle='#d9ad55';x.stroke();
 const sx=c.width;const save=CW;icon(x,key,128,128,150);return c;}
function artC(kind,a,b){const k=kind+'|'+a+'|'+(b??'');if(!ART.c[k]){ART.c[k]=({gb:()=>gemCardBack(a),gf:()=>gemCardFront(a,b),grb:()=>groundCardBack(a),grf:()=>groundCardFront(a,b),tool:()=>toolCard(a),ev:()=>eventCard(a),gi:()=>gemIcon(a,b||64),tok:()=>toolToken(a),tbk:()=>toolBack(),trf:()=>treasureFront(a),trb:()=>treasureBack(),chi:()=>chestIcon(b||64)})[kind]();}return ART.c[k];}
function artU(kind,a,b){const k=kind+'|'+a+'|'+(b??'');if(!ART.u[k])ART.u[k]=artC(kind,a,b).toDataURL(kind==='gi'||kind==='chi'?'image/png':'image/webp',0.86);return ART.u[k];}
const gimg=(t,s=18)=>`<img class="gi" src="${artU('gi',t,64)}" alt="${GEMS[t].n}" style="width:${s}px;height:${s}px">`;
function titleBg(){const [c,x]=cv(900,1400);
 const g=x.createLinearGradient(0,0,0,1400);g.addColorStop(0,'#1c1238');g.addColorStop(.5,'#0f0a20');g.addColorStop(1,'#1a0f0a');x.fillStyle=g;x.fillRect(0,0,900,1400);
 const R=rng(77);
 // 天井の結晶
 for(let i=0;i<70;i++){const t=i%4,px=R()*900,len=60+R()*220,w=10+R()*22;x.save();x.shadowColor=GEMS[t].c;x.shadowBlur=30;x.fillStyle=GEMS[t].c;x.globalAlpha=0.55+R()*0.4;x.beginPath();x.moveTo(px-w,0);x.lineTo(px+w,0);x.lineTo(px,len);x.closePath();x.fill();x.restore();}
 x.fillStyle='#120b1f';x.beginPath();x.moveTo(0,0);for(let k=0;k<=30;k++)x.lineTo(k*30,40+R()*50);x.lineTo(900,0);x.fill();
 // 降る宝石
 for(let i=0;i<40;i++){drawGem(x,i%5,R()*900,200+R()*700,6+R()*14);}
 // 地下都市の街並み
 for(let layer=0;layer<3;layer++){const base=1000+layer*120;x.fillStyle=['#2a1f45','#1f1734','#150f24'][layer];for(let px=-20;px<900;){const w=40+R()*80,h=60+R()*(220-layer*40);x.fillRect(px,base-h,w,h+400);if(R()>.3){x.beginPath();x.moveTo(px-6,base-h);x.lineTo(px+w/2,base-h-30-R()*30);x.lineTo(px+w+6,base-h);x.fill();}
  for(let wy=base-h+20;wy<base;wy+=26)for(let wx=px+8;wx<px+w-10;wx+=18)if(R()>.55){x.fillStyle=`rgba(255,${180+R()*50},90,${0.5+layer*0.15})`;x.fillRect(wx,wy,8,11);x.fillStyle=['#2a1f45','#1f1734','#150f24'][layer];}
  px+=w+4+R()*10;}}
 const rg=x.createRadialGradient(450,1150,20,450,1150,500);rg.addColorStop(0,'rgba(255,170,80,.25)');rg.addColorStop(1,'transparent');x.fillStyle=rg;x.fillRect(0,0,900,1400);
 TITLE_C=c;return c.toDataURL('image/webp',0.85);}
let TITLE_C=null;function titleCanvas(){if(!TITLE_C)titleBg();return TITLE_C;}

const chimg=(s=16)=>`<img class="gi" src="${artU('chi',0,64)}" alt="お宝" style="width:${s}px;height:${s}px">`;
