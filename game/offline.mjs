// Black-box release smoke test. Direct file navigation, no test hooks, no server.
// Run with: node offline.mjs path/to/release.html
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const target=process.argv[2]||'../../outputs/归风战记-幽林来信.html'
const executablePath=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'
const started=Date.now()
const browser=await chromium.launch({executablePath,headless:true,args:[...(process.env.GPU_RENDER?['--enable-gpu','--use-angle=d3d11']:[]),'--enable-webgl','--enable-unsafe-swiftshader']})
const context=await browser.newContext({viewport:{width:+process.env.W||1600,height:+process.env.H||900},offline:true,acceptDownloads:true})
const page=await context.newPage()
const errors=[],outbound=[],stem=process.env.STEM||'offline'
fs.mkdirSync('../shots',{recursive:true})
page.on('pageerror',e=>{errors.push(e);console.error(e.stack)})
page.on('request',q=>{if(/^https?:/.test(q.url()))outbound.push(q.url())})
page.on('console',c=>{if(c.type()==='error'){errors.push(c.text());console.error(c.text())}})
page.setDefaultTimeout(95500)
const wait=t=>page.waitForTimeout(t),keys=page.keyboard
const command=k=>page.locator('[data-do="'+k+'"]').first()
const log=(s)=>console.log(Math.round((Date.now()-started)/100)/10+'s',s)
const click=async k=>{log('click '+k);await command(k).click({timeout:75000});await wait(360)}
const snap=async n=>{log('image '+n);return page.screenshot({timeout:90000,path:'../shots/'+stem+'-'+n+'.png'})}
const press=async k=>{await keys.press(k);await wait(349)}
const hero=()=>page.locator('#id-box .id-card').innerText()
try{
 await page.goto(pathToFileURL(target).href)
 await page.waitForFunction(()=>window.ready,null,{timeout:142000})
 assert(!await page.evaluate(()=>window.app||window.enter||window.stats))
 console.log(browser.version(),'offline boot',Date.now()-started,'ms')
 await wait(882);await snap('title')
 if(await command('playTheme').count()){
  await click('playTheme')
  await page.locator('#title-music').filter({hasText:/原曲.*intro\.ogg/i}).waitFor()
  await click('connectMedia')
  const music=await page.locator('[data-playing]').last().innerText()
  assert.match(music,/原曲.*intro\.ogg/i)
  log(music)
  await click('mediaTab:4');await click('artPick:hostSheet')
  await snap('folio')
  await click('artPick:tauBadge')
  await click('listen:lord0')
  await page.locator('.sound-ledger [data-playing]').filter({hasText:/原曲.*mirkwood_boss\.ogg/i}).waitFor()
  await snap('boss-preview')
  await click('shelfExit')
  await page.locator('#title-music').filter({hasText:/原曲.*intro\.ogg/i}).waitFor()
 }
 await click('login')
 await page.waitForSelector('.slot-card')
 await snap('slots')
 await click('slot:0')
 await wait(715)
 await snap('creator')
 for(const i of [1,3,4,2]){
  await click('class:'+i);await wait(630)
  await snap('role'+i)
 }
 await page.locator('#nick').fill('晚风的回信')
 await click('arrival');await wait(1542)
 assert((await hero()).includes('晚风的回信'));await snap('first')
 assert.equal(await page.evaluate(()=>document.pointerLockElement===null),true)
 await page.locator('#prompt').filter({hasText:/洛笺|赛丽亚/}).waitFor({timeout:19000})
 await press('f')
 await snap('talk')
 for(let i=0;i<8&&await command('next').count();i++){
  if(await command('reply:1').count())await click('reply:1')
  else await press('f')
 }
 if(await command('reply:1').count()){await click('reply:1');await press('f')}
 for(const op of ['desk:strongbox','desk:inbox','desk:leave']){
  const rect=await command(op).boundingBox()
  const el=await page.evaluate(({x,y,width,height})=>document.elementFromPoint(x+width/2,y+height/2)?.closest('[data-do]')?.dataset.do,rect)
  assert.equal(el,op)
  await click(op)
  if(!op.endsWith('leave')){
   await page.locator('#modal .scrim').waitFor()
   await press('Escape')
   await page.locator('#modal .scrim').waitFor({state:'hidden'})
  }
 }
 await page.locator('#track-text').filter({hasText:/铁卢|林纳斯/}).waitFor()
 await snap('village')
 await press('b');await snap('gear');await press('Escape')
 await press('m');await snap('map');await press('Escape')
 await press('Escape')
 await click('archive')
 await page.locator('.sound-ledger').waitFor()
 await press('Escape')
 await page.locator('.pause-frame').waitFor()
 await snap('pause')
 await click('save')
 const exported=page.waitForEvent('download')
 await click('export')
 const download=await exported
 let backup=fs.readFileSync(await download.path())
 let data=JSON.parse(backup.toString())
 assert(data.format==='WINDWARD'&&data.file.main===1&&data.file.k===2&&data.file.chapter===2)
 await click('title');await click('login')
 let file=page.waitForEvent('filechooser')
 await click('import:1')
 await (await file).setFiles({name:'backup.json',mimeType:'application/json',buffer:backup})
 await wait(519);await snap('profiles')
 assert.equal(await page.locator('.slot-card').filter({hasText:'晚风的回信'}).count(),2)
 await click('slot:1')
 await page.reload();await page.waitForFunction(()=>window.ready,null,{timeout:142000})
 await click('start');await wait(618)
 await page.locator('#track-text').filter({hasText:/铁卢|林纳斯/}).waitFor()
 assert((await hero()).includes('晚风的回信'))
 await press('v');await snap('flank');await press('v')
 assert.deepEqual(outbound,[]);assert.deepEqual(errors,[])
 console.log('PASS offline, name, creation, dialogue, inventory, map, export, import, reload, side camera; no network requests.')
}catch(e){
 console.error(String(e).slice(0,1360));await snap('error').catch(()=>{});process.exitCode=1
}finally{await context.close();await browser.close()}

