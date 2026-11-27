// Gera os 4 slides do carrossel (1080 x 1350 px) em PNG.
// Uso: node build.js
//
// Fotos e logo opcionais (são usados automaticamente se existirem):
//   fotos/slide-1.jpg  carro usado + chaves em primeiro plano (fundo escuro)
//   fotos/slide-2.jpg  documentos automotivos e chaves sobre uma mesa
//   fotos/slide-3.jpg  pessoa analisando documentos do veículo
//   logo.png           logo oficial do Despachante Prudente (PNG com fundo transparente)
// Sem esses arquivos, os slides usam ilustrações vetoriais minimalistas.

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = __dirname;
const OUT = path.join(ROOT, 'saida');
const SCALE = Number(process.env.SCALE || 1); // SCALE=2 gera 2160 x 2700

const C = { black: '#171717', white: '#FFFFFF', red: '#E53935' };

const fileUrl = (p) => 'file://' + p;
const photo = (n) => {
  for (const ext of ['jpg', 'jpeg', 'png', 'webp']) {
    const p = path.join(ROOT, 'fotos', `slide-${n}.${ext}`);
    if (fs.existsSync(p)) return fileUrl(p);
  }
  return null;
};
const logoPath = ['logo.png', 'logo.svg', 'logo.webp'].map((f) => path.join(ROOT, f)).find((p) => fs.existsSync(p));

const fontFaces = [400, 500, 600, 700, 800]
  .map((w) => `@font-face{font-family:'Montserrat';font-weight:${w};src:url('${fileUrl(path.join(ROOT, 'fontes', `Montserrat-${w}.ttf`))}') format('truetype');}`)
  .join('\n');

const baseCss = `
${fontFaces}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1350px;overflow:hidden}
body{font-family:'Montserrat',sans-serif;-webkit-font-smoothing:antialiased;text-rendering:geometricPrecision}
.slide{position:relative;width:1080px;height:1350px;overflow:hidden}
.dark{background:${C.black};color:${C.white}}
.light{background:${C.white};color:${C.black}}
.red{color:${C.red}}
.top{position:absolute;left:96px;right:96px;top:84px;display:flex;justify-content:space-between;align-items:center;
  font-size:19px;font-weight:600;letter-spacing:.28em;text-transform:uppercase;z-index:5}
.top .brand{opacity:.75}
.top .count{font-weight:500;letter-spacing:.18em;opacity:.55}
.top .count b{font-weight:700;opacity:1}
.bar{width:72px;height:6px;background:${C.red}}
.swipe{position:absolute;left:96px;bottom:84px;display:flex;align-items:center;gap:18px;font-size:19px;font-weight:600;
  letter-spacing:.24em;text-transform:uppercase;z-index:5}
.swipe svg{display:block}
.photo{position:absolute;inset:0;background-size:cover;background-position:center}
`;

const arrow = (color) =>
  `<svg width="56" height="16" viewBox="0 0 56 16"><path d="M0 8h52M45 1l7 7-7 7" fill="none" stroke="${color}" stroke-width="2.5"/></svg>`;

const top = (n) =>
  `<div class="top"><span class="brand">Despachante Prudente</span><span class="count"><b>0${n}</b> / 04</span></div>`;

// ---------- Ilustrações (traço fino, sem sombras ou gradientes) ----------

// Chave de veículo: corpo + botões + argola
const keySvg = ({ stroke, accent, sw = 3 }) => `
<svg viewBox="0 0 600 900" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="300" cy="170" r="96"/>
  <path d="M232 110 a92 92 0 0 1 60 -32" stroke-opacity=".45"/>
  <path d="M300 266 v36"/>
  <rect x="268" y="296" width="64" height="40" rx="14"/>
  <rect x="150" y="330" width="300" height="520" rx="150"/>
  <rect x="172" y="352" width="256" height="476" rx="128" stroke-opacity=".3"/>
  <rect x="236" y="430" width="128" height="78" rx="39"/>
  <rect x="236" y="534" width="128" height="78" rx="39"/>
  <rect x="236" y="638" width="128" height="78" rx="39" fill="${accent}" stroke="${accent}"/>
  <path d="M287 469 v-8 a13 13 0 0 1 26 0 v8 M282 469 h36 v20 h-36 z" stroke-width="${sw * 0.8}"/>
  <path d="M287 573 v-8 a13 13 0 0 1 24 -5 M282 573 h36 v20 h-36 z" stroke-width="${sw * 0.8}"/>
  <path d="M282 682 h36 M300 666 v32" stroke="${C.white}" stroke-width="${sw * 0.9}" transform="rotate(45 300 682)"/>
</svg>`;

// Documento com linhas de texto genéricas (ilegíveis, sem marcas oficiais) + chave sobre ele
const docSvg = () => `
<svg viewBox="0 0 760 820" xmlns="http://www.w3.org/2000/svg" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <g transform="rotate(-7 380 410)">
    <rect x="150" y="70" width="440" height="600" rx="14" stroke="${C.black}" stroke-opacity=".25" stroke-width="2.5"/>
  </g>
  <g transform="rotate(4 380 410)">
    <rect x="160" y="90" width="440" height="600" rx="14" fill="${C.white}" stroke="${C.black}" stroke-width="3"/>
    <rect x="210" y="146" width="150" height="16" rx="8" fill="${C.black}"/>
    <rect x="210" y="178" width="96" height="10" rx="5" fill="${C.black}" fill-opacity=".25"/>
    <path d="M210 230 h340" stroke="${C.black}" stroke-opacity=".15" stroke-width="2"/>
    ${[270, 310, 350, 390].map((y, i) => `<rect x="210" y="${y}" width="${[300, 250, 320, 210][i]}" height="10" rx="5" fill="${C.black}" fill-opacity=".18"/>`).join('')}
    <rect x="210" y="450" width="160" height="70" rx="10" stroke="${C.black}" stroke-opacity=".2" stroke-width="2"/>
    <rect x="390" y="450" width="160" height="70" rx="10" stroke="${C.black}" stroke-opacity=".2" stroke-width="2"/>
    <path d="M210 610 h150" stroke="${C.black}" stroke-opacity=".3" stroke-width="2"/>
    <path d="M400 610 h150" stroke="${C.black}" stroke-opacity=".3" stroke-width="2"/>
  </g>
  <g transform="translate(470 470) rotate(-32) scale(.42)">
    <g transform="translate(-300 -450)" fill="none" stroke="${C.black}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${keySvg({ stroke: C.black, accent: C.red, sw: 6 }).replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')}</g>
  </g>
</svg>`;

const checkIcon = `<svg width="56" height="56" viewBox="0 0 56 56" fill="none"><circle cx="28" cy="28" r="26" stroke="${C.red}" stroke-width="2.5"/><path d="M17 29 l8 8 l15 -17" stroke="${C.white}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// Lupa sobre linhas de documento (slide 3)
const lensSvg = `
<svg viewBox="0 0 520 520" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="${C.white}" stroke-linecap="round">
  <circle cx="210" cy="210" r="150" stroke-width="3"/>
  <circle cx="210" cy="210" r="132" stroke-width="2" stroke-opacity=".3"/>
  <path d="M318 318 L470 470" stroke-width="22" stroke="${C.red}"/>
  <path d="M120 170 h170 M120 210 h130 M120 250 h150" stroke-width="3" stroke-opacity=".5"/>
</svg>`;

// ---------- Slides ----------

function slide1() {
  const img = photo(1);
  return `
<style>
  .s1 h1{position:absolute;left:96px;top:330px;font-weight:800;font-size:110px;line-height:1.0;letter-spacing:-.02em;text-transform:uppercase;z-index:3}
  .s1 .bar{position:absolute;left:96px;top:280px}
  .s1 p{position:absolute;left:96px;top:620px;width:600px;font-size:38px;line-height:1.38;font-weight:400;color:rgba(255,255,255,.82);z-index:3}
  .s1 p strong{font-weight:700;color:#fff}
  .s1 .key{position:absolute;right:10px;bottom:-200px;width:520px;transform:rotate(26deg);transform-origin:50% 50%}
  .s1 .line{position:absolute;left:96px;right:96px;bottom:150px;height:1px;background:rgba(255,255,255,.14)}
  .s1 .shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(23,23,23,.92) 0%,rgba(23,23,23,.55) 55%,rgba(23,23,23,.85) 100%)}
</style>
<div class="slide dark s1">
  ${img ? `<div class="photo" style="background-image:url('${img}')"></div><div class="shade"></div>` : `<div class="key">${keySvg({ stroke: C.white, accent: C.red, sw: 3 })}</div>`}
  ${top(1)}
  <div class="bar"></div>
  <h1>Comprou um<br><span class="red">carro usado?</span></h1>
  <p>Tem uma etapa <strong>importante</strong> que você não pode esquecer.</p>
  <div class="swipe"><span style="opacity:.75">Arraste</span>${arrow(C.red)}</div>
</div>`;
}

function slide2() {
  const img = photo(2);
  return `
<style>
  .s2 h2{position:absolute;left:96px;top:250px;width:860px;font-weight:800;font-size:80px;line-height:1.08;letter-spacing:-.02em}
  .s2 p{position:absolute;left:96px;top:560px;width:560px;font-size:36px;line-height:1.45;font-weight:400;color:rgba(23,23,23,.78)}
  .s2 p .hl{font-weight:700;color:${C.red};white-space:nowrap}
  .s2 .bar{position:absolute;left:96px;top:520px}
  .s2 .doc{position:absolute;right:-110px;bottom:-150px;width:720px}
  .s2 .panel{position:absolute;left:0;right:0;bottom:0;height:520px;background-size:cover;background-position:center}
  .s2 .swipe{color:${C.black}}
</style>
<div class="slide light s2">
  ${img ? `<div class="panel" style="background-image:url('${img}')"></div>` : `<div class="doc">${docSvg()}</div>`}
  ${top(2)}
  <h2>A compra não termina na entrega das <span class="red">chaves.</span></h2>
  <div class="bar"></div>
  <p>Depois da compra, é necessário registrar a <span class="hl">transferência de propriedade</span> do veículo para o novo proprietário.</p>
  ${img ? '' : `<div class="swipe"><span style="opacity:.7">Arraste</span>${arrow(C.red)}</div>`}
</div>`;
}

function slide3() {
  const img = photo(3);
  const items = ['A documentação do veículo.', 'A existência de débitos e restrições.', 'As exigências para realizar o procedimento.'];
  return `
<style>
  .s3 .side{position:absolute;right:0;top:0;bottom:0;width:340px;background-size:cover;background-position:center}
  .s3 .lens{position:absolute;right:-30px;bottom:-60px;width:330px}
  .s3 h2{position:absolute;left:96px;top:250px;width:760px;font-weight:800;font-size:76px;line-height:1.1;letter-spacing:-.02em}
  .s3 .lead{position:absolute;left:96px;top:540px;font-size:30px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.6)}
  .s3 ul{position:absolute;left:96px;top:610px;width:${img ? 600 : 888}px;list-style:none}
  .s3 li{display:flex;align-items:center;gap:32px;padding:30px 0;border-top:1px solid rgba(255,255,255,.14);font-size:36px;line-height:1.3;font-weight:500}
  .s3 li:last-child{border-bottom:1px solid rgba(255,255,255,.14)}
  .s3 li svg{flex:none}
  .s3 .note{position:absolute;left:96px;bottom:160px;display:flex;align-items:center;gap:24px;font-size:30px;font-weight:400;color:rgba(255,255,255,.75)}
  .s3 .note span{max-width:440px;line-height:1.4}
  .s3 .note i{display:block;width:6px;height:88px;background:${C.red}}
</style>
<div class="slide dark s3">
  ${img ? `<div class="side" style="background-image:url('${img}')"></div>` : `<div class="lens">${lensSvg}</div>`}
  ${top(3)}
  <h2>Antes de concluir a transferência, <span class="red">atenção!</span></h2>
  <div class="lead">É importante conferir:</div>
  <ul>${items.map((t) => `<li>${checkIcon}<span>${t}</span></li>`).join('')}</ul>
  <div class="note"><i></i><span>Cada situação pode ter exigências específicas.</span></div>
  <div class="swipe"><span style="opacity:.75">Arraste</span>${arrow(C.red)}</div>
</div>`;
}

function slide4() {
  const logo = logoPath
    ? `<img src="${fileUrl(logoPath)}" style="max-width:520px;max-height:220px;width:auto;height:auto;object-fit:contain;display:block">`
    : `<div class="wordmark">Despachante<br>Prudente</div>`; // texto provisório — substitua por logo.png
  return `
<style>
  .s4{display:flex;flex-direction:column;align-items:center;text-align:center}
  .s4 .frame{position:absolute;inset:48px;border:1px solid rgba(255,255,255,.12)}
  .s4 .tick{position:absolute;width:40px;height:40px;border-color:${C.red};border-style:solid}
  .s4 .logo{position:absolute;top:200px;left:0;right:0;display:flex;justify-content:center}
  .s4 .wordmark{font-size:40px;font-weight:700;letter-spacing:.32em;line-height:1.35;text-transform:uppercase;padding-left:.32em}
  .s4 .sep{position:absolute;top:470px;left:50%;width:72px;height:6px;margin-left:-36px;background:${C.red}}
  .s4 h2{position:absolute;top:540px;left:110px;right:110px;font-weight:800;font-size:76px;line-height:1.12;letter-spacing:-.02em}
  .s4 p{position:absolute;top:800px;left:170px;right:170px;font-size:36px;line-height:1.45;font-weight:400;color:rgba(255,255,255,.78)}
  .s4 p strong{color:#fff;font-weight:700}
  .s4 .cta{position:absolute;top:1030px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:22px;white-space:nowrap;
    background:${C.red};color:#fff;font-size:32px;font-weight:700;letter-spacing:.02em;padding:30px 52px;border-radius:999px}
</style>
<div class="slide dark s4">
  <div class="frame"></div>
  <div class="tick" style="left:48px;top:48px;border-width:4px 0 0 4px"></div>
  <div class="tick" style="right:48px;bottom:48px;border-width:0 4px 4px 0"></div>
  <div class="logo">${logo}</div>
  <div class="sep"></div>
  <h2>Precisa de ajuda com a <span class="red">transferência?</span></h2>
  <p>O <strong>Despachante Prudente</strong> pode orientar você durante o processo.</p>
  <div class="cta">Entre em contato conosco! ${arrow(C.white)}</div>
</div>`;
}

const slides = [
  ['slide-1-capa', slide1],
  ['slide-2-transferencia', slide2],
  ['slide-3-fique-atento', slide3],
  ['slide-4-cta', slide4],
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: SCALE });
  for (const [name, fn] of slides) {
    const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>${baseCss}</style></head><body>${fn()}</body></html>`;
    const tmp = path.join(OUT, `.${name}.html`);
    fs.writeFileSync(tmp, html);
    await page.goto(fileUrl(tmp));
    await page.evaluate(() => document.fonts.ready);
    const file = path.join(OUT, `${name}${SCALE > 1 ? `@${SCALE}x` : ''}.png`);
    await page.screenshot({ path: file, clip: { x: 0, y: 0, width: 1080, height: 1350 } });
    fs.unlinkSync(tmp);
    console.log('ok', path.relative(ROOT, file));
  }
  await browser.close();
})();
