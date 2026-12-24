import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import test from 'node:test'
test('Special alliance tiers link both meetings, excluding reserves and external contacts',()=>{
 const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8')
 const js=html.slice(html.indexOf('let CONTENT='),html.lastIndexOf('</script>'))
 const core=js.slice(0,js.indexOf("$('.game-chamber').innerHTML"))
 const week=js.slice(js.lastIndexOf('function week_opponent('),js.lastIndexOf('})();'))
 const node={addEventListener(){},querySelector(){return this}}
 const run=`
 for(const count of [1,2,3,4]){
 setup();game.parliament=true
 game.roundRuntime={teams:game.players.map(p=>p.owned),power:[10,11]}
 show=()=>{};notifyLine=()=>{};transition=fn=>fn()
 game.agenda=CONTENT.agendas.find(a=>a.id==='border_question')
 const people=team()
 const order=[0,2,3,4,1]
 people.forEach((c,i)=>c.party=['CDU','CDU','SPD','CSU','Grüne'][i])
 const ids=order.slice(0,count).map(i=>people[i].id)
 const external=me().owned.at(-1).id
 me().networkContacts=[external]
 me().owned=me().owned.filter(c=>c.id!==external)
 game.data={...game.data,allianceTags:[...ids,external].map(id=>({id,tags:['foresight','organizational_majority']}))}
 trait_prepare(game,0,[...selected]);fresh(true);lock()
 s.lead=0;s.branch=0
 const actor=people[0],initial=actor.voteWhip
 assert.ok(Number.isInteger(initial))
 actor.voteWhip=2
 const low=meeting().options.at(-1).whip.CDU
 actor.voteWhip=8
 assert.equal(meeting().options.at(-1).whip.CDU-low,4)
 actor.voteWhip=initial
 function lift(c,key,get){
  const old=c[key]
  c[key]=5
  const base=get()
  c[key]=8
  const diff=get()-base
  c[key]=old
  return diff
 }
 assert.equal(lift(actor,'chairing',()=>meeting().options.at(-1).gain),2)
 assert.equal(lift(people[1],'organizing',()=>meeting().options[0].gain),2)
 assert.equal(lift(actor,'outreach',()=>meeting().options[0].gain),0)
 assert.equal(lift(actor,'outreach',()=>meeting().options[1].gain),2)
 for(const specialist of CONTENT.roster.filter(c=>c.meetingFocus)){
  const savedAgenda=game.agenda
  const field=specialist.meetingFocus.skill
  assert.ok(CONTENT.agendas.some(a=>{
   game.agenda=a
   return meetingRating(specialist,field,specialist.meetingFocus.partners?.[0])>specialist[field]
  }),specialist.id)
  game.agenda=savedAgenda
 }
 const wegge=CONTENT.roster.find(c=>c.id==='Wegge')
 assert.equal(meetingRating(wegge,'outreach','CDU'),10)
 assert.equal(meetingRating(wegge,'outreach','AfD'),8)
 assert.equal(meetingRating(wegge,'outreach'),8)
 const agenda=game.agenda
 game.agenda=CONTENT.agendas.find(a=>a.id==='pensions')
 assert.equal(meetingRating(wegge,'outreach','CDU'),8)
 game.agenda=agenda
 const o=meeting().options[0]
 assert.equal(o.organized?.length||0,count-1)
 assert.equal(o.signers.length,2)
 assert.equal(meeting().options.at(-1).organized,undefined)
 confirmRoom()
 assert.equal(s.room.stance[people[2].id],count===1?'观望':'支持')
 const before=JSON.stringify([s,me().cash,game.seed])
 const html=foresightReview()
 assert.equal(html.includes('风险'),count>=2)
 assert.equal(html.includes('未兑现'),count>=3)
 assert.equal(html.includes('支持'),count>=4)
 assert.ok(documentView().includes(html))
 assert.equal(JSON.stringify([s,me().cash,game.seed]),before)
 submit();handle('begin')
 assert.equal(consult(assessment(current())).includes('远见'),count>=2)
 handle('vote');s.lead=0
 const selfBoost=()=>meeting().options.find(o=>o.name.includes('亲自召集')).boosts.CDU
 actor.voteWhip=2
 const base=selfBoost()
 actor.voteWhip=8
 assert.equal(selfBoost()-base,4)
 actor.voteWhip=initial
 assert.equal(lift(actor,'organizing',selfBoost),4)
 assert.equal(lift(actor,'persuasion',selfBoost),0)
 assert.equal(lift(actor,'persuasion',()=>meeting().options.find(o=>o.swingTarget).boosts.CDU),4)
 assert.equal(lift(actor,'outreach',()=>meeting().options.find(o=>o.targetParty==='SPD').boosts.SPD),2)
 const split={swingTarget:'CDU',swingReach:12}
 assert.ok(mobilizationShift(7,split,'CDU')>mobilizationShift(7))
 assert.equal(mobilizationShift(7,split,'SPD'),mobilizationShift(7))
 assert.equal(mobilizationShift(0,split,'CDU'),0)
 assert.equal(mobilizationShift(-2,split,'CDU'),mobilizationShift(-2))
 const opts=meeting().options
 const idx=opts.findIndex(x=>x.name.includes('分头动员'))
 assert.equal(idx>=0,count>=2)
 if(idx>=0){
  assert.equal(Object.keys(opts[idx].boosts).length,count)
  s.branch=idx;confirmRoom()
  assert.ok(s.ballot&&s.mobilization.record.includes('分头动员'))
 }
 }
 })();`
 vm.runInNewContext(core+'\nfunction render(){};function save(){}\n'+week+run,{assert,structuredClone,clearTimeout,localStorage:{getItem:()=>null},document:{body:node,documentElement:node,addEventListener(){},querySelector:()=>node}})
})

test('All 630 individual cards have vote whipping ratings',()=>{
 const cards=JSON.parse(fs.readFileSync(new URL('../data/roster.json',import.meta.url)))
 assert.equal(cards.length,630)
 assert.ok(cards.every(c=>Number.isInteger(c.voteWhip)&&c.voteWhip>=0&&c.voteWhip<=10))
})

test('Meeting roles support specialists across tiers without requiring monotonic tier averages',async()=>{
 const {meetingModifier}=await import('../web/js/week-opponent.js')
 const cards=JSON.parse(fs.readFileSync(new URL('../data/roster.json',import.meta.url)))
 const skills=['chairing','organizing','persuasion','outreach','voteWhip']
 const curve=Array.from({length:11},(_,i)=>meetingModifier(i))
 assert.equal(curve[5],0)
 assert.equal(meetingModifier(undefined),0)
 assert.ok(curve.every((v,i)=>!i||v>curve[i-1]))
 assert.ok(curve[10]-curve[8]>curve[7]-curve[5])
 for(const tier of [1,2,3,4,5]){
  const rows=cards.filter(c=>c.tier===tier)
  assert.ok(rows.every(c=>skills.every(k=>Number.isInteger(c[k])&&c[k]>=0&&c[k]<=10)))
  assert.ok(new Set(rows.map(c=>skills.map(k=>c[k]).join(','))).size>1)
 }
 for(const k of skills)assert.ok(Math.max(...cards.filter(c=>c.tier<=2).map(c=>c[k]))>Math.min(...cards.filter(c=>c.tier>=4).map(c=>c[k])))
 for(const c of cards.filter(c=>c.meetingFocus))assert.ok(c.domains.includes(c.meetingFocus.domain))
})
