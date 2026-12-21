import {gear} from './book.js'
import {bagCapacity} from './safe.js'

// Opened letters keep their place in the book. Only the receipts are stored
// for the itinerary letters, so a repeat clear cannot mint more enclosures.
const deliveries=[
 ['home','洛笺','你的那双鞋','下雨那天，柜台底下多了两双湿透的鞋。小的那双我补过三次，终于穿不下了。\n\n这双大的，试试看。鞋底还垫了张旧报纸，别笑。',{gift:[2,1,1,'报纸垫底的短靴']},()=>true],
 ['harbor','余图','小满号的第一位客人','给你寄一张潮灯港的驿票。收下后，在信里点「前往潮灯港」就能来，或从地图选驿灯传送。\n\n我在东门那家彩窗铺子对面，拿着图纸。走到码头，你会先听见船长的笑声。',{ticket:true},p=>p.lv>=3],
 ['wood','桑塔','一把好斧的用处','听说林场安静下来了，明天我就找杜铎来把村口那截长凳修好。你俩小时候非在上面刻名字，刻得我到今天还不敢穿新裤子去坐。',{ore:4,gold:60},p=>p.clears[0]],
 ['boat','夏洛','补票','你走之后，码头上多了好几个人来问末班船。我把船开回去，一口气载了十七个。\n\n那年欠我的船钱就算啦。多出来这些，算你下一趟的。',{gold:190},p=>p.clears[1]],
 ['storm','雷茵','打雷时睁开眼睛','孩子们在哨堡底下放起了风筝。每回响雷，我还忍不住抬头看一眼。\n\n电光把整片草地照得透亮。他们说，那是我爹在替他们数数。',{gift:[3,8,2,'牵线人的铜环']},p=>p.clears[2]],
 ['snow','希恩','有一盏多余的灯','天一黑，山脚、台阶、礼堂，三处都有了灯。昨晚半山上又多了一盏。跑去一瞧，才知道是孩子们把我的旧提灯堆在了雪人手里。',{ore:9},p=>p.clears[3]],
 ['iron','莫奇','给你留的余料','这炉铜浇完钟模还剩了些。我想，打六只铃铛吧，挂在邮车上。多一只，放在你武器的穗子上。\n\n下次来，听声就知道是你。',{ore:15},p=>p.clears[4]],
 ['bell','洛笺','报个平安','夜里有人来敲门，一长两短。门闩明明已经拔下来了，我还是站了好一会儿。\n\n谁说旧习惯一定要改呢。',{gold:371},p=>p.clears[5]],
 ['path','赫墨','名册的最后一行','两个人跑到这里来申请转职，挤着要在同一页上签名。明明还有一整本的空白纸。\n\n我替你把那一页夹好了。',{ore:18},p=>p.job],
 ['wing','岑','三十七比三十七','喷泉边第二块白砖，明天见。\n\n上回那场哪儿算我输？你一头撞在树上，还是我背你回去的。\n\n这回我带面包。',{gift:[2,18,4,'明日同路']},p=>p.clears[6]],
 ['seaWatch','弥澜','换班','今天吃了七年来头一顿热饭。鱼汤里没放盐，铁鲸说，我大概已经吃够海风了。\n\n那只小木船，我让它跟着新邮船走了。你下次出港，替我看看，船头是不是还朝着家。',{gold:777,ore:7},p=>p.clears[7]]
]
export function remaining(p){
 return deliveries.reduce((n,[key,,,,,test])=>n+Number(!!test(p)&&!p.receipts?.includes(key)),0)+(p.parcels?.reduce((n,m)=>n+Number(!m.taken),0)||0)
}
export function arrivals(p){
 const result=(p.parcels||[]).map(m=>({...m,key:'p'+m.id,subject:'同伴的来信',local:true}))
 for(const [key,from,subject,body,content,test] of deliveries.slice().reverse()){
  if(test(p))result.push({key,from,subject,body,...content,taken:p.receipts?.includes(key)})
 }
 return result.sort((a,b)=>Number(!!a.taken)-Number(!!b.taken))
}
export function validateParcels(p,verify){
 p.receipts??=[];p.parcels??=[];p.postmark??=0
 if(!Array.isArray(p.receipts)||p.receipts.some(k=>!deliveries.some(q=>q[0]===k))||new Set(p.receipts).size!==p.receipts.length)throw Error('收件凭据损坏')
 if(!Array.isArray(p.parcels)||p.parcels.length>60||!Number.isSafeInteger(p.postmark)||p.postmark<0)throw Error('信箱记录损坏')
 const ids=new Set()
 for(const item of p.parcels){
  if(!item||!Number.isSafeInteger(item.id)||item.id>p.postmark||item.id<1||ids.has(item.id))throw Error('信件编号冲突')
  ids.add(item.id)
  if(typeof item.from!=='string'||!item.from.trim()||item.from.length>10||typeof item.body!=='string'||item.body.length>96||
     !Number.isInteger(item.gold)||item.gold<0||item.gold>99999||typeof item.taken!=='boolean'||(item.taken&&(item.item||item.gold)))throw Error('邮包损坏')
  if(item.item)verify(item.item)
 }
}
export function pickup(p,key){
 const m=arrivals(p).find(q=>q.key===key)
 if(!m||m.taken)return {error:'这封信已经收好'}
 if((m.item||m.gift)&&p.bag.length>=bagCapacity)return {error:'背包已满，先整理装备再来收信'}
 const item=m.item||(m.gift?gear(p,...m.gift):null)
 if(item)p.bag.unshift(item)
 if(m.ticket&&!p.known.includes(8))p.known.push(8)
 if(m.gold)p.gold+=m.gold
 if(m.ore)p.ore+=m.ore
 if(m.local){
  const saved=p.parcels.find(q=>q.id===m.id)
  saved.taken=true;saved.gold=0;delete saved.item
 }else (p.receipts??=[]).push(key)
 return {item,gold:m.gold,ore:m.ore,ticket:m.ticket}
}
export function attach(sender,to,data){
 const {gold,id,body}=data
 if(!Number.isSafeInteger(gold)||gold<0||gold>99999||gold>sender.gold)return '寄送的金币数不对'
 const note=String(body??'').replace(/[\x00-\x09\x0b-\x1f\x7f]/g,'').trim()
 if(note.length>96||!note&&!id&&!gold)return '写几句话，或放入一份附件'
 const e=id&&sender.bag.find(t=>t.id===id)
 if(id&&(!e||e.pin||!e.slot&&sender.k!==to.k))return '这件装备不能寄给对方'
 if(to.parcels.length>=60)return '对方的信箱满了，清理已收信件后再试'
 const m={id:++to.postmark,from:sender.name,taken:false,gold,body:note}
 if(e){
  sender.bag.splice(sender.bag.indexOf(e),1)
  m.item={...e,id:++to.serial}
 }
 sender.gold-=gold
 to.parcels.unshift(m)
}
