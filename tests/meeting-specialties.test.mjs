import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import test from 'node:test'
test('Monday topic leads and co-signers affect review costs, pledges and Tuesday mobilisation',()=>{
 const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8')
 const js=html.slice(html.indexOf('let CONTENT='),html.lastIndexOf('</script>'))
 const core=js.slice(0,js.indexOf("$('.game-chamber').innerHTML"))
 const week=js.slice(js.lastIndexOf('function week_opponent('),js.lastIndexOf('})();'))
 const node={addEventListener(){},querySelector(){return this}}
 const run=`
 setup();game.parliament=true
 game.roundRuntime={teams:game.players.map(p=>p.owned),power:[10,11]}
 show=()=>{};notifyLine=()=>{};transition=fn=>fn()
 game.agenda=CONTENT.agendas.find(a=>a.id==='border_question')
 const people=team()
 people.forEach((c,i)=>{c.domains=[['security'],['foreign'],['security'],['culture'],['justice']][i]})
 trait_prepare(game,0,[...selected]);me().cash=20;fresh(true);lock()
 assert.equal(s.promises.length,0)
 const initial=JSON.stringify(current()),base=s.prep
 s.lead=0
 const m=meeting()
 assert.equal(m.options[0].support.gain,4)
 assert.equal(m.options[1].support.shared,true)
 assert.equal(m.options[2].support.gain,2)
 assert.equal(m.options[3].support.gain,4)
 assert.equal(m.options.at(-1).support.gain,2)
 s.lead=3
 assert.equal(meeting().options.at(-1).support.gain,0)
 s.lead=0;s.branch=0;confirmRoom()
 assert.equal(s.prep,base+m.options[0].gain)
 assert.equal(JSON.stringify(current()),initial)
 assert.ok(s.promises.length>0)
 assert.ok(s.promises.every(p=>p.signers.every(id=>s.room.signers.includes(id))))
 assert.equal(assessment(current()).promises.length,0)
 submit();handle('begin')
 const prior=current()
 s.promises.push({signers:[people[1].id],patch:{2:1},name:'转介'})
 update({0:2,2:1},'提高核查要求')
 const idx=s.promises.length-1
 assert.match(consult(assessment(current())),/联署复核/)
 handle('renew:'+idx)
 assert.equal(current()[2],2)
 assert.equal(s.promises[idx].patch[2],2)
 assert.ok(!renewal(idx))
 undoEdit();assert.equal(current()[2],1);assert.equal(s.promises[idx].patch[2],1)
 undoEdit();s.promises.pop()
 assert.deepEqual(current(),prior)
 const fees=dossier.experts.map((_,i)=>advisePrice(i))
 assert.equal(fees.filter(f=>f===1).length,2)
 for(let i=0;i<4;i++){invite(i);invite(i)}
 assert.equal(me().cash,14)
 assert.match(consult(assessment(current())),/协助/)
 handle('vote');s.lead=0
 const tuesday=meeting()
 assert.match(tuesday.options[0].why,/互补/)
 assert.match(tuesday.options[0].why,/履约/)
 assert.ok(tuesday.options.filter(o=>o.targetParty).every(o=>o.why.includes('动员')))
 assert.ok(tuesday.options.at(-1).why.includes('专业说明'))
 assert.equal(s.mobilization,undefined)
 const old=current()
 const p=s.room.pledges[0],key=Object.keys(p.patch)[0]
 update({[key]:(old[key]+1)%3},'test')
 assert.ok(assessment(current()).promises.length)
 undoEdit()
 assert.equal(assessment(current()).promises.length,0)
 })();`
 vm.runInNewContext(core+'\nfunction render(){};function save(){}\n'+week+run,{assert,structuredClone,clearTimeout,localStorage:{getItem:()=>null},document:{body:node,documentElement:node,addEventListener(){},querySelector:()=>node}})
})
