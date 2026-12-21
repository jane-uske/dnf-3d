// Stress the live chase camera during running, cornering, jumping and panning.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {openGame} from './test.mjs'
const slug=process.argv[2]||'movement'
const {page,browser,errors,shot}=await openGame({width:1440,height:810})
try{
 await page.waitForFunction(()=>window.ready&&window.app)
 const p=JSON.parse(fs.readFileSync('../testing/path6/complete.json')).file
 const start=async zone=>page.evaluate(([p,zone])=>{
  app.frozen=true;p.clock=14.1
  app.begin(p,0)
  const c=app.c,b=c.b,party=b.party
  party.spec.local=zone!==3
  const pos=[[0,123,.53],[.3,104,-1.65],[0,0,.019],[5,93,.12],[36,19,-1.249]][zone]
  if(zone===2)enter(c,0,0)
  b.warp(pos[0],pos[1],pos[2]-Math.PI)
  party.regroup()
  app.warpTimer=0;app.fx.clear()
  app.lens.snap(pos[2],5.676,.232)
 },[p,zone])
 let rows=[]
 for(let zone=0;zone<5;zone++){
  await start(zone)
  const metrics=await page.evaluate(zone=>{
   const l=app.lens,b=app.b,a=b.a,p=b.party,cam=l.camera,vec=l.focus.clone()
   const step=1/120,keys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']
   let sample={zone,total:0,cut:0,air:0,edge1:0,edge2:0,feet1:0,feet2:0,peak:0,worst:0,dist:0},count=0
   for(let n=0;n<2392&&!app.modal;n++){
    const t=n*step,u=p.a
    if(n%195===12&&p.local)p.down('Slash')
    if(n%260===137&&p.local)p.down('ShiftRight')
    if(n%179===97)b.press('jump')
    if(n%330===211)b.press('dash',l.yaw+Math.PI)
    l.side=t>8&&t<13
    if(n%154===0){p.padKeys.clear();if(p.local)p.down(keys[Math.floor(n/154)%4])}
    if(t>3&&t<5||t>13&&t<16)l.orbit(3.3,0)
    const dir=l.yaw+Math.PI+Math.cos(t*1.497)*1.638
    app.simulate(step,{move:true,dir,yaw:dir,sprint:true,hold:zone===3})
    if(n%2)continue
    sample.total++
    const dist=Math.hypot(a.x-u.x,a.z-u.z)
    sample.dist+=dist;sample.peak=Math.max(sample.peak,dist)
    if(l.cut>.5)sample.cut++
    if(a.air+u.air>.32)sample.air++
    let issue=false
    for(let [i,h] of [[1,a],[2,u]]){
     const check=y=>{
      const v=vec.set(h.x,h.y+h.air+y,h.z).project(cam)
      return Math.abs(v.x)>.896||v.y<-.72||v.y>.816||v.z>1
     }
     if(check(.934)){issue=true;sample['edge'+i]++}
     if(check(0)||check(1.85))sample['feet'+i]++
    }
    count=issue?count+1:0;sample.worst=Math.max(sample.worst,count)
   }
   sample.peak=sample.peak.toFixed(2);sample.dist=(sample.dist/sample.total).toFixed(2)
   app.draw(1/60,1/60)
   return sample
  },zone)
  rows.push(metrics);await shot(slug+zone)
 }
 console.table(rows)
 assert.deepEqual(errors,[])
 if(process.env.CHECK)assert(rows.every(r=>r.worst<19&&r.edge1<10&&r.edge2<32))
}finally{await browser.close()}
