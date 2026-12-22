import asyncio
from playwright.async_api import async_playwright
import importlib.util,sys
spec=importlib.util.spec_from_file_location('o','tests/online.py');src=open('tests/online.py').read().split('async def main')[0];exec(src)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=ARGS)
        A=await newpage(b,'A');B=await newpage(b,'B');C=await newpage(b,'C')
        await A.goto(URL+'?relay='+REL);await A.wait_for_timeout(1000)
        await A.click('[data-act=online]');await A.fill('#oname','ホスト');await A.click('[data-act=room-create]');await A.wait_for_timeout(600)
        code=await ev(A,"()=>window.T.NX.code")
        for pg,nm in [(B,'ビー'),(C,'シー')]:
            await pg.goto(URL+'?room='+code+'&relay='+REL);await pg.wait_for_timeout(1000);await pg.fill('#oname',nm);await pg.click('[data-act=room-join]')
        for i in range(60):
            await A.wait_for_timeout(500)
            if await ev(A,"()=>window.T.NX.members.length")==3: break
        print('members',await ev(A,"()=>window.T.NX.members.map(m=>m.name+':'+m.seat)"))
        await A.click('[data-act=start]')
        for i in range(300):
            for pg in (A,B,C): await step(pg)
            if await ev(A,"()=>window.T.G&&window.T.G.round>=2"): break
            await A.wait_for_timeout(100)
        print('round before host leaves',await ev(B,"()=>window.T.G.round"),'cur',await ev(B,"()=>window.T.G.cur"))
        # ホストが抜ける
        await A.context.close()
        newhost=None
        for i in range(60):
            await B.wait_for_timeout(500)
            rb=await ev(B,"()=>window.T.NET.role");rc=await ev(C,"()=>window.T.NET.role")
            if rb=='host' or rc=='host': newhost='B' if rb=='host' else 'C';break
        print('new host',newhost,'after',i*0.5,'s','C sees host is B',await ev(C,"()=>window.T.NX.hostId===window.T.NX.members.find(m=>m.seat===1).peer"))
        print('old host seat cpu',await ev(B,"()=>window.T.G.players[0].cpu"))
        r0=await ev(B,"()=>window.T.G.round")
        for i in range(400):
            for pg in (B,C): await step(pg)
            if await ev(B,"()=>window.T.G.round>=%d"%(r0+2)): break
            await B.wait_for_timeout(100)
        print('continued to round',await ev(B,"()=>window.T.G.round"),'C round',await ev(C,"()=>window.T.G.round"))
        # 参加者 C が抜ける → 新ホスト B で C の席が CPU に
        await C.context.close()
        for i in range(40):
            await B.wait_for_timeout(500)
            if await ev(B,"()=>window.T.G.players[2].cpu"): break
        print('C seat cpu after',i*0.5,'s:',await ev(B,"()=>window.T.G.players[2].cpu"))
        for i in range(300):
            await step(B)
            if await ev(B,"()=>window.T.G.over||window.T.G.round>=%d"%(r0+4)): break
            await B.wait_for_timeout(100)
        print('final round',await ev(B,"()=>window.T.G.round"),'errors',B.errs[:5],C.errs[:3],A.errs[:3])
        await b.close()
asyncio.run(main())
