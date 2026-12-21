// Use the browser's media pipeline for full-length tracks. Each player keeps the
// same audio element after the first tap. The original sample mixer stays intact.
const streams=new WeakMap()
export function playMusic(sound,ctx,chan,url,fallback){
 let box=streams.get(ctx)
 if(!box){
  try{
   const el=new Audio()
   el.loop=true;el.preload='auto';el.playsInline=true
   box={el,source:ctx.createMediaElementSource(el)}
   streams.set(ctx,box)
   document.addEventListener('visibilitychange',()=>{
    if(document.hidden)el.pause()
    else if(box.key&&sound.songBus===box.key)el.play().catch(()=>{})
   })
   window.addEventListener('pagehide',()=>el.pause())
   window.addEventListener('pageshow',()=>{if(box.key&&sound.songBus===box.key&&!document.hidden)el.play().catch(()=>{})})
  }catch{fallback();return}
 }
 const {el,source}=box
 const meter=ctx.createAnalyser(),level=ctx.createGain()
 meter.fftSize=1024;level.gain.value=.824
 source.disconnect();source.connect(meter);meter.connect(level);level.connect(chan)
 box.key=chan;sound.meter=meter
 let retired=false,timer
 function leave(){
  if(retired)return
  retired=true;clearTimeout(timer);meter.disconnect();level.disconnect()
  if(box.key!==chan)return
  box.key=null;el.onplaying=el.onerror=null;el.pause();el.removeAttribute('src');el.load()
  source.disconnect()
 }
 function fail(){
  if(retired||sound.songBus!==chan||box.key!==chan)return
  leave();sound.player=null;sound.meter=null
  fallback()
 }
 function live(){
  if(retired||sound.songBus!==chan||box.key!==chan)return
  clearTimeout(timer);sound.trackStart=ctx.currentTime-el.currentTime;sound.onTrack?.()
 }
 el.onplaying=live;el.onerror=fail
 sound.player={stop(when){const delay=Math.max(0,when-ctx.currentTime);clearTimeout(timer);if(delay>0)setTimeout(leave,delay*1000);else leave()}}
 timer=setTimeout(()=>{if(!document.hidden&&el.readyState<2)fail()},12500)
 el.src=url
 el.play().catch(()=>{if(!document.hidden)fail()})
}


// The same scene mapping remains playable in browsers without Web Audio.
// Fall back only when a context is unavailable and release short sounds on exit.
export class NativePlayer{
 constructor(bus){
  this.bus=bus;this.el=new Audio();this.el.loop=true;this.el.playsInline=true
  this.channel=new Set();this.old=new Map();this.effectURLs=new WeakMap()
  this.el.onplaying=()=>{bus.player=this.el;bus.onTrack?.()}
  this.el.onerror=()=>{if(this.el.getAttribute('src')){bus.player=null;bus.onTrack?.()}}
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden)this.pause()
   else this.resume()
  })
  window.addEventListener('pagehide',()=>this.pause())
  window.addEventListener('pageshow',()=>this.resume())
 }
 update(){
  const {master,music,fx}=this.bus
  this.el.volume=Math.min(1,master*music*.82)
  this.el.muted=!master||!music
  for(const a of this.channel)a.volume=Math.min(1,master*fx*a.level)
 }
 pause(){this.el.pause();for(const a of [...this.channel])a.clean()}
 resume(){
  if(!document.hidden&&this.el.paused&&this.el.getAttribute('src'))this.el.play().catch(()=>{})
 }
 play(key,force=false){
  const b=this.bus,el=this.el
  if(!force&&b.current===key){this.resume();return}
  b.player=null;b.current=key;b.sourceFile=b.external?.get(key)
  b.streaming=!!b.sourceFile
  el.pause()
  if(this.blob){URL.revokeObjectURL(this.blob);this.blob=null}
  const file=b.sourceFile?.blob
  if(file){
   el.src=file.url||(this.blob=URL.createObjectURL(file))
   this.update();this.resume()
  }else el.removeAttribute('src')
  b.onTrack?.()
 }
 cue(key,level=.5){
  const b=this.bus,now=performance.now(),f=b.external.get(key)
  if(!b.master||!b.fx||!f||document.hidden||this.channel.size>=8||now<(this.old.get(key)||0))return
  this.old.set(key,now+78)
  const el=new Audio()
  this.channel.add(el)
  el.level=level*(f.level||1)
  this.update()
  let timer
  el.onerror=el.onended=el.clean=()=>{
   clearTimeout(timer);this.channel.delete(el);el.pause();el.removeAttribute('src');el.onended=el.onerror=null
  }
  timer=setTimeout(el.clean,16000)
  const source=f.blob
  let ready=this.effectURLs.get(source)
  if(!ready){
   ready=source.arrayBuffer().then(bytes=>URL.createObjectURL(new Blob([bytes],{type:source.type||'audio/mpeg'})))
   this.effectURLs.set(source,ready)
  }
  ready.then(url=>{
   if(!this.channel.has(el)||document.hidden)return
   el.src=url;el.play().catch(el.clean)
  }).catch(el.clean)
  return {stop:el.clean}
 }
 event(key,q,b){
  const hit={swing:['blade','fist','gun','rune','mallet'][b.p.k],start:['upperFX','stepFX','shadeFX','darkFX','crushFX','danceFX'][q.m?.i],impact:'cut',jump:'swish',dash:'swish',kill:q.u?.data?.boss?'bossDown':'gobDown',phase:'bossPhase',rupture:'stagger',enemyHit:'thump',cancelHit:'shear',hurt:'thump',enemyAttack:q.u?.data?.boss?'bossAxe':'gobStrike'}
  if(hit[key])this.cue(hit[key],.48)
 }
}

