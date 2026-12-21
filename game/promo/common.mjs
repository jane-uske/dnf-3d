import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
const dir=path.dirname(fileURLToPath(import.meta.url))
process.chdir(dir)
export const ff='../../tooling/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
export const probe='../../tooling/node_modules/@ffprobe-installer/win32-x64/ffprobe.exe'
export const temp='../../teaser/',out='../../../outputs/',gen='../../gen/',film='../../film/'
export function src(name,ext='mp4'){
 return film+(['toss','shoulder','duel','thread','mallet'].includes(name)?'rawAG/':'takeAH/')+name+'.'+ext
}
export const run=(args,opt={})=>execFileSync(ff,['-y','-v','error',...args.map(String)],{windowsHide:true, maxBuffer:240*1024*1024,...opt})
export const lerp=(x,y,t)=>x+(y-x)*t
export const sat=(x)=>Math.min(1,Math.max(0,x))
export const smooth=(x)=>sat(x)**2*(3-2*sat(x))
export function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296}
export const stem=n=>{const b=fs.readFileSync(src(n,'raw'));return new Int16Array(b.buffer,b.byteOffset,b.byteLength/2)}

