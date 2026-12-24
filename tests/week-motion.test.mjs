import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
const src=fs.readFileSync(new URL('../web/js/week.js',import.meta.url),'utf8')
const extract=(a,b)=>src.slice(src.indexOf('function '+a+'('),src.indexOf('function '+b+'('))
test('weekly settlement calls the classic reveal once and only after rendering',()=>{
 for(const reduced of [true,false]){
  const calls=[],page={},f={ids:['a']}
  const sandbox={active:true,playing:false,reduced,game:{phase:'WEEK',roundRuntime:f,version:0,result:{},simulate(){calls.push('simulate')}},
   s:{settled:true,versions:[],moves:[]},billText:()=>'',current:()=>[],freeze(){},render(){calls.push('render')},
   selected:new Set(),document:{documentElement:{classList:{remove(){}}},body:{classList:{remove(){}}}},
   $:()=>page,round_motion_available:el=>el===page,reveal_round_settlement(){calls.push('reveal')}}
  vm.runInNewContext(extract('settleWeek','start')+';active=true;settleWeek();settleWeek()',sandbox)
  assert.deepEqual(calls,reduced?['simulate','render']:['simulate','render','reveal'])
 }
})
test('revision cue compares changed clauses without animating unchanged text',()=>{
 const pane={prepend(n){this.note=n}},sandbox={active:true,reduced:false,fields:[['A'],['B']],current:()=>[1,0],clause:(p,i)=>String(p[i]),$:()=>pane,document:{createElement:()=>({})}}
 vm.runInNewContext(extract('revisionCue','readPaper')+';revisionCue([0,0])',sandbox)
 assert.match(pane.note.innerHTML,/<del>0<\/del> → <ins>1<\/ins>/)
 assert.doesNotMatch(pane.note.innerHTML,/<b>B/)
})
