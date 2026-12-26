// The engine owns legality. Feedback ranks only interchangeable automatic duties.
// Mandatory negotiation, paid actions, free retries and trait substitutions stay locked.
export function duty_options({action,stage,match,team,slot}){
 if(slot.traitReplacement||slot.oppositionFree||slot.traitReuse||action==='negotiate')return [action];
 const eligible=new Set([action,'scrutinize']);
 if(match>0&&stage!==0)eligible.add('amend');
 if(team.length>1&&stage!==1)eligible.add('coordinate');
 return [...eligible];
}

export function duty_choice(sandbox,card,context){
 const {team,agenda,stage,action}=context;
 const options=duty_options(context);
 const p=sandbox.preference(card,{team,agenda,stage,action,options,caucusDepth:context.caucusDepth});
 // Persist a compact, stable explanation, not every candidate's working state.
 return {base:action,action:p.action,partnerId:p.partnerId,reason:p.reason,
  alignment:p.alignment,scores:p.scores,locked:options.length===1};
}

export function duty_override(sandbox,card,choice,tactic,context){
 if(!choice||tactic.skip)return null;
 if(!tactic.supports&&!tactic.reason&&choice.action===tactic.action)return choice;
 const {team,agenda,stage}=context;
 const action=tactic.action;
 const source=tactic.supports&&context.trace.find(r=>r.id===tactic.supports&&r.player===context.player);
 const partnerId=source&&source.cardId!==card.id?source.cardId:
  sandbox.preference(card,{team,agenda,stage,action,options:[action]}).partnerId;
 return {base:choice.base,action,partnerId,reason:'tactic',alignment:0,locked:true};
}
