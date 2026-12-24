import test from 'node:test';
import assert from 'node:assert/strict';
import {NETWORK_LIMIT,network_support,network_groups,network_act,network_cpu,network_state} from '../web/js/network.js';
import {network_panel} from '../web/js/network-ui.js';
import {alliance_preview} from '../web/js/alliances.js';
const make=(id,tags=['a'],tier=1,party='CDU')=>({id,name:id,allianceTags:tags,tier,party,domains:['security']});
function setup(){
 const roster=[make('contact'),make('bridge',['a','b']),make('next',['b']),make('banned'),make('high',['a'],4),make('forbidden',['a'],1,'AfD'),make('used')];
 const data={roster,allianceTags:roster.map(c=>({id:c.id,tags:c.allianceTags})),allianceDefinitions:['a','b'].map(id=>({id,name:{zh:id},bloc:'government',thresholds:[2,3],domains:['security']}))};
 return {round:1,level:1,phase:'UPGRADE',data,recruitmentBan:{cardIds:['banned']},used:['contact','used'],players:[{party:'CDU',owned:[roster[0]],cash:9,cashBook:{balance:9,entries:[]}}],random:()=>0,sandbox:{track(){}}};
}
test('Reserve contact, legal referrals, saved offers, chained unlock and separate deployment threshold',()=>{
 const g=setup(),p=g.players[0];
 assert.throws(()=>network_act(g,0,'network_draw','b'));
 network_act(g,0,'network_draw','a');
 assert.deepEqual(p.network.offers,['bridge']);
 g.players=JSON.parse(JSON.stringify(g.players));
 assert.throws(()=>network_act(g,0,'network_sign','high'));
 assert.equal(g.players[0].cash,8);
 network_act(g,0,'network_sign','bridge');
 assert.equal(g.players[0].cash,5);
 assert.equal(g.players[0].cashBook.balance,5);
 assert.ok(g.used.includes('bridge'));
 assert.equal(network_groups(g,0).filter(r=>r.contacts.length).length,2);
 assert.equal(alliance_preview(g,['contact'])[0].active,false);
 assert.equal(alliance_preview(g,['contact','bridge'])[0].active,false);
 assert.deepEqual(g.players[0].networkContacts,['bridge']);
 assert.equal(g.players[0].owned.length,1);
 assert.throws(()=>network_act(g,0,'network_draw','b'));
 g.round++;g.phase='DEPLOYMENT';
 network_act(g,0,'network_draw','b');
 assert.deepEqual(network_state(g,0).offers,['next']);
 g.round++;
 assert.throws(()=>network_act(g,0,'network_sign','next'));
});
test('Computer pays the same fees and panel does not expose unowned offers from other networks',()=>{
 const g=setup();
 g.players.unshift({party:'SPD',owned:[],cash:5});
 network_cpu(g);
 assert.equal(g.players[1].cash,5);
 assert.deepEqual(g.players[1].networkContacts,['bridge']);
 assert.equal(g.players[1].owned.length,1);
 assert.doesNotMatch(network_panel(g,x=>x?.zh,String),/bridge/);
});
test('Closed phase and empty balance reject draws',()=>{
 const g=setup();g.phase='WEEK';
 assert.throws(()=>network_act(g,0,'network_draw','a'));
 g.phase='UPGRADE';g.players[0].cash=0;
 assert.throws(()=>network_act(g,0,'network_draw','a'));
});

import fs from 'node:fs';
import vm from 'node:vm';
test('Bundled game can draw, resume and sign a real member without duplicating public lots',()=>{
 const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const source=html.slice(html.indexOf('let CONTENT='),html.indexOf("$('.game-chamber').innerHTML"));
 vm.runInNewContext(source+`
 let found=false;
 for(let seed=1;seed<=30&&!found;seed++){
  const g=new Game(CONTENT,'CDU',seed);g.parliament=true;
  if(g.phase==='NEWS')g.command('ack_news');
  const group=network_groups(g,0).find(d=>d.contacts.length&&d.available.length);
  if(!group)continue;
  g.command('network_draw',{id:group.id});
  const raw=JSON.parse(JSON.stringify({...g,data:undefined,sandbox:g.sandbox.toJSON()}));
  const resumed=Object.assign(Object.create(Game.prototype),raw,{data:CONTENT,sandbox:Sandbox.restore(raw.sandbox,CONTENT.pssProfiles)});
  normalize_saved_cards(resumed,CONTENT);
  const id=resumed.players[0].network.offers[0];
  assert.ok(network_panel(resumed,loc,esc).includes('data-net="network_sign"'));
  resumed.command('network_sign',{id});
  assert.ok(!resumed.players[0].owned.some(c=>c.id===id));
  assert.ok(resumed.players[0].networkContacts.includes(id));
  assert.ok(network_panel(resumed,loc,esc).includes('场外联系人'));
  resumed.phase='DEPLOYMENT';
  assert.throws(()=>resumed.command('deploy',{ids:[id]}),/invalid_deployment/);
  assert.ok(!initial_deployment_selection(resumed,[id]).has(id));
  assert.ok(round_recruitment_excluded(resumed).includes(id));
  assert.throws(()=>resumed.command('network_sign',{id}));
  found=true;
 }
 assert.ok(found);`,{assert,structuredClone,localStorage:{getItem:()=>null},document:{addEventListener(){},querySelector(){return {addEventListener(){}}}}});
});
test('Both sides respect the lifetime cap before paying or drawing',()=>{
 const g=setup(),p=g.players[0];p.networkContacts=Array.from({length:NETWORK_LIMIT},(_,i)=>'external'+i);
 const before=JSON.stringify(p);
 assert.throws(()=>network_act(g,0,'network_draw','a'),/network_limit/);
 assert.throws(()=>network_act(g,0,'network_sign','bridge'),/network_limit/);
 g.players.unshift({owned:[]});network_cpu(g);assert.equal(JSON.stringify(p),before);
});
test('Support is automatic, topic-specific and capped; reload keeps contacts separate',()=>{
 const g=setup();g.parliament=true;g.agenda={domain:'security'};
 network_act(g,0,'network_draw','a');network_act(g,0,'network_sign','bridge');
 g.players=JSON.parse(JSON.stringify(g.players));
 assert.equal(network_support(g,0),.15);
 assert.equal(network_groups(g,0).find(r=>r.id==='b').contacts[0].id,'bridge');
 g.players[0].networkContacts.push('next','used');
 assert.equal(network_support(g,0),.30);
 g.agenda={domain:'foreign'};assert.equal(network_support(g,0),0);
});
