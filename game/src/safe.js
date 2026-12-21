// The key to the little iron strongbox belongs to this character. Its
// contents travel with the rest of the save, including gear pins and seals.
export const depths=[8,24,48,80,120]
export const prices=[50,170,360,660]
export const lockers=['旧铁金库','黄铜金库','榆木银柜','风纹金库','流光秘柜']
export const bagCapacity=2048
export const capacity=p=>depths[p.safeLv??0]
export const allGear=p=>p.equip.concat(p.bag,p.safe||[])
export function initSafe(p){
 p.safe??=[];p.safeLv??=0;p.innStyle??=0
}
export function validateSafe(p,verify){
 initSafe(p)
 if(!Number.isInteger(p.safeLv)||p.safeLv<0||p.safeLv>=depths.length||!Array.isArray(p.safe)||p.safe.length>capacity(p))throw Error('金库格数错误')
 if(![0,1,2].includes(p.innStyle))throw Error('房间布置无效')
 for(const item of p.safe)verify(item)
}
export function expand(p){
 const next=prices[p.safeLv||0]
 if(!next)return '金库已升到最高级'
 if(next>p.gold)return '还差 '+(next-p.gold)+' 金币'
 p.gold-=next
 p.safeLv=(p.safeLv||0)+1
}
export function transfer(p,inward,id){
 p.safe??=[]
 const src=inward?p.bag:p.safe,dst=inward?p.safe:p.bag
 const i=src.findIndex(q=>q.id===id)
 if(i<0||dst.some(q=>q.id===id)||p.equip.some(q=>q?.id===id))return '这件装备已经移动'
 if(dst.length>=(inward?capacity(p):bagCapacity))return inward?'金库已满，取出装备或扩充格数':'背包已满，请先整理'
 dst.unshift(src.splice(i,1)[0])
}
