import asyncio
from playwright.async_api import async_playwright
THREE=open('/dev/null').read()
PROJ="""([x,z])=>{const S=window.T.S3;const r=S.r.domElement.getBoundingClientRect();const v=new THREE.Vector3(x,0,z).project(S.cam);return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height];}"""
async def drag(pg,sx,sy,tx,ty):
    await pg.mouse.move(sx,sy);await pg.mouse.down();await pg.wait_for_timeout(60)
    await pg.mouse.move(sx,sy-40,steps=4)
    for k in range(1,12): await pg.mouse.move(sx+(tx-sx)*k/11,sy-40+(ty-sy+40)*k/11);await pg.wait_for_timeout(25)
    await pg.mouse.up();await pg.wait_for_timeout(600)
async def ctr(pg,sel):
    b=await pg.locator(sel).first.bounding_box();return b['x']+b['width']/2,b['y']+b['height']/2
async def waitfor(pg,js,n=200):
    for i in range(n):
        await pg.wait_for_timeout(300)
        if await pg.locator('#modal.show .win').count():
            print('GAMEOVER',await pg.evaluate("()=>window.T.G.winner.why+' R'+window.T.G.round+' '+window.T.G.log.slice(0,12).map(l=>l.html.replace(/<[^>]+>/g,'')).join(' | ')"));return False
        if await pg.locator('#modal.show [data-mact]').count(): await pg.locator('#modal.show [data-mact]').last.click()
        if await pg.evaluate(js): return True
    return False
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.add_init_script("window.__HOSEKI_TEST__=a=>{window.T=a}")
        await pg.route('**/three.min.js',lambda r:r.fulfill(body=THREE,content_type='application/javascript'))
        await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        await pg.goto('http://localhost:8000/index3d.html');await pg.wait_for_timeout(800)
        await pg.click('[data-act=gohome-prep]');await pg.wait_for_timeout(300);await pg.click('[data-act=start]')
        await waitfor(pg,"()=>window.T.G.ui.mode==='mine'&&!window.T.G.players[window.T.G.cur].cpu",400)
        await pg.evaluate("()=>{const G=window.T.G,p=G.players[G.cur];p.tools=[{id:9001,key:'notice'},{id:9002,key:'rope'}];p.gems=[2,1,0,0,0];p.gold=10;G.players.forEach(o=>{if(o!==p){o.gems=[1,2,1,0,0];o.tools=o.tools.filter(c=>c.key!=='vault');}});G.squares.forEach(s=>{if(s.ground)s.ground.h=30});window.T.render();}")
        await pg.wait_for_timeout(1500);await pg.screenshot(path='f_tut.png')
        # meeple twice then tap ghost to remove one
        x1=await pg.evaluate("()=>window.T.S3.ds[1].x")
        for k in range(2):
            mx,my=await ctr(pg,'.mtok');tx,ty=await pg.evaluate(PROJ,[x1,-0.3]);await drag(pg,mx,my,tx,ty);await pg.wait_for_timeout(900)
        print('pieces',await pg.evaluate("()=>window.T.G.ui.pieces"))
        gx,gy=await pg.evaluate('([x,z])=>{const S=window.T.S3;const r=S.r.domElement.getBoundingClientRect();const v=new THREE.Vector3(x,0.35,z).project(S.cam);return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height];}',[x1-1.0,-0.2]);await pg.mouse.click(gx,gy);await pg.wait_for_timeout(500)
        print('after ghost tap',await pg.evaluate("()=>window.T.G.ui.pieces"))
        # notice drag
        cx,cy=await ctr(pg,'.hcard');tx,ty=await pg.evaluate(PROJ,[x1,-0.3]);await drag(pg,cx,cy-35,tx,ty)
        await pg.wait_for_timeout(1500);await pg.screenshot(path='f_notice.png')
        print('notice',await pg.evaluate("()=>JSON.stringify(window.T.G.ui.steal)"))
        # tap a pile of first opponent (sapphire)
        pos=await pg.evaluate("""()=>{const S=window.T.S3,G=window.T.G,me=G.cur;const M=S.mats.find(m=>m.pid!==me);const pl=M.piles[1];const v=new THREE.Vector3(M.g.position.x+pl.px,0,S.mats?0:0);return [M.g.position.x+pl.px]}""")
        mz=await pg.evaluate("()=>window.T.S3.mats[0].g.position.z-0.95")
        px,py=await pg.evaluate(PROJ,[pos[0],mz]);await pg.mouse.click(px,py);await pg.wait_for_timeout(600)
        await pg.screenshot(path='f_notice2.png')
        print('steal sel',await pg.evaluate("()=>JSON.stringify(window.T.G.ui.steal)"))
        await pg.click('[data-act=nsteal]')
        await waitfor(pg,"()=>window.T.G.ui.mode==='shop'",100)
        await pg.wait_for_timeout(1500)
        print('my gems',await pg.evaluate("()=>window.T.G.players.find(p=>!p.cpu).gems"))
        # sell: drag gem token 0 to exchange
        ex=await pg.evaluate("()=>{const S=window.T.S3;return [0]}")
        exx=await pg.evaluate("()=>{const L=window.T.G;return 0}")
        lx,lz=await pg.evaluate("()=>{const S=window.T.S3;return [S.exch.position.x,S.exch.position.z]}")
        for k in range(2):
            gx,gy=await ctr(pg,'.gtok.live');tx,ty=await pg.evaluate(PROJ,[lx,lz]);await drag(pg,gx,gy,tx,ty)
        await pg.wait_for_timeout(600);await pg.screenshot(path='f_sell.png')
        print('sell',await pg.evaluate("()=>window.T.G.ui.sell"))
        tx,ty=await pg.evaluate(PROJ,[lx-0.6,lz-0.55]);await pg.mouse.click(tx,ty);await pg.wait_for_timeout(400)
        print('after tap exch',await pg.evaluate("()=>window.T.G.ui.sell"))
        g0=await pg.evaluate("()=>window.T.G.players.find(p=>!p.cpu).gold")
        await pg.click('[data-act=sellok]');await pg.wait_for_timeout(500)
        print('sold',await pg.evaluate("()=>[window.T.G.ui.mode,window.T.G.ui.sold,window.T.G.players.find(p=>!p.cpu).gold]"),'gold before',g0)
        await pg.wait_for_timeout(1000)
        px,pz=await pg.evaluate("()=>{const S=window.T.S3;return [S.pool.position.x,S.pool.position.z]}")
        await pg.wait_for_timeout(1500);await pg.screenshot(path='f_shop.png')
        tx,ty=await pg.evaluate(PROJ,[px,pz]);await pg.mouse.click(tx,ty);await pg.wait_for_timeout(600)
        await pg.screenshot(path='f_hireq.png')
        print('modal',await pg.locator('#modal.show h3').inner_text() if await pg.locator('#modal.show').count() else None)
        await pg.click('#modal.show [data-mact=yes]');await pg.wait_for_timeout(1800);await pg.screenshot(path='f_hire2.png')
        if await pg.locator('[data-act=hireyes]:not([disabled])').count(): await pg.click('[data-act=hireyes]')
        await pg.wait_for_timeout(500)
        print('hired',await pg.evaluate("()=>[window.T.G.ui.hired,window.T.G.players.find(p=>!p.cpu).pieces]"),'buysel',await pg.locator('[data-act=buysel]').count())
        await pg.click('[data-act=endturn]')
        ok=await waitfor(pg,"()=>window.T.G.round>=2",300)
        await pg.screenshot(path='f_round.png')
        ok2=False
        for i in range(500):
            await pg.wait_for_timeout(300)
            if await pg.locator('#modal.show [data-mact]').count(): await pg.locator('#modal.show [data-mact]').last.click()
            if await pg.locator('#tut.show .btn').count(): await pg.locator('#tut.show .btn').click()
            if await pg.locator('[data-act=skipmine]').count(): await pg.click('[data-act=skipmine]')
            elif await pg.locator('[data-act=sellok]').count(): await pg.click('[data-act=sellok]')
            if await pg.evaluate("()=>window.T.G.ui.mode==='shop'&&!window.T.G.players[window.T.G.cur].cpu"): ok2=True;break
        if ok2:
            await pg.wait_for_timeout(1200)
            n0=await pg.evaluate("()=>window.T.G.players.find(p=>!p.cpu).tools.length")
            await pg.locator('.tc button[data-act=shopsel]').first.click();await pg.wait_for_timeout(300)
            await pg.click('[data-act=buysel]');await pg.wait_for_timeout(400);await pg.screenshot(path='f_buyq.png')
            await pg.click('#modal.show [data-mact=yes]');await pg.wait_for_timeout(1200)
            print('bought',n0,await pg.evaluate("()=>window.T.G.players.find(p=>!p.cpu).tools.length"))
        print('round2',ok,'errors',errs)
        await b.close()
asyncio.run(main())
