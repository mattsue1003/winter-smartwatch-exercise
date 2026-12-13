// 用法: node tools/pdf.cjs <index.html 絕對路徑> <輸出資料夾>  → 每頁 jpg，之後 python3 tools/pdf.py 合成 PDF
const p = require(process.env.HOME + '/Claude/影片/功能性訓練/node_modules/puppeteer-core');
const [file, outdir] = process.argv.slice(2);
(async () => {
  const b = await p.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--allow-file-access-from-files'] });
  const pg = await b.newPage(); await pg.setViewport({ width: 1600, height: 900, deviceScaleFactor: 1.5 });
  await pg.goto('file://' + file + '#p1', { waitUntil: 'networkidle0', timeout: 30000 });
  await pg.addStyleTag({ content: '#foot,#bar,.takeaway .dl{display:none!important}' });
  await new Promise(r => setTimeout(r, 1500));
  const n = await pg.evaluate(() => document.querySelectorAll('.slide').length);
  for (let i = 0; i < n; i++) {
    if (i) await pg.keyboard.press('ArrowRight');
    await new Promise(r => setTimeout(r, 900));
    await pg.screenshot({ path: `${outdir}/s${String(i + 1).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 82 });
  }
  console.log('pages', n);
  await b.close();
})();
