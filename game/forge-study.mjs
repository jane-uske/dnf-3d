import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
let label=process.argv[2]||'forge'
const {page,browser,errors}=await openGame({width:1392,height:812})
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(p=>{
  app.begin(p.file||p);app.frozen=true
  app.open('forge',{o:{look:1,name:'铁卢'}})
  const f=app.stage.workshop;window.shop=f
  window.fitOne=(i,k,slot,tier,job=0)=>{
   const p=app.p
   p.k=k;p.job=job
   const e=p.equip[slot]||{...p.equip[0],id:612+slot,slot,plus:0}
   p.equip[slot]=e;e.tier=tier
   app.data.o.look=i;app.data.id=e.id
   f.select(app,f.canvas)
  }
 },JSON.parse(fs.readFileSync('../testing/class0-1/save-43.json')))
 const results=await page.evaluate(()=>{
  const f=shop
  const targets=[],maxArr=[0,0,0],worst=[]
  let samples=0
  const test=(i,k,slot,tier,job)=>{
   fitOne(i,k,slot,tier,job)
   let h=f.item.def.contact
   if(h<.965||h>1.396||!Number.isFinite(h))throw Error('height '+[i,k,slot,tier,h])
   const evalPose=age=>{
    samples++;f.age=age
    f.pose(2.41+age)
    let r=f.worker,z=i===8?.374:.344
    let a=r.point(21,0,-.2505,z),l=r.point(22),g=r.point(21)
    let b=r.point(9,0,-.066,.006)
    let m=r.point(6,0,-.066,.006)
    const dist=(x,y)=>Math.hypot(x.x-y.x,x.y-y.y,x.z-y.z)
    let score=age===.487?dist(a,{x:-.111,y:h,z:.608}):Math.max(0,.96-a.y)
    const err=[score,dist(l,{x:.304,y:1.134,z:.342}),Math.max(dist(b,l),dist(m,g))]
    for(let n=0;n<3;n++){
     if(!Number.isFinite(err[n]))throw Error('invalid')
     if(err[n]>maxArr[n]){maxArr[n]=err[n];worst[n]={i,k,slot,tier,job,h,age}}
    }
   }
   for(let j=0;j<=60;j++)evalPose(j/48)
   evalPose(.487)
   if(job===0&&i===1)targets.push([slot?'e'+slot:'w'+k,tier,+h.toFixed(3)])
  }
  for(let i of [1,8,12])for(let tier=0;tier<5;tier++){
   for(let k=0;k<5;k++)for(let job=0;job<3;job++)test(i,k,0,tier,job)
   for(let slot=1;slot<5;slot++)test(i,0,slot,tier,0)
  }
  return {samples,maxArr,worst,targets}
 })
 console.log(JSON.stringify(results))
 const selections=[[1,0,0,0,.014],[1,0,0,1,.294],[1,0,0,4,.487],[1,0,0,4,.616],[8,2,0,3,.092],[12,3,0,0,2],[8,1,0,4,.032],[12,2,1,4,.314],[1,0,2,2,.204],[8,0,3,3,.047],[12,0,4,4,2],[1,0,0,0,.497]]
 const files=await page.evaluate(s=>s.map(([i,k,slot,tier,t,angle])=>{
  fitOne(i,k,slot,tier)
  const f=shop
  f.age=t;f.success=true;f.acc=.041
  if(angle!==undefined)f.angle=angle
  f.paint(0,1.16);return f.canvas.toDataURL('image/png').split(',')[1]
 }),selections)
 for(let j=0;j<files.length;j++)fs.writeFileSync('../shots/'+label+'-'+String(j).padStart(2,'0')+'.png',Buffer.from(files[j],'base64'))
 assert.deepEqual(errors,[])
 assert.ok(results.maxArr[0]<.0024)
 assert.ok(results.maxArr[1]<.0024)
 assert.ok(results.maxArr[2]<.0024)
}finally{await browser.close()}
