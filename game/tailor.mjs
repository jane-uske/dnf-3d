// Review all career silhouettes in the real fitting window, with the endgame equipment.
import {openGame} from './test.mjs'
import fs from 'node:fs'
const {browser,page,errors}=await openGame({width:1380,height:880})
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:30000})
 await page.evaluate(p=>app.begin(p),JSON.parse(fs.readFileSync('../testing/class0-1/save-43.json')))
 let data=await page.evaluate(async()=>{
  app.frozen=true
  const photo=document.createElement('canvas')
  photo.width=1320;photo.height=2*420
  const g=photo.getContext('2d')
  for(let k=0;k<4;k++)for(let j=1;j<=2;j++){
   app.p.k=k
   app.open('job',{job:j})
   let s=app.stage
   s.time=1.958;s.paint(.048)
   const r=s.rig,geos=[r.mesh,...r.node.children.filter(m=>m!==r.mesh&&m!==r.ink&&m.material===r.main)]
   let x1=Infinity,y1=x1,x2=-x1,y2=-x1
   for(let mesh of geos){
    let src=mesh.geometry.attributes,v=r.node.position.clone()
    for(let i=0;i<src.position.count;i++){
     v.fromBufferAttribute(src.position,i).applyMatrix4(r.mats[~~src.paint.getW(i)]).applyMatrix4(r.node.matrixWorld).project(s.camera)
     x1=Math.min(x1,v.x);x2=Math.max(x2,v.x);y1=Math.min(y1,v.y);y2=Math.max(y2,v.y)
    }
   }
   let x=k*330,y=(j-1)*420
   g.drawImage(s.canvas,x,y,330,420)
   g.fillStyle='#ffefa4';g.font='14px monospace'
   g.fillText(k+' '+j+' '+[x1,y1,x2,y2].map(n=>n.toFixed(2)).join(' '),x+12,y+25)
  }
  return photo.toDataURL().split(',')[1]
 })
 fs.writeFileSync('../shots/'+(process.argv[2]||'costumes')+'.png',Buffer.from(data,'base64'))
}finally{await browser.close()}
if(errors.length)process.exitCode=1
