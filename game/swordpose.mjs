import {openGame} from './test.mjs'
import fs from 'node:fs'
const {browser,page,errors}=await openGame({width:1130,height:700})
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:30000})
 await page.evaluate(p=>app.begin(p),JSON.parse(fs.readFileSync('../testing/class0-1/save-43.json')))
 let data=await page.evaluate(async()=>{
  app.frozen=true
  const img=document.createElement('canvas'),C=5,R=3
  img.width=C*251;img.height=R*320
  const g=img.getContext('2d')
  app.open('job',{job:1})
  let s=app.stage,r=s.rig,update=r.update.bind(r)
  let i=0,res=[]
  for(let z of [.551,-.413,.283])for(let y of [-.21,.16,.55,.77,1.23]){
   let a=i%5*251,b=Math.floor(i/5)*320
   s.time=1.9;s.yaw=z
   let best=1e4,X=0
   r.update=()=>{
    r.rot[21].z=-.34
    for(let j=-8;j<24;j++){
     let x=j*.05
     r.rot[21].x=x;r.rot[21].y=y;update()
     const tip=r.point(21,0,.041,1.48)
     let err=Math.abs(tip.y-.37)+Math.max(0,Math.abs(tip.x)-.65)*.67
     if(err<best){best=err;X=x}
    }
    r.rot[21].x=X;update()
   }
   s.paint(.045)
   g.drawImage(s.canvas,a,b,251,320)
   g.fillStyle='#ffefa4';g.font='14px monospace'
   g.fillText([z,X,y].map(n=>n.toFixed(2)).join(' '),a+15,b+20);i++
  }
  return img.toDataURL().split(',')[1]
 })
 fs.writeFileSync('../shots/swordposes.png',Buffer.from(data,'base64'))
}finally{await browser.close()}
if(errors.length)process.exitCode=1
