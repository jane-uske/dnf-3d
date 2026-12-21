import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {browser,page,errors,shot}=await openGame({url:process.env.BUILD||'../play.html',width:1440,height:838})
const prefix=process.argv[2]||'weave'
const wait=t=>page.waitForTimeout(t)
const btn=k=>page.locator('[data-do="'+k+'"]').first()
const click=async(k,t=150)=>{await btn(k).click({timeout:3500});await wait(t)}
const snap=async(name,t=360)=>{await wait(t);await shot(prefix+'-'+name)}
const result=(k)=>k===4?JSON.parse(fs.readFileSync('../testing/class4-1/save-47.json','utf8')):JSON.parse(fs.readFileSync('../testing/path'+[1,3,2,4][k]+'/complete.json','utf8')).file
try{
 await page.waitForFunction(()=>window.ready&&window.app)
 await click('start',460)
 await click('atelier')
 await click('bolt:0:5');await click('bolt:1:5');await snap('silver')
 await click('bolt:2:4');await snap('locked')
 assert.equal(await btn('wear').isDisabled(),true)
 await page.keyboard.press('Enter')
 assert.equal(await page.evaluate(()=>app.modal),'wardrobe')
 await click('bolt:2:0');await click('face:0');await click('wear')
 await snap('creation')
 assert.deepEqual(await page.evaluate(()=>app.p.weave),[5,5,0])
 await click('class:1');await click('class:0')
 await click('try:2',425);await snap('trial',265)
 await page.keyboard.press('Escape');await wait(331)
 await click('begin',875)
 await page.keyboard.press('b')
 await snap('bag')
 await click('atelier')
 await click('bolt:0:7')
 await click('close')
 assert.deepEqual(await page.evaluate(()=>app.p.weave),[5,5,0])
 await click('atelier');await click('bolt:0:3')
 await click('bolt:1:4');await click('wear')
 assert.deepEqual(await page.evaluate(()=>app.p.weave),[3,4,0])
 await page.reload();await page.waitForFunction(()=>window.ready&&window.app)
 await click('start',625)
 assert.deepEqual(await page.evaluate(()=>app.p.weave),[3,4,0])
 const same=await page.evaluate(()=>app.p.weave)
 console.log('Creator, cancel, re-equip, reload PASS',same)
 for(let k=0;k<5;k++){
  const file=result(k)
  await page.evaluate(p=>app.begin(p),file)
  await wait(287)
  await page.keyboard.press('b');await wait(200);await click('atelier')
  await click('bolt:0:'+([6,2,7,3,4][k]))
  await click('bolt:1:'+([6,3,5,1,5][k]))
  if(k===0)for(let i=1;i<=5;i++){
   await click('bolt:2:'+i)
   await snap('item'+i,230)
  }
  const piece=[4,2,3,5,4][k]
  await click('bolt:2:'+piece);await click('wear')
  await page.keyboard.press('Escape')
  await wait(263)
  const screen=async (back,move=0)=>page.evaluate(([back,move])=>{
   app.frozen=true;app.close();app.toast.style.opacity=0
   let a=app.a,b=app.b
   b.warp(1.68,115.034,back?Math.PI-.157:-.261)
   app.lens.snap(0,3.41,.113);app.lens.step(b,0)
   a.walk=move?1:0;a.stride=1.343;a.run=move===1?1:0;a.walkDir=a.yaw;a.air=move===2?.695:0
   a.poseId=move===0?1:0;a.poseBlend=1
   app.draw(0,0)
   document.querySelector('#overlay').hidden=document.querySelector('#interface').hidden=true
  },[back,move])
  const crop=async label=>{await page.screenshot({path:'../shots/'+prefix+'-k'+k+'-'+label+'.png',clip:{x:415,y:40,width:610,height:768}})}
  await screen(false);await crop('0front')
  await screen(true);await crop('1back')
  await screen(true,1);await crop('2run')
  await screen(true,2);await crop('3air')
  const validation=await page.evaluate(()=>{
   app.frozen=false
   document.querySelector('#overlay').hidden=document.querySelector('#interface').hidden=false
   let r=app.team.rig
   const ids=Array.from(new Set(Array.from(r.def.geo.attributes.sheet.array).filter((_,i)=>i%4===3)))
   return [app.modal,app.p.k,app.p.weave,app.vault.read(app.slot).weave,ids,r.main.uniforms.weaveHair.value.toArray()]
  })
  console.log('equipped',validation)
  assert.equal(validation[2][2],piece)
  assert.deepEqual(validation[2],validation[3])
 }
 assert.deepEqual(errors,[])
 console.log('PASS all classes, graphics, clothing and saves')
}finally{await browser.close()}
