// These display names belong only to the edition using the supplied art.
// Save identifiers, NPC keys, dialogue, geography and progression are stable.
import fs from 'node:fs'
const labels=[
 ['榆铃树屋','赛丽亚的房间'],['旅馆启程','进入游戏'],['榆铃旅馆','赛丽亚的房间'],['榆铃村','艾尔文防线'],['榆铃林','格兰之森'],['苔铃林场','幽暗密林'],['风炉城','赫顿玛尔'],
 ['逐风剑士','鬼剑士'],['炽拳武者','格斗家'],['荒野枪客','神枪手'],['星灯术士','魔法师'],['守钟行者','圣职者'],
 ['洛笺','赛丽亚'],['铁卢','林纳斯'],['斩枝者 · 杜铎','牛头巨兽'],
 ['破风上挑','上挑'],['折影三连','三段斩'],['回风旋刃','鬼斩'],['裂地重斩','崩山击'],['剑气纵横','幻影剑舞'],
 ['卷起周身敌人，将其拉至面前并挑空。','用鬼手牵引周围的敌人，蓄力一斩挑空。'],['手持重剑，斜步切入。上挑之后，用多段斩把敌人留在空中。','挥动巨剑，第三刀挑空。用鬼斩把敌人拉近，接上挑和三段斩。'],
 ['流岚剑宗','剑魂'],['赤誓狂刃','狂战士'],['万刃归风','极·鬼剑术'],['血月断空','崩山裂地斩'],
 ['那把卷刃的练习剑上，还刻着你和岑比赛挥剑的次数。','初次握剑那天，左手的锁链就再也没人能解开。'],
 ['哥布林劫匪','哥布林'],['投石哥布林','投掷哥布林'],['裂蹄斧手','牛头兵']
]
export const playerArt={
 name:'local-art-labels',
 setup(b){
  b.onLoad({filter:/[\\/]src[\\/][^\\/]+\.js$/},({path})=>{
   if(path.includes('node_modules'))return
   let contents=fs.readFileSync(path,'utf8')
   for(const [old,fresh] of labels)contents=contents.replaceAll(old,fresh)
   return {contents,loader:'js'}
  })
 }
}
