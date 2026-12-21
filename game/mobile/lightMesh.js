import {T} from '../src/math.js'
// Model coordinates and all CPU-edited character data retain full precision.
// Static surface UVs, paint values and normals only need half precision.
const compacted=new WeakSet()
export function compactMesh(geo){
 if(!window.isHandheld||!geo||compacted.has(geo))return geo
 compacted.add(geo)
 const attrs=geo.attributes
 for(const key of ['sheet','paint']){
  const a=attrs[key]
  if(!a||a.isInterleavedBufferAttribute||a.isFloat16BufferAttribute||a.itemSize!==4||a.usage!==T.StaticDrawUsage)continue
  const data=a.array,half=new Uint16Array(data.length)
  for(let i=0;i<data.length;i++)half[i]=T.DataUtils.toHalfFloat(data[i])
  geo.setAttribute(key,new T.Float16BufferAttribute(half,4))
 }
 const a=attrs.normal
 if(a&&!a.isInterleavedBufferAttribute&&a.usage===T.StaticDrawUsage&&a.array instanceof Float32Array){
  const data=a.array,bytes=new Int8Array(data.length)
  for(let i=0;i<data.length;i++)bytes[i]=Math.round(Math.min(1,Math.max(-1,data[i]))*127)
  geo.setAttribute('normal',new T.BufferAttribute(bytes,3,true))
 }
 return geo
}

