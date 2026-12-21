import fs from 'node:fs'
import {openGame} from './test.mjs'
import {setup} from './film/perform.mjs'
import {cuts,fileOf} from './film/score.mjs'
const roles=['axe','spider','lightning','abbey','furnace','clock','secret','secret']
const prefix=process.env.LABEL||'duels'
const {page,browser,errors,shot}=await openGame({url:process.env.BUILD||'../play.html',width:+process.env.W||1260,height:+process.env.H||738})
const ids=process.argv.length===2?[0,1,2,3,4,5,6]:process.argv.slice(2).map(Number)
try{
 await page.waitForFunction(()=>window.ready)
 for(let id of ids){
  const scene=cuts.find(c=>c.name===roles[id])
  const save=JSON.parse(fs.readFileSync('../testing/'+fileOf(scene.save)))
  await page.evaluate(setup,{scene,save,withSound:false})
  await page.evaluate(id=>{
   const A=app,c=A.c,a=A.a
   if(c.run?.id!==id||c.run?.current!==c.run?.graph?.boss){
    if(c.run)c.run.leave(false)
    A.close()
    const r=window.enter(c,id)
    const room=r.graph.boss
    A.b.warp(room.x,room.z+3.32,Math.PI)
    if(!r.active)r.arrive(room)
    r.wait=.01
    for(let i=0;i<26;i++)if(!A.modal)A.simulate(1/120,{move:false,yaw:Math.PI,dir:Math.PI})
   }
   A.close()
   if(!c.run.boss)throw Error('missing boss '+id)
   window.face=(index,angle,far,high)=>{
    let r=c.run,u=r.boss,b=c.b,p=c.p
    if(A.modal)A.close()
    A.fx.clear();b.hazards.length=0
    A.warpTimer=0;A.hud.areaTime=0;A.hud.room=0;A.hud.red=0
    A.hud.events.length=0;A.hud.title=null
    let room=r.graph.boss
    b.warp(room.x,room.z+(far||(index===-1?2.1:id===1?3.38:3.94)),Math.PI)
    for(let v of b.units)if(v!==u)v.cd=5
    Object.assign(u,{x:room.x,z:room.z,air:0,hp:u.maxHp,act:null,phase:+(index===-1),aggro:2,turn:Math.max(0,index),chargeNext:index<0,phaseHold:0,cd:0,hurt:0,walk:0,breakTime:0,death:0,armor:true,yaw:0})
    p.hp=p.stat.hp
    a.inv=0;a.hurt=0;a.air=0;a.slow=0
    A.lens.snap(angle,5.02,high||(index===-1?.164:.124))
    A.lens.pause=99
    A.lens.step(b,0)
    const input={move:false,yaw:Math.PI,dir:Math.PI}
    for(let i=0;i<9&&!u.act;i++)A.simulate(1/120,input)
    if(!u.act)throw Error('no attack '+id+' '+index)
    const m=u.act
    window.seek=pct=>{
     while(u.act===m&&m.t<m.wind*pct&&p.hp>0&&!A.modal)A.simulate(1/120,input)
     A.warpTimer=0;A.hud.room=0;A.hud.areaTime=0;A.hud.title=null
     A.draw(0,0)
    }
    return m.name
   }
  },id)
  const names=[]
  const moves=process.env.SPECIAL?[-1]:[-1,...Array.from({length:[6,5,6,6,6,7,8,7][id]},(_,i)=>i)]
  for(let k of moves){
   const key=await page.evaluate(([k,v,far,high])=>face(k,v,far,high),[k,+process.env.ANGLE||(k%2?.56:-.67),+process.env.FAR,+process.env.HIGH])
   names.push(key)
   for(let [j,x] of [+(process.env.T0||.763),+(process.env.T1||1.081)].entries()){
    await page.evaluate(x=>seek(x),x)
    await shot(prefix+'-'+id+'-'+(k+1)+'-'+key+'-'+j)
   }
  }
  console.log('PASS',id,names.join(','))
 }
 if(errors.length)throw Error(errors.join(' '))
}finally{await browser.close()}
