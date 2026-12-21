// This small catalog is shared by the save validator and the wardrobe.
// The RPG data stays usable in tests and tools without a browser.
export const bolts=[
 ['原色',0xa5865e,0xe3c795,0x7d7367],
 ['雁回',0x943543,0xe8aa36,0x383649],
 ['晚潮',0x204e8f,0xe6d7b2,0x36436c],
 ['森语',0x28766a,0xce6535,0x244241],
 ['秋实',0xbd6024,0x5fa9b4,0x493248],
 ['白夜',0xbdbcc0,0x3068ab,0x4b526c],
 ['墨烬',0x2c2336,0xd42031,0x292133],
 ['紫藤',0x734f9d,0xeeb1cb,0x48365d]
]
export const strands=[['原色',0xa5865e],['夜色',0x202239],['栗棕',0x873d29],['麦浪',0xe59742],['青黛',0x216478],['银霜',0xd8cdd2],['绯红',0xad212a],['鸢尾',0x5d4496]]
export const cases=[
 ['轻装','保持现有装束。','无',()=>true],
 ['邮差行囊','七年前的那封信，放在最贴身的口袋里。','拾取一封散落的旧信',p=>p.post.length>0],
 ['铜狮圆盾','锻工把铜扣熔进了盾心，敲起来竟有一丝铃声。','通关第一座地下城',p=>!!p.clears[0]],
 ['星移仪','黄铜刻环上每道星轨，都指向旅人自己的故乡。','达到 10 级',p=>p.lv>=10],
 ['旧卫披风','老师肩头那一抹深红，小时候总觉得它能遮住半个天。','达到 18 级并完成转职',p=>p.job>0],
 ['长夜之羽','穿过最后一道门的人，能带回一片天亮前的羽毛。','通关隐藏地下城',p=>!!p.clears[6]]
]
export const freshDyes=()=>[0,0,0]
export function validDyes(p){
 return Array.isArray(p.weave)&&p.weave.length===3&&p.weave.every((id,i)=>Number.isInteger(id)&&id>=0&&id<[bolts,strands,cases][i].length)&&cases[p.weave[2]][3](p)
}
