import asyncio
from playwright.async_api import async_playwright
src=open('tests/online.py').read().split('async def main')[0];exec(src)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=ARGS)
        A=await newpage(b,'A');B=await newpage(b,'B')
        await A.goto(URL+'?relay='+REL);await A.wait_for_timeout(1000)
        await A.click('[data-act=online]');await A.fill('#oname','ホスト');await A.click('[data-act=room-create]');await A.wait_for_timeout(600)
        code=await ev(A,"()=>window.T.NX.code")
        await B.goto(URL+'?room='+code+'&relay='+REL);await B.wait_for_timeout(1000);await B.fill('#oname','ゲスト');await B.click('[data-act=room-join]')
        for i in range(40):
            await A.wait_for_timeout(500)
            if await ev(A,"()=>window.T.NX.members.length")==2: break
        await A.evaluate("()=>{window.T.SETUP.tlim=8}")
        await A.click('[data-act=start]')
        for i in range(60):
            await A.wait_for_timeout(500)
            if await ev(B,"()=>!!window.T.G&&window.T.G.round>=1"): break
        await A.wait_for_timeout(1500)
        print('B sees host tools',await ev(B,"()=>window.T.G.players[0].tools.map(c=>c.key)"),'host real',await ev(A,"()=>window.T.G.players[0].tools.map(c=>c.key)"))
        print('B own tools',await ev(B,"()=>window.T.G.players[1].tools.map(c=>c.key)"))
        print('B gemDeck counts',await ev(B,"()=>window.T.G.gemDeck.slice(0,5).map(c=>c.count)"),'sq counts',await ev(B,"()=>window.T.G.squares.map(s=>s.revealed?'R':s.gem&&s.gem.count)"),'ground keys',await ev(B,"()=>window.T.G.squares.map(s=>s.ground&&s.ground.key)"))
        # B は何もしない。A だけ進める
        tmr=False;to=False
        for i in range(300):
            await step(A)
            if await ev(B,"()=>document.getElementById('tmr').className.includes('show')") and not tmr:
                tmr=True;await B.screenshot(path='o_tmr.png')
            if await ev(A,"()=>window.T.G.log.some(l=>l.html.includes('持ち時間が切れた'))"): to=True
            if to and await ev(A,"()=>window.T.G.round>=2"): break
            await A.wait_for_timeout(150)
        print('timer shown on B',tmr,'timeout acted',to,'round',await ev(A,"()=>window.T.G.round"))
        print('errors',A.errs[:4],B.errs[:4])
        await b.close()
asyncio.run(main())
