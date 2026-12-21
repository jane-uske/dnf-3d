import {openGame} from './test.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const prefix=process.argv[2]||'courser',car=!!process.env.COACH
const {page,browser,errors,shot}=await openGame({width:+process.env.W||1100,height:+process.env.H||684})
try{
 await page.waitForFunction(()=>window.ready&&window.app)
 const go=await page.evaluate(([save,car,riders])=>{
  app.frozen=true;app.begin(save,0);app.p.clock=11.63
  app.b.warp(6.39,129.68,Math.PI)
  app.warpTimer=0;app.fx.clear();app.modal='camera'
  document.querySelector('#overlay').style.visibility='hidden'
  document.querySelector('#interface').style.visibility='hidden'
  const {camera:c,scene:v}=app.view
  const h=window.horse=new window.Horse(v)
  const r=h.rig
  let coach=car?new window.Stagecoach(v):null
  if(car&&riders.length)coach.board(riders)
  const x=0,z=122.527,terrain=app.world.field
  const render=(phi,D,pitch,Y=1.16,d=0,pace=0,bow=0,t=d*.29)=>{
   let a=car?1.974:0
   h.paint(x,z+a,0,t,d,pace,terrain,bow)
   if(car)coach.paint(x,z-1.65,0,t,d,pace,terrain,h)
   c.position.set(x+Math.sin(phi)*D*Math.cos(pitch),Y+Math.sin(pitch)*D,z+Math.cos(phi)*D*Math.cos(pitch))
   c.lookAt(x,Y,z);c.updateMatrixWorld()
   app.draw(.012,.012)
   return [r.point(2,0,0,0).toArray(),h.bit(1).toArray()]
  }
  window.renderDraft=render
  return [r.def.geo.getAttribute('position').count,r.def.geo.index.count/3,render(1.57,3.7,.083)]
 },[JSON.parse(fs.readFileSync('../testing/class0-1/save-2.json')),car,[...(process.env.RIDERS||'')].map(k=>JSON.parse(fs.readFileSync('../testing/class'+k+'-1/save-'+(process.env.LATE?'46':'2')+'.json')))])
 console.log('geometry, poll, bit',JSON.stringify(go))
 const shotData=car?[[1.425,6.92,.089,1.54],[.794,7.51,.163,1.42],[.13,7.89,.108,1.38],[2.21,7.71,.249,1.61],[3.24,7.866,.013,1.56],[-1.841,7.7,.14,1.521],[-.77,7.27,.331,1.395,2.33,3.1],[1.06,3.67,.088,1.875,0,0,.023,.768]]:[[1.57,3.431,.091,1.132],[.742,4.05,.149,1.206],[.12,4.223,.085,1.223],[2.339,4.019,.073,1.16],[-1.706,3.693,.175,1.13],[-.799,3.616,.23,1.176,3.73,2.43,.024,3.22],[1.45,3.532,.025,1.14,0,0,.936],[.534,2.691,.027,1.731,.779,0,.146,5.23]]
 for(let i=0;i<shotData.length;i++){
  await page.evaluate(q=>renderDraft(...q),shotData[i])
  await page.waitForTimeout(119)
  await shot(prefix+'-'+i)
 }
 if(!car&&process.env.TROT)for(let i=0;i<12;i++){
  await page.evaluate(i=>renderDraft(1.578,3.44,.079,1.09,i*2.57/12,3.83,0,i*.059),i)
  await page.waitForTimeout(64)
  await shot(prefix+'-leg-'+('0'+i).slice(-2))
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
