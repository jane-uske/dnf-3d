// Measure actual posed weapon and forearm samples (including listener)
// in the speaker's camera cone. Only the test harness reads the rigs.
import {openGame} from './test.mjs'
import {npcs} from './src/valley.js'
import assert from 'node:assert/strict'
const tag=process.argv[2]||'pole'
const {page,browser,errors,shot}=await openGame()
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(()=>{
  app.click('start');app.click('begin');app.frozen=true;app.p.main=47;app.p.clock=10.27;app.b.units=[]
 })
 const result=await page.evaluate(({npcs,full})=>{
  const {b,team,lens,view}=app,{a,w}=b,cam=view.camera
  const original=cam.aspect,cache=new Map(),raw={},ob={k:0,id:0,j:0}
  const tmp=cam.position.clone(),delta=tmp.clone(),eye=tmp.clone()
  function measure(target,other){
   let id=target.def.look??target.def.k+100
   const x0=target.point(2,0,.098,.088)
   let min=Infinity,kind=''
   for(let r of [target,other]){
    if(!r.node.visible)continue
    const def=r.def
    let pts=cache.get(def.geo)
    if(!pts){
     const {position,paint}=def.geo.attributes
     pts=Array.from({length:32},()=>[])
     for(let k=0;k<position.count;k++){
      const bone=paint.getW(k)
      if(k%4===1&&[5,6,8,9,21,22].includes(bone))pts[bone].push([position.getX(k),position.getY(k),position.getZ(k)])
     }
     // Tall pole shafts have their defining vertices at the ends. Test
     // points down each long edge, including the middle of the spear.
     const indices=def.geo.index.array
     for(let k=0;k<indices.length;k++){
      let a=indices[k],b=indices[k%3===2?k-2:k+1],bone=paint.getW(a)
      if(a>b||![5,6,8,9,21,22].includes(bone))continue
      let x=position.getX(a),y=position.getY(a),z=position.getZ(a)
      let dx=position.getX(b)-x,dy=position.getY(b)-y,dz=position.getZ(b)-z
      let len=dx*dx+dy*dy+dz*dz
      if(len<.0081)continue
      let segments=Math.ceil(Math.sqrt(len)/.028)
      for(let l=1;l<segments;l++)pts[bone].push([x+dx*l/segments,y+dy*l/segments,z+dz*l/segments])
     }
     cache.set(def.geo,pts)
    }
    r.node.updateMatrix()
    const inv=r.node.matrix.clone().invert()
    eye.copy(x0).applyMatrix4(inv)
    delta.copy(cam.position).applyMatrix4(inv).sub(eye)
    const distance=delta.length()
    delta.normalize()
    for(let bone of [5,6,8,9,21,22]){
     if(!pts[bone].length)continue
     const m=r.mats[bone].elements
     for(let [x,y,z] of pts[bone]){
      const X=m[12]+m[0]*x+m[4]*y+m[8]*z-eye.x
      const Y=m[13]+m[1]*x+m[5]*y+m[9]*z-eye.y
      const Z=m[14]+m[2]*x+m[6]*y+m[10]*z-eye.z
      const depth=X*delta.x+Y*delta.y+Z*delta.z
      if(depth<.012||depth>distance-.07)continue
      const radial=(X*X+Y*Y+Z*Z-depth*depth)/(1-depth/distance)**2
      if(radial<min){min=radial;kind=(r===target?'own':'other')+':'+bone}
     }
    }
   }
   const margin=Math.sqrt(min)
   const row=raw[id]??={count:0,worst:5,inner:0,edge:0,kinds:{}}
   row.count++
   if(margin<row.worst){
    row.worst=margin
    row.at={...ob,kind}
   }
   if(margin<.069){
    row.edge++;row.kinds[kind]=(row.kinds[kind]||0)+1
    if(margin<.049)row.inner++
   }
  }
  window.testAngle=({k,id,j,theta,d,time,ratio,rank,side},render=false)=>{
   const n=npcs.find(e=>e.look===id),r=team.npc.find(e=>e.def.look===id)
   const x=n.x+d*Math.sin(theta),z=n.z+d*Math.cos(theta)
   if(render){app.close();b.warp(x,z,theta+Math.PI);lens.snap(theta);app.tm=time;app.draw(0,0)}
   a.x=x;a.z=z
   w.push(a,.36)
   if(Math.hypot(a.x-x,a.z-z)>.03)return
   a.y=w.field(x,z);a.yaw=theta+Math.PI
   app.p.k=k;app.p.equip[0].tier=rank
   cam.aspect=ratio;cam.updateProjectionMatrix()
   lens.yaw=theta+side*.89;lens.converse(b,n)
   app.modal='talk';app.data={o:n,q:{lines:['问','@我得赶在天黑前出发。','我去给你拿一张邮票，你在这里等我。']},line:j}
   const v=intonation(lens,app,time)
   if(!lens.near)return
   team.paint(b,time,.015,cam,false,n,v)
   if(render){
    app.draw(0,0)
    return
   }
   Object.assign(ob,{k,id,j,theta,d,time,ratio,rank,side})
   measure(j===1?team.rig:r,j===1?r:team.rig)
  }
  for(let [k,rank] of [[3,4],[3,0],[0,1],[1,0],[2,2],[0,4]]){
   app.p.k=k;app.p.equip[0].tier=rank;app.close();app.draw(0,0)
   for(let n of npcs){
    if(!full&&![0,3,4,7,10,11,12,13,17].includes(n.look))continue
    for(let ratio of full?[.463,1,1.778,2.21]:[.463,1.778])for(let side of [-1,1])for(let j of [1,2])for(let d of [1.2,1.619,2.215,2.658])for(let s=0;s<(full?12:5);s++){
     const theta=n.yaw+.714*s
     testAngle({k,id:n.look,rank,j,theta,d,ratio,side,time:(.42+.537*s)%3.5})
    }
   }
  }
  for(let side of [-1,1])for(let i=0;i<44;i++) {
   app.p.k=0;app.p.equip[0].tier=1
   testAngle({k:0,id:10,j:2,rank:1,theta:-1.291,d:1.246,ratio:16/9,side,time:i*.183})
  }
  cam.aspect=original;cam.updateProjectionMatrix()
  return raw
 },{npcs,full:!!process.env.FULL})
 console.log(Object.values(result).reduce((n,row)=>n+row.count,0),'posed projection checks')
 for(let [id,row] of Object.entries(result)){
  const msg=id+' '+row.count+' min '+row.worst.toFixed(3)
  if(row.edge){
   console.log(msg,'edge',row.edge,'inner',row.inner,JSON.stringify(row.at),row.kinds)
   await page.evaluate(a=>testAngle(a,true),row.at)
   await shot(tag+'-worst-'+id)
  }else console.log(msg)
 }
 if(!process.env.AUDIT)assert(Object.values(result).every(r=>!r.inner))
 assert.deepEqual(errors,[])
}finally{await browser.close()}

