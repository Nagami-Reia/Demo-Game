import {pss_bound,pss_state,pss_decision_parameters} from './political-state.js';
import {agenda_weights,domain_weight} from './agenda-domains.js';

// Game hypotheses only. Profile tags encode concerns, never a claim about a person's motives.
// New incidents and new response rules can be added independently of the action scheduler.
const pssConcerns={
 coordinate:['coordination_failure','uncounted_votes','faction_fragmentation','indecision','unclear_responsibility','loss_of_authority','organization_collapse','csu_fragmentation'],
 negotiate:['coalition_blockage','alliance_fragmentation','loss_of_leverage','trust_loss','base_alienation'],
 amend:['implementation_failure','bureaucratic_delay','implementation_drift','implementation_gap','innovation_blockage','reform_blockage','no_levers'],
 scrutinize:['unfunded_promise','legal_uncertainty','legal_ambiguity','financial_disorder','field_evidence_conflict','symbolic_only','personal_credibility']
};
const pssNewsConcerns={
 news_001:['coalition_blockage','financial_disorder'],news_003:['implementation_drift','unclear_responsibility'],
 news_013:['coalition_blockage','coordination_failure','financial_disorder'],
 news_015:['unfunded_promise','unclear_responsibility'],news_021:['implementation_failure'],
 news_022:['innovation_blockage','coordination_failure'],news_023:['bureaucratic_delay'],
 news_024:['indecision','coordination_failure','unclear_responsibility'],
 news_027:['implementation_gap','bureaucratic_delay'],news_034:['unfunded_promise']
};
const pssJoint=action=>action==='coordinate'||action==='negotiate';
const pssSkill=(value,max)=>pss_bound((value??max/2)/max);
function pss_aptitudes(card){
 return {
  coordinate:(pssSkill(card.organizing,10)+pssSkill(card.voteWhip,10)+pssSkill(card.chairing,10))/3,
  negotiate:(pssSkill(card.outreach,10)+pssSkill(card.negotiation,5)+pssSkill(card.persuasion,10))/3,
  amend:pssSkill(card.expertise,5),
  scrutinize:pssSkill(card.oratory,5)
 };
}
export function pss_interpret(card,profile,event){
 const cues=[...new Set([...(pssNewsConcerns[event.id]||[]),...(event.tags||[])])];
 const abilities=pss_aptitudes(card);
 let best=null;
 for(const [action,concerns] of Object.entries(pssConcerns)){
  for(const tag of cues){
   if(!concerns.includes(tag))continue;
   const attention=profile.sensitivity_map?.[tag]??(.25+.5*abilities[action]);
   if(!best||attention>best.attention)best={action,tag,attention};
  }
 }
 return best;
}

// Only participants in this specific decision can earn or lose trust. No roster-order tie breaks.
export function pss_partner(card,record,team,agenda,action){
 if(!pssJoint(action))return null;
 let best=null;
 for(const other of team){
  if(!other?.id||other.id===card.id||other.inactive)continue;
  const trust=pss_bound(record.trust?.[other.id]??.5);
  const channel=action==='negotiate'?other.party!==card.party:other.party===card.party;
  const score=1.5*(trust-.5)+.25*Number(channel)+.2*domain_weight(other.domains,agenda)+.15*pss_aptitudes(other)[action];
  if(!best||score>best.score||score===best.score&&other.id<best.id)best={id:other.id,trust,score};
 }
 return best;
}

// Lessons apply only to the same decision and relevant issue. Exposure salience decays
// with memory severity. Good outcomes have diminishing returns, not permanent skill buffs.
function pss_lessons(record,agenda,action,partner,risk){
 const weights=agenda_weights(agenda);
 let experience=0,attention=0;
 for(const m of record.memories||[]){
  const overlap=Object.entries(weights).reduce((n,[d,w])=>n+(m.tags.includes(d)?w:0),0);
  if(!overlap)continue;
  if(m.interpretation?.action===action){
   attention+=overlap*m.severity*m.interpretation.attention;
  }else if(m.event_id.startsWith('outcome:')&&m.tags.includes(action)){
   const transfer=m.partnerId&&m.partnerId!==partner?.id ? .25 : 1;
   const response=m.valence<0?-m.unresolved*(1.3-risk):.12*m.valence;
   experience+=response*m.severity*overlap*transfer;
  }
 }
 return {experience:.34*Math.tanh(3*experience),attention:.19*Math.tanh(5*attention)};
}

// The caller filters legal actions and enforces tactics. This function never spends money,
// changes state, consumes RNG or awards extra power. Scores are choice utilities only.
export function pss_preference(card,record,profile,{team=[],agenda,stage,action,options=[action],caucusDepth=0}){
 const state=pss_state(record),skills=pss_aptitudes(card);
 const params=pss_decision_parameters(state,profile,pssSkill(card.leadership,5),.5,{coordinate:skills.coordinate});
 const risk=params.risk_appetite,fit=domain_weight(card.domains,agenda);
 const scores={},details={};
 const legal=[...new Set(options.length?options:[action])];
 let selected=legal.includes(action)?action:legal[0];
 for(const candidate of legal){
  const partner=pss_partner(card,record,team,agenda,candidate);
  const aptitude=skills[candidate]??.5;
  const affinity=Math.max(.5,...(pssConcerns[candidate]||[]).map(t=>profile.sensitivity_map?.[t]??.5))-.5;
  const {experience,attention}=pss_lessons(record,agenda,candidate,partner,risk);
  const strain=(state.pressure-.25)+(.75-state.energy)+(.7-state.confidence);
  const approach=.32*(risk-.5)+.12*(params.ambition-.5)-.08*strain;
  const motive=candidate==='coordinate' ? .18*(params.control_preferences.coordinate-skills.coordinate)-approach:
    candidate==='amend' ? .15*fit+approach:candidate==='negotiate'?approach:0;
  const cooperation=pssJoint(candidate)?(partner ? .52*(partner.trust-.5) : -.12):0;
  const assignment=stage===0&&candidate==='coordinate'&&legal.length>1&&caucusDepth>=2
    ? (caucusDepth>=3 ? .48 : .32) : 0;
  const role=assignment+(action===candidate ? .15 : 0)+(stage===1&&candidate==='amend' ? .07*fit:0);
  const identity=affinity*(.22+.16*(1-state.identity_integrity));
  const factors={role,skill:.38*(aptitude-.5),identity,motive,cooperation,experience,attention};
  scores[candidate]=Object.values(factors).reduce((sum,value)=>sum+value,0);
  details[candidate]={...factors,partnerId:partner?.id??null};
 }
 for(const candidate of legal)if(scores[candidate]>scores[selected])selected=candidate;
 const d=details[selected];
 // Compare to the runner-up. A failed alternative can explain a switch even when
 // the chosen action itself has no experience recorded.
 const runner=legal.filter(k=>k!==selected).sort((a,b)=>scores[b]-scores[a])[0];
 const margin=key=>d[key]-details[runner][key];
 const reason=runner?Object.keys(d).filter(k=>k!=='partnerId').sort((a,b)=>margin(b)-margin(a))[0]:'role';
 const alignment=legal.length<2?0:Math.max(-1,Math.min(1,5*(d.identity-Math.max(0,...Object.values(details).map(v=>v.identity))*.65)));
 return {action:selected,partnerId:d.partnerId,reason,scores,alignment,details};
}
