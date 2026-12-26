// Parliamentary receipts are integer tenths of a round point. The caller owns
// ballot generation and persistence. Neither polling nor round power is paid here.
export const WEEK_SCORE_RULES=Object.freeze({
 version:'week-role-v1',substance:10,organization:8,votes:10,verdict:6,
 votesForFullPressure:8,brokenPromiseCost:2
});

export function week_joint_commitment(signers,promises,text){
 if(signers?.length!==2||signers[0]===signers[1])return;
 const [leadId,partnerId]=signers;
 const joint=promises.filter(p=>signers.every(id=>p.signers?.includes(id)));
 if(!joint.length)return;
 return {leadId,partnerId,kept:joint.every(p=>Object.entries(p.patch).every(([i,v])=>text[i]===v))};
}

function week_government_receipts(input,add){
 const {goals,retained,prep,need,broken,yesVotes,seats,passed,question}=input;
 const r=WEEK_SCORE_RULES;
 add('substance','自主达成并保留目标',retained/goals);
 // Consultation is already included in prep. Commitments are excluded from goals.
 add('organization','答辩准备与履约',Math.min(1,prep/need)-broken*r.brokenPromiseCost/r.organization);
 add('votes','实际赞成席位',yesVotes/seats);
 add('verdict',question?'答复获认可':'议案通过',Number(passed));
}

function week_opposition_receipts(input,add){
 const {question,challenged,gap,repaired,changed,blocked,noVotes,newNo,seats,passed,represented}=input;
 const r=WEEK_SCORE_RULES;
 // One award per challenge. Acceptance replaces the discovery award, never stacks.
 const oversight=!challenged?0:gap?(repaired?1:.6):changed?.5:0;
 add('substance',repaired?'纠正核查缺口':gap?'揭示核查缺口':question?'争取补充答复':'争取补充条款',oversight);
 add('organization','定向施压减少赞成票',blocked/r.votesForFullPressure);
 // Never count abstentions as votes against, or pay for converted votes twice.
 add('votes','反对席位（扣除施压转票）',represented?(noVotes-newNo)/seats:0);
 add('verdict',question?'答复未获认可':'阻止议案',Number(represented&&!passed));
}

// Each side has the same maximum but a separate rubric. Persist primitives so
// the receipt can be recomputed after the caucus and proposed text have changed.
export function week_score(input){
 const {goals,retained,need,yesVotes,noVotes,seats,blocked,newNo}=input;
 if(![goals,retained,need,yesVotes,noVotes,seats,blocked,newNo,input.broken,input.prep].every(Number.isFinite)||
    goals<=0||need<=0||seats<=0||retained<0||retained>goals||noVotes<newNo||newNo<0||
    blocked<newNo||yesVotes<0||yesVotes+noVotes>seats||yesVotes+blocked>seats||input.broken<0)throw Error('invalid_week_score');
 const r=WEEK_SCORE_RULES;
 function receipt(role,evaluate){
  const entries=[];
  evaluate(input,(key,label,ratio)=>{
   const limit=r[key],ticks=Math.round(limit*Math.min(1,Math.max(0,ratio)));
   entries.push({key,label,limit,ticks});
  });
  return {role,entries};
 }
 const sides=[receipt('government',week_government_receipts),receipt('opposition',week_opposition_receipts)];
 const [left,right]=sides.map(side=>side.entries.map(row=>[row.label,row.ticks]));
 const points=[left,right].map(rows=>rows.reduce((sum,row)=>sum+row[1],0));
 return {left,right,points,scoring:{version:r.version,input:{...input},sides}};
}
