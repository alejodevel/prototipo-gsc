# Genera docs/img/og.jpg (1200x630) para compartir enlaces. Requiere el servidor local: node fuente/servir.js
import asyncio
from playwright.async_api import async_playwright
HTML = """<html><head><style>
@font-face{font-family:Jost;font-weight:300;src:url(http://localhost:8790/fonts/jost-latin-300-normal.woff2)}
@font-face{font-family:Jost;font-weight:400;src:url(http://localhost:8790/fonts/jost-latin-400-normal.woff2)}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;position:relative;overflow:hidden;background:#08161f;font-family:Jost,sans-serif;color:#fff}
.bg{position:absolute;inset:0;background:url(http://localhost:8790/img/guardia-hero-2048.webp) 78% 30%/auto 118% no-repeat}
.sh{position:absolute;inset:0;background:linear-gradient(90deg,#08161f 0,#08161fee 38%,#08161f55 68%,transparent 100%)}
.in{position:absolute;left:72px;top:0;bottom:0;width:700px;display:flex;flex-direction:column;justify-content:center;gap:22px}
img{width:96px;height:96px}
.k{display:flex;align-items:center;gap:14px;color:#ffe600;font-weight:400;font-size:20px;letter-spacing:.24em;text-transform:uppercase}.k i{width:44px;height:2px;background:#ffe600}
h1{font-weight:300;font-size:68px;line-height:1.05;text-transform:uppercase;letter-spacing:.01em}
p{font-weight:300;font-size:23px;color:#ffffffd0;line-height:1.35}
.b{position:absolute;left:72px;bottom:40px;font-size:20px;letter-spacing:.2em;color:#ffe600;text-transform:uppercase}
</style></head><body><div class=bg></div><div class=sh></div><div class=in>
<img src="http://localhost:8790/img/logo-gsc-192.webp"><div class=k><i></i>GSC Chile</div>
<h1>Seguridad e innovación en todo Chile</h1><p>Seguridad privada · Capacitación OTEC · Drones · Servicios generales</p></div><div class=b>gscchile.cl</div></body></html>"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width':1200,'height':630})
        open('docs/_og.html','w').write(HTML.replace('http://localhost:8790',''))
        await pg.goto('http://localhost:8790/_og.html'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='docs/img/og.jpg', type='jpeg', quality=82); await b.close()
    import os; os.remove('docs/_og.html')
asyncio.run(main())
