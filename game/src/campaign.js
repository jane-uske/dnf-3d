import {PI,TAU,sin,cos,round,floor,max,min,clamp,hypot,damp,dist,rand,rng,choose} from './math.js'
import {greenPromotion} from './green-road.js'
import {found,printed,recoverBook} from './bestiary.js'
import {sendAlong} from './homecoming.js'
import {tidings} from './rounds.js'
import {enemies} from './roster.js'
import {Guide} from './guide.js'
import {Companion} from './duet.js'
import {Battle} from './battle.js'
import {classes,xp,need,derive,gear,keepsake,raidRelic,relicChance,equip,enhance,power,learn,rarity,sale,consumables} from './book.js'
import {gates,stones,camps,region,homeD,townD} from './valley.js'
import {point,contacts,notes,coffers,npcBy,pending} from './places.js'
import {sceneFor,side,chapters,objective,progress,sideCheck,sideGoal,count,goal,matches,jobStage,levelTips} from './story.js'
export const SHOP=[{cost:28,qty:1},{cost:24,qty:1},{cost:52,qty:1},{cost:17,qty:1},{cost:45,qty:1},{cost:57,qty:1},{cost:360,qty:1}]
const colorCoin='#ffce53',mint='#81ebde',rose='#ff9983'
export const shopNames=[...consumables,'初辉矿石','复苏羽毛']
import {bagCapacity} from './safe.js'
export const itemLimit=bagCapacity
// Only untouched, unlocked items below the current loadout can be recycled in bulk.
export const surplus=(p,e,rank=1)=>!e.pin&&!e.plus&&e.relic==null&&e.tier<=rank&&power(e)<=power(p.equip[e.slot])
export const scrapYield=e=>1+(e.tier===2?2:e.tier===1?1:0)+Math.floor(e.lv/9)
const pins=new Set(contacts)
const reach=q=>q.type==='coach'?3.49:q.type==='gate'?4.33:q.type==='npc'?3.12:q.type==='stone'?2.31:2.442
const titles=['清晨微风','云间日光','细雨','骤雨','晴夜']
export function adjective(c){return c.plus?'+'+c.plus+' '+c.name:c.name}
export function potionInfo(p,i){
 let hp=[.45,0,0,.219,.694][i],mp=[0,.531,0,0,.13][i]
 return {hp:round(p.stat.hp*hp),mp:round(p.stat.mp*mp)}
}
export function nudgePoint(w,p,R=.37){
 let v={x:p.x,z:p.z}
 for(let i=0;i<6;i++)w.push(v,R)
 return v
}
export class Campaign{
 constructor(p,world,emit=()=>{}){
  recoverBook(p)
  this.p=p;this.world=world;this.emit=emit
  this.nav=world.navigator||(world.navigator=new Guide(world))
  this.b=new Battle(p,world,(key,e)=>this.combat(key,e))
  this.run=null;this.camps=new Map();this.drops=p.waiting||[];this.slot=0;this.particles=0
  this.tick=0;this.campTime=0;this.coolMessage=0;this.auto=null
  this.sector='';this.rain=0;this.areaTime=0;this.track=null;this.current=null
  this.nearby=null;this.message=0;this.logs=[];this.active=true;this.treasure=0
  this.shopStock=[];this.handled=0;this.needSave=false
  this.notify=(text,col,quiet=false)=>{
   this.logs.unshift({text,col:col||'#ffe6b1',t:this.b.time})
   if(this.logs.length>72)this.logs.pop()
   this.emit('log',{text,col,quiet})
  }
  this.b.warp(p.x,p.z,p.yaw)
  this.b.a.inv=1.62
  if(p.partner)this.b.party=new Companion(this.b,p.partner)
  this.track=p.tracked??null
  this.populate()
  sendAlong(this)
 }
 get a(){return this.b.a}
 get w(){return this.b.w}
 get quest(){return sceneFor(this.p.main,this.p)}
 sideHunt(q){
  const a=this.a,p=this.p,b=this.b
  let best=null,minCost=Infinity
  for(let i=0;i<camps.length;i++){
   let [x,z,lv,id,n]=camps[i]
   if(q.kind==='kind'&&!q.ids.includes(id))continue
   const strong=lv>=4&&i%3===2,heavy=[2,6,8,10].includes(id)
   if(q.kind==='break'&&!strong&&!heavy)continue
   let group=this.camps.get(i),value=hypot(x-a.x,z-a.z)
   let u=null
   if(group){
    const active=group.units.filter(u=>!u.death&&!u.retired&&(q.kind!=='break'||heavy||u.elite))
    if(!active.length&&(group.next>b.time||value<8))continue
    if(value<16){
     u=active.sort((l,r)=>dist(a,l)-dist(a,r))[0]
     if(u)value=dist(a,u)
    }
   }
   let cost=value+max(0,lv-p.lv-1)*16
   if(q.kind==='break')cost+=!strong?11:0
   if(q.kind==='combo')cost+=max(0,p.lv-lv-1)*13+max(0,6-n)*4
   if(cost<minCost){
    minCost=cost
    best=u?point(u.x,u.z,u.data.name,'hunt'):point(x,z,enemies[id].name+'营地')
   }
  }
  return best
 }
 get pin(){
  if(this.lodge)return null
  if(this.match)return this.match.pin
  if(this.run)return this.run.pin||null
  let v=this.auto
  if(v)return v
  if(this.track!=null){
   let q=side[this.track],o=sideGoal(this.p,q)
   if(o)return o
   if(['kind','break','combo'].includes(q.kind))return this.sideHunt(q)
   let list=q.kind==='notes'?notes:q.kind==='chests'?coffers:q.kind==='stones'?stones:q.kind==='hard'?gates:null
   if(list)return list.filter(x=>pending(this.p,x)&&(x.type!=='stone'||!this.p.known.includes(x.i))&&(x.type!=='gate'||this.p.clears[x.i]&&this.canEnter(x.i,false))).sort((q,r)=>dist(this.a,q)-dist(this.a,r))[0]||npcBy[q.npc]
  }
  const q=this.quest
  if(q?.kind==='kill'){
   const a=goal(q)
   const alive=this.b.units.filter(u=>!u.death&&u.camp===q.camp)
   if(alive.length&&dist(this.a,a)<15){
    let t=alive.sort((l,r)=>dist(this.a,l)-dist(this.a,r))[0]
    return point(t.x,t.z,t.data.name,'hunt')
   }
   return a
  }
  return !q&&!this.p.oldPromise?npcBy.cen:goal(q)
 }
 get route(){
  if(this.match)return this.match.route
  const t=this.pin
  return !t?[]:this.run||t.tag==='hunt'&&dist(this.a,t)<4.21?[t]:this.nav.route(this.a,t)
 }
 get waypoint(){return this.route[0]||null}
 get day(){return this.p.clock>=6.35&&this.p.clock<18.39}
 get season(){return this.rain>.57?titles[3]:this.rain>.13?titles[2]:this.day?this.p.clock<9?titles[0]:titles[1]:titles[4]}
 get battle(){return this.b.combat>.17&&!this.safe}
 get safe(){return !!this.lodge||!this.run&&(homeD(this.a.x,this.a.z)<17||townD(this.a.x,this.a.z)<21)}
 get trackText(){
  if(this.lodge)return this.p.main===0?'和洛笺谈谈，收下第一封信':'沿着地毯往下走，前往榆铃村'
  if(this.match)return this.match.hint
  if(this.run)return this.run.text
  if(this.auto)return '前往标记 · '+this.auto.name
  if(this.track!=null){
   const q=side[this.track],v=progress(this.p,q)
   if(!this.p.side[q.i])return '找'+npcBy[q.npc].name+'接取委托'
   return v>=q.total?'找'+npcBy[q.npc].name+'交付':q.task+'　'+v+' / '+q.total
  }
  return !this.quest&&!this.p.oldPromise?'去风炉城喷泉找岑':objective(this.p)
 }
 sound(name){this.emit('sound',{name})}
 show(panel,data={}){this.emit('panel',{panel,...data})}
 text(text,col){this.emit('notice',{text,col})}
 badge(text,sub='',col){this.emit('title',{text,sub,col})}
 save(){
  if(this.match){this.emit('save',{p:this.match.actual});return}
  if(this.run?.finishing)return
  this.b.party?.record()
  this.p.waiting=this.drops
  this.p.tracked=this.track
  this.p.journey=this.run?this.run.snapshot():null
  if(this.lodge)this.lodge.capture()
  else if(!this.run){
   let p=this.p,a=this.a
   p.x=a.x;p.z=a.z;p.yaw=a.yaw
  }
  this.emit('save',{})
 }
 level(amount,silent=false){
  const p=this.p
  if(amount<=0||p.lv>=18)return
  let lv=p.lv
  const d=xp(p,amount,this.notify)
  if(!silent)this.notify('获得 '+floor(amount)+' 经验值','#aae786',true)
  if(d){
   this.sound('level')
   this.emit('level',{lv:p.lv,old:lv})
   this.emit('title',{text:'升至 '+p.lv+' 级',sub:levelTips[p.lv]||'获得技能点，按 N 打开技能书。',col:colorCoin,level:p.lv})
   this.notify('等级提升　Lv.'+p.lv+'　可用技能点 '+p.sp,colorCoin)
   this.needSave=true
  }
 }
 receive(e,q=false){
  let p=this.p
  if(p.bag.length>=itemLimit){
   let list=p.bag.filter(t=>surplus(p,t))
   let worst=list.sort((a,b)=>a.tier-b.tier||power(a)-power(b))[0]
   if(worst&&e.tier>=worst.tier)this.sell(worst.id,true)
   else if(e.tier<2&&e.relic==null&&!e.pin&&!e.plus){
    p.gold+=sale(e);this.notify('行囊已满，'+e.name+' 已兑换 '+sale(e)+' 金币',colorCoin);return
   }else this.notify('已存入备用行囊，请回收多余装备。',rose)
  }
  p.bag.push(e)
  this.notify('获得 '+adjective(e)+(power(e)>power(p.equip[e.slot])?'　↑ 推荐装备':''),rarity[e.tier],q)
  if(e.tier>=3){
   this.sound('rare');this.emit('rarity',{item:e})
  }
 }
 reward(r={},show=true){
  let p=this.p
  if(r.xp)this.level(r.xp)
  if(r.to&&p.lv<r.to){
   let sum=-p.exp
   for(let lv=p.lv;lv<r.to;lv++)sum+=need(lv)
   this.level(sum)
  }
  if(r.gold)p.gold+=r.gold
  if(r.ore)p.ore+=r.ore
  if(r.pots)r.pots.forEach((v,i)=>p.cons[i]+=v)
  if(r.res)p.revive+=r.res
  if(show&&(r.gold||r.ore||r.pots)){
   let label=[r.gold?r.gold+' 金币':'',r.ore?'初辉矿石 ×'+r.ore:'',r.pots?'补给已入袋':''].filter(Boolean)
   this.notify(label.join('　'),colorCoin,true)
  }
  if(r.temper){
   // Only the first smith conversation carries this flag. A veteran's
   // equipment is never downgraded when returning from a side trip.
   const e=p.equip[0]
   if(e&&e.plus<1){
    e.plus=1;derive(p);this.sound('forge')
    this.notify('锻造成功　'+e.name+' +1','#ffcc72',true)
   }else p.ore+=2
  }
  if(r.gear){
   const [slot,tier,name]=r.gear
   this.receive(gear(p,slot,p.lv,tier,name))
  }
 }
 advance(expected=this.quest){
  let p=this.p,q=this.quest
  if(!q||q!==expected||p.main===jobStage&&!p.job)return
  p.main++;this.auto=null
  if(p.main===jobStage)p.cenRoad=1
  else p.cenRoad=0
  sendAlong(this)
  this.sound('accept');this.notify('任务完成　'+q.title,'#ffdf83',true)
  this.reward(q.prize)
  if(this.quest){
   this.emit('stage',{q:this.quest,prev:q})
   if(this.quest.kind==='kill'){
    const camp=this.camps.get(this.quest.camp)
    if(camp)camp.next=0
   }
   if(this.quest.chapter!==q.chapter)this.badge(chapters[this.quest.chapter],this.quest.title)
   else this.notify('新目标　'+objective(p),'#fcdf81')
  }else this.badge('回信已至','全部主线完成。还有路，就还能重逢。')
  this.save()
 }
 promote(job){
  const p=this.p
  if((p.main!==jobStage&&!greenPromotion(p))||p.lv!==18||![1,2].includes(job)||p.job)return
  p.job=job;p.skill[5]=1;p.sp+=3;derive(p,true)
  if(p.main===jobStage)this.advance()
  const weapon=gear(p,0,18,4,classes[p.k].jobs[job-1][0]+' · '+['风声','朝霞','逐日','月引','归潮'][p.k])
  weapon.plus=max(3,p.equip[0].plus);weapon.pin=true
  this.receive(weapon);equip(p,weapon.id);derive(p,true)
  this.sound('job');this.emit('promote',{job})
  this.save()
 }
 progressSide(q){
  const p=this.p,c=p.side[q.i]
  if(!c){
   if(p.lv<q.lv)return
   p.side[q.i]={v:0,done:false}
   if(q.kind==='find'&&p.visited.includes(q.ids))p.side[q.i].v=1
   this.notify('接受委托　'+q.title,mint)
   this.sound('accept')
  }else if(!c.done&&progress(p,q)>=q.total){
   c.done=true
   if(this.track===q.i)this.track=null
   this.notify('委托完成　'+q.title,mint)
   this.reward(q.prize)
   this.sound('learn')
  }else if(!c.done){this.track=q.i;this.auto=null}
  this.save()
 }
 canEnter(id,show=true){
  let p=this.p,g=gates[id]
  let reason=p.lv<g.lv-1?'先升到 '+(g.lv-1)+' 级，再来挑战。':id>=6&&!p.job?'完成转职后，海上的风才会回应你。':id===5&&[0,1,2,3,4].some(i=>!p.clears[i])?'找齐前五座地下城的钟齿。':''
  if(show&&reason)this.text(reason,rose)
  return !reason
 }
 used(id){
  const p=this.p,a=this.a
  if(!p.cons[id]){this.text(consumables[id]+'已用完');return false}
  if(id===2){
   if(this.run||this.battle){this.text('战斗或地下城中无法使用羽印');return false}
   p.cons[id]--
   this.travel(p.home,true);return true
  }
  let q=potionInfo(p,id)
  if(q.hp&&a.healthCd>.014||q.mp&&a.manaCd>.014){this.text('药剂冷却中');return false}
  if(!(q.hp&&p.hp<p.stat.hp-.2||q.mp&&p.mp<p.stat.mp-.2)){this.text('无需恢复');return false}
  p.cons[id]--
  if(q.hp){a.healthCd=id===3?3.5:6.136;p.hp=min(p.stat.hp,p.hp+q.hp)}
  if(q.mp){a.manaCd=4.263;p.mp=min(p.stat.mp,p.mp+q.mp)}
  this.emit('heal',q);this.sound('potion');this.needSave=true
  return true
 }
 travel(i,home=false){
  const p=this.p
  if(!p.known.includes(i)||!home&&this.battle||this.run)return
  this.lodge?.depart(false,true)
  const g=stones[i]
  this.gather(true)
  if(g.port)this.b.warp(-142.781,26.021,-PI*.5)
  else this.b.warp(g.x-1.18,g.z+1.147,PI)
  sendAlong(this,true)
  this.b.grace=2.98
  p.home=i;this.auto=null;this.areaTime=0;this.campTime=0
  this.sector=region(this.a.x,this.a.z)
  this.sound('travel');this.save();this.emit('warp',{g})
 }
 discover(i){
  const p=this.p
  if(!p.known.includes(i)){
   p.home=i;p.known.push(i)
   this.notify('点亮驿灯　'+stones[i].name+'　可从地图传送',mint)
   this.sound('learn');this.emit('heal',{hp:0,mp:0})
   this.save()
  }
 }
 rest(){
  const p=this.p
  if(p.gold<20){this.text('金币不足');return false}
  p.gold-=20;p.clock=this.day?20.13:8.11
  derive(p,true);this.b.party?.refresh();this.sound('rest')
  this.notify(p.clock>12?'一觉睡到星光满城。':'一觉醒来，天已大亮。',mint);this.save()
  return true
 }
 buy(i,qty=1){
  const p=this.p,cost=SHOP[i].cost*qty
  if(cost>p.gold){this.text('还差 '+(cost-p.gold)+' 金币');return false}
  if(i<5)p.cons[i]+=qty
  else if(i===5)p.ore+=qty
  else p.revive+=qty
  p.gold-=cost
  this.sound('gold');this.notify('购入 '+shopNames[i]+' ×'+qty,colorCoin,true);this.save();return true
 }
 stock(){
  let p=this.p
  if(!this.shopStock.length||this.stockLevel!==p.lv){
   this.stockLevel=p.lv
   this.shopStock=Array.from({length:6},(_,j)=>gear(p,j===5?0:j,p.lv,j===5?2:1))
  }
  return this.shopStock
 }
 buyGear(id){
  const item=this.stock().find(e=>e.id===id),p=this.p
  if(!item)return
  const cost=sale(item)*4
  if(p.gold<cost){this.text('还差 '+(cost-p.gold)+' 金币');return false}
  if(p.bag.length>=itemLimit){this.text('先整理一下背包');return false}
  this.receive({...item,id:++p.serial});p.gold-=cost
  this.sound('gold');this.save();return true
 }
 sell(id,quiet=false){
  const p=this.p,i=p.bag.findIndex(e=>e.id===id&&!e.pin)
  if(i===-1)return 0
  const e=p.bag.splice(i,1)[0],v=sale(e)
  p.gold+=v
  if(!quiet){this.notify('出售 '+adjective(e)+'　+'+v+' 金币',colorCoin,true);this.sound('gold');this.save()}
  return v
 }
 sortSell(ids){
  const p=this.p
  let v=0
  for(let item of [...p.bag])if((!ids||ids.has(item.id))&&surplus(p,item))v+=this.sell(item.id,true)
  if(v){this.sound('gold');this.notify('已出售多余普装和精良装备　+'+v+' 金币',colorCoin);this.save()}
  else this.text('没有可批量出售的装备')
 }
 salvage(ids){
  const p=this.p,keep=[]
  let ore=0,count=0
  for(const item of p.bag){
   if(!ids.has(item.id)||!surplus(p,item,2)){keep.push(item);continue}
   ore+=scrapYield(item);count++
  }
  if(!count)return
  p.bag=keep;p.ore+=ore
  this.sound('forge');this.notify('分解装备 ×'+count+'　获得初辉矿石 ×'+ore,mint)
  this.save()
  return {count,ore}
 }
 equipItem(id){
  if(equip(this.p,id)){this.sound('equip');this.save();return true}
  return false
 }
 best(){
  let p=this.p,n=0
  for(let i=0;i<5;i++){
   let v=p.bag.filter(e=>e.slot===i&&e.lv<=p.lv).sort((l,r)=>power(r)-power(l))[0]
   if(v&&power(v)>power(p.equip[i])){
    equip(p,v.id);n++
   }
  }
  if(n){this.sound('equip');this.save();this.text('换上 '+n+' 件更强的装备',mint)}
  else this.text('已穿戴最高评分的装备')
 }
 smith(e,stage){
  const p=this.p,res=enhance(p,e)
  if(res===null){this.text(e.plus===10?'已达到强化上限':'金币或初辉矿石不足');return null}
  const message=res?'强化成功　'+adjective(e):'强化失败，保持 +'+e.plus
  const report=()=>this.notify(message,res?colorCoin:rose)
  if(stage)stage(res,report)
  else{this.sound(res?'forge':'fail');report()}
  if(res)sideCheck(p,'forge',1,this.notify)
  this.save()
  return res
 }
 learn(i){
  let ok=learn(this.p,i)
  if(ok){this.sound('learn');this.save()}
  return ok
 }
 resetSkills(){
  let p=this.p
  for(let i=0;i<8;i++){
   let base=i<6&&p.skill[i]?1:0
   p.sp+=p.skill[i]-base;p.skill[i]=base
  }
  derive(p);this.sound('page');this.save()
 }

 explore(o){
  let p=this.p
  if(!pending(p,o))return
  if(this.auto===o)this.auto=null
  if(o.type==='note'){
   p.post.push(o.i)
   this.notify('收藏旧信　'+o.name+'　'+p.post.length+' / 12',mint)
   this.reward({gold:39,ore:1})
   this.sound('secret')
  }
  if(o.type==='relic'){
   if(!p.visited.includes(o.i))p.visited.push(o.i)
   sideCheck(p,'find',o.i,this.notify)
   if(this.quest?.kind==='relic'&&this.quest.id===o.i)this.advance()
  }
  if(o.type==='chest'){
   p.looted.push(o.i)
   let n=min(p.lv,o.lv)
   this.drop(o,{gold:57+n*19,ore:1+floor(o.lv/5),item:gear(p,choose([0,1,2,3,4]),n,Math.random()<.16?3:2)})
   this.sound('secret');this.emit('chest',{o})
  }
  this.save()
 }
 drop(u,stuff){
  const o={x:u.x+rand(-.43,.43),z:u.z+rand(-.43,.43),t:0,phase:rand(0,TAU),...stuff}
  this.w.push(o,.109)
  o.y=this.w.field(o.x,o.z)
  this.drops.push(o)
  this.emit('drop',{o})
 }
 gather(force=false,dt=0){
  let drops=this.drops,p=this.p,j=0,gold=0,rare=false
  for(let o of drops){
   o.t+=dt
   if(!force&&(o.t<.54||dist(o,this.a)>2.69&&(o.t<1.97||dist(o,this.a)>15.167)&&o.t<23)){
    drops[j++]=o;continue
   }
   if(o.item){this.receive(o.item,true);rare=true}
   if(o.pot!==undefined){
    p.cons[o.pot]++;this.notify(consumables[o.pot]+' ×1',mint,true)
   }
   if(o.ore){p.ore+=o.ore;this.notify('初辉矿石 ×'+o.ore,'#9fdcf3',true)}
   if(o.gold){p.gold+=o.gold;gold+=o.gold}
   this.emit('pickup',{o})
   this.needSave=true
  }
  drops.length=j
  if(gold){
   this.notify('拾取 '+gold+' 金币',colorCoin,true)
   if(!rare)this.sound('gold')
  }
  if(rare)this.sound('loot')
 }
 kill(u){
  const p=this.p,o=u.data,z=o.boss,m=u.elite,run=this.run
  p.kills++
  if(o.artCode&&!u.dummy&&!u.sparring){
   const stats=p.groveSeen??={}
   stats[o.artCode]=(stats[o.artCode]||0)+1
   if(run?.gran&&stats[o.artCode]===1){
    const n=Object.keys(stats).length
    this.emit('found',{id:o.id,name:o.name,n,artCode:o.artCode})
    if(n===23)this.badge('格兰之森图鉴 · 集齐','全 23 种魔物讨伐完成。')
   }
  }
  if(!run?.gran&&!u.dummy&&!u.sparring&&found(p,o.id)){
   const n=printed(p),count=o.artCode?Object.keys(p.groveSeen).length:n
   this.emit('found',{id:o.id,name:o.name,n:count,artCode:o.artCode})
   this.notify('新卡片　'+o.name+'　'+count+' / '+(o.artCode?23:enemies.length),'#ffc873',true)
   if(n===1)this.notify('打开冒险手记，翻到「图鉴」可慢放招式。','#95daee',true)
   if(n===enemies.length)this.badge('魔物图鉴 · 集齐','最后一张也收下了，回去翻翻吧。')
  }
  if(!run&&this.camps.has(u.camp))this.camps.get(u.camp).lastKill=this.b.time
  const scale=(z?5:m?2:1)*(run?1+.25*run.hard:1)
  let amount=(run?5.24+u.lv*.717:16.2+u.lv*1.91)*scale
  if(p.lv>u.lv+2)amount*=max(.218,1-(p.lv-u.lv-2)*.236)
  this.level(floor(amount),true)
  let chance=Math.random(),tier=chance<.006?3:chance<.161?2:chance<.44?1:0
  const loot={gold:round((4.77+u.lv*.648)*rand(.87,1.44)*scale)}
  if(Math.random()<(run?.079:.123)||m||z){
   let rank=clamp(tier+(z?2:m?1:0)+(run&&run.hard>0&&Math.random()<.183?1:0),0,z?4:3)
   let slot=choose([0,0,1,2,3,4])
   if(z&&run&&!run.gran&&Math.random()<relicChance(p,raidRelic(run.id),run.hard)){
     const quality=min(4,max(rank,run.hard+2))
     loot.item=keepsake(p,raidRelic(run.id),min(p.lv,u.lv+1),quality)
     run.heirloom=loot.item.id
    }else loot.item=gear(p,slot,min(p.lv,u.lv+(z?1:0)),rank)
  }
  if(Math.random()<.073||m||z)loot.ore=z?3:1
  if(Math.random()<.103||z)loot.pot=choose([0,0,1,3])
  this.drop(u,loot)
  if(run?.gran)return
  sideCheck(p,'kind',u,this.notify)
  if(this.quest?.kind==='kill'&&matches(this.quest,u)){
   p.counts[p.main]=count(p)+1
   if(count(p)>=this.quest.total)this.advance()
  }
 }
 combat(key,q){
  const p=this.p
  this.emit('combat',{key,q})
  if(key==='fell')this.notify(this.b.party.p.name+' 暂时倒下。靠近同伴可加快救援。',rose)
  if(key==='returned')this.notify(this.b.party.p.name+' 已重新加入战斗。',mint)
  if(key==='kill')this.kill(q.u)
  if(key==='down'){
   this.b.cancel();p.deaths++;this.emit('dead',{});this.needSave=true
  }
  if(key==='shatter')sideCheck(p,'break',1,this.notify)
  if(key==='break'){
   let box=q.box
   if(box.model)box.model.visible=false
   if(box.heal){
    p.hp=min(p.stat.hp,p.hp+p.stat.hp*.293)
    p.mp=min(p.stat.mp,p.mp+p.stat.mp*.356)
    this.emit('heal',{hp:round(p.stat.hp*.293),mp:round(p.stat.mp*.356)})
   }else this.drop(box,{gold:14+p.lv*2,pot:choose([0,1,3])})
  }
  if(this.run)this.run.on(key,q)
 }
 revive(feather=false){
  const p=this.p
  if(feather&&p.revive<1)return
  derive(p,true);this.b.party?.refresh()
  this.b.stop=0;this.a.death=0;this.b.cancel()
  if(feather){
   p.revive--;this.a.inv=3.4;this.a.hurt=0;this.a.air=this.a.dy=0
   this.a.cd.fill(0);this.a.gripCd=0
   if(this.run)this.run.revives++
  }else{
   if(this.run)this.run.leave(false)
   this.travel(p.home,true)
  }
  this.sound('level');this.emit('heal',{hp:p.hp,mp:p.mp});this.save()
 }
 populate(){
  if(this.run)return
  const b=this.b,a=b.a
  camps.forEach(([x,z,lv,id,n],i)=>{
   let d=hypot(x-a.x,z-a.z),s=this.camps.get(i)
   if(d>43)return
   if(!s){s={seq:0,next:0,units:[]};this.camps.set(i,s)}
   const wanted=this.quest?.kind==='kill'&&this.quest.camp===i
   const alive=s.units.filter(u=>!u.death&&!u.retired)
   if(alive.length){s.next=b.time+37;return}
   if(d>31)return
   if(s.seq&&wanted&&s.lastKill!=null&&b.time<s.lastKill+1.87)return
   if(s.seq&&s.next>b.time&&!wanted)return
   if(!wanted&&d<8&&s.seq)return
   const r=rng(7151+i*42+s.seq*24)
   s.units=[];s.next=b.time+37;s.seq++;s.respawn=0
   for(let j=0;j<n;j++){
    const phi=j*TAU/n+.53,rad=i===0?1.839:r(1.773,3.51)
    const point=nudgePoint(b.w,{x:x+sin(phi)*rad,z:z+cos(phi)*rad},.72)
    const elite=lv>=4&&j===n-1&&i%3===2
    const unit=b.spawn(id,lv,point.x,point.z,{camp:i,elite,home:{...point,yaw:phi},yaw:phi,
     mult:lv<=1?.836:lv<=2?.913:1,atkMod:lv<=2?.76:1})
    s.units.push(unit)
   }
  })
 }
 nearest(){
  if(this.lodge)return this.lodge.closest()
  const p=this.p,a=this.a
  if(this.run)return this.run.nearby
  const pin=this.pin
  let o=null,r=100
  for(let q of contacts){
   if(!pending(p,q))continue
   let d=dist(q,a)
   const range=reach(q)
   if(d>range+(q===this.nearby?.525:0))continue
   if(q.type==='npc'&&d>1.2&&!this.w.sight(a,q))continue
   const mail=q.type==='mail'&&d<1.92&&(d<1.107||(q.x-a.x)*sin(a.yaw)+(q.z-a.z)*cos(a.yaw)>.241*d)
   let s=d-(q===pin?2.03:mail?1.953:0)-(q.type==='npc'?.256:0)
   if(s<r){o=q;r=s}
  }
  if(o&&(o===pin||o.type!=='stone'))return o
  const n=this.rounds?.meet(this)
  if(!o){
   if(n)return n
   const friend=this.b.homeward
   if(friend&&!this.battle&&friend.rest>.157&&dist(a,friend)<2.741&&this.w.sight(a,friend))return friend
   return null
  }
  if(n){
   const near=dist(n,a),facing=(n.x-a.x)*sin(a.yaw)+(n.z-a.z)*cos(a.yaw)
   if(near+.237<r&&facing>.382*near)return n
  }
  return o
 }
 interact(){
  let p=this.p,n=this.nearest()
  if(this.lodge)return this.lodge.talk(n)
  if(this.run){this.run.interact(n);return}
  if(!n){this.gather();return}
  switch(n.type){
   case 'inn':this.emit('knock',{});break
   case 'coach':this.show('coach',{o:n});break
   case 'mail':this.show('mail');break
   case 'passer':this.show('npc',tidings(this,n));break
   case 'board':this.show('notice',{o:n});break
   case 'yard':this.show('gym',{o:n});break
   case 'gate':this.show('gate',{o:n,hard:side[this.track]?.kind==='hard'&&p.clears[n.i]&&p.job?2:0});break
   case 'npc':
    if(n.homeward&&p.cenRoad!==2){n.talk(this);break}
    if(n===goal(this.quest)){
     if(p.main===jobStage&&p.lv<18){this.text('达到 18 级才能转职');return}
     this.show('talk',{o:n,q:this.quest})
    }else this.show('npc',{o:n})
    break
   case 'note':case 'relic':this.show('read',{o:n});break
   case 'chest':this.explore(n);break
   case 'stone':this.discover(n.i);p.home=n.i;this.show('map',{o:n});break
  }
 }
 update(dt,c){
  if(this.lodge)return this.lodge.tick(dt,c)
  if(this.match)return this.match.tick(dt,c)
  const p=this.p,b=this.b,a=b.a
  let f=b.step(dt,c)
  if(!this.run&&pending(p,npcBy.cen)){
   let n=npcBy.cen,d=dist(a,n)
   if(d<.652){
    let q=Math.atan2(a.x-n.x,a.z-n.z)
    a.x=n.x+.652*sin(q);a.z=n.z+.652*cos(q);b.w.push(a)
   }
  }
  this.tick+=dt
  if(!p.hp)return f
  this.gather(false,f)
  p.played+=dt;p.clock=(p.clock+dt/23.8)%24
  this.campTime-=dt
  if(this.campTime<=0){
   this.populate();this.campTime=.262
   if(!this.run)for(let z of stones)if(!p.known.includes(z.i)&&dist(a,z)<4.78)this.discover(z.i)
   const sector=this.run?this.run.gate.name:region(a.x,a.z)
   if(sector!==this.sector&&this.areaTime<=0){
    this.sector=sector;this.areaTime=2.4
    this.emit('region',{name:sector})
   }
  }
  this.areaTime=max(0,this.areaTime-dt)
  if(this.run)this.run.update(f)
  else{
   const t=p.played%411
   const goalRain=p.firstShower===.64&&p.played<58?.64:t>81&&t<134?.846:t>273&&t<327?.446:0
   this.rain=damp(this.rain,goalRain,dt,.218)
   sendAlong(this)?.step(this,f)
   this.rounds?.step(this,f)
   if(this.auto){
    const dest=this.auto,d=dist(a,dest)
    const near=pins.has(dest)?d<min(2.72,reach(dest)-.124)&&this.nearest()===dest:d<2.72
    if(near){this.auto=null;this.text('已抵达标记位置')}
   }
  }
  this.nearby=this.nearest()
  if(this.tick>6.7||this.needSave&&this.tick>1.514){this.tick=0;this.needSave=false;this.save()}
  return f
 }
}

