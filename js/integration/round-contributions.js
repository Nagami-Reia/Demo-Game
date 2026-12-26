import {pcsJuniorGroup} from '../contribution/group.js';
import {scheduleActions} from '../effects/schedule.js';
import {PCS_CHANNELS,pcsCheck} from '../core/contracts.js';
import {ContributionLedger} from '../contribution/ledger.js';
import {EffectRegistry} from '../effects/registry.js';

// Rebuild from the resolved trace, never from animations.
// Pool each ability on a ten-point scale before averaging. No Power/organization multiplier.
export function collectRoundContributions({round,trace,teams,agenda,rules,effects}){
 const ledger=new ContributionLedger(),registry=new EffectRegistry(effects);
 for(const a of scheduleActions(trace)){
  const card=teams[a.player]?.find(c=>c.id===a.cardId);
  const rule=rules[a.action];
  pcsCheck(card&&rule&&rule.abilities?.length,'action '+a.action);
  const subtype=rule.subtype,channel=PCS_CHANNELS[subtype];
  const phase=['coordination','draft','execution'][a.stage];
  const base=rule.abilities.reduce((n,key)=>n+card[key]*(rule.scale??1),0)/rule.abilities.length;
  // Partial execution gets its normal scaled base, never a full flat bonus.
  const group=a.action==='coordinate'&&a.contributionScale===1?pcsJuniorGroup(teams[a.player],card):null;
  const policySpecialist=!!(agenda?.domain&&card.domains?.includes(agenda.domain)&&
   card.expertise>=4&&['amend','scrutinize'].includes(a.action));
  const event={policySpecialist,groupDepth:Math.min(3,group?.count||0),id:a.id,side:a.player,round,phase,trigger:'ACTION_RESOLVED',characterId:card.id,
   action:a.action,subtype,channel,matched:a.expertiseMatch>0,teamwork:!!a.preference?.partnerId};
  if(a.parentEventId!=null)event.parentEventId=a.parentEventId;
  const modifiers=registry.dispatch(event);
  // Surface evidence only for paid effects. Other domains retain their own writers.
  for(const m of modifiers){
   if(group&&['working_group_pair','working_group_core'].includes(m.source))m.group=group;
   if(m.source==='policy_specialist')m.domain=agenda.domain;
  }
  pcsCheck(modifiers.every(m=>m.type==='CONTRIBUTION'),'unsupported output');
  ledger.append({id:a.id,round,phase,side:a.player,channel,subtype,
   source:{type:'action',id:a.id,characterId:card.id,action:a.action},
   target:channel==='OC'?{type:'delegation',id:String(a.player)}:{type:'agenda',id:agenda.id},
   base,actionCoefficient:rule.coefficient,executionCoefficient:a.contributionScale,modifiers});
 }
 return {...ledger.snapshot(),mode:'live',totals:[0,1].map(side=>({
  PC:ledger.getTotal({side,channel:'PC'}),OC:ledger.getTotal({side,channel:'OC'})
 }))};
}
