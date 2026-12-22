// 最小の Nostr リレー（テスト用）
const {WebSocketServer}=require('ws');
const wss=new WebSocketServer({port:+process.argv[2]||7777});const subs=new Map();
const match=(f,ev)=>{if(f.kinds&&!f.kinds.includes(ev.kind))return false;for(const k in f){if(k[0]==='#'){const tg=k.slice(1);if(!ev.tags.some(t=>t[0]===tg&&f[k].includes(t[1])))return false;}}return true;};
wss.on('connection',ws=>{subs.set(ws,new Map());
 ws.on('message',buf=>{let m;try{m=JSON.parse(buf);}catch(_){return;}
  if(m[0]==='REQ'){subs.get(ws).set(m[1],m.slice(2));ws.send(JSON.stringify(['EOSE',m[1]]));}
  else if(m[0]==='CLOSE'){subs.get(ws).delete(m[1]);}
  else if(m[0]==='EVENT'){const ev=m[1];ws.send(JSON.stringify(['OK',ev.id,true,'']));
   for(const [c,ss] of subs)for(const [id,fs] of ss)if(fs.some(f=>match(f,ev)))try{c.send(JSON.stringify(['EVENT',id,ev]));}catch(_){}}});
 ws.on('close',()=>subs.delete(ws));});
console.log('relay up');
