import { openGame } from './test.mjs'
import fs from 'node:fs'
const tasks=JSON.parse(process.argv[2])
let {browser,page,errors,shot}=await openGame({width:+process.env.W||1108,height:+process.env.H||670,url:process.env.BUILD||'../play.html'})
try{
 await page.waitForFunction(()=>window.ready,null,{timeout:30000})
 await page.evaluate(()=>{window.go=(x,z,yaw=0,dist=5.7,pitch=.22,dir=yaw-Math.PI)=>{app.close();app.c.run?.leave(false);app.b.warp(x,z,dir);app.lens.snap(yaw,dist,pitch);app.lens.step(app.b,0);app.c.populate();app.hud.clear();app.hud.init();app.c.campTime=app.c.areaTime=0;app.c.update(1/120,{yaw:dir,dir,move:false});app.hud.update(.02)}})
 for(let [name,js='',save='',wait=440] of tasks){
  if(save){
   let file=save.includes('/')?save:'class0-1/save-'+save
   await page.evaluate(async p=>app.begin(p.format==='WINDWARD'?await app.vault.import(new File([JSON.stringify(p)],'guest.json')):p),JSON.parse(fs.readFileSync('../testing/'+file+'.json','utf8')))
  }
  if(js)await page.evaluate(js)
  await page.waitForTimeout(wait)
  if(name)await shot(name)
 }
}finally{await browser.close()}
if(errors.length)process.exitCode=1
