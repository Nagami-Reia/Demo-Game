// Count only deployed junior members of the same canonical caucus. The best
// match wins, so overlapping memberships and duplicate aliases cannot stack.
// This is an action condition, never a writer of alliance layers or income.
export function pcsJuniorGroup(team,card){
 const junior=c=>c.tier===1||c.tier===2;
 if(!junior(card))return null;
 const groups=c=>(c.allianceMemberships||[]).filter(g=>g.category==='working_group'&&g.id);
 let best=null;
 for(const {id} of groups(card)){
  const members=new Set(team.filter(c=>junior(c)&&groups(c).some(g=>g.id===id)).map(c=>c.id));
  if(members.size>=2&&(!best||members.size>best.count||members.size===best.count&&id<best.id)){
   best={id,count:members.size};
  }
 }
 return best;
}
