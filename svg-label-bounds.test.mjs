import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {findLabelsOutsideViewBox} from './svg-label-bounds.mjs';
let browser;
before(async()=>{browser=await chromium.launch({channel:process.env.SVG_TEST_BROWSER||undefined});});
after(async()=>{await browser?.close();});
async function check(markup, box='0 0 180 70') {
  const page=await browser.newPage();
  try {
    await page.setContent(`<svg viewBox="${box}" width="360" height="140"
      style="font: 16px monospace">${markup}</svg>`);
    return await findLabelsOutsideViewBox(page.locator('svg'));
  } finally {await page.close();}
}
test('short centered label fits',async()=>assert.deepEqual(
  await check('<text x="25" y="30" text-anchor="middle">ID</text>'), []));
test('long label in first narrow packet column crosses left edge',async()=>assert.deepEqual(
  await check('<text id="field" x="10" y="30" text-anchor="middle">Long field label</text>'),
  [{id:'field',label:'Long field label',sides:['left']}]));
test('translated group crossing right and bottom is reported',async()=>assert.deepEqual(
  await check('<g transform="translate(177,80)"><text>Test</text></g>'),
  [{id:null,label:'Test',sides:['right','bottom']}]));
test('nonzero viewBox origin is respected',async()=>assert.deepEqual(
  await check('<text x="106" y="236">Ok</text>','100 200 180 70'), []));
test('hidden labels and definitions are ignored',async()=>assert.deepEqual(
  await check('<defs><text x="-80" y="30">Def</text></defs><text x="-50" y="30" style="display:none">Hidden</text>'), []));
test('multiline SVG text across top is reported',async()=>assert.deepEqual(
  await check('<text x="10" y="20"><tspan x="10" y="2">One</tspan><tspan x="10" y="38">Two</tspan></text>'),
  [{id:null,label:'OneTwo',sides:['top']}]));
