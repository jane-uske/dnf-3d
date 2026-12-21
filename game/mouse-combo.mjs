// Real battle and input logic. All input events remain in the mock window.
import assert from 'node:assert/strict'
import {chase} from './air-case.mjs'
import {Input,Lens} from './src/lens.js'
let passed=0
const emit=(t,name,fields)=>t.dispatchEvent(Object.assign(new Event(name),fields))
for(let k=0;k<5;k++)for(const hz of [30,60,120])for(const pre of [false,true]){
 let mouse,keys,input,sent=false,jumped=false,airAt=0
 const trial=chase(k,hz,{
  noJump:true,noCast:true,noAttack:true,time:3350,
  before({b}){
   const world=new EventTarget(),root=new EventTarget(),doc=new EventTarget(),noop=()=>{}
   Object.assign(globalThis,{window:root,document:doc,innerWidth:1440,innerHeight:900})
   root.matches=()=>false
   doc.hasFocus=()=>true
   doc.body={classList:{add:noop,remove:noop}}
   const camera=new Lens({});camera.yaw=-Math.PI;camera.offset=0
   input=new Input(camera,world,cmd=>b.press(cmd),()=>true,noop,noop)
   input.mouse.auto=true;input.mouse.tick(1/hz)
   mouse=(button,buttons)=>{
    if(buttons===1||buttons===2)emit(world,'pointerdown',{pointerId:1,pointerType:'mouse',button,buttons})
    emit(world,'mousedown',{button,buttons})
    if(button===2)emit(root,'mouseup',{button})
   }
   keys=code=>{emit(root,'keydown',{code});emit(root,'keyup',{code})}
   if(pre)mouse(0,1)
  },
  step({hits},ms,ctl){
   if(!sent&&ms>=(pre?230:0)){mouse(2,pre?3:2);sent=true}
   if(!airAt&&hits.some(q=>q.m.i===0&&q.h.lift>=7))airAt=ms
   if(!jumped&&airAt&&ms>=airAt+80){
    keys('Space');if(!pre)mouse(0,1)
    jumped=true
   }
   Object.assign(ctl,input.read(1/hz))
  }
 })
 assert.equal(trial.link,3,JSON.stringify({k,hz,pre,moves:trial.moves.map(m=>m.i),launched:airAt,link:trial.link}))
 assert.equal(trial.spikes.length,1);passed++
}
console.log('PASS',passed,'actual mouse uppercut to Space and left combo, all 5 classes, 30/60/120 Hz, with and without held normal attack')
