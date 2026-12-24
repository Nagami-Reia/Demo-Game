import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import test from 'node:test'
import {issuePlan} from '../web/js/agenda-week.js'
import {policy_outcome} from '../web/js/policy.js'
const read=name=>JSON.parse(fs.readFileSync(new URL('../data/'+name+'.json',import.meta.url)))
const normal=read('agendas'),boss=read('crises')
const issues=[...normal,...boss]
test('the six finale dossiers remain separate from the 31 standard topics',()=>{
 assert.equal(normal.length,31)
 assert.equal(boss.length,6)
 assert.ok(boss.every(c=>!normal.some(a=>a.id===c.id)&&c.objectives.length===2))
})
test('all agendas and crises have distinct operative decisions and reachable linked reviews',()=>{
 assert.equal(issues.length,37)
 const unique=new Set()
 for(const a of issues){
  const d=issuePlan(a)
  unique.add(d.subjects.join('|'))
  assert.equal(d.fields.length,12)
  for(const row of d.fields)assert.equal(row.length,4,a.id)
  const p=Array(12).fill(2)
  assert.ok(d.checks(p).every(x=>!Object.keys(x).length),a.id)
  p[0]=1;p[d.required]=1
  assert.equal(d.checks(p)[d.required][d.required],2,a.id)
  p[d.trigger]=0
  assert.equal(d.checks(p)[d.required][d.required],undefined,a.id)
  for(let i=0;i<4;i++){
   const q=Array(12).fill(0)
   Object.assign(q,d.experts[i][3](q))
   assert.deepEqual(d.checks(q)[i],{},a.id)
  }
 }
 assert.equal(unique.size,37)
})
test('the negotiated policy follows the adopted scope and questions cannot enact a policy',()=>{
 for(const agenda of issues){
  const choices=Array(12).fill(1)
  const game={agenda,players:[{party:'CDU'},{party:'SPD'}],data:{platforms:read('policy-platforms')},roundRuntime:{weekResult:{passed:true,decision:{id:agenda.id,choices}}}}
  choices[0]=0
  const lo=policy_outcome(game,[10,10],[]).value
  choices[0]=2
  const hi=policy_outcome(game,[10,10],[]).value
  if(agenda.procedure==='question'){assert.equal(lo,null);assert.equal(hi,null)}
  else assert.notEqual(lo,hi,agenda.id)
 }
})
test('bundled weekly flow, every topic, no railway finance leakage or non-fiscal investment dependence',()=>{
 const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8')
 const js=html.slice(html.indexOf('let CONTENT='),html.lastIndexOf('</script>'))
 const core=js.slice(0,js.indexOf("$('.game-chamber').innerHTML"))
 const week=js.slice(js.lastIndexOf('function week_opponent('),js.lastIndexOf('})();'))
 const node={addEventListener(){},querySelector(){return this}}
 const run=`
 setup();game.parliament=true
 game.roundRuntime={teams:game.players.map(p=>p.owned),power:[10,11]}
 show=()=>{};notifyLine=()=>{};transition=fn=>fn()
 for(const a of [...CONTENT.agendas,...CONTENT.crises.map(crisis_agenda)]){
  game.agenda=a;me().cash=30;trait_prepare(game,0,[...selected]);fresh(true);lock()
  s.lead=0;s.branch=0;confirmRoom()
  update({[plan.trigger]:2,[plan.required]:0},'branch')
  submit();handle('begin')
  assert.ok(consult(assessment(current())).includes(plan.reason),a.id)
  for(let k=0;k<4;k++){
   invite(k);decide(k,true)
   assert.ok(documentView()&&!documentView().includes('undefined'),a.id)
  }
  const before=JSON.stringify(assessment(current())),prior=pl.CDU.positions.investment
  if(a.policy.axis!=='investment'){
   const desk=oppositionStart(opposition());observePublic(desk,{published:current()})
   pl.CDU.positions.investment=99
   const other=oppositionStart(opposition());observePublic(other,{published:current()})
   assert.deepEqual(desk,other,a.id)
   assert.equal(before,JSON.stringify(assessment(current())),a.id)
   pl.CDU.positions.investment=prior
  }
  handle('vote');s.lead=0;s.branch=0;confirmRoom()
  const debateEvents=assemble()
  finish(true)
  const output=JSON.stringify([fields,s.moves,s.discussion,debateEvents,plenary(),goals(assessment(current()),true),billArticle(current())])
  assert.doesNotMatch(output,/汉堡枢纽|有限试点|全国实施|施工窗口|通勤保障|亿欧元|超支两成|undefined|NaN/,a.id)
  assert.equal(s.result.yesVotes+s.result.noVotes+s.result.abstentions+s.result.absent,630)
  if(plan.q)assert.doesNotMatch(output,/议案通过|阻止议案|修正动议|项目预算/,a.id)
  assert.ok(s.result.points.every(Number.isFinite))
 }
 })();`
 vm.runInNewContext(core+'\nfunction render(){};function save(){}\n'+week+run,{assert,structuredClone,clearTimeout,localStorage:{getItem:()=>null},document:{body:node,documentElement:node,addEventListener(){},querySelector:()=>node}})
})
