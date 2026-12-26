import {pcsJuniorGroup} from './contribution/group.js';
import {collectRoundContributions} from './integration/round-contributions.js';
import {duty_choice,duty_override} from './pss-routing.js';
import {cash_note,cash_award} from './economy.js';
import {match_round_limit} from './crisis.js';
import {hidden_preview} from './hidden-relations.js';
import {alliance_economy_preview} from './alliances.js';
import {region_open,region_now,region_after,region_action,region_layers} from './regional.js';
import {network_support} from './network.js';
import {trait_prepare,trait_after_action,trait_settle,trait_action_rate} from './character-traits.js';
import {active_crisis,crisis_first_deadline,settle_crisis} from './crisis.js';
import {equipment_ai,equipment_power,equipment_rate} from './equipment-shop.js';
import {tactical_begin,tactical_before,tactical_after_roll,tactical_after_action,tactical_resolve} from './tactical-actions.js';
import {tactical_policy} from './tactical-state.js';
import {tactical_defer_grant,tactical_settle} from './tactical-settlement.js';
import {news_execution_adjustment,news_action_effect,news_settle} from './news-effects.js';
import {hidden_begin,hidden_before_action,hidden_after_action,hidden_settle} from './hidden-relations.js';
import {prepare_negotiation,resolve_negotiation,negotiation_action_bonus} from './negotiation-phase.js';
import {deployment_limit} from './deployment-rules.js';
import {alliance_preview,alliance_action_bonus,alliance_settle} from './alliances.js';
import {combined_relations,link_action_bonus} from './combination-groups.js';
import {ROUND_SCORE_MODEL,settle_round_scoring} from './scoring.js';
import {institution_effect} from './institution-effects.js';
import {agenda_weights,domain_weight,weighted_effect} from './agenda-domains.js';
import {team_cohesion,special_effect,firewall_penalty} from './team-effects.js';
import {policy_relation,policy_outcome} from './policy.js';
import {is_neutral_chair} from './roles.js';
import {personal_links,background_effect} from './personal-links.js';
import {organization_state,office_effect} from './organization.js';
import {relation_effect} from './party-relations.js';
import {settle_public_opinion} from './environment.js';
import {choose_deployment} from './opponent.js';
import {faction_action,faction_burst_lead,faction_plan_value,faction_settle,faction_legacy_bonus} from './factions.js';
import {leader_profile,resolve_discipline} from './discipline.js';
function simulation_cpu_deployment(game){
 const cpu=game.players[1];
 return choose_deployment(cpu.owned,game.agenda,deployment_limit(game.round),cpu.party,'opposition',{
  platforms:game.data.platforms,relations:game.data.policyRelations,allianceGame:game,alliancePlayer:1
 });
}

export function simulation_opposition_preview(game){
 const cpu=game.players[1];
 if(cpu.party!=='AfD')return null;
 const ids=simulation_cpu_deployment(game);
 const lead=faction_burst_lead(game,1,cpu.owned.filter(c=>ids.includes(c.id)),game.agenda);
 return {ids,lead:lead?{id:lead.id,name:lead.displayName||lead.name}:null};
}

export function simulate_round(game,ids){
 const crisis=active_crisis(game);
 let frame=game.roundRuntime;
 if(frame?.round===game.round&&frame.finished)throw Error('round_already_settled');
 if(!frame||frame.round!==game.round){
 const cpuIds=game.negotiation?.oppositionPreview?.ids??simulation_cpu_deployment(game);
 if(game.data.negotiationScenes?.length&&!game.cpuNegotiation?.resolved){
  lineup_funds(game,1,cpuIds);
  game.cpuNegotiation=prepare_negotiation(game,cpuIds,1);
  const options=game.cpuNegotiation.options.filter(o=>o.cost<=game.players[1].cash);
  const player=game.players[1],team=player.owned.filter(c=>cpuIds.includes(c.id));
  const utility=o=>Object.values(o.effects||{}).reduce((n,v)=>n+(Number(v)||0),0)-o.cost*.06+faction_plan_value(player,team,o);
  const option=options.toSorted((a,b)=>utility(b)-utility(a))[0];
  if(option)resolve_negotiation(game,option.id,1);
 }
 const teams=[game.players[0].owned.filter(c=>ids.includes(c.id)&&!is_neutral_chair(c)),game.players[1].owned.filter(c=>cpuIds.includes(c.id)&&!is_neutral_chair(c))];
 game.cooperation??={};const organizations=organization_state(game,teams);
 equipment_ai(game,cpuIds);
 const deployedIds=teams.map(team=>team.map(c=>c.id));
 deployedIds.forEach((ids,i)=>lineup_funds(game,i,ids,true));
 deployedIds.forEach((ids,i)=>region_open(game,i,ids,alliance_preview(game,ids,i)));
 game.players.forEach(p=>cash_note(p,"地区盟约"));
 const allianceBefore=deployedIds.map((team,i)=>alliance_preview(game,team,i)),allianceTriggers=new Set(),newsExecutionPaid=[false,false];
 const links=teams.map((team,i)=>personal_links(team,game.agenda,combined_relations(game.data,team,allianceBefore[i])));
 const tactical=deployedIds.map((ids,i)=>tactical_begin(game,i,ids));
 const hiddenRuntime=deployedIds.map((ids,i)=>hidden_begin(game,i,ids,allianceBefore[i]));
 teams.forEach((team,i)=>trait_prepare(game,i,team.map(c=>c.id),(i?game.cpuNegotiation:game.negotiation)?.traitChoices||{}));
 const agenda=game.agenda,domain=agenda.domain,weights=agenda_weights(agenda),power=[0,0],trace=[],attempts=[],event=game.socialEvent||game.news?.edition?.entries?.[0]?.event||game.pick(game.data.events),world=game.sandbox.world;
 // Public incident pressure is applied once when the world event starts.
 trace.push({kind:'event',event,world:{...world}});
 const slots=[];for(let stage=0;stage<3;stage++)for(let player=0;player<2;player++)for(const card of teams[player])slots.push({stage,player,cardId:card.id});
 const newsEntries=[...(game.news?.edition?.entries||[])]
 if(event&&!newsEntries.some(entry=>entry.event.id===event.id)){
  newsEntries.push({event,startedRound:game.activeWorld?.startedRound??game.round,strength:1})
 }
 const pssEvents=teams.map(team=>team.flatMap(c=>game.sandbox.expose(c,newsEntries,game.round)));
 const burstLeads=teams.map((team,i)=>{const lead=faction_burst_lead(game,i,team,agenda);return lead?{id:lead.id,name:lead.displayName||lead.name}:null;});
 frame=game.roundRuntime={round:game.round,networkPower:[0,1].map(i=>network_support(game,i)),scoreModel:ROUND_SCORE_MODEL,factionVersion:2,equipmentVersion:2,pssVersion:game.parliament&&!crisis?2:1,pssEvents,burstLeads,ids:[...ids],cursor:0,slots,teams,organizations,links,deployedIds,allianceBefore,allianceTriggers:[...allianceTriggers],newsExecutionPaid,hiddenRuntime,tactical,agenda,domain,weights,power,trace,attempts,event,world,pendingPack:null,finished:false};
 }
 const {teams,organizations,links,deployedIds,allianceBefore,newsExecutionPaid,hiddenRuntime,agenda,domain,weights,power,trace,attempts,event,world}=frame;
 const allianceTriggers=new Set(frame.allianceTriggers);
 for(const rt of hiddenRuntime)if(!(rt.seen instanceof Set))rt.seen=new Set((rt.actions||[]).map(a=>a.id));
 while(frame.cursor<frame.slots.length){
  const slot=frame.slots[frame.cursor],stage=slot.stage,i=slot.player,c=teams[i].find(card=>card.id===slot.cardId),future=frame.slots.slice(frame.cursor+1);
  if(crisis&&stage>crisis_first_deadline(crisis)&&!frame.crisisCheckpoint){
   frame.crisisCheckpoint=settle_crisis(crisis,trace,teams).objectives[0];
   game.phase='CRISIS_CHECKPOINT';
   return;
  }
  let pack=frame.pendingPack;
  if(!pack){

  if(!frame.pssVersion&&stage===1&&!slot.oppositionFree)game.sandbox.event(c,event,`${game.round}:${c.id}:event`);
  let match=domain_weight(c.domains,agenda);const background=background_effect(c,agenda);
  const synergy=.3*teams[i].filter(o=>o.id!==c.id).reduce((sum,o)=>sum+domain_weight(o.domains.filter(d=>c.domains.includes(d)),agenda),0);
  const environment=weighted_effect(agenda,d=>(world[d]||0)*.12),condition=game.sandbox.condition(c,{legacy:!frame.pssVersion});
  const profile=leader_profile(c,game.data.leadership||[]);
  const groupRole=links[i].active.some(r=>r.typed&&r.memberIds.includes(c.id)&&['working_group','regional'].includes(r.category));
  const organizationRole=(c.offices||[]).some(o=>['party','fraktion'].includes(o.scope)&&(!o.status||o.status==='verified_current'));
  const action=slot.traitReplacement??(stage===0&&(organizationRole||groupRole)?'coordinate':stage===1&&match>0?'amend':i===1?'scrutinize':match>0?'amend':c.leadership>=4?'coordinate':'scrutinize');
  const alignment=policy_relation(game.players[i].party,c.party,game.agenda,game.data.platforms,game.data.policyRelations);const relationship=relation_effect(game.players[i].party,c,teams[i],domain,action,game.cooperation[c.id]||0);
  let resolvedAction=!slot.traitReplacement&&stage===0&&(relationship.needsNegotiation||(c.party!==game.players[i].party&&!['sameParty','unionPartner'].includes(relationship.kind)))?'negotiate':action;
  // A junior caucus offers an opening assignment, never an extra action.
  const caucusDepth=game.parliament&&!crisis&&game.data.contributionRules&&stage===0
   ? pcsJuniorGroup(teams[i],c)?.count??0 : 0;
  const duty={team:teams[i],agenda,stage,action:resolvedAction,match,slot,player:i,trace,caucusDepth};
  const choice=frame.pssVersion>=2?duty_choice(game.sandbox,c,duty):null;
  if(choice)resolvedAction=choice.action;
  const tactic=tactical_before(game,frame.tactical[i],{...slot,action:resolvedAction,party:c.party},future);resolvedAction=tactic.action;
  if(tactic.focus)match=domain_weight(c.domains,{domain:tactic.focus});match=Math.max(match,tactic.minimumMatch||0);const expertise=.4+1.6*match+match*(c.specialistBonus||0);
  relationship.bonus=weighted_effect(agenda,d=>relation_effect(game.players[i].party,c,teams[i],d,resolvedAction,game.cooperation[c.id]||0).bonus);
  const personal=link_action_bonus(links[i],c.id,resolvedAction,stage);
  const cohesion=team_cohesion(game.players[i].party,teams[i],stage,c),specialEffect=special_effect(c,resolvedAction);
  const skill=resolvedAction==='negotiate'?(c.negotiation??3)*.16:resolvedAction==='amend'?(c.expertise??3)*.16:resolvedAction==='coordinate'?((c.leadership??3)+(c.negotiation??3))*.1:(c.oratory??3)*.16;
  const office=office_effect(c,teams[i],agenda,game);
  const factionEffect=frame.factionVersion?faction_action(game,i,teams[i],c,agenda,resolvedAction,stage,organizations[i].integrity,trace,tactic.skip||slot.oppositionFree,frame.factionVersion,frame.burstLeads?.[i]?.id??null):{power:weighted_effect(agenda,d=>faction_legacy_bonus(game.players[i].party,d,resolvedAction,c,teams[i]))*organizations[i].integrity};
  const faction=factionEffect.power,pollPenalty=game.players[i].pollDebuff||0;
  const institution=institution_effect(c,agenda,office.minister);
  const priority=weighted_effect(agenda,d=>(game.data.platforms?.[game.players[i].party]?.priorities?.[d]||0)*.3);
  const allianceEffect=alliance_action_bonus(game,i,c.id,resolvedAction,agenda,deployedIds[i],allianceBefore[i]);
  const eligible=allianceBefore[i].filter(b=>b.active&&b.members.includes(c.id));
  const legalRelief=eligible.toSorted((a,b)=>(b.negativeEnvironmentReliefByTier?.[b.tier-1]||0)-(a.negativeEnvironmentReliefByTier?.[a.tier-1]||0))[0];
  let allianceTactics=environment<0?Math.min(-environment,legalRelief?.negativeEnvironmentReliefByTier?.[legalRelief.tier-1]||0):0;
  if(allianceTactics)allianceEffect.effects.push({id:legalRelief.id,name:legalRelief.name,layers:legalRelief.layers,power:allianceTactics,reason:'negative_environment_relief'});
  if(resolvedAction==='coordinate')for(const b of eligible)if(b.extraCoordinationPower&&b.count>=b.thresholds.at(-1)&&!allianceTriggers.has(`${i}:${b.id}`)){allianceTactics+=b.extraCoordinationPower;allianceTriggers.add(`${i}:${b.id}`);allianceEffect.effects.push({id:b.id,name:b.name,layers:b.layers,power:b.extraCoordinationPower,reason:'coordination_trigger'});}
  allianceEffect.power+=allianceTactics;
  if(allianceEffect.power>3){const scale=3/allianceEffect.power;allianceEffect.effects.forEach(e=>e.power*=scale);allianceEffect.power=3;}
  const actionId=`${game.round}:${i}:${stage}:${c.id}${slot.oppositionFree?':opposition-free':''}`;
  const executionDue=stage===2&&!newsExecutionPaid[i]&&!slot.traitReplacement&&resolvedAction!=='negotiate'&&!tactic.reuse&&!tactic.skip&&!slot.oppositionFree;
  const hiddenContext={id:actionId,cardId:c.id,action:resolvedAction,stage,domains:c.domains,agenda,crossParty:c.party!==game.players[i].party,cash:game.players[i].cash,organization:game.players[i].organization||0,baseSkill:skill,expertiseMatch:match,baseCashCost:slot.traitReplacement?0:resolvedAction==='negotiate'?agenda.negotiationCost||0:executionDue?Math.max(0,(agenda.executionCost||0)+news_execution_adjustment(game,i,agenda,teams[i])):0,isExecution:stage===2};
  const hiddenBefore=hidden_before_action(hiddenRuntime[i],hiddenContext);
  if(executionDue)newsExecutionPaid[i]=true;
  const newsEnvironment=news_action_effect(game,i,c,resolvedAction,agenda,teams[i]);
  if(tactic.reuse||tactic.skip||slot.oppositionFree)hiddenBefore.cashCost=0;
  const basePaid=Math.min(Math.max(0,game.players[i].cash||0),Math.max(0,hiddenBefore.cashCost||0));game.players[i].cash=(game.players[i].cash||0)-basePaid;cash_note(game.players[i],'行动费用');
  const hidden=skill*((hiddenBefore.skillMultiplier||1)-1);
  const organizationReserve=['coordinate','negotiate'].includes(resolvedAction)?Math.min(1.2,Math.max(0,game.players[i].organization||0)*.04):0;
  const legislativeReserve=resolvedAction==='amend'?Math.min(1.2,Math.max(0,game.players[i].legislativeEfficiency||0)*.05):0;
  const negotiationChoice=negotiation_action_bonus(game,resolvedAction,stage,i);
  const equipment=frame.equipmentVersion&&!tactic.skip?equipment_power(game.players[i],c.id,resolvedAction,allianceBefore[i],frame.equipmentVersion):0;
  const explanation={...(equipment?{equipment}:{}),tactical:tactic.power,hidden,organizationReserve,legislativeReserve,negotiationChoice,alliance:allianceEffect.power,government:institution.government,committee:institution.committee,cohesion,specialEffect,priority,alignment:alignment.bonus,personal,background,minister:office.minister,partyCaucus:office.partyCaucus,cabinet:office.cabinet,relationship:relationship.bonus,pollPenalty:pollPenalty?-pollPenalty:0,resources:c.resources*.13,leadership:c.leadership*.16,expertise,synergy,environment,skill,faction,condition};
  if(!tactic.skip&&frame.networkPower?.[i])explanation.networkSupport=frame.networkPower[i];
  const regional=tactic.skip?0:region_action(game,i,c,resolvedAction,teams[i]);
  if(regional)explanation.regional=regional;
  const traitRate=tactic.skip?0:trait_action_rate(game,i,c.id,resolvedAction);
  if(traitRate)explanation.characterTrait=Object.values(explanation).reduce((sum,v)=>sum+v,0)*traitRate;
  const preNews=Object.values(explanation).reduce((sum,v)=>sum+v,0);explanation.newsEnvironment=preNews*newsEnvironment.rate;explanation.newsFunding=basePaid<(hiddenBefore.cashCost||0)?-.4:0;
  const baseValue=Object.values(explanation).reduce((sum,v)=>sum+v,0);
  const rate=frame.equipmentVersion>=2&&!tactic.skip?equipment_rate(game.players[i],c.id,resolvedAction):0;
  const contribution=rate*Math.max(0,baseValue);
  if(contribution)explanation.equipmentContribution=contribution;
  const value=baseValue+contribution,successChance=Math.max(.15,Math.min(.94,.4+baseValue*.045-newsEnvironment.risk));
  const roll=tactic.skip?1:game.random(),success=!tactic.skip&&(!!hiddenBefore.forceSuccess||roll<successChance);
  pack={preference:duty_override(game.sandbox,c,choice,tactic,duty),id:actionId,c,i,stage,controversy:factionEffect.controversy,profile,relationship,resolvedAction,hiddenContext,basePaid,hiddenBefore,newsEnvironment,allianceEffect,explanation,value,successChance,success,contributionScale:tactic.skip?0:success?1:.35,skipped:tactic.skip,reuse:tactic.reuse||!!slot.traitReuse,supports:tactic.supports,focus:tactic.focus,replacementReason:tactic.reason||null,oppositionRetry:tactic.oppositionRetry,oppositionBonuses:tactic.oppositionBonuses,action:resolvedAction,cardId:c.id,party:c.party,crossParty:c.party!==game.players[i].party};

  }

  const rt=frame.tactical[i];frame.pendingPack=pack;
  if(tactical_after_roll(game,rt,pack)){
   if(i===1)tactical_resolve(game,rt,rt.decision.choices[0].id,pack);
   else{game.tacticalDecision={...rt.decision,player:i};game.phase='TACTIC_DECISION';return;}
  }
  const {profile,relationship,resolvedAction,hiddenContext,basePaid,hiddenBefore,newsEnvironment,allianceEffect,explanation,value,successChance,success}=pack;
  let scale=pack.skipped?0:pack.contributionScale??(success?1:.35);
  const reg=region_now(game,i);
  if(reg?.members.includes(c.id)&&!pack.skipped){
   if(reg.key==='Nordrhein-Westfalen'&&reg.count>=5&&success&&resolvedAction==='coordinate'&&!reg.repeat&&scale>0){reg.repeat=true;scale*=1.5}
   if(reg.key==='Mecklenburg-Vorpommern'&&reg.count>=4&&!success&&scale>0)scale+=(1-scale)*(reg.count>=5?.55:.3);
  }
  const powerContribution=value*scale;
  power[i]+=powerContribution;
  const hiddenAfter=pack.skipped?{scoreAdd:0,cashCost:0,events:[]}:hidden_after_action(hiddenRuntime[i],{...hiddenContext,cash:game.players[i].cash,success,paidCash:basePaid});
  const successPaid=Math.min(Math.max(0,game.players[i].cash||0),(slot.oppositionFree?0:Math.max(0,hiddenAfter.cashCost||0)));game.players[i].cash=(game.players[i].cash||0)-successPaid;cash_note(game.players[i],'行动成功费用');
  if(!pack.skipped&&relationship.kind==='crossBench'&&['negotiate','coordinate'].includes(resolvedAction))game.cooperation[c.id]=Math.max(0,Math.min(1,(game.cooperation[c.id]||0)+(success?.3:-.1)));
  if(!pack.skipped&&!slot.oppositionFree&&profile&&stage===0)attempts.push({player:i,card:c,profile,success});
  const target=frame.pssVersion>=2?pack.preference?.partnerId:teams[i].find(o=>o.id!==c.id)?.id;
  const feedback=pack.skipped?game.sandbox.snapshot(c):game.sandbox.settle(c,success,target,`${game.round}:${stage}:${c.id}${slot.oppositionFree?':opposition-free':''}`,{
   legacy:!frame.pssVersion,alignment:pack.preference?.alignment,round:game.round,action:resolvedAction,tags:Object.keys(weights),
   expected:successChance,partial:!!pack.partialAgreement,forced:!!hiddenBefore.forceSuccess,contributed:powerContribution>0,
   skipPreparation:pack.reuse||slot.oppositionFree
  });
  const row={kind:'action',...(pack.preference?{preference:pack.preference}:{}),id:pack.id,cardId:c.id,party:c.party,player:i,stage,name:c.name,action:resolvedAction,relationship:relationship.kind,success,successChance,expertiseMatch:hiddenContext.expertiseMatch??domain_weight(c.domains,agenda),value:+value.toFixed(2),rawValue:value,powerContribution,contributionScale:scale,explanation,hiddenScore:hiddenAfter.scoreAdd||0,hiddenEvents:hiddenAfter.events||[],cashPaid:basePaid+successPaid+(pack.extraPaid||0),forcedSuccess:!!hiddenBefore.forceSuccess,newsEffects:newsEnvironment.contributions,allianceEffects:allianceEffect.effects,feedback,skipped:pack.skipped,partialAgreement:!!pack.partialAgreement,supports:pack.supports||null,preparationReused:!!pack.reuse,tacticalFocus:pack.focus||null,replacementReason:pack.replacementReason,...(pack.oppositionRetry?{oppositionRetry:pack.oppositionRetry}:{}),...(pack.oppositionBonuses?{oppositionBonuses:pack.oppositionBonuses}:{}),...(slot.oppositionFree?{oppositionFree:true}:{})};
  if(pack.controversy)row.controversy=pack.controversy;
  if(slot.traitReplacement){row.replacementReason='character_trait';row.supports=slot.traitSupport;}
  trace.push(row);if(!pack.skipped)region_after(game,i,c,row,teams[i]);trait_after_action(game,i,row,frame);if(success&&pack.replacementReason==='office_takeover'){const original=trace.find(r=>r.id===pack.supports);const attempt=attempts.find(a=>a.player===i&&a.card.id===original?.cardId);if(attempt){attempt.success=true;attempt.recoveredBy=c.id;}}tactical_after_action(game,rt,row,future);if(rt.opposition?.free){frame.slots.splice(frame.cursor+1,0,rt.opposition.free);rt.opposition.free=null;}frame.cursor++;frame.pendingPack=null;frame.allianceTriggers=[...allianceTriggers];
  if(rt.decision){if(i===1)tactical_resolve(game,rt,rt.decision.choices[0].id,null);else{game.tacticalDecision={...rt.decision,player:i};game.phase='TACTIC_DECISION';return;}}
 }

 const discipline=frame.weekGate?.discipline??resolve_discipline(game,attempts,teams);
 const effectLedger=frame.weekGate?.effectLedger??[0,1].map(i=>{
  const scale=organizations[i].scale,beforeOrganization=power[i],factorPower={};
  for(const row of trace.filter(r=>r.kind==='action'&&r.player===i)){
   row.organizedContribution=row.powerContribution*scale;
   for(const [key,v]of Object.entries(row.explanation))factorPower[key]=(factorPower[key]||0)+v*(row.contributionScale??(row.success?1:.35))*scale;
  }
  const disciplinePower=discipline.power[i]*scale,unclamped=(beforeOrganization+discipline.power[i])*scale;
  power[i]=Math.max(0,unclamped);
  return {beforeOrganization,scale,factorPower,disciplinePower,clampAdjustment:power[i]-unclamped,finalPower:power[i]};
 });
 if(game.parliament&&!crisis&&!frame.pcs&&game.data.contributionRules){
  frame.pcs=collectRoundContributions({round:game.round,trace,teams,agenda,
   rules:game.data.contributionRules,effects:game.data.effectDefinitions});
 }
 if(game.parliament&&!frame.weekResult){
  frame.weekGate={discipline,effectLedger}
  game.phase='WEEK'
  return
 }
 if(frame.pssVersion>=2&&frame.weekResult?.jointCommitment){
  const {leadId,partnerId,kept}=frame.weekResult.jointCommitment;
  if([leadId,partnerId].every(id=>deployedIds[0].includes(id)))
   frame.weekResult.trustChange=game.sandbox.meetingFeedback({leadId,partnerId,kept,round:game.round});
 }
 trace.push(...discipline.trace);
 const policy=policy_outcome(game,power,trace);
 const scoreModel=frame.pcs?.mode==='live'&&frame.weekResult?'pcs-delivery-v1':frame.scoreModel??'independent-performance-v1';
 const {breakdown:scoreBreakdown,questionResponse}=settle_round_scoring({power,trace,teams,policy,procedure:game.agenda.procedure,discipline,scoreModel});tactical_policy(game,policy,scoreBreakdown);const scores=scoreBreakdown.map(b=>b.total);
 const allianceSettlements=deployedIds.map((team,i)=>{
  const settlement=alliance_settle(game,i,team,trace,game.round,game.logs,allianceBefore[i]);tactical_defer_grant(game,frame.tactical[i],settlement);const advances=game.players[i].cashBook?.advanced||{};
  settlement.paidAtLineup=settlement.payouts.reduce((n,r)=>n+(advances[r.id]||0),0);
  cash_award(game,i,'盟约结算',settlement.cash-settlement.paidAtLineup,game.round>=match_round_limit(game));game.players[i].income+=settlement.income||0;
  return {before:allianceBefore[i],...settlement};
 });
 const characterTraits=allianceSettlements.map((settlement,i)=>trait_settle(game,i,settlement));
 // A positive response to a parliamentary inquiry does not enact legislation.
 const enacted=policy.passed&&game.agenda.procedure!=='question';
 const newsResults=news_settle(game,teams,allianceSettlements,trace,scoreBreakdown,enacted);
 for(let i=0;i<2;i++){cash_award(game,i,'新闻奖励',newsResults[i].cash,game.round>=match_round_limit(game));if(newsResults[i].score){scoreBreakdown[i].news=newsResults[i].score;scoreBreakdown[i].total=Math.round((scoreBreakdown[i].total+newsResults[i].score)*10)/10;scores[i]=scoreBreakdown[i].total;}}
 const hiddenRelations=deployedIds.map((team,i)=>{
  const settlement=hidden_settle(game,i,team,{...allianceSettlements[i],cash:allianceSettlements[i].cash+newsResults[i].cash+(game.tacticalGrants?.[i]||0)+Math.max(0,game.news?.edition?.start?.[i]?.cash||0)},trace,game.round,hiddenRuntime[i]);
  const p=game.players[i];settlement.paidAtLineup=p.cashBook?.advanced.hidden||0;
  cash_award(game,i,'隐藏盟约结算',settlement.cash-settlement.paidAtLineup,game.round>=match_round_limit(game));p.income+=(settlement.income||0);p.organization=Math.max(0,(p.organization||0)+(settlement.organization||0));p.legislativeEfficiency=Math.max(0,(p.legislativeEfficiency||0)+(settlement.legislativeEfficiency||0));
  if(settlement.score){scoreBreakdown[i].hidden=settlement.score;scoreBreakdown[i].total=Math.round((scoreBreakdown[i].total+settlement.score)*10)/10;scores[i]=scoreBreakdown[i].total;}
  return settlement;
 });
 const tacticalResults=frame.tactical.map((rt,i)=>{const settled=tactical_settle(game,rt,trace,enacted);cash_award(game,i,'战术奖励',settled.cash,game.round>=match_round_limit(game));if(settled.score){const awards=settled.oppositionAwards||[];for(const a of awards)scoreBreakdown[i][a.channel]+=a.score;const tacticalOther=settled.score-awards.reduce((sum,a)=>sum+a.score,0);if(tacticalOther)scoreBreakdown[i].tactics=tacticalOther;scoreBreakdown[i].total=Math.round((scoreBreakdown[i].total+settled.score)*10)/10;scores[i]=scoreBreakdown[i].total;}return settled;});
 for(let i=0;i<2;i++)allianceSettlements[i].after=alliance_preview(game,deployedIds[i],i);
 const factionResults=frame.factionVersion?teams.map((team,i)=>faction_settle(game,i,team,trace,allianceBefore[i],frame.factionVersion)):null;
 factionResults?.forEach(({score},i)=>{
  if(score){scoreBreakdown[i].faction=score;scoreBreakdown[i].total=scores[i]=Math.round((scores[i]+score)*10)/10;}
 });
 const crisisResult=crisis?settle_crisis(crisis,trace,teams):null;
 if(crisisResult)crisisResult.scores.forEach((score,i)=>{
  scoreBreakdown[i].crisis=score;
  scoreBreakdown[i].total=scores[i]=Math.round((scores[i]+score)*10)/10;
 });
 if(frame.weekResult)frame.weekResult.points.forEach((points,i)=>{
  const bonus=Math.round(points)/10
  scoreBreakdown[i].parliament=bonus
  scoreBreakdown[i].total=scores[i]=Math.round((scores[i]+bonus)*10)/10
 })
 game.players.forEach((p,i)=>p.score=Math.round((p.score+scores[i])*10)/10);const firewall=teams.map((team,i)=>firewall_penalty(game.players[i].party,team));settle_public_opinion(game,scores,firewall,factionResults);for(let i=0;i<2;i++)if(firewall[i])game.log('firewall',{player:i,amount:firewall[i]});
 game.result={...(frame.weekResult?{week:frame.weekResult}:{}),...(crisisResult?{crisis:crisisResult}:{}),scoreModel,scoringVersion:game.data.hiddenRelations?.length?'hidden-relations-v2':'linked-effects-v1',scoreBreakdown,...(questionResponse?{questionResponse}:{}),effectLedger,pollShares:structuredClone(game.polls.shares),domainWeights:weights,firewall,trace,power:power.map(x=>+x.toFixed(2)),scores,passed:policy.passed,procedure:game.agenda.procedure,teams,polls:structuredClone(game.polls.changes),discipline,organizations,policy,links:links.map(l=>l.active)};
 if(frame.pcs)game.result.contributions=frame.pcs;
 if(frame.pssVersion)game.result.pss={version:frame.pssVersion,exposures:frame.pssEvents};
 game.result.characterTraits=structuredClone(characterTraits);game.result.factionEffects=factionResults;game.result.burstLeads=frame.burstLeads;game.result.tactics=tacticalResults;game.result.news=structuredClone(game.news?.edition||null);game.result.newsEffects=newsResults;game.result.alliances=allianceSettlements;game.result.hiddenRelations=hiddenRelations;game.result.negotiation=structuredClone(game.negotiation||null);game.result.cpuNegotiation=structuredClone(game.cpuNegotiation||null);
 game.result.regions=game.players.map((p,i)=>{const r=region_now(game,i);return r?structuredClone({...r,total:region_layers(game,i)}):null});
 game.players.forEach(p=>cash_note(p,'议程收支'));
 game.history.push({round:game.round,agenda:game.agenda,result:structuredClone(game.result)});game.phase='RESULT';frame.finished=true;game.tacticalDecision=null;
}

export function lineup_funds(game,i,ids,confirmed=false){
 const p=game.players[i],b=p.cashBook;
 if(!b||b.round!==game.round)return;
 const advance=(key,label,amount)=>{
  const delta=amount-(b.advanced[key]||0);
  if(delta<=0)return;
  p.cash+=delta;b.advanced[key]=amount;cash_note(p,label);
 };
 const hidden=hidden_preview(game,i,ids).filter(r=>r.active);
 advance('hidden','固定隐藏盟约',hidden.reduce((n,r)=>n+r.baseCash,0));
 const routes=alliance_preview(game,ids,i);
 const payouts=alliance_economy_preview(game,i,ids,game.round,game.logs,routes).payouts;
 const finance=routes.find(r=>r.active&&r.category==='working_group'&&/财政|Finanzen/.test(JSON.stringify(r.name)));
 for(const row of payouts){
  if(row.id===finance?.id&&(!confirmed||game.tacticalPlans?.[i]?.finance==='delay'))continue;
  // Dynamic bonuses depend on the final authorized lineup.
  advance(row.id,row.refund?'预算返还':row.id===finance?.id?'财政拨款':'编队奖励',row.cash-(confirmed?0:row.activeBonus||0));
 }
}
