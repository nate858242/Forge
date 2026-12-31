import {chromium} from 'playwright';import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{stdio:'ignore'});let browser;
const origin='http://127.0.0.1:8765';
try{
 for(let i=0;i<60;i++){try{if((await fetch(origin)).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 await context.addInitScript(()=>sessionStorage.setItem('forge-openrouter-key-v17','mock-test-key'));
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));let calls=0;
 const p={name:'Test component',type:'box',p:{w:40,d:20,h:5},pos:[0,0,0],rot:[0,0,0],scale:[1,1,1],color:'#ffb873',explode:{group:'Test',stage:1}};
 const design={schema:'forge-design-v1',name:'Browser assembly test',parts:[p,{...p,name:'Second',pos:[0,0,8]},{...p,name:'Third',pos:[0,0,16]}],assumptions:[]};
 await page.route('https://openrouter.ai/api/v1/chat/completions',async route=>{calls++;const body=route.request().postDataJSON();assert.equal(body.model,'openrouter/free');assert.match(body.messages[1].content,/NEW standalone model/);assert.match(body.messages[1].content,/reasonable design defaults/);assert(!body.messages[1].content.includes('Existing editable assembly context:'));await route.fulfill({status:200,headers:{'access-control-allow-origin':'*'},json:{model:'mock/free',choices:[{finish_reason:'stop',message:{content:JSON.stringify(design)}}],usage:{cost:0}}})});
 await page.goto(origin);await page.locator('#dock [data-sheet=assistant]').click();await page.locator('#sheetContent #prompt').fill('Design three small test plates.');await page.locator('#sheetContent #mobileGenerate').click();await page.locator('#generationReceipt').waitFor({state:'visible',timeout:15000});assert.equal(await page.locator('#projectName').inputValue(),'Browser assembly test');assert.equal(await page.locator('#partCount').textContent(),'3');assert.equal(await page.locator('#sheet').evaluate(e=>e.open),false);assert.equal(calls,1);assert.deepEqual(errors,[]);
 await page.reload();assert.equal(await page.locator('#projectName').inputValue(),'Browser assembly test');await page.locator('#dock [data-sheet=assistant]').click();await page.locator('#sheetContent #prompt').fill('Make me a cup');await page.locator('#sheetContent #mobileGenerate').click();await page.locator('#generationReceipt').waitFor({state:'visible',timeout:10000});assert.equal(await page.locator('#projectName').inputValue(),'Coffee cup');assert.equal(await page.locator('#partCount').textContent(),'1');assert.match(await page.locator('#generationReceipt').textContent(),/Local CAD/);assert.equal(calls,1);assert.deepEqual(errors,[]);await page.reload();assert.equal(await page.locator('#projectName').inputValue(),'Coffee cup');
 console.log('Mobile-size browser: Generate -> validated 3-part assembly -> workspace -> persistence passed (mock AI).');
}finally{await browser?.close();server.kill()}
