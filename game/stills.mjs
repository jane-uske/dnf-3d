// Pose studies and photo-mode verification. Position the game avatar at a
// landmark, step combat at 120 Hz, then use the in-game F8 PNG exporter.
import {newHero,classes} from './src/book.js'
import {openGame} from './test.mjs'
import fs from 'node:fs'
import {strict as assert} from 'node:assert'
import sharp from 'sharp'
const tag=process.argv[2]||'folio',wanted=process.argv.slice(3)
const {page,browser,shot,errors}=await openGame({width:+process.env.W||1236,height:+process.env.H||695,url:process.env.BUILD||'../play.html'})
const shots=[]
const add=(file,k,act,x,z,dir,clock,settings={})=>shots.push({file,k,act,x,z,dir,clock,...settings})
for(let k=0;k<4;k++){
 const yaw=[.083,.096,.159,-.382][k]
 add('home'+k,k,'pose',0,125.411,yaw,14.91,{zoom:[1.307,1.092,1.189,1.32][k],mood:[0,3,0,1][k],time:2.708,off:[-.131,0,-.031,0][k],pitch:-.033,angle:[.31,.321,.358,-.299][k]})
 add('woods'+k,k,'pose',-20.495,85.732,1.715,10.895,{zoom:1.296,time:4.16,mood:k%2?0:1,off:-.081,pitch:-.105,angle:[-.412,-.419,.427,-.413][k]})
 add('city'+k,k,'pose',34.271,22.754,-.924,15.894,{time:3.71,mood:0,zoom:1.307,pitch:-.1,off:-.072})
 add('snow'+k,k,'pose',-39.852,-51.42,2.267,10.19,{zoom:1.935,pose:2,pitch:-.046,mood:1})
 add('wind'+k,k,'dash',-1.7,139.116,Math.PI*.5,10.751,{zoom:4.493,off:-1.101,time:6.1231,pitch:.157,angle:.023,hi:true})
}
add('windSide',0,'dash',-1.7,139.116,Math.PI*.5,11.4,{zoom:4.053,off:-1.083,time:6.1231,pitch:.105,angle:.22,hi:true})
add('windField',0,'dash',-27.29,80,Math.PI*.5,16.4,{zoom:4.296,off:-1.072,time:6.1231,pitch:.174,angle:-.227,hi:true})
add('windStreet',0,'dash',31.95,22.754,Math.PI*.5,11.341,{zoom:4.574,off:-1.032,time:6.1231,pitch:.114,angle:.21,hi:true})
add('before',0,'pose',1,126.278,.133,12.566,{zoom:1.286,off:-.104,pitch:-.047,time:3.14})
add('beacon',3,'pose',.03,126.322,.141,21.587,{zoom:1.346,off:-.085,pitch:-.069,time:4.9,angle:-.419})
try{
 await page.waitForFunction(()=>window.ready)
 for(const q of shots){
  if(wanted.length&&!wanted.includes(q.file))continue
  const k=q.k
  const state=q.hi?JSON.parse(fs.readFileSync('../testing/class'+k+'-1/save-47.json')):newHero(k,classes[k].nickname)
  const meta=await page.evaluate(({state,q})=>{
   if(app.album)app.album.exit()
   app.frozen=true
   app.begin(state)
   const {a,c,p,b}=app
   p.clock=q.clock;app.tm=q.time||5.541;c.rain=0
   b.warp(q.x,q.z,q.dir)
   c.populate();app.lens.amp=0;app.lens.snap(.006,5.71,.155);app.lens.step(b,0)
   app.draw(.017,.017)
   if(q.act==='dash'){
    a.inv=0;a.ready=1
    b.act('dash',q.dir)
    for(let i=0;i<10;i++){
     for(let j=0;j<2;j++)app.simulate(1/120,{move:false,yaw:q.dir,dir:q.dir})
     app.draw(1/60,1/60)
    }
   }
   app.command('photo')
   const al=app.album
   if(al.frame)al.action('style')
   if(q.act==='pose'){
    for(let i=0;i<=(q.pose||1);i++)al.action('pose')
    al.action('portrait')
    al.heading+=q.angle==null?0:q.angle-.39
    al.mood=q.mood||0
   }else{
    al.heading=q.angle||0
    al.target=al.anchor.clone()
    al.target.y-=.187
   }
   al.target.x+=(q.off||0)*Math.cos(al.heading)
   al.target.z-=(q.off||0)*Math.sin(al.heading)
   al.pitch=q.pitch||0;al.len=q.zoom
   al.action('hide');al.draw()
   return [app.p.k,al.pose,p.lv,a.x,a.z,app.fx.echo.seats[0].filter(o=>o.core.visible).length]
  },{state,q})
  assert.equal(meta[0],k)
  if(q.act==='dash')assert(meta[5]>0)
  if(q.act==='pose')assert.equal(meta[1],q.pose||1)
  const name=tag+'-'+q.file
  if(process.env.PRINT){
   const d=page.waitForEvent('download',{timeout:7000})
   await page.keyboard.press('Enter')
   const out='../shots/'+name+'.png'
   await (await d).saveAs(out)
   const m=await sharp(out).metadata()
   assert(m.width>=1918)
  }else await shot(name)
  console.log(name,meta)
 }
 if(errors.length)throw Error(errors.join(','))
}finally{await browser.close()}

