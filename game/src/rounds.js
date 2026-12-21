import {dist,angle,clamp,max,min,turn,damp,hypot} from './math.js'
import {notes,coffers,pending,yardBoard,npcBy} from './places.js'
// Walking stops are on the same ground and obstacle grid as the player's route.
// Fourth value is where to face at a stop. Optional second routes provide
// sheltered errands after sundown or during a downpour.
const people=[
 ['杜禾','磨坊主',0,1.26,
  [[-6.3,128.9,2.3,-1.33],[-7.1,123.7,2.8,-.89],[-10.4,117.5,1.53,-2.37],[1.5,114.3,.7,.14],[6.24,117.95,4.1,1.24],[5.38,126.2,2.5,1.88],[-2.1,132.4,.6,-1.27]],
  [[-7.56,128.2,8.53,-.79],[-5.6,131.2,11.7,-1.86]]],
 ['荇子','花农',1,1.37,
  [[6.9,124.8,4.7,1.73],[1.74,128.6,.75,.27],[-2.3,126.7,.3,-.28],[-5.87,123.1,.7,-.87],[-8.89,121.9,3.27,-1.85],[-6.3,116.73,1.16,2.876],[-2.74,114.76,2.43,-2.5],[3.63,121.94,.2,1.93]],
  [[7.3,126.25,13,1.2],[6.9,123.66,9,1.88]]],
 ['达里','见习邮差',2,2.173,
  [[1.37,109.11,.1,3.14],[4.69,112.67,2.14,.51],[1.4,118.6,.84,-1.32],[-2.917,121.3,2.89,-2.87],[1.52,124.54,.2,1.48],[7.84,128.32,1.71,1.45],[4.73,123.13,.1,3.14],[3.34,117.44,.3,3.14],[.53,107.38,.15,3.14],[.6,102.68,1.61,3.14]],
  [[-2.75,120.85,8.12,-2.7],[6.01,116.27,3.1,1.33]]],
 ['艾文','巡街卫士',3,1.609,
  [[36.8,37.11,2.9,.09],[38.17,30.27,.32,3.03],[35.8,23.74,1.3,1.043],[34.41,16.41,.71,2.99],[37.16,8.71,2.7,2.96],[45.34,10.67,1.3,1.3],[44.75,22.43,.1,.1],[40.54,31.16,.51,.31],[39.72,38.35,2.87,.09]]],
 ['缇娜','星象学徒',4,1.434,
  [[44.9,14.87,2.21,-.7],[41.01,11.92,.5,-2.8],[39.97,6.097,6.12,3.1],[35.56,11.53,.37,-.53],[33.6,18.6,.41,.0],[36.31,22.82,3.67,2.2],[43.83,23.971,1.31,.16],[46.13,18.35,.5,-1.99]],
  [[38.1,5.18,7.55,.41],[43.7,8.38,9.38,-2.4]]],
 ['海文','行脚商人',5,1.142,
  [[30.46,17.71,4.5,-1.55],[33.6,22.54,.7,.46],[37.3,28.79,1.53,-.31],[42.377,26.35,.7,1.834],[47.42,23.34,3.881,1.44],[46.93,13.114,2.111,1.17],[37.412,10.338,2.373,-.71],[31.33,12.221,2.492,-.631]],
  [[46.93,26.59,11.811,1.36],[45.54,24.86,6.417,1.8]]],
 ['羽爵','西门卫士',3,1.487,
  [[24.83,21.132,.45,1.74],[31.851,18.197,.8,1.19],[34.433,12.643,1.77,-2.778],[41.67,12.479,.4,1.42],[48.12,19.657,.17,.83],[44.26,26.26,.21,.11],[34.99,27.89,.251,-1.66],[27.833,21.894,.37,-2.039],[22.22,19.866,2.76,-1.83]]]
]
const gossip=[
 ['小时候你们在磨坊磅秤上称木剑，一把能称出三种重量。我到现在还没弄明白。','晚上睡不着就磨麦子。第二天全村的人都跟我一样，睡不着。','今年的麦子可别再淋了！上回除完霉，面粉只剩一筐。'],
 ['我拿第一把雏菊换了双新靴子。到现在鞋底补了四回，花还在那边的窗台上开。','我这篮花等一个买主。他答应收摊前过来，买给明早要走的人。','夏天的雨来得快，拐过街角我就能数出三道彩虹。'],
 ['洛笺说，刚跑这条路第一天，要在老榆树下歇一会儿。她当年也是这么教你的吧？','今晚的信还差一封就递完了。最后这家，总是留一盏灯给我。','外套淋透也没关系，信封得干干爽爽的。'],
 ['我刚替人捡了把剑，剑脊上刻着三十七条横杠。怎么还没人来认呢。','巡夜靠耳朵。脚步乱了，多半有醉汉。脚步齐了，准是卫队长。','石板沾了水很滑，城门这段可别跑。'],
 ['我在抄旧星图。七年前有人借走最后一页，归还时折成了一只纸鸟。','星光走了那么远，才落进我手里这块小镜片里。','就算今夜没有星星，我也得按时来一趟。老师说，不能让望远镜等我。'],
 ['我从前把整座城都画进卖货的地图里。现在年纪大了，只画得下几个老朋友的家。','明早我从西门出发。今天多坐了一会儿，又舍不得走了。','外头的雨比我这把伞有劲儿多了。等天晴再出门。'],
 ['城门下面那串小字你看到了吗？一半人写的是出发，另一半人写的是回来。','晚班了。今晚换我在门口等，搭档回去陪家里人。','雨一停，地上就全是从树上掉下来的白花。']
]
const leads=[
 [0,1,2,4],[1,2,3,7],[0,3,6,10],[4,5,6,9],[5,6,7,8,10],[2,3,7,9,11],[3,4,8,11]
]
export function tidings(c,n){
 const text=gossip[n.id][c.rain>.37?2:c.day?0:1]
 const latest=leads[n.id].map(k=>notes[k]).find(q=>pending(c.p,q))
 const parcel=coffers.filter(q=>pending(c.p,q)&&q.lv<=c.p.lv+2&&dist(n,q)<74).sort((a,b)=>dist(n,a)-dist(n,b))[0]
 const dest=latest||parcel||(n.id<3?yardBoard:npcBy.bard)
 const what=latest?'有一页旧信落在路上了。':parcel?'我来时看见一只旧邮袋。':n.id<3?'练招可以去村南的空地。':'想听曲子去找伊奥吧。'
 return {o:n,dest,text,what,near:Math.round(dist(c.a,dest))}
}
function station(w,[x,z,wait,yaw]){
 const v={x,z,wait,yaw}
 for(let j=0;j<5;j++)w.push(v,.643)
 return v
}
function make(w,id,day){
 const [name,role,look,speed,path,rest]=people[id]
 let road=path.map(q=>station(w,q)),shelter=rest?.map(q=>station(w,q))||road
 const stops=day?road:shelter,start=stops[0]
 return {id,name,role,look,speed,type:'passer',stops,road,shelter,next:1,...start,wait:start.wait*.711,
   visible:false,walk:0,pace:0,stride:0,gesture:0,gaze:0,welcome:0,path:[],repath:0}
}
function nextStop(n,w){
 const dest=n.dest=n.stops[n.next]
 n.next=(n.next+1)%n.stops.length
 n.path=w.navigator.clear(n,dest,0,.57)?[dest]:w.navigator.find(n,dest)
 n.repath=0
}
export class Rounds{
 constructor(c){this.list=people.map((_,i)=>make(c.world,i,c.day))}
 meet(c){
  if(c.a.act||c.battle||c.p.main<1)return null
  let choice=null,rad=2.382
  for(let n of this.list){
   if(!n.visible)continue
   const d=dist(c.a,n)
   if(d<rad&&c.w.sight(c.a,n)){choice=n;rad=d}
  }
  return choice
 }
 step(c,dt){
  const {world:w,a}=c
  for(let n of this.list){
   const d=dist(n,a)
   n.visible=d<38
   if(!n.visible)continue
   const stops=(!c.day||c.rain>.413)?n.shelter:n.road
   if(n.stops!==stops){n.stops=stops;n.next=0;n.path.length=0;n.wait=.13+n.id*.317}
   if(d>3.98)n.welcome=0
   const close=d<1.891&&a.walk<.181&&c.p.main>0&&!c.battle&&n.welcome<2.267&&w.sight(a,n)
   if(close)n.welcome+=dt
   let pause=close
   let look=close?angle(n,a):n.dest?.yaw??n.yaw
   if(n.wait>0){
    n.wait-=dt
    pause=true
   }
   if(!pause&&!n.path.length)nextStop(n,w)
   if(!pause){
    while(n.path.length>1&&dist(n,n.path[0])<.311)n.path.shift()
    if(dist(n,n.dest)<.265){
     n.path.length=0;n.wait=n.dest.wait
     pause=true
    }
   }
   let speed=0,dx=0,dz=0
   if(!pause){
    const u=n.path[0],dl=max(.01,dist(u,n))
    look=angle(n,u)
    speed=n.speed*(n.look!==3&&c.rain>.41?1.32:1)
    speed*=clamp(dl*3.67,.361,1)
    dx=speed*(u.x-n.x)/dl;dz=speed*(u.z-n.z)/dl
   }
   const avoid=(o,r,push)=>{
    const d=dist(o,n)
    if(d>=r)return
    let f=push*(r-d)/max(.01,d)
    dx+=(n.x-o.x)*f;dz+=(n.z-o.z)*f
   }
   if(d<1.596&&d>.011&&!pause){
    const side=clamp((1.596-d)*2)*speed
    const cross=(n.x-a.x)*dz-(n.z-a.z)*dx
    const sign=cross<0?-1:1
    dx+=(a.z-n.z)*side/d*sign;dz+=(n.x-a.x)*side/d*sign
   }
   avoid(a,1.037,6.551)
   for(let v of this.list)if(n!==v&&v.visible)avoid(v,.932,3.641)
   const x=n.x,z=n.z
   n.x+=dt*dx;n.z+=dt*dz
   w.push(n,.331)
   let travel=hypot(n.x-x,n.z-z)
   if(!pause){
    if(travel<dt*speed*.267)n.repath+=dt
    else n.repath=max(0,n.repath-dt*.3)
    if(n.repath>1.03)nextStop(n,w)
   }
   n.yaw=turn(n.yaw,look,dt*(close?5.73:4.28))
   n.gaze=damp(n.gaze,clamp((3.941-d)/1.81),dt,4.3)
   n.travelled=(n.travelled||0)+travel
   n.pace=damp(n.pace,min(2.71,travel/max(dt,.0001)),dt,13)
   n.walk=clamp(n.pace*1.73);n.stride+=min(.361,travel*(n.look===2?3.881:4.81))
   n.gesture=damp(n.gesture,+!!(close||n.wait>1.684),dt,4.31)
  }
 }
}
