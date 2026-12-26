import {pcsCheck,pcsModifier} from '../core/contracts.js';

export function calculateContribution({base,actionCoefficient=1,executionCoefficient=1,modifiers=[]}){
 pcsCheck([base,actionCoefficient,executionCoefficient].every(n=>Number.isFinite(n)&&n>=0),'coefficients');
 pcsCheck(Array.isArray(modifiers),'modifiers');
 let flat=0,percent=0,multiplier=1;
 for(const m of modifiers){
  pcsModifier(m);
  if(m.operation==='add_flat')flat+=m.value;
  else if(m.operation==='add_percent')percent+=m.value;
  else multiplier*=m.value;
 }
 const raw=base*actionCoefficient*executionCoefficient;
 const adjusted=(raw+flat)*(1+percent)*multiplier;
 pcsCheck(Number.isFinite(adjusted),'overflow');
 return {raw,flat,percent,multiplier,final:Math.max(0,adjusted)};
}
