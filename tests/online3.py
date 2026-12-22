import asyncio
from playwright.async_api import async_playwright
src=open('tests/online.py').read().split('async def main')[0];exec(src)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=ARGS)
        # --- 復帰 ---
        A=await newpage(b,'A');B=await newpage(b,'B')
        await A.goto(URL+'?relay='+REL);await A.wait_for_timeout(1000)
        await A.click('[data-act=online]');await A.fill('#oname','ホスト');await A.click('[data-act=room-create]');await A.wait_for_timeout(600)
        code=await ev(A,"()=>window.T.NX.code")
        await B.goto(URL+'?room='+code+'&relay='+REL);await B.wait_for_timeout(1000);await B.fill('#oname','ゲスト');await B.click('[data-act=room-join]')
        for i in range(40):
            await A.wait_for_timeout(500)
            if await ev(A,"()=>window.T.NX.members.length")==2: break
        await A.click('[data-act=start]')
        for i in range(100):
            await step(A);await step(B)
            if await ev(B,"()=>!!window.T.G&&window.T.G.round>=1&&window.T.G.cur!=null"): break
            await A.wait_for_timeout(100)
        await B.reload();await B.wait_for_timeout(1500)
        print('B after reload page shows code',await ev(B,"()=>document.getElementById('ocode')&&document.getElementById('ocode').value"))
        for i in range(40):
            await A.wait_for_timeout(500)
            if await ev(A,"()=>window.T.G.players[1].offline"): break
        print('seat1 offline on host',await ev(A,"()=>!!window.T.G.players[1].offline"))
        await B.click('[data-act=room-join]')
        back=False
        for i in range(400):
            await step(A)
            st=await step(B)
            if await ev(A,"()=>window.T.G.players[1].cpu===false&&!window.T.G.players[1].offline"): back=True
            if back and st and st.get('cur')==1: break
            await A.wait_for_timeout(120)
        print('rejoined and controlling',back,await ev(B,"()=>window.T.NET.mySeat"),'B has G',await ev(B,"()=>!!window.T.G"))
        await A.context.close();await B.context.close()
        # --- ランダムマッチ ---
        C=await newpage(b,'C');D=await newpage(b,'D')
        for pg,nm in [(C,'シー'),(D,'ディー')]:
            await pg.goto(URL+'?relay='+REL);await pg.wait_for_timeout(1000);await pg.click('[data-act=online]');await pg.fill('#oname',nm);await pg.click('[data-act=match-start]')
        await C.wait_for_timeout(1500);await C.screenshot(path='o_match.png')
        started=False
        for i in range(80):
            await C.wait_for_timeout(500)
            g1=await ev(C,"()=>!!window.T.G");g2=await ev(D,"()=>!!window.T.G")
            if g1 and g2: started=True;break
        print('random match started',started,'after',i*0.5,'s roles',await ev(C,"()=>window.T.NET.role"),await ev(D,"()=>window.T.NET.role"),'players',await ev(C,"()=>window.T.G&&window.T.G.players.map(p=>p.name)"))
        print('errors',A.errs[:3],B.errs[:3],C.errs[:3],D.errs[:3])
        await b.close()
asyncio.run(main())
