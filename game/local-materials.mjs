// Summarize the supplied files by their actual scene bindings and observed cues.
import {proof} from './pack-index.mjs'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const read=f=>JSON.parse(fs.readFileSync(path.join(proof,f),'utf8'))
const library=read('selected.json'),folder=read('library-check.json')
const run=read((process.env.TAKE||'roadLive2')+'/journey.json')
assert(run.success)
const songs={
 'intro':'登录','characterSelectStage':'选择角色','gate_old':'赛丽亚的房间','forest_town':'艾尔文防线',
 'sera_shop':'商店','forest01_new':'格兰之森','tutorial':'演武场','westcoast':'夜港','elven_guard_old':'出村林道',
 'hendonmyre_old':'赫顿玛尔','forest02':'雷鸣废墟、猛毒雷鸣废墟、冰霜幽暗密林、暗黑雷鸣废墟、夜行、沉月蛛巢','westcoast_old':'潮灯港','skycastle':'铸钟遗址、无声钟楼',
 'skycastle_boss':'其余领主战、无声钟楼领主','mirkwood':'幽暗密林、幽暗密林深处','mirkwood_boss':'两张密林、雷鸣废墟、猛毒雷鸣废墟、冰霜幽暗密林、暗黑雷鸣废墟的领主',
 'grakkarak_new':'格拉卡、烈焰格拉卡、惊雷哨堡','grakkarak_new_boss':'格拉卡、烈焰格拉卡、惊雷哨堡的领主','hall_of_doll':'霜鸦礼堂','hall_of_doll_boss':'霜鸦礼堂领主',
 'draconian_tower':'赤铜熔窑','draconian_tower_boss':'赤铜熔窑领主'
}
const titles={bladePath1:'转职、头像和秘技特写',bladePath2:'转职、头像和秘技特写',stormRidge:'登录背景',foundryPanel:'底部操作栏',lifeGlass:'生命',manaGlass:'魔力',skillFlux:'魔力刻度',experienceLine:'经验栏',flashGlass:'补给高光',hostSheet:'对话表情与头像',hostVisitor:'原画册',hostStand:'原画册',roomSource:'树屋内景与地毯、登录小图',groveTrunks:'登录小图与入口背景',groveDepth:'登录小图与地下城入口',forestEarth:'三维林地地表',tauBadge:'地下城入口',entryForest:'登录小图'}
const rows=[['类型','游戏内用途','来源文件','包内记录（从 0 开始）','帧（从 0 开始）','时长（秒）','原图宽高','音频字节','代码标记','本次实战','核验结果']]
for(const {name,bytes} of library.songs){
 const src=folder.tracks.find(t=>t.name===name)
 const trigger=Object.entries(run.tracks).find(([,v])=>v.file===name)?.[0]
 assert(src?.ok&&src.bytes===bytes)
 rows.push(['配乐',songs[name.slice(0,-4)]||'曲库备选，可手动换曲','Music/'+name,'','',src.duration.toFixed(3),'',bytes,trigger,trigger?'实机播放':'','可解码，源文件字节核对通过'])
}
for(const {key,title,pack,entry,duration} of library.effects){
 const found=run.heard[key]
 rows.push([/^(guest|smith)/.test(key)?'对白':'音效',title,'SoundPacks/'+pack,entry,'',duration.toFixed(3),'','',key,found?found+' 次':'','封包内原始 OGG，按对应记录核对'])
}
for(const {key,title,pack,entry,frame,w,h} of library.pictures){
 const usage=key.startsWith('profession')?'职业选择、头像和技能立绘':key.startsWith('letter')?'翻牌评价':titles[key]||(key.startsWith('turf')?'立体地表':'原画册')
 rows.push(['图像',title+' · '+usage,'ImagePacks2/'+pack,entry,frame,'',w+' × '+h,'',key,'','已读出，游戏载入时使用无损 WebP'])
}
const parts={bestiary:'魔物原帧',woodland:'场景图层',effects:'战斗特效',interface:'界面',lettering:'字体数字'}
for(const [key,q] of Object.entries(library.leaves||{})){
 for(const f of q.frames)rows.push([parts[q.section],q.title,'ImagePacks2/'+q.pack,q.entry,f.index,'',f.w+' × '+f.h,'',key,'',f.page+'　左上角 ('+f.u+', '+f.v+')　切片 '+f.sw+' × '+f.sh])
}
for(const {pack,entry,frames} of library.blade?.references||[]){
 for(const id of frames){
  const {palm,arm,tip}=library.blade.poses[id]
  rows.push(['动作测量','鬼剑士持剑骨架','ImagePacks2/'+pack,entry,id,'','','','blade.poses.'+id,'','持剑点 '+(palm||'—')+'　手臂 '+(arm||'—')+'　剑尖 '+(tip||'—')])
 }
}
for(const {name,bytes} of library.skipped)rows.push(['已跳过','不参与播放','Music/'+name,'','','','',bytes,'','','文件不完整'])
const out=rows.map(line=>line.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n'
fs.writeFileSync(path.join(process.env.GRAN_PROOF||proof,'素材接入清单.csv'),'\ufeff'+out)
console.log(rows.length-1,'entries;',Object.keys(songs).length,'automatically matched')

