// Arrow commands are independent of camera yaw and hero facing. The horizontal
// directions may be mirrored. Choose the longest matching suffix so that the
// finisher does not resolve to the two-arrow follow-up.
const arrow={ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓'}
const patterns=[[],['↓→','↓←'],['↑↓'],['↓↑'],['↑→↓','↑←↓'],['←↓→','→↓←']]
export const displayCommand=i=>i===-2?'←→ Z':i?patterns[i][0]+' Z':'Z'
export const originalKeys=['Z','E','Q','R','T','G']
export const classicKeys=['A','S','D','F','G','H']
export const rowKeys=Object.fromEntries(classicKeys.map((s,i)=>['Key'+s,i]))
export class CommandBuffer{
 constructor(){this.reset()}
 reset(){
  this.strokes='';this.last=-Infinity;this.start=0
 }
 add(code,now){
  if(!arrow[code]){this.reset();return}
  if(now-this.last>356||now-this.start>835)this.reset()
  if(!this.strokes)this.start=now
  this.last=now;this.strokes=(this.strokes+arrow[code]).slice(-3)
 }
 resolve(now){
  const seq=this.strokes
  let r=null
  if(now-this.last<=348&&now-this.start<=881){
   for(let i=5;i>0;i--){
    const code=patterns[i].find(s=>seq.endsWith(s))
    if(code){r={id:i,code};break}
   }
  }
  if(!r&&now-this.last<=348&&now-this.start<=881){
   const code=['←→','→←'].find(s=>seq.endsWith(s))
   if(code)r={id:-2,code}
  }
  this.reset()
  return r
 }
}

// This only formats the game's own tutorial strings. Never rewrite names,
// messages or any letters written by the player.
export function screenCue(s,keys=originalKeys){
 return s.replace(/Shift|Esc|[A-Z]/g,key=>{
  if(key==='Shift')return '闪'
  if(key==='Esc')return '齿轮'
  if(key==='X')return '攻'
  if(key==='C')return '跃'
  const i=keys.indexOf(key)
  return i<0?key:'技能 '+(i+1)
 }).replaceAll('数字键 1','红药')
}

