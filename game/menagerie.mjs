import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const tag=process.argv[2]||'menagerie',W=+process.env.W||600,H=+process.env.H||560
const ids=(process.env.IDS||Array.from({length:18},(_,i)=>i).join(',')).split(',').map(Number)
const {page,browser,errors,shot}=await openGame({width:W,height:H})
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(()=>{
  app.click('start');app.click('begin');app.frozen=true
  for(let id of ['interface','overlay','notice'])document.getElementById(id).style.display='none'
  app.p.clock=10.75
  app.b.units.length=0;app.b.warp(-14,84,3.14)
  app.warpTimer=0;app.fx.clear()
 })
 for(let id of ids){
  for(let mode of (process.env.MODE||'face,full').split(',')){
   const count=await page.evaluate(({id,mode})=>{
    const {view,b}=app,cam=view.camera
    let u=b.units[0]
    if(!u||u.data.id!==id){
     if(u)u.retired=true
     b.units=[]
     b.spawn(id,5,-13.1,80.46,{display:true,arena:true,yaw:0});u=b.units[0]
    }
    const s=u.data.scale
    u.seed=0;u.yaw=+mode.split(':')[1]||-.15
    u.hurt=0;u.aggro=mode.includes('aware')?1:0;u.flash=0;u.death=0
    if(mode.includes('hurt')){u.hurt=.26;u.flash=.054}
    if(mode.includes('dead'))u.death=.1
    app.tm=3.362
    app.draw(0,0)
    const r=app.team.actors.get(u)
    const full=mode.startsWith('full')
    const target=full?r.point(0,0,.109,0):r.point(2,0,u.data.form==='gob'?.112:.091,.077)
    const radius=(full?3.01:u.data.form==='ox'?1.063:.751)*s
    cam.position.set(target.x,target.y+.063*radius,target.z+radius)
    cam.lookAt(target);cam.updateMatrixWorld()
    app.draw(0,0)
    return r.def.geometry?.getAttribute('position')?.count||r.def.geo?.getAttribute('position')?.count
   },{id,mode})
   await shot(tag+'-'+mode.replace(':','a')+'-'+String(id).padStart(2,'0'))
   if(count)console.log(id,count)
  }
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
