// Inputs are the opposition's own delegation and notebook, plus published material.
// All weights are game assumptions. No access to Game, player drafts, or the RNG.
export function week_opponent(input){
 const {stage,team,party,agenda,parties,forecast,previous,round}=input
 const meeting=stage==='meeting',debate=stage==='debate'
 if(!meeting&&!debate&&stage!=='mobilize')throw Error('invalid_week_stage')
 const subjects=input.subjects||['资金来源','执行权限','实施期限','监督复审']
 const domains=input.domains||[['economy','housing'],['justice','security','foreign'],['transport','social','education','health'],['digital','research','climate','justice']]
 const lean=({AfD:[1.6,1.3,0,.4],Linke:[1,0,1.8,.4],'Grüne':[.4,.6,.7,1.7]})[party]||[0,0,0,0]
 const bound=(x,max)=>Math.max(0,Math.min(max,x))
 const ratings=parties.map((p,j)=>({p,v:Number.isFinite(forecast?.[j])?bound(forecast[j],100):50}))
 const sizes=input.seatCounts??parties.map(()=>100)
 const totalSeats=sizes.reduce((a,b)=>a+b,0)
 const target=input.rule==='twoThirds'?2/3:.5
 const margin=ratings.reduce((n,r,i)=>n+(r.v/100-target)*sizes[i],0)
 // Address a wavering caucus first. A strong majority requires finding dissent
 // among likely yes voters, while a narrow lead calls for holding undecideds.
 const pivot=margin>30?62:margin< -30?45:52
 const candidates=team.filter(c=>c?.id)
 const bill=meeting?null:input.bill
 const gaps=bill?input.gaps:null
 const risk=bill&&input.subjects?subjects.map((_,k)=>Math.max(0,bill[k]-bill[k+4])+.5*(2-bill[k+8])+(k===input.guard?1:0)):bill?[
  Number(!bill[3])+Number(bill[1]>bill[0])+.5*Number(!bill[2]),
  Number(bill[7]!==1)+Number(bill[2]===2),
  Number(bill[4]+bill[0]>=bill[6])+Number(!bill[10])+.5*Number(!bill[5]),
  Number(!bill[8])+Number(!bill[9])+.5*Number(!bill[11])
 ]:[0,0,0,0]
 const urgency=subjects.map((_,k)=>{
  const relevant=domains[k].includes(agenda?.domain)||k===0&&agenda?.procedure==='budget'
  const followup=previous?.focus===k&&(meeting||gaps?.[k]) ? .7 : 0
  return lean[k]+risk[k]+(bill&&input.review===k?5:0)+(relevant?1.5:0)+followup+(gaps?.[k]?12:0)
 })
 const topicFit=(c,k)=>Number(domains[k].some(d=>c.domains?.includes(d)))
 const skill=(c,key)=>bound(Number.isFinite(c[key])?c[key]:2,5)
 const meetingSkill=(c,k,fallback)=>Number.isFinite(c[k])?3+meetingModifier(c[k])*.6:fallback
 const baseAbility=c=>meeting ? .45*skill(c,'leadership')+.35*skill(c,'expertise')+.2*meetingSkill(c,'voteWhip',skill(c,'leadership')):
  debate ? .55*skill(c,'oratory')+.45*skill(c,'expertise'):
  .55*skill(c,'negotiation')+.2*skill(c,'leadership')+.25*meetingSkill(c,'voteWhip',skill(c,'negotiation'))
 const ability=(c,p,v)=>{
  const base=baseAbility(c)
  if(debate)return base
  if(meeting)return .5*base+.3*meetingSkill(c,'chairing',base)+.2*meetingSkill(c,'organizing',base)
  const role=p===c.party?'organizing':'outreach'
  const roleSkill=role==='outreach'&&Number.isFinite(c.outreachByParty?.[p])?3+.6*meetingModifier(c.outreachByParty[p]):meetingSkill(c,role,base)
  const swing=Math.max(0,1-Math.abs(v-50)/30)*.3
  return .45*base+(.55-swing)*roleSkill+swing*meetingSkill(c,'persuasion',base)
 }
 let best=null,utility=-Infinity
 // Round order is a deterministic tie break among equally suitable delegates.
 for(let i=0;i<Math.max(1,candidates.length);i++){
  const c=candidates[(i+Math.max(0,(round|0)-1))%candidates.length]||{}
  for(const [focus,need] of urgency.entries()){
   const fit=topicFit(c,focus)
   for(const [index,{p,v}] of ratings.entries()){
    const access=c.party===p?1.15:previous?.party===p ? .45:0
    const outreach=meeting?(p===party?4:0):access-Math.abs(pivot-v)/9
    const carry=previous?.speaker===c.id&&previous?.focus===focus ? .6:0
    const score=(input.seatCounts?Math.log(sizes[index]/100)*.65:0)+need+ability(c,p,v)+fit*(debate?1.5:.75)+outreach+carry
    if(score<=utility)continue
    utility=score
    const leverage=(ability(c,p,v)-2)*.7+fit*.6+(gaps?.[focus] ? .85:0)+carry*.5
    const pressure=c.id?bound(Math.round(1+leverage+(meeting?0:Math.max(-1,1-Math.abs(v-pivot)/20))),4):0
    const label=!c.id?'暂无可出席成员':meeting?'召集工作组，核对'+subjects[focus]:
     debate?'就'+subjects[focus]+(gaps?.[focus]?'的缺口提出质询':'要求进一步说明'):
     '联络 '+p+' 党团，争取就'+subjects[focus]+'保留意见'
    best={speaker:c.id??null,focus,party:p,pressure,label}
   }
  }
 }
 return best??{speaker:null,focus:0,party,pressure:0,label:'暂无可联络党团'}
}

// The weekly roles share one curve. Missing ratings are neutral, zero is a valid rating.
export function meetingModifier(value){
 return [-3.5,-2.5,-2,-1,-.5,0,.5,1,2,2.5,3.5][Math.max(0,Math.min(10,Math.round(value??5)))]??0
}
