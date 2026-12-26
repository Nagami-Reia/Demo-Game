// Shared vocabulary. No imports from game systems and no mutable match state.
export const PCS_VERSION='pcs-v1';
export const PCS_CHANNELS=Object.freeze({
 negotiation:'PC', expertise:'PC', amendment:'PC', scrutiny:'PC', oratory:'PC',
 coordination:'OC', mobilization:'OC', leadership:'OC'
});
export const PCS_OPERATIONS=Object.freeze(['add_flat','add_percent','multiply']);
export const PCS_TRIGGERS=Object.freeze([
 'CHARACTER_ACQUIRED','CHARACTER_REMOVED','ROUND_STARTED','DEPLOYMENT_CONFIRMED',
 'ALLIANCE_ACTIVATED','MEETING_STARTED','ACTION_STARTED','ACTION_RESOLVED',
 'DRAFT_REVISED','CONTRIBUTION_GENERATED','VOTE_RESOLVED','ROUND_SETTLED','ROUND_ENDED'
]);
export function pcsCheck(ok,field){
 if(!ok)throw new Error('PCS invalid '+field);
}
export function pcsId(value){
 return typeof value==='string'&&value.trim().length>0;
}
export function pcsEvent(event){
 pcsCheck(event&&pcsId(event.id)&&Number.isSafeInteger(event.round)&&event.round>0,'event');
 pcsCheck([0,1].includes(event.side)&&pcsId(event.phase),'scope');
}
export function pcsModifier(modifier){
 pcsCheck(modifier&&pcsId(modifier.source)&&PCS_OPERATIONS.includes(modifier.operation)&&Number.isFinite(modifier.value),'modifier');
 if(modifier.operation==='multiply')pcsCheck(modifier.independent===true&&modifier.value>=0,'independent multiplier');
}
