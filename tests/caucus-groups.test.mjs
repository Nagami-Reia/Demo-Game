import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {apply_offices} from '../web/js/profiles.js';
import {alliance_preview,alliance_settle} from '../web/js/alliances.js';
import {is_neutral_chair} from '../web/js/roles.js';
import {card_facts} from '../web/js/card-facts.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../data/'+n+'.json',import.meta.url)));
const data=apply_offices({roster:read('roster'),offices:read('offices'),allianceDefinitions:read('alliance-definitions'),allianceTags:read('alliance-tags')});
const groups=data.allianceDefinitions.filter(d=>d.bloc);
const eligible=r=>data.roster.filter(c=>!is_neutral_chair(c)&&data.allianceTags.some(t=>t.id===c.id&&t.tags.includes(r.id)));
test('12 topics per bloc, independent counts and growth at 2/3/4',()=>{
 assert.equal(groups.length,24);
 assert.equal(Object.keys(data.caucusAliases).length,71);
 for(const r of groups){
  const pool=eligible(r),other=eligible(groups.find(o=>o.bloc!==r.bloc&&o.name.en.split(' · ')[1]===r.name.en.split(' · ')[1]))[0];
  assert.ok(pool.length>=4,r.name.zh);
  assert.ok(pool.every(c=>['CDU','CSU','SPD'].includes(c.party)===(r.bloc==='government')));
  const a=pool[0],b=pool.find(c=>c.party!==a.party)||pool[1];
  const cards=[a,b,...pool.filter(c=>c!==a&&c!==b)].slice(0,4);
  for(let n=1;n<=4;n++){
   const owned=[...cards.slice(0,n),other],g={data,players:[{owned}],round:1},ids=owned.map(c=>c.id);
   const route=alliance_preview(g,ids).find(x=>x.id===r.id);
   assert.equal(route.count,n);
   assert.equal(route.tier,[0,0,1,2,2][n]);
   const pay=alliance_settle(g,0,ids,[]);
   assert.equal(pay.gains.find(x=>x.id===r.id)?.add||0,[0,0,1,3,3][n]);
   assert.equal(alliance_settle(g,0,ids,[]).gains.length,0);
  }
 }
});
test('inferred assignments are identified on the card',()=>{
 for(const party of ['AfD','SSW','Linke']){
  const card=data.roster.find(c=>c.party===party&&data.inferredGroups[c.id]);
  assert.match(card_facts(card,data).groups.join(''),/反对.*游戏归类/);
 }
});
import {normalize_saved_cards} from '../web/js/save-migration.js';
test('old SPD and Union finance stacks merge once, third member earns permanent income',()=>{
 const r=groups.find(g=>g.bloc==='government'&&g.incomeEveryLayers);
 const old=Object.keys(data.caucusAliases).find(id=>id!==r.id&&data.caucusAliases[id]===r.id);
 const owned=eligible(r).slice(0,3),p={owned,alliances:{layers:{[old]:5,[r.id]:2}}};
 const g={data,players:[p],round:3};
 normalize_saved_cards(g,data);normalize_saved_cards(g,data);
 assert.equal(p.alliances.layers[r.id],7);
 const pay=alliance_settle(g,0,owned,[]);
 assert.equal(pay.payouts.find(x=>x.id===r.id).income,1);
 assert.equal(p.alliances.layers[r.id],10);
});
