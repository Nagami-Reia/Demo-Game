import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Game} from '../web/js/controller.js';
import {hidden_preview,hidden_settle} from '../web/js/hidden-relations.js';
const load=n=>JSON.parse(fs.readFileSync(new URL(`../data/${n}.json`,import.meta.url)));
const data=Object.fromEntries(['roster','offices','events','agendas','leadership'].map(k=>[k,load(k)]));
Object.assign(data,{allianceDefinitions:load('alliance-definitions'),allianceTags:load('alliance-tags'),hiddenRelations:load('hidden-relations'),negotiationScenes:load('negotiation-scenes')});
function fixture(ids){const g=new Game(data,'CDU',219);g.players[0].owned=ids.map(id=>g.data.roster.find(c=>c.id===id));assert(g.players[0].owned.every(Boolean));g.revealAgenda();return g;}

test('named core combinations coexist and choosing a negotiation settles real resources and scores once',()=>{
 const ids=['Merz','Frei','Linnemann','mdb_Philipp_Amthor','mdb_Gunter_Krings'],g=fixture(ids);
 const active=hidden_preview(g,0,ids).filter(r=>r.active).map(r=>r.id);
 for(const id of ['right_hand','boss_right','new_star','two_offices'])assert(active.includes(id));
 const before=g.players[0].cash;g.command('deploy',{ids});
 assert.equal(g.phase,'NEGOTIATION');assert.equal(g.players[0].cash,before);assert.equal(g.history.length,0);
 const free=g.negotiation.options.find(o=>o.cost===0);assert(free);g.command('negotiate',{id:free.id});
 assert.equal(g.phase,'RESULT');assert.equal(g.history.length,1);assert.equal(g.result.negotiation.costPaid,0);
 assert(g.players[0].organization>0);assert(g.result.hiddenRelations[0].gains.length>0);
 for(const b of g.result.scoreBreakdown)assert(Math.abs(b.total-Object.entries(b).filter(([k])=>k!=='total').reduce((n,[,v])=>n+v,0))<1e-8);
 const settled=JSON.stringify(g.players);assert.throws(()=>g.command('negotiate',{id:free.id}));assert.equal(JSON.stringify(g.players),settled);
 assert.equal(hidden_settle(g,0,ids,g.result.alliances[0],g.result.trace).cash,0);
});

test('five CSU tiers accumulate cash without negative balances, self recursion or duplicate round rewards',()=>{
 const csu=data.roster.filter(c=>c.party==='CSU').slice(0,5).map(c=>c.id),g=fixture(csu);
 const opening=g.players[0].cash;g.command('deploy',{ids:csu});assert(g.players[0].cash>=opening+36);assert.equal(g.players[0].cashBook.advanced.hidden,36);g.players[0].cash=0;
 const paid=g.negotiation.options.find(o=>o.cost>0);if(paid){assert.throws(()=>g.command('negotiate',{id:paid.id}));assert.equal(g.phase,'NEGOTIATION');assert.equal(g.players[0].cash,0);}
 const free=g.negotiation.options.find(o=>o.cost===0);assert(free);g.command('negotiate',{id:free.id});
 assert(g.result.hiddenRelations[0].cash>=36);assert(Number.isFinite(g.players[0].cash));assert.equal(g.result.hiddenRelations[0].paidAtLineup,36);assert.equal(g.players[0].cashBook.pending.filter(e=>e.label==='隐藏盟约结算').reduce((n,e)=>n+e.amount,0),g.result.hiddenRelations[0].cash-36);
 const score=g.players[0].score, cash=g.players[0].cash;
 assert.equal(hidden_settle(g,0,csu,g.result.alliances[0],g.result.trace).score,0);assert.equal(g.players[0].cash,cash);assert.equal(g.players[0].score,score);
});
