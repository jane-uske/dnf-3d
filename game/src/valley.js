import {HALF,cos,sin,mix,min,max,hypot,clamp,abs,smooth,noise,floor,segment} from './math.js'
import {inPort,pier,shoreRise,portFloor} from './quay.js'
export const HOME=[0,122],CITY=[40,16],LIMIT=168
export const gates=[
 {x:-32,z:74,name:'苔铃林场',zone:'榆铃林',lv:3,icon:'芽',color:0x75d74d,boss:'斩枝者 · 杜铎',theme:1},
 {x:-84,z:15,name:'沉月蛛巢',zone:'翳月密林',lv:5,icon:'夜',color:0xb988ec,boss:'毒后 · 兰绸',theme:2},
 {x:108,z:-21,name:'惊雷哨堡',zone:'东风崖',lv:8,icon:'雷',color:0x4dccff,boss:'引雷官 · 阿革',theme:3},
 {x:-70,z:-77,name:'霜鸦礼堂',zone:'霜眠岭',lv:11,icon:'霜',color:0x98fcff,boss:'执灯人 · 芙洛',theme:4},
 {x:81,z:-95,name:'赤铜熔窑',zone:'灼石原',lv:14,icon:'炎',color:0xff6a30,boss:'铁脊 · 莫戈',theme:5},
 {x:0,z:-144,name:'无声钟楼',zone:'铸钟遗址',lv:17,icon:'钟',color:0xd49ffd,boss:'暮钟骑士 · 岑',theme:6},
 {x:-137,z:-18,name:'断翼庭院',zone:'雾海角',lv:18,icon:'翼',color:0xffcc53,boss:'天秤 · 岁末',theme:7},
 {x:-165.719,z:26.023,name:'潮汐天仪',zone:'潮灯港外海',lv:18,icon:'潮',color:0x61f4da,boss:'观潮官 · 弥澜',theme:8,port:true}
]
export const stones=[
 {x:5,z:125,name:'榆铃村'}, {x:34,z:23,name:'风炉城'}, {x:-56,z:30,name:'旧渡口'},
 {x:87,z:-8,name:'巡林岗'}, {x:-44,z:-52,name:'雪松营地'}, {x:62,z:-68,name:'熔炉口'},
 {x:5,z:-101,name:'敲钟人墓园'},{x:-109,z:-8,name:'雾海角'},{x:-145.382,z:29.617,name:'潮灯港',port:true}
]
export const npcs=[
 {key:'lia',x:-1.5,z:119.5,name:'洛笺',role:'邮驿看守',look:0,yaw:.32},
 {key:'smith',x:7.9,z:119.6,name:'铁卢',role:'锻造师',look:1,yaw:-1.04,shop:'forge'},
 {key:'herb',x:-8.6,z:124.9,name:'可萝',role:'草药商',look:2,yaw:1.83,shop:'pot'},
 {key:'old',x:-2.06,z:106.13,name:'桑塔',role:'老巡林人',look:3,yaw:1.98},
 {key:'post',x:37.9,z:13.5,name:'艾珂',role:'邮政官',look:6,yaw:.38},
 {key:'master',x:42.5,z:6,name:'赫墨',role:'转职导师',look:7,yaw:-.48},
 {key:'cityForge',x:48.5,z:16.6,name:'瓦斯',role:'武器匠',look:8,yaw:-1.2,shop:'forge'},
 {key:'goods',x:30.4,z:14.4,name:'芙兰',role:'杂货商',look:9,yaw:1.45,shop:'pot'},
 {key:'capt',x:35,z:35,name:'方德',role:'城卫队长',look:4,yaw:1.1},
 {key:'hunter',x:-52.8,z:32,name:'夏洛',role:'船娘',look:5,yaw:.77},
 {key:'sentry',x:91,z:-9,name:'雷茵',role:'哨兵',look:10,yaw:-1.2},
 {key:'ice',x:-48,z:-54,name:'希恩',role:'守灯人',look:11,yaw:1.23,shop:'pot'},
 {key:'mine',x:64,z:-71,name:'莫奇',role:'矿工',look:12,yaw:-.9,shop:'forge'},
 {key:'bell',x:0,z:-104,name:'迟伯',role:'敲钟人',look:13,yaw:.45},
 {key:'tavern',x:49,z:25,name:'柯尔',role:'酒馆老板',look:14,yaw:-1.44,shop:'inn'},
 {key:'ferry',x:-107,z:-11,name:'无名客',role:'风之使节',look:15,yaw:1.4},
 {key:'bard',x:34.5,z:24.5,name:'伊奥',role:'吟游诗人',look:17,yaw:1.68},
 {key:'cen',x:43.03,z:18.94,name:'岑',role:'旧日同伴',look:16,yaw:1.95,appears:43},
 {key:'skipper',x:-152.44,z:24.187,name:'渡鸥',role:'邮船船长',look:18,yaw:.897,port:true},
 {key:'chart',x:-121.181,z:29.19,name:'余图',role:'制图学徒',look:19,yaw:2.969,port:true},
 {key:'potter',x:-128.292,z:22.917,name:'桔芙',role:'陶匠',look:20,yaw:.446,port:true,shop:'pot'},
 {key:'whale',x:-133.565,z:29.276,name:'铁鲸',role:'退役鱼叉手',look:21,yaw:2.851,port:true},
 {key:'fiddle',x:-119.082,z:22.651,name:'黎丝',role:'提琴手',look:22,yaw:-.447,port:true},
 {key:'beacon',x:-145.727,z:22.783,name:'泊伯',role:'老灯长',look:23,yaw:-.429,port:true}
]
export const camps=[
 [0,90,1,0,5],[-16,82,2,0,4],[17,88,2,1,4],[43,100,3,2,5],[-45,117,3,1,4],[-65,84,4,2,5],
 [14,49,4,0,4],[-15,35,4,1,6],[-30,14,5,3,4],[-70,27,5,3,5],[-93,37,6,2,6],[-91,-4,6,4,5],
 [64,53,5,2,5],[79,19,6,1,5],[108,22,7,5,5],[100,3,7,5,5],[75,-31,8,6,5],[124,-42,9,3,6],
 [3,-16,8,4,5],[-34,-31,9,4,6],[-65,-43,10,7,6],[-62,-61,10,7,5],[-98,-82,11,7,6],
 [37,-47,11,6,5],[89,-49,12,8,5],[94,-71,13,8,5],[44,-88,14,8,6],[123,-92,14,8,6],
 [4,-70,14,9,5],[-24,-95,15,9,5],[-7,-121,16,9,5],[13,-127,16,9,6],[32,-139,17,10,6],
 [-121,-32,17,10,6],[-129,8,17,10,5],[-127,62,10,6,6],[129,100,9,5,7],[-107,125,7,2,7]
]
export const trails=[
 [[-18,123],[0,122],[18,124],[40,111],[62,100],[85,84],[113,82]],
 [[0,143],[1,122],[.2,107],[1,91],[-12,84],[-31,78]],
 [[0,96],[16,89],[27,73],[27,50],[35,38],[40,25],[40,3],[40,-24],[36,-44],[20,-60],[2,-75],[1,-114],[0,-142]],
 [[-5,119],[-25,111],[-51,110],[-57,88],[-48,69],[-48,48],[-55,30],[-75,19],[-83,18]],
 [[-137,-15],[-117,-11],[-92,5],[-81,18],[-57,29],[-20,31],[11,34],[34,33]],
 [[-74,21],[-60,1],[-42,-19],[-44,-47],[-53,-59],[-68,-72],[-85,-78],[-108,-72]],
 [[-66,-70],[-40,-77],[-22,-97],[0,-103],[34,-92],[62,-75],[80,-91]],
 [[-50,-53],[-32,-36],[-13,-23],[5,-12],[28,-4],[40,4]],
 [[5,13],[21,17],[40,17],[70,17],[84,8],[90,-9],[105,-16]],
 [[106,-15],[87,-24],[74,-36],[61,-58],[62,-74]],
 [[42,-23],[56,-43],[61,-59]],[[3,-57],[16,-44],[36,-44]],[[93,14],[120,26],[138,24],[141,52],[140,70],[128,97]],
 [[-95,124],[-63,106],[-52,83],[-34,79],[-15,71],[4,74],[26,72]]
]
const ribbons=[]
for(let route of trails)for(let i=1;i<route.length;i++){
 let [a,b]=route[i-1],[c,d]=route[i]
 ribbons.push([a,b,c,d,min(a,c)-7,max(a,c)+7,min(b,d)-7,max(b,d)+7])
}
export function roadDist(x,z){
 let d=40
 for(let i=0;i<ribbons.length;i++){
  const q=ribbons[i]
  if(x>=q[4]&&x<=q[5]&&z>=q[6]&&z<=q[7])d=min(d,segment(x,z,q[0],q[1],q[2],q[3]))
 }
 return d
}
export const townD=(x,z)=>hypot((x-40)*1.04,(z-16)*.94)
export const homeD=(x,z)=>hypot(x*.9,z-122)
export const snow=(x,z)=>smooth(-21,-48,x)*smooth(-27,-58,z)*(1-smooth(-94,-131,x)*smooth(-63,-23,z))
export const coast=(x,z)=>smooth(-97,-144,x)*smooth(72,29,abs(z+18))
export const oldRoad=(x,z)=>smooth(-80,-109,z)*smooth(54,28,abs(x))
export const shore=z=>-155+1.94*sin(z*.19)+2.197*cos(z*.383)
export const ash=(x,z)=>smooth(22,72,x)*smooth(-25,-73,z)
export const shadow=(x,z)=>max(smooth(-24,-73,x)*smooth(53,11,z)*smooth(-61,-20,z)*(1-.921*coast(x,z)),smooth(-84,-133,z)*smooth(63,29,abs(x)))
export const river=x=>60+sin(x*.047)*3.9+sin(x*.142)*.95
export const bridges=[27,-48,141]
export const overBridge=(x,z)=>bridges.some(a=>abs(x-a)<2.73)&&abs(z-river(x))<8.75
export function onPier(x,z){return abs(x+56.21)<1.747&&abs(z-river(-56.21)+2.871)<4.288}
export function inRiver(x,z){return (abs(z-river(x))<4.35&&!overBridge(x,z)&&!onPier(x,z))||(x<shore(z)-.18&&abs(z+21)<64&&!pier(x,z))}
export function region(x,z){
 if(inPort(x,z))return '潮灯港'
 if(homeD(x,z)<20)return '榆铃村'
 if(townD(x,z)<28)return '风炉城'
 if(z>66)return x>59?'向阳河滩':x< -52?'风车坡':'榆铃林'
 if(abs(z-river(x))<9)return '清浅河'
 if(z< -96&&abs(x)<49)return '铸钟遗址'
 if(x>44&&z< -52)return '灼石原'
 if(x< -30&&z< -46)return '霜眠岭'
 if(x< -101)return '雾海角'
 if(x< -31)return '翳月密林'
 if(x>70)return '东风崖'
 return z< -31?'风蚀古道':'落日草野'
}
export function height(x,z){
 const f=abs(z-river(x))
 const edge=max(abs(x),abs(z))
 const s=smooth(167,210,edge)
 let k= (noise(x*.027,z*.027)-.42)*3.5+(noise(x*.067,z*.067)-.5)*.97+(noise(x*.141,z*.141)-.5)*.22
 k+=.7*sin(z*.067)+.6*cos(x*.051)
 k*=smooth(14,27,homeD(x,z))*smooth(24,38,townD(x,z))
 k+=smooth(-18,-102,z)*3.25
 k+=s*(9+noise(x*.056,z*.047)*27)
 if(f<14)k=mix(-1.48+.63*smooth(0,4.3,f)+1.11*smooth(3.33,7.55,f),k,smooth(6,14,f))
 if(f<15&&bridges.some(a=>abs(x-a)<8))k=mix(k,.18,smooth(5,8,f)*smooth(15,9,f)*smooth(8,2,bridges.reduce((q,v)=>min(q,abs(x-v)),100)))
 if(x< -118&&z<55){
  const d=x-shore(z)
  const coast=smooth(76,54,abs(z+21))
  const shelf=-.62+.763*smooth(-2.4,8.3,d)+.146*sin(.264*z+.527*x)*smooth(4,11,d)+.19*smooth(5,24,d)
  k=mix(k,max(k,shelf),smooth(-118,-134,x)*coast)
  k=mix(k,-1.742,smooth(5,-7,d)*coast)
 }
 if(x< -160&&z<55&&z> -94)k=mix(k,-2.57,smooth(-160,-169,x)*smooth(-94,-81,z)*smooth(55,47,z))
 if(x< -108&&z>10&&z<43)k=shoreRise(x,z,k)
 if(z>30&&z<62&&x< -153)k=mix(k,-1.721,smooth(-153,-163,x)*smooth(30,42,z)*smooth(62,54,z))
 return k
}
export function ground(x,z){
 if(x< -153&&z>14&&z<38){const f=portFloor(x,z);if(f!=null)return f}
 if(onPier(x,z))return -.031+max(0,river(-56.21)-z-4.78)*.119
 if(overBridge(x,z))return max(height(x,z),.35+.4*cos((z-river(bridges.find(a=>abs(a-x)<2.73)||27))/9*HALF))
 return max(height(x,z),-.63)
}
export const clearings=[]
export const extraSites=[]
export function avoid(x,z,rad=0){
 if(clearings.some(p=>abs(p[0]-x)<p[2]+rad&&abs(p[1]-z)<(p[3]||p[2])+rad))return true
 if(extraSites.some(p=>hypot(p.x-x,p.z-z)<1.75+rad))return true
 if(homeD(x,z)<18+rad||townD(x,z)<28+rad||abs(z-river(x))<6+rad)return true
 if(roadDist(x,z)<2.88+rad)return true
 for(let {x:a,z:b,port} of gates)if(!port&&hypot(x-a,z-b)<8+rad)return true
 for(let [a,b] of camps)if(hypot(x-a,z-b)<6.1+rad)return true
 for(let {x:a,z:b,port} of stones)if(!port&&hypot(x-a,z-b)<6+rad)return true
 for(let {x:a,z:b,port} of npcs)if(!port&&hypot(x-a,z-b)<3+rad)return true
 return false
}
export class Collision{
 constructor(){this.index=new Map();this.list=[];this.limit=LIMIT;this.field=ground}
 obstacle(x,z,r,h=7,w=0,d=0,yaw=0){
  const item={x,z,r,h,w,d,yaw,cos:cos(yaw),sin:sin(yaw),y:this.field(x,z)}
  this.list.push(item)
  for(let a=floor((x-r-2)/8);a<=floor((x+r+2)/8);a++)for(let b=floor((z-r-2)/8);b<=floor((z+r+2)/8);b++){
   let key=a+b*4096
   if(!this.index.has(key))this.index.set(key,[])
   this.index.get(key).push(item)
  }
  return item
 }
 rect(x,z,w,d,yaw=0,h=8){return this.obstacle(x,z,hypot(w,d)/2,h,w/2,d/2,yaw)}
 local(x,z){return this.index.get(floor(x/8)+floor(z/8)*4096)||[]}
 push(p,R=.33,foot=0){
  for(let q of this.local(p.x,p.z)){
   const dx=p.x-q.x,dz=p.z-q.z
   if(dx*dx+dz*dz>=(R+q.r)**2||foot>q.h)continue
   if(q.w){
    let a=q.cos*dx-q.sin*dz,b=q.sin*dx+q.cos*dz
    let ox=q.w+R-abs(a),oz=q.d+R-abs(b)
    if(min(ox,oz)<=0)continue
    if(ox<oz){let u=a>0?ox:-ox;p.x+=q.cos*u;p.z-=q.sin*u}
    else{let v=b>0?oz:-oz;p.x+=q.sin*v;p.z+=q.cos*v}
   }else{
    let m=hypot(dx,dz)
    if(m<1e-4){p.x=q.x+q.r+R;continue}
    p.x=q.x+(dx||.001)*(q.r+R)/m;p.z=q.z+dz*(q.r+R)/m
   }
  }
  p.x=clamp(p.x,-this.limit,this.limit);p.z=clamp(p.z,-this.limit,this.limit)
 }
 // Earliest obstruction along an arbitrary 3D segment. Solids share the same height and
 // oriented footprint here as in movement. Small props, terrain and people are not walls.
 ray(x,y,z,X,Y,Z,margin=.01){
  const dx=X-x,dz=Z-z,m2=dx*dx+dz*dz
  if(m2<.0001)return 1
  const steps=1+floor(Math.sqrt(m2)/3.74)
  let cut=1,cell,seq=this.rayNo=(this.rayNo||0)+1
  for(let j=0;j<=steps;j++){
   let u=j/steps,chunk=this.local(x+dx*u,z+dz*u)
   if(chunk===cell)continue
   cell=chunk
   for(let i=0;i<chunk.length;i++){
    const q=chunk[i]
    if(q.hitNo===seq)continue
    q.hitNo=seq
    if(q.person||q.h<.59||q.y+q.h<min(y,Y)-margin)continue
    const rx=x-q.x,rz=z-q.z,dot=-(rx*dx+rz*dz),f=clamp(dot/m2)
    let rad=q.r+margin
    if((rx+dx*f)**2+(rz+dz*f)**2>rad*rad)continue
    let enter=0,exit=cut
    if(q.w){
     const a=q.cos*rx-q.sin*rz,b=q.sin*rx+q.cos*rz
     let du=q.cos*dx-q.sin*dz,dv=q.sin*dx+q.cos*dz
     for(let k=0;k<2;k++){
      let o=k?b:a,v=k?dv:du,r=(k?q.d:q.w)+margin
      if(abs(v)<.00001){if(abs(o)>r){enter=2;break}}
      else{
       const t=(-r-o)/v,T=(r-o)/v
       enter=max(enter,min(t,T));exit=min(exit,max(t,T))
      }
     }
    }else{
     const l=Math.sqrt(max(0,dot*dot-m2*(rx*rx+rz*rz-rad*rad)))
     enter=max(0,(dot-l)/m2);exit=min(exit,(dot+l)/m2)
    }
    if(enter>exit)continue
    const h=q.y+q.h+margin
    if(y>h&&Y<y)enter=max(enter,(h-y)/(Y-y))
    if(enter>exit||y+(Y-y)*enter>h+.001)continue
    cut=enter
   }
  }
  return cut
 }
 sight(a,b){
  return this.ray(a.x,(a.y??this.field(a.x,a.z))+(a.air||0)+.963,a.z,
   b.x,(b.y??this.field(b.x,b.z))+(b.air||0)+.904,b.z)>.994
 }
 camera(x,y,z,dir,len){
  let best=len
  for(let t=.55;t<best;t+=.26){
   let a=x+dir.x*t,b=z+dir.z*t,yy=y+dir.y*t
   if(yy<this.field(a,b)+.22){best=max(.7,t-.32);break}
   for(let q of this.local(a,b)){
    const dx=a-q.x,dz=b-q.z
    if(q.person||dx*dx+dz*dz>(q.r+.26)**2||yy>q.y+q.h+.12)continue
    if(q.w&&(abs(q.cos*dx-q.sin*dz)>q.w+.26||abs(q.sin*dx+q.cos*dz)>q.d+.26))continue
    best=max(.69,t-.35);break
   }
  }
  return best
 }
}

