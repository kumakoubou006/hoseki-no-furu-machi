import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.add_init_script("window.__HOSEKI_TEST__=a=>{window.T=a};localStorage.setItem('hoseki_tut_v1','1');if(!localStorage.getItem('hoseki_settings'))localStorage.setItem('hoseki_settings',JSON.stringify({bgm:0,sfx:0,mute:true,cpu:4,lite:true}))")
        await pg.goto('http://localhost:8000/index3d.html');await pg.wait_for_timeout(1200)
        await pg.click('[data-act=gohome-prep]');await pg.wait_for_timeout(300)
        await pg.select_option('select[data-chg=slv][data-v="2"]','2');await pg.wait_for_timeout(200);await pg.screenshot(path='sv_prep.png')
        await pg.click('[data-act=start]')
        async def play(cond,n=600):
            for i in range(n):
                await pg.wait_for_timeout(200)
                if await pg.locator('#modal.show [data-mact]').count() and not await pg.locator('#modal.show .win').count():
                    try: await pg.locator('#modal.show [data-mact]').last.click(timeout=1000)
                    except Exception: pass
                for sel in ['[data-act=skipmine]','[data-act=sellok]','[data-act=endturn]']:
                    if await pg.locator(sel).count():
                        try: await pg.locator(sel).first.click(timeout=800)
                        except Exception: pass
                        break
                if await pg.evaluate(cond): return True
            return False
        await play("()=>window.T.G&&window.T.G.round>=2&&window.T.G.cur!=null")
        sv=await pg.evaluate("()=>{const s=JSON.parse(localStorage.getItem('hoseki_save_v1')||'null');return s&&{round:s.round,resume:s.resume}}")
        lv=await pg.evaluate("()=>window.T.G.players.map(p=>p.lvl)")
        print('saved',sv,'lvls',lv)
        await pg.reload();await pg.wait_for_timeout(1500);await pg.screenshot(path='sv_home.png')
        print('resume button',await pg.locator('[data-act=resume]').count())
        await pg.click('[data-act=resume]');await pg.wait_for_timeout(2500)
        print('after resume round',await pg.evaluate("()=>window.T.G.round"),'lvls',await pg.evaluate("()=>window.T.G.players.map(p=>p.lvl)"),'cur',await pg.evaluate("()=>window.T.G.cur"))
        await pg.screenshot(path='sv_resumed.png')
        ok=await play("()=>window.T.G&&window.T.G.round>=3")
        print('continued to round 3',ok)
        await pg.evaluate("()=>{const G=window.T.G;G.players.find(p=>!p.cpu).gold=40;}")
        await play("()=>!!document.querySelector('#modal.show .win')")
        await pg.wait_for_timeout(800)
        print('stats',await pg.evaluate("()=>localStorage.getItem('hoseki_stats_v1')"),'save cleared',await pg.evaluate("()=>localStorage.getItem('hoseki_save_v1')===null"))
        await pg.locator('#modal.show [data-mact=close]').click();await pg.wait_for_timeout(300)
        await pg.click('[data-act=menu]');await pg.click('[data-mact=home]');await pg.wait_for_timeout(300);await pg.click('#modal.show [data-mact=yes]');await pg.wait_for_timeout(800)
        await pg.click('[data-act=stats]');await pg.wait_for_timeout(500);await pg.screenshot(path='sv_stats.png')
        print('errors',errs)
asyncio.run(main())
