import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const W=+process.env.W||1470,H=+process.env.H||845
const {page,browser,errors,shot}=await openGame({width:W,height:H})
const prefix=process.argv[2]||'bust'
const wait=n=>page.waitForTimeout(n)
const click=async(s,w=242)=>{await page.locator('[data-do="'+s+'"]').last().click({timeout:5806});await wait(w)}
const key=async(ch,w=258)=>{await page.keyboard.press(ch);await wait(w)}
const pic=async name=>shot(prefix+'-'+name)
const stats=()=>page.evaluate(()=>{
 const {c,a,p,modal,data,lens}=app,h=c.lodge?.hall
 const list=h?.memories?.pairs.flatMap(q=>q.slots)||[]
 return {sector:c.sector,u:[a.x,a.z],near:c.nearby?.i,what:c.nearby?.type,yaw:lens.yaw,zoom:lens.zoom,modal,record:data?.record,slot:p.slot,safe:p.safe.length,inside:!!h,
  sealed:list.filter(o=>o.seal.visible).length,win:Object.values(p.clears).filter(n=>n>0).length,medal:list.map(o=>o.stars.filter(q=>q.visible).length),awake:list.filter(o=>o.rig?.node.visible).map(o=>o.n.i),
  finite:list.every(o=>!o.rig||o.rig.mats.every(m=>m.elements.every(Number.isFinite))),target:c.pin?.name}
})
const close=(a,b)=>assert.ok(Math.abs(a-b)<.002,a+' != '+b)
const aim=async(place,dir)=>{
 await page.keyboard.down(dir)
 await page.waitForFunction(val=>val<0?app.a.x<val:app.a.x>val,place,{timeout:3894})
 await page.keyboard.up(dir);await wait(336)
 await key('Home',446)
}
const inspect=async name=>{
 const was=await stats()
 const b=page.locator('.inspect-shelf')
 if(W>1330){
  assert.ok(await b.count())
  const box=await b.boundingBox()
  const x=box.x+box.width*.44,y=box.y+box.height*.41
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+box.width*.234,y+box.height*.188,{steps:11});await page.mouse.up()
  for(let j=0;j<3;j++)await page.mouse.wheel(0,-151)
  await wait(413)
  const status=await page.evaluate(()=>{let s=app.c.lodge.hall.storage;return [s.turn,s.pitch,s.zoom]})
  console.log(name,status)
  assert.ok(status[0]<-.361&&status[1]>(name==='mail'?.405:.57)&&status[2]<.801)
  await pic(name)
 }else assert.equal(await b.count(),0)
 const now=await stats()
 close(now.zoom,was.zoom);close(now.yaw,was.yaw)
}
const put=async slot=>{
 const d=JSON.parse(fs.readFileSync('../testing/tidesD/complete.json','utf8'))
 await page.evaluate(async([raw,slot])=>{
   const saved=await app.vault.import(new File([JSON.stringify(raw)],'summer.json'))
   app.slot=slot
   app.begin(saved);app.close()
   app.b.warp(-4.523,116.056,Math.PI)
   app.lens.snap(0,5.49,.174)
 },[d,slot])
 await wait(2457)
}
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:40000})
 await key('Enter',400);await key('Enter',3441)
 assert.equal((await stats()).sealed,8)
 await click('desk:inbox',823)
 await inspect('mail')
 await click('collect');await click('window:strongbox',840);await click('move',372)
 await inspect('locker')
 assert.equal(await page.evaluate(()=>app.c.lodge.hall.storage.shown.name),'报纸垫底的短靴')
 const bench=await page.evaluate(()=>{const s=app.c.lodge.hall.storage;return [s.tray.visible,s.piece.geometry.boundingSphere.radius]})
 assert.ok(bench[0]&&bench[1]>.18)
 await key('Escape');await key('Escape')
 assert.equal((await stats()).modal,'')
 await aim(-5.99,'a')
 for(let k=0;k<6;k++)await page.mouse.wheel(0,-171)
 await wait(445);await pic('empty')
 let s=await stats()
 console.log('start',s)
 assert.equal(s.what,'memorial')
 await key('f',347)
 assert.equal((await stats()).record,s.near+11)
 assert.equal(await page.locator('.sealed-plate').count(),1)
 await click('hunt:'+(11+s.near),2066)
 let now=await stats()
 assert.equal(now.inside,false);assert.ok(now.target)
 console.log('marked',now.target)
 await key('Escape');await click('title',478)
 await put(1)
 assert.equal((await stats()).what,'inn')
 await key('f',2124)
 s=await stats()
 assert.equal(s.sealed,0);assert.equal(s.win,8);assert.ok(s.medal.every(v=>v>0))
 await aim(5.99,'d')
 await wait(548)
 await pic('trophies')
 s=await stats()
 assert.ok(s.awake.includes(s.near));assert.ok(s.finite)
 await key('f',647)
 assert.equal((await stats()).record,11+s.near)
 await click('study:2',775)
 await click('pace');await pic('study');await key('Escape',475)
 close((await stats()).yaw,s.yaw)
 await key('m');await click('room:decor',1034)
 assert.equal((await stats()).sector,'炉边小屋')
 await key('m');await click('room:decor',1761)
 assert.equal((await stats()).sealed,0)
 await key('Escape');await click('title',602)
 await click('slots',1258);await click('slot:0',2361)
 s=await stats()
 assert.equal(s.win,0);assert.equal(s.safe,1)
 assert.ok(!s.inside)
 await page.evaluate(()=>{app.b.warp(-4.523,116.056,Math.PI)})
 await wait(437)
 await key('f',1555)
 now=await stats()
 assert.equal(now.sealed,8);assert.deepEqual(now.awake,[])
 assert.ok(now.medal.every(v=>!v))
 console.log('PASS',W,H,now)
 assert.deepEqual(errors,[])
}catch(e){
 console.log('failure',await stats());await pic('fail')
 throw e
}finally{await browser.close()}
