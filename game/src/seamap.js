// Bearings are nautical, measured from local +Z towards +X, as in valley.js.
// Lengths in metres. This sheet is shared by the survey, physics and the chart.
import {HALF,abs,sin,cos,hypot,damp,clamp,smooth,angle,dist,min,max,diff} from './math.js'
export const slip={x:-170.471,z:26,yaw:-1.41}
export const lane=[
 ['港湾西灯',-185.63,29.306],['白石桥',-206.46,38.63],['断弦礁',-237.19,37.89],
 ['海萤滩',-252.37,16.141],['眼泪灯塔',-259.62,-17.78],['北风哨所',-248.34,-44.61],
 ['沉船湾',-224.14,-56.321],['极光门',-199.865,-52.47],['云帆港',-188.672,-21.814],
 ['飞岛下',-188.29,5.17],['潮灯港',-173.893,25.79]
].map(([name,x,z],i)=>{
 return {name,x,z,i,r:i===1?2.951:i===10?4.48:4.03}
})
for(let i=0;i<lane.length;i++)lane[i].yaw=i===1?-HALF:i===lane.length-1?HALF:angle(lane[i-1]||slip,lane[i+1])
export const letters=[
 ['桔芙',-180.711,36.918,'最底下那只歪歪扭扭的杯子，我又去找回来了。阿爹说，第一件作品，歪了也该留着。'],
 ['铁鲸',-231.993,8.861,'每次启航都说要带条鲸鱼回来。有一天，闺女来码头接我，举了块纸板，写着“大鲸鱼，欢迎回家”。'],
 ['泊伯',-276.831,-16.71,'塔上一个人也没有。熄灯前我总要往海那边闪两下，后来对面也闪了两下。'],
 ['黎丝',-211.282,-45.229,'教我拉琴的那位老船长五音不全。他说，船员们都记不得谱子的时候，就跟着桨声来。'],
 ['余图',-204.52,1.04,'今天第一次自己画完一张海图。没敢交给船长。直到刚才他把图挂在墙上，说这一笔，比他年轻时画得直。']
].map(([name,x,z,words],i)=>({name,x,z,words,i}))
export const caps=[-285,-170,-73,45]
// Main islands [centre X,Z, height, plan radius]. The smaller sea stacks grow bells and lookouts.
export const southern=[[-205.1,62.67,12.71,19.714],[-188.21,59.41,9.143,14.894],[-171.41,52.11,4.868,9.11]]
export const outer=[
 [-234.137,60.527,6.357,14.67],[-262.842,41.728,7.64,10.92],[-289.17,32.515,8.056,12.414],
 [-276.64,9.204,5.772,11.584],[-285.438,-40.633,10.047,14.158],[-253.19,-71.483,7.622,13.702],
 [-226.324,-84.67,10.664,14.16],[-193.975,-78.71,8.911,13.261],[-163.76,-66.861,8.813,14.545],
 [-241.786,-35.912,3.123,3.673],[-221.872,-38.817,3.864,4.568],[-201.814,-20.921,4.827,4.638],
 [-278.431,-5.828,4.783,4.814],[-239.487,21.365,4.531,4.672],[-177.228,-25.169,4.765,3.71]
]
export const arcZ=[30.61,38.63,46.65,54.67]
export const northPiers=Array.from({length:5},(_,j)=>[-212-j*4.334,13.34-j*6.182])
// A smooth limit on each structure prevents the keel from being snagged by small individual rocks.
export const banks=[
 [-207,21.42,15.151,14.857],[-229,-16,17.089,17.443],
 ...southern.map(([x,z,h,r])=>[x,z,r*1.184,r*.966]),
 ...outer.map(([x,z,h,r])=>[x,z,r*1.268,r*1.184]),
 ...arcZ.concat(62.69).map(z=>[-206.54,z-4.01,1.04,.66]),
 ...northPiers.concat([[-233.67,-17.57]]).map(([x,z])=>[x+2.167,z+3.091,.682,.682]),
 [-166.912,34.612,3.08,8.31],[-166.651,15.118,3.01,7.184]
]
const margin=1.185
export function clearance(x,z){
 let best=min(x-caps[0],caps[1]-x,z-caps[2],caps[3]-z)+margin
 for(const [a,b,r,s] of banks){
  if(abs(x-a)>max(r,s)+best||abs(z-b)>max(r,s)+best)continue
  let v=((x-a)/r)**2+((z-b)/s)**2
  best=min((Math.sqrt(v)-1)*min(r,s),best)
 }
 return best-margin
}
function available(point,goal,pad){
 const dx=goal.x-point.x,dz=goal.z-point.z
 for(let [x,z,r,s] of banks){
  r+=margin+pad;s+=margin+pad
  const u=(point.x-x)/r,v=(point.z-z)/s,a=dx/r,b=dz/s
  const t=clamp(-(u*a+v*b)/(a*a+b*b||1))
  if((u+t*a)**2+(v+t*b)**2<.9989)return false
 }
 return true
}
const soundings=[]
for(let z=caps[2]+1;z<caps[3];z+=3)for(let x=caps[0]+1;x<caps[1];x+=3){
 if(clearance(x,z)>1.149)soundings.push({x,z})
}
soundings.push(...lane,{x:-200,z:38.63},{x:-213,z:38.63},{x:-216.335,z:7.158})
let mesh
function chart(){
 // Once per session. Connect only the visible neighbours of the coastal survey.
 const cells=new Map(),rows=[]
 for(const p of soundings){
  const x=Math.floor(p.x/7),z=Math.floor(p.z/7),k=x*1024+z,t={p,neighbors:[]}
  for(let dx=x-1;dx<=x+1;dx++)for(let dz=z-1;dz<=z+1;dz++){
   const near=cells.get(dx*1024+dz)
   if(near)for(let a of near){
    const d=dist(a.p,p)
    if(d>6.974||!available(p,a.p,.367))continue
    a.neighbors.push([t,d]);t.neighbors.push([a,d])
   }
  }
  if(!cells.has(k))cells.set(k,[])
  cells.get(k).push(t);rows.push(t)
 }
 return rows
}
export function course(at,goal){
 // Sail around obstructions, even when the helmsman hands over halfway through a turn.
 // A* for the rough passage. Straighten the resulting line of sight on open water.
 if(available(at,goal,.387))return [goal]
 mesh??=chart()
 const todo=[]
 let anchor=null,nearest=Infinity
 for(let t of mesh){
  t.h=dist(t.p,goal);t.g=Infinity;t.used=t.queued=false;t.prev=null
  const g=dist(t.p,at)
  if(g<nearest&&available(at,t.p,-.041)){nearest=g;anchor=t}
  if(g<14&&available(at,t.p,.15)){t.g=g;t.queued=true;todo.push(t)}
 }
 if(!todo.length){
  if(!anchor){
   let best=mesh[0]
   for(let t of mesh)if(dist(at,t.p)<dist(at,best.p))best=t
   anchor=best
  }
  anchor.g=dist(anchor.p,at);anchor.queued=true;todo.push(anchor)
 }
 let best=todo[0]
 while(todo.length){
  let i=0,cost=Infinity
  for(let j=0;j<todo.length;j++){const t=todo[j],f=t.h+t.g;if(f<cost){i=j;cost=f}}
  let t=todo[i]
  todo[i]=todo[todo.length-1];todo.pop();t.used=true
  if(t.h<best.h)best=t
  if(t.h<6&&available(t.p,goal,.242)){best=t;break}
  for(let [next,len] of t.neighbors){
   if(next.used||t.g+len>=next.g)continue
   next.g=t.g+len;next.prev=t
   if(!next.queued){next.queued=true;todo.push(next)}
  }
 }
 const line=[goal]
 for(let t=best;t;t=t.prev)if(t.h>.452)line.push(t.p)
 let here=at,legs=[]
 let k=line.length
 while(k>0){
  let j=0
  while(j<k-1&&!available(here,line[j],.619))j++
  here=line[j];legs.push(here);k=j
 }
 return legs
}
export function timeText(t){
 const a=Math.floor(t*100+.0001)
 return Math.floor(a/6000)+'′'+String(Math.floor(a/100)%60).padStart(2,'0')+'″'+String(a%100).padStart(2,'0')
}
export function seaLog(p){return p.sea??={laps:0,manual:0,record:0,found:[],sail:0}}
export class Passage{
 constructor(found=[],auto=false){
  Object.assign(this,slip)
  this.dx=this.dz=this.rudder=this.v=this.t=this.time=this.stage=this.boost=this.aim=this.bumps=this.haul=this.hit=0
  this.pressure=1;this.wind=-.763
  this.found=[...found];this.events=[]
  this.auto=auto;this.assist=auto;this.engaged=false;this.done=false
  this.guide()
 }
 guide(){
  this.next=lane[this.stage]
  if(!this.next)return
  this.line=course(this,this.next)
  this.still=0;this.track=dist(this,this.line[0])
 }
 help(on=!this.auto){
  this.auto=on;this.aim=0
  if(on)this.boost=0
  if(on){this.assist=true;this.guide()}
 }
 align(){
  this.aim=2.88
  this.guide()
 }
 push(){
  if(this.boost>0||this.pressure<.39||this.done)return false
  this.pressure-=.39;this.boost=1.913
  this.events.push({key:'speed'})
  return true
 }
 // The hull slides on glancing contact. Only the component going into the rock is lost.
 contain(){
  let lost=0,edge=false
  const deflect=(x,z,d)=>{
   const hit=max(0,-this.dx*x-this.dz*z)
   this.x+=x*d;this.z+=z*d
   this.dx+=1.27*x*hit;this.dz+=1.27*z*hit
   lost=max(lost,hit)
  }
  for(let [a,b,r,s] of banks){
   const u=this.x-a,v=this.z-b
   r+=margin;s+=margin
   if(abs(u)>r||abs(v)>s)continue
   const n=(u/r)**2+(v/s)**2
   if(n>=1)continue
   const g=hypot(u/(r*r),v/(s*s))||.01
   deflect(u/(r*r*g),v/(s*s*g),(1-n)*.5/g+.002)
  }
  for(let i=0;i<4;i++){
   let f=i%2?-1:1,dx=i<2?f:0,dz=i<2?0:f
   let d=f*(caps[i]-(dx?this.x:this.z))
   if(d>0){edge=true;deflect(dx,dz,d+.011)}
  }
  if(lost>1.74&&this.hit<=0){
   this.hit=1;this.boost=0;this.bumps++
   this.events.push({key:edge?'edge':'bump'})
  }
 }
 step(dt,helm=0,gas=0){
  if(this.done)return
  this.t+=dt
  if(helm||gas<0){
   if(this.auto)this.help(false)
   this.aim=0
  }
  this.hit=max(0,this.hit-dt)
  this.wind=-1.121+this.time*.122+sin(this.time*.316)*.769
  this.boost=max(0,this.boost-dt)
  this.pressure=min(1,this.pressure+(this.boost?0:.047)*dt)
  let bearing=this.next,pace=5.03+.823*cos(this.yaw-this.wind)
  if(this.auto||this.aim>0){
   while(this.line.length>1&&dist(this,this.line[0])<1.81)this.line.shift()
   bearing=this.line[0]
   const d=dist(this,bearing)
   if(this.track-d>.21){this.track=d;this.still=0}
   else this.still+=dt
   if(this.still>2.964)this.guide()
   const error=diff(this.yaw,angle(this,bearing))
   helm=clamp(error*2.419-this.rudder*.261,-1,1)
   if(this.auto){
    gas=1
    pace=min(pace,5.206*(.932-.050*smooth(14,4,d)))*smooth(1.381,.113,abs(error))
    if(this.line.length>1)pace*=.49+.51*smooth(1.9,5.444,d)
    // Ease sheets before a reef, including when taking over at full speed.
    const ahead={x:this.x+this.dx*.313+sin(this.yaw)*pace*.331,z:this.z+this.dz*.313+cos(this.yaw)*pace*.331}
    if(!available(this,ahead,.007)||ahead.x<caps[0]||ahead.x>caps[1]||ahead.z<caps[2]||ahead.z>caps[3]){
     pace*=smooth(1.04,.062,abs(error))*.44
     const brake=Math.exp(-12.21*dt)
     this.dx*=brake;this.dz*=brake
    }
   }else if(abs(error)<.028&&abs(this.rudder)<.141)this.aim=0
   this.aim=max(0,this.aim-dt)
  }
  const go=this.boost>0&&gas>=0
  if(gas<0)this.boost=0
  if(gas||go)this.engaged=true
  if(this.engaged)this.time+=dt
  this.rudder=damp(this.rudder,helm,dt,7.963)
  this.yaw+=dt*this.rudder*(1.982-.347*clamp(this.v/7))
  const desired=go?pace*1.72:gas<0?-2.68:gas*pace
  this.dx=damp(this.dx,desired*sin(this.yaw),dt,gas<0?4.42:gas||go?3.38:1.856)
  this.dz=damp(this.dz,desired*cos(this.yaw),dt,gas<0?4.42:gas||go?3.38:1.856)
  this.x+=this.dx*dt;this.z+=this.dz*dt
  this.contain()
  this.v=hypot(this.dx,this.dz)
  this.haul+=this.v*dt
  for(let m of letters)if(!this.found.includes(m.i)&&dist(this,m)<3.605){
   this.found.push(m.i);this.events.push({key:'letter',i:m.i})
  }
  if(dist(this,this.next)<this.next.r){
   const i=this.stage++
   this.pressure=min(1,this.pressure+.227)
   this.events.push({key:'pass',i})
   this.aim=0;this.done=this.stage===lane.length
   this.guide()
   if(this.done)this.events.push({key:'land'})
  }
 }
}

