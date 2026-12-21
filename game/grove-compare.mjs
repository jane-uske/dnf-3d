// Local-only viewer of the in-game models against the exact supplied frames.
// Rig inspection stills are separate from the recorded gameplay.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import {forms,greenRoad} from './src/green-road.js'
import {rgbaFrame,imageOf} from './pack-frame.mjs'

export async function compare(lib,root,embed){
 const cards=[]
 const heroes=[
 ['profession0','鬼剑士','front','back','face','白发与黑眼罩、毛领、鬼手和锁链。试试在艾尔文防线拉近镜头，再从侧面看压低重心的持剑姿势。'],
 ['bladePath1','剑魂','job1','rear1','eye1','蓝金眼罩、白手和腰后的三把剑。光剑的剑柄、剑身和普攻轨迹随右手一起运动。'],
 ['bladePath2','狂战士','job2','rear2','eye2','狂战士露出赤红的眼睛。鬼纹从手臂爬上肩背，腰间有铁链，裂纹重剑有两面刃口。']
 ]
 for(const [key,name,front,back,face,hint] of heroes){
  const {pack,entry,frame}=lib.pictures.find(p=>p.key===key)
  const src=await embed(imageOf(rgbaFrame(pack.slice(7,-4),entry,frame)),570,91)
  const strip=[]
  for(const shot of [front,back,face]){
   const zoom=shot===face
   const area=zoom?{left:488,top:70,width:544,height:680}:{left:426,top:100,width:678,height:678}
   const thumb=sharp(path.join(root,'hero09',shot+'.png')).extract(area)
   strip.push(await embed(thumb,zoom?448:532,93))
  }
  cards.push({name,src,pack,entry,frame,strip,hint})
 }
 const monsters=[...greenRoad.map(x=>x.art),...Object.keys(forms).filter(k=>!forms[k].boss)]
 for(const id of monsters){
  const m=forms[id],v=lib.leaves['mob'+id],{pack,entry}=v,frame=v.frames[0].index
  const src=await embed(imageOf(rgbaFrame(pack.slice(7,-4),entry,frame)),405,97)
  const strip=[await embed(sharp(path.join(root,'models04',id+'.png')),1420,91)]
  const g=greenRoad.find(v=>v.art===id)
  const hint=g?g.name+'　·　'+m.signature.join('　')+'。':'进入游戏按 P 打开冒险手记，选择「格兰之森」查看'+m.name+'的转身和出招。'
  cards.push({name:m.name,src,pack,entry,frame,strip,hint})
 }
 if(cards.length!==26)throw Error('Incomplete model deck')
 const groups=['鬼剑士与转职','格兰之森领主','沿途魔物']
 const options=groups.map((title,i)=>'<optgroup label="'+title+'">'+cards.map((c,k)=>k>=[0,3,11][i]&&k<[3,11,26][i]?'<option value="'+k+'">'+c.name+'</option>':'').join('')+'</optgroup>').join('')
 return {models:JSON.stringify(cards).replaceAll('<','\\u003c'),options}
}
