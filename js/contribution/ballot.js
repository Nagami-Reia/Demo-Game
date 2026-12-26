// RD-62 and RD-63. Scale in contribution points; output in percentage points.
// A profile selects two independent half-saturation scales. No wallet access.
const ballotScales=Object.freeze({
 budget:[48,21],question:[29,32],security:[44,23],foreign:[34,28],
 climate:[38,26],social:[42,20],digital:[32,27],law:[40,24]
});
export function pcsResistance(points,scale,resistance,penetration=0){
 if(![points,scale,resistance,penetration].every(Number.isFinite)||points<0||scale<=0||resistance<0||penetration<0)
  throw new RangeError('invalid contribution resistance');
 return Math.tanh(points/scale)/(1+Math.max(0,resistance-penetration));
}
export function caucusConversion({totals,agenda,party,homes,centre,observer=null}){
 if(!Number.isFinite(centre)||![null,0,1].includes(observer))throw Error('invalid ballot context');
 const profile=['question','budget'].includes(agenda.procedure)?agenda.procedure:
  Object.hasOwn(ballotScales,agenda.domain)?agenda.domain:'law';
 const [pcScale,ocScale]=ballotScales[profile];
 const bloc=party==='SSW'?null:['CDU','CSU','SPD'].includes(party)?0:1;
 let logOdds=0,pull=0;
 for(const side of [0,1]){
  if(observer!==null&&observer!==side)continue;
  const {PC,OC}=totals[side];
  const home=homes[side]===party,aligned=bloc===side;
  const resistance=bloc===null?.35:aligned?.15:.85;
  // Home access reduces local resistance once. OC never alters the PC coefficient.
  logOdds+=(side===0?1:-1)*.52*pcsResistance(PC,pcScale,resistance,home?.15:0);
  if(aligned)pull=.23*pcsResistance(OC,ocScale,home?0:.65);
 }
 const p=Math.max(.001,Math.min(.999,centre/100));
 const shift=100*(1/(1+Math.exp(-(Math.log(p/(1-p))+logOdds)))-p);
 return {profile,centre,shift,final:centre+shift,pull,position:bloc===0?1:0};
}
// RD-15 conditional vote adapted to the game's five bands. Always draw three
// samples per seat so a pressure counterfactual uses the same electors.
export function caucusOdds(conversion,preference,abstain,absent){
 const {pull,position}=conversion;
 const support=(1-pull)*preference+pull*position;
 const absence=absent*(1-pull),neutral=abstain*(1-pull);
 const valid=(1-absence)*(1-neutral);
 return {absence,neutral,support,yes:valid*support,no:valid*(1-support),abstain:(1-absence)*neutral,absent:absence};
}
