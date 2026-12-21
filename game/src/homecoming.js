import {PI,abs,angle,clamp,cos,damp,dist,hypot,max,min,sin,turn} from './math.js'
import {npcBy} from './places.js'
import {jobStage} from './story.js'
import {region} from './valley.js'

// The tower's last room is already on the next quest while the player
// is turning over a card. Only put a travelling actor on the open road.
export const travelling=p=>p.main===jobStage-1||!!p.cenRoad
const answers=[
 ['把那把木剑给我瞧瞧。你还在剑柄上刻横道啊？','@七十三道。我只刻了七十三道。最后一道，得咱俩一起刻。'],
 ['你那双拳套，我都给你补好了。咳，久了点，线没断。','@两只拇指都在左边。岑，你又把它缝反了。'],
 ['还记得桥头那家打靶摊吗？一枚铜子儿，三发。','@记得。你替我攒了一个冬天的铜子儿，只为打下那辆小邮车。'],
 ['这盏纸灯是我叠的？我进塔的时候，你说它只能亮一夜。','@嗯。灯芯我换过好几回。纸没换。'],
 ['你那柄锤，还使得顺手吗？我按你的手量的，趁你在码头上睡午觉的时候。','@怪不得。岑，你量的是哪只手？我左手攥着个馒头。']
]
const towns={
 '风炉城':['还以为进城要查冒险证呢。','@看见没有，抬头站着的那个卫兵？小时候他帮咱俩捡过风筝。','哦。难怪他冲我笑。'],
 '榆铃村':['树长高这么多了？信箱都够不着了。','@哪儿啊。你以前是踩在我肩膀上投的信。','……也对。寄信的那个人总是我，收信的那个人也是我。'],
 '霜眠岭':['听，那边有两串铃铛在响。','@想绕过去看看吗？','不了。让她们姐妹俩好好说说话吧。'],
 '榆铃林':['以前一走到这儿，你就攥紧了我的袖子。','@胡说。你低头，看看现在是谁在拽谁。','我就拽一下。树这么密，走散了不好找。'],
 '铸钟遗址':['我在塔里数了好些年，今天头一回听见鸟叫。','@还数吗？','不数了。往南走，咱们回家。']
}
function dialogue(c,first){
 const p=c.p
 if(first)return {title:'下山',lines:[
  '慢一点，$。我……我有点记不得下山的路了。',
  p.k===4?'@记不得就跟着脚印走。瞧，这一串是我上山的时候留下的。':'@从前都是你走在前面。进了林子还回头吓我。',
  ...answers[p.k],
  '我走的时候，跟洛笺说好了天黑就回来。',
  p.choices[0]?'@我知道。她说，那天替我们留了一夜的门。':'@那就回去敲门。剩下那半枚扣子，这回你可得收好了。',
  '好。你领路。我跟着。'
 ]}
 const area=region(c.a.x,c.a.z),lines=towns[area]
 if(p.cenRoad===1)return {title:'迟到的乘客',lines:[
  '我想坐一回巴洛的车。这次我攒够了钱，用不着再躲进邮袋了。',
  '@上车去吧，巴洛一直给你留着位子。',
  '要是我先到，就在喷泉旁等你。你可别一个人偷偷跑去转职。'
 ]}
 if(c.rain>.34)return {title:'听雨',lines:['从前我总觉得，山下的雨比钟声还吵。','@现在呢？','现在想再听一会儿。走慢点吧。']}
 if(p.k===4&&area==='风炉城')return {title:'一块儿进城',lines:['你看，进城的人里头也有白头发的。','@是啊。我当年怎么就没看见呢？','低着头走路，哪看得见人家的头发。']}
 if(p.k===4&&area==='榆铃林')return {title:'新锤',lines:['馒头那事是真的？','@真要是量错了，我能把它用到今天？','嘁，吓我一跳。']}
 if(lines)return {title:area+'的旧事',lines}
 if(!c.day)return {title:'夜路',lines:['不回头也行，我就在你后面。','@我知道。你的鞋底上还粘着块石子，咔哒咔哒的。','……你一说我倒舍不得抠掉了。']}
 return {title:'沿途',lines:['还走得动吗？','@要歇会儿？','想看看你一路走过的地方。你指给我看，好不好？']}
}

function spacing(c,r,theta,back){
 const a=c.a,partner=c.b.party?.alive&&c.b.party.a,w=c.world
 let best=-Infinity,pos
 for(let [side,depth] of [[-1.31,back],[1.36,back],[-.78,-1.369],[.76,-1.391],[0,-1.71],[-1.29,1],[1.41,.63],[0,1.67]]){
  const x=a.x+cos(theta)*side+sin(theta)*depth,z=a.z-sin(theta)*side+cos(theta)*depth
  const v={x,z}
  for(let i=0;i<3;i++)w.push(v,.36)
  const d=dist(a,v)
  const score=-3*hypot(v.x-x,v.z-z)-abs(d-1.619)-(d<.944?3:0)-(w.sight(a,v)?0:6)-
   (partner?max(0,1.381-dist(partner,v))*2:0)-(r?.placed?.294*dist(v,r):0)-(side<0?0:.092)-(depth===back?0:.731)
  if(score>best){best=score;pos=v}
 }
 return pos
}
function clear(c,u,d){
 return c.nav.clear(u,d,.048,.389)&&c.w.sight(u,d)
}
export class Homecoming{
 constructor(c){
  Object.assign(this,npcBy.cen)
  this.homeward=true;this.walk=this.air=this.stride=this.run=0
  this.distance=this.age=0
  this.settle(c)
 }
 settle(c){
  const a=c.a
  // Aim away from the tower when leaving, otherwise follow the look
  // direction the player chose at the previous waystone.
  this.placed=false
  const pos=spacing(c,this,a.yaw,dist(a,{x:0,z:-144})<8?1.109:.227)
  this.x=pos.x;this.z=pos.z;this.y=c.world.field(this.x,this.z)
  this.yaw=this.walkDir=angle(this,a)
  this.heading=a.yaw;this.walk=this.run=this.think=this.stuck=this.speed=0
  this.next=null;this.placed=true;this.rest=0
  this.last={x:a.x,z:a.z}
 }
 talk(c){
  const first=c.p.main===jobStage-1&&!c.p.reunion
  const q={chapter:c.p.main>=jobStage?7:6,kind:'talk',aside:true,first,prize:{},...dialogue(c,first)}
  this.yaw=angle(this,c.a);this.walk=0
  c.show('talk',{o:this,q})
 }
 step(c,dt){
  const a=c.a,w=c.world,p=c.p
  const gap=dist(a,this)
  if(gap>19||dist(this.last,a)>8||this.stuck>1.51&&gap>7.6){
   this.settle(c);return
  }
  const now=dist(this.last,a)
  this.distance+=now;this.age+=dt
  const moving=now>.655*dt+1e-5
  if(moving){
   this.heading=turn(this.heading,angle(this.last,a),min(1,dt*10))
   this.rest=0
  }else this.rest+=dt
  this.last.x=a.x;this.last.z=a.z
  const fountain=p.cenRoad===1&&dist(a,npcBy.cen)<13.79
  const partner=c.b.party?.alive&&c.b.party.a
  const wait=!moving&&!fountain&&gap<2.22&&gap>1.06&&(!partner||dist(this,partner)>.84)&&w.sight(a,this)
  this.think-=dt
  if(!wait&&(this.think<=0||!this.next)){
   this.think=.097
   const d=fountain?npcBy.cen:spacing(c,this,this.heading,c.battle?-1.469:moving?.262:.134)
   if(clear(c,this,d))this.next=d
   else if(!fountain&&clear(c,this,a))this.next={x:a.x,z:a.z}
   else{
    const path=c.nav.find(this,d)
    this.next=path.find(q=>dist(this,q)>.508)||d
    this.think=.224
   }
  }
  const to=this.next||a,dx=to.x-this.x,dz=to.z-this.z,D=hypot(dx,dz)
  const speed=wait?0:min(11.784,max(0,D-.073)*7.338)
  this.speed=damp(this.speed,speed,dt,wait?20:12.71)
  const step=min(D,dt*this.speed)
  const v={x:this.x,z:this.z}
  if(D>.001){
   v.x+=dx*step/D;v.z+=dz*step/D
  }
  const avoid=(q,s)=>{
   const d=dist(q,v)
   if(d<s){
    const heading=d>.001?angle(q,v):this.heading+PI/2
    v.x=q.x+s*sin(heading);v.z=q.z+s*cos(heading)
   }
  }
  if(partner)avoid(partner,.768)
  avoid(a,.786)
  for(let i=0;i<3;i++)w.push(v,.342)
  const real=dist(this,v)
  if(real>dt*.433+.00001){
   this.walkDir=angle(this,v)
   this.stride+=real*(2.37-.481*this.run)
  }
  this.stuck=!wait&&D>.64&&real<.412*step?this.stuck+dt:0
  this.run=damp(this.run,this.speed>6.12?1:0,dt,9)
  this.walk=damp(this.walk,clamp(real/max(.006,dt*3.63)),dt,16)
  const face=this.walk<.124?angle(this,a):this.walkDir
  this.yaw=turn(this.yaw,face,min(1,dt*(this.walk>.15?15:5.271)))
  this.x=v.x;this.z=v.z;this.y=w.field(v.x,v.z)
  if(fountain&&dist(this,npcBy.cen)<.498){
   p.cenRoad=0;c.b.homeward=null;c.needSave=true
   c.notify('岑在喷泉边停下了。　「去吧，我在这儿等。」','#ffe691')
  }
 }
}
export function sendAlong(c,regroup=false){
 if(!travelling(c.p)){c.b.homeward=null;return}
 if(c.match||c.run)return
 if(!c.b.homeward)c.b.homeward=new Homecoming(c)
 else if(regroup)c.b.homeward.settle(c)
 return c.b.homeward
}

