import {broadsheets,npcBy} from './places.js'
import {side} from './story.js'
// The ink is painted once at load time. Keep the labels as text for localization.
export const trailPosts=[
 [2.403,116.061,-.103,.864],[-3.151,96.686,.328,.975],[-27.521,80.872,.505,.975],
 [42.597,34.282,-.258,.975],[86.39,11.446,-.758,.975]
]
// Distant labels must not float across the wooden boards at reading distance.
export function keepSignsReadable(h){
 const {x:px,z:pz}=h.b.a
 for(const [x,z,a,s] of trailPosts){
  if(Math.abs(px-x)>9||Math.abs(pz-z)>9)continue
  const y=h.c.w.field(x,z),dx=Math.cos(a)*s,dz=-Math.sin(a)*s
  for(let k of [-1,1]){
   const height=(1.714+.256*k)*s+y
   const u=h.project(x-dx*.806,height+.234*s,z-dz*.806)
   const v=h.project(x+dx*.806,height-.234*s,z+dz*.806)
   if(!u||!v)continue
   h.nameTags.push({lettering:true,x:(u[0]+v[0])*.5,w:Math.abs(u[0]-v[0])*.5,y:Math.min(u[1],v[1])-5,b:Math.max(u[1],v[1])+5})
  }
 }
}
export const ways=[
 ['榆铃旅馆','铁匠铺'],['苔铃林场','风炉城'],['苔铃林场','榆铃村'],
 ['旧渡口','邮路酒馆'],['风炉城','巡林岗']
]
const type='"KaiTi","STKaiti","Kaiti SC","Source Han Serif SC","Songti SC","SimSun","Noto Serif CJK SC",serif'
function carve(g,word,c){
 g.save()
 g.fillStyle='#895439'
 g.fillRect(0,0,512,128)
 g.globalCompositeOperation='multiply'
 g.globalAlpha=.87
 g.translate(0,128);g.rotate(-Math.PI/2)
 g.drawImage(c.wood,52+((word.charCodeAt(0)*577)%289),0,124,512,0,0,128,512)
 g.rotate(Math.PI/2);g.translate(0,-128)
 g.globalAlpha=1;g.globalCompositeOperation='source-over'
 const grad=g.createLinearGradient(0,0,0,128)
 grad.addColorStop(0,'rgba(27,12,18,.59)')
 grad.addColorStop(.21,'rgba(55,19,16,.13)')
 grad.addColorStop(.75,'rgba(97,29,12,.11)')
 grad.addColorStop(1,'rgba(23,6,19,.7)')
 g.fillStyle=grad;g.fillRect(0,0,512,128)
 for(let [pos,tint] of [[7,'#351724'],[8,'#e3a648'],[11,'#a76e37'],[114,'#271a17'],[116,'#c68a43']]){
  g.fillStyle=tint;g.fillRect(2,pos,508,2)
 }
 g.strokeStyle='#be873d';g.lineWidth=3
 for(let f of [-1,1]){
  g.beginPath();g.moveTo(256+f*206,10);g.lineTo(256+f*247,46);g.lineTo(256+f*247,82)
  g.lineTo(256+f*206,116);g.stroke()
 }
 const n=word.length,step=n===3?114:98
 g.font='bold 100px '+type
 g.textAlign='center';g.textBaseline='middle'
 g.lineJoin='round'
 const outdoor=/林场|巡林岗|旧渡口/.test(word)
 const gold=g.createLinearGradient(0,30,0,102)
 gold.addColorStop(0,outdoor?'#feffae':'#fffad7')
 gold.addColorStop(.46,outdoor?'#d0ff6e':'#fff0ab')
 gold.addColorStop(1,outdoor?'#96ee67':'#ffbb51')
 for(let i=0;i<n;i++){
  const x=256+(i-(n-1)/2)*step
  g.strokeStyle='#271319';g.lineWidth=12;g.strokeText(word[i],x,70)
  g.fillStyle='#a75f26';g.fillText(word[i],x,70)
  g.fillStyle=gold;g.fillText(word[i],x,66)
 }
 g.restore()
}
function handbill(g,images,key){
 const q=side.find(q=>q.npc===key),npc=npcBy[key],pic=npc.look%6
 const photo=images['mid-'+['townsfolk','civic','upland'][Math.floor(npc.look/6)]]
 const bw=photo.width/3,bh=photo.height/2
 g.save()
 g.fillStyle='#ffedae';g.fillRect(0,0,256,256)
 g.globalCompositeOperation='multiply'
 g.globalAlpha=.354
 g.drawImage(images.lime,0,0,256,256)
 g.globalAlpha=.95;g.strokeStyle='#844629';g.lineWidth=3;g.strokeRect(10,9,236,238)
 g.fillStyle='#5a2d28';g.fillRect(63,54,130,114)
 g.fillStyle='#842b1b'
 g.font='bold 32px '+type;g.textAlign='center';g.textBaseline='middle'
 g.fillText(q.title,128,34,216)
 g.font='bold 22px '+type
 g.fillText(q.task,128,187,212)
 g.font='bold 25px '+type
 g.fillText(npc.name+'　赏金'+q.prize.gold,118,222,177)
 g.globalCompositeOperation='source-over'
 g.filter='sepia(76%) contrast(129%)'
 g.drawImage(photo,bw*(pic%3),bh*Math.floor(pic/3),bw,bh*.887,66,57,124,109)
 g.restore()
}
export function paintBoards(g,images,i){
 if(i===77||i===78){
  broadsheets[i-77].writers.forEach((key,k)=>{
   g.save();g.translate(k%2*256,Math.floor(k/2)*256)
   handbill(g,images,key);g.restore()
  })
  return true
 }
 if(i>=70&&i<73){
  for(let j=0;j<4;j++){
   g.save();g.translate(0,j*128)
   carve(g,ways[(2*(i-70)+Math.floor(j/2))%ways.length][j%2],images);g.restore()
  }
  return true
 }
 return false
}
