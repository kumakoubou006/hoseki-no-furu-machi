import asyncio
from playwright.async_api import async_playwright
RMS="""()=>new Promise(res=>{const A=window.T.AU,c=A.ctx;const an=c.createAnalyser();an.fftSize=2048;A.master.connect(an);const buf=new Float32Array(2048);let s=0,n=0;const iv=setInterval(()=>{an.getFloatTimeDomainData(buf);let q=0;for(const v of buf)q+=v*v;s+=Math.sqrt(q/buf.length);n++;if(n>=20){clearInterval(iv);res({rms:+(s/n).toFixed(4),mode:window.T.BGM.cur,state:c.state});}},150);})"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.add_init_script("window.__HOSEKI_TEST__=a=>{window.T=a};localStorage.removeItem('hoseki_settings')")
        await pg.goto('http://localhost:8000/index3d.html');await pg.wait_for_timeout(600);await pg.mouse.click(200,600);await pg.wait_for_timeout(1500)
        print('title',await pg.evaluate(RMS))
        for m in ['game','climax','title']:
            await pg.evaluate(f"()=>{{window.T.BGM.mode='{m}';}}");await pg.wait_for_timeout(3500)
            print(m,await pg.evaluate(RMS))
        print('errors',errs);await b.close()
asyncio.run(main())
