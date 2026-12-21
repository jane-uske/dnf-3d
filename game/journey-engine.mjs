globalThis.window=Object.assign(new EventTarget(),{MEDIA:{}})
globalThis.document=Object.assign(new EventTarget(),{body:{classList:{add(){},remove(){}}},hasFocus:()=>true})
Object.assign(globalThis,{innerWidth:1440,innerHeight:810})
// Labels are drawn by the browser. For a non-rendering simulation only
// the geometry and collision data are used. Canvas decorations are skipped.
const noop=()=>{}
document.createElement=name=>{
 if(name!=='canvas')throw Error(name)
 const ctx=new Proxy({measureText:()=>({width:38}),createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})},{get:(v,k)=>k in v?v[k]:noop})
 return {getContext:()=>ctx}
}
await import('./journey-input.mjs')
