import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Game} from '../web/js/controller.js';
import {Sandbox} from '../web/js/sandbox.js';
import {faction_action,faction_burst_lead,faction_training_bonus,faction_status,faction_settle,faction_recruit_refund,faction_poll_change,faction_fund,faction_invest,faction_negotiation_fee} from '../web/js/factions.js';
import {prepare_negotiation,resolve_negotiation} from '../web/js/negotiation-phase.js';
import {strings} from '../web/js/i18n.js';

const agenda={domain:'social',procedure:'law',discipline:{controversy:.8}};
const member=(id,party,tier=2,domains=['social'])=>({id,party,tier,domains});
const fake=(party,other='AfD')=>({players:[{party,cash:12,score:0},{party:other,cash:12,score:1}],round:2,agenda,log(){},random(){return .8;}});
const row=(c,action,details={})=>({kind:'action',player:0,cardId:c.id,party:c.party,action,success:true,...details});
const strength=(g,team,action,topic=g.agenda,stage=1)=>faction_action(g,0,team,team[0],topic,action,stage,1,[],false).power;

test('CDU grows only through successful qualifying work by distinct members and is capped',()=>{
 const g=fake('CDU'),a=member('a','CDU'),b=member('b','SPD'),team=[a,b];
 assert.equal(strength(g,team,'coordinate'),0);
 faction_settle(g,0,team,[row(a,'coordinate'),row(b,'negotiate',{success:false})],[]);
 assert.equal(faction_status(g.players[0]).value,0);
 const route={active:true,members:['a']};
 for(let n=1;n<=5;n++){
  faction_settle(g,0,team,[row(a,'coordinate'),row(a,'coordinate'),row(b,'negotiate')],[route]);
  assert.equal(faction_status(g.players[0]).value,Math.min(8,n*2));
 }
 assert(strength(g,team,'amend')>0);
});

test('CSU subsidies do not compound, investments queue a regional offer, and refunds exclude paired auctions',()=>{
 const g=fake('CSU'),p=g.players[0],card=member('a','CSU',1,['economy']);
 Object.assign(g,{phase:'UPGRADE',level:1,used:[],data:{roster:[card]}});
 faction_fund(g);assert.equal(p.cash,14);
 p.cash=25;faction_fund(g);assert.equal(p.cash,25);
 faction_invest(g,0,'economy');
 assert.equal(p.cash,20);assert.equal(g.recruitOffers[0].faction,'CSU');
 assert.throws(()=>faction_invest(g,0,'economy'),/faction_invest_unavailable/);
 assert(faction_poll_change(p,2,-1)>faction_poll_change(p,3,-1));
 assert.equal(faction_poll_change(p,2,1),1);
 assert.equal(faction_recruit_refund(p,card,2,true),0);
 assert.equal(faction_recruit_refund(p,card,2),1);
 p.faction.refundRound=2;assert.equal(faction_recruit_refund(p,card,2),0);
});

test('SPD plan discount, actual payment and refund agree, and pressure limits repeated concessions',()=>{
 const g=fake('SPD'),p=g.players[0],team=[member('a','SPD'),member('b','CDU'),member('c','CSU')];
 p.owned=team;g.phase='NEGOTIATION';
 g.data={negotiationScenes:[{id:'test',options:[{id:'plan',cost:3,effects:{negotiation:.4}}]}]};g.pick=items=>items[0];
 g.negotiation=prepare_negotiation(g,team.map(c=>c.id));
 assert.equal(g.negotiation.options[0].cost,3);
 resolve_negotiation(g,'plan');assert.equal(p.cash,9);
 const success=team.slice(1).map(c=>row(c,'negotiate'));
 assert.equal(faction_settle(g,0,team,success,[]).cash,2);
 faction_settle(g,0,team,success,[]);
 assert.equal(faction_status(p).value,4);
 assert.equal(faction_negotiation_fee(p,team,3),3);
 assert.equal(faction_settle(g,0,team,success,[]).cash,0);
 faction_settle(g,0,team,[],[]);faction_settle(g,0,team,[],[]);
 assert.equal(faction_negotiation_fee(p,team,3),2);
});

test('AfD draws at most once, only on eligible scrutiny, with attribute-sensitive signed outcomes',()=>{
 const g=fake('AfD','CDU'),card=member('a','AfD');
 let calls=0;
 g.random=()=>{calls++;return .07;};
 const action=(trace=[],topic=agenda,actor=card,skip=false)=>faction_action(g,0,[actor],actor,topic,'scrutinize',1,1,trace,skip);
 assert.equal(action([],{domain:'social'}).controversy,null);
 assert.equal(action([],agenda,card,true).controversy,null);
 const bad=action().controversy;assert(bad.modifier<0);
 const recorded=row(card,'scrutinize',{controversy:bad});
 assert.equal(action([recorded]).controversy,null);
 assert.equal(calls,1);
 assert(faction_settle(g,0,[card],[recorded],[]).poll<0);
 const sharper=action([],agenda,{...card,oratory:5}).controversy;
 assert(sharper.modifier<bad.modifier);
 const resilient=action([],agenda,{...card,resilience:5}).controversy;
 assert.equal(resilient.modifier,bad.modifier);
 assert(faction_settle(g,0,[card],[row(card,'scrutinize',{controversy:resilient})],[]).poll>
  faction_settle(g,0,[card],[recorded],[]).poll);
 const bench=[card,{...card,id:'sharp',oratory:5}];
 const lead=faction_burst_lead(g,0,bench,agenda);
 assert.equal(lead.id,'sharp');
 const before=calls;
 assert.equal(faction_action(g,0,bench,card,agenda,'scrutinize',1,1,[],false,2,lead.id).controversy,null);
 assert.equal(calls,before);
 g.random=()=>.93;
 const good=action().controversy;assert(good.modifier>0);
 assert(action([],agenda,{...card,oratory:5}).controversy.modifier>good.modifier);
 assert(faction_settle(g,0,[card],[row(card,'scrutinize',{controversy:good})],[]).poll>0);
});

test('Grüne uses issue weights and accumulates bounded momentum only on successful climate amendments',()=>{
 const g=fake('Grüne'),card=member('a','Grüne',4,['climate']);
 const climate={domain:'climate'},mix={domainWeights:{climate:1,transport:1}};
 assert(strength(g,[card],'amend',climate)>strength(g,[card],'amend',mix));
 assert(strength(g,[card],'amend',mix)>strength(g,[card],'amend',{domain:'transport'}));
 g.agenda=climate;
 for(let n=0;n<6;n++)faction_settle(g,0,[card],[row(card,'amend')],[]);
 assert.equal(faction_status(g.players[0]).value,3);
 g.agenda=agenda;faction_settle(g,0,[card],[row(card,'amend')],[]);
 assert.equal(faction_status(g.players[0]).value,2);
});

test('Linke bonuses require two and three distinct successful low-tier members',()=>{
 const g=fake('Linke'),a=member('a','Linke',1),b=member('b','Linke',2),c=member('c','Linke',2),high=member('d','Linke',5);
 const team=[a,b,c,high];
 assert(strength(g,team,'scrutinize')>strength(g,[high],'scrutinize'));
 const first=row(a,'scrutinize'),second=row(b,'coordinate'),third=row(c,'scrutinize'),expert=row(high,'scrutinize');
 faction_settle(g,0,team,[first,first],[]);
 assert.equal(faction_status(g.players[0]).value,0);
 assert.equal(faction_settle(g,0,team,[first,second],[]).score,0);
 assert.equal(faction_status(g.players[0]).value,3);
 assert.equal(faction_settle(g,0,team,[first,second,expert],[]).score,0);
 assert.equal(faction_status(g.players[0]).value,5);
 assert.equal(faction_settle(g,0,team,[first,second,third],[]).score,.6);
 assert.equal(faction_settle(g,0,team,[first,second,expert],[],1).score,.6);
});

test('new rounds and JSON-restored games preserve RNG, results and passive meters',()=>{
 const load=n=>JSON.parse(fs.readFileSync(new URL(`../data/${n}.json`,import.meta.url)));
 const data={roster:load('roster'),events:load('events'),agendas:[{...load('agendas')[0],discipline:{controversy:.9}}],
  negotiationScenes:[{id:'scene',title:{en:'Talks'},description:{en:'Choose a plan'},options:[{id:'free',cost:0,effects:{}}]}]};
 const game=new Game(data,'CDU',3);
 game.players[1].party='AfD';
 game.players[1].owned=data.roster.filter(c=>c.party==='AfD'&&!c.inactive&&!c.neutralChair).slice(0,3);
 game.revealAgenda();
 const ids=[game.players[0].owned[0].id];
 game.command('deploy',{ids});
 assert(game.negotiation.oppositionPreview.lead.id);
 const raw=JSON.parse(JSON.stringify({...game,data:undefined}));
 const clone=Object.assign(Object.create(Game.prototype),raw,{data:game.data});
 clone.sandbox=Object.assign(new Sandbox(),raw.sandbox,{processed:new Set(game.sandbox.processed)});
 game.command('negotiate',{id:'free'});clone.command('negotiate',{id:'free'});
 assert.equal(clone.seed,game.seed);
 assert.deepEqual(clone.result,game.result);
 assert.equal(game.result.trace.filter(r=>r.controversy).length,1);
 assert.equal(game.result.trace.find(r=>r.controversy).cardId,game.negotiation.oppositionPreview.lead.id);
 assert.throws(()=>clone.simulate(ids),/round_already_settled/);
 for(const lang of ['zh','en','de'])assert(strings[lang].faction_controversy_down&&strings[lang].faction_csu_invest);
});

test('CSU regional investment changes the next real public lot and refunds only the first recruit',()=>{
 const events=[{id:'event',social:true,impact:0,domain:'economy',title:{en:'Event'}}];
 const cards=[
  member('starter','CSU',1,['foreign']),
  member('regional','CSU',1,['economy']),
  member('extra','CSU',1,['economy']),
  member('other','CDU',1,['economy']),
  member('opp1','AfD'),member('opp2','Grüne'),member('opp3','Linke')
 ];
 const g=new Game({roster:cards,events,agendas:[agenda]},'CSU',4);
 g.players[0].owned=[cards[0]];g.used=[cards[0].id,...g.players[1].owned.map(c=>c.id)];
 g.command('regional_economy');
 assert.equal(g.players[0].cash,5);
 g.command('continue');
 assert.equal(g.card.party,'CSU');
 assert(g.card.domains.includes('economy'));
 assert.equal(g.logs.find(e=>e.kind==='targeted_candidate').player,0);
 const bought=g.card.id;
 g.price=2;g.resolve(0);
 assert.equal(g.players[0].cash,4);
 assert(g.players[0].owned.some(c=>c.id===bought));
 assert.equal(g.logs.filter(e=>e.kind==='faction_csu_refund').length,1);
});

test('CSU training charges once, survives serialization and boosts only the selected action from next round',()=>{
 const events=[{id:'event',social:true,impact:0,domain:'economy',title:{en:'Event'}}];
 const cards=[member('a','CSU',1),member('b','CSU',2),member('c','CSU',2),member('d','CSU',2),member('opp','AfD')];
 const g=new Game({roster:cards,events,agendas:[agenda]},'CSU',4);
 const p=g.players[0];p.owned=cards.slice(0,4);p.cash=40;
 g.command('train_csu',{id:'a',training:'amend'});
 assert.equal(p.cash,32);
 assert.throws(()=>g.command('train_csu',{id:'b',training:'amend'}),/faction_training_unavailable/);
 assert.equal(p.cash,32);
 const restored=JSON.parse(JSON.stringify(p));
 assert.equal(faction_training_bonus(restored,cards[0],'amend',1),0);
 assert.equal(faction_training_bonus(restored,cards[0],'amend',2),.65);
 assert.equal(faction_training_bonus(restored,cards[0],'coordinate',2),0);
 g.funding();
 assert.equal(strength(g,[cards[0]],'amend'),.65);
 assert.throws(()=>g.command('train_csu',{id:'a',training:'coordinate'}),/faction_training_unavailable/);
 g.command('train_csu',{id:'b',training:'coordinate'});
 g.funding();g.command('train_csu',{id:'c',training:'negotiate'});
 g.funding();assert.throws(()=>g.command('train_csu',{id:'d',training:'negotiate'}),/faction_training_unavailable/);
});
