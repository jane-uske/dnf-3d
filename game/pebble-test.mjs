import {openGame} from './test.mjs'
import assert from 'node:assert/strict'
const tag=process.argv[2]||'sling'
const {page,browser,shot,errors}=await openGame({width:+process.env.W||1072,height:+process.env.H||634})
try{
 await page.waitForFunction(()=>window.ready)
 await page.evaluate(()=>{
  app.frozen=true;app.click('start');app.click('begin')
  for(let id of ['interface','overlay','notice'])document.getElementById(id).style.display='none'
  app.p.clock=10.42;app.c.populate=()=>{}
  window.launch=(who,move)=>{
   const b=app.b
   app.team.clear();b.units=[];b.hazards=[];b.warp(-13.1,86.15,Math.PI)
   b.spawn(1,3,-13.1,80,{arena:true,yaw:0,elite:!!who})
   const u=b.units[0]
   u.seed=.71;u.cd=99;u.aggro=10
   window.attacker=u
   window.log={dots:[],release:[],pocket:[]}
   app.warpTimer=0;app.fx.clear()
   app.tm=3.7;app.draw(0,0)
   windUp(b,u)
   window.rock=u.act.marks[0]
   window.recordMove=move
  }
  window.step=(frame,fps,side)=>{
   let {b,c,view}=app,cam=view.camera,u=attacker
   let prev=log.dots.length,T=1/fps,h=Math.ceil(120/fps)
   for(let i=prev;i<frame;i++){
    let dt=0
    for(let j=0;j<h;j++)dt+=app.simulate(T/h,{move:false,hold:false,dir:0,yaw:0})
    cam.position.set(u.x+Math.sin(side)*2.438,u.y+1.011,u.z+.329+Math.cos(side)*2.438)
    cam.lookAt(u.x,u.y+.686,u.z+.264);cam.updateMatrixWorld()
    const original=view.draw
    if(!recordMove||i<frame-1)view.draw=()=>{}
    app.draw(dt,T);view.draw=original
    const r=app.team.actors.get(u)
    const pocket=r.point(1,-.221,-.065,-.14),hand=r.point(21,-.003,0,.082)
    const items=app.fx.stones.mesh
    const t=u.act?u.act.t-u.act.wind:1
    const hazard=b.hazards.includes(rock)
    const fly=rock.pebble
    let center=null
    if(items.count){
     const m=items.instanceMatrix.array
     center=[m[12],m[13],m[14]]
    }
    log.dots.push({t,count:items.count,hand:hand.toArray(),center,hazard,y:hand.y})
    if(t>=.395&&t<=.466)log.pocket.push(pocket.distanceTo(hand))
    if(hazard)log.release.push({t,z:fly.z,b:Math.hypot(fly.x-rock.x,fly.y-rock.y,fly.z-rock.z)})
   }
  }
 })
 for(const who of [0,1])for(const fps of [30,60,120]){
  const snaps=fps===120&&!who
  await page.evaluate(({who,snaps})=>launch(who,snaps),{who,snaps})
  const cuts=snaps?[[22,-.77],[58,-1.43],[84,-1.26],[92,-1.4],[96,-1.443],[105,-.87],[116,-1.387],[133,-2.38],[143,-2.44],[150,-2.39],[158,-2.04],[167,-1.19],[181,-.472]]:[[Math.round(fps*1.511),-.649]]
  for(let [n,angle] of cuts){
   await page.evaluate(([n,fps,angle])=>step(n,fps,angle),[n,fps,angle])
   if(snaps)await shot(tag+'-'+String(n).padStart(3,'0'))
  }
  const log=await page.evaluate(()=>window.log)
  const touching=Math.min(...log.pocket)
  const gap=log.release.slice(1).reduce((m,x,i)=>Math.min(m,x.z-log.release[i].z),Infinity)
  const align=Math.max(...log.release.filter(x=>x.t>.15).map(x=>x.b))
  console.log(who,fps,'pocket',touching.toFixed(5),'forward',gap.toFixed(4),'post ease gap',align.toFixed(5),'count',Math.max(...log.dots.map(x=>x.count)))
  assert.ok(log.release.length>fps*.35)
  assert.ok(touching<.016)
  assert.ok(gap>-.0007)
  assert.ok(align<.001)
  for(const x of log.dots)assert.equal(x.count,+x.hazard+ +(x.t<0||x.t>=.403))
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
