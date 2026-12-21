import {newHero,derive} from './src/book.js'
import {Battle} from './src/battle.js'
import {Collision} from './src/valley.js'
export function chase(k,hz=60,o={}){
 const p=newHero(k,'归雁')
 const yaw=o.yaw||0
 p.x=p.z=0;p.yaw=yaw;p.lv=6;p.skill.fill(1);p.job=o.job||0;derive(p,true)
 let target,dt=1/hz,f=0,ms=0,high=0,highMob=0,link=0,ready=false,hitAt=Infinity,leapAt=Infinity
 const w=new Collision(),moves=[],events=[],hits=[],path=[],height=[],spikes=[],id=o.id||0
 w.field=o.field||(()=>0)
 function info(s,m,u){
  const q=u||target,a=b.a
  const entry=[(ms|0),Math.round(b.time*1000),s,m?.flight?'air'+m.idx:m?.i??'-',a.air,a.dy,q?.air||0,q?.dy||0,a.z,q?.z||0].map(x=>typeof x==='number'?+x.toFixed(2):x)
  if(s==='step')path.push(entry)
  else events.push(entry)
 }
 const b=new Battle(p,w,(ev,q)=>{
  if(['jump','land','dash','swing','start','hit','spike','hurt'].includes(ev))info(ev,q.m,q.u)
  if(ev==='jump')leapAt=ms
  if(ev==='start')moves.push(q.m)
  if(ev==='spike')spikes.push(ms)
  if(ev==='hit'){
   if(!q.h.echo&&q.m.i===id&&q.h.lift>=7)hitAt=ms
   if(q.m.flight&&!q.h.echo&&q.air&&q.u===target){link++;height.push([q.a.air,q.u.air])}
   hits.push(q)
  }
 })
 const a=b.a
 const spawn=(x,z,type=0,extras={})=>b.spawn(type,8,Math.sin(yaw)*z+Math.cos(yaw)*x,Math.cos(yaw)*z-Math.sin(yaw)*x,{display:true,arena:true,cd:30,mult:41,...extras})
 const d=o.d??(k===2||k===3?9.47:2.145)
 if(!o.empty)target=spawn(o.x||0,d,o.type||0,o.extra)
 if(o.wall)w.rect(0,o.wall,20,.32)
 if(o.lock)b.lock=target
 const time=o.time??3100
 const sim={w,b,p,spawn,k,a,target,hits,events,moves,path,height,spikes}
 o.before?.(sim)
 if(!o.noCast)b.press(id)
 let jump=o.noJump,action=false,pressAt=-Infinity
 for(;ms<time;ms=(++f)*dt*1000){
  const control={yaw,dir:o.away?yaw+Math.PI:yaw,move:!!(o.away||o.forward),hold:false}
  if(!jump&&ms>=(o.jump??(hitAt+(o.lag??40)))){b.press('jump');jump=true;pressAt=ms}
  if(!o.noAttack&&(jump||o.xAt!=null)&&ms>=(o.xAt??(pressAt+(o.xLag??40)))&&ms<(o.hold!=null?pressAt+o.hold:leapAt+997)){
   if(!action){b.press(-1);action=true}
   control.hold=!o.tap
  }
  o.step?.(sim,ms,control)
  b.step(dt,control)
  if(o.trace)info('step',a.act)
  if(a.volley)ready=true
  high=Math.max(a.air,high)
  highMob=Math.max(highMob,target?.air||0)
 }
 return {...sim,link,ready,high,highMob,hitAt,leapAt}
}

