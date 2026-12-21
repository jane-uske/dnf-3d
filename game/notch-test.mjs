// A pre-won bout for the persistence and gesture tests. against.mjs
// separately plays out the duel with the ordinary realtime keyboard.
import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const tag=process.argv[2]||'whittle'
const {page,browser,errors,shot}=await openGame({width:390,height:844,mobile:true,seed:6341})
const p=JSON.parse(fs.readFileSync('../testing/pilgrimage/save-12.json','utf8'))
const act=q=>page.locator('[data-do="'+q+'"]').first().tap({timeout:3928})
const where=()=>page.evaluate(()=>app.modal)
const hit=k=>page.keyboard.press(k),rest=ms=>page.waitForTimeout(ms)
const read=()=>page.evaluate(()=>[!!app.p.notched,app.world.finds[9].cut.visible,!!app.vault.read(app.slot).notched])
const touch=async(down,y=.31,end=false)=>{
 const {x,top,w,h}=await page.evaluate(()=>{
  const b=app.loupe.canvas.getBoundingClientRect()
  return {x:b.x,top:b.y,w:b.width,h:b.height}
 })
 await cdp.send('Input.dispatchTouchEvent',{type:down?'touchStart':end?'touchEnd':'touchMove',touchPoints:end?[]:[{x:x+w*.524,y:top+h*y,id:11,radiusX:6,radiusY:6,force:.71}]})
}
const cdp=await page.context().newCDPSession(page)
const count=()=>page.evaluate(()=>app.loupe.engraving.cursor)
const saved=[true,true,true],fresh=[false,false,false]
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:55000})
 await page.evaluate(p=>{
  app.settings.touch=true;app.apply()
  app.begin(p);app.c.b.units.length=0
  app.open('log',{tab:4})
 },p)
 await act('sketch:9')
 assert.equal(await page.locator('[data-do=carve]').count(),0)
 await hit('Escape')
 await page.evaluate(()=>{
  const p=app.p
  p.after={bouts:1,duels:1,medals:1,races:0,wins:0,fast:0,swift:33.76}
  p.name='西桥边上迟到七年的信'
  app.c.save()
 })
 await act('sketch:9')
 await rest(264);await shot(tag+'-book')
 await act('carve');await rest(934)
 await shot(tag+'-ready')
 await touch(true)
 await touch(false,.461)
 await rest(347)
 assert(await count()>.23&&await count()<.91)
 await shape()
 await shot(tag+'-half')
 // Release, but close the page before the stroke reaches the end.
 await touch(false,0,true)
 await hit('Escape')
 assert.deepEqual(await read(),fresh)
 assert.equal(await where(),'read')
 await act('carve');await rest(916)
 assert.equal(await count(),0)
 await touch(true)
 for(let i=1;i<=7;i++){await touch(false,.311+.044*i);await rest(73)}
 await touch(false,0,true);await rest(2983)
 assert.deepEqual(await read(),saved)
 await shape()
 await shot(tag+'-even')
 const download=page.waitForEvent('download',{timeout:5000})
 await page.evaluate(()=>app.vault.export(app.vault.read(app.slot)))
 const copy=await download
 const json=JSON.parse(fs.readFileSync(await copy.path(),'utf8'))
 assert.equal(json.file.notched,true)
 await act('close')
 assert.equal(await where(),'read')
 await act('examine');await act('lookAt:2');await rest(763)
 assert((await page.locator('.rubbed b').innerText()).includes('新刻痕'))
 await shot(tag+'-finished')
 await act('read');await hit('Escape')
 await page.evaluate(p=>{app.begin(p,1);app.close()},p)
 assert.deepEqual(await read(),fresh)
 await page.evaluate(async json=>{
  const p=await app.vault.import(new File([JSON.stringify(json)],'again.json'))
  app.begin(p,2);app.close();app.open('log',{tab:4})
 },json)
 assert.deepEqual(await read(),saved)
 assert(await page.evaluate(async json=>{
  delete json.file.after
  try{await app.vault.import(new File([JSON.stringify(json)],'bad.json'));return false}catch{return true}
 },json))
 await act('sketch:9');await act('carve')
 for(const [width,height] of [[712,890],[720,1080],[320,580],[686,765],[1352,696],[844,390],[1440,900]]){
  await page.setViewportSize({width,height});await rest(239)
  await shape()
 }
 await hit('Escape')
 assert.deepEqual(await read(),saved)
 assert.deepEqual(errors,[])
 console.log('PASS touch, half-cut cancel, re-entry, blade mark, transfer, validation, 8 viewports')
}finally{await browser.close()}
async function shape(){
 const test=await page.evaluate(()=>{
  const rect=q=>document.querySelector(q).getBoundingClientRect()
  const v=rect('.frame'),last=rect('.cut-text p:last-child'),buttons=rect('.actions')
  return [innerWidth,innerHeight,v.left,v.top,innerHeight-v.bottom,innerWidth-v.right,buttons.top-last.bottom].map(Math.round)
 })
 console.log(test.join(' '))
 assert(Math.min(...test)>0)
}
