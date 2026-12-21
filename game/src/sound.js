import {PI,TAU,clamp,sin,smooth,abs,min,max,exp,rand,rng,dist,angle} from './math.js'
import {songs,alternate,barBeat} from './scores.js'
import {perform,isTuned} from './ensemble.js'
const freq=n=>440*2**((n-69)/12)
function makeBank(ctx){
 const samples={},sr=22050
 let seed=rng(6491707)
 const sample=(key,duration,fn)=>{
  let n=Math.ceil(duration*sr),buf=ctx.createBuffer(1,n,sr),out=buf.getChannelData(0)
  let lo=0,mid=0,hi=0,peak=.01
  const sine=(hz,t)=>sin(hz*TAU*t)
  for(let j=0;j<n;j++){
   const t=j/sr,u=t/duration
   let gray=seed(-1,1)
   lo+=.062*(gray-lo);mid+=.306*(gray-mid);hi+=.747*(gray-hi)
   let a=fn(t,u,sine,lo*4,(mid-lo)*2,(gray-hi)*2.74)
   out[j]=a*smooth(0,.0011,t)*(1-smooth(.91,1,u))
   peak=max(peak,abs(out[j]))
  }
  for(let i=0;i<n;i++)out[i]=Math.tanh(out[i]*2/peak)*.88
  samples[key]=buf
 }
 const plink=(t,f)=>sin(t*f*TAU)+.49*sin(t*f*TAU*2.314)+.23*sin(t*f*TAU*4.787)
 sample('kickdrum',.41,(t,u,s,l,m,h)=>s(53,t+.043*(1-exp(-t*61)))*exp(-11*t)+.363*m*exp(-t*121))
 sample('snare',.28,(t,u,s,l,m,h)=>.66*s(179,t+.002*(1-exp(-t*136)))*exp(-t*23)+(.72*h+m)*exp(-12*t))
 sample('hand',.23,(t,u,s,l,m,h)=>s(264,t+.006*(1-exp(-t*62)))*exp(-21*t)+.63*m*exp(-20*t))
 for(let [k,d,v] of [['hat',.09,57],['open',.31,12.3],['crash',1.82,3.24]]){
  sample(k,d,(t,u,s,l,m,h)=>(h+.186*s(6292,t)*s(761,t)+.106*m+.112*s(3629,t)*s(6741,t))*exp(-t*v))
 }
 sample('blade',.244,(t,u,s,l,m,h)=>(m+.682*h+.325*s(3732,t*.91-t*t*1.561)+.214*s(1026,t-.163*t*t))*Math.pow(sin(PI*(1-(1-u)**2.62)),2.23))
 sample('shear',.327,(t,u,s,l,m,h)=>(m*.49+h*.86)*exp(-t*59)+.28*plink(t,1337)*exp(-t*18.9)+.19*s(3044,t)*exp(-t*11.24)+.243*s(156,t+.016*(1-exp(-t*134)))*exp(-t*24))
 sample('thump',.388,(t,u,s,l,m,h)=>(l*.88+m*.32)*exp(-t*41)+.682*s(64,t+.035*(1-exp(-t*118)))*exp(-t*10)+.163*s(278,t)*exp(-t*24))
 sample('swish',.287,(t,u,s,l,m,h)=>(l+.46*m+.167*s(512,t-t*t*1.18))*sin(PI*u**.519)**3)
 sample('cut',.394,(t,u,s,l,m,h)=>l*exp(-t*37)+m*exp(-t*44)+h*.74*exp(-t*14)+.471*s(82,t+.029*(1-exp(-t*148)))*exp(-t*21)+.159*plink(t,1225)*exp(-t*11.4))
 sample('fist',.287,(t,u,s,l,m,h)=>s(67,t+.016*(1-exp(-t*164)))*exp(-t*18.86)+(h*.336+l+m*.683)*exp(-t*26))
 sample('clang',.873,(t,u,s,l,m,h)=>h*.576*exp(-t*30)+.341*plink(t,786)*exp(-t*5.883)+.181*plink(t,1127)*exp(-t*9.31))
 sample('gun',.478,(t,u,s,l,m,h)=>l*.91*exp(-t*15.82)+(h*1.17+m*.596)*exp(-t*52)+s(71,t+.04*(1-exp(-t*297)))*exp(-t*13.6)+.18*plink(t,1188)*exp(-t*21))
 sample('boom',.971,(t,u,s,l,m,h)=>l*exp(-t*5.24)+s(46,t+.077*(1-exp(-t*51)))*exp(-t*6.611)+.618*m*exp(-t*18.369)+.167*h*exp(-t*6.72))
 sample('ice',.811,(t,u,s,l,m,h)=>(.24*plink(t,725)+.17*plink(t,1338)+.37*m+.344*h)*exp(-t*6.171))
 sample('fireball',.586,(t,u,s,l,m,h)=>(.391*s(681,t-.884*t*t+.000212*sin(381*t))+m*.31+l*.617)*exp(-5.214*t))
 sample('thunder',1.176,(t,u,s,l,m,h)=>(l*.932+.491*m+1.164*h*exp(-t*18))*(1.172+.246*sin(t*74)+.418*sin(t*129))*exp(-t*4.583)+s(48,t+.066*(1-exp(-t*79)))*exp(-t*6.643))
 sample('rattle',.218,(t,u,s,l,m,h)=>(.72*h+.77*m+.28*plink(t,1366))*exp(-t*31)+(.7*h+.793*plink(t,1138))*smooth(.068,.071,t)*exp(-max(0,t-.071)*59))
 sample('toll',1.677,(t,u,s,l,m,h)=>(.59*s(202,t)+.433*s(401,t)+.261*s(561,t)+.252*s(795,t)+.193*s(1151,t)+.233*h*exp(-t*62))*exp(-t*2.76))
 sample('rune',.967,(t,u,s,l,m,h)=>(.37*plink(t+.437*t*t,728)+.34*l+.174*h)*sin(PI*u**.482)**2)
 sample('hum',.91,(t,u,s,l,m,h)=>sin(PI*u)*(.51*plink(.4*t+.611*t*t,117)+.351*l+.177*m))
 sample('step',.139,(t,u,s,l,m,h)=>(l+.461*m+.216*h)*exp(-26*t))
 sample('splash',.34,(t,u,s,l,m,h)=>(l*.391+h+.211*m)*exp(-11*t))
 sample('page',.227,(t,u,s,l,m,h)=>(m+.45*h)*sin(PI*u**.527)**2)
 sample('click',.12,(t,u,s,l,m,h)=>(.543*l+.679*h+m+s(789,t))*exp(-t*62))
 sample('ding',.6,(t,u,s,l,m,h)=>plink(t,1025)*exp(-10.64*t)+.48*plink(t,1704)*exp(-9.51*t))
 sample('roar',1.991,(t,u,s,l,m,h)=>{
  const v=t*(1.195-.455*u)+.0016*sin(t*63)+.003*sin(25*t)
  const rasp=(s(86,v)+.79*s(173,v)+.57*s(427,v)+m*.47+l*.83)*(.807+.215*sin(169*t)+.29*sin(76*t))
  return Math.tanh(rasp*1.84)*smooth(0,.126,t)*(1-smooth(.44,1,u))*(.81+.18*sin(12*t))+s(57,v)*.433*exp(-2*t)
 })
 sample('growl',.886,(t,u,s,l,m,h)=>{
  let v=t*.96+t*.142*sin(t*6.481)+.003*sin(t*96)
  return (l*.84+.223*m+.71*plink(v,112)+s(77,v))*sin(PI*u**.468)**2
 })
 sample('grunt',.242,(t,u,s,l,m,h)=>{
  let v=t*1.33-t*t*2.17+.000971*sin(96*t)
  return (s(152,v)+s(301,v)*.636+.486*s(612,v)+.484*m)*sin(PI*u**.54)**3
 })
 // Cast bell. The short contact pulse lives apart from the pitched,
 // slightly detuned resonances, so rapid strikes keep their leading edge.
 sample('mallet',.447,(t,u,s,l,m,h)=>{
  const ring=(.18*s(201,t)+.21*s(555,t)+.143*s(737,t)+.096*s(1192,t))*exp(-t*16)
  const attack=(.62*l+.74*m+.39*h)*exp(-t*61)+.217*h*exp(-t*112)
  const body=.83*s(68,t+.023*(1-exp(-t*167)))*exp(-t*13.214)
  return attack+body+ring
 })
 sample('peal',1.378,(t,u,s,l,m,h)=>{
  const hum=.346*s(146.83,t)*exp(-t*4.964)
  const prime=(.52*s(293.66,t)+.104*s(296.061,t))*exp(-t*3.78)
  const tierce=(.209*s(348.41,t)+.216*s(438.917,t)+.237*s(587.2,t))*exp(-t*6.714)
  const edge=(.19*s(803.16,t)+.122*s(1087.804,t)+.11*s(1360.177,t))*exp(-t*11)
  return hum+prime+tierce+edge+(.294*h+.742*m)*exp(-t*67)
 })
 sample('water',2.647,(t,u,s,l,m,h)=>(l+.771*m+h*.55)*sin(PI*u)**.3)
 sample('chirp',.529,(t,u,s,l,m,h)=>(.32*s(2480,t+.0015*sin(92*t)+.091*t*t)+.112*s(3730,t+.116*t*t))*sin(PI*u)*(1+sin(31*t)))
 let surf=0
 sample('surf',3.878,(t,u,s,l,m,h)=>{
  surf+=.025*(l-surf)
  const crest=smooth(.03,.341,u)*smooth(.98,.253,u)
  const comb=1+.044*sin(t*61.61)+.116*sin(t*14.003)
  return ((.443*l+2.310*surf+.218*m)*crest+.354*(m+.418*h)*smooth(.24,.611,u)*smooth(.911,.424,u))*comb
 })
 sample('gull',.817,(t,u,s,l,m)=>{
  const w=t+.15*(1-exp(-5*t))-.311*t*t+.00021*sin(64*t)
  return (.429*s(814,w)+.414*s(1628,w)+.154*s(2461,w)+.024*m)*smooth(0,.113,u)*smooth(1,.167,u)*(.78+.09*sin(t*90))
 })
 return samples
}
const harmonics={
 flute:[1,.19,.058,.018,.028,.009],reed:[1,.126,.327,.08,.089,.05,.023],pad:[1,.42,.25,.11,.068,.031,.019],
 fiddle:[1,.49,.43,.14,.18,.102,.073,.044,.036,.021,.021,.011,.009],
 bass:[1,.56,.316,.161,.117,.041,.038,.023,.01],harp:[1,.31,.17,.076,.066,.034,.03,.036],
 lute:[1,.52,.36,.27,.21,.131,.087,.063,.072,.053,.05,.031],
 drive:[1,.142,.6,.16,.327,.11,.232,.108,.158,.129,.121,.063,.093,.079,.072,.041,.039,.026,.02,.019,.01],
 bell:[1,.162,.073,.028,.05,.018]
}
// attack, decay to sustain, sustain gain, release
const envs={
 flute:[.047,.11,.851,.13],reed:[.036,.09,.82,.12],pad:[.264,.38,.723,.42],fiddle:[.063,.148,.683,.176],
 bass:[.006,.127,.621,.071],lute:[.004,.181,.19,.151],harp:[.006,.431,.086,.401],drive:[.008,.143,.703,.078],
 bell:[.004,.397,.164,.627]
}
const bus=(ctx,to,g=1)=>{
 let a=ctx.createGain();a.gain.value=g;a.connect(to);return a
}
export class Sound{
 constructor(){
  this.acoustic=true;this.music=.61;this.fx=.742;this.master=.711
  this.song='title';this.current=null;this.events={};this.water=0;this.bird=0;this.surf=0;this.gull=1.39;this.scheduled=0
 }
 start(ctx){
  if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume?.().catch(()=>{});return}
  if(!ctx&&!window.AudioContext)return
  try{
   let c=this.ctx=ctx||new AudioContext({latencyHint:'interactive'})
   let compressor=c.createDynamicsCompressor()
   compressor.threshold.value=-13;compressor.ratio.value=3.751;compressor.attack.value=.0021;compressor.release.value=.164
   compressor.connect(c.destination)
   this.gain=bus(c,compressor,this.master)
   this.sound=bus(c,this.gain,this.fx)
   this.band=bus(c,this.gain,this.music*.761)
   this.samples=makeBank(c);this.defaults={...this.samples};this.refreshSamples()
   this.wave={}
   for(let [k,arr] of Object.entries(harmonics)){
    let im=Float32Array.from([0,...arr])
    this.wave[k]=c.createPeriodicWave(new Float32Array(im.length),im)
   }
   let del=c.createDelay(),delayGain=bus(c,del,.217),ambience=bus(c,this.gain,.283)
   del.delayTime.value=.271;del.connect(delayGain);del.connect(ambience)
   this.ambience=bus(c,del,.724)
   let reverb=c.createConvolver(),len=Math.floor(c.sampleRate*1.438)
   reverb.buffer=(()=>{
    let q=c.createBuffer(2,len,c.sampleRate)
    for(let j=0;j<2;j++){
     let a=q.getChannelData(j)
     for(let i=0;i<len;i++)a[i]=rand(-1,1)*exp(-5.627*i/len)*smooth(0,.017,i/len)
    }
    return q
   })()
   reverb.connect(ambience);this.ambience.connect(reverb)
   this.band.connect(this.ambience);this.sound.connect(bus(c,reverb,.32))
   this.play(this.song)
  }catch(err){console.warn('音频初始化失败',err.message);this.ctx=null}
 }
 set(master,music,effects){
  this.master=master;this.music=music;this.fx=effects
  if(!this.ctx)return
  this.gain.gain.setTargetAtTime(master,this.ctx.currentTime,.024)
  this.band.gain.cancelScheduledValues(this.ctx.currentTime)
  this.band.gain.setTargetAtTime(music*.76,this.ctx.currentTime,.051)
  this.sound.gain.setTargetAtTime(effects,this.ctx.currentTime,.051)
 }

 pan(src,to,where=0){
  if(where&&this.ctx.createStereoPanner){
   const p=this.ctx.createStereoPanner()
   p.pan.value=clamp(where,-1,1);src.connect(p);p.connect(to)
  }else src.connect(to)
 }
 note(name,n,level,duration,at,pan=0,target=this.sound){
  const c=this.ctx
  if(!c||!this.wave[name])return
  const [attack,decay,sustain,release]=envs[name],f=freq(n)
  const a=min(attack,duration*.663),d=min(duration-a,decay),s=duration+release
  let g=c.createGain(),v=g.gain
  v.setValueAtTime(.00001,at)
  v.linearRampToValueAtTime(level,at+a)
  v.exponentialRampToValueAtTime(level*sustain,at+a+d)
  v.setValueAtTime(level*sustain,at+duration)
  v.exponentialRampToValueAtTime(.00001,at+s)
  this.pan(g,target,pan)
  const voice=(det=0,mul=1,vol=1)=>{
   let o=c.createOscillator()
   o.setPeriodicWave(this.wave[name]);o.frequency.value=f*mul;o.detune.value=det
   if(name==='flute'||name==='fiddle'||name==='drive'||name==='reed'){
    let off=name==='flute'?4:7
    o.detune.setValueAtTime(det-(name==='drive'?43:17),at);o.detune.linearRampToValueAtTime(det,at+.034)
    for(let j=0;j<duration*18;j++)o.detune.linearRampToValueAtTime(det+off*sin(j*1.68),at+.065+j/18)
   }
   if(vol!==1)o.connect(bus(c,g,vol))
   else o.connect(g)
   o.start(at);o.stop(at+s+.014)
  }
  voice()
  if(name==='pad'||name==='fiddle'||name==='drive')voice(-9,1,.433)
  if(name==='bell')voice(2,2.379,.27)
  if(name==='lute'||name==='harp')voice(7,1.997,.144)
 }
 sample(id,g=.4,rate=1,delay=0,pan=0,to=this.sound){
  const c=this.ctx
  if(!c||!this.samples[id]||g<=.001)return
  const src=c.createBufferSource(),gain=c.createGain()
  const selection=this.cues?.get(id)
  gain.gain.value=g*(selection?.level||1)
  src.buffer=this.samples[id];src.playbackRate.value=rate
  src.connect(gain);this.pan(gain,to,pan)
  src.start(c.currentTime+delay)
  if(selection&&this.samples[id]!==this.defaults[id])this.onSample?.(id,selection,src)
  return {src,gain}
 }
 // Speech uses the effects slider. Allow an almost finished syllable to
 // play out, but never queue voices behind a quickly skipped conversation.
 endLine(){
  clearTimeout(this.lineRetry)
  const v=this.speaker
  this.speaker=null
  if(!v||!this.ctx)return
  const now=this.ctx.currentTime
  if(v.end>now){
   v.gain.gain.setTargetAtTime(.0001,now,.016)
   v.src.stop(now+.058)
  }
 }
 line(id,delay=.071){
  const c=this.ctx
  if(!c||!this.fx||!this.master||!this.external?.has(id))return
  const last=this.speaker,now=c.currentTime,remain=last?last.end-now:0
  if(last?.id===id&&now-last.from<2.6)return
  if(remain>.015&&remain<.36)delay=Math.max(delay,remain+.067)
  if(remain>.36)this.endLine()
  clearTimeout(this.lineRetry)
  const speak=()=>{
   if(!this.external?.has(id)||!this.fx||!this.master)return
   if(!this.samples[id]){
    if(c.currentTime-now<.84)this.lineRetry=setTimeout(speak,57)
    return
   }
   const from=Math.max(now+delay,c.currentTime)
   const v=this.sample(id,.793,1,from-c.currentTime)
   if(!v)return
   const end=from+v.src.buffer.duration
   this.speaker={...v,from,end,id}
   this.duck(Math.min(end-c.currentTime+.014,4.5))
  }
  speak()
 }
 refreshSamples(){
  const c=this.ctx
  if(!c||!this.external)return
  this.cues??=new Map()
  for(const id of new Set([...Object.keys(this.defaults),'victory','level','gate',...this.cues.keys(),...[...this.external].filter(([,v])=>v.source==='effect'||v.kind===1).map(([k])=>k)])){
   const next=this.external.get(id)
   if(this.cues.get(id)===next)continue
   this.cues.set(id,next);this.samples[id]=this.defaults[id]
   if(next)next.blob.arrayBuffer().then(data=>c.decodeAudioData(data)).then(buf=>{
    if(this.external.get(id)===next)this.samples[id]=buf
   }).catch(()=>this.cues.delete(id))
  }
 }
 play(key,force=false){
  if(!songs[alternate[key]||key])return
  this.song=key
  key=this.preview||key
  let c=this.ctx
  if(!c||this.current===key&&!force)return
  if(this.player){this.player.stop(c.currentTime+.773);this.player=null}
  this.streaming=false;this.meter=null
  if(this.songBus){
   const g=this.songBus.gain
   g.cancelScheduledValues(c.currentTime);g.setTargetAtTime(.00001,c.currentTime,.293)
  }
  this.songBus=bus(c,this.band,.001)
  this.songBus.gain.linearRampToValueAtTime(1,c.currentTime+.593)
  this.current=key
  this.j=0;this.next=c.currentTime+.061
  this.sourceFile=this.external?.get(key)
  if(this.sourceFile){
   const chan=this.songBus
   this.streaming=true;this.onTrack?.()
   this.sourceFile.blob.arrayBuffer().then(bytes=>chan===this.songBus?c.decodeAudioData(bytes):null).then(buf=>{
    if(chan!==this.songBus||!buf)return
    const player=this.player=c.createBufferSource()
    player.loop=true;player.buffer=buf
    const level=bus(c,chan,.824)
    const meter=this.meter=c.createAnalyser()
    meter.fftSize=1024
    player.connect(meter);meter.connect(level);this.trackStart=c.currentTime+.013;player.start(this.trackStart);this.onTrack?.()
   }).catch(()=>{
    if(chan!==this.songBus)return
    this.onUnreadable?.(this.current,this.sourceFile)
    this.streaming=false;this.onTrack?.();this.next=c.currentTime+.02;this.schedule()
   })
   return
  }
  this.onTrack?.();this.schedule()
 }
 schedule(target=.294){
  const score=alternate[this.current]||this.current
  const c=this.ctx,m=songs[score]
  if(!c||!m||this.music===0||this.streaming)return
  const time=c.currentTime
  if(this.next<time-.13)this.next=time+.018
  while(this.next<time+target){
   let dt=this.next
   const live=this.acoustic&&isTuned()
   barBeat(m,this.j,(inst,n,g,len,z,w)=>{
    if(live)g*=({title:1.367,inn:1.481,choose:1.39,letter:1.52,grove:1.185,night:1.53,city:1.51,village:1.58,forest:1.43,dungeon:1.157,keep:1.16,boss:1.13,haven:1.444,mooring:1.617,wake:1.316}[score]||1)
    if(live&&perform(this,inst,n,g*rand(.9,1),len,max(time,dt+z+rand(0,.009)),w))return
    if(this.samples[inst])this.sample(inst,g,rand(.958,1.032),max(0,dt+z-time),w,this.songBus)
    else this.note(inst,n,g*rand(.87,1),len,max(time,dt+z+rand(0,.01)),w,this.songBus)
   },live)
   this.next+=30/m.bpm;this.j++
  }
 }
 update(dt,key,rain=0,wild=false,water=false,sea=0,day=true){
  if(key!==this.song)this.play(key)
  if(!this.ctx)return
  this.schedule()
  const t=this.ctx.currentTime
  if((water||rain>.07)&&t>this.water){
   this.sample('water',water?.129:rain*.091,water?.57:.947)
   this.water=t+(water?3.7:2.18)
  }
  if(sea>.031){
   if(t>this.surf){
    this.sample('surf',(.091+rain*.09)*sea,rand(.767,1.073),0,rand(-.539,.539))
    this.surf=t+rand(2.213,3.347)
   }
   if(day&&t>this.gull&&rain<.61){
    const f=rand(-.827,.827)
    this.sample('gull',.041*sea,rand(.913,1.09),0,f)
    if(Math.random()>.511)this.sample('gull',.031*sea,rand(.862,.979),.61,f*.867)
    this.gull=t+rand(8.13,21.61)
   }
  }
  if(wild&&rain<.3&&t>this.bird){
   const x=rand(-.88,.88)
   this.sample('chirp',.047,rand(.844,1.11),0,x)
   if(Math.random()>.51)this.sample('chirp',.038,1.05,.46,x+.07)
   this.bird=t+rand(4.86,16.14)
  }
 }
 duck(seconds){
  if(!this.ctx||!this.music)return
  const g=this.band.gain,t=this.ctx.currentTime,v=this.music*.76
  g.cancelScheduledValues(t);g.setTargetAtTime(v*.59,t,.064)
  g.setTargetAtTime(v,t+seconds,.214)
 }
 // In this campaign multiple wardens share an outer story ID. Choose
 // the sound by creature identity, independently of the saved gate.
 bossCue(code,part){
  const table={
   kuro:['mow','catClaw','mow','catDown'],toxin:['catClaw','mow','venom','catDown'],
   kain:['chiefLaugh','chiefHit','chiefAir','chiefFall'],
   klaha:['frostCast','frostVoice','spellCry','spellEnd'],
   sauta:['tauCry','tauSwing','tauCry','tauFall'],
   pinoche:['flameCast','flameVoice','spellCry','spellEnd'],
   ghoul:['tombCall','tombBite','tombMist','tombDown']
  }
  const k=table[code]?.[part]
  return k&&this.samples[k]?k:null
 }
 voice(k,m,volume=1){
  const basic=m.i<0,idx=basic?Math.max(0,Math.min(m.idx||0,2)):m.i===0?3:m.i>=3?4:2
  const alt=k===0&&!basic?['','voSlide','voShade','','voDance','voDance'][m.i]:''
  const key=alt&&this.samples[alt]?alt:'vo'+k+idx
  if(!this.samples[key])return false
  const now=this.ctx.currentTime
  if(this.lastVoice>now&&(basic||this.lastVoice>now+.285))return true
  if(basic&&k===2&&idx<2)return true
  if(!m.air&&!m.echo){
   this.sample(key,(basic?.27:.39)*volume,1,Math.max(0,Math.min(.12,(m.first||.1)*.33)))
   this.lastVoice=now+(basic?.32:.49)
  }
  return true
 }
 ui(key,chief){
  if(!this.ctx)return
  const volume={level:.52,victory:.66,gate:.52,enterHall:.46,select:.44,chooseChannel:.38,open:.28,rare:.51}
  if(this.samples[key]&&volume[key]){
   if(key==='level'||key==='victory')this.duck(key==='level'?.6:1.85)
   this.sample(key,volume[key])
   return
  }
  if(key==='loot'&&this.samples.pickup){this.sample('pickup',.267);return}
  if(key==='seal'||key==='unseal'){
   const up=key==='seal'
   const name=up?'lockDoor':'unlockDoor'
   if(this.samples[name]){this.sample(name,up?.34:.4);return}
   this.sample('rattle',.264,up?.649:.85)
   this.sample('rattle',.181,up?.512:1.207,.156)
   this.sample('clang',up?.218:.133,up?.47:1.33,up?.161:.334)
   this.sample('boom',up?.227:.125,up?.76:1.139,up?.213:.298)
   if(!up)this.sample('ding',.237,1.171,.373)
   return
  }
  if(key==='roar'){
   this.duck(1.96)
   if(this.samples.bossIntro){
    this.sample('bossIntro',.6)
    this.sample(this.bossCue(chief,0)||'roar',.63,1,.213)
    this.sample('boom',.316,.79,.069)
    return
   }
   this.sample('roar',.611,1)
   this.sample('boom',.449,.726,.047);this.sample('rattle',.392,.39,.174);this.sample('toll',.181,.581,.323)
   return
  }
  if(key==='enterHall'){
   this.sample('rattle',.34,.78);this.sample('toll',.21,1.36,.087);this.sample('swish',.37,.61,.129)
  }
  if(key==='chooseChannel'){this.sample('click',.31,1.28);this.sample('ding',.132,.875,.024);return}
  const list={enterHall:[57,64,69],select:[62,69],open:[55,62,67],learn:[65,69,74,81],accept:[62,69,73,76],
   victory:[62,66,69,74,73,69,74,78,81],level:[62,66,69,74,78,81,86],job:[57,64,69,72,76,81,88,86,84,81,86],
   defeat:[55,54,48,43],loot:[74,81],rare:[67,71,74,79,83],choice:[62,67,69],gate:[59,62,66,71],travel:[71,74,78,83],secret:[62,66,69,73,81,78],rest:[60,64,67,71,72]}
  if(list[key]){
   let melody=list[key],epic=melody.length>6,step=epic?.092:.073
   if(epic||key==='rare')this.sample('crash',.248,.847)
   melody.forEach((n,i)=>{
    const t=this.ctx.currentTime+i*step
    this.note('bell',n,.173,epic?.381:.214,t,.21)
    this.note('harp',n-12,.144,.34,t,-.26)
    if(epic)this.note('fiddle',n-12,.114,.46,t+.028,.33)
   })
  }else if(key==='sell'||key==='gold')this.sample('ding',.25,rand(1.18,1.52))
  else if(key==='equip'){this.sample('cut',.17,1.066);this.sample('clang',.113,1.276,.062)}
  else if(key==='fail'){this.sample('boom',.314,.59);this.sample('clang',.21,.48,.039)}
  else if(key==='forge'){this.sample('clang',.43,.838);this.sample('fist',.354,1.3);this.ui('learn')}
  else if(key==='potion'){this.sample('splash',.16,1.43);this.sample('ding',.154,1.74,.083)}
  else this.sample(this.samples[key]?key:'click',key==='page'?.137:.171,rand(.96,1.066))
 }
 on(key,q,b,lens,outside=false){
  const c=this.ctx
  if(!c||!this.fx)return
  if(c.currentTime<(this.events[key]??-1)&&!(key==='kill'&&q.u?.data?.boss))return
  let {u,h,m,e,n,crit}=q,k=b.p.k
  let source=u||e
  const r=source?dist(b.a,source):0
  if(r>18)return
  const pan=source?sin(angle(b.a,source)-lens.yaw)*clamp(r*.047,.044,.793):0
  const volume=clamp(1-(r-2)*.043,.19,1)
  let snd=(name,v,pitch=1,delay=0)=>this.sample(name,v*volume,pitch*rand(.929,1.042),delay,pan)
  // Bell steps use fixed tuning. Tiny per-hit pitch randomisation stays
  // confined to the hammer and armour transients.
  const ring=(pitch,g,lag=0)=>this.sample('peal',g*volume,pitch,lag,pan)
  switch(key){
   case 'chime':
    ring([0,1,1.25,1.5][q.index],q.index===3?.162:.112,.035)
    if(q.index===3)ring(2,.083,.115)
    break
   case 'hymn':ring(.5,.256);ring(1,.141,.032);break
   case 'ward':snd('rune',.114,1.437);ring(1.5,.079,.087);break
   case 'absorb':snd('ice',.172,1.213);snd('clang',.143,.729);this.events[key]=c.currentTime+.081;break
   case 'step':snd(outside?'splash':'step',.11,1.23);break
   case 'jump':
    snd('swish',q.a?.volley?.222:.119,1.15)
    if(q.a?.volley)snd('page',.132,1.27)
    break
   case 'spike':
    snd('swish',.291,.837)
    if(!q.fall)snd('boom',.243,1.152)
    break
   case 'groundstrike':
    snd('kickdrum',.43,.815)
    snd(q.k===4?'mallet':q.k===3?'ice':'boom',.283,q.k===3?.78:1.146,.021)
    snd('rattle',.111,1.382,.066)
    break
   case 'asheFork':
    snd('clang',.31,1.18)
    snd('thump',.38,.92,.01)
    snd('kickdrum',.42,.88)
    snd('blade',.22,.84)
    break
   case 'land':if(u===b.a){snd('step',.167,.77);snd('kickdrum',.129,1.2)}break
   case 'dash':snd('swish',.318,1.083);snd('page',.21,.96);break
   case 'evade':snd('ice',.273,.584);break
   case 'start':{
    const voiced=this.voice(k,m,volume)
    if(k===0&&m.i>=0){
     const sound=['upperFX','stepFX','shadeFX','crushFX','danceFX','danceFX'][m.i]
     if(this.samples[sound]){
      const lag=m.first||.07
      if(m.fiveFold){
       for(let step=0;step<5;step++)snd('stepFX',step===4?.36:.24,.94+step*.08,step*.135)
      }else{
       snd(sound,m.i===2?.283:.346,1,m.i===2?0:lag*.747)
       if(m.i===2)snd('darkFX',.447,1,Math.max(.179,(m.last||.366)-.048))
       if(m.i===1){snd('stepFX',.231,1.16,.24);snd('stepFX',.34,.858,.414)}
      }
     }
     if(m.drawSword){snd('clang',.34,1.48,.29);snd('shear',.32,1.24,.32)}
    }
    if(k===4&&this.samples.guardArm&&m.i>=0)snd('guardArm',.235)
    if(k===1&&this.samples.fistArm&&m.i<0)snd('fistArm',.253)
    if(k===2&&this.samples.gunReady&&(m.i===0||m.i===3))snd('gunReady',.231)
    if(m.rush){
     snd('step',.247,.773)
     if(k===2)snd('rattle',.168,.779)
     if(!voiced&&(k===4||k===1))snd('grunt',.153,k===4?.726:1.29)
    }
    if(m.art==='cannon'||m.art==='flurry'){snd('rattle',.33,1.19);snd('rattle',.167,1.52,.132)}
    if(m.art==='gale'||m.art==='weave')snd('clang',.16,1.663)
    if(m.art==='blood'||m.art==='eclipse')snd('toll',.187,.674)
    if(m.art==='phoenix')snd('chirp',.085,.621)
    if(!voiced&&m.i>=0&&!m.air&&k!==2)snd('grunt',.144,k===4?.741:k===0?.914:1.366)
    if(k===4){
     const slam=m.hits[0].clip==='anvil'||m.i===3
     snd('swish',slam?.341:.246,slam?.683:.861,max(0,m.first-.17))
     if(m.i===2)snd('rattle',.244,.623)
     if(m.i>=4)snd('toll',.193,m.art==='caldera'?.483:.761)
    }
    if(m.i===2||m.i>=4)snd('hum',.317,m.i===2?1.389:.87)
    if(k===3||m.i>=4)snd('rune',.136,1.511)
    else if(k===0)snd('blade',.247,m.i===0?.79:1.02,m.first*.312)
    else if(k===1)snd('swish',.243,1.472)
    break
   }
   case 'catch':
    snd('grunt',.161,k===4?.758:k===0||k===2?.901:1.324)
    snd(k===3?'rune':'swish',.284,k===3?1.417:1.037,.081)
    if(k===2)snd('rattle',.186,1.129,.073)
    break
   case 'parrySwing':snd('swish',.368,h.heavy?.78:1.14);snd('blade',.211,h.heavy?.731:.98);break
   case 'swing':
    if(h.capture)break
    if(m.rush&&h.close&&!h.echo){
     if(k===1)snd('swish',.326,1.181)
     if(k===2){snd('swish',.278,.814);snd('page',.316,.654)}
     if(k===3){snd('hum',.241,1.493);snd('rune',.17,1.107)}
     if(k===4){snd('mallet',.257,.77);snd('rattle',.179,.83,.05)}
     break
    }
    if(h.knee){snd('kickdrum',.354,1.09);break}
    if(h.drop){
     if(k===2)snd('gun',.38,1.314,.035)
     else{snd('kickdrum',.423,.916);snd('boom',.362,k===1?.717:1.143)}
    }
    if(k===4){
     if(m.ring){ring(b.p.job===2?.625:1,.237);snd('boom',.198,1.216);break}
     if(h.clip==='surf'){snd('splash',.218,.83);snd('swish',.226,.88)}
     if(h.clip==='haul'){snd('rattle',.216,1.261);snd('swish',.203,.941)}
     if(['anvil','plunge','quarry','crater','volcano'].includes(h.clip)){
      snd('mallet',.273,.763);snd('rattle',.167,.784,.041)
      if(h.clip==='crater')snd('boom',.374,.916)
     }
     if(h.clip==='magma')snd('thunder',.184,1.36)
     if(h.clip==='toll'||h.clip==='carol'){
      if(m.next%2)ring([1,1.25,1.5,2][(m.next-1)/2],.143)
     }
     if(h.clip==='tocsin'){ring(.5,.317);ring(1.5,.144,.056);ring(2,.113,.148)}
    }
    if(h.echo){snd('blade',.183,1.41);break}
    if(k===2)snd('gun',.394,h.heavy?.772:1.168)
    if(k===3)snd(h.clip==='ice'?'ice':'fireball',.318,h.heavy?.874:1.249)
    if((k===0||k===1)&&m.next>1)snd(k?'swish':'blade',.213,1.36)
    if(h.slam&&!m.flight)snd('boom',.43,.96)
    if(m.flight&&!h.echo&&m.idx===1)snd(k===1?'swish':k===4?'mallet':k===2?'rattle':k===0?'blade':'rune',.148,1.61)
    if(m.art==='cannon'&&m.next===4)snd('rattle',.29,.68,.146)
    if(m.art==='weave'&&m.next%3===1)snd('thunder',.227,1.369)
    if(m.i===3||h.final)snd('boom',.574,.926)
    if(h.final&&m.art){
     if(['cannon','mountain','weave'].includes(m.art))snd('thunder',.46,.821,.039)
     else if(m.art==='gale'||m.art==='blood')snd('clang',.287,.72,.087)
     else if(m.art==='eclipse')snd('toll',.319,1.474,.074)
     else if(m.art==='flurry')snd('gun',.41,.846,.069)
     else snd('swish',.38,.614)
    }
    break
   case 'cancelHit':
    snd('shear',.35,[1.12,.877,1.217,1.36,.812][k])
    snd('thump',.314,.87,.018)
    this.events[key]=c.currentTime+.159;break
   case 'impact':
    if(!h.echo&&h.heavy&&!m?.timed)snd('thump',.306,k===4?.748:.928,.014)
    if(!h.echo&&k===0&&!h.heavy&&m?.idx===1)snd('shear',.159,1.31,.009)
    snd(k===0?'cut':k===3?'ice':k===4?'mallet':'fist',h.heavy?.591:.423,h.heavy?.847:1.14)
    snd('kickdrum',h.heavy?.544:.287,h.heavy?.723:1.064)
    if(crit||h.heavy)snd('clang',.194,crit?1.39:.758,.034)
    if(n>=2)snd('cut',.162,.879,.031)
    break
   case 'kill':
    if(u.data.id===11&&this.samples.bossDown){
     this.duck(1.213)
     snd(this.bossCue(u.data.artCode,3)||'bossDown',.621);snd('thump',.48,.68,.102);break
    }
    if(u.data.artCode&&this.samples.catDown&&u.data.form!=='gob'){
     snd(({cat:'catDown',ox:'tauBlunt',dead:'tombDown'})[u.data.form]||'growl',.274,.942)
     this.events[key]=c.currentTime+.316;break
    }
    if(u.data.form==='gob'&&this.samples.gobDown){
     snd('gobDown',.263,.981);this.events[key]=c.currentTime+.321;break
    }
    if(u.data.boss){snd('roar',.363,.686);snd('thump',.54,.63,.037);snd('toll',.235,.758,.293)}
    snd('growl',.167,u.data.boss?.557:u.data.form==='gob'?1.79:1.042)
    this.events[key]=c.currentTime+.23;break
   case 'phase':snd('boom',.48,.59);if(u?.data?.id===11&&this.samples.bossPhase)snd(this.bossCue(u.data.artCode,2)||'bossPhase',.457);else snd('growl',.29,.53);break
   case 'rupture':if(this.samples.stagger)snd('stagger',.338);else snd('boom',.41,.941);snd('clang',.281,1.61,.069);break
   case 'shatter':snd('ice',.414,.519);snd('clang',.41,1.11,.036);break
   case 'hurt':snd('grunt',.321,k===4?.706:k%2?1.318:.882);snd('fist',.493,.761);break
   case 'windup':
    if(u.data.id===11&&this.samples.bossAxe){
     snd(this.bossCue(u.data.artCode,1)||'bossAxe',q.act?.special?.461:.277,q.act?.special?.896:1)
     if(q.act?.special)snd('clang',.175,.52)
     break
    }
    if(u.data.id===18){
     if(q.act.name==='surge'||q.act.special){
      snd('toll',.28,.876);snd('surf',.211,1.75)
     }else snd('rune',.176,1.42)
     break
    }
    if(u.data.id===19)snd('clang',.14,.783)
    if(u.data.id===20)snd('gull',.156,.682)
    if(u.data.id===9)snd('toll',.146,2.425)
    else if(u.data.id===5)snd('rune',.089,1.764)
    if(q.act?.name==='chime')snd('toll',.37,.724);if(q.act?.special){snd('growl',.353,.593);snd('clang',.175,.52);snd('clang',.124,.89,.321)}else if(u.data.boss||u.elite)snd('growl',.212,.746);break
   case 'enemyAttack':
    if(!u.data.boss&&u.data.artCode&&this.samples.catClaw&&c.currentTime>=(this.nextCritter||0)){
     const cry=({cat:'catClaw',ox:'tauBlunt',dead:'tombBite'})[u.data.form]
     if(cry){snd(cry,.214);this.nextCritter=c.currentTime+.864}
    }
    if(u.data.form==='gob'&&this.samples.gobStrike&&c.currentTime>=(this.nextGob||0)){
     snd('gobStrike',.2)
     this.nextGob=c.currentTime+.794
    }
    if(u.data.id===9)snd('toll',.217,2.891)
    snd(u.data.far?'fireball':'swish',.186,.873);break
   case 'enemyHit':{
    const code=e.from?.data?.artCode
    const special=({kain:'chiefThunder',klaha:'frostWake',pinoche:'flameDrop',ghoul:'tombMist',sauta:'tauBreak',toxin:'venom'})[code]
    if(special&&this.samples[special]&&c.currentTime>=(this.nextWard||0)){
     snd(special,.348,.941);this.nextWard=c.currentTime+.483
    }
    if(e.swell){snd('boom',.233,.791);snd('splash',.34,.547);snd('surf',.23,2.626);if(e.delay)snd('toll',.226,1.318)}
    else if(e.shape==='disc')snd('boom',.221,1.29)
    if(e.shape==='lane')snd('rune',.241,1.372)
    this.events[key]=c.currentTime+.121;break
   }
  }
 }
}
