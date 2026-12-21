// These display names belong only to the edition using the supplied art.
// Save identifiers, NPC keys, dialogue, geography and progression are stable.
import fs from 'node:fs'
import {JS_LABELS, applyLabels} from './classic60-canon.mjs'
export const playerArt={
 name:'local-art-labels',
 setup(b){
  b.onLoad({filter:/[\\/]src[\\/][^\\/]+\.js$/},({path})=>{
   if(path.includes('node_modules'))return
   return {contents:applyLabels(fs.readFileSync(path,'utf8'),JS_LABELS),loader:'js'}
  })
 }
}
