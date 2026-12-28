import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const write = process.argv.includes('--write');
const browser = await chromium.launch({
  channel: 'chrome', args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader']
});
try {
  const page = await browser.newPage({offline:true, viewport:{width:520,height:500}});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type()==='error') errors.push(m.text()); });
  const url = pathToFileURL('dist/hinome-dango.html').href;
  const frame = () => page.evaluate(() => new Promise(done =>
    requestAnimationFrame(() => requestAnimationFrame(() => done()))));
  await page.goto(url+'?angle=-10');
  const buttons = page.locator('nav button');
  await buttons.first().waitFor({timeout:12000});
  assert.equal(await buttons.count(),6);
  const pictures = new Set();
  for (let i=0; i<6; i++) {
    await buttons.nth(i).click();
    await frame();
    assert.equal(await buttons.nth(i).getAttribute('aria-pressed'),'true');
    const bytes = await page.screenshot({
      clip:{x:50,y:88,width:420,height:310},
      path:write ? 'docs/face-'+i+'.png' : undefined
    });
    pictures.add(bytes.toString('base64'));
  }
  assert.equal(pictures.size,6,'All expressions should be visually distinct');
  await buttons.first().click();
  const pig = page.locator('#pig');
  await pig.click();
  await frame();
  assert.equal(await pig.innerText(),'隐藏小猪');
  const looks = new Set();
  for (const style of ['first','second','camellia']) {
    await page.locator('[data-style="'+style+'"]').click();
    await frame();
    assert.equal(await pig.getAttribute('aria-pressed'),'true');
    looks.add((await page.screenshot({clip:{x:50,y:88,width:420,height:310}})).toString('base64'));
  }
  assert.equal(looks.size,3);
  if (write) {
    await page.addStyleTag({content:'nav,footer{display:none}'});
    await page.setViewportSize({width:900,height:700});
    await frame();
    await page.screenshot({path:'docs/hinome.png',clip:{x:50,y:85,width:800,height:530}});
    await page.goto(url+'?pig&angle=0');
  }
  await pig.click();
  assert.equal(await pig.innerText(),'显示小猪');
  await page.mouse.click(260,240);
  await frame();
  assert.deepEqual(errors,[]);
  console.log('Offline HTML, six expressions, pig and jump OK');
} finally {
  await browser.close();
}
