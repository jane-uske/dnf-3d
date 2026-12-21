// Survey every collectible from radial approaches using live, fully built world geometry.
// For each marker, require space for the interaction prop and at least one
// path from beyond the activation radius with line of sight and walking clearance.
import {openGame} from './test.mjs'
import {markers,contacts} from './src/places.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const wide=!!process.env.WIDE
const {browser,page,errors}=await openGame({url:process.env.BUILD||'../play.html',width:880,height:544})
try{
 await page.waitForFunction(()=>window.ready)
 const report=await page.evaluate(({targets,file,wide})=>{
  app.begin(file);app.frozen=true
  const {w,nav}=app.c
  const gap=(a,q)=>{
   const dx=a.x-q.x,dz=a.z-q.z
   if(!q.w)return Math.hypot(dx,dz)-q.r
   const h=Math.abs(q.cos*dx-q.sin*dz)-q.w,v=Math.abs(q.sin*dx+q.cos*dz)-q.d
   return Math.max(h,v)
  }
  const clearance=a=>w.local(a.x,a.z).map(q=>({x:q.x,z:q.z,h:q.h,r:q.r,gap:gap(a,q)})).sort((i,j)=>i.gap-j.gap)
  const anchors=targets.map(o=>{
   const {x,z,i,name,type}=o
   const list=clearance(o)
   // Ray-test the visible target, excluding the solid base of that same
   // lantern, letterbox, noticeboard or coach. Keep it solid for movement.
   const self=['stone','coach','yard','mail'].includes(type)?w.local(x,z).filter(q=>!q.person&&Math.hypot(q.x-x,q.z-z)<(type==='coach'?.667:.025)):[]
   for(let q of self)q.person=true
   const failed=[],stalls=[]
   const target={x,z,y:w.field(x,z)+.42}
   let near=0,visible=0,walks=0,worst=0,samples=0,faces=0
   for(let k=0;k<(wide?48:24);k++){
    const t=k*Math.PI/(wide?24:12)
    const at=d=>({x:x+d*Math.cos(t),z:z+d*Math.sin(t)})
    const a=at(2.09)
    if(!nav.blocked(a.x,a.z,.34)){
     near++
     if(w.sight(a,o))visible++
     if(w.ray(a.x,w.field(a.x,a.z)+1.632,a.z,x,target.y,z,.04)>.986)faces++
    }
    for(let d of (wide?[3.76,4.2,8,14,23.5]:[4.2,8,14])){
     const start=at(d)
     if(Math.abs(start.x)>167.66||Math.abs(start.z)>167.66||nav.blocked(start.x,start.z,.42))continue
     samples++
     nav.points=[];nav.last.x=nav.last.z=999
     let walker=start
     let complete=false
     for(let j=0;j<723;j++){
      if(Math.hypot(walker.x-o.x,walker.z-o.z)<(type==='coach'?3.149:type==='stone'?2.181:2.312)&&w.sight(walker,o)){
       walks++;worst=Math.max(worst,j);complete=true;break
      }
      const u=nav.route(walker,o)[0]
      const dir=Math.atan2(u.x-walker.x,u.z-walker.z)
      walker.x+=Math.sin(dir)*.136;walker.z+=Math.cos(dir)*.136
      w.push(walker)
     }
     if(!complete){
      const {x:X,z:Z}=nav.route(walker,o)[0]
      const links=nav.find(walker,o)
      if(!stalls.length){
       const exits=[]
       for(let h=-3;h<=3;h++)for(let l=-3;l<=3;l++){
        const q={x:(Math.round(walker.x/.56)+h)*.56,z:(Math.round(walker.z/.56)+l)*.56}
        if(!nav.blocked(q.x,q.z,.55)&&nav.clear(walker,q,0,.355))exits.push([h,l])
       }
       stalls.push({at:[walker.x,walker.z],links:links.slice(0,4).map(a=>[a.x,a.z]),via:[X,Z],exits,local:clearance(walker).slice(0,4)})
      }
      failed.push([k,d,walker.x,walker.z,X,Z,...clearance(walker).slice(0,1).flatMap(b=>[b.x,b.z,b.gap,b.h])].map(n=>+n.toFixed(3)))
     }
    }
   }
   for(let q of self)q.person=false
   return {failed,stalls,type,i,name,x,z,gap:+(list[0]?.gap??10).toFixed(2),near,visible,faces,samples,walks,worst,blocks:list.filter(a=>a.gap<2.15)}
  })
  return {anchors,objects:w.list.length}
 },{wide,targets:process.env.ALL?contacts:markers,file:JSON.parse(fs.readFileSync('../testing/class0-1/save-47.json'))})
 fs.writeFileSync('../testing/'+(process.env.STEM||'access')+'.json',JSON.stringify(report,null,2))
 let tries=0,done=0
 for(let o of report.anchors){
  tries+=o.samples;done+=o.walks
  const {blocks,failed,stalls,...rest}=o
  if(o.visible<1||o.faces<1||o.walks<o.samples)console.log(JSON.stringify(rest),JSON.stringify(blocks).slice(0,286))
 }
 console.log('locations',report.anchors.length,'shapes',report.objects,'clear',done,'/',tries)
 assert.ok(report.anchors.every(o=>o.faces>0&&o.walks>0))
 assert.equal(done,tries)
 assert.deepEqual(errors,[])
}finally{await browser.close()}



