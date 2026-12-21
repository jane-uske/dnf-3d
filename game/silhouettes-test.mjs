import {openGame} from './test.mjs'
import {newHero} from './src/book.js'
const {page,browser,errors}=await openGame({width:1430,height:870})
try{
 await page.waitForFunction(()=>window.ready)
 const rows=await page.evaluate(saves=>{
  app.frozen=true
  for(let [i,p] of saves.entries()){
   p.equip[0].tier=4;p.job=2
  }
  app.goto('slots')
  const h=app.hearth,data=[];h.read(saves)
  for(let pose=0;pose<4;pose++){
   h.pose=pose;h.draw(0,true)
   const cam=h.camera
   for(let {model:r} of h.seats){
    const k=r.def.k, {position:v,paint:c}=r.def.geo.attributes
    const points=[],used=new Set()
    r.node.position.set(0,0,0);r.node.rotation.y=0
    const neck=r.point(2,0,.135,.03)
    for(let i=0;i<v.count;i++){
     const bone=c.getW(i)
     if(![6,9,21,22,23].includes(bone))continue
     let x=v.getX(i),y=v.getY(i),z=v.getZ(i),tag=[bone,x,y,z].map(x=>Math.round(x*200)).join(',')
     if(used.has(tag))continue
     used.add(tag)
     let point=r.point(bone,x,y,z)
     points.push(point)
    }
    const samples=[]
    for(let j=-9;j<=9;j++){
     let l=0,r=0,L=0,R=0,S=5
     const a=j*.1,s=Math.sin(a),c=Math.cos(a)
     const project=p=>{
      let d=7.5/(7.5+s*p.x-c*p.z)
      return [(p.x*c+p.z*s)*d,(p.y-1.47)*d,-s*p.x+c*p.z]
     }
     const [hx,hy,hz]=project(neck)
     for(let v of points){
      const [x,y,z]=project(v)
      l=Math.min(l,x);r=Math.max(r,x)
      if(y>-.125&&y<.691){
       L=Math.min(L,x);R=Math.max(R,x)
       if(z>=hz)S=Math.min(S,Math.hypot(hx-x,hy-y))
      }
     }
     samples.push([j,...[l,r,L,R,S].map(v=>Math.round(v*100))])
    }
    data.push({pose,k,samples})
   }
  }
  return data
 },Array.from({length:5},(_,i)=>newHero(i,'旧日的旅人'+i)))
 for(const {pose,k,samples} of rows)console.log('pose',pose,'class',k,samples.filter(([j])=>k===4||j%4===0).map(a=>a.join(' ')).join(' | '))
 if(errors.length)throw Error(errors[0])
}finally{await browser.close()}
