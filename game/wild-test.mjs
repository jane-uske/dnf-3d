import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const {page,browser,errors}=await openGame()
try{
 await page.waitForFunction(()=>window.ready)
 let log=await page.evaluate(()=>{
  app.frozen=true;app.click('start');app.click('begin')
  const {b,team,view}=app
  b.units=[];b.warp(-13,84,3.14)
  let runs=[]
  for(let id of [0,1,4,2,8,7,11,15,14,17,0,5,6,4,3,9,10,12,13,16,17,3]){
   team.clear()
   b.units=[];b.spawn(id,8,-13,80,{display:true,arena:true,yaw:0})
   const u=b.units[0];u.seed=.08
   app.draw(0,0)
   const r=team.actors.get(u),{position,paint}=r.def.geo.attributes
   const ear=[[],[]],temp=r.pos[0].clone()
   for(let i=0;i<position.count;i++){
    let bone=paint.getW(i)
    if(bone===28||bone===29)ear[bone-28].push(temp.clone().fromBufferAttribute(position,i))
   }
   let sawBlink=0,sawWince=0,sawOpen=0,worst=[],samples=0
   let check=(label,i,t)=>{
    team.paint(b,t,0,view.camera)
    const e=r.main.uniforms.expression.value
    const a=r.def.wild
    if(!a&&e.lengthSq()>0)throw Error('pooled stale expression id='+id)
    if(a&&label==='idle'&&e.x>.99)sawBlink++
    if(a&&label==='idle'&&!e.x)sawOpen++
    if(a&&label==='hurt'&&e.x>.99&&e.y>.99)sawWince++
    if(r.mats.some(m=>m.elements.some(x=>!Number.isFinite(x))))throw Error('rig '+id)
    samples++
    if(id<2){
     const elbow=r.mats[7].clone().invert().multiply(r.mats[29])
     for(let v of ear[1]){
      const {x,y,z}=temp.copy(v).applyMatrix4(elbow)
      const y0=(y+.049)/.827-.018
      if(y0<-.105||y0>.115)continue
      const radius=y0<-.068?.143:y0<.035?.138-(y0+.068)*.339:y0<.101?.104-(y0-.035)*.749:.054*(.115-y0)/.014
      const gap=Math.hypot(x,z)-radius*.827
      if(!worst[label]||worst[label][0]>gap)worst[label]=[gap,i,v.toArray(),{x,y,z}]
     }
    }
   }
   for(let i=0;i<=240;i++)check('idle',i,i/34)
   for(let i=0;i<=60;i++){u.walk=1;u.stride=i/60*2*Math.PI;check('walk',i,i/24)}
   u.walk=0
   for(let i=0;i<=36;i++){u.hurt=(1-i/36)*.22;u.air=Math.sin(i/36*Math.PI)*2;check('hurt',i,i/30)}
   u.hurt=0;u.air=0
   windUp(b,u)
   for(let i=0;i<=60;i++){u.act.t=u.act.duration*i/60;check('attack',i,i/40)}
   if(r.def.wild&&(!sawBlink||!sawOpen||!sawWince))throw Error('expression '+id+' '+[sawBlink,sawOpen,sawWince])
   runs.push({id,gaps:Object.fromEntries(Object.entries(worst)),samples})
  }
  return runs
 })
 console.log(log.length,log.reduce((a,b)=>a+b.samples,0),'pose checks')
 for(let item of log.slice(0,2))console.log(item.id,JSON.stringify(item.gaps,(_,v)=>typeof v==='number'?+v.toFixed(4):v))
 if(process.env.GAPS)for(let item of log.slice(0,2))for(let [,v] of Object.entries(item.gaps))assert(v[0]>-.003)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
