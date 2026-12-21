import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {page,browser,errors}=await openGame({width:1050,height:780})
try{
 await page.waitForFunction(()=>window.ready&&window.app)
 const data=await page.evaluate(()=>{
  const w=app.world
  return {obstacles:w.list.filter(v=>v.x>-22&&v.x<66&&v.z>-14&&v.z<146),
   errands:app.residents.people?.length||0}
 })
 fs.writeFileSync('../road-data.json',JSON.stringify(data))
 for(let [id,X,Z,width,height,scale] of [['village',-16,92,36,50,19],['city',18,-1,45,49,19],['path',-6,28,58,86,10]]){
  let png=await page.evaluate(([X,Z,w,h,s])=>{
   let cv=document.createElement('canvas');cv.width=w*s;cv.height=h*s
   let c=cv.getContext('2d')
   c.fillStyle='#394538';c.fillRect(0,0,w*s,h*s)
   for(let i=0;i<w*s;i+=4)for(let j=0;j<h*s;j+=4){
    let y=app.world.field(X+i/s,Z+j/s)
    c.fillStyle='hsl('+(y<-.4?206:96)+'deg 20% '+(30+y*10)+'%)'
    c.fillRect(i,j,4,4)
   }
   const xx=a=>(a-X)*s,zz=a=>(a-Z)*s
   c.save();c.scale(s,s);c.translate(-X,-Z)
   for(let o of app.world.list){
    c.fillStyle=o.person?'#ff7a38':o.h<1?'#d1bb99':o.h<5?'#a39884':'#332f3d'
    c.strokeStyle='#0009';c.lineWidth=.06
    if(o.w){
     c.save();c.translate(o.x,o.z);c.rotate(-o.yaw)
     c.fillRect(-o.w,-o.d,2*o.w,2*o.d);c.strokeRect(-o.w,-o.d,2*o.w,2*o.d)
     c.restore()
    }else{
     c.beginPath();c.arc(o.x,o.z,o.r,0,7);c.fill();c.stroke()
    }
   }
   c.restore()
   c.font='12px Tahoma';c.textAlign='center'
   for(let x=X;x<=X+w;x++)for(let z=Z;z<=Z+h;z++){
    if(x%5===0&&z%5===0){
     c.fillStyle='#fffa';c.fillText(x+','+z,xx(x),zz(z)-2)
    }else{
     c.fillStyle=x%5&&z%5?'#ddd4':'#cdc9';c.fillRect(xx(x),zz(z),2,2)
    }
   }
   return cv.toDataURL()
  },[X,Z,width,height,scale])
  fs.writeFileSync('../shots/road-'+id+'.png',Buffer.from(png.split(',')[1],'base64'))
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
