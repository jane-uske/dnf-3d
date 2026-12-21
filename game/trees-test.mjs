import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {page,browser,errors,shot}=await openGame({width:800,height:508})
const stem=process.argv[2]||'copse'
try{
 await page.waitForFunction(()=>window.ready)
 const t=await page.evaluate(()=>{
  const A=app
  A.frozen=true
  A.click('start');A.click('begin');A.close()
  A.c.p.clock=9.78;A.hud.clear();A.fx.clear();A.tm=3.451
  for(let name of ['overlay','interface','notice'])document.querySelector('#'+name).style.display='none'
  const k=A.world.species
  const trees=[]
  for(let n=0;n<4;n++){
   const target=k.get('tree0-'+n)[0]
   const ones=[]
   for(let item of A.world.groups){
    const c=item.m
    if(c.geometry!==target)continue
    for(let i=0;i<c.count;i++){
     let mat=c.matrix.clone()
     c.getMatrixAt(i,mat)
     const x=mat.elements[12],y=mat.elements[13],z=mat.elements[14]
     ones.push({x,y,z,n,size:mat.getMaxScaleOnAxis(),theta:Math.atan2(mat.elements[8],mat.elements[10])})
    }
   }
   const d=v=>Math.hypot(v.x,v.z-100)+Math.abs(v.size-1.15)*24
   trees.push(ones.sort((a,b)=>d(a)-d(b))[0])
  }
  window.around=(i,dir,quality)=>{
   const {x,y,z,size,theta}=trees[i]
   A.settings.quality=quality;A.view.resize(quality)
   const a=theta+dir*Math.PI/2+.25
   const cam=A.view.camera,dist=3.229*size
   A.b.warp(x+11*Math.cos(a),z-11*Math.sin(a),Math.PI);A.b.units=[]
   cam.position.set(x+Math.sin(a)*dist,y+1.556*size,z+Math.cos(a)*dist)
   cam.lookAt(x,y+1.54*size,z)
   cam.updateMatrixWorld()
   A.draw(1/60,1/60)
   return A.view.renderer.info.render.triangles
  }
  return trees
 })
 console.log(t)
 for(let i=0;i<t.length;i++)for(let j=0;j<5;j++){
  const total=await page.evaluate(args=>around(...args),[i,j%4,j===4?0:2])
  assert(total>12000)
  await shot(stem+'-'+i+'-'+j)
 }
 assert.deepEqual(errors,[])
 console.log('PASS',t.length)
}finally{await browser.close()}

