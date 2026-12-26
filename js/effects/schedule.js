import {run} from './welle/RD-72/implementation.js';
import {pcsCheck} from '../core/contracts.js';

// Resolve one whole batch before dispatch. The registry checks parent scope.
export function scheduleActions(trace){
 const actions=new Map(),events=[];
 for(const a of trace){
  if(a.kind!=='action'||a.skipped||a.contributionScale===0)continue;
  const {id:eventId,parentEventId=null,priority=50,cardId,action,player,stage,contributionScale}=a;
  events.push({eventId,parentEventId,priority,cardId,action,player,stage,contributionScale,
   matched:a.expertiseMatch>0,teamwork:!!a.preference?.partnerId});
  actions.set(eventId,a);
 }
 const batch=run({events,budget:512});
 pcsCheck(!batch.remaining.length,'blocked or over-budget action batch');
 return batch.ordered.map(e=>actions.get(e.eventId));
}
