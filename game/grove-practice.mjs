// Small, explicit downloads. No access to the player's browser storage.
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {greenRoad,greenPromotion} from './src/green-road.js'
import {Vault} from './src/vault.js'
export async function practice(root){
 const v=new Vault({getItem:()=>null,setItem:()=>{},removeItem:()=>{}})
 const saves=[]
 for(const [i,stage] of greenRoad.entries()){
  const file=s=>JSON.parse(fs.readFileSync(path.join(root,s+'.json'),'utf8'))
  const checked=async(p,desc,hint,group)=>{
   const buffer=Buffer.from(JSON.stringify({format:'WINDWARD',file:p}))
   const restored=await v.import(new Blob([buffer]))
   assert.equal(p.lv,restored.lv);assert.equal(p.job,restored.job)
   assert.deepEqual(p.journey,restored.journey)
   const title='Lv.'+p.lv+'　'+desc
   saves.push({title,name:'格兰之森-'+title.replace('　','-')+'.json',src:'data:application/json;base64,'+buffer.toString('base64'),hint,group})
  }
  const key='route04/'+i+'-'
  const door=file(key+'door'),boss=file(key+'boss')
  assert.equal(door.journey.gran,i)
  assert.equal(boss.journey.units.find(q=>q.kind===11).artCode,stage.art)
  await checked(boss,stage.boss+'战前',stage.name+'　·　面对'+stage.boss+'。进入后可以按 Esc 暂停。',0)
  await checked(door,stage.name+'入口','从入口开始，沿小地图找领主。角色为测试用的鬼剑士「行舟」。',1)
  if(i===greenRoad.length-1){
   const cleared=file(key+'cleared')
   assert(greenPromotion(cleared))
   await checked(cleared,'转职前','暗黑雷鸣废墟已通关。翻牌后选择「前往转职」，可以自由选择剑魂或狂战士。',2)
   for(const [route,name,job] of [['route04','剑魂',1],['route05','狂战士',2]]){
    const post=file(route+'/post')
    assert(greenPromotion(post)&&post.job===job)
    await checked(post,name,'已完成转职。按 N 看技能，按 G 尝试转职秘技，按 P 看图鉴。',2)
   }
  }
 }
 const groups=['领主战前','地下城入口','十八级转职']
 const picks=groups.map((g,i)=>'<optgroup label="'+g+'">'+saves.map((s,n)=>s.group===i?'<option value="'+n+'">'+s.title+'</option>':'').join('')+'</optgroup>').join('')
 return {picks,saves:JSON.stringify(saves).replaceAll('<','\\u003c')}
}
