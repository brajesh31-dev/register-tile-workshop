const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../site'),prefix='/register-tile-workshop/';
const files=new Set(fs.readdirSync(root,{recursive:true}).filter(x=>fs.statSync(path.join(root,x)).isFile()));
const mime={'.html':'text/html','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.xml':'application/xml','.txt':'text/plain'};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost');
  let name=u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):'';
  if(u.pathname===prefix)name='index.html';
  const ok=files.has(name);
  if(!ok)name='404.html';
  res.writeHead(ok?200:404,{'Content-Type':mime[path.extname(name)]||'text/plain'});
  res.end(fs.readFileSync(path.join(root,name)));
});
const tile=(page,n)=>page.locator('#board button[data-tile="'+n+'"]');

async function receipt(page,correct,moves,blank,legal) {
  for(const [id,value] of [['correct',correct+'/8'],['moves',moves],['empty',blank],['available',legal]]) {
    assert.equal(await page.locator('#'+id).textContent(),String(value),id);
  }
  assert.equal(await page.locator('#board button.movable').count(),legal);
}

async function boardState(page,expected) {
  const actual=await page.locator('#board button').evaluateAll(buttons=>{
    const board=Array(9).fill(0);
    for(const b of buttons)board[Number(b.dataset.pos)]=Number(b.dataset.tile);
    return board;
  });
  assert.deepEqual(actual,expected);
  assert.equal(await page.locator('#blank').getAttribute('data-pos'),String(expected.indexOf(0)));
}

async function settled(page,n,pos) {
  await page.waitForFunction(({n,pos})=>{
    const board=document.querySelector('#board'),tile=document.querySelector('#board button[data-tile="'+n+'"]');
    const b=board.getBoundingClientRect(),r=tile.getBoundingClientRect();
    const x=b.left+board.clientLeft+(pos%3)*board.clientWidth/3;
    const y=b.top+board.clientTop+Math.floor(pos/3)*board.clientHeight/3;
    return Math.abs(r.left-x)<2&&Math.abs(r.top-y)<2;
  },{n,pos});
}

async function solve(page,sequence,touch=false) {
  for(const n of sequence) {
    if(touch)await tile(page,n).tap();
    else await tile(page,n).click();
  }
  await boardState(page,[1,2,3,4,5,6,7,8,0]);
  await receipt(page,8,sequence.length,'R3 C3',0);
  assert.equal(await page.locator('#win').isVisible(),true);
  assert.equal(await page.locator('#board button:disabled').count(),8);
  assert.equal(await page.locator('#undo').evaluate(el=>el===document.activeElement),true);
  await tile(page,8).evaluate(el=>el.click());
  await receipt(page,8,sequence.length,'R3 C3',0);
  for(let id=1;id<=8;id++)await settled(page,id,id-1);
}

async function journey(browser,url,width,motion) {
  const context=await browser.newContext({viewport:{width,height:900},hasTouch:width<=390,reducedMotion:motion});
  const page=await context.newPage(),errors=[],outside=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!r.url().startsWith(url))outside.push(r.url())});
  await page.goto(url);
  await page.locator('#workspace').waitFor({state:'visible'});
  assert.equal(await page.locator('#board button').count(),8);
  assert.equal(await page.locator('#board button[tabindex="0"]').count(),1);
  await boardState(page,[1,2,3,7,0,6,5,4,8]);
  await receipt(page,4,0,'R2 C2',4);
  assert.equal(await tile(page,4).locator('svg').getAttribute('viewBox'),'0 100 100 100');
  assert.ok((await tile(page,4).locator('image').getAttribute('href')).includes('art/register.svg?v='));
  const transition=await tile(page,4).evaluate(el=>getComputedStyle(el).transitionDuration);
  assert.equal(transition,motion==='reduce'?'0s':'0.15s');
  await tile(page,1).click();
  await receipt(page,4,0,'R2 C2',4);
  assert.equal(await page.locator('#status').textContent(),'Tile is not adjacent to the blank well; no slide counted.');
  await tile(page,1).focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await tile(page,2).evaluate(el=>el===document.activeElement),true);
  await page.keyboard.press('ArrowDown');
  assert.equal(await tile(page,4).evaluate(el=>el===document.activeElement),true);
  await settled(page,4,7);
  const before=await tile(page,4).boundingBox();
  await page.keyboard.press('Space');
  await boardState(page,[1,2,3,7,4,6,5,0,8]);
  await receipt(page,4,1,'R3 C2',3);
  await settled(page,4,4);
  const after=await tile(page,4).boundingBox();
  assert.ok(after.y<before.y-20,'actual tile geometry did not move upward');
  assert.ok(Math.abs(after.x-before.x)<2);
  assert.equal(await tile(page,4).locator('svg').getAttribute('viewBox'),'0 100 100 100');
  await page.locator('#undo').click();
  await boardState(page,[1,2,3,7,0,6,5,4,8]);
  await receipt(page,4,0,'R2 C2',4);
  await settled(page,4,7);
  await solve(page,[4,5,7,4,5,8],width<=390);
  await page.locator('#undo').click();
  await boardState(page,[1,2,3,4,5,6,7,0,8]);
  await receipt(page,7,5,'R3 C2',3);
  assert.equal(await page.locator('#win').isVisible(),false);
  await page.locator('#reset').click();
  await boardState(page,[1,2,3,7,0,6,5,4,8]);
  await receipt(page,4,0,'R2 C2',4);
  assert.equal(await page.locator('#undo').isDisabled(),true);
  await page.locator('#level').selectOption('offset');
  await boardState(page,[4,1,3,7,5,6,8,2,0]);
  await receipt(page,3,0,'R3 C3',2);
  assert.ok((await tile(page,4).locator('image').getAttribute('href')).includes('art/offset.svg?v='));
  await solve(page,[6,5,2,8,7,4,1,2,5,6]);
  await page.locator('#level').selectOption('orbit');
  await boardState(page,[5,3,0,2,1,8,4,6,7]);
  await receipt(page,0,0,'R1 C3',2);
  assert.ok((await tile(page,4).locator('image').getAttribute('href')).includes('art/orbit.svg?v='));
  await solve(page,[3,1,6,7,8,6,2,5,1,2,5,4,7,8]);
  await page.locator('#undo').click();
  await receipt(page,7,13,'R3 C2',3);
  await page.locator('#reset').click();
  await receipt(page,0,0,'R1 C3',2);
  const d=await page.evaluate(()=>({
    width:document.documentElement.scrollWidth,viewport:innerWidth,
    offenders:[...document.querySelectorAll('body *')].filter(el=>el.getBoundingClientRect().right>innerWidth+1).map(el=>el.tagName).slice(0,8)
  }));
  assert.ok(d.width<=d.viewport,JSON.stringify(d));
  assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),motion==='reduce');
  assert.deepEqual(errors,[]);
  assert.deepEqual(outside,[]);
  await context.close();
  console.log('Passed',width,motion);
}

(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+prefix;
  let browser;
  try {
    assert.ok(process.env.CHROMIUM_PATH,'Existing Chrome required');
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
    for(const w of [1280,768,390,320])for(const m of ['no-preference','reduce'])await journey(browser,url,w,m);
    const page=await browser.newPage();
    const bad=JSON.parse(fs.readFileSync(path.join(root,'catalogue.json'),'utf8'));
    bad.plates[0].initial=[2,1,3,4,5,6,7,8,0];
    await page.route('**/catalogue.json*',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(bad)}));
    await page.goto(url);
    await page.locator('#retry').waitFor({state:'visible'});
    assert.equal(await page.locator('#workspace').isVisible(),false);
    assert.equal(await page.locator('#level').isDisabled(),true);
    await page.unroute('**/catalogue.json*');
    await page.locator('#retry').click();
    await page.locator('#workspace').waitFor({state:'visible'});
    await receipt(page,4,0,'R2 C2',4);
    const response=await page.goto(url+'unknown');
    assert.equal(response.status(),404);
    assert.equal(await page.locator('h1').textContent(),'Out of register.');
    await page.close();
  }finally{
    if(browser)await browser.close();
    server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
