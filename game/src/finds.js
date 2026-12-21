import {T} from './math.js'
import {Pen} from './mesh.js'
import {surface,uni} from './paint.js'
import {handwriting,personalize} from './antique.js'
import {streetLight,watchLight} from './wick.js'
import {windsock} from './windsign.js'
import {cartwheel,wheelScale} from './spare.js'
import {tangledPost} from './wayleaf.js'
import {bellMould} from './mould.js'
import {brazier} from './ashes.js'
import {snowbells} from './snowbells.js'
import {practiceSword,brokenSword,stroke} from './borrowed-steel.js'
import {ferry} from './wherry.js'
import {postbag} from './postbag.js'

// Slot zero is a full portrait. A sight records its title, observation,
// focus in object space and vertical field size, then yaw and elevation.
export const finds={
 11:{
  build:cartwheel,yaw:-.378,size:wheelScale,lift:-.018,foot:[1.341,.426,1.281],badge:1.994,spots:[
   ['全貌','邮车还没到东桥，林子里就传来好大一声响。十七号车又得修了。',-.041,.929,-.024,2.747,.28,.221],
   ['空眼','数一数，轮毂周围有八个钉眼。只剩七颗钉子。',-.074,.989,.087,.757,.421,-.169],
   ['车钉','钉帽上有个小尖角。桑塔说，这是他拿凿子刻下的记号。',.521,.053,.485,.543,.741,.268]
  ]
 },
 10:{
  build:tangledPost,yaw:2.759,lift:-.061,foot:[1.892,.47,1.78],badge:2.609,spots:[
   ['全貌','木牌指着西河渡。钉子上粘的一层旧蛛丝里，裹着几片干月草。',-.073,1.087,.177,2.796,.241,.118],
   ['蛛丝','一阵风过，露珠在网上滚。抬起手，指尖也粘上了细丝。',-.599,1.482,.313,.84,-.303,.217],
   ['小黄花','可萝晾药草时总要留两枝开花的，说是给过路的人认路。',-.875,1.108,.446,.852,.163,.482]
  ]
 },
 7:{
  build:bellMould,yaw:-.682,lift:.409,badge:2.606,foot:[2.124,1.711,1.75],spots:[
   ['全貌','这些是没进熔炉的门环。背面都写了门牌，送回去时错不了。',-.012,.711,-.056,2.472,.272,.242],
   ['里壁','左边是铁卢、可萝和桑塔。往右再读一行，有两个挨在一起的名字。',-.012,.875,-.638,.763,-.093,.093],
   ['狮头','左耳缺了一小块。那年咱俩比个头，岑踮着脚才够得着这个门环。',-.399,.395,.519,.934,.389,.279]
  ]
 },
 6:{
  build:brokenSword,yaw:.731,lift:.714,slope:-1.451,foot:[2.43,1,.684],badge:1.373,shade:1.966,spots:[
   ['全貌','剑身断成两截。两边的齿痕一合，连最小的豁口都对得上。',.016,-.019,.02,2.191,.223,.209],
   ['锻工记号','锤柄上有四个小圆点。铁卢说，打铁先要学会握紧。',-.126,.015,.068,.379,-.108,.135],
   ['铜渣','把剑转向光亮的地方。灰白的断茬里，嵌着好几块红铜。',.513,-.026,.041,.665,.676,.248]
  ]
 },
 9:{
  build:practiceSword,yaw:.179,lift:.714,slope:-1.413,foot:[2.43,1,.684],badge:1.346,shade:1.933,spots:[
   ['全貌','木头早就不扎手了，倒是那条黄布，晒得只剩一半颜色。',-.04,-.073,.025,1.936,.079,.196],
   ['七十三道','上排三十七，下排三十六。刻深刻浅，全看那天谁输了。',-.811,.001,.087,.431,.012,.042],
   ['空位','他总把下一道横线比划好才肯回家。这里，还留着一个空位。',-.627,-.01,.091,.211,.089,.102]
  ]
 },
 4:{
  build:brazier,yaw:.217,lift:-.068,badge:1.393,foot:[1.048,1.032,.786],spots:[
   ['全貌','盆沿上已经积了雪。拨开薄薄的一层，底下都是信纸。',0,.437,0,1.748,-.34,.509],
   ['退信','火是从落款那里烧起来的。纸角上还能认出四个字。',-.009,.883,.039,.71,.39,1.024],
   ['封蜡','蜡里封着一根头发。顺着它轻轻一拉，残存的纸就散了。',.006,.92,.064,.376,.076,.839]
  ]
 },
 5:{
  build:snowbells,yaw:.781,lift:.296,badge:1.617,foot:[1.324,.874,.559],spots:[
   ['全貌','得把两只铃的红绳绕在一起，结才系得牢。',0,.411,.071,1.414,.183,.372],
   ['铜铃','铜片打得很薄，指头刚一碰，声音就传出好远。',-.311,.313,.121,.806,-.207,.181],
   ['指印','两处指印陷在薄冰里。小的那一个，刚好够一根小指。',.366,.218,.206,.518,.362,.039]
  ]
 },
 3:{
  build:windsock,yaw:Math.atan2(33,14),lift:1.203,badge:2.66,foot:[.437,.44,1.39],spots:[
   ['全貌','轴心已经锈死。无论吹什么风，箭尖都朝着惊雷哨堡。',.052,-.037,.041,2.391,.33,.131],
   ['金翎','尾羽断了一截，断面上的熏痕还在。',-.154,.532,.075,1.159,-.211,.241],
   ['返航哨','铜哨的吹口有两排浅浅的牙印，红线刚换过。',.916,-.692,.049,.771,.344,.128]
  ]
 },
 2:{
  build:streetLight,yaw:-.446,foot:[2.61,.716,.636],lift:.054,badge:1.488,shade:1.99,spots:[
   ['全貌','灯柱向着城里倒下，碎片却全落在了城外这一侧。',.001,.479,0,2.464,.119,.396],
   ['碎玻璃','铜丝烧得发黑，玻璃碴却是凉的。',-.337,.526,.172,.991,.236,.194],
   ['铜线','火花每跳一次，远处就传来一声齿轮咬合的轻响。',.962,.307,-.004,.842,.21,.286]
  ]
 },
 8:{
  build:watchLight,yaw:.282,foot:[1.377,1.21,.782],lift:.519,badge:2.511,spots:[
   ['全貌','石阶上有一块干燥的方印。雨夜里，有人在这里放过一摞信。',0,.778,.03,2.069,.33,.131],
   ['灯罩','八扇小窗，只有朝着榆铃村的那一扇被擦得干干净净。',-.116,.581,.039,.843,-.169,.119],
   ['退信','信封右上角写着查无此人。没有人拆过这封信。',.283,.156,.358,.656,.343,.728]
  ]
 },
 1:{
  build:ferry,foot:[3.84,1.427,.893],yaw:3.084,lift:-.024,badge:2.011,shade:2.84,spots:[
   ['全貌','桨还搁在船上。缆绳从船头绕回舱里，另一头已经断了。',0,.811,.071,3.516,.349,.408],
   ['黄布条','有人把布条打成了活结，手指一勾就能解开。',-1.474,.921,.902,1.478,-.244,.18],
   ['赊账','新刻痕一道挨着一道，唯独这一笔旧账，过了七年还没划掉。',.699,.614,.746,.837,.083,.103]
  ]
 },
 0:{
  build:postbag,foot:[1.04,.517,.62],yaw:.788,lift:-.038,badge:1.603,spots:[
   ['全貌','肩带被扯断了。袋口还卡着一封没来得及抽走的信。',.014,.478,.103,1.922,.275,.321],
   ['银翼扣','扣舌都磨白了。有人用三圈铜丝，给折断的右翅补了一根羽毛。',0,.714,.41,.594,-.127,.067],
   ['两枚邮戳','同一个小镇，同一个收件人。七年的邮戳，从袋底排到了袋口。',.127,.114,.639,.912,.084,1.232]
  ]
 }
}
export function setFind(w,o){
 const item=finds[o.i],{x,z}=o
 const p=new Pen(),stage=new Pen(),root=new T.Group()
 item.build(p,stage)
 const mat=w.mats.keepsake??=surface([],{heroMap:uni(handwriting())})
 const add=pen=>{
  const m=new T.Mesh(pen.toGeo(),mat)
  m.receiveShadow=m.castShadow=true;m.customDepthMaterial=w.dep.solid
  root.add(m)
  return m
 }
 const body=add(p)
 if(item.slope)body.rotation.x=item.slope
 if(stage.n)add(stage)
 root.position.set(x,w.field(x,z)+(item.lift||0),z)
 root.rotation.y=item.yaw
 if(item.size)root.scale.setScalar(item.size)
 const pieces=w.finds??=[]
 const find=pieces[o.i]={body,root,item}
 if(o.i===9){
  const score=new Pen()
  stroke(score)
  const cut=find.cut=new T.Mesh(score.toGeo(),mat)
  cut.visible=false;body.add(cut)
  cut.position.set(-.58916,-.0186,.0843);cut.rotation.z=-.124
 }
 w.root.add(root)
 if(o.i===8)w.lamps.push([x,root.position.y+.631,z,0xffbd53,.537])
 if(item.foot){
  const [width,depth,high]=item.foot
  w.rect(x,z,width,depth,item.yaw,high)
 }
 w.shade(x,z,item.shade||1.49,.563)
 return root
}


export function identify(world,p){
 const finished=!!p.notched
 personalize(p.name,finished)
 const blade=world.finds?.[9]
 if(blade)blade.cut.visible=finished
}
