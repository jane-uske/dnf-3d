// The duration of each block follows the actual game's eighth-note score.
export const fps=60
const exercises=[
 ['toss',5.58,'0:05'],['shoulder',5.58,'1:05'],['duel',5.58,'2:05'],['thread',5.58,'3:05'],['mallet',5.58,'4:05']
]
const acts=process.env.STUDY?[['forest',129,15,exercises]]:[
 ['village',114,12,[
  ['title',3.12],['casting',8.71],['loft',3.37],['letter',3.84],['village',3.21],['road',2.82]
 ]],
 ['forest',129,12,[
  ['bandits',3.68,'02'],['approach',1.82,'05'],['gate',2.24,'05'],['pack',3.694,'05'],
  ['axe',7.09,'intro/boss'],['reward',3.57,'intro/clear']
 ]],
 ['city',119,4,[
  ['street',3.38,'13'],['smith',2.62,'14'],['map',2.07,'20']
 ]],
 ['dungeon',139,8,[
  ['spider',4.48,'1:10'],['lightning',4.15,'2:19'],['snow',1.62,'3:24'],['abbey',3.57,'3:26']
 ]],
 ['boss',162,19,[
  ['furnace',4.51,'1:33'],['clock',4.79,'2:41'],['bell',4.37,'4:42'],['job',4.67,'43'],['secret',5.28,'45'],['mage',4.46,'3:45']
 ]],
 ['haven',127,4,[
  ['quay',3.51,'47'],['sailing',4.14,'47']
 ]],
 ['wake',145,8,[
  ['astrolabe',2.72,'tidesD/complete'],['tides',5.26,'tidesD/complete'],['spiral',5.17,'tidesD/complete']
 ]],
 ['title',99,8,[
  ['isle',4.13,'45'],['bridge',3.48,'45'],['dusk',4.43,'47'],['home',7.36,'47']
 ]]
]
export const cuts=[],music=[]
let t=0
for(const [song,bpm,bars,shots] of acts){
 let frames=2*Math.round(fps*bars*120/bpm),left=frames
 music.push([song,t,frames])
 for(let [j,[name,secs,save]] of shots.entries()){
  let n=j===shots.length-1?left:Math.round(secs*fps)
  cuts.push({name,n,t,save:save||'',fps,seed:266619+137*cuts.length})
  left-=n;t+=n
 }
}
export const length=t
export function fileOf(save){
 if(save.includes('/'))return save+'.json'
 let [k,s]=save.includes(':')?save.split(':'):['0',save]
 if(+k===4)return 'class4-1/save-'+Number(s)+'.json'
 return 'relicsclass'+['0-1','1-2','2-1','3-2'][+k]+'/save-'+Number(s)+'.json'
}
