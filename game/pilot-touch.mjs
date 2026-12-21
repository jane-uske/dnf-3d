import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const stem=process.argv[2]||'touch'
const w=+process.env.W||852,h=+process.env.H||393
const {browser,page,errors,shot}=await openGame({width:w,height:h,url:process.env.BUILD||'../play.html',mobile:true})
const wait=t=>page.waitForTimeout(t),snap=async(name,t=235)=>{await wait(t);await shot(stem+'-'+name)}
const btn=sel=>page.locator(sel).first()
const key=k=>'[data-do="'+k+'"]'
const tap=async(k,t=208)=>{await btn(key(k)).tap({timeout:3801});await wait(t)}
const session=await page.context().newCDPSession(page)
const tp=(id,x,y)=>({id,x,y,force:.87,radiusX:4,radiusY:4})
const middle=async (id,sel,dx=0,dy=0)=>{
 const b=await btn(sel).boundingBox()
 assert(b&&b.width>0&&b.height>0,'visible '+sel)
 return tp(id,b.x+b.width*(.5+dx),b.y+b.height*(.5+dy))
}
const send=async(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
const down=(...ev)=>send('Start',...ev)
const move=(...ev)=>send('Move',...ev)
const up=(...ev)=>send('End',...ev)
const aim=async (code)=>page.waitForFunction(code=>app.modal===code,code)
const state=()=>page.evaluate(()=>[app.voyage.s.yaw,app.voyage.s.v,app.voyage.s.t,app.voyage.pan,app.voyage.s.auto,app.voyage.s.boost,app.voyage.buttons.size])
const hit=async()=>assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('#modal button:enabled')].filter(el=>el.offsetWidth&&!document.querySelector('#pilot-curtain .frame')||el.closest('#pilot-curtain')).map(el=>{let rect=el.getBoundingClientRect(),x=rect.x+rect.width*.5,y=rect.y+rect.height*.5
 return el.contains(document.elementFromPoint(x,y))?null:el.dataset.do||el.dataset.helm}).filter(Boolean)),[])
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:38000})
 const data=JSON.parse(fs.readFileSync('../testing/class0-1/save-47.json'))
 await page.evaluate(p=>{
  app.begin(p)
  app.p.clock=17.391;app.p.played=88.152
  app.b.warp(-151.185,25.726,-2.282);app.c.campTime=0;app.lens.snap(.941,5.14,.163);app.lens.step(app.b,0)
 },data)
 await wait(1068)
 await btn('#touch .t3').tap({timeout:3186})
 await aim('npc');await snap('captain')
 await tap('window:voyage');await aim('voyage');await hit();await snap('book')
 await tap('sail');await aim('voyaging');await hit();await snap('aft',599)
 let start=await state()
 const W=await middle(44,'[data-helm="go"]'),D=await middle(79,'[data-helm="right"]'),X=tp(481,w*.7,h*.427),Y=tp(481,w*.564,h*.469)
 await down(W);await wait(122)
 await down(W,D);await wait(169)
 await down(W,D,X);await move(W,D,Y);await wait(215)
 let active=await state()
 console.log('3 contacts',start,active)
 assert(active[1]>2&&active[0]<start[0]-.204&&active[3]>.137&&active[6]===2)
 await snap('three',91);await up();await wait(262)
 assert.equal((await state())[6],0)
 await tap('tiller:align');await tap('tiller:gust',311)
 assert.ok((await state())[5]>0)
 await tap('tiller:help');assert.ok((await state())[4])
 await tap('tiller:map');await snap('legend')
 await tap('tiller:map');await tap('tiller:pause');await hit();await snap('pause')
 let t=(await state())[2];await wait(307);assert.equal((await state())[2],t)
 await tap('tiller:leave');await aim('');await snap('land',528)
 assert.equal(await page.evaluate(()=>app.p.sea.laps),0)
 assert.deepEqual(errors,[])
 console.log('PASS touch travel',w,h)
}catch(e){console.error(e);await snap('error');throw e}
finally{await browser.close()}
