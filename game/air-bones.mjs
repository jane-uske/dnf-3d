import fs from 'node:fs'
import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const tag=process.argv[2]||'airbones'
const {page,browser,errors}=await openGame({url:process.env.BUILD||'../play.html',width:1420,height:800})
let all=[]
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:52000})
 await page.evaluate(()=>{app.run=()=>{}})
 for(let k of [0,1,2,3,4]){
  const p=JSON.parse(fs.readFileSync('../testing/class'+k+'-1/save-5.json'))
  const data=await page.evaluate(({p,k,full})=>{
   const A=app
   A.begin(p);A.close();A.warpTimer=0
   const {b,a,lens,view,team}=A,cam=view.camera,rig=team.rig
   const old=b.fire
   b.fire=()=>{}
   const rows=[]
   for(let hz of (full?[60,120,144]:[120]))
   for(let id of (full?[0,2]:[0]))
   for(let mob of (full?[0,2,6]:[0]))
   for(let after of (full?[0,107,191]:[0]))
   for(let d of (full?k===2||k===3?[2.374,6.198,10.2]:[1.11,2.27,3.183]:[k===2||k===3?4.73:2.711])){
    const input={move:false,hold:false,dir:Math.PI,yaw:Math.PI}
    const run=[k,hz,id,mob,after,d]
    const cstep=1/hz
    A.fx.clear();team.clear();b.warp(0,142.53,Math.PI)
    a.cd.fill(0);a.inv=0;a.ready=1;a.airHit=false
    a.chain=a.norm=0;b.units=[];b.boxes=[];b.combat=4.3
    b.p.skill[2]=1;b.p.mp=b.p.stat.mp
    rig.fresh=false
    lens.side=false;lens.snap(0,5.67,.174)
    const u=b.spawn(mob,4,a.x,a.z-d,{yaw:0,display:true,mult:81})
    let jumped=false,delay=0,last=null,nHits=0
    const M=n=>Math.round(n*1000)/1000
    const tick=()=>{
     const dt=b.step(cstep,input);A.tm+=dt
     lens.step(b,cstep)
     team.paint(b,A.tm,dt,cam,true)
     if(a.loft&&!jumped){b.press('jump');jumped=true}
     if(a.volley){delay+=cstep*1000;input.hold=delay>after}
     const m=a.act
     if(!m?.flight||m===last||!m.hit)return
     // The first frame of hit stop sets the exact key pose for motion.
     if(dt>0)return
     last=m
     nHits++
     const i=m.idx,target=team.actors.get(u)
     const origin=u.y+u.air,center=rig.point(0)
     center.set(u.x,origin+u.data.scale*.847,u.z)
     const hero=rig.point(1,0,.276,0)
     const head=target?.point(2,0,.124,0)
     const nodes=[]
     if(k===0)for(let j=0;j<=36;j++)nodes.push(rig.point(21,0,.081,.264+j*.03))
     if(k===1)for(let y of [0,-.07])for(let z of [-.061,.048,.166])nodes.push(rig.point(i===1?15:12,0,y,z))
     if(k===2)nodes.push(rig.point(i===1?22:21,0,.085,.368))
     if(k===3)nodes.push(rig.point(21,0,0,.92))
     if(k===4)nodes.push(rig.point(23,0,0,.693))
     const project=v=>v.clone().project(cam)
     const s=project(hero),t=project(center)
     const aim=nodes.sort((x,y)=>x.distanceTo(center)-y.distanceTo(center))[0]
     const v=aim.clone().sub(center)
     let gap=Infinity
     for(let node of nodes){
      const vx=node.x-u.x,vz=node.z-u.z,vy=node.y-origin
      gap=Math.min(gap,Math.hypot(vx,vz,Math.max(0,.236-vy,vy-u.data.scale*1.644)))
     }
     const hip=target?.point(0)
     const r={run,i,rear:M(lens.airView),air:M(a.air),height:M(u.air),pitch:M(Math.atan2(center.y-a.y-a.air-1.013,Math.max(.965,Math.hypot(a.x-u.x,a.z-u.z)))),
       diff:[v.x,v.y,v.z].map(M),distance:M(v.length()),gap:M(gap),radius:u.radius,
       shoe:[12,15].map(j=>M(rig.point(j).y-a.y)),
       head:M(head?.distanceTo(aim)||0),hip:M(hip?.distanceTo(aim)||0),screen:[s.x,s.y,t.x,t.y].map(M),dx:M(Math.abs(s.x-t.x))}
     rows.push(r)
    }
    for(let j=0;j<Math.ceil(.15*hz);j++)tick()
    b.press(id)
    for(let j=0;j<Math.ceil(2.35*hz)&&nHits<3;j++)tick()
    if(nHits<3)rows.push({run,nHits,skip:true})
   }
   b.fire=old
   return rows
  },{p,k,full:!!process.env.FULL})
  all.push(...data)
 }
 assert.deepEqual(errors,[])
 fs.writeFileSync('../'+tag+'.json',JSON.stringify(all))
 if(!process.env.FULL)for(let r of all)console.log([r.run[0],r.i,r.pitch,'off '+r.diff,r.distance,r.gap,r.head,r.hip,r.dx].join(' '))
 else{
  let misses=all.filter(r=>r.skip)
  console.log('samples',all.length,'incomplete',misses.length,misses[0])
  for(let k of [0,1,2,3,4])for(let i of [0,1,2]){
   let s=all.filter(r=>r.i===i&&r.run[0]===k)
   console.log([k,i,s.length,...[0,1,2].map(j=>s.map(row=>row.diff[j]).sort((a,b)=>a-b)[Math.floor(s.length*.5)]),...['gap','distance','head','dx'].map(key=>[.1,.5,.9].map(q=>s.map(r=>r[key]).sort((a,b)=>a-b)[Math.floor(q*s.length)]).join(' '))].join(' | '))
  }
 }
}finally{await browser.close()}

