import fs from 'node:fs'
import {random,lerp,sat,smooth,stem,temp,run} from './common.mjs'
const sr=48000,S=800,PI=Math.PI,TAU=PI*2
const raw=fs.readFileSync(temp+'unpacked.raw'),library=new Float32Array(raw.buffer,raw.byteOffset,raw.byteLength/4)
const index=JSON.parse(fs.readFileSync(temp+'index.json'))
const db=d=>10**(d/20)
const winds='flute reed fiddle viola horn pad whistle'.split(' ')
// Direct stereo, a stage return, a separate field recording bus and trailer impacts.
export function studio(sheet,seed=17737){
 const R=random(seed)
 const N=sheet.length*S,buf=()=>new Float32Array(N*2),band=buf(),hits=buf(),scene=buf(),wall=buf()
 function track(n,t,key,d,g,p=0,op={}){
  if(g<.0001||!Number.isFinite(key))return
  const rng=op.exact?0:R()-.5
  const sust=winds.includes(n)
  const set=index[n]
  const [base,from,len,norm]=set.reduce((x,y)=>Math.abs(x[0]-key)<Math.abs(y[0]-key)?x:y)
  const speed=2**((key-base+rng*.055+(op.pitch||0))/12)
  const duration=Math.floor(Math.min(len/speed-2,d*S)),start=Math.round((t+rng*(sust?1:.5)-(sust?.85:0))*S)
  let release=op.rr??(sust?Math.min(13,d*.34):Math.min(7,d*.38)),attack=op.a??(sust?Math.min(6,d*.155):.09)
  if(op.rev)attack=d*.45
  const rel=1/(S*release),atk=1/(S*attack),gain=g*norm*(1+.085*rng),pan=Math.max(-1,Math.min(1,p+.041*rng))
  const l=gain*Math.cos((pan+1)*.25*PI),r=gain*Math.sin((pan+1)*.25*PI)
  const left=Math.max(0,Math.round(p*19)),right=Math.max(0,-Math.round(p*19))
  const bus=op.fx?hits:band,send=op.wet??(sust?.59:.38)
  const end=Math.min(duration,N-start-21)
  for(let i=Math.max(0,-start);i<end;i++){
   const j=(start+i)*2,w=from+(op.rev?duration-i:i)*speed,k=w|0
   let f=(library[k]+(library[k+1]-library[k])*(w-k))*Math.min(1,i*atk,(duration-i)*rel)
   if(op.swell)f*=1+op.swell*(i/duration-.4)
   bus[j+left*2]+=l*f;bus[j+right*2+1]+=r*f
   wall[j]+=l*send*f;wall[j+1]+=r*send*f
  }
 }
 function sound(t,len,gain,pan,sample,op={}){
  const st=Math.round(t*S),L=Math.round(len*S),a=Math.max(0,-st),b=Math.min(L,N-st)
  const out=op.song?band:hits
  const wet=op.wet??.29
  for(let i=a;i<b;i++){
   let x=i/L,y=i/sr,v=sample(x,y,i)*Math.min(1,i/61,(L-i)/157)*gain,k=2*(st+i)
   const p=pan+(op.fly||0)*(2*x-1),l=v*(1-p)*.707,r=v*(1+p)*.707
   out[k]+=l;out[k+1]+=r;wall[k]+=l*wet;wall[k+1]+=r*wet
  }
 }
 function drum(t,g=1,f=56,d=20){ // Low skin followed by a shorter, pitched beater.
  sound(t,d,g*.56,0,(x,y)=>Math.exp(-x*5.1)*(Math.sin(TAU*(y*f+1.83*(1-Math.exp(-y*81))))+.19*Math.sin(TAU*y*f*.493)+.085*(2*R()-1)*Math.exp(-y*175)),{song:true,wet:.078})
 }
 function sub(t,n,d,g){
  const f=440*2**((n-69)/12)
  sound(t,d,g,0,(x,y)=>Math.min(1,x*17,(1-x)*5)*(.8-.36*x)*(.81*Math.sin(TAU*f*y)+.29*Math.sin(TAU*2*f*y)+.101*Math.sin(TAU*f*y*3)),{wet:.018,song:true})
 }
 function boom(t,g=1,h=52,d=63){
  sound(t,d,g*.83,0,(x,y)=>{
   const ph=TAU*(y*h*(1-x*.108)+1.95*(1-Math.exp(-y*39)))
   return Math.exp(-4.3*x)*(.82*Math.sin(ph)+.25*Math.sin(ph*1.96)+.21*Math.sin(ph*.724))
  },{wet:.15})
  track('timpani',t+.52,0,d*1.4,g*.54,-.24,{pitch:-6.1,fx:true,wet:.72})
  track('tambor',t,1,d,g*.43,.18,{pitch:-9,fx:true})
 }
 // A coloured noise ribbon with a moving pass band. f=frame of closest pass.
 function wind(f,g=.18,before=14,after=11,dir=1,hz=320){
  let fast=0,slow=0,edge=0
  sound(f-before,before+after,g*(hz>300?.391:hz>160?.59:.76),0,(x,y)=>{
   const c=(before+after)*x-before,dist=c<0?-c/before:c/after
   const n=R()-.5,w=(.47+(1-dist)**1.4*3.68)*hz
   fast+=(n-fast)*Math.min(.688,w*.00023)
   slow+=(n-slow)*Math.min(.28,w*.000042)
   edge+=(n-edge)*.82
   return (1-dist)**2.33*(4.5*(fast-slow)+.115*(n-edge))
  },{fly:.92*dir,wet:.47})
 }
 function ring(t,g=1,tone=704,d=156,p=.08){
  for(let [k,v,f] of [[1,1,3.3],[.5,.42,3],[2.012,.37,4],[2.717,.18,9],[4.18,.11,16],[.997,.46,5.6],[3.11,.086,9]]){
   const freq=tone*k
   sound(t,d,g*v*.19,p+(R()-.5)*.64,(x,y)=>Math.sin(TAU*y*freq)*Math.exp(-x*f)*Math.min(1,y*262),{wet:.83})
  }
 }
 function strike(t,g=1,dr=1){
  wind(t-1,g*.412,7,6,dr,482+R()*155)
  let lo=0
  sound(t,16,g*1.13,dr*.16,(x,y)=>{
   const n=R()-.5
   lo+=(n-lo)*.214
   return (lo*2.66+(n-lo)*.24)*Math.exp(-13*x)+.35*Math.sin(702*y+11*(1-Math.exp(-55*y)))*Math.exp(-7*x)
  },{wet:.49})
  track('brass',t,0,32,.114*g,-dr*.45,{pitch:5.7,fx:true})
  ring(t,.49*g,954+315*R(),29+17*R(),dr*.15)
 }
 function swell(t,len=72,g=.42){
  track('brass',t-len,0,len,g,-.31,{pitch:-1.33,fx:true,rr:.12,rev:true,wet:.44})
  track('brass',t-len*.677,0,len*.677,g*.73,.53,{pitch:4.5,fx:true,rr:.23,rev:true})
  wind(t-1,.43*g,len,18,1,269)
 }
 function rumble(t,len,g=.15,base=61.74){
  let d=0,f=0
  sound(t,len,g,0,(x,y)=>{
   d+=((R()-.5)-d)*.021;f+=(d-f)*.006
   return (Math.sin(y*base*TAU)+.42*Math.sin(y*base*TAU*1.511)+.58*Math.sin(y*base*TAU*.988)+7*d+12*f)*Math.sin(x*PI)**1.62
  },{wet:.21})
 }
 function foley(){
  for(let c of sheet.cuts){
   if(c.at==null)continue
   const a=stem(c.name),base=c.t*S,inpoint=c.at*S
   const speed=c.rate,vol=db(c.db||0)*.69
   const fade=c.story?22:7
   const end=Math.min(N-base,Math.floor((a.length/2-inpoint-2)/speed),(c.n+fade)*S)
   for(let i=0;i<end;i++){
    const w=inpoint+i*speed,k=w|0,tail=i/S-c.n
    let amp=vol/32768*smooth(i/(S*.89))*(1-smooth((tail+1)/fade))
    if(!sheet.phone&&c.cam==='lift')amp*=1-smooth((i/S-78)/15)
    const j=(i+base)*2
    for(let p=0;p<2;p++){
     const m=k*2+p,v=lerp(a[m],a[m+2],w-k)*amp
     scene[j+p]+=v;wall[j+p]+=v*.19
    }
   }
  }
 }
 return {sheet,N,R,track,sound,wind,ring,strike,swell,drum,sub,boom,rumble,foley,band,hits,scene,wall}
}


function room(s){
 const {N,wall}=s
 const re=new Float32Array(wall.length)
 const d=[1949,2563,3041,3547,4019,4597,4889,5387]
 const line=d.map(n=>new Float32Array(n))
 const cur=new Int32Array(8),head=new Float32Array(8),last=new Float32Array(8)
 const gain=d.map(n=>.995*Math.pow(.001,n/sr/2.65))
 let dcL=0,dcR=0
 for(let i=0;i<N;i++){
  let j=i*2,k=j-1200,w=k>0?wall[k]:0,z=k>0?wall[k+1]:0
  dcL+=(w-dcL)*.022;dcR+=(z-dcR)*.022
  w-=dcL;z-=dcR
  let mean=0
  for(let l=0;l<8;l++){
   let b=line[l][cur[l]]
   last[l]+=(b-last[l])*.605
   mean+=head[l]=last[l]*gain[l]
  }
  mean*=.25
  for(let l=0;l<8;l++){
   let p=cur[l],f=(l&1?w:z)*((l&2)?-.9:.9)
   line[l][p]=f+mean-head[l]
   cur[l]=p===d[l]-1?0:p+1
  }
  re[j]=(head[7]+head[0]-head[2]+head[4]-head[6])*.164
  re[j+1]=(head[1]-head[3]-head[5]+head[6]-head[0])*.164
  if(j>2692){
   re[j]+=wall[j-1810]*.129+wall[j-2691]*.082;re[j+1]+=wall[j-1687]*.12+wall[j-2378]*.11
  }
 }
 return re
}
const maxer=(a,start=0,end=a.length)=>{
 let v=0,w=0
 for(let i=start;i<Math.min(a.length,end);i++){v=Math.max(v,Math.abs(a[i]));w+=a[i]**2}
 return [20*Math.log10(v+1e-12),10*Math.log10(w/(Math.min(a.length,end)-start)+1e-12)].map(x=>x.toFixed(2))
}
function envelope(data,threshold,ratio,attack,release){
 const attackC=1-Math.exp(-1/sr/attack),releaseC=1-Math.exp(-1/sr/release)
 let e=0,g=1
 for(let i=0;i<data.length;i+=2){
  const w=(data[i]**2+data[i+1]**2)*.5
  e+=(w-e)*(w>e?attackC:releaseC)
  g+=(Math.min(1,(threshold*threshold/(e+1e-10))**((1-1/ratio)/2))-g)*.0042
  data[i]*=g;data[i+1]*=g
 }
}
function limiter(x,threshold=.799){
 const look=Math.floor(.004*sr),n=x.length/2,pk=new Float32Array(n)
 for(let i=0;i<n;i++)pk[i]=Math.max(Math.abs(x[i*2]),Math.abs(x[i*2+1]))
 let g=1
 // A linear attack cone for each forthcoming peak, two-stage recovery.
 let slew=1
 for(let i=0;i<n;i++){
  let q=1
  for(let j=0;j<look&&i+j<n;j++)if(pk[i+j]>threshold){
   const m=threshold/pk[i+j]
   q=Math.min(q,m+(1-m)*j/look)
  }
  slew+=(1-slew)*.00053
  if(q<slew)slew=q
  g=Math.min(slew,g+(1-g)*.000717)
  x[2*i]*=g;x[2*i+1]*=g
 }
}
export function bounce(s,name,opts={}){
 const {N,scene,band,hits,sheet}=s
 const spatial=room(s)
 for(let [n,a] of Object.entries({band,scene,hits,spatial}))console.log(n,maxer(a))
 envelope(band,.244,2.22,.015,.144)
 envelope(scene,.112,2.5,.004,.145)
 envelope(hits,.26,2.5,.011,.18)
 const L=new Float32Array(N*2)
 let dcL=0,dcR=0
 for(let i=0;i<N;i++){
  let f=i/S,tail=smooth((sheet.length-f)/46)
  const song=(opts.song??1)*(opts.automation?.(f)??1)
  for(let j=i*2;j<i*2+2;j++){
   let x=band[j]*song+scene[j]*(opts.scene??1)+hits[j]*(opts.hit??1)+spatial[j]*(opts.room??1)
   if(j%2===0){dcL+=(x-dcL)*.00348;x-=dcL}else{dcR+=(x-dcR)*.00348;x-=dcR}
   L[j]=x*tail
  }
 }
 envelope(L,.275,1.47,.032,.197)
 console.log(name,'pre',maxer(L))
 let S16=(x)=>Buffer.from(x.buffer)
 const file=temp+name
 fs.writeFileSync(file+'.mix',S16(L))
 if(process.env.STEMS)for(let [n,x] of Object.entries({band,scene,hits,spatial}))fs.writeFileSync(file+'-'+n+'.stem',S16(x))
 master(file,opts.target??-14)
}
export function master(file,target=-14){
 let b=fs.readFileSync(file+'.mix'),x=new Float32Array(b.buffer,b.byteOffset,b.byteLength/4)
 function lufs(a){
  // BS.1770 K-weighted, absolute and relative gate on 400 ms windows, 75% overlap.
  let data=a.slice()
  function stage(b0,b1,b2,a1,a2){
   for(let ch=0;ch<2;ch++){
    let w=0,v=0
    for(let i=ch;i<data.length;i+=2){
     const u=data[i]-a1*w-a2*v
     data[i]=b0*u+b1*w+b2*v;v=w;w=u
    }
   }
  }
  stage(1.53512485958697,-2.69169618940638,1.19839281085285,-1.69065929318241,.73248077421585)
  stage(1,-2,1,-1.99004745483398,.99007225036621)
  let blocks=[],e=0,block=sr*.4*2
  for(let i=0;i<data.length;i++){
   e+=data[i]*data[i]
   if(i>=block)e-=data[i-block]*data[i-block]
   if(i>=block-1&&(i+1)%(block/4)===0&&e>1.17e-7*block/2)blocks.push(e*2/block)
  }
  let avg=v=>v.reduce((p,q)=>p+q,0)/v.length,gate=.1*avg(blocks)
  return -.691+10*Math.log10(avg(blocks.filter(e=>e>gate)))
 }
 const y=x.slice()
 let L=lufs(y)
 for(let rep=0;rep<3;rep++){
  const g=db(target-L)
  for(let i=0;i<y.length;i++)y[i]*=g
  limiter(y,.799)
  L=lufs(y)
  if(Math.abs(L-target)<.04)break
 }
 console.log('master',L.toFixed(2),'LUFS',maxer(y),'dB')
 console.log('rms by bar',Array.from({length:Math.ceil(y.length/153600)},(_,j)=>Math.round(maxer(y,j*153600,j*153600+153600)[1])).join(' '))
 run(['-f','f32le','-ar',sr,'-ac','2','-i','-','-c:a','pcm_s24le',file+'.wav'],{input:Buffer.from(y.buffer)})
}

