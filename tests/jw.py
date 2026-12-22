import asyncio,sys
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
        if await pg.locator('#modal.show [data-mact]').count(): await pg.locator('#modal.show [data-mact]').last.click()
        if await pg.evaluate(js): return True
    return False
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (390,844)
TAG=sys.argv[3] if len(sys.argv)>3 else 'm'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        ctx=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=2)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.add_init_script("window.__HOSEKI_TEST__=a=>{window.T=a};localStorage.setItem('hoseki_tut_v1','1')")
        await pg.route('**/three.min.js',lambda r:r.fulfill(body=THREE,content_type='application/javascript'))
        await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        await pg.goto('http://localhost:8000/index3d.html');await pg.wait_for_timeout(800)
        await pg.screenshot(path=f'tr_{TAG}_title.png')
        await pg.click('[data-act=gohome-prep]');await pg.wait_for_timeout(300);await pg.click('[data-act=start]')
        await waitfor(pg,"()=>window.T.G.ui.mode==='mine'&&!window.T.G.players[window.T.G.cur].cpu",400)
        await pg.evaluate("()=>{const G=window.T.G,p=G.players[G.cur];p.gems=[3,2,2,1,1];window.T.render();}")
        await pg.click('[data-act=tab][data-v=pl]');await pg.wait_for_timeout(800);await pg.screenshot(path=f'jw_{TAG}_status.png')
        await pg.click('[data-act=tab][data-v=act]');await pg.click('[data-act=skipmine]')
        await waitfor(pg,"()=>window.T.G.ui.mode==='sell'",60);await pg.click('[data-act=sellok]');await pg.wait_for_timeout(400);await pg.click('[data-act=endturn]')
        ok=False
        for i in range(200):
            await pg.wait_for_timeout(300)
            if await pg.locator('#modal.show .win').count(): ok=True;break
            if await pg.locator('#modal.show').count(): print('modal:',(await pg.locator('#modal.show').inner_text())[:80].replace('\n',' '))
            if await pg.locator('#modal.show [data-mact]').count() and not await pg.locator('#modal.show .win').count(): await pg.locator('#modal.show [data-mact]').last.click()
        await pg.wait_for_timeout(800);await pg.screenshot(path=f'jw_{TAG}_over.png')
        print('over',ok,await pg.evaluate("()=>window.T.G&&window.T.G.winner&&window.T.G.winner.why"))
        print('errors',errs)
asyncio.run(main())
