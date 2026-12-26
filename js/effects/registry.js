import {PCS_VERSION,PCS_TRIGGERS,pcsCheck,pcsEvent,pcsModifier,pcsId} from '../core/contracts.js';

// Synchronous, single-pass dispatch. Consumers submit follow-ups with their
// original rootEventId. Parent references must be inside the same round.
export class EffectRegistry {
 #rules;
 #events=new Map();
 #counts=new Map();
 #roots=new Set();
 constructor(definitions,snapshot){
  this.#rules=structuredClone(definitions);
  const ids=new Set();
  for(const rule of this.#rules){
   pcsCheck(pcsId(rule.id)&&!ids.has(rule.id)&&PCS_TRIGGERS.includes(rule.trigger),'definition');
   ids.add(rule.id);
   const limit=rule.limits?.perRound;
   pcsCheck(limit===undefined||Number.isSafeInteger(limit)&&limit>0,'limit');
   pcsCheck(Array.isArray(rule.effects)&&rule.effects.length,'effects');
   const predicates=new Set();
   for(const {type,value} of rule.conditions||[]){
    pcsCheck(!predicates.has(type),'duplicate condition');
    predicates.add(type);
    if(['matched','policySpecialist','teamwork'].includes(type))pcsCheck(typeof value==='boolean','boolean condition');
    else if(type==='groupDepth')pcsCheck([0,2,3].includes(value),'group depth');
    else if(type==='side')pcsCheck([0,1].includes(value),'side condition');
    else pcsCheck(['action','channel','phase','characterId','subtype'].includes(type)&&pcsId(value),'condition');
   }
   for(const item of rule.effects){
    if(item.type==='CONTRIBUTION'){
     pcsCheck(['PC','OC'].includes(item.channel),'channel');
     pcsModifier({...item,source:rule.id});
    }else pcsCheck(['RESOURCE','GROWTH'].includes(item.type)&&pcsId(item.target)&&item.operation==='add'&&Number.isFinite(item.value),'effect type');
   }
  }
  if(snapshot!==undefined){
   pcsCheck(snapshot?.version===PCS_VERSION&&Array.isArray(snapshot.events),'snapshot');
   for(const e of snapshot.events)this.dispatch(e);
  }
 }
 dispatch(event){
  pcsEvent(event);
  const e=structuredClone(event);
  pcsCheck(PCS_TRIGGERS.includes(e.trigger),'trigger');
  const parent=e.parentEventId===undefined?null:this.#events.get(e.parentEventId);
  if(e.parentEventId!==undefined)pcsCheck(parent&&parent.round===e.round&&parent.side===e.side,'parent');
  const root=parent?.rootEventId??e.id;
  pcsCheck(e.rootEventId===undefined||e.rootEventId===root,'root');
  e.rootEventId=root;
  if(this.#events.has(e.id)){
   pcsCheck(JSON.stringify(e)===JSON.stringify(this.#events.get(e.id)),'conflicting event');
   return [];
  }
  const results=[];
  for(const rule of this.#rules){
   if(rule.trigger!==e.trigger||!(rule.conditions||[]).every(c=>e[c.type]===c.value))continue;
   const scope=JSON.stringify([e.round,e.side,rule.id]);
   const link=JSON.stringify([root,rule.id]);
   const used=this.#counts.get(scope)||0;
   if(this.#roots.has(link)||used>=(rule.limits?.perRound??Infinity))continue;
   const applicable=rule.effects.filter(m=>m.type!=='CONTRIBUTION'||!e.channel||m.channel===e.channel);
   if(!applicable.length)continue;
   this.#roots.add(link);
   this.#counts.set(scope,used+1);
   for(const item of applicable)results.push({...item,source:rule.id,eventId:e.id,rootEventId:root});
  }
  this.#events.set(e.id,e);
  return structuredClone(results);
 }
 snapshot(){return {version:PCS_VERSION,events:structuredClone([...this.#events.values()])};}
}
