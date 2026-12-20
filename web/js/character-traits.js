import {alliance_passive_generic} from './alliances.js';
import {equipment_open} from './equipment-shop.js';

export function character_trait(game,id){
 return game.data.characterTraits?.enabled?game.data.characterTraits.definitions.find(def=>def.id===id):null;
}
export function trait_own_routes(game,player,id){
 const tags=new Set((game.data.allianceTags||[]).filter(row=>row.id===id).flatMap(row=>row.tags||[]));
 const layers=game.players[player].alliances?.layers||{};
 return (game.data.allianceDefinitions||[]).filter(route=>tags.has(route.id)&&!alliance_passive_generic(route)&&(route.layerCap??999)>0)
  .map(route=>({...route,layers:layers[route.id]||0})).toSorted((a,b)=>a.layers-b.layers||a.id.localeCompare(b.id));
}
function trait_store(game,player){
 return game.players[player].traits??={version:2,receipts:{},rounds:{}};
}
function trait_round(game,player){
 const state=trait_store(game,player);state.rounds??={};state.receipts??={};
 return state.rounds[game.round]??={};
}
function trait_event(game,player,rt,event){
 rt.events.push(event);
 const card=game.players[player].owned.find(c=>c.id===event.source);
 game.log?.('character_trait',{player,...event,name:card?.displayName||card?.name||event.source});
}
function trait_gain(game,player,id,amount,rt){
 const route=trait_own_routes(game,player,id).find(r=>r.layers<(r.layerCap??999));
 if(!route)return;
 const state=game.players[player].alliances??={layers:{},credited:{},milestones:{}};
 state.layers??={};
 const after=Math.min(route.layerCap??999,route.layers+amount),add=after-route.layers;
 state.layers[route.id]=after;
 trait_event(game,player,rt,{source:id,kind:'layers',route:route.id,name:route.name,amount:add,from:route.layers,to:after});
}
function trait_trigger(game,player,def,rt){
 const count=rt.counts[def.id]||0;
 if(count>=def.limit)return;
 rt.counts[def.id]=count+1;
 trait_gain(game,player,def.id,def.amount,rt);
 if(def.cash){
  game.players[player].cash+=def.cash;
  trait_event(game,player,rt,{source:def.id,kind:'cash',amount:def.cash});
 }
 if(def.item&&!count){
  const equipment=equipment_open(game,player);
  equipment.inventory.push({uid:equipment.next++,id:def.item});
  trait_event(game,player,rt,{source:def.id,kind:'item',item:def.item});
 }
}
export function trait_acquired(game,player,card){
 if(!character_trait(game,card.id))return;
 const state=trait_store(game,player);
 if(state.receipts[card.id])return;
 state.receipts[card.id]={round:game.round};
 const rt=trait_round(game,player);
 rt.events??=[];
 trait_gain(game,player,card.id,8,rt);
}
export function trait_options(){return [];}
export function trait_validate(){return {};}
export function trait_prepare(game,player,ids){
 if(!game.data.characterTraits?.enabled)return;
 const rt=trait_round(game,player);
 if(rt.prepared)return;
 const events=rt.events||[];
 Object.assign(rt,{version:2,prepared:true,settled:false,ids:[...ids],events,seen:{},counts:{},efficiencyLayers:{}});
 // Freeze efficiency for this round; layers produced now improve the next round.
 for(const id of ids)rt.efficiencyLayers[id]=Math.max(0,...trait_own_routes(game,player,id).map(r=>r.layers));
 for(const id of ids){
  const def=character_trait(game,id);
  if(def?.trigger==='prepare')trait_trigger(game,player,def,rt);
 }
 trait_store(game,player).version=2;
}
export function trait_action_rate(game,player,id,action){
 if(!character_trait(game,id))return 0;
 const rt=trait_round(game,player),def=character_trait(game,id);
 if(rt.version!==2||!rt.prepared||!rt.ids.includes(id)||def.scaleAction!==action)return 0;
 return Math.min(.5,Math.floor((rt.efficiencyLayers[id]||0)/10)*.05);
}
export function trait_after_action(game,player,row){
 if(!game.data.characterTraits?.enabled)return;
 const rt=trait_round(game,player);
 if(rt.version!==2||!rt.prepared||rt.seen[row.id])return;
 rt.seen[row.id]=true;
 if(!row.success||row.skipped||!(row.powerContribution>0)||!rt.ids.includes(row.cardId))return;
 const def=character_trait(game,row.cardId);
 if(def?.trigger===row.action)trait_trigger(game,player,def,rt);
}
export function trait_settle(game,player){
 if(!game.data.characterTraits?.enabled)return null;
 const rt=trait_round(game,player);
 if(!rt.prepared)return null;
 rt.settled=true;return rt;
}
export function trait_lineup_value(game,player,ids){
 return Math.min(2,ids.reduce((sum,id)=>{
  const def=character_trait(game,id);
  if(!def)return sum;
  const own=trait_own_routes(game,player,id);
  return sum+(own.length?.2:0)+(def.cash?.15:0)+(def.item?.15:0)+
   (def.scaleAction?Math.min(.3,Math.max(0,...own.map(r=>r.layers))*.003):0);
 },0));
}
