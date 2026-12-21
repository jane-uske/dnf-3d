// The fixture contains synthesized test tones only. Filenames exercise the
// aliases in the folder picker, including the damaged and duplicate variants.
import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
export const directory=path.resolve('../proof/wake/bench-ogg')
const music=path.join(directory,'Music')
const usable='character_stage characterSelectStage draconian_tower_boss draconian_tower elven_guard_old elven_guard forest_town forest01_new forest02 gate_old grakkarak_new_boss grakkarak_new gran_seria hall_of_doll_boss hall_of_doll hendon_cityhall hendonmyre_old hendonmyre intro mirkwood_boss mirkwood sera_shop seria_gate skycastle_boss skycastle tutorial westcoast_old westcoast'.split(' ')
const empty='character_stage_ds characterSelectStage_new forest01_old forest02_old gate_new gate hendonmyre_new westcoast_new'.split(' ')
export const inventory=[...usable,...empty].map(key=>({Name:key+'.ogg',Length:empty.includes(key)?1:8192}))
export function prepare(){
 const ff=process.env.FFMPEG||'../tooling/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
 fs.mkdirSync(music,{recursive:true})
 for(const [i,f] of usable.entries()){
  const file=path.join(music,f+'.ogg')
  if(fs.existsSync(file)&&fs.statSync(file).size>128)continue
  const proc=spawnSync(ff,['-v','error','-y','-f','lavfi','-i','sine=frequency='+(225+i*23)+':duration=1.08:sample_rate=44100','-af','volume=0.53','-ac','2','-c:a','libvorbis','-q:a','4',file],{windowsHide:true})
  assert.equal(proc.status,0,String(proc.error||proc.stderr))
 }
 for(const key of empty)fs.writeFileSync(path.join(music,key+'.ogg'),'0')
 fs.writeFileSync(path.join(directory,'ignored.npk'),'Ignored file for extension filtering')
 return directory
}
