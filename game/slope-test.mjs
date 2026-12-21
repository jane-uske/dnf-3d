// Traverse the quay and three piers with the gameplay camera (no film rig).
import {openGame} from './test.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const save=JSON.parse(readFileSync('../testing/tidesD/complete.json')).file
const {page,browser,errors,shot}=await openGame({width:1280,height:720,seed:70353})
try{
 await page.waitForFunction(()=>window.ready&&window.app,null,{timeout:40000})
 await page.evaluate(p=>{
  app.frozen=true;p.clock=14.278;app.begin(p,0);app.c.rain=0
  app.warpTimer=0;app.fx.clear()
 },save)
 const name=process.argv[2]||'slope'
 const data=[]
 for(let mode=0;mode<4;mode++){
  const result=await page.evaluate(mode=>{
   const l=app.lens,b=app.b,a=b.a,c=l.camera,w=b.w,v=l.ray.clone()
   const high=mode===0||mode===1
   const min={near:1e5,water:1e5,ray:1e5},count={near:0,water:0,ray:0,body:0}
   let at={},n=0
   const record=(key,floor)=>{
    if(floor<.02)count[key]++
    if(floor<min[key]){
     min[key]=floor
     at[key]=[a.x,a.z,c.position.x,c.position.y,c.position.z,l.yaw,l.pitch,l.zoom].map(n=>+n.toFixed(3))
    }
   }
   for(let j=0;j<(high?2:6);j++){
    const d=j%2?1:-1,dir=d*Math.PI/2,z=[26,16,36][Math.floor(j/2)]
    const x0=d>0?(z===26?-165:-161):(z===26?-121:-145)
    const end=d>0?(z===26?-121:-145):(z===26?-165:-161)
    b.warp(x0,z,dir)
    l.side=app.settings.side=false
    l.snap(dir-Math.PI,mode===3?10.873:5.57,mode===0?.214:mode===3?-.24:.043)
    let t=0
    while((end-a.x)*d>0&&t<12){
     const dt=1/120
     if(mode>=2){
      l.yaw=dir-Math.PI+(mode===2?1.389:2.394)*t
      l.pitch=mode===2?.072+.319*Math.cos(t*3.882):-.243
      l.drag=true
     }
     app.simulate(dt,{move:true,dir,yaw:l.yaw+Math.PI,sprint:true,hold:false})
     t+=dt;n++
     const p=c.position
     for(const x of [-1,1])for(const y of [-1,1]){
      v.set(x,y,-1).unproject(c)
      record('near',v.y-w.field(v.x,v.z))
      if(v.x< -154)record('water',v.y+.473)
     }
     for(let i=0;i<18;i++){
      const h=i/18
      v.set(a.x,a.y+1.12+a.air,a.z).lerp(p,h)
      record('ray',v.y-w.field(v.x,v.z))
     }
     v.set(a.x,a.y+.99+a.air,a.z).project(c)
     if(Math.abs(v.x)>.96||Math.abs(v.y)>.87||v.z>=1)count.body++
    }
    if(t>=12)throw Error('Traversal blocked at '+[a.x,a.z])
   }
   app.draw(.009,.009)
   return {mode,min,count,at,n}
  },mode)
  console.log(JSON.stringify(result))
  await shot(name+'-'+mode);data.push(result)
 }
 assert.equal(errors.length,0)
 for(const d of data){
  assert(d.min.near>.02&&d.min.water>.02&&d.min.ray>.02,'clearance '+JSON.stringify(d.count))
  assert.equal(d.count.body,0)
 }
 console.log('PASS quay, both directions, all piers, chase, low camera and continuous orbit',data.reduce((s,d)=>s+d.n,0))
}finally{await browser.close()}

