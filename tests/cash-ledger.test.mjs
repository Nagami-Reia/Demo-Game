import test from 'node:test';
import assert from 'node:assert/strict';
import {start_budget,cash_award,cash_view} from '../web/js/economy.js';
import {equipment_open,equipment_buy,equipment_refund,equipment_compatible} from '../web/js/equipment-shop.js';
import {lineup_funds} from '../web/js/simulation.js';
import {EQUIPMENT_ITEMS} from '../web/js/equipment-data.js';
test('last single round determines the bonus, pending survives reload once and unspent funds expire',()=>{
 for(const gap of [-11,-10,-9.9,0,9.9,10,11])for(let round=1;round<=9;round++)for(const income of [0,2,7]){
  const g={players:[0,1].map(i=>({income,score:i*90,cash:42})),round:round-1,history:[{round:round-1,result:{scores:[20+gap,20]}}]};
  start_budget(g);cash_award(g,0,'test',3,false);g.round++;
  const copy=JSON.parse(JSON.stringify(g));start_budget(copy);
  for(const [i,p] of copy.players.entries()){
   assert.equal(p.cash,8+income+(i?0:3)+Number(round>=4&&(i?-gap:gap)>=10));
   assert.equal(p.cashBook.expired,8+income);
   assert.ok(cash_view(p).includes('资金流水'));
  }
  copy.round++;start_budget(copy);assert.equal(copy.players[0].cash,8+income);
 }
});
test('cash equipment is not purchasable on either final round, including stale offers',()=>{
 for(const round of [8,9]){
  const p={owned:[],cash:14},g={data:{},round,players:[p],phase:'UPGRADE',crisis:round===9?{}:null,initialSeed:1552,log(){}};
  const state=equipment_open(g,0);
  assert.notEqual(EQUIPMENT_ITEMS[state.offer].kind,'cash');
  for(const id of ['coin','emergency_fund'])assert.equal(equipment_compatible(g,0,EQUIPMENT_ITEMS[id]),false);
  state.inventory.push({uid:10,id:'emergency_fund'});equipment_refund(g,0,10);assert.equal(p.cash,18);
  assert.throws(()=>equipment_refund(g,0,10));
 }
});
test('finance waits for decision, budget refund credits once, both blocs use separate accounts',()=>{
 for(const finance of ['now','delay']){
  const ids=['a','b','c'],g={round:2,players:[0,1].map(()=>({owned:ids.map(id=>({id}))})),logs:[0,1].map(player=>({kind:'upgrade',round:2,amount:10,player})),data:{allianceTags:ids.map(id=>({id,tags:['budget','finance']})),allianceDefinitions:[{id:'budget',name:{zh:'预算'},refundUpgradeByTier:[.15,.4]},{id:'finance',name:{zh:'财政'},cashByTier:[2,4]}].map(r=>({...r,category:'working_group',thresholds:[2,3]}))}};
  start_budget(g);
  for(const i of [0,1]){
   lineup_funds(g,i,ids);assert.equal(g.players[i].cash,12);
   g.tacticalPlans=[{finance},{finance}];
   lineup_funds(g,i,ids,true);lineup_funds(g,i,ids,true);
   assert.equal(g.players[i].cash,finance==='now'?16:12);
  }
 }
});
