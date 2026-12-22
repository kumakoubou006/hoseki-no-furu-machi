import asyncio
from playwright.async_api import async_playwright
THREE=open('/dev/null').read()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':1200,'height':800})
        errs=[];pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None)
        await pg.add_init_script("window.__HOSEKI_TEST__=a=>{window.T=a}")
        await pg.route('**/three.min.js',lambda r:r.fulfill(body=THREE,content_type='application/javascript'))
        await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        await pg.goto('http://localhost:8000/index3d.html')
        await pg.wait_for_timeout(800)
        for g in range(2):
            await pg.evaluate("""()=>{window.T.newGame([{name:'A',cpu:true},{name:'B',cpu:true},{name:'C',cpu:true},{name:'D',cpu:true}]);window.T.setSpeed(0.01);window.T.render();window.done=false;window.T.gameLoop().then(()=>window.done=true)}""")
            for i in range(400):
                await pg.wait_for_timeout(500)
                if await pg.evaluate("window.done||window.T.G.over"): break
            info=await pg.evaluate("()=>{const G=window.T.G;return [G.round,G.over,G.log.filter(l=>l.html.startsWith('崩落')).length,G.log.filter(l=>l.html.startsWith('エラー')).map(l=>l.html)]}")
            print('game',g,info)
            if g==0: await pg.screenshot(path='cpu_end.png')
        print('errors',errs[:8])
        await b.close()
asyncio.run(main())
