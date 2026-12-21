import fs from 'node:fs'
import {openGame} from './test.mjs'
import {invitation} from './src/duet.js'
import {bossCries} from './src/tactics.js'
import {setup} from './film/perform.mjs'
import {cuts,fileOf} from './film/score.mjs'
const roles=['axe','spider','lightning','abbey','furnace','clock','secret']
const prefix=process.env.LABEL||'duels'
const {page,browser,errors,shot}=await openGame({url:process.env.BUILD||'../play.html',mobile:!!process.env.TOUCH,width:+process.env.W||1260,height:+process.env.H||738})
const ids=process.argv.length===2?[0,1,2,3,4,5,6]:process.argv.slice(2).map(Number)
try{
 await page.waitForFunction(()=>window.ready)
 for(let id of ids){
  const scene=cuts.find(c=>c.name===roles[id])
  const save=JSON.parse(fs.readFileSync('../testing/'+fileOf(scene.save)))
  if(process.env.DUO)save.partner=invitation((save.k+1)%4)
  await page.evaluate(setup,{scene,save,withSound:false})
  await page.evaluate(id=>{
   const A=app,c=A.c,a=A.a
   if(c.run?.current!==c.run?.graph?.boss){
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
   for(const id of ['overlay','interface'])document.getElementById(id).style.display=''
   window.shoot=(phase,sub,duo,u0)=>{
    const r=c.run,b=c.b,l=A.lens,u=r.boss,rm=r.graph.boss,h=A.hud
    A.fx.clear();b.hazards.length=0
    A.warpTimer=0;h.areaTime=0;h.room=0;h.red=0
    h.events.length=0;h.title=null
    b.warp(rm.x,rm.z+(phase?3.73:7.6),Math.PI)
    Object.assign(u,{x:rm.x,z:rm.z,air:0,hp:u.maxHp*(phase?.41:1),act:null,phase,aggro:2,turn:0,chargeNext:!!phase,phaseHold:0,cd:0,hurt:0,walk:0,breakTime:0,death:0,armor:true,yaw:0})
    a.inv=0;a.hurt=0;a.air=0;a.slow=0
    l.snap(phase?-.51:.163,5.326,phase?.191:.223)
    l.pause=99;l.step(b,0)
    if(phase)for(let n=0;n<41&&!A.modal;n++)A.simulate(1/120,{move:false,yaw:Math.PI,dir:Math.PI})
    A.signal('bossIntro',{id,name:r.gate.boss,phase,sub})
    h.challenge.t=u0
    A.draw(0,0)
    return [h.challenge.t,r.gate.name,b.party?.p.name||'-']
   }
  },id)
  for(let phase of [0,1]){
   console.log(await page.evaluate(o=>shoot(...o),[phase,bossCries[id][phase],!!process.env.DUO,+process.env.TIME||.919]))
   await shot(prefix+'-'+id+'-'+phase)
  }
 }
 console.log('errors',errors)
 if(errors.length)throw Error('browser errors')
}finally{await browser.close()}

