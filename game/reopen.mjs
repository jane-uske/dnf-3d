// Black-box release smoke test. Direct file navigation, no test hooks, no server.
// Run with: node offline.mjs path/to/release.html
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const target=process.argv[2]||'../../outputs/归风战记.html'
const executablePath=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'
const started=Date.now()
const browser=await chromium.launch({executablePath,headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader']})
const context=await browser.newContext({viewport:{width:+process.env.W||1600,height:+process.env.H||900},offline:true,acceptDownloads:true})
const page=await context.newPage()
const errors=[],outbound=[],stem=process.env.STEM||'offline'
fs.mkdirSync('../shots',{recursive:true})
page.on('pageerror',e=>{errors.push(e);console.error(e.stack)})
page.on('request',q=>{if(/^https?:/.test(q.url()))outbound.push(q.url())})
page.on('console',c=>{if(c.type()==='error'){errors.push(c.text());console.error(c.text())}})
const wait=t=>page.waitForTimeout(t),keys=page.keyboard
const command=k=>page.locator('[data-do="'+k+'"]').first()

const click=async k=>{await command(k).click({timeout:6000});await wait(362)}
const shot=async k=>{await page.screenshot({path:'../shots/'+stem+'-end-'+k+'.png'})}
try{
 await page.goto(pathToFileURL(target).href)
 await page.waitForFunction(()=>window.ready)
 const src=process.argv[3]||'../testing/path1/complete.json',original=JSON.parse(fs.readFileSync(src)).file
 await click('slots')
 const source=page.waitForEvent('filechooser')
 await click('import:0');await (await source).setFiles(src);await wait(483)
 await shot('import');await click('slot:0');await wait(1412);await shot('load')
 await page.reload();await page.waitForFunction(()=>window.ready);await click('start');await wait(546)
 await keys.press('b');await wait(442);await shot('gear');await keys.press('Escape')
 await keys.press('p');await wait(442);await shot('journal');await click('window:ending');await wait(963);await shot('story')
 await keys.press('Escape');await wait(245)
 for(let i=0;i<4&&!await command('export').isVisible();i++){await keys.press('Escape');await wait(257)}
 const downloaded=page.waitForEvent('download');await click('export')
 const data=JSON.parse(fs.readFileSync(await (await downloaded).path())).file
 for(let k of ['main','job','lv','k','name','kills','gold','ore','peak','side','clears','bests','skill','equip','bag'])assert.deepEqual(data[k],original[k],k)
 assert.deepEqual(outbound,[]);assert.deepEqual(errors,[])
 console.log('PASS offline restore full clear from exported keyboard playthrough, reload, journal, ending and export',data.name,data.job,data.lv,data.kills)
}catch(e){console.log(e);await shot('error');process.exitCode=1}finally{await browser.close()}
