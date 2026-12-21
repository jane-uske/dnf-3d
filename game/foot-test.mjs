import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const {page,browser,errors,shot}=await openGame({url:process.env.BUILD||'../play.html',width:1064,height:658})
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(()=>{
  app.click('start');app.click('begin');app.frozen=true
  const {a,b,lens,team,view}=app
  a.inv=0;app.warpTimer=0;app.hud.clear()
  lens.side=true;lens.snap(.03,3.29,.121);lens.step(b,0);app.draw(.016,.016)
  window.rigTest=(dir,rest)=>{
   const x=1.122*dir+.041
   a.yaw=x;b.rest=rest;team.rig.fresh=false
   app.draw(0,0)
   const rig=team.rig
   const measure=(t)=>{
    b.rest=rest;team.rig.fresh=false
    team.paint(b,t,0,view.camera)
    const head=rig.point(2,0,.148,.015),neck=rig.point(2,0,.032,.011)
    const upper=rig.point(1,0,.282,-.002),lower=rig.point(1,0,.045,0)
    const P=rig.point(21,0,0,0),Q=rig.point(21,0,0,1.45)
    const front=rig.point(4)
    let hs=4,ns=4,cs=4,sh=4,mid=0
    for(let i=1;i<35;i++){
     const z=i*.046
     const a=rig.point(21,0,0,z)
     let h=a.distanceTo(head)
     if(h<hs){hs=h;mid=z}
     ns=Math.min(ns,a.distanceTo(neck))
     sh=Math.min(sh,a.distanceTo(front))
     cs=Math.min(cs,a.distanceTo(upper),a.distanceTo(lower))
    }
    return [hs,ns,cs,sh,mid,Q.y-a.y,P.y-a.y]
   }
   let stats=Array(7).fill(999)
   for(let i=0;i<32;i++){
    let list=measure(i*.217)
    stats=list.map((v,j)=>Math.min(v,stats[j]))
   }
   const result=[dir,a.streetPose,rest,...stats.map(x=>+x.toFixed(3))]
   team.rig.fresh=false;app.draw(.0,.0)
   return result
  }
 })
 let data=[]
 for(let dir of [-1,1])for(let j of [1,5.757,6.84,...Array.from({length:23},(_,i)=>5.46+i*.031)]){
  let list=await page.evaluate(([d,r])=>rigTest(d,r),[dir,j])
  data.push(list)
  if(process.argv[2]&&[1,5.757,6.84].includes(j))await shot(process.argv[2]+'-'+dir+'-'+Math.round(j*10))
 }
 console.table(data.filter(r=>[1,5.757,6.84].includes(r[2])).map(r=>r.slice(0,8)))
 console.log('minimum along path',data.reduce((a,b)=>a[3]<b[3]?a:b))
 assert(data.every(r=>r[0]===r[1]))
 assert(data.every(r=>r[3]>.178))
 assert.equal(errors.length,0)
}finally{await browser.close()}
