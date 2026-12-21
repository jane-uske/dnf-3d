import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const {page,browser,errors}=await openGame()
try{
 await page.waitForFunction(()=>window.ready)
 let raw=await page.evaluate(()=>{
  app.frozen=true;app.click('start');app.click('begin')
  const {b,team,view}=app
  b.units=[];b.warp(-13,84,3.14)
  let runs=[]
  for(let id of [0,1,2,4,5,6,7,8,9,10,11,13,14,15,16,17]){
   team.clear()
   b.units=[];b.spawn(id,8,-13,80,{display:true,arena:true,yaw:0})
   const u=b.units[0];u.seed=.03
   u.y=0;b.w.field=()=>0;u.scaleIn=1
   team.paint(b,0,0,view.camera)
   const r=team.actors.get(u),{position,paint}=r.def.geo.attributes
   const slots=[12,15,21,23,26,27,30],lists=Object.fromEntries(slots.map(i=>[i,[]]))
   for(let i=0;i<position.count;i++){
    let bone=paint.getW(i)
    if(!Number.isFinite(position.getX(i)+position.getY(i)+position.getZ(i)))throw Error('NaN '+id)
    lists[bone]?.push([position.getX(i),position.getY(i),position.getZ(i)])
   }
   let prev
   function range(bone){
    let low=10,m=r.mats[bone].elements
    for(let [x,y,z] of lists[bone])low=Math.min(low,x*m[1]+y*m[5]+z*m[9]+m[13])
    return low*r.node.scale.y
   }
   function run(label,N,setup){
    let foot=10,highest=-10,gap=-10,steel=10,wing=10,cloth=10,iSteel,vel=0,worst
    prev=null
    for(let i=0;i<N;i++){
     setup(i/(N-1))
     team.paint(b,i/60,0,view.camera)
     let a=range(12),c=range(15),d=range(21)
     foot=Math.min(foot,a,c);highest=Math.max(highest,a,c)
     gap=Math.max(gap,Math.min(a,c))
     if(d<steel){steel=d;iSteel=i}
     cloth=Math.min(cloth,range(23))
     wing=Math.min(wing,range(26),range(27),range(30))
     let tip=r.point(21,0,0,1.303)
     if(prev){
      let delta=prev.distanceTo(tip)/r.node.scale.y
      if(delta>vel){vel=delta;worst=i}
     }
     prev=tip
    }
    runs.push({id,label,foot,highest,gap,steel,iSteel,cloth,wing,vel,worst})
   }
   run('idle',123,()=>{})
   u.walk=1
   run('walk',70,f=>u.stride=f*2*Math.PI)
   u.walk=0
   windUp(b,u)
   let m=u.act
   run(m.name,Math.ceil(m.duration*60),f=>u.act.t=m.duration*f)
   if(id>10){
    u.act=null;u.chargeNext=true;windUp(b,u)
    m=u.act
    run(m.name,Math.ceil(m.duration*60),f=>u.act.t=m.duration*f)
   }
  }
  return runs
 })
 const round=(_,v)=>typeof v==='number'?+v.toFixed(3):v
 fs.writeFileSync('../testing/'+(process.argv[2]||'footing')+'.json',JSON.stringify(raw,round,1))
 let bad=raw.filter(t=>![13,14].includes(t.id)&&(t.foot<-.007||t.gap>.009||t.steel<-.011||t.cloth<-.041||t.wing<-.037||t.vel>([6,10,16,17].includes(t.id)?.72:.82)))
 console.log('n',raw.length,'off',bad.length,JSON.stringify(bad,round))
 assert.deepEqual(errors,[])
 if(process.env.FOOT)assert.deepEqual(bad,[])
}finally{await browser.close()}
