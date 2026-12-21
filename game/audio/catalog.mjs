import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const specs=[
 // name, selector, maximum length, octave convention (C3 = 60 at +2)
 ['flute',/Flute_susvib_([ACE][34]|C5)_v1_1/,2.64,2],
 ['whistle',/AltRecorder_SusVib_[A-G]#?[34]_/,2.52,2],
 ['reed',/Oboe_Vib_[A-G]#?[234]_v1/,2.47,2],
 ['horn',/MOHorn_sus_.*v2_1/,2.33,2],
 ['viola',/Cello Section\/susvib\/susvib_[A-G][123]_v1_1/,3.24,2],
 ['pad',/VlnEns_susVib_[A-G]#?[234]_v1/,3.41,2],
 ['fiddle',/LLVln_ArcoVib_([A-G][34]|[ACE]5)_f/,2.45,1],
 ['cello',/Cello Section\/spic\/spic_\w+[123]_v2_RR1/,1.057,2],
 ['spic',/VlnEns_Spic_[A-G]#?[234]_v2_rr1/,1.067,2],
 ['bass',/BKCtbss_Pizz_[A-G]#?[012]_v1_rr1/,1.175,2],
 ['piano',/JHPiano_NoSus_Close_([CE][23456]|G#[345])_vl3_rr1/,2.13,1],
 ['harp',/Strings\/Harp\/KSHarp_[A-G][2345]_mf/,1.829,1],
 ['lute',/Strumstick_Finger_Str[123]_Main_[DGABF]#?[234]_vl2_rr1/,1.313,2],
 ['celesta',/glock_medium_[GC][456]/,1.913,2],
 ['tambor',/HDrum[LS]_Hit_v3_rr1/,1.2],
 ['bongo',/Bongo[HL]_Hit1_v2_rr1/,1.3],
 ['goblet',/Darbuka_[124]_hit_vl2_rr1/,1.15],
 ['march',/Snare3M_HitSN_v[45]_rr1/,1.28],
 ['shake',/LShaker_Shake1D_rr2/,1.23],
 ['brass',/cymbal_crash1_mf1/,2.56],
 ['timpani',/Timpani[135]_Hit_v3_rr1_Sum/,1.846]
]
const octave='C C# D D# E F F# G G# A A# B'.split(' ')
let table=[]
for(const library of ['VCSL','VSCO-2-CE']){
 const at='../orchestra/'+library
 const git=args=>execFileSync('git',['-C',at,...args],{encoding:'utf8',windowsHide:true})
 const hash=git(['rev-parse','HEAD']).trim()
 const paths=git(['ls-tree','-r','--name-only','HEAD']).split(/\r?\n/g)
 let selection=['LICENSE']
 for(let [name,match,limit,offset] of specs){
  if(library==="VCSL"&&["celesta","timpani"].includes(name))continue
  let samples=paths.filter(p=>p.endsWith('.wav')&&match.test(p))
  if(!samples.length)continue
  console.log(library,name,samples.length)
  for(let [i,file] of samples.entries()){
   let key=i
   if(offset){
    const [,pitch,oct]=file.match(/_([A-G]#?)(\d)(?:_|\.|$)/)
    key=12*(Number(oct)+offset)+octave.indexOf(pitch)
   }
   table.push({name,library,hash,file,key,limit,pitched:!!offset})
   selection.push(file)
  }
 }
 fs.writeFileSync(at+'-subset.txt',selection.join('\n')+'\n')
}
fs.writeFileSync('audio/manifest.json',JSON.stringify(table,null,1))
for(let [k] of specs)if(!table.some(s=>s.name===k))throw Error('no match: '+k)

