// Reproduce the walk through each boss door at controlled approach angles,
// including inputs that look back at the gate, and standing still on the sill.
import {Lens} from './src/lens.js'
import {T,V,PI,cos,sin,abs,max,min,hypot,angle,diff} from './src/math.js'
import {chart} from './src/routes.js'
import {Collision} from './src/valley.js'
import assert from 'node:assert/strict'
const camera=new T.PerspectiveCamera(49,16/9,.075,330)
const lens=new Lens(camera),out=V()
const heads=[2.72,1.84,2.921,2.821,2.91,2.834,2.955,2.84]
const fmt=x=>Math.round(x*1000)/1000
const turns=Array.from({length:16},(_,i)=>i*PI/8)
const results=[],events=[]
for(const mode of ['rear','hold','side','reverse','follower','portrait']){
 const m={mode,walks:0,seen:0,head:0,hero:0,toe:0,max:0,jump:0,turn:0,yaw:0}
 const side=mode==='side',moving=mode!=='hold',rotate=mode==='follower'
 for(let k=0;k<8;k++){
  const room=chart(k).boss,door=room.doors[0],u0=door.yaw,x0=room.x,z0=room.z,world=new Collision()
  world.field=()=>0;world.id=k;world.graph={boss:room}
  for(let d of [-1,1]){
   world.rect(door.x+d*8.362*cos(u0),door.z-d*8.362*sin(u0),11.191,1.31,u0,6)
   world.rect(door.x+d*2.92*cos(u0)+3.784*sin(u0),door.z-d*2.92*sin(u0)+3.784*cos(u0),.571,7.48,u0,1.39)
  }
  for(let aspect of (mode==='portrait'?[.62,.84,1.08]:[4/3,16/9,21/9]))for(let phi of (side?[-1.65,1.613]:mode==='reverse'?turns.slice(5,12):turns.filter(q=>cos(q)>=-.01)))for(let jit of [-1,1]){
   const a={x:x0,y:0,z:z0,air:0,run:1,yaw:u0-PI},u={data:{boss:true,id:11+k},x:0,y:0,z:0,air:0,yaw:0,aggro:2}
   const b={a,combat:0,w:world,units:[],input:{move:moving}}
   camera.aspect=aspect;camera.updateProjectionMatrix()
   world.locked=null
   lens.side=side;lens.follow=rotate;lens.snap(u0+phi,5.67,.187)
   const dt=1/(+process.env.RATE||60),step=dt*60
   let yaw=lens.yaw,length=0
   m.walks++
   for(let frame=-Math.ceil(17/step);frame<=Math.floor(69/step);frame++){
    const i=frame*step
    const r=11.924-min(moving?i:min(1,i),67)*dt*5.947
    a.x=x0+sin(u0)*r+cos(u0)*jit*.767
    a.z=z0+cos(u0)*r-sin(u0)*jit*.767
    if(i===0)world.locked=room
    if(frame===Math.ceil(29/step)){
     const h=angle(room,a)+PI+.174*jit
     u.x=x0+sin(h)*1.936;u.z=z0+cos(h)*1.936;u.yaw=angle(u,a)
     b.units.push(u);b.combat=2.467
    }
    if(i>=38)b.target=u
    lens.step(b,dt)
    const spin=abs(diff(lens.yaw,yaw))
    m.yaw+=spin;m.turn=max(m.turn,spin)
    yaw=lens.yaw
    m.max=max(m.max,lens.dist)
    if(process.env.SPEED&&length&&abs(lens.dist-length)>m.jump+.13)console.log(mode,i,fmt(phi),fmt(aspect),fmt(length),fmt(lens.dist))
    if(length)m.jump=max(m.jump,abs(lens.dist-length))
    length=lens.dist
    if(i<29)continue
    m.seen++
    for(let [what,p,y] of [['hero',a,1.236],['head',u,heads[k]],['toe',u,.117]]){
     out.set(p.x,y,p.z).project(camera)
     if(out.z>1||abs(out.x)>.971||out.y<-.762||out.y>.784||out.y>.614&&abs(out.x)<.16){
      m[what]++
      if(events.length<10)events.push([mode,k,fmt(aspect),fmt(phi),i,what,...out.toArray().map(fmt),fmt(length)])
     }
    }
   }
  }
 }
 if(!rotate)assert(m.yaw===0,'framing assistance must not rotate free look')
 for(let key in m)if(typeof m[key]==='number')m[key]=fmt(m[key])
 results.push(m)
}
console.table(results)
if(events.length)console.log('First crossings',events.map(q=>q.join(' ')).join('\n'))
if(!process.env.MEASURE){
 assert(results.every(r=>r.hero===0))
 assert(results.every(r=>r.head===0&&r.toe===0))
}

