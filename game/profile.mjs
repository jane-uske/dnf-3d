import {openGame} from './test.mjs'
import fs from 'node:fs'
const {page,browser,errors}=await openGame({width:756,height:728})
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:30000})
 let end=+process.env.JOB
 await page.evaluate(()=>{app.frozen=true;app.goto('create')})
 for(let k=0;k<4;k++){
  const {data,probes}=await page.evaluate(([k,end])=>{
   app.click('class:'+k)
   app.p.job=end||0;app.p.equip[0].tier=end?4:0
   app.tm=3.71;app.a.poseBlend=1
   const w=261,h=308,S=document.createElement('canvas');S.width=w*4;S.height=h*3
   const g=S.getContext('2d'),dc=app.view.renderer.domElement
   const r=app.team.rig
   let probes=[]
   for(let j=1;j<=3;j++)for(let i=0;i<4;i++){
    app.a.poseId=j;app.rotation=[-.37,.727,1.545,2.914][i];r.fresh=false
    app.draw(0,.016)
    g.drawImage(dc,dc.width*.5-296,16,592,700,i*w,(j-1)*h,w,h)
    if(i===0){
     let vs=[r.point(21,0,0,1.26),r.point(12,0,-.119,0),r.point(15,0,-.119,0)]
     probes.push(vs.map(v=>+v.y.toFixed(3)))
    }
   }
   return {data:S.toDataURL('image/jpeg',.94),probes}
  },[k,end])
  fs.writeFileSync('../shots/'+(process.env.STEM||'profile')+k+'.jpg',Buffer.from(data.split(',')[1],'base64'))
  console.log(k,probes)
 }
 if(errors.length)process.exitCode=1
}finally{await browser.close()}
