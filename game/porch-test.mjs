import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {page,browser,errors}=await openGame({width:1184,height:687})
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(p=>{
  app.frozen=true;app.begin(p);app.p.main=42
  app.b.warp(.17,119.88,1);app.c.update(.012,{move:false,dir:1,yaw:1})
 },JSON.parse(fs.readFileSync('../testing/class0-1/save-43.json')))
 const data=await page.evaluate(()=>{
  const {team,lens,b,a,c}=app,{w}=b,cam=lens.camera
  const npc=team.npc.find(r=>r.def.look===0),guest=team.npc.find(r=>r.def.look===16)
  const n=c.pin,q=c.quest
  if(n.key!=='lia')throw Error('wrong quest')
  let report={start:0,close:0,wide:0,fallback:0,min:.91,margin:1,hidden:0,edge:0,occluded:0,eyes:0,skin:0,invalid:0}
  const head=r=>r.point(2,0,.102,.076)
  function check(o){
   const {k,ratio,d,theta,side}=o
   const x=n.x+d*Math.sin(theta),z=n.z+d*Math.cos(theta)
   a.x=x;a.z=z;w.push(a,.332)
   if(Math.hypot(a.x-x,a.z-z)>.007)return
   a.y=w.field(x,z);a.yaw=theta+Math.PI
   if(!w.sight(a,n))return
   cam.aspect=ratio;cam.updateProjectionMatrix()
   lens.yaw=theta+.831*side;lens.converse(b,n)
   app.data={o:n,q,line:0};app.modal='talk'
   report.start++
   for(let j of [0,3,4,5]){
    app.data.line=j
    const voice=intonation(lens,app,.648)
    if(!voice.witness||voice.cen!==(j===3||j===5))throw Error('missing character')
    const single=voice.single,focus=voice.cen?guest:npc
    team.paint(b,3.16+theta,.017,cam,false,n,voice)
    if(!focus.node.visible)report.hidden++
    if(!voice.near){
     report.wide++
     if(j>0)report.fallback++
    }else report.close++
    const pts=[]

    for(let r of [team.rig,npc,guest]){
     if(!voice.near&&!r.node.visible)report.hidden++
     if((voice.near&&r!==focus)||!r.node.visible)continue
     const eye=head(r),v=eye.clone().project(cam)
     if(![v.x,v.y,v.z].every(Number.isFinite))report.invalid++
     const x=cam.position
     if(w.ray(eye.x,eye.y,eye.z,x.x,x.y,x.z,.018)<.987){
      report.occluded++
      report.wall??={...o,j,id:r.def.look}
     }
     const p=1-Math.abs(v.x)
     if(p<report.margin){report.margin=p;report.right={...o,j,id:r.def.look}}
     if(p<.102||v.y>.87||v.y<-.338)report.edge++
     if(!voice.near){
      for(let m of pts){
       let v0=Math.abs(v.x-m.x)*ratio
       if(v0<report.min){report.min=v0;report.worst={...o,j,id:r.def.look,pts:pts.map(p=>[p.x,p.y]),curr:[v.x,v.y],zoom:cam.zoom,witness:voice.witness,hero:[a.x,a.z],npc:[n.x,n.z]}}
       if(v0<.113)report.eyes++
      }
      pts.push(v)
     }
    }
    if(single&&voice.cen&&(npc.node.visible||team.rig.node.visible))report.skin++
   }
  }
  for(let k=0;k<5;k++){
   app.p.k=k;app.close();app.draw(.014,.016)
   for(let ratio of [.413,.633,1,1.32,1.778,2.257])for(let d of [.686,.936,1.352,1.98,2.553,3.022,3.49])for(let side of [-1,1])for(let j=0;j<29;j++)check({k,ratio,d,side,theta:j*.2166})
  }
  return report
 })
 console.log(JSON.stringify(data))
 assert.deepEqual(errors,[])
 for(let k of ['invalid','hidden','eyes','skin','edge','occluded'])assert.equal(data[k],0,k)
}finally{await browser.close()}
