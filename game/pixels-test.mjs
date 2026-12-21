// Check the real WebGL framebuffer before and after changes to the upload pipeline.
// Run with optional path to the older development build to compare identical poses.
import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import fs from 'node:fs'
const label=process.argv[2]||'pixel'
async function booth(url,sub){
 const {page,browser,errors}=await openGame({width:1140,height:650,url,seed:7543})
 const photos=[]
 try{
  await page.waitForFunction(()=>window.ready&&window.app,null,{timeout:34000})
  await page.evaluate(()=>{
    app.frozen=true;app.click('start')
    const at=window.snapshot=(i)=>{
     app.tm=2.34;app.warpTimer=0;app.a.inv=0;app.twirl=0
     for(let k=0;k<4;k++)app.draw(.016,.016)
     const canvas=app.view.renderer.domElement
     return canvas.toDataURL('image/png').split(',')[1]
    }
    window.getPose=i=>{
     if(i<10){
      if(i%2===0)app.click('class:'+Math.floor(i/2))
      app.rotation=i%2?2.716:.35
     }
     if(i===10)app.click('arrival')
     if(i===11)app.c.lodge.depart()
     if(i>=11){
      const [x,z,yaw]=[[0,122,.425],[-4,96,.38],[40,16,2.8],[5,115,-.772],[-126,26,1.58]][i-11]
      app.b.warp(x,z,yaw+Math.PI);app.lens.snap(yaw,i===14?3.027:5.34,.177)
      app.lens.step(app.b,0);app.p.clock=9.76
      app.hud.clear();app.hud.init();app.c.populate()
      app.c.update(1/120,{yaw,dir:yaw,move:false})
      app.hud.update(.016)
     }
     return at(i)
    }
  })
  for(let i=0;i<16;i++){
   const png=Buffer.from(await page.evaluate(i=>getPose(i),i),'base64')
   fs.writeFileSync('../shots/'+label+'-'+sub+String(i).padStart(2,'0')+'.png',png)
   const raw=await sharp(png).removeAlpha().raw().toBuffer()
   assert.ok(raw.some(n=>n>128))
   photos.push(raw)
  }
  assert.deepEqual(errors,[])
  return photos
 }finally{await browser.close()}
}
const after=await booth(process.env.BUILD||'../play.html','new')
if(process.argv[3]){
 const before=await booth(process.argv[3],'old')
 let worst=0,max=0
 for(let i=0;i<after.length;i++){
  const a=after[i],b=before[i]
  assert.equal(a.length,b.length)
  let n=0,bright=0
  for(let j=0;j<a.length;j++){
   const d=Math.abs(a[j]-b[j]);n+=d
   if(d>16)bright++
  }
  const err=n/a.length,big=bright/a.length
  worst=Math.max(worst,err);max=Math.max(max,big)
  console.log(i,'absolute channel difference',+err.toFixed(4),'over 16',+(100*big).toFixed(3)+'%')
 }
 assert(worst<3&&max<.03)
 console.log('PASS 16 scenes with reference, worst mean pixel and ratio',worst,max)
}else console.log('PASS 16 fixed front/back, lodge, village, forest, town, notice board, port captures')

