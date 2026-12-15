// Builds the two hero pictures: the Picabord mark as a window over one photograph.
// Each piece of the mark is its own group so it can slide in; the arc draws. Run: node scripts/hero-svg.mjs
import fs from 'node:fs';

const P = {
  left: 'M378 72L355 335C345 430 270 540 62 598A400 400 0 0 1 378 72Z',
  right: 'M502 72L525 335C535 430 610 540 818 598A400 400 0 0 0 502 72Z',
  centre: 'M437 40L431 230C426 360 400 480 330 560C270 620 200 670 118 700A400 400 0 0 0 400 863L440 360L482 863A400 400 0 0 0 762 700C680 670 610 620 550 560C480 480 454 360 449 230L443 40Z',
};
const uri = (f) => 'data:image/webp;base64,' + fs.readFileSync(f).toString('base64');

function build({ w, h, x, y, s, photo, arc, name }) {
  const pieces = ['left', 'centre', 'right'].map((k) =>
    `<g class="piece ${k}"><g clip-path="url(#c-${k})"><image href="${photo}" x="-430" y="36" width="1247" height="832" preserveAspectRatio="xMidYMid slice"/></g></g>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMaxYMid slice">
<style>
.arc{fill:none;stroke:#9ba8ab;stroke-width:1.5;stroke-dasharray:1;stroke-dashoffset:0}
@media (prefers-reduced-motion:no-preference){
.arc{animation:draw 1800ms cubic-bezier(.22,1,.36,1) 200ms both}
.piece{animation:in 1100ms cubic-bezier(.22,1,.36,1) both}
.left{--dx:-70px;--dy:0px}.right{--dx:70px;--dy:0px;animation-delay:80ms}.centre{--dx:0px;--dy:90px;animation-delay:160ms}
@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes in{from{transform:translate(var(--dx),var(--dy));opacity:0}to{transform:none;opacity:1}}
}
</style>
<defs>
<clipPath id="c-left"><path d="${P.left}"/></clipPath>
<clipPath id="c-right"><path d="${P.right}"/></clipPath>
<clipPath id="c-centre"><path d="${P.centre}"/></clipPath>
</defs>
<path class="arc" pathLength="1" d="${arc}"/>
<g transform="translate(${x} ${y}) scale(${s}) translate(-40 -36)">${pieces}</g>
</svg>`;
  fs.writeFileSync(`public/assets/img/${name}.svg`, svg);
  console.log(name, (svg.length / 1024).toFixed(0) + ' KB');
}

// desktop 1440x900: the mark 640 tall, its right side cropped by the edge; the arc rises under it
build({ name: 'hero-mark', w: 1440, h: 828, x: 900, y: 20, s: 0.76, photo: uri('public/assets/img/photo-f52090265-960.webp'), arc: 'M-20 672C520 672 1020 640 1460 470' });
// phone and tablet 800x800, anchored bottom right: the top of the mark rises from the foot
build({ name: 'hero-mark-m', w: 800, h: 800, x: 360, y: 560, s: 0.625, photo: uri('public/assets/img/photo-f52090265-500.webp'), arc: 'M-20 790C300 790 600 760 820 640' });
