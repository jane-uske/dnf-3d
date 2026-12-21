import {instruments} from './instruments.js'
import {min,max,abs,rand} from './math.js'
// The samples are an in-page, mono Vorbis sprite. Decode it once, independently
// of the audio device. If audio is unavailable, music can still use oscillators.
let texture,loading
const rate=32000
export function tuneIn(){
 if(loading)return loading
 return loading=(async()=>{
  try{
   const file=window.MEDIA?.valleymusic
   if(!file||!window.OfflineAudioContext)return
   const b=atob(file.slice(file.indexOf(',')+1)),bytes=new Uint8Array(b.length)
   for(let i=0;i<b.length;i++)bytes[i]=b.charCodeAt(i)
   let decoder=new OfflineAudioContext(1,1,rate)
   texture=await decoder.decodeAudioData(bytes.buffer)
  }catch(err){console.warn('当前浏览器使用电子配器',err.message)}
 })()
}
export function isTuned(){return !!texture}
// attack, release, level, human timing offset
const shape={
 flute:[.011,.107,1.27,.026],whistle:[.013,.128,1.12,.028],reed:[.013,.144,1.12,.025],
 pad:[.138,.258,1.24,.063],viola:[.12,.21,1.16,.046],fiddle:[.027,.119,1.19,.044],
 spic:[.006,.153,1.26,.016],cello:[.006,.112,1.28,.014],horn:[.045,.14,1.28,.042],
 harp:[.002,.377,1.324,0],piano:[.002,.51,1.46,0],lute:[.002,.179,1.04,0],
 bass:[.003,.148,1.32,.007],celesta:[.002,.466,.865,0]
}
const percuss={
 march:1.37,bongo:1.29,tambor:1.69,goblet:1.25,brass:1.28,shake:1.26,timpani:1.37
}
export function perform(s,name,n,level,length,at,pan=0){
 if(!texture||!instruments[name])return false
 const ctx=s.ctx,notes=instruments[name],drum=percuss[name]
 if((name==='pad'&&n<56)||(name==='spic'&&n<55)){
  return perform(s,name==='pad'?'viola':'cello',n,level,length,at,pan)
 }
 const [attack,release,scale,anticipate]=shape[name]||[.001,.023,drum,0]
 const row=drum?notes[n%notes.length]:notes.reduce((a,b)=>abs(a[0]-n)<abs(b[0]-n)?a:b)
 const pitch=drum?rand(.954,1.027):2**((n-row[0]+rand(-.024,.024))/12)
 let src=ctx.createBufferSource(),gain=ctx.createGain(),g=gain.gain
 src.buffer=texture;src.playbackRate.value=pitch
 let start=max(ctx.currentTime,at-anticipate)
 const full=row[2]/rate/pitch-.00025
 let len=drum?full:min(full,length+release+anticipate)
 let hold=drum?max(attack,len-.019):min(length+anticipate,len*.945)
 let peak=level*scale*row[3]
 g.setValueAtTime(.00001,start)
 g.linearRampToValueAtTime(peak,start+min(hold*.71,attack))
 g.setValueAtTime(peak,start+hold)
 g.setTargetAtTime(.00001,start+hold,(len-hold)*.208)
 g.setValueAtTime(.00001,start+len)
 src.connect(gain);s.pan(gain,s.songBus,pan)
 src.start(start,row[1]/rate);src.stop(start+len)
 return true
}
