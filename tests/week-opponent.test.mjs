import test from 'node:test'
import assert from 'node:assert/strict'
import {week_opponent} from '../web/js/week-opponent.js'
const parties=['CDU','CSU','SPD','Grüne','Linke','AfD']
const team=[
 {id:'chair',party:'Grüne',leadership:5,negotiation:1,expertise:3,oratory:1,domains:['climate']},
 {id:'whip',party:'Grüne',leadership:2,negotiation:5,expertise:2,oratory:1,domains:['social']},
 {id:'speaker',party:'Grüne',leadership:1,negotiation:1,expertise:5,oratory:5,domains:['justice']}
]
const base={stage:'meeting',team,party:'Grüne',agenda:{domain:'climate'},forecast:[85,75,52,15,34,40],parties,round:1,bill:null,gaps:null,previous:null}
const publicDraft={bill:[1,1,1,1,0,1,1,0,1,1,1,2],gaps:[false,true,false,false]}
test('the private Monday draft is inaccessible and unrelated game fields are never read',()=>{
 const input={...base,get bill(){throw Error('draft')},get gaps(){throw Error('gaps')},get player(){throw Error('player')}}
 const out=week_opponent(input)
 assert.equal(out.speaker,'chair')
 assert.equal(out.party,base.party)
 assert.deepEqual(out,week_opponent({...base,...publicDraft}))
})
test('coordination, outreach, debate assign actual deployed members by different skills',()=>{
 const previous=week_opponent(base)
 const mobilize={...base,...publicDraft,stage:'mobilize',previous}
 const second=week_opponent(mobilize)
 assert.equal(second.speaker,'whip')
 assert.equal(second.party,'SPD')
 const alternate=week_opponent({...mobilize,forecast:[85,52,75,15,34,40]})
 assert.equal(alternate.party,'CSU')
 const third=week_opponent({...mobilize,stage:'debate',previous:second})
 assert.equal(third.speaker,'speaker')
 assert.equal(third.focus,1)
 assert.match(third.label,/权限/)
})
test('every public shortfall can be challenged; pressure is bounded, no state writes',()=>{
 for(let k=0;k<4;k++){
  const input={...base,...publicDraft,stage:'debate',gaps:[0,1,2,3].map(i=>i===k)}
  const copy=structuredClone(input)
  const out=week_opponent(input)
  assert.equal(out.focus,k)
  assert.deepEqual(input,copy)
  assert.deepEqual(week_opponent(input),out)
  assert.ok(Number.isInteger(out.pressure)&&out.pressure>=0&&out.pressure<=4)
  assert.ok(team.some(c=>c.id===out.speaker))
  assert.ok(parties.includes(out.party))
 }
})
test('an empty delegation gives no invented speaker or pressure',()=>{
 for(const stage of ['meeting','mobilize','debate']){
  const out=week_opponent({...base,stage,team:[]})
  assert.equal(out.pressure,0)
  assert.equal(out.speaker,null)
 }
})
