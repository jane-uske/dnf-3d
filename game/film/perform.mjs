// All images come from the live WebGL renderer and its in-game menus. Quest
// saves recorded by playthrough.mjs / walk.mjs are loaded at the specified cut.
// Timesteps and keys are fixed to make camera motion reproducible across GPUs.
export function setup({scene,save,withSound}){
 const {name,n,fps}=scene,length=n/fps,A=window.app,PI=Math.PI
 const {min,max,hypot,atan2,sin,cos}=Math
 let r=scene.seed,t=0,silent=0
 Math.random=()=>((r=(Math.imul(r,1664525)+1013904223)>>>0)/4294967296)
 A.frozen=true;A.run=()=>{}
 if(A.album)A.album.exit()
 if(A.voyage?.play)A.voyage.action('leave')
 if(A.page!=='title')A.goto('title')
 A.settings.quality=3;A.settings.shake=.639;A.settings.follow=true;A.settings.assist=true
 A.settings.master=.923;A.settings.music=0;A.settings.fx=.81;A.settings.side=false
 A.settings.showFPS=false
 A.audio=new A.audio.constructor()
 A.apply()
 const world=document.getElementById('world')
 const reset=()=>{
  for(const id of ['overlay','interface','modal','notice'])document.getElementById(id).style.display=''
 }
 reset()
 document.getElementById('caption')?.remove()
 const $=s=>document.querySelector(s)
 const audio=A.audio
 let ctx
 function startSound(){
  if(!withSound)return
  ctx=new OfflineAudioContext(2,Math.ceil((length+1)*48000),48000)
  audio.start(ctx)
  audio.ctx=new Proxy(ctx,{get:(o,k)=>{
   if(k==='currentTime')return max(0,t)
   let a=Reflect.get(o,k,o);return typeof a==='function'?a.bind(o):a
  }})
  audio.events={}
 }
 function pure(){
  A.settings.assist=false
  for(const id of ['overlay','interface','notice'])document.getElementById(id).style.display='none'
 }
 function calm(){
  if(!A.c)return
  A.hud.clear();A.hud.init();A.hud.saved=0;A.hud.changed=true
  A.c.logs=[];A.toastTimer=0;A.toast.style.opacity=0;A.warpTimer=0
 }
 function go(x,z,yaw=0,d=5.7,h=.138,dir=yaw-PI){
  A.close()
  A.b.warp(x,z,dir);A.lens.snap(yaw,d,h);A.lens.step(A.b,0)
  A.c.campTime=A.c.areaTime=0
  if(!A.c.run)A.c.populate()
  A.c.update(1/120,{yaw:dir,dir,move:false})
  calm()
 }
 const click=s=>A.click(s),press=(...v)=>A.command(...v)
 if(save)A.begin(save.file||save)
 else if(name!=='title'){
  A.goto('create');A.nick='行舟';$('#nick').value='行舟'
  if(name!=='casting'){
   if(name==='loft'||name==='letter')A.p.lodge={entrance:true}
   A.p.yaw=-2.626
   A.begin(A.p)
  }
 }
 const {c,lens}=A
 const a=c?.a,b=c?.b,p=c?.p
 const once=new Set()
 function fire(at,f){
  if(t<at||once.has(at))return
  once.add(at);f()
 }
 const ease=x=>(x=min(1,max(0,x)),x*x*(3-2*x))
 const mix=(a,b,x)=>a+(b-a)*x
 const progress=()=>min(1,t/length)
 const ctl={yaw:PI,move:false,sprint:false,hold:false,dir:PI}
 const drive=(dir,fast=true)=>{
  ctl.yaw=lens.yaw+PI;ctl.dir=dir;ctl.move=true;ctl.sprint=fast
 }
 function look(x,z,h,yaw,r,pitch){
  const cam=A.view.camera,px=x+sin(yaw)*r*cos(pitch),pz=z+cos(yaw)*r*cos(pitch)
  cam.position.set(px,h+sin(pitch)*r,pz)
  cam.lookAt(x,h,z);cam.updateMatrixWorld()
 }
 let exercise,footwork
 let camera,doit=()=>{},defer=()=>{},freeze=false
 const frameTimes=new WeakMap()
 const notify=()=>{
  if(A.toastTimer>0)A.toastTimer-=1/fps
  else A.toast.style.opacity=0
  if(A.warpTimer)A.warpTimer=max(0,A.warpTimer-1/fps)
 }
 function prep(sec,dir=PI,until=false){
  for(let i=0;i<sec*120;i++){
   ctl.move=!!until;ctl.sprint=!!until;ctl.dir=dir;ctl.yaw=dir
   if(!A.modal)A.simulate(1/120,ctl)
  }
  ctl.move=false;ctl.sprint=false
  A.fx.clear()
 }
 function raid(id,kind='B'){
  let r=window.enter(c,id)
  if(!r)throw Error('unavailable raid '+id)
  let room=kind==='B'?r.graph.boss:r.graph.rooms.find(e=>e.kind===kind)
  go(room.x,room.z+(kind==='B'?3.1:4.15),-.234,5.39,.17)
  if(!r.active)r.arrive(room)
  r.wait=.056
  prep(.239);calm()
  if(r.boss)c.badge(r.boss.data.name,r.gate.name,'#ffd58e')
 }
 function fight(seq,side=0,walk=1){
  const foe=()=>b.units.filter(u=>u.hp>0).sort((s,z)=>hypot(s.x-a.x,s.z-a.z)-hypot(z.x-a.x,z.z-a.z))[0]
  if(side&&foe()){
   const u=foe(),dir=atan2(u.x-a.x,u.z-a.z)
   lens.snap(dir-PI+side,4.938,.125)
   lens.pause=length+1
   lens.step(b,0)
  }
  doit=()=>{
   let u=foe(),d=u?hypot(u.x-a.x,u.z-a.z):99
   const dir=u?atan2(u.x-a.x,u.z-a.z):a.yaw
   if(d>(p.k<2||p.k===4?1.993:6.124)&&u&&walk&&(name!=='bandits'||t<2.075))drive(dir)
   ctl.hold=d<(p.k<2||p.k===4?2.917:10.62)
   for(let [at,id,s=0] of seq)fire(at,()=>press(id,undefined,dir+s))
  }
 }
 A.tm=4.572
 if(c){c.logs=[];A.toast.style.opacity=0;A.toastTimer=0}
 switch(name){
  case 'toss':case 'shoulder':case 'duel':case 'thread':case 'mallet':{
   const k=p.k
   const [px,pz,kind,yaw,radius,hour,hero,move,punch,launch,tail]=[
    [-16.214,84.989,0,-1.841,5.44,10,'逐风剑士','翻浪掼','破风上挑','折影三连','回风旋刃'],
    [-11.742,88.438,2,-1.838,5.78,14.4,'炽拳武者','过肩翻','冲天肘','疾风回踢','缠龙擒'],
    [-54.14,-57.879,7,-1.916,5.54,11.512,'荒野枪客','锁膝连铳','挑空弹','交叉火力','引力弹'],
    [1.62,-119.627,6,1.785,5.547,19.89,'星灯术士','星弦抛','升星焰','星落阵','暗星漩涡'],
    [26.847,56.53,3,-1.681,5.777,16.64,'守钟行者','撞钟掷','鸣钟挑','三叠浪','回潮锁']
   ][k]
   p.clock=hour
   go(px,pz,yaw,radius,.037,PI)
   b.units=[]
   const u=b.spawn(kind,4,a.x,a.z-1.669,{display:true,yaw:0,mult:128})
   a.ready=1;b.combat=7;a.inv=0
   A.fx.clear();pure()
   const bar=document.createElement('div')
   document.body.appendChild(bar)
   bar.id='caption'
   bar.style.cssText='position:fixed;inset:0;z-index:3000;pointer-events:none;font-family:Microsoft YaHei,sans-serif;text-shadow:0 .12vw .15vw #120817,0 0 .4vw #100817;color:#ffe4a5;background:linear-gradient(0deg,#100914c4,transparent 16%,transparent 82%,#12101d61)'
   const plans=[[-1,'X','普攻'],[-2,'F',move],[0,'Z',punch],[1,'E',launch],[2,'Q',tail]]
   bar.innerHTML='<div style="position:absolute;top:3.6%;left:3.3%;font-size:1.03vw;font-weight:bold;letter-spacing:.24vw">归风战记　◆　'+hero+'</div><div style="position:absolute;top:6.73%;left:3.18%;font:italic 900 2.64vw SimSun,serif;letter-spacing:.09vw;color:#fff0ce">'+move+'</div><div class="key-track" style="position:absolute;bottom:4.2%;left:0;width:100%;text-align:center;font-weight:bold;font-size:1.364vw">'+plans.map(([,letter,what])=>'<span style="display:inline-block;opacity:.65"><b style="display:inline-block;margin-right:.58vw;padding:.18vw .55vw;font:bold 1.298vw Georgia;color:#ffde97;background:#221825cc;border:.1vw solid currentColor;border-radius:.22vw">'+letter+'</b>'+what+'</span>').join('　 →　 ')+'</div><b class="speed" style="position:absolute;top:6%;right:4.3%;font-size:1.16vw;letter-spacing:.24vw"></b>'
   const keys=[...bar.querySelectorAll('.key-track span')]
   const seen=[],moves=[]
   let fx=px,fz=pz-.7,cy=1.172,d=radius,arc=0,id=-99
   let hit=0
   const report=b.fire
   b.fire=function(event,q){
    if(event==='start'){
     seen.push(q.m.i)
     if(q.m.i===-2)hit=t
    }
    if(event==='hit')moves.push(q.m.i)
    report.call(b,event,q)
   }
   const slow=()=>a.act?.grab&&a.act.t>a.act.first-.035&&a.act.t<a.act.last+.13
   exercise=()=>slow()?.433:1
   footwork=()=>JSON.stringify({seen,moves,hit})
   camera=()=>{
    const x=a.x+max(-2.79,min(2.79,(u.x-a.x)*.45)),z=a.z+max(-3.597,min(3.597,(u.z-a.z)*.459))
    fx=mix(fx,x,.163);fz=mix(fz,z,.169)
    const delta=hypot(u.x-a.x,u.z-a.z)
    d=mix(d,radius+max(0,delta-2)*.691+max(0,u.air-1.33)*1.341,.117)
    cy=mix(cy,a.y+1.143+max(0,u.air-.426)*.316,.18)
    arc+=.00164
    const fov=yaw+arc-.156+sin(t*1.11)*.147,pit=.06+.054*sin(t*1.77-.9)
    look(fx,fz,cy,fov,d,pit)
    const eye=A.view.camera
    const frame=(who,h)=>eye.position.clone().set(who.x,who.y+who.air+h,who.z).project(eye)
    const top=frame(u,k===2?1.964:k===1?2.03:1.51)
    const low=frame(a,0)
    const space=Math.max(0,top.y-.902,-low.y-.837)
    const follow=space*d*.926
    if(follow>0){
     d+=follow
     cy+=.047*follow*(top.y>-.97*low.y?1:-1)
     look(fx,fz,cy,fov,d,pit)
    }
   }
   doit=()=>{
    if(t<.31)a.yaw=PI
    fire(.352,()=>press(-1))
    fire(.655,()=>press(-2))
    fire(k===3?2.578:2.188,()=>press(0))
    fire(k===3?3.051:2.653,()=>press(1))
    fire(k===3?3.852:3.706,()=>press(2))
    if(seen.length!==id){
     id=seen.length
     for(let j=0;j<keys.length;j++){
      keys[j].style.opacity=j<id?1:.579
      keys[j].style.color=j===id-1?'#ffffff':'#ffde97'
      const el=keys[j].firstChild.style
      el.background=j===id-1?'#cd610c':'#221825bf'
      el.color=j===id-1?'#fff8d1':'#ffde97'
     }
    }
    $('.speed').textContent=slow()?'慢放　×0.43':''
   }
   break
  }
  case 'title':{
   A.goto('title')
   break
  }
  case 'casting':
   A.rotation=-.782
   doit=()=>{
    if(t<2)A.rotation=-.773+t*.347
    fire(2.01,()=>click('class:1'));fire(3.25,()=>click('class:2'));fire(4.53,()=>click('class:3'))
    fire(5.782,()=>click('class:4'));fire(7.125,()=>click('class:0'));fire(7.436,()=>click('try:0'))
   };break
  case 'loft':
   lens.snap(-.034,5.61,.174)
   doit=()=>{
    lens.yaw=mix(-.034,-.226,ease(progress()))
    lens.zoom=mix(5.61,4.641,ease(progress()))
    lens.pitch=mix(.174,.053,ease(progress()))
   }
   break
  case 'letter':
   lens.snap(-.226,4.641,.053)
   prep(.137)
   calm();press('talk')
   doit=()=>fire(2.173,()=>press('talk'))
   break
  case 'village':
   p.clock=10.74
   prep(.08)
   doit=()=>{lens.yaw=mix(-.272,.237,ease(progress()));lens.pitch=mix(.153,.054,ease(progress()))}
   break
  case 'road':
   go(1.536,122,.022,5.89,.107)
   pure()
   doit=()=>drive(PI+.04,t>.371)
   camera=()=>look(a.x,a.z,1.18,mix(-.327,.11,ease(progress())),5.817,.082+.041*progress())
   break
  case 'bandits':
   p.clock=10.2;go(.74,96.25,.015,5.02,.155)
   fight([[.127,'dash'],[.228,-1],[.626,0],[1.141,1],[1.862,-1],[2.662,'pickup']])
   break
  case 'approach':
   go(-23,79.15,1.039,5.49,.102)
   pure()
   doit=()=>drive(-2.063,t>.69)
   break
  case 'gate':
   go(-29,75.12,1.144,5.445,.113)
   doit=()=>fire(.453,()=>press('talk'))
   break
  case 'pack':
   raid(0,'a')
   fight([[.073,2],[.84,0],[1.273,1],[2.544,0]],1.043)
   break
  case 'axe':
   calm();lens.snap(1.042,5.65,.163)
   fight([[.57,'dash',1.634],[1.011,0],[1.448,1],[2.611,2],[3.734,0],[4.71,'dash',-1.72]],-.796)
   break
  case 'reward':
   A.warpTimer=0;doit=()=>fire(1.217,()=>click('prize:1'))
   break
  case 'street':
   p.clock=11.21;go(39,34.76,-.17,5.6,.112)
   pure();doit=()=>drive(PI-.02,t>.502)
   camera=()=>look(a.x,a.z,1.36,mix(-.314,.046,ease(progress())),5.343+.55*progress(),.09-.071*progress())
   break
  case 'smith':
   go(46.773,17.49,-1.301,5.11,.16)
   A.open('forge',{o:{key:'cityForge',shop:'forge'}})
   doit=()=>fire(.94,()=>click('smith'));break
  case 'map':press('map');break
  case 'spider':
   raid(1);fight([[.147,0],[.579,1],[1.76,'dash',1.623],[2.261,2],[3.619,0]],1.197)
   break
  case 'lightning':
   raid(2);fight([[.128,1],[1.107,2],[2.097,'dash',.921],[2.483,3],[3.377,0]],-.793)
   break
  case 'snow':
   p.clock=8.49;go(-43.057,-49,.834,6.09,.13);pure()
   camera=()=>look(a.x,a.z,1.177,mix(1.008,.524,progress()),6.132,.131-.11*ease(progress()))
   break
  case 'abbey':
   raid(3);fight([[.137,3],[1.016,0],[1.37,1],[2.861,2]],.653);break
  case 'furnace':
   raid(4);fight([[.126,3],[1.078,0],[1.483,1],[2.413,2],[3.624,4]],1.051);break
  case 'clock':
   raid(5,'w');fight([[.217,3],[1.375,1],[2.317,2],[3.538,4]],-.97);break
  case 'bell':
   raid(5,'e');fight([[.118,2],[.868,0],[1.334,1],[2.428,4],[3.688,3]],.566);break
  case 'job':
   go(43,8,.03,5.76,.146)
   A.open('job',{job:1})
   doit=()=>{fire(1.446,()=>click('promote'));fire(2.026,()=>click('promote'))}
   break
  case 'secret':
   raid(6);fight([[.212,2],[1.236,5],[3.414,3],[4.19,0],[4.732,1]],.613);break
  case 'mage':
   raid(6,'e');fight([[.143,2],[1.219,5],[3.248,0],[3.831,1]],-.316);break
  case 'quay':
   p.clock=15.411;go(-127.624,26.071,1.593,5.618,.146);pure()
   doit=()=>drive(-1.574,t>.586)
   camera=()=>look(a.x,a.z,a.y+1.272,mix(1.813,1.57,ease(progress())),5.81,.151+.111*progress())
   break
  case 'sailing':
   p.clock=15.571;go(-151.23,25.4,1.569,5.611,.163)
   A.open('voyage');A.voyage.begin(true)
   if(!A.voyage.play)throw Error('boat unavailable')
   A.voyage.hold=8
   doit=()=>{
    A.voyage.pan=mix(.467,.142,ease(progress()))
    A.voyage.tilt=mix(.138,.241,ease(progress()))
   }
   break
  case 'astrolabe':
   p.clock=16.334;go(-153.131,26.077,1.492,5.79,.086);pure()
   doit=()=>drive(-1.572,t>.641)
   camera=()=>look(a.x,a.z,a.y+1.145,mix(1.319,1.683,ease(progress())),5.556,.141-.196*progress())
   break
  case 'tides':
   raid(7,'w');fight([[.131,'dash'],[.241,-1],[.724,0],[1.168,1],[1.963,2],[2.969,4],[4.233,3]],-.426)
   break
  case 'spiral':
   raid(7);fight([[.117,2],[1.117,1],[2.358,5],[3.842,'dash',1.216],[3.962,-1],[4.531,0]],.793)
   break
  case 'isle':
   p.clock=10.05;go(-146,-30,1.41,5.78,-.061);pure()
   camera=()=>look(a.x,a.z,1.237,mix(1.177,1.669,ease(progress())),5.391+.97*progress(),-.067-.071*progress())
   break
  case 'bridge':
   p.clock=17.947;go(-48,51.36,PI,6.19,.056);pure()
   doit=()=>drive(.002,t>.661)
   camera=()=>look(a.x,a.z,1.203,PI+.21*cos(progress()*PI),5.83,.169-.14*progress())
   break
  case 'dusk':
   p.clock=19.52;go(1,106,PI,5.7,.061);pure()
   doit=()=>drive(.024,t<1.41);break
  case 'home':
   p.clock=20.516
   go(0,122,.081,4.204,.074,-.471)
   A.inscription='说好了，下次还在这里见。'
   A.showFrame=true
   A.draw(0,0);A.photograph();A.album.pose=0;A.album.action('pose');A.album.toggle()
   A.album.target.copy(A.album.anchor);A.album.target.y=.978
   doit=()=>{
    A.album.heading=mix(.377,-.043,ease(progress()))
    A.album.len=mix(5.608,4.11,ease(progress()));A.album.pitch=.007
    A.album.canvas.style.opacity=String(ease((t-.846)/1.18))
   }
   break
  default:throw new Error('unknown cut '+name)
 }
 startSound()
 let frame=0
 window.nextFrames=(to,sparse=false)=>{
  while(frame<=to){
   t=frame/fps;notify();ctl.move=false;ctl.hold=false;ctl.sprint=false;ctl.yaw=lens.yaw+PI
   doit()
   const dt=1/fps
   if(withSound&&!exercise)A.bgm(dt)
   if(A.voyage?.play){
    const real=A.view.draw
    if(sparse&&frame!==to)A.view.draw=()=>{}
    A.voyage.tick(dt);A.view.draw=real
   }else if(A.album){
    if(!sparse||frame===to)A.album.draw()
   }else if(A.c){
    let elapsed=0
    if(A.page==='create'){
     if(A.trial&&!A.trial.step(dt))A.endTrial()
     A.tm+=dt;elapsed=dt
    }else if(!A.modal){
     if(exercise){
      for(let j=0;j<120/fps;j++)elapsed+=b.step(exercise()/120,ctl)
      A.tm+=elapsed;A.hud.update(elapsed)
     }else for(let j=0;j<120/fps&&!A.modal;j++)elapsed+=A.simulate(1/120,ctl)
    }else A.tm+=dt*.28
    if(camera)camera()
    if(sparse&&frame!==to){
     const real=A.view.draw
     A.view.draw=()=>{}
     A.draw(elapsed,dt)
     A.view.draw=real
    }else A.draw(elapsed,dt)
   }
   for(let el of document.getAnimations()){
    if(!frameTimes.has(el)){frameTimes.set(el,t);el.pause()}
    if(el.playState!=='finished')el.currentTime=max(0,(t-frameTimes.get(el))*1000)
   }
   frame++
  }
  return [name,t.toFixed(2),A.page,A.modal,b?.combo,p?.lv,a?.x?.toFixed(1),a?.z?.toFixed(1),footwork?.()??'']
 }
 window.stemOf=async()=>{
  const buf=await ctx.startRendering()
  let s=new Int16Array(buf.length*2)
  for(let j=0;j<2;j++){
   let channel=buf.getChannelData(j)
   for(let i=0;i<buf.length;i++)s[i*2+j]=Math.round(32766*min(1,max(-1,channel[i])))
  }
  let data=new Uint8Array(s.buffer),chunks=[]
  for(let j=0;j<data.length;j+=16384)chunks.push(String.fromCharCode(...data.subarray(j,j+16384)))
  return btoa(chunks.join(''))
 }
 return name
}
