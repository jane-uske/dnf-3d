// Black-box check of browser media selection in the distributed HTML.
// Only locally synthesized Vorbis tones are used. No access to game internals.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {prepare} from './wake-tones.mjs'
const root=prepare()
const target=pathToFileURL(path.resolve(process.argv[2]||'dist/归风战记.html')).href
const executablePath=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'
const browser=await chromium.launch({executablePath,headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader']})
const context=await browser.newContext({viewport:{width:1280,height:752},offline:true})
const page=await context.newPage(),errors=[],outbound=[]
fs.mkdirSync('../shots',{recursive:true})
page.setDefaultTimeout(75000)
page.on('pageerror',e=>errors.push(e.message))
page.on('request',r=>{if(/^https?:/.test(r.url()))outbound.push(r.url())})
const button=key=>page.locator('[data-do="'+key+'"]').first()
const press=key=>button(key).click()
const marker=async value=>page.locator('.sound-booth [data-playing]').filter({hasText:value}).waitFor({state:'visible'})
const screen=async tag=>page.screenshot({path:'../shots/wake-release-'+tag+'.png'})
const boot=async()=>{
 await page.waitForFunction(()=>window.ready,null,{timeout:140000})
 assert.equal(await page.evaluate(()=>!!window.app),false)
 await button('connectMedia').waitFor({state:'visible'})
}
try{
 await page.goto(target)
 await boot()
 const box=page.waitForEvent('filechooser')
 await press('connectMedia')
 const picker=await box
 assert.equal(await picker.element().getAttribute('webkitdirectory'),'')
 await picker.setFiles(root)
 await page.locator('.desk-status').filter({hasText:'已匹配 26 项'}).waitFor()
 await marker(/本地.*intro\.ogg/)
 console.log(await page.locator('.desk-status').innerText())
 await screen('linked')
 await press('mediaTab:3')
 for(const [value,n] of [['used',22],['spare',6],['bad',8]])assert.equal(await page.locator('.import-row.'+value).count(),n)
 await screen('list')
 await press('mediaTab:0')
 await press('listen:lord0')
 await marker(/本地.*mirkwood_boss\.ogg/)
 await screen('audition')
 await press('listen:lord0')
 await marker(/本地.*intro\.ogg/)
 await page.locator('select[data-track="inn"]').selectOption({label:'seria_gate.ogg'})
 await page.locator('.desk-status').filter({hasText:'已换用'}).waitFor()
 await press('listen:inn');await marker(/本地.*seria_gate\.ogg/)
 await press('switchAudio');await marker('内置')
 await press('switchAudio');await marker(/本地.*intro\.ogg/)
 await page.locator('.sound-ledger footer [data-do="shelfExit"]').click()
 console.log('Title, boss, custom inn and built-in audio switch OK')
 await page.reload()
 await boot()
 await page.locator('#tape-count').filter({hasText:'已接入 26 项'}).waitFor()
 await press('connectMedia')
 await press('listen:inn');await marker(/本地.*seria_gate\.ogg/)
 await press('eraseMedia:inn')
 await page.locator('.desk-status').filter({hasText:'已还原'}).waitFor()
 await page.locator('.sound-ledger footer [data-do="shelfExit"]').click()
 await page.locator('#tape-count').filter({hasText:'已接入 25 项'}).waitFor()
 assert.deepEqual(errors,[])
 assert.deepEqual(outbound,[])
 console.log('PASS offline release import, listen, remap, switch, reload, remove, no outbound requests')
}finally{await browser.close()}
