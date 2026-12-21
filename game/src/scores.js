// Original cues for the valley and harbor. Lower-case steps extend the upper octave.
// '.' holds the preceding note. Underscore marks a rest. Each symbol is an eighth note.
const clear=[0,2,4,5,7,9,11],mist=[0,2,3,5,7,8,10],ember=[0,2,3,5,7,8,11]
export const alternate=Object.fromEntries([['shop','city'],['practice','forest'],['firstroad','forest'],...Array.from({length:8},(_,i)=>[['path'+i,i===0?'grove':i===4||i===5?'keep':'dungeon'],['lord'+i,'boss']]).flat()])
export const songs={
 title:{
  name:'逆风的旅人',key:62,mode:mist,bpm:126,band:'road',lead:'fiddle',
  root:'1675163716374675',mel:[
   '5...a.7.', '6.5..342','1....2.3','2.5.7.._',
   '5...a7.b', 'a..53.12','3..45..a','7..._345',
   'a..7a.5.', '6.5..3.4','5.3.2..3','4.2.5.._',
   '6..5a.7.', '6.5.345.', '2..37.2.','1...._35']},
 choose:{
  name:'在酒馆擦亮剑刃',key:57,mode:mist,bpm:116,band:'town',lead:'reed',
  root:'1465174514631755',mel:[
   '1..2_3.5','6.415.4.','312.3..2','5..._523',
   '5.3.2..1','7..5_4.2','4.5.1.4.', '5..75.43',
   'a..753.5', '6..54.12','3.2.5..3','2..._345',
   'a.75..3.', '7.5.4.72','5..3_2.7','2....._5']},
 inn:{
  name:'壁炉旁留着一盏灯',key:65,mode:clear,bpm:83,band:'story',lead:'flute',
  root:'1536412515364511',mel:[
   '3...5.6.', '5..3_2..','3.2.3..5','6...._56',
   '4..3.2.3', '1..5_3..','2..34.6.', '5...._12',
   '3.5.a..7', '5.3.2..5','7.5.32.3','6..._356',
   '4..3.2.4', '5.2.3..2','1...5.3.', '1...._12']},
 grove:{
  name:'伐木场的脚印',key:55,mode:mist,bpm:148,band:'iron',lead:'reed',
  root:'1167145711674165',mel:[
   '1.1.3.5.', 'a.7.5..3','6._56.3.','7..2_345',
   'a...7.5.', '4.5.3.1.', '2.2.45.3','7..._752',
   '1.5.a.a7', '5..3.235','6.6.53.6','7..2_257',
   'a..7_6.4', '5..321.3','6..54.12','5...._32']},
 letter:{
  name:'折到第七道的信纸',key:62,mode:clear,bpm:99,band:'story',lead:'flute',
  root:'1546134515462541',mel:[
   '3.5.6.5.','2.3.2.._', '1.2.365.','3..._..2',
   '345.1.23','2.3.6...','5.434.23','2..._.12',
   '3.5.65b.','a..75.3.', '6.737.5.','3....212',
   '4.32a.65','2.3.5.65','7.65b.7.','a.....__']},
 village:{
  name:'榆铃树下的约定',key:62,mode:clear,bpm:114,band:'folk',lead:'flute',
  root:'1451364514512465',mel:[
   '3.35.632','1.2.4.65','2.3.27.5','3..._312',
   '3.535.67','a.765..3','4.3.2.1.','2..._125',
   '6.5.3.23','4..32.1.','7.56.752','3.1._123',
   '4..53..2','6.5.21.4','3.5.6a75','2..._..2']},
 forest:{
  name:'林间跑信人',key:57,mode:mist,bpm:129,band:'road',lead:'reed',
  root:'1674157613671467',mel:[
   '3..453.1','6.53.24.', '5.75.42.','65.315.3',
   '1..2_3.5','7653.2.1','2.32.76.','3..._5.6',
   'a.7.56.7','c.75.32.','6..34.53','7.56.2..',
   'a7.5.4.3','2.3.45.3','4.56.5.3','2..31.72']},
 city:{
  name:'风炉的星期天',key:60,mode:clear,bpm:119,band:'town',lead:'harp',
  root:'1625364516462531',mel:[
   '5.3.12.3','6.1.3.2.', '4.35.632','5.7.b7.5',
   '7.532.35','a..6.5.3','4.642.31','2..5_..7',
   'a.c7.a53','6..345.6','a.5.46.3','2.1._3.5',
   '6.43.214','2.35.7.2','3.5.2.4.','1..._123']},
 night:{
  name:'等一个迟到的人',key:59,mode:mist,bpm:87,band:'story',lead:'bell',
  root:'1673174616356471',mel:[
   '1.2.3...','_.6.5.3.','2.3..512','3.....__',
   '5..7a.5.','7..532..','4.3...2.','1..._.2.',
   '3.5.a...','6..5.32.', '7.53..2.','5..._152',
   '3...4.32','4.6.5.3.','2..._.32','1.......']},
 dungeon:{
  name:'锈斧与钟摆',key:55,mode:mist,bpm:139,band:'iron',lead:'fiddle',
  root:'1167145111634675',mel:[
   '1._5.43.','1.7.15.4','6.1532.3','7..52.3.',
   '1.35.65.','4.32_1.2','5.72.3.2','1..5.143',
   'a.7.5.a.', '3.5.71.2','3.6.54.6','3.2..37.',
   'a.75.43.', '6..545.3','2.357.2.','5.4.3212']},
 keep:{
  name:'炉火之心',key:57,mode:ember,bpm:143,band:'iron',lead:'reed',
  root:'1751645116714515',mel:[
   'a.5.3.21','7.54.243','2..75.72','3...13.5',
   '6.54.36.', '4..315.4','2.353.2.','1..._5.7',
   'a7.5.73.', '6.535..2','4.65.427','a..773.2',
   '4..3a.6.', '5.753.2.','1..51.3.','2.75.2.7']},
 boss:{
  name:'最后一响',key:58,mode:ember,bpm:162,band:'rush',lead:'drive',
  root:'1615714511674651',mel:[
   'a...53.2','6.53_5.6','a.75.43.', '2..75.32',
   '7.5.2375','a.7.5.32','4.56.754','2..._5.7',
   'a.5.3.5.', '71.5a.3.', '6.53.6.7','b..a757.',
   'a.65.43.', '6.535.67','b.754.72','1..._325']},
 haven:{
  name:'开船前再拉一遍',key:62,mode:[0,2,4,5,7,9,10],bpm:127,band:'harbor',
  lead:'fiddle',root:'145136451746452161452745',mel:[
   '3.5321','6..5.4','2.5.21','3.._.5',
   '71.235','6.54.3','4.621.','2.._12',
   '3.5321','2.1.76','4..65a','6.5.3.',
   '46.5.3','2..75.','4.32..','1.._35',
   'a.6.5.','4.65.3','2.5.7.','3.1.2.',
   '6.57.5','4..217','2.5.75','2.._12']},
 mooring:{
  name:'泊灯与斜月',key:62,mode:mist,bpm:82,band:'harbor',lead:'bell',
  root:'1465376163142451',mel:[
   '3.532.','4..6..','3.5.3.','2...._',
   '5.7.53','4.2.1.','3..5..','1..._2',
   '3.53.6','7..5.3','1.2.3.','6....5',
   '4..32.','1.6.4.','2..752','1.....']},
 wake:{
  name:'追浪的三角帆',key:57,mode:[0,2,3,5,7,9,10],bpm:145,band:'harbor',lead:'reed',
  root:'17134571171426451743175146714521',mel:[
   '1.5.32','1.7275','a.765.','3.5753',
   '4.6254','5.217.','7.254.','3.1._7',
   '1.53.1','2..475','a.7a.5','6.42.1',
   '2.5454','6.7a.6','4.321.','2.._75',
   'a.57.5','b.7.54','6.54.2','3..5.7',
   'a.71a.','b.7.54','7.2.5.','3.._35',
   '6.5.43','4.5.63','2..475','a.753.',
   '4..546','7.542.','2.43.2','1.._75']}
}
export function pitch(song,d){
 let step=d-1,oct=Math.floor(step/7)
 return song.key+oct*12+song.mode[step-oct*7]
}
const bassSteps={
 folk:[0,null,4,2,0,null,4,null],
 road:[0,0,4,0,7,null,4,2],
 town:[0,null,2,null,4,null,5,4],
 iron:[0,0,null,0,4,0,2,0],rush:[0,0,7,0,2,0,4,0],
 story:[0,null,null,null,4,null,null,null]
}
const arpeggio=[0,4,2,7,9,7,4,2,0,2,4,7,0,9,7,4]
export function barBeat(song,j,play,live=false){
 if(song.band==='harbor')return jig(song,j,play,live)
 if(live)return orchestralBeat(song,j,play)
 let bar=Math.floor(j/8)%16,t=j%8,loop=Math.floor(j/128),band=song.band
 let rock=band==='rush'||band==='iron',hard=band==='rush',folk=band==='folk',town=band==='town',soft=band==='story'
 let d=+song.root[bar],b=30/song.bpm,mel=song.mel[bar],step=mel[t]
 let call=(inst,n,vol,len=1,delay=0,pan=0)=>play(inst,pitch(song,n),vol,b*len,delay,pan)
 if(step!=='.'&&step!=='_'&&step){
  let length=1
  while(mel[t+length]==='.')length++
  let degree=' 1234567abcde'.indexOf(step)
  let hero=loop%3===1?(rock?'drive':town?'fiddle':'harp'):song.lead
  call(hero,degree+((hero==='bell'||hero==='harp')?7:0),.211,(length-.055),0,-.137)
  if(bar>=8&&(length>1||hard)){
   call(rock?'fiddle':soft?'harp':'flute',degree-2,.082,length*.933,.019,.272)
  }
  if(rock&&length>=2)call('drive',degree-7,.141,length-.104,.023,.37)
 }
 if(t===0){
  for(let i of [0,2,4]){
   call('pad',d+i-7,soft?.101:.076,8.56,i*.013,(i-2)*.25)
  }
 }
 let bass=bassSteps[band][t]
 if(bass!==null){
  let root=d+bass-14
  if(pitch(song,root)<32)root+=7
  call('bass',root,soft?.177:.245,rock?.914:1.834)
 }
 if(rock){
  if([0,3,4,6,7].includes(t)||hard){
   call('drive',d-7,.151,t===0?2.5:.713,0,-.44)
   call('drive',d-3,.093,t===0?2.51:.76,.01,.55)
  }
  if(bar>=8)call('harp',d+arpeggio[j%16],.071,.592,0,.31)
 }else{
  if(town&&t%2===1||folk&&t%2===0||band==='road'&&t%3===0){
   for(let n=0;n<3;n++)call('lute',d+2*n-7,.117,town?1.082:1.81,n*.014,-.396)
  }
  let high=d+arpeggio[(j+(loop%2)*8)%16]
  if(!soft||t%2===0||bar>=8||t===7)call('harp',high>10?high-7:high,soft?.147:.097,2.29,0,.373)
  if(soft&&(t===0||t===6&&bar%2))call('bell',d+4,.083,4.61,.01,.31)
 }
 const hit=(kind,v=1,z=0)=>play(kind,0,v,1,z,0)
 if(!soft){
  if(t===0||t===4||rock&&(t===3||hard&&t===5)||t===7&&bar%2)hit('kickdrum',rock?.381:.263)
  if(t===2||t===6)hit(rock?'snare':'hand',rock?.271:.146)
  if(rock||!town||t%2===1)hit(t===7&&bar%2?'open':'hat',(t%2?.095:.061)*(rock?1:.747))
  if(bar%4===0&&t===0)hit('crash',rock?.199:.116)
  if(bar%4===3&&t===7){hit('hand',.183);hit('hand',.166,b*.5)}
  if(hard&&bar%4===3&&t>=5)hit('snare',.25,b*.52)
 }
}

// Instruments change on each 16-bar repeat. Use the same melodic line as the
// electronic arrangement so a live change in the options never resets the beat.
const voices={
 title:['fiddle','whistle','horn'],choose:['reed','fiddle','piano'],inn:['flute','piano','celesta'],grove:['fiddle','reed','drive'],letter:['flute','piano','fiddle'],night:['piano','flute','celesta'],
 village:['whistle','fiddle','flute'],forest:['reed','fiddle','whistle'],
 city:['piano','reed','fiddle'],dungeon:['fiddle','horn','pad'],
 keep:['horn','reed','fiddle'],boss:['fiddle','drive','horn']
}
function orchestralBeat(song,j,play){
 const bar=Math.floor(j/8)%16,t=j%8,loop=Math.floor(j/128)%3
 const band=song.band,rock=band==='rush'||band==='iron',hard=band==='rush'
 const folk=band==='folk',town=band==='town',road=band==='road',soft=band==='story'
 const late=bar>=8,night=song===songs.night,war=song===songs.keep
 const d=+song.root[bar],b=30/song.bpm,mel=song.mel[bar],step=mel[t]
 const q=t%2?(folk?.024:town?.045:rock?.004:.011):0
 const call=(inst,n,vol,len=1,dt=0,pan=0)=>play(inst,pitch(song,n),vol,b*len,q+dt,pan)
 const hit=(name,g,variant=0,dt=0,pan=0)=>play(name,variant,g,1,q+dt,pan)
 if(step!=='.'&&step!=='_'&&step){
  let length=1
  while(mel[t+length]==='.')length++
  let degree=' 1234567abcde'.indexOf(step)
  let inst=voices[Object.keys(songs).find(k=>songs[k]===song)][loop]
  const accent=t===0||t===4?1.05:t%2?.889:.979
  if(inst==='celesta'||inst==='piano'&&town)degree+=7
  if(inst==='horn'&&degree>5)degree-=7
  let loud=inst==='piano'?.294:inst==='fiddle'?.251:inst==='drive'?.178:inst==='reed'?.251:.244
  if(inst==='whistle')loud=.327
  call(inst,degree,loud*accent,length-.042,0,-.091)
  if(folk&&inst==='whistle')call('harp',degree+7,.090*accent,length+.08,.016,.128)
  if(rock){
   if(length>=2||hard){
    call(inst==='horn'?'fiddle':'horn',inst==='horn'?degree+7:degree-7,.132*accent,length-.101,.018,.287)
   }
   if(hard&&inst!=='drive')call('drive',degree,.088,length-.073,.005,-.256)
  }else if(late&&(length>1||t===4)){
   let high=degree>8?degree-7:degree
   call(soft||town?'harp':'fiddle',high+(soft?7:-2),soft?.124:.083,length*.897,.014,.318)
  }
  if(soft&&t===0&&bar%4===0)call('celesta',degree+(degree>9?0:7),.093,3.8,.014,.436)
 }
 if(t===0){
  // Open voicings keep the double bass free for the moving line.
  const base=d>=5?d-7:d
  for(let i of [0,2,4]){
   let n=base+i-(i===0?7:0)
   call('pad',n,(i===0?.077:.063)*(night?.81:1),8.013,i*.008,(i-2)*.223)
  }
  if(rock&&bar%4===0)hit('timpani',.186,bar===8?1:0,.016,-.32)
 }
 let bass=bassSteps[band][t]
 if(bass!==null){
  let root=d+bass-14
  while(pitch(song,root)<31)root+=7
  if(rock){
   call('bass',root,.158,.931,-.009)
   call('cello',root+7,.151,t===0?1.468:.88,0,-.257)
  }else{
   call('bass',root,soft?.162:.189,soft?3.843:1.812)
   if(soft||late&&t===0)call('piano',root+7,soft?.137:.092,3.657,.012,.132)
  }
 }
 if(rock){
  if([0,3,4,6,7].includes(t)||hard){
   const strong=t===0||t===4||t===3&&bar%2
   call('drive',d-7,strong?.121:.079,strong?1.728:.652,0,-.476)
   call('drive',d-3,strong?.087:.066,strong?1.85:.634,.012,.491)
   call('spic',d+(t%3===0?0:2),strong?.142:.104,.798,.006,.263)
  }
  if(late||war)call('harp',d+arpeggio[j%16],.067,.986,0,.31)
  if(bar%4===3&&t>=5){
   call('spic',d+(t-5)*2,.133,.65,.082,-.359)
   hit('march',.159,t%2,b*.493)
  }
 }else{
  if(town&&t%2===1||folk&&(t===0||t===3||t===6)||road&&t%3===0){
   let shift=t%4===0?0:2
   for(let n=0;n<3;n++)call('lute',d+2*((n+shift)%3)-7,n===0?.104:.078,town?1.067:1.89,n*.016,-.402)
  }
  let high=d+arpeggio[(j+loop*8)%16]
  if(high>11)high-=7
  if(!soft||t%2===0||late||t===7)call(soft&&loop!==1&&t%2?'piano':'harp',high,soft?.154:.11,soft?3.2:1.628,0,.377)
  if(!soft&&late&&(t===2||t===6))call('spic',d+2,.074,.84,.007,-.317)
  if(soft&&(t===0||t===6&&bar%2))call(night?'harp':'piano',d+4,.13,4.257,.017,-.324)
 }
 if(!soft){
  if(t===0||t===4||rock&&(t===3||hard&&t===5)||t===7&&bar%2){
   hit('kickdrum',rock?.334:road?.128:folk?.052:.071)
   if(road)hit('tambor',t===0?.121:.088,t===0?0:1,.008,-.126)
   if(folk&&t===0)hit('tambor',.066,0,.008,-.126)
  }
  if(t===2||t===6){
   if(rock){hit('snare',.142);hit('march',.183,t===2?1:0)}
   else if(road)hit('goblet',t===2?.103:.079,t===2?0:1,.01,.223)
   else if(folk&&t===6)hit('bongo',.061,1,.01,.223)
   else hit('hand',town?.116:.056,1,.006,.223)
  }
  if(road||folk&&t%2===1||town&&(t===1||t===5))hit('shake',road?(t%2?.055:.028):.031,0,.004,.39)
  if(rock||town&&t%2===1)hit(t===7&&bar%2?'open':'hat',(t%2?.076:.048)*(rock?1:.55))
  if(bar%4===0&&t===0){hit('crash',rock?.12:.049);hit('brass',rock?.17:road?.088:.058,0,.006,-.29)}
  if(bar%4===3&&t===7){hit('goblet',rock||road?.104:.046,1);hit('goblet',rock||road?.108:.038,2,b*.5)}
 }
}

// A two-in-a-bar tune. On the second circuit the whistle answers the bow.
// A slower minor variation passes the first four notes to the piano at night.
function jig(song,j,play,live){
 const wake=song===songs.wake,night=song===songs.mooring
 const length=song.root.length,cycle=Math.floor(j/(6*length))%3
 const bar=Math.floor(j/6)%length,t=j%6,d=+song.root[bar],beat=30/song.bpm
 const line=song.mel[bar],note=line[t],strong=t%3===0,accent=t===0?1.1:strong?.987:t===5?.931:.856
 const q=t%3===1?.017:t%3===2?-.009:0
 const substitute={piano:'harp',whistle:'flute',celesta:'bell',cello:'bass',spic:'lute',horn:'reed',viola:'pad'}
 const call=(inst,n,vol,len,pan=0,off=0)=>play(live?inst:substitute[inst]||inst,pitch(song,n),vol,beat*len,q+off,pan)
 const hit=(name,g,variant=0,pan=0,off=0)=>play(name,variant,g,1,q+off,pan)
 if(note!=='.'&&note!=='_'){
  const n=' 1234567abcde'.indexOf(note)
  let hold=1
  while(line[t+hold]==='.')hold++
  const inst=(wake?['reed','fiddle','horn']:night?['piano','flute','celesta']:['fiddle','whistle','flute'])[cycle]
  const degree=inst==='celesta'?n+7:inst==='horn'&&n>5?n-7:n
  call(inst,degree,(inst==='whistle'?.313:inst==='piano'?.298:.251)*accent,hold-.043,-.117)
  if(inst==='celesta')call('piano',n,.112,hold+.238,.319,.02)
  if(wake&&strong)call('horn',n-7,.082*accent,hold,.182,.016)
  else if(!night&&bar>=8&&(strong||hold>1))call(cycle?'fiddle':'flute',n-2,.089*accent,hold-.078,.341,.027)
  if(night&&t===0&&bar%4===0)call('celesta',n+7,.086,3.41,.372,.047)
 }
 if(t===0){
  const bass=d>4?d-7:d
  for(let step of [0,2,4])call('pad',bass+step-(step===0?7:0),night?.061:.048,5.966,.231*(step-2),.013*step)
 }
 if(strong){
  let low=d-14+(t===3?(bar%4===3?2:4):0)
  while(pitch(song,low)<31)low+=7
  call('bass',low,t===0?.181:.137,night?3.51:1.84,.017)
  if(wake||bar>=length-4)call('cello',low+7,.102,1.32,-.245)
  if(!night){
   hit('kickdrum',wake?.174:t===0?.089:.05,0)
   if(live)hit('tambor',t===0?.121:.083,t?1:0,-.197,.007)
   if(t===3)hit('hand',wake?.097:.071,1,.212,.02)
  }
 }
 let degree=d+((bar+cycle)%2===0?[0,2,4,7,4,2]:[2,4,7,9,7,4])[t]
 if(degree>12)degree-=7
 if(night||!strong||bar%2)call('harp',degree,night?.137:.079,night?2.88:1.286,.422)
 if(!night){
  if(t===2||t===4||t===5&&bar%2===0){
   for(let a=0;a<3;a++)call('lute',d-7+2*a,.107-.019*a,t===5?.891:1.227,-.418,.017*a)
  }
  if(live&&(wake||t%3===2))hit('shake',strong?.069:.043,0,.31,.009)
  if(wake){
   if(!strong)call('spic',d+(t%3===1?-3:0),.101,.596,.312)
   if(t===0&&bar%4===0)hit('crash',.061)
   if(live&&bar%4===3&&t>=4)hit('march',.131,1,-.123)
  }
  if(live&&bar%4===3&&t===5){
   hit('goblet',.086,0,-.141)
   hit('goblet',.076,2,-.132,beat*.459)
  }
 }
}
