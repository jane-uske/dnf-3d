export async function inMotion(options={}){
 // Advance the same fixed steps as the game between drawn frames, delivering
 // keyboard input through the normal window handlers. No actor coordinates,
 // quest counters, cooldowns, health, XP, pause states or rewards are written.
 window.testStats={cancels:0,held:[],keys:0,damage:0,highest:0,queued:0,foes:0,step:0,dodges:0}
 const S=window.testStats
 const press=(code,down)=>{
  const key=code.startsWith('Key')?code.slice(-1).toLowerCase():code
  document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,key,bubbles:true,cancelable:true}))
  S.keys+=Number(down)
 }
 const tap=code=>{press(code,true);press(code,false)}
 const keys=(v=[])=>{
  for(const k of S.held)if(!v.includes(k))press(k,false)
  for(const k of v)if(!S.held.includes(k))press(k,true)
  S.held=v
 }
 const dirMap=[['KeyS'],['KeyS','KeyD'],['KeyD'],['KeyW','KeyD'],['KeyW'],['KeyW','KeyA'],['KeyA'],['KeyA','KeyS']]
 const DT=1/120,dist=(u,v)=>Math.hypot(v.x-u.x,v.z-u.z)
 const {p,c,a,b,lens,fx}=app
 const done=new Set()
 let stuck=null,side=0,tries=0,t=0,lifted=0,previous=null,cameraSide=1
 let lastRoom=null,enteredAt=0,seen=0
 const tick=()=>{
  app.input.mouse.tick(DT)
  const elapsed=app.simulate(DT)
  if(app.warpTimer)app.warpTimer=Math.max(0,app.warpTimer-DT)
  t+=DT
  if(elapsed)S.step++
  if(S.step%12===0)app.bgm(.1)
  if(!Number.isFinite(a.x+a.z+p.hp+p.mp+lens.yaw))throw Error('bad pose')
  S.highest=Math.max(S.highest,b.combo)
  if(a.act?.cancelConfirmed&&previous!==a.act){previous=a.act;S.cancels++}
  for(const e of fx.list)e.t+=elapsed
  if(fx.list.length>8)fx.list=fx.list.filter(e=>e.t<=e.life)
  if(options.deep&&S.step%8===0&&fx.flames){
   const f=fx.flames
   for(const e of f.active)e.t+=DT*8
   f.active=f.active.filter(o=>o.t<o.life)
  }
  if(S.step%8===0){fx.dust.update(DT*8);fx.dust.finish()}
 }
 // Sample before moving again so the screenshots show the exact attack pose.
 const until=(n=8)=>{
  for(let j=0;j<n&&!app.modal&&!app.busy;j++)tick()
 }
 const shotOnce=k=>{if(done.has(k))return false;done.add(k);return true}
 const directionAhead=()=>{
  const yaw=Math.atan2(c.run.current.x-a.x,c.run.current.z-a.z)
  return dirMap[(Math.round((yaw-lens.steer)*4/Math.PI)%8+8)%8]
 }
 const focus=(label)=>({label,at:t,room:c.run?.current.i,modal:app.modal})
 window.advanceRun=()=>{
  let blocks=0
  while(blocks++<45&&!app.modal&&!app.busy){
   if(!p.hp)throw Error('character defeated')
   if(c.lodge){
    if(p.main===0){
     keys();tap('KeyF');until(10);continue
    }
    keys(['KeyS']);until(14);continue
   }
   if(p.main===1&&shotOnce('village')){
    keys();until(90);return focus('village')
   }
   const door=c.nearby
   if(door&&(door===c.pin||['stash','spring'].includes(door.type))){
    keys();tap('KeyF');until(16);continue
   }
   if(p.hp<p.stat.hp*.52&&!a.healthCd&&p.cons[0])tap('Digit1')
   if(p.mp<26&&!a.manaCd&&p.cons[1])tap('Digit2')
   const monsters=b.units.filter(e=>!e.death&&!e.retired&&e.hp>0&&dist(a,e)<25).sort((x,y)=>dist(a,x)-dist(a,y))
   const u=monsters.find(e=>c.run?.active||(b.w.sight(a,e)||dist(a,e)<1.3)&&(dist(a,e)<4.46||dist(a,e)<12.3&&(e.aggro||c.quest?.camp===e.camp)))
   const dest=u||c.waypoint
   if(c.run&&lastRoom!==c.run.current){
    lastRoom=c.run.current;enteredAt=t;seen++
    if(lastRoom.kind==='B'){
     keys(directionAhead());until(129)
     if(!c.run.boss||!app.hud.challenge&&!options.resumeFight)throw Error('no live boss on cue')
     return focus('boss')
    }
    if(options.deep&&lastRoom.kind==='@')tap('KeyY')
    if(seen===1){keys();until(50);return focus('door')}
   }
   if(!dest){keys();until(20);continue}
   if(!c.run&&app.audio.current==='firstroad'&&shotOnce('firstroad'))return focus('firstroad')
   if(!u&&!c.run&&p.main===2&&a.z<113&&shotOnce('road'))return focus('road')
   const range=dist(a,dest)
   const yaw=Math.atan2(dest.x-a.x,dest.z-a.z)
   const direction=offset=>dirMap[(Math.round((yaw-lens.steer+(offset||0))*4/Math.PI)%8+8)%8]
   if(u?.data.boss&&!b.lock&&range<12.54)tap('Tab')
   if(!u&&b.lock)tap('Tab')
   if(u&&u.act&&!u.act.done&&u.act.wind-u.act.t<.166&&!a.dashCd&&!a.inv&&(u.elite||u.data.boss)){
    keys(direction(Math.PI*.51));tap('ShiftLeft');until(21);S.dodges++;continue
   }
   if(a.loft&&b.time<=a.loft.until&&t>=lifted&&!u?.data.boss&&!a.volley&&u){
    keys();tap('Space');lifted=t+2;until(11);continue
   }
   if(a.volley||a.act?.flight){keys(['KeyX']);until(8);continue}
   const chase=!u||range>1.77,close=!!u&&range<2.86
   if(chase&&!close){
    if(!stuck||t-stuck.t>1.5){
     if(stuck&&dist(stuck,a)<1.09){tries++;side=t+.602;cameraSide*=-1}
     stuck={x:a.x,z:a.z,t}
    }
   }else stuck=null
   keys([...(chase?direction(t<side?cameraSide*Math.PI*.545:0):[]),...(close?['KeyX']:[])])
   if(u&&range<3.1){
    if(!a.act&&!close&&range<2.91)tap('KeyX')
    if(a.act?.hit&&a.act.t>=a.act.last&&!b.queue.length&&!a.act.flight){
     for(const i of (options.deep?[3,4,2,0,1,5]:[2,0,1,3])){
      if(!p.skill[i]||a.cd[i]>.024||p.mp<[6,11,15,21,29,35][i])continue
      if(i===2&&monsters.filter(e=>dist(e,a)<6).length<2)continue
      tap('Key'+'ZEQRTG'[i]);S.queued++;break
     }
    }
   }
   until(7)
   if(!c.run&&b.combo>=2&&a.act?.cancelConfirmed&&shotOnce('strike'))return focus('strike')
   if(!c.run&&p.main===3&&b.combo>=5&&shotOnce('combo'))return focus('combo')
   if(c.run&&c.run.current.kind!=='B'&&t-enteredAt>.57&&b.combo>=4&&shotOnce('wave'))return focus('wave')
   if(c.run?.current.kind==='B'&&t-enteredAt>1.94&&a.act?.hit&&b.combo>1&&shotOnce('bossfight'))return focus('bossfight')
   if(tries>18||t>357)throw Error('no progress '+t)
  }
  if(app.modal||app.busy)keys()
  return focus(null)
 }
 window.drawAhead=(n)=>{keys();until(n)}
 app.frozen=true
}
