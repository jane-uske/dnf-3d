import {T,PI,V,abs,max,min,round,diff} from './src/math.js'
import {Lens} from './src/lens.js'
import {Battle} from './src/battle.js'
import {Collision} from './src/valley.js'
import {newHero} from './src/book.js'
import assert from 'node:assert/strict'
const cam=new T.PerspectiveCamera(49,16/9,.075,330),lens=new Lens(cam),world=new Collision()
world.field=()=>0
const pt=V()
function mark(target,y){
 pt.set(target.x,target.y+y,target.z).project(cam)
 return [abs(pt.x),pt.y]
}
const modes=['close','normal','lock','flank','upright'],rates=[30,60,120,144]
for(const solo of [false,true])for(const type of modes){
 const data={type,solo,n:0,out:0,wide:0,hard:0,side:0,miss:0,max:0,worst:0,edge:0}
 const cases=[]
 for(let k=0;k<5;k++)for(let hz of rates)for(let turn of [-1.44,-.887,-.364,0,.469,.93,1.468])for(let lag of [.031,.092,.17,.271]){
  const p=newHero(k,'行舟')
  p.x=p.z=0;p.yaw=PI
  const b=new Battle(p,world),a=b.a
  const group=[[0,-5.244,0],[-1.11,-5.994,1],[1.27,-5.189,2]].slice(0,solo?1:3).map(([x,z,id])=>b.spawn(id,4,x,z,{display:true,yaw:0,mult:73}))
  cam.aspect=type==='upright'?.584:type==='close'&&hz%60===0?4/3:16/9;cam.updateProjectionMatrix()
  lens.side=type==='flank'
  const yaw=lens.side?Math.sign(turn||1)*PI/2:turn
  lens.snap(yaw,type==='close'?2.211:5.73,.174)
  if(type==='lock')b.lock=group[0]
  else lens.pause=3
  b.combat=4.31
  lens.step(b,0)
  const dt=1/hz,dir={move:false,dir:PI,hold:false,yaw:PI}
  let frame=0,m=null,off=0
  for(;frame<hz*.89;frame++){
   if(frame===0)b.press('dash',PI)
   if(frame===max(1,round(lag*hz)))b.press(-1)
   b.step(dt,dir)
   lens.step(b,dt)
   if(type!=='lock')assert(abs(diff(yaw,lens.yaw))<.0001)
   const [x,y]=mark(a,1.047)
   if(a.act?.rush)m=a.act
   data.worst=max(x,abs(y),data.worst)
   if(x>.824||abs(y)>.723){
    off++
    if(process.env.TRACE&&off===1)console.log('Near edge',type,k,hz,turn,lag,frame,x,y,a.act?.t)
   }
   if(m?.hit){
    const [dx,dy]=mark(group[0],.96)
    const mx=max(...group.map(u=>mark(u,.927)[0]))
    const d=max(x,dx)
    data.n++
    data.max=max(d,data.max);data.edge=max(data.edge,mx)
    if(d>.796||abs(y)>.69||abs(dy)>.73)data.out++
    if(d>1||abs(y)>1||abs(dy)>1)data.hard++
    if(mx>.855)data.wide++
    if(off)data.side++
    cases.push({k,hz,yaw,lag,d,x,dx,y,dy,mx})
    break
   }
  }
  if(!m?.hit)data.miss++
 }
 console.log(data,cases.sort((a,b)=>b.d-a.d)[0])
 if(!process.env.BASELINE){assert.equal(data.hard+data.out+data.wide+data.miss+data.side,0)}
}
