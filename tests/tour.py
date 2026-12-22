import asyncio,sys
from playwright.async_api import async_playwright
THREE=open('/dev/null').read()
PROJ="""([x,z])=>{const S=window.T.S3;const r=S.r.domElement.getBoundingClientRect();const v=new THREE.Vector3(x,0,z).project(S.cam);return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height];}"""
async def shot(pg,tag,n): await pg.screenshot(path=f'tour/{tag}_{n}.png')
async def run(p,w,h,mob,tag):
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=2 if mob else 1,has_touch=mob,is_mobile=mob)
    pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.add_init_script("window.__HOSEKI_TEST__=a=>{window.T=a}")
    await pg.route('**/three.min.js',lambda r:r.fulfill(body=THREE,content_type='application/javascript'))
    await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
    await pg.goto(f'http://localhost:8000/{sys.argv[1] if len(sys.argv)>1 else "index3d.html"}');await pg.wait_for_timeout(1200)
    await shot(pg,tag,'01title')
    await pg.click('[data-act=rules]');await pg.wait_for_timeout(400);await shot(pg,tag,'02rules');await pg.locator('#modal [data-mact=ok]').click()
    await pg.click('[data-act=gohome-prep]');await pg.wait_for_timeout(300);await pg.click('[data-act=start]');await pg.wait_for_timeout(2200);await shot(pg,tag,'03deal')
    for i in range(80):
        await pg.wait_for_timeout(200)
        if await pg.evaluate("()=>!!window.T.S3.roll&&window.T.S3.roll.settled"):break
    await pg.wait_for_timeout(300);await shot(pg,tag,'04roll')
    for i in range(500):
        await pg.wait_for_timeout(300)
        if await pg.locator('#modal.show [data-mact]').count(): await pg.locator('#modal.show [data-mact]').last.click()
        if await pg.evaluate("()=>window.T.G.ui.mode==='mine'&&!window.T.G.players[window.T.G.cur].cpu"):break
    await pg.evaluate("()=>{const G=window.T.G,p=G.players[G.cur];p.tools=[{id:9001,key:'notice'},{id:9002,key:'rope'},{id:9003,key:'seize'}];p.gems=[2,1,1,0,1];G.players.forEach(o=>{if(o!==p)o.gems=[1,2,1,1,0]});window.T.render();}")
    await pg.wait_for_timeout(1500);await shot(pg,tag,'05mine')
    x1=await pg.evaluate("()=>window.T.S3.ds[1].x");tx,ty=await pg.evaluate(PROJ,[x1,-0.3])
    await pg.mouse.click(tx,ty);await pg.wait_for_timeout(1500);await shot(pg,tag,'06selected')
    bb=await pg.locator('.hcard').nth(1).bounding_box()
    await pg.mouse.move(bb['x']+bb['width']/2,bb['y']+10);await pg.mouse.down();await pg.wait_for_timeout(600);await shot(pg,tag,'07peek');await pg.mouse.up()
    sx,sy=bb['x']+bb['width']/2,bb['y']+10
    await pg.mouse.move(sx,sy);await pg.mouse.down();await pg.mouse.move(sx,sy-50,steps=4)
    for k in range(1,10): await pg.mouse.move(sx+(tx-sx)*k/9,sy-50+(ty-sy+50)*k/9);await pg.wait_for_timeout(20)
    await shot(pg,tag,'08drag');await pg.mouse.up();await pg.wait_for_timeout(800);await shot(pg,tag,'09set')
    await pg.click('[data-act=menu]');await pg.wait_for_timeout(300);await shot(pg,tag,'10menu');await pg.locator('#modal [data-mact=ok]').click()
    await pg.evaluate("()=>{const G=window.T.G;G.squares[1].ground.h=1;}")
    gx,gy=await pg.evaluate(PROJ,[x1,-3.65]);await pg.mouse.click(gx,gy)
    await pg.wait_for_timeout(2300);await shot(pg,tag,'11reveal')
    await pg.wait_for_timeout(1500);await shot(pg,tag,'12collapse')
    for i in range(100):
        await pg.wait_for_timeout(300)
        if await pg.locator('#modal.show').count():
            await shot(pg,tag,'13modal');await pg.locator('#modal.show [data-mact]').last.click()
        if await pg.locator('[data-act=sellok]').count():break
    await pg.wait_for_timeout(1200);await shot(pg,tag,'14sell')
    if await pg.locator('.gtok.live').count():
        try: await pg.locator('.gtok.live').first.click(timeout=3000)
        except Exception: pass
    await pg.wait_for_timeout(500);await shot(pg,tag,'15sell2')
    await pg.click('[data-act=sellok]');await pg.wait_for_timeout(1800);await shot(pg,tag,'16shop')
    if await pg.locator('.tc button[data-act=shopsel]').count(): await pg.locator('.tc button[data-act=shopsel]').first.click()
    await pg.wait_for_timeout(400);await shot(pg,tag,'17shopsel')
    px,pz=await pg.evaluate("()=>{const S=window.T.S3;return [S.pool.position.x,S.pool.position.z]}")
    tx2,ty2=await pg.evaluate(PROJ,[px,pz]);await pg.mouse.click(tx2,ty2);await pg.wait_for_timeout(500);await shot(pg,tag,'18hireq')
    if await pg.locator('#modal [data-mact=no]').count(): await pg.locator('#modal [data-mact=no]').click()
    await pg.locator('.pchip').first.click();await pg.wait_for_timeout(400);await shot(pg,tag,'19player');await pg.locator('#modal [data-mact=ok]').click()
    await pg.click('[data-act=tab][data-v=log]');await pg.wait_for_timeout(300);await shot(pg,tag,'20log');await pg.click('[data-act=tab][data-v=act]')
    await pg.click('[data-act=endturn]')
    for i in range(300):
        await pg.wait_for_timeout(250)
        if await pg.evaluate("()=>document.getElementById('banner').className==='show'"):break
    await pg.wait_for_timeout(1500);await shot(pg,tag,'21banner')
    for i in range(100):
        await pg.wait_for_timeout(200)
        if await pg.evaluate("()=>document.getElementById('rtitle').className==='show'"):break
    await shot(pg,tag,'22rtitle')
    await pg.evaluate("()=>{const G=window.T.G;G.players.forEach(p=>p.gold=0);G.players[0].gold=30;}")
    for i in range(500):
        await pg.wait_for_timeout(300)
        if await pg.locator('[data-act=skipmine]').count(): await pg.click('[data-act=skipmine]')
        elif await pg.locator('[data-act=sellok]').count(): await pg.click('[data-act=sellok]')
        elif await pg.locator('[data-act=endturn]').count(): await pg.click('[data-act=endturn]')
        if await pg.evaluate("()=>window.T.G.over"):break
    await pg.wait_for_timeout(800);await shot(pg,tag,'23over')
    print(tag,'errors',errs)
    await b.close()
async def main():
    async with async_playwright() as p:
        await run(p,844,390,True,'l')
        await run(p,390,844,True,'m')
        await run(p,1400,900,False,'d')
asyncio.run(main())
