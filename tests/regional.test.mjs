import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {regional_limit,regional_plan,region_open,region_action,region_after,region_consult} from '../web/js/regional.js';
const defs=JSON.parse(readFileSync(new URL('../data/alliance-definitions.json',import.meta.url)));
function setup(key,n,i=0){
 const members=Array.from({length:n},(_,j)=>j);
 const route={...defs.find(d=>d.regionalKey===key),active:n>=3,members,count:n};
 const owned=[...members,6,7,8].map(id=>({id,tier:3,expertise:5}));
 const p={owned,alliances:{layers:{[route.id]:999}},cash:0};
 const players=[{},{}];players[i]=p;
 const allianceTags=owned.map(c=>({id:c.id,tags:[defs.find(d=>d.regionalKey===(c.id===8?'Berlin':'Sachsen')).id]}));
 const g={players,round:1,data:{allianceDefinitions:defs,allianceTags}};
 return {g,p,route,open:()=>region_open(g,i,members,[route])};
}
test('15 uncapped regions, Hessen retains its rules',()=>{
 assert.equal(defs.filter(d=>regional_limit(d)===Infinity).length,15);
 assert.equal(regional_limit(defs.find(d=>d.name.de==='Hessen')),999);
});
test('eastern reserves only after activation, once per round for either side',()=>{
 for(const n of [2,3,4,5])for(const i of [0,1]){
  const {g,p,route,open}=setup('Brandenburg',n,i);
  p.owned.push(p.owned.find(c=>c.id===6));
  regional_plan(g,i,route.members,route);
  assert.equal(p.region,undefined);
  open();open();
  assert.equal(p.alliances.layers[route.id],999+(n<3?0:n===3?4:6));
  if(n>=3)assert.equal(p.region.expertise,n===5?1:0);
 }
});
test('industrial coordination increases subsequent contribution beyond 999',()=>{
 const {g,p,open}=setup('Nordrhein-Westfalen',4);open();
 const boost=()=>region_action(g,0,p.owned[0],'coordinate',p.owned);
 const before=boost();
 for(let j=0;j<2;j++)region_after(g,0,p.owned[0],{id:'a',action:'coordinate',success:true},p.owned);
 assert.ok(boost()>before);assert.equal(p.region.events.length,1);
});
test('trade excludes released recruits and reversed purchases, no duplicate payout',()=>{
 const {g,p,open}=setup('Hamburg',4);
 g.logs=['sold','sold','equipment_bought','equipment_refund'].map((kind,j)=>({kind,id:j===1?99:0,amount:5,round:1,player:0}));
 open();open();assert.equal(p.cash,4);assert.equal(p.region.trade,5);
 region_consult(g,1);region_consult(g,1);
 assert.equal(p.cash,7);assert.equal(p.region.orders,2);
});
