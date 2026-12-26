import {region_now,region_layers,region_gain} from './regional.js';
import {faction_poll_change} from './factions.js';

// Fictional live opinion within the match; never real-time electoral polling.
const POLL_BASE={CDU:22,CSU:6,SPD:16,AfD:21,'Grüne':12,Linke:9,Other:14};
export function initial_polls(){return {shares:{...POLL_BASE},history:[],changes:[],processed:[]};}
export function update_polls(polls,changes,eventId){
 if(polls.processed.includes(eventId))return [];
 if(Object.values(changes).every(v=>Number.isFinite(Number(v))&&Number(v)===0)&&Object.values(polls.shares).every(v=>Number.isFinite(v)&&v>=0)&&Math.abs(Object.values(polls.shares).reduce((n,v)=>n+v,0)-100)<1e-8){
  polls.processed.push(eventId);polls.changes=Object.entries(polls.shares).map(([party,value])=>({party,before:value,after:value,delta:0}));polls.history.push({eventId,shares:{...polls.shares}});return polls.changes;
 }
 const before={...polls.shares},clean={};
 for(const [party,base] of Object.entries(POLL_BASE)){let old=Number(polls.shares[party]),change=Number(changes[party]??0);clean[party]=Math.max(0,Math.min(100,(Number.isFinite(old)?old:base)+(Number.isFinite(change)?change:0)));}
 let total=Object.values(clean).reduce((a,b)=>a+b,0);
 if(total<=0){Object.assign(clean,POLL_BASE);total=100;}
 // Integer basis points sum to 10000 even at 0% and after negative changes.
 let units=Object.fromEntries(Object.entries(clean).map(([k,v])=>[k,Math.floor(v/total*10000)]));let remainder=10000-Object.values(units).reduce((a,b)=>a+b,0);
 for(const k of Object.keys(units).sort((a,b)=>clean[b]-clean[a])){if(remainder<=0)break;units[k]++;remainder--;}
 polls.shares=Object.fromEntries(Object.entries(units).map(([k,v])=>[k,v/100]));polls.processed.push(eventId);
 polls.changes=Object.keys(POLL_BASE).map(party=>({party,before:Number.isFinite(before[party])?before[party]:POLL_BASE[party],after:polls.shares[party],delta:+(polls.shares[party]-(Number.isFinite(before[party])?before[party]:POLL_BASE[party])).toFixed(2)}));
 polls.history.push({eventId,shares:{...polls.shares}});return polls.changes;
}
export function polling_debuff(delta){return Math.min(.75,Math.max(0,-(Number.isFinite(delta)?delta:0))*.18);}
export function poll_share(shares,party){return ['CDU','CSU'].includes(party)?(shares.CDU||0)+(shares.CSU||0):(shares[party]||0);}
export function refresh_poll_pressure(game){for(let p of game.players){let start=poll_share(game.pollReference||game.pollRoundStart||game.polls.shares,p.party),delta=poll_share(game.polls.shares,p.party)-start;p.pollDelta=+delta.toFixed(2);p.pollDebuff=polling_debuff(delta);}}
export function begin_environment(game){
 if(game.environmentRound===game.round)return
 game.environmentRound=game.round
 game.polls??=initial_polls();game.pollReference??={...game.polls.shares};game.pollRoundStart={...game.polls.shares};
 const w=game.sandbox.world;for(const k of Object.keys(w))w[k]*=.9;
 const incidents=(game.data.events||[]).filter(e=>e.social)
 // Older news saves used a headline as activeWorld. Never carry that proxy forward.
 const previous=incidents.find(e=>e.id===game.activeWorld?.id)
 if(previous&&game.round<game.activeWorld.untilRound){
  game.socialEvent=previous
  game.log('social_continues',{title:previous.title})
  refresh_poll_pressure(game)
  return
 }
 if(!incidents.length){
  game.socialEvent=null;game.activeWorld=null
  refresh_poll_pressure(game)
  return
 }
 const pool=incidents.filter(e=>e!==previous)
 const candidates=pool.length?pool:incidents
 // Keep the news, recruitment and crisis random streams stable.
 if(game.data.newsEvents?.length||game.news?.edition){
  let x=((game.initialSeed??game.seed)^Math.imul(game.round,0x9e3779b9))>>>0
  x=Math.imul(x^(x>>>16),0x7feb352d)
  x=Math.imul(x^(x>>>15),0x846ca68b)
  game.socialEvent=candidates[((x^(x>>>16))>>>0)%candidates.length]
 }else game.socialEvent=game.pick(candidates)
 const event=game.socialEvent;game.activeWorld={id:event.id,startedRound:game.round,untilRound:game.round+(event.durationRounds||2)};
 w[event.domain]=Math.max(-4,Math.min(4,(w[event.domain]||0)+event.impact));
 const gov=game.players[0].party,opp=game.players[1].party,shift=event.impact*.5;
 update_polls(game.polls,{[gov]:shift,[opp]:-shift*.6},`social:${game.round}`);refresh_poll_pressure(game);
 game.log('social_event',{title:event.title});
}
export function settle_public_opinion(game,scores,firewall=[],factions=null){
 const before={...game.polls.shares},processed=game.polls.processed.length;
 const resultSettled=game.polls.processed.includes(`result:${game.round}`);
 const changes={};
 for(let i=0;!resultSettled&&i<2;i++){
  const p=game.players[i],change=(scores[i]-5)*.22;
  const passive=factions?.[i],adjusted=passive?faction_poll_change(p,game.round,change):change;
  const cushion=+(adjusted-change).toFixed(2);
  if(cushion)passive.events.push({key:'poll_cushion',value:cushion});
  changes[p.party]=adjusted+(passive?.poll||0);
  const reg=region_now(game,i),L=region_layers(game,i);
  if(reg?.count>=4&&reg.key==='Brandenburg'&&changes[p.party]<0)changes[p.party]/=1+.025*L;
  if(reg?.count>=4&&reg.key==='Berlin'&&changes[p.party]>0)changes[p.party]*=1+.015*L;
 }
 update_polls(game.polls,changes,`result:${game.round}`);
 const penalties={};game.players.forEach((p,i)=>{if(firewall[i])penalties[p.party]=-firewall[i];});if(Object.keys(penalties).length)update_polls(game.polls,penalties,`firewall:${game.round}`);
 // The UI and exported round record must show the combined change, not only the last penalty.
 if(game.polls.processed.length>processed)game.polls.changes=Object.entries(game.polls.shares).map(([party,after])=>({party,before:before[party],after,delta:+(after-before[party]).toFixed(2)}));
 if(!resultSettled)game.players.forEach((p,i)=>{
  const r=region_now(game,i);
  if(r?.key==='Brandenburg'&&poll_share(game.polls.shares,p.party)<poll_share(game.pollRoundStart||before,p.party))region_gain(game,i,'民调回落',2);
 });
 refresh_poll_pressure(game);
}
