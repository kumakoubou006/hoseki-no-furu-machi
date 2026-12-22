import os
D=os.path.dirname(os.path.abspath(__file__))+'/'
e=open(D+'engine_part.js',encoding='utf8').read()
old=e[e.index('const GEMS=['):e.index('const NG=')]
e=e.replace(old,"""const GEMS=[
 {n:'ルビー',c:'#e0405f',lt:'#ffa3b6',dk:'#6e0c22',tc:'#fff'},
 {n:'サファイア',c:'#3f7fe8',lt:'#aecbff',dk:'#10285f',tc:'#fff'},
 {n:'エメラルド',c:'#21b47a',lt:'#9af2ca',dk:'#08442c',tc:'#fff'},
 {n:'トパーズ',c:'#ee9a26',lt:'#ffdc8a',dk:'#6e3e04',tc:'#2a1600'},
 {n:'ダイヤ',c:'#d6ecff',lt:'#ffffff',dk:'#6f8db0',tc:'#1a2440'}];

""")
def rep(a,b):
    global e
    assert a in e, a[:60]
    e=e.replace(a,b,1)
rep("G.status=`${p.name}がマス${i+1}を採掘中…`;","G.stage={sq:i,pieces:plan.pieces,pid:p.id,tools:set.map(x=>x.card.key)};G.status=`${p.name}がマス${i+1}を採掘中…`;")
rep(" G.ui={mode:'idle'};render();\n}\nasync function collapse"," G.stage=null;G.ui={mode:'idle'};render();\n}\nasync function collapse")
rep(" const keepAll=g.key==='blessing',"," if(G.stage)G.stage.groundFace={key:g.key,h:g.h};G.fxSeq=(G.fxSeq||0)+1;G.fxLast={type:'collapse',sq:i,t:ctype};render();await sleep(1800);\n const keepAll=g.key==='blessing',")
rep(" const sq=G.squares[i],cap=plan.pieces*capPer();"," const sq=G.squares[i],cap=plan.pieces*capPer();G.fxSeq=(G.fxSeq||0)+1;G.fxLast={type:'success',sq:i};render();")
rep("log('ゲーム開始！ 手番順: '+G.order.map(i=>pn(G.players[i])).join(' → '),'round');","log('ゲーム開始！ 手番順: '+G.order.map(i=>pn(G.players[i])).join(' → '),'round');\n  await setupSequence();")
rep(" log(`イベント「${EVENTS[k].n}」: ${EVENTS[k].d}`);"," log(`イベント「${EVENTS[k].n}」: ${EVENTS[k].d}`);await showPlay('ev',k,null,'今ラウンドのイベント',1800);")
rep("G.ui={mode:'idle',hl:i};render();await sleep(800);","G.ui={mode:'idle',hl:i};render();await sleep(700);\n for(const x of set)await showPlay('tool',x.card.key,null,`${esc(p.name)}が使用`,1150);")
rep("render();await sleep(1800);\n const keepAll","render();await sleep(1000);await showPlay('grf',g.key,g.h,'崩落！ 地盤の効果',1800);\n const keepAll")
rep(" log(`${pn(p)}は採掘の代わりに怪盗の予告状を${pn(tg)}へ送った`);"," log(`${pn(p)}は採掘の代わりに怪盗の予告状を${pn(tg)}へ送った`);await showPlay('tool','notice',null,`${esc(p.name)} → ${esc(tg.name)}`,1300);")
rep(" p.gold-=pr;p.tools.push(c);G.shop[idx]=null;fxq({type:'buy',pid:p.id,key:c.key,i:idx});log(`${pn(p)}は${TOOLS[c.key].n}を金貨${pr}枚で購入`);"," p.gold-=pr;p.tools.push(c);G.shop[idx]=null;fxq({type:'buy',pid:p.id,key:c.key,i:idx});log(`${pn(p)}は${TOOLS[c.key].n}を金貨${pr}枚で購入`);if(p.cpu){render();await showPlay('tool',c.key,null,`${esc(p.name)}が購入（金貨${pr}）`,1100);}")
open(D+'engine_processed.js','w',encoding='utf8').write(e)
head=open(D+'part_head.html',encoding='utf8').read()
js="'use strict';\n{\n"+e+open(D+'part_art.js',encoding='utf8').read()+open(D+'part_3d.js',encoding='utf8').read()+open(D+'part_audio.js',encoding='utf8').read()+open(D+'part_ui.js',encoding='utf8').read()+open(D+'part_shell.js',encoding='utf8').read()+open(D+'part_online.js',encoding='utf8').read()+open(D+'part_share.js',encoding='utf8').read()+open(D+'part_extra.js',encoding='utf8').read()+"\nif(window.__HOSEKI_TEST__)window.__HOSEKI_TEST__({newGame:(s)=>newGame(s),gameLoop,get G(){return G},setSpeed:v=>SPEED=v,render,S3,AU,ogp:()=>makeOgpCanvas().toDataURL('image/png'),SETUP,BGM,get NET(){return NET},NX,handle:(a,v)=>handle(a,v)});\n}\n"
html=head+"<script>\n"+js+"</script>\n</body>\n</html>\n"
# ---- 同梱：Three.js とフォント（外部読み込みなし） ----
import base64,io
from fontTools import subset as fts
from fontTools.ttLib import TTFont
three=open(D+'vendor/three.min.js',encoding='utf8').read()
trys=open(D+'vendor/trystero-nostr.min.js',encoding='utf8').read()
html=html.replace('<script src="TRYSTERO_INLINE"></script>','<script>/* Trystero 0.21.8 (MIT) + @noble/secp256k1 (MIT) */\n'+trys+'\n</script>')
html=html.replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>\n<script>if(!window.THREE)document.write(\'<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js"><\\/script>\')</script>','<script>/* three.js r128 (MIT License) https://threejs.org */\n'+three+'\n</script>')
assert 'cdnjs' not in html, 'three cdn not replaced'
chars=set(ch for ch in html if ord(ch)>0x7f)
for a,z in [(0x3000,0x303f),(0x3040,0x309f),(0x30a0,0x30ff),(0xff00,0xffef),(0x2010,0x2027),(0x2190,0x21ff),(0x2460,0x24ff),(0x25a0,0x25ff),(0x2600,0x26ff)]:chars.update(chr(c) for c in range(a,z+1))
def sub(path,text=None,unis=None):
    f=TTFont(path);o=fts.Options();o.flavor='woff2';o.layout_features=['*']
    s=fts.Subsetter(o)
    if text:s.populate(text=text)
    else:s.populate(unicodes=unis)
    s.subset(f);bio=io.BytesIO();f.flavor='woff2';f.save(bio);return base64.b64encode(bio.getvalue()).decode()
lat=list(range(0x20,0x100))+list(range(0x2000,0x2070))+[0x20AC,0x2122,0x2212]
css=''
for w in (400,700,900):
    css+="@font-face{font-family:'Zen Kaku Gothic New';font-weight:%d;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2');}\n"%(w,sub(D+'vendor/fonts/zen-kaku-gothic-new-japanese-%d-normal.woff2'%w,text=''.join(chars)))
    css+="@font-face{font-family:'Zen Kaku Gothic New';font-weight:%d;font-display:swap;unicode-range:U+0000-00FF,U+2000-206F,U+20AC,U+2122,U+2212;src:url(data:font/woff2;base64,%s) format('woff2');}\n"%(w,sub(D+'vendor/fonts/zen-kaku-gothic-new-latin-%d-normal.woff2'%w,unis=lat))
html=html.replace('<link rel="preconnect" href="https://fonts.googleapis.com">\n<link href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet">','<style>/* Zen Kaku Gothic New (SIL Open Font License 1.1) */\n'+css+'</style>')
assert 'googleapis' not in html, 'font link not replaced'
open(D+'index3d.html','w',encoding='utf8').write(html)
print('size',len(html))
print('built',len(js))
