import asyncio,sys,json
from playwright.async_api import async_playwright
URL='http://localhost:8000/index3d.html'
REL='ws://localhost:7777'
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-features=WebRtcHideLocalIpsWithMdns']
async def newpage(b,name,w=390,h=844):
    ctx=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=1)
    pg=await ctx.new_page();pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)));pg.nm=name
    pg.on('console',lambda m: pg.errs.append('console:'+m.text) if m.type=='error' else None)
    await pg.add_init_script("window.__HOSEKI_TEST__=a=>{window.T=a};localStorage.setItem('hoseki_tut_v1','1');localStorage.setItem('hoseki_settings',JSON.stringify({bgm:0,sfx:0,mute:true,cpu:4,lite:true}))")
    return pg
async def ev(pg,js):
    try: return await pg.evaluate(js)
    except Exception as e: return None
async def step(pg):
    # 自分の番なら進める
    st=await ev(pg,"()=>{const G=window.T.G,N=window.T.NET;if(!G||G.over)return null;return {cur:G.cur,me:N.mySeat,mode:G.ui.mode,modal:!!document.querySelector('#modal.show [data-mact]'),round:G.round}}")
    if not st: return st
    if st['modal']:
        try: await pg.locator('#modal.show [data-mact]').last.click(timeout=1500)
        except Exception: pass
        return st
    if st['cur']==st['me']:
        sel={'mine':'[data-act=skipmine]','sell':'[data-act=sellok]','shop':'[data-act=endturn]'}.get(st['mode'])
        if sel:
            try: await pg.locator(sel).first.click(timeout=1500)
            except Exception: pass
    return st
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=ARGS)
        A=await newpage(b,'A');B=await newpage(b,'B')
        await A.goto(URL+'?relay='+REL);await A.wait_for_timeout(1200)
        await A.click('[data-act=online]');await A.wait_for_timeout(500);await A.screenshot(path='o_online.png')
        await A.fill('#oname','ホスト');await A.click('[data-act=room-create]');await A.wait_for_timeout(800)
        code=await ev(A,"()=>window.T.NX.code");print('code',code)
        await B.goto(URL+'?room='+code+'&relay='+REL);await B.wait_for_timeout(1200)
        await B.fill('#oname','ゲスト');await B.click('[data-act=room-join]')
        ok=False
        for i in range(60):
            await A.wait_for_timeout(500)
            n=await ev(A,"()=>window.T.NX.members.length")
            if n==2: ok=True;break
        print('joined',ok,'B seat',await ev(B,"()=>window.T.NET.mySeat"))
        await A.wait_for_timeout(1000);await A.screenshot(path='o_prep_host.png');await B.screenshot(path='o_prep_guest.png')
        # チャット
        await B.click('[data-chat=open]');await B.wait_for_timeout(300);await B.locator('[data-chat=pre]').first.click();await B.wait_for_timeout(800)
        print('chat at host',await ev(A,"()=>window.T.NX.chat.map(c=>c.name+':'+c.text)"))
        await B.click('[data-chat=close]')
        await A.click('[data-act=start]')
        for i in range(60):
            await B.wait_for_timeout(500)
            if await ev(B,"()=>!!window.T.G&&window.T.G.round>=1"): break
        print('guest has game',await ev(B,"()=>window.T.G&&window.T.G.players.map(p=>p.name+(p.cpu?'(CPU)':''))"))
        # B の採掘：コマをドラッグ→カードをタップ（転送の確認）
        dragged=False;shots=0
        for i in range(400):
            sa=await step(A)
            stb=await ev(B,"()=>{const G=window.T.G,N=window.T.NET;if(!G)return null;return {cur:G.cur,me:N.mySeat,mode:G.ui.mode,sq:G.ui.sq,round:G.round,over:G.over}}")
            if stb and stb['cur']==stb['me'] and stb['mode']=='mine' and not dragged:
                await B.wait_for_timeout(1500);await B.screenshot(path='o_guest_turn.png')
                x1=await ev(B,"()=>window.T.S3.ds[1].x")
                PROJ="([x,z])=>{const S=window.T.S3;const r=S.r.domElement.getBoundingClientRect();const v=new THREE.Vector3(x,0,z).project(S.cam);return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height];}"
                mb=await B.locator('.mtok').bounding_box();sx,sy=mb['x']+mb['width']/2,mb['y']+mb['height']/2
                tx,ty=await B.evaluate(PROJ,[x1,-0.3])
                await B.mouse.move(sx,sy);await B.mouse.down();await B.mouse.move(sx,sy-40,steps=4)
                for k in range(1,12): await B.mouse.move(sx+(tx-sx)*k/11,sy-40+(ty-sy+40)*k/11);await B.wait_for_timeout(25)
                await B.mouse.up();await B.wait_for_timeout(1200)
                print('guest placed sq (host view)',await ev(A,"()=>window.T.G.ui.sq"),'guest view',await ev(B,"()=>window.T.G.ui.sq"))
                gx,gy=await B.evaluate(PROJ,[x1,-3.65]);await B.mouse.click(gx,gy);dragged=True
                await B.wait_for_timeout(2500);await B.screenshot(path='o_guest_reveal.png')
                continue
            if stb: await step(B)
            if stb and stb['round']>=3: break
            await A.wait_for_timeout(150)
        print('round',await ev(A,"()=>window.T.G.round"),'B round',await ev(B,"()=>window.T.G.round"))
        print('log has guest mine',await ev(A,"()=>window.T.G.log.some(l=>l.html.includes('ゲスト')&&l.html.includes('マス2'))"))
        await A.screenshot(path='o_host_game.png');await B.screenshot(path='o_guest_game.png')
        # 切断：Bを閉じる → AでBの席がCPUに
        await B.context.close()
        for k in range(40):
            await A.wait_for_timeout(500)
            if await ev(A,"()=>window.T.G.players[1].cpu"): break
        print('after guest leave seat1 cpu',await ev(A,"()=>window.T.G.players[1].cpu"),'offline',await ev(A,"()=>window.T.G.players[1].offline"))
        for i in range(200):
            await step(A);await A.wait_for_timeout(150)
            if await ev(A,"()=>window.T.G.round>=4"): break
        print('host continues round',await ev(A,"()=>window.T.G.round"))
        print('errors A',A.errs[:5],'B',B.errs[:5])
        await b.close()
asyncio.run(main())
