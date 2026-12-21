// Source in/out points and every sound cue are specified on the same 60 fps clock.
import {src,stem} from './common.mjs'
export const HERO=[
 ['rebel','逐风剑士','#428dda','#101c38','#b0e9ff'],
 ['brawler','炽拳武者','#e34625','#410f19','#ffbb49'],
 ['hawk','荒野枪客','#1c99ab','#0c2541','#7ef2ff'],
 ['selenite','星灯术士','#b261fb','#281343','#f7bdff'],
 ['oath','守钟行者','#f59e36','#422128','#ffdf88']
]
export function sheet(phone=false){
 let cuts=[],t=0
 function clip(n,name,at,end,x={}){let d={n,name,at,end,rate:at!=null?(end-at)/n:1,t,...x};cuts.push(d);t+=n}
 function check(b){if(t!==b*96)throw Error('edit '+t+' vs '+b)}
 if(!phone){
  clip(96,'axe',258,356,{cam:'open',hits:[5,55,90],db:-2})
  clip(96,'pack',35,131,{cam:'lift',hits:[24,44,62,76],db:-2})
  clip(192,'pledge',null,null,{story:1})
  clip(192,'dusk',20,228,{story:2,cam:'night',db:1})
  clip(192,'stamp',null,null,{story:3})
  check(8)
  clip(96,'loft',78,197,{cam:'window',db:2})
  clip(96,'road',66,178,{cam:'lane',db:2})
  clip(96,'bandits',27,143,{cam:'play',db:-5})
  clip(96,'approach',11,108,{cam:'portal',db:0})
  check(12)
  clip(144,'toss',41,210,{hero:0,hits:[8,70,95,133],db:-6})
  clip(96,'shoulder',57,164,{hero:1,hits:[54,82],db:-6})
  clip(48,'tides',249,309,{cam:'drop',hits:[7,37],db:-4})
  clip(96,'duel',45,161,{hero:2,hits:[27,53,81],db:-7})
  clip(48,'lightning',7,58,{cam:'shoot',hits:[5,40],db:-8})
  clip(96,'thread',53,177,{hero:3,hits:[73],db:-6})
  clip(48,'thread',246,309,{cam:'magic',hits:[27],db:-6})
  clip(192,'mallet',89,296,{hero:4,hits:[44,74,120,138,173],db:-6})
  check(20)
  clip(48,'street',56,130,{cam:'town',db:2})
  clip(48,'astrolabe',13,78,{cam:'dock',db:2})
  clip(72,'sailing',44,140,{cam:'water',db:2})
  clip(120,'isle',75,224,{cam:'vista',db:3})
  check(23)
  clip(36,'snow',28,70,{cam:'snow',db:0})
  clip(60,'abbey',18,86,{cam:'frost',hits:[16],db:-6})
  clip(48,'spider',147,204,{cam:'arachne',hits:[32],db:-5})
  clip(48,'lightning',114,170,{cam:'bolt',hits:[19,33],db:-5})
  clip(72,'furnace',11,96,{cam:'fire',hits:[20,46,59],db:-5})
  clip(48,'tides',170,230,{cam:'air',hits:[4,30],db:-4})
  clip(72,'axe',20,101,{cam:'boss',hits:[43,62],db:-4})
  check(27)
  clip(192,'bridge',8,200,{story:4,cam:'last',db:2})
  clip(336,'brand',null,null)
 }else{
  clip(96,'pack',36,132,{cam:'lift',hits:[23,43,61,75],db:-2})
  clip(96,'road',76,177,{cam:'lane',story:5,db:2})
  clip(96,'approach',10,107,{cam:'portal',story:6,db:0})
  clip(96,'toss',57,163,{hero:0,hits:[60,86],db:-5})
  clip(96,'shoulder',63,168,{hero:1,hits:[49,78],db:-5})
  clip(96,'duel',65,167,{hero:2,hits:[41,74],db:-6})
  clip(96,'thread',68,183,{hero:3,hits:[66,88],db:-5})
  clip(96,'mallet',175,289,{hero:4,hits:[36,53,85],db:-5})
  check(8)
  clip(60,'abbey',15,83,{cam:'frost',hits:[18],db:-5})
  clip(60,'furnace',10,82,{cam:'fire',hits:[20,45,58],db:-5})
  clip(72,'axe',18,99,{cam:'boss',hits:[44,63],db:-4})
  check(10)
  clip(96,'isle',78,197,{cam:'vista',story:7,db:3})
  clip(240,'brand',null,null)
 }
 return {length:t,phone,cuts}
}

