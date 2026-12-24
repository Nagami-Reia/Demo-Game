import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import test from 'node:test'
test('meeting choices change preparation and mobilisation without editing the bill',()=>{
 const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8')
 const js=html.slice(html.indexOf('let CONTENT='),html.lastIndexOf('</script>'))
 new vm.Script(js)
 const core=js.slice(0,js.indexOf("$('.game-chamber').innerHTML"))
 const week=js.slice(js.lastIndexOf('function week_opponent('),js.lastIndexOf('})();'))
 const node={querySelector(){return this},scrollIntoView(){}}
 const run=`
 function checkPlayback(events){
  s.events=events;s.frames=[];playing=true
  const size=s.track.length
  const deskSize=oppositionDesk.rows.length
  if(s.phase===1&&s.scene===2)advanceForecast(events.length-1)

  for(let i=0;i<events.length;i++){
   cursor=i;advanceForecast(i);assert.equal(s.frames[i],size+i)
   if(s.phase!==1||s.scene!==2)assert.equal(s.track.length,size+i+1)
   const html=tally()
   assert.ok(!/NaN|undefined|Infinity/.test(html))
   assert.equal(html.split('<polyline').length,8)
   assert.ok(html.includes('value="'+(i+1)+'"'))
   assert.equal(tally(),html)
  }
  advanceForecast(events.length-1)
  assert.equal(s.track.length,size+events.length)
  assert.equal(s.nodes.length,s.track.length)
  const saved=s.track.length
  const deskEnd=oppositionDesk.rows.length
  if(s.phase===1)assert.equal(deskEnd,deskSize)
  for(let i=0;i<events.length;i++){
   cursor=i;advanceForecast(i)
   const visible=tally()
   assert.equal(s.track.length,saved)
   assert.equal(oppositionDesk.rows.length,deskEnd)
   assert.equal(visible.split('<circle ').length-1,(size+i+1)*7)
   if(s.settled&&i===0)assert.ok(!visible.includes('最终赞成票')&&!visible.includes('实际偏差'))
  }
  cursor=0
  assert.ok(!tally().includes('point:'+saved+'"'))
  cursor=events.length-1
  playing=false
  assert.ok(s.track.every(r=>r.length===7&&r.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=seats[i])))
 }
 notifyLine=()=>{};show=()=>{};transition=fn=>checkPlayback(fn())
 assert.equal(speechText('发言。'),'"发言。"')
 assert.equal(speechText('"发言。"'),'"发言。"')
 assert.equal(speechText('……继续。'),'"……继续。"')
 for(let scenario=0;scenario<3;scenario++)for(const ids of [dossier.pool.slice(0,1),dossier.pool.slice(0,5),dossier.pool.slice(5),['Merz','Linnemann']]){
  fresh();s.scene=scenario;selected=new Set(ids);const meetingEvents=lock();checkPlayback(meetingEvents)
  assert.equal(meetingEvents[0][1],remark(ids[0]))
  ids.slice(1).forEach((id,i)=>assert.equal(meetingEvents[i+1][1],speechLine(id,meetingScenes[scenario]+'_reply')))
  assert.equal(session().lines.length,10)
  for(const id of dossier.pool)assert.ok(remark(id)&&!remark(id).startsWith('"'))
  for(const c of team())assert.ok(!/NaN|Infinity/.test(likeness(c)))
  const initial=JSON.stringify(s.versions),base=s.prep
  const roomSize=s.track.length
  const markup=tally()
  oppositionDesk.rows.at(-1).fill(98)
  assert.equal(tally(),markup)
  assert.ok(!markup.includes('oppositionDesk'))
  confirmRoom();submit();assert.equal(s.phase,1)
  for(const id of ids){handle('lead:'+ids.indexOf(id));handle('branch:0');assert.ok(meeting().options.length)}
  assert.equal(s.prep,base)
  handle('confirmRoom');assert.ok(s.prep>base)
  assert.equal(s.track.length,roomSize+1)
  assert.equal(JSON.stringify(s.versions),initial)
  const privateSize=oppositionDesk.rows.length
  const oldRow=s.track.at(-1)
  handle('set:2:1');assert.equal(s.track.length,roomSize+2)
  assert.notDeepEqual(s.track.at(-1),oldRow)
  handle('undo');assert.deepEqual(s.track.at(-1),oldRow)
  assert.equal(oppositionDesk.rows.length,privateSize)
  const afterUndo=JSON.stringify(s.versions),beforeSubmit=s.track.length
  submit();handle('begin');handle('invite:0');handle('reject:0')
  assert.equal(s.track.length,beforeSubmit+4)
  assert.equal(oppositionDesk.rows.length,privateSize+1)
  handle('vote');handle('lead:0');handle('branch:0');handle('backConsult')
  assert.equal(s.stage,'咨询与修订');assert.ok(!s.ballot)
  handle('vote');handle('lead:0')
  const before=assessment(current())
  for(const [i,o] of meeting().options.entries()){handle('branch:'+i);assert.ok(effects(o).includes('票'))}
  handle('branch:0');handle('confirmRoom')
  assert.ok(s.ballot.votes.some((v,i)=>v.value>before.votes[i].value))
  assert.equal(JSON.stringify(s.versions),afterUndo)
  assert.deepEqual(s.track.at(-1),counts(s.ballot))
  const speeches=assemble()
  assert.equal(speeches[0][2],s.challenge.speaker)
  assert.equal(speeches[2][2],s.challenge.speaker)
  assert.ok(!speeches[2][1].includes('有效咨询'))
  assert.ok(!speeches[2][1].includes('准备 '+s.ballot.prep+' / '))
  const voices=dossier.pool.map(id=>floorSpeech(id,current()))
  assert.ok(voices.every(text=>text.startsWith('提案范围：')))
  const gameBeforeDialogue=JSON.stringify(game),weekBeforeDialogue=JSON.stringify(s)
  for(const id of dossier.pool)for(let k=0;k<4;k++)for(const ready of [true,false]){
   const reply=floorReply(id,current(),k,ready)
   assert.ok(!/undefined|NaN/.test(reply))
   assert.equal(reply.includes('准备材料不足'),!ready)
  }
  assert.equal(JSON.stringify(game),gameBeforeDialogue)
  assert.equal(JSON.stringify(s),weekBeforeDialogue)
  checkPlayback(speeches)
  assert.ok(s.frames.some(j=>sum(s.track[j])<sum(s.track[j-1])))
  assert.ok(s.frames.some(j=>sum(s.track[j])>sum(s.track[j-1])))
  assert.notDeepEqual(s.track.at(-1),oppositionDesk.rows.at(-1))
  if(scenario===2)s.challenge.fix={0:current()[0]}
  const seed=game.seed
  checkPlayback(finish(scenario!==0));
  if(scenario===2)assert.equal(s.answer,'维持')
  assert.equal(s.result.expected,sum(s.result.forecast))
  assert.deepEqual(s.track[s.frames[0]],s.result.forecast)
  assert.ok(tally().includes('实际偏差'))
  assert.ok(plenary().includes('四阶段立场变化'))
  assert.deepEqual(floorModel(current(),true).partyVotes,s.result.partyVotes)
  assert.deepEqual(floorModel(current()).partyVotes,s.result.forecast)
  assert.equal(game.seed,seed)
  for(const [j,states] of s.result.stages.entries()){
   assert.equal(states.length,4)
   for(const row of states){
    assert.equal(row.length,5);assert.equal(sum(row),seats[j])
    assert.ok(row.every(n=>n>=0&&Number.isInteger(n)))
   }
  }
  assert.ok(s.settled)
  assert.equal(s.events[0][1],billText(current()))
  assert.ok(documentView().includes(billText(current())))
  assert.ok(!documentView().includes('条款摘要'))
  for(let k=0;k<12;k++){
   const texts=[0,1,2].map(v=>billText(Object.assign([...current()],{[k]:v})))
   assert.equal(new Set(texts).size,3)
   assert.ok(texts.every(x=>!x.includes('undefined')))
  }
  assert.equal(sum(s.track.at(-1)),s.result.yesVotes)
  assert.ok(tally().includes('>'+s.result.yesVotes+'<'))
  assert.equal(s.result.yesVotes+s.result.noVotes+s.result.abstentions+s.result.absent,630)
  assert.equal(s.result.passed,s.result.yesVotes>s.result.noVotes)
  assert.equal(s.result.breakdown[6].party,'SSW')
 }
 function example(n,rule,abstain=0,absent=0){
  return countBallots(seats.map(size=>{
   const yes=Math.min(size,n);n-=yes
   const a=Math.min(size-yes,abstain);abstain-=a
   const b=Math.min(size-yes-a,absent);absent-=b
   return {yes,no:size-yes-a-b,absent:b,abstain:a}
  }),rule)
 }
 assert.equal(example(315,'simple').passed,false)
 assert.equal(example(315,'simple',1).passed,true)
 assert.equal(example(315,'simple',0,1).passed,true)
 assert.equal(example(315,'absolute',10).passed,false)
 assert.equal(example(316,'absolute').passed,true)
 assert.equal(example(419,'twoThirds',20).passed,false)
 assert.equal(example(420,'twoThirds').passed,true)
 assert.equal(example(328,'simple').passed,true)
 assert.equal(example(0,'simple',630).passed,false)
 })();`
 vm.runInNewContext(core+week+run,{assert,structuredClone,localStorage:{getItem:()=>null},document:{addEventListener(){},querySelector:()=>node},matchMedia:()=>({matches:true})})
})
