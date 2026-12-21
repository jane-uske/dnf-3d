// Test persistence after a full browser close. No pre-existing user data.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {spawnSync} from 'node:child_process'
// Publicly readable filenames and lengths only. Generate pink noise in a new
// directory, never ask for the player's music or default browser profile.
const samples=[
 ["character_stage_ds.ogg",0],
 ["character_stage.ogg",145.12],
 ["characterSelectStage_new.ogg",0],
 ["characterSelectStage.ogg",139.53],
 ["draconian_tower_boss.ogg",80],
 ["draconian_tower.ogg",107.59],
 ["elven_guard_old.ogg",84.85],
 ["elven_guard.ogg",141.07],
 ["forest_town.ogg",87.25],
 ["forest01_new.ogg",92.44],
 ["forest01_old.ogg",0],
 ["forest02_old.ogg",0],
 ["forest02.ogg",63.98],
 ["gate_new.ogg",0],
 ["gate_old.ogg",68],
 ["gate.ogg",0],
 ["grakkarak_new_boss.ogg",84.01],
 ["grakkarak_new.ogg",95.11],
 ["gran_seria.ogg",68.82],
 ["hall_of_doll_boss.ogg",90.7],
 ["hall_of_doll.ogg",99.63],
 ["hendon_cityhall.ogg",98.82],
 ["hendonmyre_new.ogg",0],
 ["hendonmyre_old.ogg",76.8],
 ["hendonmyre.ogg",211.48],
 ["intro.ogg",104.85],
 ["mirkwood_boss.ogg",80.52],
 ["mirkwood.ogg",92.92],
 ["sera_shop.ogg",54.85],
 ["seria_gate.ogg",133.37],
 ["skycastle_boss.ogg",56.64],
 ["skycastle.ogg",78.32],
 ["tutorial.ogg",66.46],
 ["westcoast_new.ogg",0],
 ["westcoast_old.ogg",35.56],
 ["westcoast.ogg",177.58]
]
const ff=process.env.FFMPEG||'ffmpeg'
const parent=path.resolve('../proof/wake')
fs.mkdirSync(parent,{recursive:true})
fs.mkdirSync('../shots',{recursive:true})
const root=fs.mkdtempSync(path.join(parent,'long-test-'))
const music=path.join(root,'Music')
fs.mkdirSync(music)
let size=0
for(const [i,[name,seconds]] of samples.entries()){
 const out=path.join(music,name)
 if(!seconds)fs.writeFileSync(out,'0')
 else{
  const noise='anoisesrc=d='+seconds+':a=0.005:c=pink:r=44100:s='+((i+1)*57)
  const p=spawnSync(ff,['-nostdin','-loglevel','error','-f','lavfi','-i',noise,'-ac','2','-c:a','libvorbis','-threads','1','-q:a','8','-map_metadata','-1',out],{windowsHide:true})
  assert.equal(p.status,0,String(p.error||p.stderr))
 }
 size+=fs.statSync(out).size
}
console.log('Synthesized long test library',size,'bytes')
assert.equal(fs.readdirSync(music).length,36)
const target=pathToFileURL(path.resolve(process.argv[2]||'dist/归风战记.html')).href
const profile=fs.mkdtempSync(path.resolve('../proof/wake/cold-'))
const executablePath=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'
console.log('Isolated profile',path.basename(profile))
for(let step=0;step<2;step++){
 const context=await chromium.launchPersistentContext(profile,{executablePath,headless:true,offline:true,viewport:{width:1130,height:690},args:['--enable-webgl','--enable-unsafe-swiftshader','--mute-audio']})
 const page=context.pages()[0]||await context.newPage(),errors=[],outbound=[]
 page.setDefaultTimeout(40000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',r=>{if(/^https?:/.test(r.url()))outbound.push(r.url())})
 const press=key=>page.locator('[data-do="'+key+'"]').first().click()
 const marker=async value=>page.locator('.sound-booth [data-playing]').filter({hasText:value}).waitFor({state:'visible'})
 try{
  await page.goto(target)
  await page.waitForFunction(()=>window.ready,null,{timeout:120000})
  assert.equal(await page.evaluate(()=>!!window.app),false)
  console.log(step,await page.locator('#tape-count').textContent())
  if(!step){
   const box=page.waitForEvent('filechooser')
   await press('connectMedia')
   await(await box).setFiles(root)
   await page.locator('.desk-status').filter({hasText:'已匹配 26 项'}).waitFor()
   await marker(/本地.*intro\.ogg/)
   const summary=await page.locator('.desk-status').innerText()
   console.log(summary)
   assert(!/本次游戏/.test(summary))
   await page.locator('select[data-track="inn"]').selectOption({label:'seria_gate.ogg'})
   await page.locator('.desk-status').filter({hasText:'已换用'}).waitFor()
   await page.locator('.sound-ledger footer [data-do="shelfExit"]').click()
  }else{
   await page.locator('#tape-count').filter({hasText:'已接入 26 项'}).waitFor()
   await press('connectMedia')
   for(const [key,file] of [['inn','seria_gate.ogg'],['path0','mirkwood.ogg'],['lord0','mirkwood_boss.ogg'],['title','intro.ogg']]){
    await press('listen:'+key)
    await marker(new RegExp('本地.*'+file))
    console.log('After relaunch, decoded',key,file)
   }
   await page.screenshot({path:'../shots/wake-cold.png'})
  }
  assert.deepEqual(errors,[])
  assert.deepEqual(outbound,[])
 }finally{await context.close()}
}
console.log('PASS cold restart, directory not selected again')
