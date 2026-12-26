import {combined_relations} from './combination-groups.js';
import {card_facts} from './card-facts.js';
// Explicit snapshot IDs keep gameplay categories independent of translated labels and artwork.
const caucusTopics=[
 ["government", "外交事务与欧洲", "Foreign & EU affairs", "Auswärtiges und Europa", "foreign", ["working_group_cc6f195f882f", "working_group_e3f90311177b", "working_group_3a1360e954c0", "working_group_efc8689ed9f8", "working_group_502bf706a3f9", "working_group_8e4e66bf7481"]],
 ["opposition", "外交事务与欧洲", "Foreign & EU affairs", "Auswärtiges und Europa", "foreign", ["working_group_b83aee49501e", "working_group_f52eb53a12e4", "working_group_b0f31bd8bd36"]],
 ["government", "国防与人权", "Defence & human rights", "Verteidigung und Menschenrechte", "security foreign", ["working_group_3ae1a45fe7aa", "working_group_77b8682f6abe", "working_group_2a530baec6d2", "working_group_edec2f20a556"]],
 ["opposition", "国防与人权", "Defence & human rights", "Verteidigung und Menschenrechte", "security foreign", ["working_group_cf62c73c40b3", "working_group_fc11e044caea"]],
 ["government", "法律与议事", "Law & procedure", "Recht und Verfahren", "justice security", ["working_group_a2bf2d75c59e", "working_group_dfd483f631e4", "working_group_2180c606f6ce", "working_group_51c4c46571ae", "working_group_92a98cef5f07"]],
 ["opposition", "法律与议事", "Law & procedure", "Recht und Verfahren", "justice security", ["working_group_42cc5758ac61", "working_group_f6924f81187b", "working_group_58233fe81ee5"]],
 ["government", "内政", "Interior", "Inneres", "security", ["working_group_1b0c239db0fd", "working_group_2c7ba000df5b"]],
 ["opposition", "内政", "Interior", "Inneres", "security", ["working_group_013e5077ee1f"]],
 ["government", "财政", "Finance", "Finanzen", "economy", ["working_group_758e06a4058e", "working_group_5d193049201c"]],
 ["opposition", "财政", "Finance", "Finanzen", "economy", ["working_group_2343201e02b7"]],
 ["government", "预算", "Budget", "Haushalt", "economy", ["working_group_8b1868e922cb", "working_group_b15c18931c20"]],
 ["opposition", "预算", "Budget", "Haushalt", "economy", ["working_group_fbe096b8c383"]],
 ["government", "经济与能源", "Economy & energy", "Wirtschaft und Energie", "economy climate", ["working_group_eb3623fb396b", "working_group_e6264eea08e7", "working_group_fd802e3cb4be", "working_group_dc452beb4a74"]],
 ["opposition", "经济与能源", "Economy & energy", "Wirtschaft und Energie", "economy climate", ["working_group_86bad8fa971d", "working_group_6944ca369a2f"]],
 ["government", "气候与农业", "Climate & agriculture", "Klima und Landwirtschaft", "climate agriculture", ["working_group_159f49f610f4", "working_group_8d1192f10f80", "working_group_ed7a2e23ab87", "working_group_5cafa078a98b"]],
 ["opposition", "气候与农业", "Climate & agriculture", "Klima und Landwirtschaft", "climate agriculture", ["working_group_2c7249d82d68", "working_group_e2f2067b8108"]],
 ["government", "交通与住房", "Transport & housing", "Verkehr und Wohnen", "transport housing economy", ["working_group_abe2b11ee105", "working_group_f792faf5fc0f", "working_group_a1844cf9e08a", "working_group_3eff8947be7b"]],
 ["opposition", "交通与住房", "Transport & housing", "Verkehr und Wohnen", "transport housing economy", ["working_group_00bfdcce2ddc", "working_group_34a40005c20a"]],
 ["government", "数字化与科研", "Digital & research", "Digitales und Forschung", "digital research", ["working_group_59d17bbf1ed5", "working_group_8f66c73e1ad5", "working_group_27c55dc1cbd1", "working_group_49e47bf2c41d"]],
 ["opposition", "数字化与科研", "Digital & research", "Digitales und Forschung", "digital research", ["working_group_10986cacfa53", "working_group_8846446217d6"]],
 ["government", "劳动与社会保障及卫生", "Labour & health", "Arbeit und Soziales, Gesundheit", "social health", ["working_group_4f114af6def4", "working_group_eed2c2505196", "working_group_e2e33b98a03e", "working_group_61c230d9364b"]],
 ["opposition", "劳动与社会保障及卫生", "Labour & health", "Arbeit und Soziales, Gesundheit", "social health", ["working_group_269f8db332f3", "working_group_f9abfd0847ba"]],
 ["government", "教育与文化", "Education & culture", "Bildung und Kultur", "education culture social", ["working_group_cb521ac80e1b", "working_group_7abf88eb4a22", "working_group_9368d5b99901", "working_group_4484fc492516", "working_group_3f94df42729f", "working_group_ecbab470c631"]],
 ["opposition", "教育与文化", "Education & culture", "Bildung und Kultur", "education culture social", ["working_group_f96ffa308970", "working_group_6a4cd83f5796", "working_group_65414fac8c1a"]]
];
export function caucus_data(data){
 if(data.caucusAliases||!data.allianceDefinitions?.length)return data;
 const defs=new Map(data.allianceDefinitions.map(d=>[d.id,d])),aliases={},routes=[];
 for(const [bloc,zh,en,de,domains,ids] of caucusTopics){
  const originals=ids.map(id=>defs.get(id)).filter(Boolean);
  if(!originals.length)continue;
  const first=originals[0],gov=bloc==='government';
  for(const d of originals)aliases[d.id]=first.id;
  const route={...first,bloc,organization:bloc,domains:domains.split(' '),
   name:{zh:(gov?'执政':'反对')+' · '+zh+'工作组',en:(gov?'Coalition':'Opposition')+' · '+en,de:(gov?'Koalition':'Opposition')+' · '+de},
   thresholds:[2,3],threshold:2,powerByTier:[.1,.3],layerRate:[1,3],
   sources:[...new Set(originals.flatMap(d=>d.sources||[]))],legacyLinkIds:originals.flatMap(d=>d.legacyLinkIds||[]),
   description:{zh:'持有 1 人解锁工作组人脉。上场 2 人激活，每轮 +1 层。3 人强化，每轮 +3 层。',en:'Same bloc and topic. 2 members +1 layer, 3 or more +3 per round.',de:'Gleiches Lager und Thema. 2 Mitglieder +1 Stufe, ab 3 +3 je Runde.'}};
  for(const key of ['cashByTier','refundUpgradeByTier','negativeEnvironmentReliefByTier'])if(first[key])route[key]=[first[key][0],first[key].at(-1)];
  if(first.incomeMinTier)route.incomeMinTier=2;
  routes.push(route);
 }
 if(!routes.length)return data;
 const tags=(data.allianceTags||[]).map(row=>({...row,formalGroups:row.tags.filter(id=>aliases[id]).map(id=>defs.get(id).name),tags:[...new Set(row.tags.map(id=>aliases[id]||id))]}));
 // Only a gameplay assignment. Never add inferred entries to the source records.
 const inferredGroups={},opposition=routes.filter(r=>r.bloc==='opposition');
 const assigned=new Set(tags.filter(row=>row.tags.some(id=>aliases[id])).map(row=>row.id));
 for(const c of data.roster||[]){
  if(!['Linke','AfD','SSW'].includes(c.party)||assigned.has(c.id))continue;
  const matches=opposition.filter(r=>r.domains.includes(c.domains?.[0]));
  const score=r=>c.domains.reduce((n,d,i)=>n+(r.domains.includes(d)?1/(i+1):0),0);
  const best=matches.sort((a,b)=>score(b)-score(a)||a.domains.length-b.domains.length)[0];
  if(!best)continue;
  inferredGroups[c.id]=best.id;
  const row=tags.find(t=>t.id===c.id);
  if(row)row.tags.push(best.id);
  else tags.push({id:c.id,tags:[best.id],evidence:[]});
 }
 return {...data,inferredGroups,caucusAliases:aliases,allianceDefinitions:[...data.allianceDefinitions.filter(d=>!aliases[d.id]),...routes],allianceTags:tags};
}
// A historical election identity never silently grants a current executive office.
export function apply_offices(data){
 data=caucus_data(data);
 if(!data.offices)return data;
 return {...data,roster:data.roster.map(c=>{
  const offices=data.offices.filter(o=>o.id===c.id&&o.status==='verified_current');
  const scopes={fraktion:1,party:.65,executive:.45,committee:.3};
  const neutralChair=offices.some(o=>o.scope==='presidium');const mandate=offices.filter(o=>scopes[o.scope]).toSorted((a,b)=>b.influence*scopes[b.scope]-a.influence*scopes[a.scope])[0];
  let tier=c.tier;
  if(offices.some(o=>o.role==='Bundeskanzler'||o.scope==='party'))tier=5;
  else if(offices.some(o=>['minister','fraktion','executive','presidium'].includes(o.scope)))tier=4;
  else if(tier>=4)tier=3; // game rarity based on verified active office, not personal worth
  if(c.assessment?.status==='official_profile_reviewed'&&Number.isInteger(c.assessment.tier))tier=c.assessment.tier;
  const links=combined_relations(data).filter(r=>r.a===c.id||r.b===c.id||r.members?.some(m=>m.id===c.id));const backgrounds=(data.backgrounds||[]).filter(b=>b.id===c.id);const domains=[...new Set([...c.domains,...backgrounds.flatMap(b=>b.domains),...offices.filter(o=>o.scope==='minister').flatMap(o=>o.domains)])];const facts=data.allianceTags&&data.allianceDefinitions?card_facts(c,data):null;const inactive=!!(facts&&tier<=2&&!facts.birthplace&&!facts.state&&!facts.groups.length&&!facts.professions.length);const allianceTags=[...new Set((data.allianceTags||[]).filter(r=>r.id===c.id).flatMap(r=>r.tags||[]))];const allianceMemberships=(data.allianceDefinitions||[]).filter(r=>allianceTags.includes(r.id)).map(r=>({id:r.id,name:r.name,category:r.category,organization:r.organization||null,sources:(data.allianceTags||[]).filter(t=>t.id===c.id).flatMap(t=>(t.evidence||[]).filter(e=>(data.caucusAliases?.[e.tag]||e.tag)===r.id).map(e=>e.source)).filter(Boolean)}));const qualifications=(data.allianceTags||[]).filter(r=>r.id===c.id).flatMap(r=>r.qualifications||[]);return {...c,tier,inactive,qualifications,allianceTags,allianceMemberships,inactiveReason:inactive?'LOW_TIER_EMPTY_PROFILE':null,partyPolicy:data.platforms?.[c.party]||null,neutralChair,offices,backgrounds,links,domains,mandate:mandate||null};
 })};
}
