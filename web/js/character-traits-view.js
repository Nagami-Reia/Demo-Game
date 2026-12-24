import {character_trait,trait_options,trait_own_routes} from './character-traits.js';
export function trait_preview_view(game,ids,t,loc,esc){
 const options=trait_options(game,0,ids);
 const cards=game.players[0].owned.filter(c=>ids.includes(c.id)&&character_trait(game,c.id));
 return cards.length?`<section class="character-traits"><h4>${t('characterTraits')}</h4><p>${cards.some(c=>!character_trait(game,c.id).personalGrowth)?t('traitAcquireRule'):''}</p>${cards.map(c=>{
  const def=character_trait(game,c.id);
  const target=options.find(option=>option.source===c.id);
  const warning=def.personalGrowth?'':!trait_own_routes(game,0,c.id).length?t('traitNoOwnGrowth'):target&&!target.options.length?t(def.target==='own_route'?'traitNoOwnAlliance':def.kind==='amplify'?'traitNoProducer':'traitNoTarget'):'';
  const layers=game.players[0].traits?.personalLayers?.[c.id]??0;
  const personal=def.personalGrowth?` · ${layers}/100 ${t('layers')} (+${Math.floor(layers/10)*5}%)`:'';
  return `<p><b>${esc(c.displayName||c.name)}</b>${personal}<br><strong>${esc(loc(def.triggerText||def.trigger))}</strong> · ${esc(loc(def.text||def.description))}${warning?`<br><span class="trait-warning">${esc(warning)}</span>`:''}</p>`;
 }).join('')}</section>`:'';
}
export function trait_selection_view(game,t,loc,esc){
 if(!game.negotiation)return '';
 const options=trait_options(game,0,game.negotiation.ids);
 return `${trait_preview_view(game,game.negotiation.ids,t,loc,esc)}${options.length?`<div class="trait-targets">${options.map(o=>
  `<label><span>${esc(o.card.displayName||o.card.name)}</span><select data-trait-source="${esc(o.source)}" aria-label="${esc(o.card.displayName||o.card.name)}">
   ${o.options.length?o.options.map(c=>`<option value="${esc(c.id)}">${esc(loc(c.label))}</option>`).join(''):`<option value="">${t('traitNoTarget')}</option>`}
  </select></label>`).join('')}</div>`:''}`;
}
export function trait_result_view(result,t,loc,esc){
 const rows=(result.characterTraits||[]).flatMap((rt,player)=>(rt?.events||[]).map(e=>({...e,player})));
 if(!rows.length)return '';
 return `<details class="character-traits"><summary>${t('characterTraits')} · ${rows.length}</summary>${rows.map(row=>{
  const name=result.teams[row.player].find(c=>c.id===row.source);
  return `<p>${t(row.player?'cpu':'you')} · ${esc(name?.displayName||name?.name||row.source)} · ${row.kind==='layers'?`${esc(loc(row.name))} +${row.amount} ${t('layers')}${row.personal?' ('+row.to+'/100)':''}`:row.kind==='cash'?`+${row.amount}€`:row.kind==='item'?esc(t('item_'+row.item)):t('traitRescue')}</p>`;
 }).join('')}</details>`;
}
