import path from 'node:path'
import fs from 'node:fs'
import sharp from 'sharp'
import {proof} from './pack-index.mjs'
import {practice} from './grove-practice.mjs'
import {compare} from './grove-compare.mjs'
import {greenRoad} from './src/green-road.js'
import {rgbaFrame,imageOf} from './pack-frame.mjs'
const folder=path.join(proof,process.env.TAKE||'roadLive2'),gran=process.env.GRAN_PROOF||'../proof/gran'
const run=JSON.parse(fs.readFileSync(path.join(folder,'journey.json')))
const ticks=JSON.parse(fs.readFileSync(path.join(folder,'video.json')))
const lib=JSON.parse(fs.readFileSync(path.join(proof,'selected.json')))
const base=ticks[0],event=(id,early=0)=>Math.max(0,(run.events.find(q=>q.id===id)?.time||base)-base-early)
const stamp=t=>String(Math.max(0,t/60|0)).padStart(2,'0')+':'+String(Math.max(0,t%60|0)).padStart(2,'0')
const embed=async(im,w,q=88)=>'data:image/webp;base64,'+(await im.resize({width:w,withoutEnlargement:true}).webp({quality:q,alphaQuality:100}).toBuffer()).toString('base64')
const game='归风战记-幽林来信.html'
const movies=['格兰之森-实机预告.mp4','格兰之森-鬼剑士实录.mp4','格兰之森-转职试招.mp4']
const crest=await embed(sharp('art/logo.webp'),328,96),back=await embed(sharp('src/gran-atlas.png'),1696,82),wood=await embed(sharp('art/wood.webp'),436)
const snap=(id,w,q=87)=>embed(sharp(path.join(folder,id+'.png')),w,q)
const poster=await snap('stance',1280,95),slides=[['theme','登录'],['slots','角色选择'],['inn','赛丽亚的房间'],['map','格兰之森'],['wave','幽暗密林'],['book','魔物图鉴'],['boss-4','冰霜克拉赫'],['boss-5','牛头王萨乌塔'],['boss-7','盗尸者骨狱息'],['class','转职']]
const row=(id,label,early=0,cls='')=>'<button type="button" data-at="'+event(id,early).toFixed(3)+'" class="'+cls+'"><time>'+stamp(event(id,early))+'</time><span>'+label+'</span></button>'
const lead=row('login','登录与选人',1)+row('inn','赛丽亚的房间',2.1)+row('stance','艾尔文防线 · 转身',3.76)+row('strike','出村初战',1.75)
let hunts=''
for(const [i,g] of greenRoad.entries()){
 const k='mob'+g.art,v=lib.leaves[k],id=i?'-'+i:''
 const avatar=await embed(imageOf(rgbaFrame(v.pack.slice(7,-4),v.entry,0)),80,94)
 hunts+='<div class="hunt"><img alt="" src="'+avatar+'"><div>'+row('map'+id,g.name,.71,'route')+row('boss'+id,g.boss,.83,'boss')+'</div></div>'
}
const gallery=(await Promise.all(slides.map(async ([name,label])=>'<button class="shot" type="button" data-at="'+event(name,.67).toFixed(3)+'" data-name="'+name+'"><img width="360" height="203" loading="lazy" alt="'+label+'" src="'+await snap(name,384)+'"><span>'+label+'</span></button>'))).join('')
const cues=[['title','登录'],['choose','角色选择'],['inn','赛丽亚的房间'],['village','艾尔文防线'],['firstroad','出村'],['forest','格兰之森'],['path0','幽暗密林'],['lord0','密林领主'],['path1','雷鸣废墟'],['path2','格拉卡'],['lord2','格拉卡领主']]
const music=cues.filter(([id])=>run.tracks[id]).map(([id,name])=>{
 const t=run.events.find(e=>e.key===id).time-base
 return '<button type="button" data-at="'+t.toFixed(3)+'"><time>'+stamp(t)+'</time><b>'+name+'</b><span>'+run.tracks[id].file+'</span></button>'
}).join('')
const keys=[['W A S D','移动'],['鼠标左键 / X','普通攻击，长按三连斩'],['F','拾取线索、交谈、进入地下城'],['Shift / 空格','闪避 / 跳跃'],['Z / E / Q','上挑 / 三段斩 / 鬼斩'],['R / T / G','崩山击 / 幻影剑舞 / 转职秘技'],['Y / B / N','换上更强的装备 / 背包 / 技能'],['Tab / Home','锁定目标 / 镜头回到背后']].map(([k,v])=>'<div><kbd>'+k+'</kbd><span>'+v+'</span></div>').join('')
const modelDeck=await compare(lib,gran,embed),demos=await practice(gran)
const scenes=Object.fromEntries(run.shots.map(id=>[id,event(id,id==='soul'||id==='stance'?3.18:.73)]))
scenes.soul??=scenes.promoted
const trainingPath=path.join(proof,process.env.STUDY||'training')
const training=(()=>{
 const read=f=>JSON.parse(fs.readFileSync(path.join(trainingPath,f+'.json'),'utf8'))
 if(!fs.existsSync(path.join(trainingPath,'highlight.json')))return ''
 const clips=read('highlight').chapters,log=read('journey'),zero=read('video')[0]
 if(!log.success||clips.length!==4)return ''
 return ['剑魂','狂战士'].map((title,j)=>{
  const ch=clips[j*2+1]
  const moves=[['x','普攻三连'],['q','鬼斩'],['z','上挑'],['e','三段斩'],['r','崩山击'],['t','幻影剑舞'],['g',j===0?'极·鬼剑术':'崩山裂地斩']]
  const step=(at,key,label,kind='')=>'<button type="button" data-skill="'+at.toFixed(3)+'" class="'+kind+'"><time>'+stamp(at)+'</time><kbd>'+key+'</kbd><span>'+label+'</span></button>'
  return '<div>'+step(clips[j*2].at,'◇',title+' · 转身','heading-skill')+moves.map(([k,name])=>{
   const e=log.events.find(a=>a.id===String(j+1)+'-'+k)
   return step(ch.at+(e.time-zero)-ch.src-.27,k.toUpperCase(),name)
  }).join('')+'</div>'
 }).join('')
})()
const html=fs.readFileSync('grove-guide.html','utf8').replace(/\{\{(\w+)\}\}/g,(_,k)=>({
 training,...demos,...modelDeck,scenes:JSON.stringify(scenes),game,crest,back,wood,poster,lead,hunts,tail:row('class','十八级 · 转职',1.2)+row('secret','剑魂 · 秘技',1)+(run.shots.includes('soul')?row('soul','白手与光剑',3.18):''),gallery,keys,music,
 path:JSON.stringify(movies),length:stamp(ticks.at(-1)-base),combo:run.report.combo,mins:Math.floor((ticks.at(-1)-base)/60)
}[k]??(()=>{throw Error(k)})()))
fs.writeFileSync(path.join(gran,'格兰之森-回放与开玩.html'),html)
console.log('Player built',html.length,run.shots.length,'moments')

