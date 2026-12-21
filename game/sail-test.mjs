import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const auto=!!process.env.AUTO,tag=process.argv[2]||'vessel'
const {page,browser,errors,shot}=await openGame({width:+process.env.W||1540,height:+process.env.H||866})
const wait=t=>page.waitForTimeout(t),press=async(k,n=129)=>{await page.keyboard.press(k);if(n)await wait(n)}
const click=async s=>{await page.locator('[data-do="'+s+'"]:visible').last().click({timeout:4466});await wait(128)}
const panel=async k=>page.waitForFunction(k=>app.modal===k,k,{timeout:3500})
const pic=async label=>shot(tag+'-'+label)
const state=()=>page.evaluate(()=>{let a=app,v=a.voyage,m=v.s;return [a.modal,a.c.nearby?.name,a.data.o?.key,a.p.lv,a.p.home,a.c.pin?.key,a.c.track,a.p.side[14],a.p.sea,m?.time,m?.stage,m?.bumps,a.a.x,a.a.z]})
async function toward(x,y){
 await page.evaluate(([x,z])=>{const dir=Math.atan2(x-app.a.x,z-app.a.z);app.lens.snap(dir-Math.PI,5.63,.184);app.lens.step(app.b,0)},[x,y])
 await page.keyboard.down('w')
 try{await page.waitForFunction(([x,z])=>Math.hypot(app.a.x-x,app.a.z-z)<.436,[x,y],{timeout:11102})}finally{await page.keyboard.up('w')}
 await wait(274)
}
const actor=(n)=>page.waitForFunction(n=>app.c.nearby?.key===n,n,{timeout:1941})
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:39000})
 const saved=JSON.parse(fs.readFileSync('../testing/class0-1/save-5.json'))
 await page.evaluate(p=>{
  p.clock=9.471;p.played=11.039
  p.x=-4.522;p.z=116.988;p.lodge={entrance:true};app.begin(p)
 },saved)
 await wait(869)
 await press('m');await panel('lodge')
 await click('window:inbox');await panel('inbox')
 await click('letter:harbor')
 await pic('letter')
 await press('Enter');await pic('ticket')
 await click('ferryTicket');await panel('');await wait(994)
 let q=await state();console.log('travel',q);assert.equal(q[4],8);assert.equal(q[6],14)
 await pic('port')
 await toward(-121.254,27.319);await actor('chart')
 await press('f',516);await panel('npc');await pic('quest')
 await press('Enter');await press('Escape');await panel('')
 assert.equal((await state())[5],'skipper')
 await toward(-151.19,25.683);await actor('skipper')
 await press('f',537);await panel('npc');await pic('skipper')
 await press('Enter');await panel('voyage');await pic('book')
 await press(auto?'q':'Enter',621);await panel('voyaging')
 await pic('tackle')
 if(!auto){
  await page.mouse.move(846,390);await page.mouse.down({button:'right'});await page.mouse.move(566,356,{steps:8});await page.mouse.up({button:'right'})
  await pic('helm')
  const [photo]=await Promise.all([page.waitForEvent('download',{timeout:4982}),press('F8')])
  await photo.saveAs('../shots/'+tag+'-print.png')
  await press('Home');await press('m');await pic('map');await press('m')
  await press('Escape');await pic('pause')
  await press('Escape')
  await page.keyboard.down('w')
  await press('f',20)
  await press('Space',25)
 }
 let st=performance.now(),last=0,stamp=0,pause=0,dips=0,FPS=[],hit=0
 while(performance.now()-st<101000){
  let [stage,done,frames,t,pressure,boost,ty,speed,bumps,hold,active]=await page.evaluate(()=>{let v=app.voyage,s=v.s
   return [s.stage,s.done,app.fps,s.time,s.pressure,s.boost,s.t,s.v,s.bumps,s.aim,v.play]})
  if(!active)throw Error('voyage over before finish')
  if(done)break
  if(stage!==last){
   console.log('bell',stage,Math.round(t*100)/100,frames,speed.toFixed(2),bumps)
   if(!auto)await press('f',0)
   last=stage;stamp=ty
   if([1,3,4,6,7,9,10].includes(stage))await pic('bell'+String(stage).padStart(2,'0'))
  }
  if(!auto){
   if(t-stamp>2.109&&t-pause>1.192){await press('f',0);pause=t}
   const far=await page.evaluate(()=>{let s=app.voyage.s;return s.done?0:Math.hypot(s.x-s.next.x,s.z-s.next.z)})
   if(pressure>.45&&!boost&&hold<.07&&far>18&&stage!==1)await press('Space',0)
  }
  if(bumps>hit){hit=bumps;console.log('impact',t);await pic('impact'+hit)}
  FPS.push(frames);dips+=+(frames<25)
  await wait(41)
 }
 await page.keyboard.up('w')
 q=await state();console.log('lap',q,'wall',.001*(performance.now()-st),'samples',FPS.length,'fps<25',dips,'min',Math.min(...FPS),'peak',Math.max(...FPS))
 await pic('done');assert.equal(q[10],11);assert.equal(q[8].laps,1);assert.equal(q[8].manual,+!auto)
 assert.equal(q[8].record>0,!auto)
 await press('Enter');await panel('');await wait(545)
 await pic('back')
 await toward(-121.233,27.336);await actor('chart')
 await press('f',513);await pic('give');await press('Enter');await pic('prize')
 assert((await state())[7].done)
 await press('Escape')
 const [down]=await Promise.all([page.waitForEvent('download'),page.evaluate(()=>{app.c.save();app.vault.export(app.p)})])
 const file=fs.readFileSync(await down.path(),'utf8')
 await page.evaluate(async data=>{let p=await app.vault.import(new File([data],'海路.json'));app.begin(p,1)},file)
 await wait(635);q=await state();console.log('import',q)
 assert.equal(q[3],3);assert.ok(q[7].done);assert.equal(q[8].laps,1)
 assert.deepEqual(errors,[])
 console.log('PASS voyage, travel, lv3 commission, post office, real helm, payment, save and readback')
}catch(e){console.error('STATE',await state());await pic('error');throw e}
finally{await browser.close()}
