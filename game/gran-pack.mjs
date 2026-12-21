// Build display pages at packaging time. The browser never reads game
// archives. Preserve the registered pivot of every trimmed animation frame.
import sharp from 'sharp'
import {forms} from './src/green-road.js'
import {dyes} from './src/wood-dyes.js'
// Tiny original sheets have intentionally limited ramps. Select the closest
// pigments from opaque pixels, excluding antialiasing and black outlines.
function paletteFor(frame,targets){
 const colors=new Map(),p=frame.pixels
 for(let i=0;i<p.length;i+=4)if(p[i+3]>231){
  const c=(p[i]<<16)|(p[i+1]<<8)|p[i+2]
  colors.set(c,(colors.get(c)||0)+1)
 }
 return targets.map(key=>{
  let best=1e8,pick=key
  for(const [c,n] of colors)if(n>=2){
   let d=0
   for(let i=0;i<=16;i+=8)d+=(((key>>i)&255)-((c>>i)&255))**2
   if(d<best){best=d;pick=c}
  }
  return best<8500?pick:key
 })
}
import {usePack} from './pack-index.mjs'
import {imageOf,sheet} from './pack-frame.mjs'
const weapon='character_common_weaponeffect',ghost='character_swordman_equipment_growtype',creature='monster_common',spell='monster_goblin_effect'
const seq=(n,start=0)=>Array.from({length:n},(_,j)=>start+j)
const scenery=['mirkwood','thunderland','poison_thunderland','frost_mirkwood','grakqarak','dark_thunderland']
const labels=['幽暗密林','雷鸣废墟','猛毒雷鸣废墟','冰霜幽暗密林','格拉卡','暗黑雷鸣废墟']
const grove='map_cataclysm_granflores_'
// Stable IDs used by the terrain painter. Keep the background mountain
// line separate from the nearer trees. Both carry real alpha at the top.
const artRows=[
 [ 4, 6, 7, 8,10,11,13,14,16,17],
 [ 5, 7, 8, 9,15,16,18,21,20,22],
 [ 4, 6, 7, 8,15,17,19,22,21,20],
 [ 4, 6, 7, 8,10,11,13,15,14,17],
 [ 8,10,11,12,14,15,17,18,20,11],
 [ 5, 7, 8, 9,11,13,15,17,16,19]
]
const artCap=[130,226,191,148,164,380,384,252,420,307]
const forestParts=scenery.flatMap((region,t)=>{
 const tag=labels[t],pack=grove+region,object=pack+'_object'
 const row=(id,label,i,cap,path=object)=>['env'+t+id,tag+' · '+label,path,i,cap,[0]]
 const extra=[[],[['pool','浮萍',11,278]],[['pool','毒潭',10,279],['crystal','结晶',13,56],['reed','荧光花',16,54]],[],[['blaze','火海',2,160]],[['flower','冥花',12,63]]]
 return [
  row('sky','群山',0,640,pack+'_background'),
  row('woods','林线',t===1?2:1,640,pack+'_background'),
  row('arch','符文拱门',0,225,pack+'_pathgate'),
  ...['briar','bush','wall','pillar','herb','moss','fir','tree','twin','trunk'].map((id,j)=>row(id,['荆棘','灌丛','残垣','石柱','草叶','苔地','树干','古树','林间隧道','倒木'][j],artRows[t][j],artCap[j])),
  ...extra[t].map(args=>row(...args))
 ]
})
export const trimmings=[
 ...scenery.slice(1).map((s,i)=>['turf'+(i+1),labels[i+1]+'地表',grove+s+'_tile',0,0]),
 ['bladePath1','鬼剑士 · 剑魂','interface2_classchange_classchange_cha',0,0],
 ['bladePath2','鬼剑士 · 狂战士','interface2_classchange_classchange_cha',0,2],
 ['stormRidge','服务器选择 · 风雨山崖','interface2_channel_serverselect_background',0,0],
 ['foundryPanel','初代金属快捷栏','interface',103,0],
 ['lifeGlass','红色生命球','interface',103,1],
 ['manaGlass','蓝色魔力球','interface',103,2],
 ['experienceLine','经验刻度','interface',103,27],
 ['skillFlux','魔力刻度','interface',103,3],
 ['flashGlass','玻璃高光','interface',103,36]
]
// Split ready / stride / attack / recovery on the action cards. Avoid
// downed or empty link frames while the creature is standing in the book.
const gobSteps=[0,11,12,13,14,15,16,1,2,3,4,5,6,10]
const bullSteps=[0,20,21,22,23,24,25,26,27,1,2,3,4,5,6,7,8,9,19]
const catSteps=[0,12,13,14,15,27,28,20,21,22,23,24,25,6,7,8,9,10,11]
const catGreen=[0,12,13,14,15,20,21,22,23,24,25,6,7,8,9,10,11]
const deadSteps=[0,10,11,12,13,14,15,1,2,3,4,5,6,7,8,9]
const motions={goblin:gobSteps,tau:bullSteps,lugaru:catSteps,zombie:deadSteps}
const mobs={
 grunt:['goblin',0],stone:['goblin',3],captain:['goblin',17],emberGob:['goblin',9],frostGob:['goblin',8],
 bull:['tau',2],bruiser:['tau',20],whiteBull:['tau',21],cat:['lugaru',8],whiteCat:['lugaru',1],venomCat:['lugaru',4,catGreen],nightCat:['lugaru',9],
 corpse:['zombie',2],skeleton:['zombie',9],hungry:['zombie',1],
 brute:['tau',18,bullSteps],kuro:['lugaru',9,catSteps],kain:['goblin',23,gobSteps],
 toxin:['lugaru',4,catGreen],klaha:['witch',17,[0,7,8,9,10,11,1,2,3,4,5,6,12,13,14,15,16,20,21,22,23,24]],
 sauta:['tau',9,[0,1,2,3,4,5,6,7,8,9,19,20,21,22,23,24,25,26]],
 pinoche:['witch',24,[0,1,2,3,4,5,6,31,32,33,34,35,36,37,38]],ghoul:['zombie',0,deadSteps]
}
const groups={
 woodland:forestParts,
 interface:[
  ['pack0','巨剑','item_new_equipment_01_weapon_swordman_lswd',0,32,[0,3,5,17,21]],
  ['pack1','重甲','item_new_equipment_05_harmor_coat',0,32,[1,5,8,15,21]],
  ['pack2','重靴','item_new_equipment_05_harmor_shoes',0,32,[1,5,8,15,21]],
  ['pack3','戒指','item_new_equipment_07_ring',0,32,[1,3,8,21,28]],
  ['pack4','项链','item_new_equipment_08_necklace',0,32,[0,5,11,17,28]],
  ['consumable','消耗品','item',24,32,[2,6,5,1,3]],
  ['menuButtons','金属菜单按钮','interface',103,42,seq(15,5)],
  ['jobLetters','职业题字','interface2_charactercreate',11,224,[0,1,2,3,5]],
  ['timer','地下城计时底纹','interface',107,204,[2]],
  ['mail','邮件','interface',103,28,[51,84]],
  ['award','翻牌','interface',68,112,[0]],
  ['victoryLine','通关奖杯','interface',103,36,[99,100]],
  ['tinyBoss','小地图领主','interface',103,46,[78]],
  ['pointer','交互提示','interface',103,25,[37,38]],
  ['cyanFocus','选中边框','interface',103,36,[53]]
 ],
 bestiary:Object.entries(mobs).map(([key,[pack,i,frames]])=>['mob'+key,forms[key].name,'monster_'+pack,i,302,frames||motions[pack]||[0]]),
 effects:[
  ['strike','打击火星',weapon,17,172],['cut','刀光外沿',weapon,16,224],['flare','刀光内焰',weapon,14,191],
  ['air','斩痕',weapon,20,178],['crescent','回旋光',weapon,19,166],
  ['ash','爆裂飞屑',weapon,9,177],['fire','火焰震爆',weapon,10,216],['fissure','崩山裂纹',weapon,7,488],['quake','地面热浪',weapon,15,292],
  ['blood','赤刃',weapon,4,128],['cinders','飞火',weapon,21,108],
  ['spirit','鬼影',ghost,5,153],['mist','暗气',ghost,7,144],['cursed','左手血气',ghost,10,52],['wisp','剑气',ghost,13,90],['embers','剑芒',ghost,15,111],
  ['curse','魔法阵',creature,0,135],['dark','鬼雾',creature,1,144],['pyre','烈焰阵',creature,2,165],
  ['flame','烈火',creature,3,173],['cold','冰霜阵',creature,8,144],['ice','冰雾',creature,9,148],
  ['fireball','赤哥布林',spell,2,86],['fireHit','火球爆开',spell,5,133],['stormSeal','雷阵',spell,13,213],['rot','毒阵',creature,4,198],['lightning','雷击火星',spell,9,140],['strikeDown','雷刃',spell,10,156],['bolt','青哥布林',spell,11,88],
 ],
 lettering:[
  ['damage','金色伤害','interface',146,32,seq(10)],['hurt','红色伤害','interface',146,32,seq(10,13)],
  ['total','连击数字','interface',172,86,seq(10)],
  ['time','计时数字','interface',107,20,seq(10,5)],
 ]
}
export async function createPages(lib,add){
 lib.leaves={};lib.pages={}
 add('granAtlas',await sharp('src/gran-atlas.png').webp({quality:96,effort:5}).toBuffer(),'image/webp')
 let total=0
 for(const [section,parts] of Object.entries(groups)){
  const limit=section==='lettering'||section==='interface'?512:2048
  const bank=new Map()
  for(const [name,title,pack,id,cap=512,sel] of parts){
   if(lib.leaves[name])throw Error('Repeated name '+name)
   const record=lib.leaves[name]={title,pack:'sprite_'+pack+'.NPK',entry:id,section,frames:[]}
   const src=usePack('sprite_'+pack,a=>{
    const s=sheet(a.entries[id])
    let list=[]
    if(section==='bestiary')record.dyes=paletteFor(s.frame(0),dyes[name.slice(3)])
    for(const j of sel||seq(s.frames.length)){
     const meta=s.resolve(j)
     if(meta.w<2||meta.h<2){if(sel)throw Error('Empty image '+name+' '+j);continue}
     let key=pack+'#'+id+'/'+s.frames.indexOf(meta)+'@'+cap
     const frame={index:j,x:meta.x,y:meta.y,w:meta.w,h:meta.h,W:meta.W,H:meta.H}
     record.frames.push(frame)
     if(!bank.has(key)){
      let item={raw:s.frame(j),entries:[frame]}
      bank.set(key,item);list.push(item)
     }else bank.get(key).entries.push(frame)
    }
    return list
   })
   if(!record.frames.length)throw Error('Empty group '+name)
   await Promise.all(src.map(async item=>{
    const {raw}=item
    const sc=Math.min(1,cap/Math.max(raw.w,raw.h)),w=Math.max(1,Math.round(raw.w*sc)),h=Math.max(1,Math.round(raw.h*sc))
    let im=imageOf(raw)
    if(sc<1)im=im.resize(w,h,{fit:'fill'})
    // Duplicate the border texels. Adjacent cells never bleed through on
    // the first two mip levels of terrain material or angled particles.
    const input=await im.extend({top:3,left:3,right:3,bottom:3,extend:'copy'}).raw().toBuffer({resolveWithObject:true})
    Object.assign(item,{w,h,input:input.data,raw:{width:input.info.width,height:input.info.height,channels:4}})
   }))
  }
  total+=bank.size
  let page=0,items=[],W=0,H=0,left=0,top=0,dy=0
  const flush=async()=>{
   if(!items.length)return
   const k='leaf_'+section+page
   const lossless=section==='lettering'||section==='bestiary'||section==='interface'
   const data=await sharp({create:{width:W,height:H,channels:4,background:'#00000000'}}).composite(items).webp(lossless?{lossless:true,effort:3}:{quality:95,alphaQuality:100,effort:3}).toBuffer()
   add(k,data,'image/webp')
   lib.pages[k]={w:W,h:H,section,bytes:data.length,count:items.length}
   items=[];W=H=left=top=dy=0;page++
  }
  for(const q of [...bank.values()].sort((a,b)=>b.h-a.h||b.w-a.w)){
   let {w,h,input,raw}=q
   if(w+6>limit||h+6>limit)throw Error('Tile too large')
   if(left+w+6>limit){top+=dy;dy=0;left=0}
   if(top+h+6>limit)await flush()
   items.push({input,raw,left,top})
   for(const frame of q.entries)Object.assign(frame,{page:'leaf_'+section+page,u:left+3,v:top+3,sw:w,sh:h})
   dy=Math.max(dy,h+6);left+=w+6;H=top+dy;W=Math.max(W,left)
  }
  await flush()
 }
 console.log('In-game sheets:',total,'distinct cells on',Object.keys(lib.pages).length,'pages.')
}
