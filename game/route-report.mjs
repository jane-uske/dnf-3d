import fs from 'node:fs'
import assert from 'node:assert/strict'
import {classes} from './src/book.js'
import {gates} from './src/valley.js'
const pct=v=>(v*100).toFixed(1)+'%'
const qt=(a,f)=>a.sort((x,y)=>x-y)[Math.floor((a.length-1)*f)]
const rate=(set,idx)=>set.filter(r=>r[14][idx]).length
export function analyse(dir){
 const root='../testing/'+dir+'/'
 const {file:p}=JSON.parse(fs.readFileSync(root+'complete.json'))
 const {columns,moves,trail}=JSON.parse(fs.readFileSync(root+'profile.json'))
 assert(columns[14]==='bossView'&&trail.every(r=>r.length===columns.length))
 const result=fs.readFileSync(root+'outcome.txt','utf8')
 const record=JSON.parse(result.match(/Boss frame measurements (.*)/)[1])
 const L=result.match(/PASS keyboard (\d+) wall seconds, (\d+) simulation seconds (\d+) kills (\d+) deaths (\d+) peak/)
 assert.equal(+L[3],p.kills)
 const hits=trail.filter(r=>r[14]),wind=hits.filter(r=>r[14][2])
 assert.equal(hits.length,record.total)
 assert.equal(wind.length,record.wind)
 assert.equal(rate(hits,0),record.bossOut)
 assert.equal(rate(hits,1),record.heroOut)
 const rows=new Map()
 for(const q of trail){
  const id=q[4]
  const s=rows.get(id)||[]
  s.push(q)
  rows.set(id,s)
 }
 const cl=classes[p.k]
 const table=[...rows].map(([id,s])=>{
  const boss=s.filter(r=>r[14])
  const act=boss.filter(r=>r[14][2])
  const fps=s.map(r=>r[7])
  return '| '+[id===-1?'野外与村镇':gates[id].name,s[0][6]===s.at(-1)[6]?s[0][6]:s[0][6]+'–'+s.at(-1)[6],s.length,qt(fps,.05)+' / '+qt(fps,.5),pct(Math.min(...s.map(r=>r[12]))),Math.max(...s.map(r=>r[13])),boss.length||'—',boss.length?rate(boss,0)+' / '+rate(boss,1)+' / '+rate(boss,3):'—',act.length?rate(act,0)+' / '+act.length:'—'].join(' | ')+' |'
 }).join('\n')
 const swings=moves[-2]||0
 const rushes=fs.existsSync(root+'pursuits.json')?JSON.parse(fs.readFileSync(root+'pursuits.json')):null
 const charges=rushes?'记录到 '+rushes.length+' 次冲刺接普攻输入，其中 '+rushes.filter(q=>q.used).length+' 次采到冲刺攻击动作，'+rushes.filter(q=>q.hit).length+' 次采到命中。':''
 return '### '+cl.name+' · '+cl.jobs[p.job-1][0]+'（'+dir+'）\n\n'+
  '键盘实跑 '+Math.floor(+L[1]/60)+' 分 '+(+L[1]%60)+' 秒，击败 '+p.kills+' 名敌人，最高 '+p.peak+' 连击，阵亡 '+p.deaths+' 次。共 '+trail.length+' 次取样，横版 '+trail.filter(r=>r[9]).length+' 次。观察到 '+swings+' 段投技动作。'+charges+
  '首领蓄力期间 '+wind.length+' 次取样，首领头部越界 '+rate(wind,0)+' 次。\n\n'+
  '| 区域 | 等级 | 采样数 | 帧率 P5 / 中位 | 最低血量 | 连击 | 首领样本 | 头 / 主角 / 脚越界 | 蓄力越界 / 采样 |\n|---|---|---:|---:|---:|---:|---:|---:|---:|\n'+
  table+'\n'
}
export function firstSteps(){
 const records=k=>JSON.parse(fs.readFileSync('../testing/'+k+'/intro.json'))
 const rows=classes.map((cl,k)=>{
  const stem=k?'light'+k+'x'+(k-1):'rookieB',full=k?'river'+k+'rush'+(k-1):'riverrunA'
  const p=records(stem),s=records(full)
  assert(p.k===k&&p.basic&&!p.consumables&&!p.evade&&p.cleared)
  assert(s.k===k&&!s.basic&&!s.consumables&&s.evade&&s.cleared)
  const attacks=JSON.parse(fs.readFileSync('../testing/'+full+'/pursuits.json'))
  return '| '+[cl.name,stem+' / '+full,p.deaths+' / '+s.deaths,pct(p.health)+' / '+pct(s.health),p.fight.toFixed(1)+' / '+s.fight.toFixed(1),s.peak,attacks.filter(r=>r.hit).length].join(' | ')+' |'
 })
 return [
  '## 从一级到苔铃林场',
  '五个职业各建号两次。两次都不使用消耗品，沿路线换装，实际按键，清场后升至四级。成对的列从左到右分别为「仅普攻，不闪避」和「技能、投技与闪避可用」。后者会在合适距离尝试冲刺攻击。测试脚本会快速处理对话和升级提示。两组记录来自开发过程的不同构建，掉落和敌人行为也有随机性，不能单凭这些数值判断两种打法的收益。',
  '| 职业 | 记录 | 阵亡次数 | 地下城最低生命 | 交战秒数 | 连招路线最高连击 | 观测到冲刺攻击命中 |\n|---|---|---:|---:|---:|---:|---:|\n'+rows.join('\n'),
  '最低生命会计入倒地。交战秒数为地下城内敌人活跃的采样时间。连击和冲刺次数覆盖从出发到首次通关。每次命中计一个动作。原始数据为 testing 下各目录的 intro.json 和 pursuits.json。'
 ].join('\n\n')+'\n\n'
}
export function overview(paths){
 if(!paths.length)return ''
 return '## 背后视角追踪\n\n'+
  '以下路线从晴空阁建号出发，收取邮件，写信给未来的自己，再从村口开始逐段打通主线。'+
  '自动化每隔约 0.1 秒读取一次游戏状态，过场、对话与菜单会有采样间断。帧率来自测试机上 Chrome 的游戏帧率计，P5 是第 5 百分位数，不能推断其他设备表现。连击列是采样峰值，完整结算见各段说明。\n\n'+
  '首领样本取仇恨生效、双方相距 14 米以内的时段。在实际投影中测首领头部、主角躯干和首领脚下地面，以避开技能栏和上方首领界面。越界统计不代表一整次战斗失败，也不能排除遮挡和两次采样之间的瞬间出画。详见工程内 testing 下的 profile.json、outcome.txt，以及 trek.mjs 的取样条件。\n\n'+
  paths.map(analyse).join('\n')+'\n'
}
if(/route-report\.mjs$/.test(process.argv[1]))console.log(overview(process.argv.slice(2)))

