import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        ctx=await b.new_context(viewport={'width':375,'height':667},device_scale_factor=2)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        reqs=[];pg.on('request',lambda r:reqs.append(r.url) if not r.url.startswith(('file:','data:','blob:')) else None)
        await pg.add_init_script("window.__HOSEKI_TEST__=a=>{window.T=a}")
        await pg.goto('http://localhost:8000/index3d.html');await pg.wait_for_timeout(1500)
        await pg.screenshot(path='s_home.png')
        fonts=await pg.evaluate("()=>document.fonts.check('900 20px \"Zen Kaku Gothic New\"')")
        await pg.click('[data-act=settings]');await pg.wait_for_timeout(400);await pg.screenshot(path='s_settings.png')
        await pg.click('[data-mact=cpu][data-v="4"]');await pg.click('[data-mact=lite]');await pg.wait_for_timeout(200)
        await pg.click('#modal.show [data-mact=ok]')
        await pg.click('[data-act=rules]');await pg.wait_for_timeout(400);await pg.screenshot(path='s_how_basic.png')
        for t in ['win','gem','ground','tool','event','tr']:
            await pg.click(f'[data-mact=tab][data-v={t}]');await pg.wait_for_timeout(300);await pg.screenshot(path=f's_how_{t}.png')
        await pg.click('#modal.show [data-mact=ok]')
        await pg.click('[data-act=terms]');await pg.wait_for_timeout(300);await pg.screenshot(path='s_terms.png');await pg.click('#modal.show [data-mact=ok]')
        await pg.reload();await pg.wait_for_timeout(1200)
        print('saved settings',await pg.evaluate("()=>localStorage.getItem('hoseki_settings')"))
        await pg.click('[data-act=gohome-prep]');await pg.wait_for_timeout(400);await pg.screenshot(path='s_prep.png')
        await pg.click('[data-act=gohome]');await pg.wait_for_timeout(300);print('back home',await pg.locator('[data-act=gohome-prep]').count())
        await pg.click('[data-act=gohome-prep]');await pg.click('[data-act=start]')
        for i in range(200):
            await pg.wait_for_timeout(250)
            if await pg.locator('#turnb.show').count(): await pg.screenshot(path='s_turnb.png');break
        for i in range(400):
            await pg.wait_for_timeout(300)
            if await pg.evaluate("()=>window.T.G&&window.T.G.ui.mode==='mine'&&!window.T.G.players[window.T.G.cur].cpu"):break
        await pg.wait_for_timeout(800);await pg.screenshot(path='s_mine.png')
        hud=await pg.evaluate("()=>{const r=[];document.querySelectorAll('#hud .chip').forEach(c=>{if(c.scrollWidth>c.clientWidth+1)r.push(c.textContent.trim().slice(0,20));});return r}")
        print('overflowing chips',hud)
        await pg.click('[data-act=menu]');await pg.wait_for_timeout(300);await pg.click('[data-mact=home]');await pg.wait_for_timeout(300);await pg.screenshot(path='s_homeconfirm.png')
        await pg.click('#modal.show [data-mact=yes]');await pg.wait_for_timeout(800)
        print('home after confirm',await pg.locator('[data-act=gohome-prep]').count(),'G',await pg.evaluate("()=>!!window.T.G"))
        print('fonts',fonts,'external requests',reqs[:5],'errors',errs)
asyncio.run(main())
