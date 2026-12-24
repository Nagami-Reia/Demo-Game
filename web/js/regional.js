import {cash_note} from './economy.js';
import {is_neutral_chair} from './roles.js';

// The state ledger is permanent. Receipts refer only to this round.
const easternStates=new Set(['Brandenburg','Mecklenburg-Vorpommern','Sachsen','Sachsen-Anhalt','Thüringen']);
const regionalNames={
 'Nordrhein-Westfalen':['工业动员','协调成功 +1 层，跨党联署 +2。每层为协调与谈判增加谈判值的 1.2%。','全队分享 30%，联署再 +1','首次成功协调追加半次贡献'],
 Brandenburg:['基层动员','动员争取党团，民调下跌再 +2 层。每层动员 +1.3%。','减少负面民调冲击','动员扩散至其他党团'],
 Hamburg:['港口贸易','留用招募、购买装备、专家咨询每笔 +1 层，按层数回款。','同时经营两类货物开通联运','联运加成翻倍，含三类再获 €1'],
 Bayern:['财政自主','协调成功增层','谈判获得财政支援','每满20层解锁一档永久收入'],
 'Baden-Württemberg':['技术审查','采纳有效建议 +2 层','修正条款获得技术支持','专业咨询提高准备度'],
 Niedersachsen:['产业协作','跨领域协调成功增层','多领域行动增强','加成共享全队'],
 Sachsen:['技术突破','修正成功 +2 层','质询增强','修正增益加倍'],
 Berlin:['媒体中心','质询成功增层','放大正面民调','首次协调另加 0.25'],
 Thüringen:['逆势动员','落后时 +2 层','落后时行动增强','追赶增益加倍'],
 'Mecklenburg-Vorpommern':['地方韧性','行动失败增层','提高失败行动贡献','再提高保留比例'],
 'Rheinland-Pfalz':['联盟协调','跨党协调成功增层','多党谈判增强','效果共享全队'],
 'Schleswig-Holstein':['跨党协商','谈判成功增层','额外跨党动员','谈判增益加倍'],
 'Sachsen-Anhalt':['党团纪律','协调成功增层','同党成员额外强化','效果共享全队'],
 Saarland:['小组协同','谈判成功增层','本州搭档相互强化','谈判增益加倍'],
 Bremen:['小规模贸易','低阶成员成功行动增层','低阶成员强化','每轮首笔低阶招募返 €1']
};
export function regional_limit(d,fallback=999){
 return d?.regionalKey?Infinity:(d?.layerCap??fallback);
}
export function regional_plan(game,i,ids,route){
 const key=route.regionalKey;
 if(!key||!route.active)return null;
 const p=game.players[i],members=route.members,team=new Set(ids),count=route.count;
 const plan={round:game.round,id:route.id,key,count,members,events:[],support:[],miracle:0,trade:0,orders:0,kinds:[],paid:0};
 if(easternStates.has(key)){
  const east=new Set(game.data.allianceDefinitions.filter(d=>easternStates.has(d.regionalKey)).map(d=>d.id));
  const eligible=new Set(game.data.allianceTags.filter(r=>r.tags.some(t=>east.has(t))).map(r=>r.id));
  const seen=new Set();
  for(const c of p.owned){
   if(team.has(c.id)||seen.has(c.id)||!eligible.has(c.id)||c.inactive||is_neutral_chair(c))continue;
   seen.add(c.id);
   plan.support.push({id:c.id,name:c.name,tier:c.tier,add:Math.ceil((c.tier||1)/2),skill:c.expertise||0});
  }
  plan.miracle=Math.floor(plan.support.reduce((n,c)=>n+c.add,0)*(count>=4?1.5:1));
  plan.expertise=count>=5?plan.support.reduce((n,c)=>n+c.skill,0)*.1:0;
 }
 if(key==='Hamburg'||key==='Bremen'){
  let equipmentOrders=0;
  const retained=new Set(p.owned.map(c=>c.id));
  for(const r of game.logs||[]){
   if(r.round!==game.round||r.player!==i)continue;
   if(r.kind==='sold'&&retained.has(r.id)){
    if(r.tier<=2)plan.low=true;
    plan.trade+=r.amount;plan.orders++;if(!plan.kinds.includes('招募'))plan.kinds.push('招募');
   }
   if(r.kind==='faction_csu_refund')plan.trade-=r.amount;
   if(r.kind==='equipment_bought'){plan.trade+=r.amount;plan.orders++;equipmentOrders++}
   if(r.kind==='equipment_refund'){plan.trade-=r.amount;plan.orders--;equipmentOrders--}
  }
  if(equipmentOrders>0)plan.kinds.push('装备');
  plan.trade=Math.max(0,plan.trade);plan.orders=Math.max(0,plan.orders);
 }
 return plan;
}
export function region_now(game,i){
 const r=game.players[i].region;
 return r?.round===game.round?r:null;
}
export function region_gain(game,i,event,add){
 const r=region_now(game,i);
 if(!r||!add||r.events.some(e=>e.event===event))return;
 const p=game.players[i],ledger=p.alliances??={};ledger.layers??={};
 ledger.layers[r.id]=(ledger.layers[r.id]||0)+add;
 r.events.push({event,add});
}
function regional_trade(game,i){
 const r=region_now(game,i),p=game.players[i],layers=p.alliances?.layers?.[r.id]||0;
 const extra=r.count>=4&&r.kinds.length>=2?Math.min(5,r.count)-3:0;
 const due=Math.min(r.trade,Math.floor(r.trade*layers/(35+layers))+extra+Number(r.count>=5&&r.kinds.length===3));
 p.cash+=Math.max(0,due-r.paid);r.paid=Math.max(r.paid,due);cash_note(p,'贸易收入');
}
export function region_open(game,i,ids,routes){
 const route=routes.find(r=>r.active&&r.regionalKey);
 if(!route||region_now(game,i))return;
 const p=game.players[i],r=p.region=regional_plan(game,i,ids,route);
 region_gain(game,i,'奇迹',r.miracle);
 if(r.key==='Hamburg'){region_gain(game,i,'贸易订单',r.orders);regional_trade(game,i)}
 if(r.key==='Bremen'&&r.count>=3&&r.low){p.cash++;cash_note(p,'Bremen 补贴');r.paid++}
 if(r.key==='Thüringen'&&p.score<game.players[1-i].score)region_gain(game,i,'逆势',2);
}
export function region_consult(game,j){
 const r=region_now(game,0);
 if(r?.key!=='Hamburg'||r.events.some(e=>e.event==='咨询'+j))return;
 r.orders++;r.trade+=2;if(!r.kinds.includes('咨询'))r.kinds.push('咨询');
 region_gain(game,0,'咨询'+j,1);regional_trade(game,0);
}
export function region_layers(game,i){
 const r=region_now(game,i);
 return r?game.players[i].alliances?.layers?.[r.id]||0:0;
}
export function region_action(game,i,c,action,team){
 const r=region_now(game,i);if(!r)return 0;
 const m=r.members.includes(c.id),four=r.count>=4,five=r.count>=5,L=region_layers(game,i);
 let boost=m&&r.expertise?r.expertise/r.count:0;
 const rate=.2+L*.018;
 if(r.key==='Nordrhein-Westfalen'){
  if(action==='coordinate'||action==='negotiate')boost+=L*.012*(c.negotiation||3)*(m?1:four?.3:0);
  if(four)boost+=L*.004;
 }
 if(!four)return boost;
 switch(r.key){
  case 'Bayern':if(m&&action==='negotiate')boost+=rate;break;
  case 'Baden-Württemberg':if(m&&action==='amend')boost+=rate;break;
  case 'Niedersachsen':if((m||five)&&c.domains?.length>1)boost+=rate;break;
  case 'Sachsen':if(m&&(action==='scrutinize'||five&&action==='amend'))boost+=rate;break;
  case 'Thüringen':if(m&&game.players[i].score<game.players[1-i].score)boost+=rate*(five?2:1);break;
  case 'Rheinland-Pfalz':if((m||five)&&action==='negotiate'&&team.some(x=>x.party!==c.party))boost+=rate;break;
  case 'Schleswig-Holstein':if(m&&action==='negotiate')boost+=rate*(five?2:1);break;
  case 'Sachsen-Anhalt':if(m||five)boost+=c.party===game.players[i].party||five?rate:0;break;
  case 'Saarland':if(m)boost+=rate*(five&&action==='negotiate'?2:1);break;
  case 'Bremen':if(c.tier<=2)boost+=rate;
 }
 return boost;
}
export function region_after(game,i,c,row,team){
 const r=region_now(game,i);if(!r||!r.members.includes(c.id)||row.skipped)return;
 const a=row.action,k=r.key;
 if(!row.success){if(k==='Mecklenburg-Vorpommern')region_gain(game,i,row.id,1);return}
 const qualifies=({'Nordrhein-Westfalen':a==='coordinate',Bayern:a==='coordinate',Niedersachsen:a==='coordinate'&&c.domains?.length>1,Sachsen:a==='amend',Berlin:a==='scrutinize','Rheinland-Pfalz':a==='coordinate'&&team.some(x=>x.party!==c.party),'Schleswig-Holstein':a==='negotiate','Sachsen-Anhalt':a==='coordinate',Saarland:a==='negotiate',Bremen:c.tier<=2})[k];
 if(qualifies)region_gain(game,i,row.id,k==='Sachsen'?2:1);
}
export function region_description(r){
 const text=regionalNames[r.regionalKey];if(!text)return '';
 if(r.regionalKey==='Bremen')return text[0]+' · 3人 '+text[1]+'，'+text[3];
 return text[0]+' · 3人 '+text[1]+' · 4人 '+text[2]+' · 5人 '+text[3];
}
export function regional_receipt(r,total,preview=false){
 const label=regionalNames[r.key][0];
 const extra=r.miracle?' · 奇迹 '+r.support.length+' 人 +'+r.miracle+' 层':'';
 const trade=r.key==='Hamburg'?' · 货值 €'+r.trade+' · '+r.orders+' 笔':'';
 const growth=preview?'':' · 本轮即时合计 +'+r.events.reduce((n,e)=>n+e.add,0)+' 层';
 return label+' · '+r.count+'人 · '+total+' 层'+extra+trade+growth+(r.paid?' · 到账 €'+r.paid:'');
}
