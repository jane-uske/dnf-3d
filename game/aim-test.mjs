import assert from 'node:assert/strict'
import {openGame} from './test.mjs'
import fs from 'node:fs'
const prefix=process.argv[2]||'line'
const {page,errors,browser}=await openGame({width:1162,height:684})
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:35000})
 const near=!!process.env.CLOSE
 const samples=await page.evaluate(({p,near})=>{
  app.frozen=true;app.begin(p);app.close();app.warpTimer=0
  const d=window.enter(app.c,0,0)
  const {a,b,lens,team}=app
  b.units.length=0;d.active=false;d.w.locked=null
  const data=[]
  b.fire=(kind,q)=>{
   if(kind==='swing'&&q.impact&&!q.h.aim&&q.impact.data){
    const v=q.impact
    q.h.aim={x:v.x,y:v.y+v.air+Math.min(1.62,v.data.scale*.835),z:v.z}
   }
  }
  app.p.skill[1]=1
  for(let action of ['dash',-1,0,1]){
   for(let range of (action==='dash'?near?[.81,1.286,2.019,2.84,3.489]:[4.614,5.31,6.039,8.25]:near?[.665,.857,1.05,1.231]:[1.44,2.31,3.65,8.91])){
    for(let theta of [0,1.27,-2.66])for(let mob of [0,2,6,7]){
     team.clear();b.units.length=0;b.warp(0,-25.52,theta)
     a.cd.fill(0);a.air=0;a.inv=0;b.combat=1.1;app.p.mp=app.p.stat.mp
     const x=range*Math.sin(theta),z=a.z+range*Math.cos(theta)
     const u=b.spawn(mob,6,x,z,{display:true,arena:true,mult:81,yaw:theta-Math.PI})
     team.rig.fresh=false
     b.press(action,theta)
     let prev=0
     for(let i=0;i<180;i++){
      if(action==='dash'&&i===12)b.press(-1)
      if(action===-1&&i%40===0&&i)b.press(-1)
      const dt=b.step(1/120,{yaw:theta,dir:theta,move:false,hold:false})
      const r=team.rig
      r.node.position.set(a.x,a.y+a.air,a.z)
      r.node.rotation.y=a.yaw
      team.paint(b,100+i/120,dt,lens.camera,true)
      if(!a.act){prev=0;continue}
      let m=a.act
      if(!m.next){prev=0;continue}
      if(m.next===prev)continue
      prev=m.next
      const h=m.hits[m.next-1]
      if(!h.aim)continue
      const bone=h.clip==='shoot2'?22:21
      const muzzle=r.point(bone,0,.085,.368+.024*app.p.equip[0].tier)
      const axis=muzzle.clone().sub(r.point(bone,0,.085,0)).normalize()
      const target=muzzle.clone().copy(h.aim).sub(muzzle)
      data.push({clip:h.clip,range,theta,mob,distance:Math.hypot(u.x-a.x,u.z-a.z),forward:axis.dot(target),error:axis.angleTo(target)*180/Math.PI,miss:axis.cross(target).length()})
     }
    }
   }
  }
  return data
 },{p:JSON.parse(fs.readFileSync('../testing/class2-1/save-5.json')),near})
 const arcs=new Set(samples.map(q=>q.clip))
 for(let name of arcs){
  const pack=samples.filter(q=>q.clip===name),bad=pack.filter(q=>q.forward<0||q.error>2)
  console.log(prefix,name,pack.length,'miss >2 degrees',bad.length,'max',Math.max(...pack.map(x=>x.error)).toFixed(5))
  if(!process.env.BASELINE)assert(!bad.length,name+' aiming '+JSON.stringify(bad[0]))
 }
 fs.writeFileSync('../'+prefix+'-line.json',JSON.stringify(samples))
 assert(arcs.size>=5&&samples.length>=500)
 assert.deepEqual(errors,[])
}finally{await browser.close()}

