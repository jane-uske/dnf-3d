// Exercise a real guide download and the release's native import picker.
// Game state is read only for assertions. Input goes through player controls.
import {openRelease} from './local-session.mjs'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const root=process.env.GRAN_PROOF||'../proof/gran',tag=process.env.TAKE||'training'
const page=process.env.GUIDE||path.join(root,'格兰之森-回放与开玩.html')
const html=process.env.BUILD||'dist/归风战记.html'
const fileHash=async p=>{const h=createHash('sha256');for await(const f of fs.createReadStream(p))h.update(f);return h.digest('hex')}
const htmlSHA256=await fileHash(html)
const {p,errors,urls,read,folder,finish}=await openRelease(html,{width:1280,height:720,tag,record:true})
const report={jobs:[],imports:[],actions:[],defeats:0},events=[],shots=[]
const state=async()=>read(function(){
 return {job:this.p?.job,lv:this.p?.lv,page:this.page,panel:this.modal,act:this.a?.act?.i,combo:this.b?.combo,hit:this.a?.act?.hit,auto:this.input.mouse.auto,
   camera:this.lens.steer,side:this.lens.side,practice:this.c?.match?.id,gran:this.c?.run?.gran,skills:this.p?.skill,cd:this.a?.cd}
})
const wait=t=>p.waitForTimeout(t)
const key=k=>p.keyboard.press(k)
const click=async k=>{const el=p.locator('[data-do="'+k+'"]').first();await el.click({timeout:5900})}
const mark=async(id,snapshot=false)=>{
 const a=await state()
 events.push({id,time:Date.now()/1000,...a})
 console.log(id,[a.job,a.lv,a.panel,a.act,a.combo,a.gran,a.practice])
 if(snapshot){shots.push(id);await p.screenshot({path:path.join(folder,id+'.png')})}
 return a
}
const turn=async(px,t,dy=0)=>{
 const steps=Math.ceil(t/29)
 await p.mouse.move(318,389)
 await p.mouse.down({button:'right'})
 for(let i=0;i<=steps;i++){
  const u=(1-Math.cos(Math.PI*i/steps))*.5
  await p.mouse.move(318+u*px,389+u*dy)
  await wait(t/steps)
 }
 await p.mouse.up({button:'right'})
}
async function importSave(data,slot){
 const ask=p.waitForEvent('filechooser',{timeout:8000})
 await click('import:'+slot)
 await (await ask).setFiles(data)
 await p.waitForSelector('[data-do="export:'+slot+'"]',{timeout:5300})
 const saved=JSON.parse(data.buffer).file
 report.imports.push({name:data.name,hash:createHash('sha256').update(data.buffer).digest('hex'),job:saved.job,lv:saved.lv,slot})
 await wait(520)
 await click('slot:'+slot)
 await p.waitForSelector('#id-box .id-card')
 await wait(1375)
 const a=await mark('slot'+slot,true)
 assert(a.job===saved.job&&a.lv===saved.lv&&!a.side)
 return a
}
async function enterYard(){
 await key('Escape');await wait(462);await click('window:gym');await wait(489);await click('drill:5');await wait(1950)
 assert.equal((await state()).practice,5)
}
async function cast(j,k,i,duration){
 const name=j+'-'+k
 const ready=await state()
 await key(k)
 let ok=false
 await wait(92)
 for(let attempt=0;attempt<4;attempt++){
  const a=await state()
  if(a.act===i){ok=true;break}
  if(attempt===1)await key(k)
  await wait(73)
 }
 await mark(name)
 report.actions.push({key:k,job:j,act:i,success:ok})
 if(!ok)console.warn('Did not see move',name,ready)
 await wait(duration)
}
async function study(j){
 const initial=await state()
 if(initial.auto)await key('F4')
 await enterYard()
 const walk=async(k,t)=>{await p.keyboard.down(k);await wait(t);await p.keyboard.up(k)}
 await walk('s',612);await walk('w',177);await wait(834)
 await p.mouse.move(378,284)
 await p.mouse.wheel(0,-122);await wait(198);await p.mouse.wheel(0,-122);await wait(457)
 await mark(j+'-back',true)
 await turn(576,2001,-41);await wait(449)
 await mark(j+'-front',true);await wait(1150)
 await p.mouse.wheel(0,121);await wait(191);await p.mouse.wheel(0,121);await wait(208)
 await key('Home');await wait(652)
 await key('Escape');await wait(550);await click('drill:5');await wait(1915)
 await p.mouse.wheel(0,-120);await wait(256)
 await turn(j===1?145:-147,824,-11);await wait(315)
 await mark(j+'-ready',true)
 await p.keyboard.down('x');await wait(102)
 const cut=await mark(j+'-x')
 assert.equal(cut.act,-1)
 await wait(951);await p.keyboard.up('x');await wait(802)
 await mark(j+'-combo',true)
 await cast(j,'q',2,1163)
 await cast(j,'z',0,719)
 await cast(j,'e',1,1698)
 await wait(188)
 await cast(j,'r',3,1533)
 await cast(j,'t',4,2188)
 await wait(302)
 await cast(j,'g',5,673)
 await mark(j+'-special',true)
 await wait(2604)
 await mark(j+'-end',true)
 report.jobs.push(j)
 await key('Escape');await wait(531);await click('home');await wait(867)
 if(initial.auto)await key('F4')
}
const slots=async()=>{
 await key('Escape');await wait(532);await click('title');await wait(597);await click('login');await wait(756)
}
let success=false
try{
 const info=await p.context().newPage()
 await info.goto(pathToFileURL(page).href)
 const values=[]
 for(const index of [17,18,4]){
  await info.selectOption('#saveList',String(index))
  const item=info.waitForEvent('download',{timeout:7000});await info.click('#give')
  const d=await item,buffer=fs.readFileSync(await d.path())
  assert.equal(JSON.parse(buffer).format,'WINDWARD')
  values.push({name:d.suggestedFilename(),mimeType:'application/json',buffer})
 }
 await info.close()
 await p.bringToFront()
 await click('playTheme');await wait(980)
 await click('login');await wait(782)
 await importSave(values[0],0)
 await study(1)
 await slots()
 await importSave(values[1],1)
 await study(2)
 await slots()
 const boss=await importSave(values[2],2)
 assert.equal(boss.gran,2)
 await p.locator('#boss-bar').filter({hasText:'落雷凯诺'}).waitFor({timeout:6100})
 await wait(1056)
 await key('q');await wait(560);await mark('kain',true)
 await wait(1623)
 assert.equal(report.actions.length,12)
 assert(report.actions.every(q=>q.success))
 assert.deepEqual(report.jobs,[1,2])
 assert.deepEqual(errors,[]);assert.deepEqual(urls,[])
 success=true
 console.log('PASS direct downloads, three slot imports, two jobs, 12 casts, Kain encounter')
}catch(e){
 console.error(e.stack?.slice(0,720))
 await mark('failure',true).catch(()=>{})
 process.exitCode=1
}finally{
 fs.writeFileSync(path.join(folder,'journey.json'),JSON.stringify({htmlSHA256,success,events,shots,report,errors,urls},null,2))
 await finish()
}
