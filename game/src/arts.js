// The promotions are arranged in pairs, in character selection order.
// Entry/active/recovery and the flags below are shared by combat, animation and effects.
export const arts=[
 ['gale','将附近敌人吸入剑阵，十二柄风刃追斩，最后一击挑飞。'],
 ['blood','踏步拔刀，挥出交叉血刃。生命越低，终斩越强，最高多 65%。'],
 ['phoenix','追身打出十五段拳脚。击倒目标后，自动转向下一个敌人。'],
 ['mountain','抱摔周围敌人，跃起震地。两次落拳都能重创霸体。'],
 ['flurry','移动中转身开火，扫射九米内各个方向，最后双枪齐发。'],
 ['cannon','锁住目标所在的位置，四轮校射后以巨炮轰击，破甲并击飞。'],
 ['weave','雷索在敌群间跳跃，若目标倒下，雷暴会追向下一个目标。'],
 ['eclipse','以月蚀牵引敌人，熄灭时将失去霸体的敌人定身两秒。'],
 ['aurora','晨钟连响，恢复附近队员 18% 生命，施加 15% 生命的护盾并震飞周围敌人。'],
 ['caldera','两次抡锤砸穿地面，掀起三轮熔岩，终击使残余的霸体崩裂。']
]
export const artFor=(p,job=p.job)=>arts[p.k*2+job-1]
export function finisher(m,p,hit,repeat){
 const [name]=artFor(p)
 m.art=name
 const area=(t,clip,power,at,radius,lift=1.84,flags={})=>hit(t,clip,power,at,Math.PI,0,lift,{shape:'area',radius,smite:.34,...flags})
 const end={heavy:true,final:true,smite:3.55}
 switch(name){
  case 'gale':
   m.stride=1.63;m.follow=.49
   repeat(12,.174,.092,(t,i,last)=>area(t,last?'up':i%2?'reverse':'cut',last?3.88:.86,1.73,5.64,last?8.37:1.92,last?{...end,push:1.64}:{pull:8.64}))
   break
  case 'blood':
   m.stride=2.91;m.follow=.792
   hit(.156,'thrust',1.63,4.523,1.4,.186,3.61,{smite:.729})
   hit(.314,'cut',1.61,5.719,2.142,.14,2.92)
   hit(.469,'reverse',1.64,5.719,2.142,.136,2.92)
   hit(.661,'spin',1.77,5.177,Math.PI,.14,2.962,{heavy:true,smite:1.419})
   hit(1.069,'cleave',6.331*(1+.65*(1-p.hp/p.stat.hp)),7.75,2.138,6.733,5.214,{...end,smite:4.776})
   break
  case 'phoenix':
   m.stride=3.245;m.follow=.966;m.chase=true
   repeat(15,.116,.076,(t,j,last)=>{
    let move=last?'upper':j===12?'kick':j===13?'heel':j%2?'cross':'jab'
    hit(t,move,last?3.173:.677,last?5.147:3.652,last?2.132:1.621,last?4.6:.113,last?7.894:1.643,last?end:{smite:.221})
   })
   break
  case 'mountain':
   m.stride=1.509;m.follow=.941
   area(.151,'grasp',1.46,1.31,5.74,2.615,{pull:14.97,smite:.33})
   area(.314,'grasp',2.18,1.31,5.292,8.177,{pull:15.19,heavy:true,smite:1.314})
   area(.63,'crush',3.284,1.31,4.93,0,{heavy:true,slam:true,smite:1.713})
   area(1.146,'crush',6.215,1.31,6.756,6.934,{...end,smite:2.632,push:6.54})
   break
  case 'flurry':
   m.self=true;m.slide=.72
   repeat(13,.15,.079,(t,i,last)=>area(t,last?'volley':i%2?'shoot2':'shoot',last?3.76:.756,0,9.234,last?5.866:1.93,last?{...end,push:4.948}:{pierce:true}))
   break
  case 'cannon':
   area(.193,'mortar',1.763,14.2,4.791,2.334,{smite:1.223})
   area(.344,'mortar',1.46,14.2,4.963,2.44)
   area(.486,'mortar',1.46,14.2,5.117,2.634)
   area(.627,'mortar',1.46,14.2,5.353,2.632)
   area(1.122,'volley',6.668,14.2,6.53,8.849,{...end,push:6.338,smite:5.146})
   break
  case 'weave':
   m.chainStorm=true
   repeat(8,.164,.136,(t,i,last)=>area(t,last?'burst':i%2?'point':'cast',last?3.864:1.291,12.943,4.757,last?5.41:2.561,last?{...end,push:3.146}:{smite:.586}))
   break
  case 'aurora':
   m.self=true
   repeat(8,.231,.14,(t,j,last)=>area(t,last?'tocsin':'carol',last?3.693:1.09,0,6.833,last?8.352:1.938,last?{...end,push:3.216}:{pull:4.316}))
   break
  case 'caldera':
   m.stride=2.133;m.follow=.769
   area(.275,'crater',2.13,1.826,5.71,3.34,{smite:2.16,heavy:true,pull:12.4})
   area(.703,'crater',2.57,1.826,5.887,3.77,{smite:2.31,heavy:true,pull:11.52})
   repeat(3,.833,.186,(t,j,last)=>area(t,last?'volcano':'magma',last?5.428:1.684,1.826,last?6.327:5.269,last?7.561:2.393,last?{...end,smite:5.736,push:6.183}:{pull:4.699}))
   break
  case 'eclipse':
   repeat(7,.178,.166,(t,j,last)=>area(t,last?'burst':'eclipse',last?4.864:1.371,12.33,6.147,last?2.829:1.367,last?{...end,freeze:2.036}:{pull:9.87}))
   break
 }
 m.end=m.hits.at(-1).t+.31;m.cancel=m.end-.078;m.armor=m.end;m.inv=m.end
}
