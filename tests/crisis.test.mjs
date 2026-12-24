import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Game} from '../web/js/controller.js';
import {Sandbox} from '../web/js/sandbox.js';
import {pick_crisis,match_round_limit,settle_crisis} from '../web/js/crisis.js';
import {news_page} from '../web/js/news-view.js';
import {crisis_checkpoint_view} from '../web/js/crisis-view.js';
import {environment_view} from '../web/js/environment-view.js';
import {result_page} from '../web/js/result-view.js';
import {normalize_saved_cards} from '../web/js/save-migration.js';

const load=name=>JSON.parse(fs.readFileSync(new URL(`../data/${name}.json`,import.meta.url)));
const data={...Object.fromEntries(['roster','agendas','events','leadership','offices','crises'].map(name=>[name,load(name)])),characterTraits:load('character-traits'),newsEvents:load('news-events'),negotiationScenes:load('negotiation-scenes'),gameRecruitmentBans:true,allianceDefinitions:load('alliance-definitions'),allianceTags:load('alliance-tags')};
const t=key=>key,loc=value=>value?.zh??value,esc=value=>String(value??'');

test('each opening field conceals multiple distinct dossiers, and the seed fixes the draw',()=>{
 for(const domain of new Set(data.crises.map(crisis=>crisis.domain))){
  const catalog=data.crises.filter(crisis=>crisis.domain===domain);
  assert(catalog.length>=2);
 }
 assert.equal(new Set(Array.from({length:100},(_,i)=>pick_crisis(data,i).id)).size,data.crises.length);
 assert.deepEqual(pick_crisis(data,17),pick_crisis(data,17));
});

test('shared contribution respects stage deadlines and ordered prerequisites without turn-order bias',()=>{
 const crisis=data.crises.find(crisis=>crisis.id==='crisis_airlift');
 const teams=[[{id:'a',domains:['foreign','security']}],[{id:'b',domains:['foreign','security']}]];
 const action=(player,stage,other={})=>({kind:'action',player,stage,action:'amend',cardId:player?'b':'a',success:true,powerContribution:1,...other});
 const rows=[action(0,0),action(1,0),action(0,0),action(1,0),action(0,0),
  action(1,1),action(0,2),action(1,2),action(1,2),action(0,2,{skipped:true})];
 const result=settle_crisis(crisis,rows,teams);
 assert.deepEqual(result,settle_crisis(crisis,rows.toReversed(),teams));
 assert.deepEqual(result.objectives.map(o=>o.contributions),[[3,2],[1,2]]);
 assert.equal(result.outcome,'contained');
 assert.equal(result.scores[0]+result.scores[1],2);
 assert.equal(settle_crisis(crisis,[action(0,2),action(1,2)],teams).outcome,'unresolved');
 assert.equal(settle_crisis(crisis,[action(0,0),action(1,0)],teams).outcome,'partial');
});

test('the ninth round reveals the saved dossier, runs through normal play and reconciles both ledgers',()=>{
 const game=new Game(data,'CDU',87);
 assert.equal(match_round_limit(game),9);
 const headline=game.crisis.news.title.zh;
 const opening=news_page(game,t,loc,esc);
 assert.match(opening,/crisisField/);
 assert(!opening.includes(headline));
 const advance=g=>{
  if(g.phase==='NEWS')g.command('ack_news');
  else if(['UPGRADE','RESULT'].includes(g.phase))g.command('continue');
  else if(['AUCTION','BONUS_AUCTION'].includes(g.phase))g.command('pass');
  else if(g.phase==='BONUS_CHOICE')g.command('keep_bonus',{id:g.rare.awards[0].card.id});
  else if(g.phase==='DEPLOYMENT')g.command('deploy',{ids:g.players[0].owned.slice(0,5).map(card=>card.id)});
  else if(g.phase==='NEGOTIATION')g.command('negotiate',{id:g.negotiation.options.find(option=>option.cost<=g.players[0].cash).id});
  else assert.fail(g.phase);
 };
 for(let step=0;game.round<9&&step<150;step++)advance(game);
 assert.equal(game.phase,'NEWS');
 assert.equal(game.round,9);
 assert.equal(game.history.length,8);
 assert.equal(game.news.edition.entries[0].event.id,game.crisis.id);
 assert.equal(game.news.edition.entries.length,4);
 assert(news_page(game,t,loc,esc).includes(headline));
 assert.match(news_page(game,t,loc,esc),/crisis-front-page/);
 assert.match(environment_view(game,t,loc,esc),/crisis-event-strip/);
 const restore=current=>{
  const raw=JSON.parse(JSON.stringify({...current,data:undefined,sandbox:current.sandbox.toJSON()}));
  const restored=Object.assign(Object.create(Game.prototype),raw,{data:game.data,sandbox:Sandbox.restore(raw.sandbox)});
  normalize_saved_cards(restored,restored.data);
  return restored;
 };
 let restored=restore(game);
 assert.deepEqual(restored.crisis,game.crisis);
 for(let step=0;restored.phase!=='CRISIS_CHECKPOINT'&&step<30;step++)advance(restored);
 assert.equal(restored.phase,'CRISIS_CHECKPOINT');
 assert.equal(restored.history.length,8);
 const checkpoint=restored.roundRuntime.crisisCheckpoint;
 assert(restored.roundRuntime.trace.filter(row=>row.kind==='action').every(row=>row.stage<=checkpoint.deadline));
 assert.match(crisis_checkpoint_view(restored,t,loc,esc),/continue_crisis/);
 restored=restore(restored);
 assert.deepEqual(restored.roundRuntime.crisisCheckpoint,checkpoint);
 restored.command('continue_crisis');
 assert.equal(restored.phase,'RESULT');
 assert.equal(restored.agenda.id,game.crisis.id);
 assert.equal(restored.result.crisis.id,game.crisis.id);
 assert.match(result_page(restored,t,loc,esc),/crisisVerdict/);
 assert(!restored.logs.some(row=>row.round===9&&row.kind==='bonus_open'));
 assert.throws(()=>restored.simulate([]),/round_already_settled/);
 restored.players.forEach((player,i)=>{
  const {total,...parts}=restored.result.scoreBreakdown[i];
  assert.equal(parts.crisis,restored.result.crisis.scores[i]);
  assert.equal(total,Math.round(Object.values(parts).reduce((sum,n)=>sum+n,0)*10)/10);
  assert.equal(player.score,Math.round(restored.history.reduce((sum,h)=>sum+h.result.scores[i],0)*10)/10);
 });
 restored.command('continue');
 assert.equal(restored.phase,'END');
 assert.equal(restored.history.length,9);
});

test('legacy saves retain their eight-round finish after loading updated content',()=>{
 const game=new Game({...data,crises:undefined},'CDU',87);
 delete game.crisis;
 game.data=data;
 game.round=8;
 game.phase='RESULT';
 game.command('continue');
 assert.equal(game.phase,'END');
 assert.equal(match_round_limit(game),8);
});
