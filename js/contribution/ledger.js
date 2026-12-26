import {PCS_VERSION,PCS_CHANNELS,pcsCheck,pcsId,pcsEvent} from '../core/contracts.js';
import {calculateContribution} from './formula.js';

export class ContributionLedger {
 #rows=new Map();
 constructor(snapshot){
  if(snapshot===undefined)return;
  pcsCheck(snapshot?.version===PCS_VERSION&&Array.isArray(snapshot.entries),'snapshot');
  for(const item of snapshot.entries){
   const restored=this.append(item);
   pcsCheck(restored.final===item.final,'snapshot total');
  }
 }
 append(entry){
  pcsEvent(entry);
  const {id,round,phase,source,side,channel,subtype,target,base,actionCoefficient=1,executionCoefficient=1,modifiers=[],visibility='private'}=entry;
  pcsCheck(Object.hasOwn(PCS_CHANNELS,subtype)&&PCS_CHANNELS[subtype]===channel,'channel');
  pcsCheck(pcsId(source?.id)&&pcsId(source.type)&&pcsId(target?.id)&&pcsId(target.type),'provenance');
  pcsCheck(['private','public'].includes(visibility),'visibility');
  const row=structuredClone({id,round,phase,source,side,channel,subtype,target,base,actionCoefficient,executionCoefficient,modifiers,visibility});
  Object.assign(row,calculateContribution(row));
  const old=this.#rows.get(id);
  if(old)pcsCheck(JSON.stringify(old)===JSON.stringify(row),'conflicting event '+id);
  else this.#rows.set(id,row);
  return structuredClone(row);
 }
 query(filter={}){
  const found=[...this.#rows.values()].filter(r=>Object.entries(filter).every(([k,v])=>{
   if(k==='characterId')return r.source.characterId===v;
   if(k==='target')return typeof v==='string'?r.target.id===v:r.target.id===v.id&&r.target.type===v.type;
   return r[k]===v;
  }));
  return structuredClone(found);
 }
 getByCharacter(characterId){return this.query({characterId});}
 getBySide(side){return this.query({side});}
 getByChannel(channel){return this.query({channel});}
 getByTarget(target){return this.query({target});}
 getTotal(filter={}){
  const total=this.query(filter).reduce((n,row)=>n+row.final,0);
  pcsCheck(Number.isFinite(total),'total');
  return total;
 }
 snapshot(){return {version:PCS_VERSION,entries:this.query()};}
}
