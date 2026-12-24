import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import test from 'node:test'
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8')
const js=html.slice(html.indexOf('let CONTENT='),html.lastIndexOf('</script>'))
const core=js.slice(0,js.indexOf("$('.game-chamber').innerHTML"))
const week=js.slice(js.lastIndexOf('function week_opponent('),js.lastIndexOf('})();'))
for(const party of ['CDU','CSU','SPD'])test(party+' full campaign with weekly sessions',()=>{
 const run=`
 game=new Game(CONTENT,party,42);game.parliament=true
 const g=game, auctions=new Set()
 show=()=>checkpoint();render=()=>{};transition=fn=>consume(fn());resumeClock=()=>{};renderFrame=()=>{}
 function consume(events){s.frames=[];s.events=events;advanceForecast(events.length-1)}
 for(let i=0;i<500&&g.phase!=='END';i++){
  if(g.phase==='NEWS')g.command('ack_news')
  else if(['UPGRADE','RESULT','NEXT_CARD'].includes(g.phase))g.command('continue')
  else if(['AUCTION','BONUS_AUCTION'].includes(g.phase)){
   auctions.add(g.round)
   const amount=g.high===null?g.startingPrice:g.price+1
   if(party!=='CDU'&&amount<=g.players[0].cash&&amount<=6&&can_recruit(party,g.card))g.command('bid',{amount})
   else g.command('pass')
  }
  else if(g.phase==='BONUS_CHOICE')g.command('keep_bonus',{id:g.rare.awards[0].card.id})
  else if(g.phase==='DEPLOYMENT')g.command('deploy',{ids:g.players[0].owned.filter(c=>!is_neutral_chair(c)).slice(g.round>=5?-6:-5).map(c=>c.id)})
  else if(g.phase==='NEGOTIATION')g.command('negotiate',{id:g.negotiation.options.find(o=>!o.cost).id})
  else if(g.phase==='TACTIC_DECISION')g.command('tactical_choice',{id:g.tacticalDecision.choices[0].id})
  else if(g.phase==='CRISIS_CHECKPOINT')g.command('continue_crisis')
  else if(g.phase==='WEEK'){
   const f=g.roundRuntime,round=g.round,score=g.players.map(p=>p.score)
   start();assert.ok(active&&playing);endPlay()
   assert.deepEqual([...selected],f.ids)
   assert.equal(s.discussion.voices.length,f.ids.length)
   if(f.ids.length===6)assert.equal(s.discussion.voices[5].id,f.ids[5])
   if(round===1){
    const saved=JSON.parse(JSON.stringify(weekSave))
    assert.equal(saved.s.stage,'组内协调')
    active=false;g.weekState=saved;start();assert.ok(active&&!playing)
   }
   assert.equal(g.round,round);assert.equal(me().party,party)
   s.lead=0;s.branch=0;confirmRoom();submit();handle('begin');handle('vote')
   s.lead=0;const talks=meeting().options.filter(o=>o.name.includes('协调联合立场'));assert.equal(talks.length,2);s.branch=round%2?meeting().options.findIndex(o=>o.name.includes('协调联合立场')):0;confirmRoom();consume(assemble());consume(finish(round%2===0))
   assert.equal(s.moves.length,3);assert.ok(s.moves.every(m=>!m.speaker||f.deployedIds[1].includes(m.speaker)))
   assert.deepEqual(score,g.players.map(p=>p.score))
   assert.ok(!/undefined|NaN/.test(documentView()+plenary()+tally()))
   settleWeek();const accounts=JSON.stringify(g.players.map(p=>[p.cash,p.income,p.cashBook]));settleWeek()
   assert.equal(JSON.stringify(g.players.map(p=>[p.cash,p.income,p.cashBook])),accounts)
   for(const p of g.players){
    assert.ok(Number.isInteger(p.cash)&&p.cash>=0)
    assert.equal(p.cashBook.entries.reduce((n,e)=>n+e.amount,0),p.cash)
    assert.equal(p.cashBook.round,g.round)
    if(g.round===match_round_limit(g))assert.equal(p.cashBook.pending.length,0)
   }
   assert.equal(g.phase,'RESULT');assert.equal(g.history.length,round)
   assert.equal(g.result.week.passed,g.result.passed)
   const result=g.result.week
   assert.equal(result.decision.id,g.agenda.id)
   if(round===9){
    assert.equal(g.result.crisis.id,g.crisis.id)
    assert.equal(g.agenda.id,g.crisis.id)
    assert.equal(g.result.crisis.objectives.length,2)
    for(const i of [0,1])assert.equal(g.result.scoreBreakdown[i].crisis,g.result.crisis.scores[i])
   }else{
    assert.ok(!g.result.crisis)
    assert.ok(CONTENT.agendas.some(a=>a.id===g.agenda.id))
   }
   assert.equal(result.passed,result.yesVotes>result.noVotes)
   assert.deepEqual(result.breakdown.map(b=>b.yes+b.no+b.absent+b.abstain),[164,44,120,85,64,152,1])
   assert.equal(result.threshold,Math.floor((result.yesVotes+result.noVotes)/2)+1)
   assert.ok(result.forecast.every((n,i)=>n>=0&&n<=seats[i]))
   assert.equal(result.yesVotes+result.noVotes+result.abstentions+result.absent,630)

   for(const [side,ids] of f.deployedIds.entries()){
    if(ids.length===6){
     assert.ok(round>=5)
     assert.equal(g.result.trace.filter(x=>x.player===side&&x.cardId===ids[5]&&x.kind==='action').length,3)
    }
   }
   assert.ok(g.result.scores.every((n,i)=>Number.isFinite(n)&&Math.abs(score[i]+n-g.players[i].score)<.01))
  }else assert.fail(g.phase)
 }
 assert.equal(g.phase,'END');assert.equal(g.history.length,match_round_limit(g));assert.ok(auctions.size>=8)
 })();`
 const node={addEventListener(){},setAttribute(){},classList:{add(){},toggle(){},remove(){}},querySelector(){return this},scrollIntoView(){}}
 vm.runInNewContext(core+'\nfunction render(){};let weekSave;function save(v){weekSave=v}\n'+week+run,{party,assert,structuredClone,clearTimeout,localStorage:{getItem:()=>null},document:{body:node,documentElement:node,addEventListener(){},querySelector:()=>node}})
})
