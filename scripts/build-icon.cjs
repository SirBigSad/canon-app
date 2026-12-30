// Draws the app icon at every size. Needs playwright and a finished build (for the typeface).
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const f = fs.readdirSync('dist/assets').find((x) => /^newsreader-latin-wght-normal/.test(x));
  const font = fs.readFileSync('dist/assets/' + f).toString('base64');
  const b = await chromium.launch(), p = await b.newPage();
  // scale: how much of the square the drawing fills (adaptive icons are cropped to the middle two thirds)
  const draw = async (px, scale, bg, round, out) => {
    await p.setViewportSize({ width: px, height: px });
    await p.setContent(`<style>@font-face{font-family:N;src:url(data:font/woff2;base64,${font});font-weight:200 800}*{margin:0}body{background:transparent}svg{display:block}</style>
    <svg width="${px}" height="${px}" viewBox="0 0 100 100">${bg ? `<rect width="100" height="100" rx="${round ? 50 : 22}" fill="#0E0F12"/>` : ''}
    <g transform="translate(50 50) scale(${scale}) translate(-50 -50)"><g stroke="#D4A553" stroke-width="2.6" stroke-linecap="round"><path d="M14 30L30 14M70 14L86 30M14 70L30 86M86 70L70 86"/></g>
    <text x="50" y="69" text-anchor="middle" font-family="N" font-weight="400" font-size="58" fill="#F6F1E7">C</text></g></svg>`);
    await p.evaluate(() => document.fonts.load('58px N')); await p.waitForTimeout(80);
    await p.screenshot({ path: out, omitBackground: true });
  };
  const R = 'android/app/src/main/res/mipmap-';
  for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
    await draw(48 * k, 0.86, true, false, `${R}${d}/ic_launcher.png`); await draw(48 * k, 0.76, true, true, `${R}${d}/ic_launcher_round.png`);
    await draw(108 * k, 0.58, false, false, `${R}${d}/ic_launcher_foreground.png`);
  }
  await b.close();
})();
