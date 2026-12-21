import {usePack} from './pack-index.mjs'
import {sheet} from './pack-frame.mjs'
// These poses are measurements, never a billboard strapped to the actor.
// Both weapon layers share a 500 px pivot and alternate in front of the hand.
const ids=[0,1,2,3,5,6,7,8,9,10,12,14,15,16,17,18,20,39,42,51,54,56,63,122,123,124,127]
const prefix='sprite_character_swordman_equipment_'
function samples(name,id){
 return usePack(prefix+name,pack=>{
  const record=sheet(pack.entries[id])
  return Object.fromEntries(ids.map(i=>{
   const meta=record.resolve(i),a=[]
   if(meta.w>1){
    const f=record.frame(i)
    for(let n=0;n<f.w*f.h;n++)if(f.pixels[n*4+3]>148)a.push([f.x+n%f.w,f.y+Math.floor(n/f.w)])
   }
   return [i,a]
  }))
 })
}
function average(a){
 return a[0]?[0,1].map(j=>Math.round(10*a.reduce((s,q)=>s+q[j],0)/a.length)/10):null
}
export function bladeTrack(){
 const over=samples('weapon_lswd',1),under=samples('weapon_lswd',0)
 const guard=samples('growtype_basics',0),spirit=samples('growtype_basics',1)
 const poses={}
 for(let id of ids){
  const palm=average(guard[id]),arm=average(spirit[id]),sword=under[id].concat(over[id])
  if(!palm||!sword.length)throw Error('Empty blade key '+id)
  const radius=([x,y])=>Math.hypot(x-palm[0],y-palm[1])
  sword.sort((a,b)=>radius(b)-radius(a))
  const tip=average(sword.slice(0,Math.min(20,Math.ceil(sword.length*.113))))
  poses[id]={palm,arm,tip}
 }
 return {poses,references:[['weapon_lswd',0,under],['weapon_lswd',1,over],['growtype_basics',0,guard],['growtype_basics',1,spirit]].map(([name,i,group])=>({pack:prefix+name+'.NPK',entry:i,frames:ids.filter(j=>group[j].length)}))}
}
