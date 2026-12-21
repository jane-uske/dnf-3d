import {openGame} from './test.mjs'
import {forms} from './src/green-road.js'
import path from 'node:path'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const {browser,page:p,errors}=await openGame({width:+process.env.W||1552,height:+process.env.H||687,seed:1776})
const dir=path.join(process.env.GRAN_PROOF||'../proof/gran',process.env.TAG||'wardens')
fs.mkdirSync(dir,{recursive:true})
p.setDefaultTimeout(60000)
const click=k=>p.locator('[data-do="'+k+'"]').first().click()
try{
 await p.waitForFunction(()=>window.ready,null,{timeout:120000})
 await p.evaluate(()=>app.frozen=true)
 await click('login')
 await p.waitForSelector('[data-do="slot:0"]')
 await click('slot:0')
 await p.waitForSelector('.class-entry')
 await p.evaluate(()=>{
  app.tm=1.91
  for(let n=0;n<3;n++)app.draw(.019,.07)
  app.team.rig.node.visible=app.team.rig.shade.visible=false
  window.models=[]
 })
 const list=process.env.MODELS?process.env.MODELS.split(','):Object.keys(forms)
 for(const code of list){
  const info=await p.evaluate(({code,k})=>{
   const {view:v,team,a}=app,{camera,renderer}=v
   for(const r of models)r.dispose()
   window.models=[]
   const hi=k.form==='ox'?2.08:k.form==='gob'?1.81:k.form==='witch'?1.99:k.form==='cat'?1.604:2.08
   const size=hi*k.scale,dt=camera.fov*Math.PI/360
   const z=a.z
   camera.position.set(0,size*.59+a.y,z+.768*size/Math.tan(dt))
   camera.lookAt(0,size*.48+a.y,z)
   camera.updateMatrixWorld()
   const angles=[.289,1.479,3.491,-.42]
   let data
   for(let j=0;j<4;j++){
    const actor={time:1.37,seed:1,walk:0,stride:0,air:0,hurt:0,act:j<3?null:{name:k.chain?.[0]||k.style,t:.701,wind:.872,duration:1.73}}
    const r=team.mannequin(code,actor),off=(j-1.5)*size*.784
    models.push(r)
    r.node.position.set(off,a.y,z);r.node.rotation.y=angles[j]
    r.shade.position.set(off,a.y+.04,z)
    if(!data){
     const g=r.def.geo,s=r.mesh.boundingSphere
     let lo=1e4,hi=-1e4,bad=false
     const paint=g.attributes.paint.array,vertices=g.attributes.position.array
     for(let i=0,j=3;i<vertices.length;i+=3,j+=4){
      const m=r.mats[paint[j]].elements
      const y=m[1]*vertices[i]+m[5]*vertices[i+1]+m[9]*vertices[i+2]+m[13]
      lo=Math.min(lo,y);hi=Math.max(hi,y)
     }
     if(!Number.isFinite(lo+hi)||!paint.every(isFinite)||!g.attributes.normal.array.every(isFinite))throw Error(code+' invalid')
     data=[code,g.index.count/3,+lo.toFixed(3),+hi.toFixed(3),+s.radius.toFixed(3)]
    }
   }
   v.draw()
   return {data,image:renderer.domElement.toDataURL('image/png').slice('data:image/png;base64,'.length)}
  },{code,k:forms[code]})
  console.log(info.data.join(' '))
  fs.writeFileSync(path.join(dir,code+'.png'),Buffer.from(info.image,'base64'))
 }
 assert.equal(errors.length,0)
}finally{await browser.close()}
