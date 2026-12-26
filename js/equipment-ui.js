import {EQUIPMENT_ITEMS} from './equipment-data.js';
import {equipment_phase,equipment_open,equipment_target,equipment_cash,equipment_compatible} from './equipment-shop.js';

function equipment_effect(id,t,level=0){
 const rates=EQUIPMENT_ITEMS[id].rates;
 if(!rates)return t('item_effect_'+id);
 const entries=Object.entries(rates);
 const percent=rate=>`${rate<0?'−':'+'}${Math.round(Math.abs(rate)*100)}%`;
 if(entries.length===4&&entries.every(([,values])=>values[level]===entries[0][1][level]))return `${t('equipmentAllActions')} ${percent(entries[0][1][level])}`;
 return entries.map(([action,values])=>`${t('equipmentAction_'+action)} ${percent(values[level])}`).join(' · ');
}

function equipment_tooltip(id,t,esc,upgraded=false){
 const item=EQUIPMENT_ITEMS[id];
 const details=t('item_detail_'+id),special=t('item_exclusive_'+id);
 const specialty=item.specialty;
 const level=upgraded?1:0;
 const conditional=specialty?`<span>${esc(t(specialty.domain))}${esc(t('equipmentSpecialty'))} · ${esc(t('equipmentAction_'+specialty.action))} +${Math.round(specialty.rates[level]*100)}%${upgraded?'':` / ${esc(t('equipmentUpgraded'))} +${Math.round(specialty.rates[1]*100)}%`}</span>`:'';
 const personal=item.exclusiveRates?Object.entries(item.exclusiveRates).map(([action,rates])=>
  `<strong class="equipment-exclusive">${esc(t('equipmentPerson_'+id))} · ${esc(t('equipmentAction_'+action))} +${Math.round(rates[level]*100)}%${upgraded?'':` / ${esc(t('equipmentUpgraded'))} +${Math.round(rates[1]*100)}%`}</strong>`).join(''):'';
 const effects=item.rates?`<span class="equipment-effect-row"><span>${esc(t('equipmentNormal'))}</span><strong>${esc(equipment_effect(id,t))}</strong></span><span class="equipment-effect-row"><span>${esc(t('equipmentUpgraded'))}</span><strong>${esc(equipment_effect(id,t,1))}</strong></span>${upgraded?'':`<small>${esc(t('equipmentUpgradeHint'))}</small>`}`:`<span>${esc(equipment_effect(id,t))}</span>`;
 return `<span class="equipment-tooltip" role="tooltip"><b>${esc(t('item_'+id))}${upgraded?' · '+esc(t('equipmentUpgraded')):''}</b>${effects}${conditional}${personal}
 ${details!=='item_detail_'+id?`<span>${esc(details)}</span>`:''}
 ${item.exclusive&&special!=='item_exclusive_'+id?`<strong class="equipment-exclusive">${esc(special)}</strong>`:''}</span>`;
}

export function equipment_card(game,c,t,esc){
 const owner=game?.players.find(p=>p.owned.some(card=>card.id===c.id));
 const slots=owner?.equipment?.slots[c.id]||[null,null];
 const target=owner===game?.players[0]&&owner&&equipment_phase(game);
 return {
  attrs:`data-equipped="${slots.filter(Boolean).length}" data-equipment-party="${esc(c.party)}" ${target?`data-equipment-card="${esc(c.id)}"`:''}`,
  mask:target?`<div class="equipment-mask" hidden><div class="equipment-slots">${slots.map((piece,index)=>`<span class="equipment-hover"><button type="button" data-equipment-slot="${index}" class="${piece?'filled':''}">${piece?esc(t('item_'+piece.id))+(piece.upgraded?' · '+esc(t('equipmentUpgraded')):''):t('equipmentSlot')+' '+(index+1)}</button>${piece?equipment_tooltip(piece.id,t,esc,piece.upgraded):''}</span>`).join('')}<small></small></div></div>`:''
 };
}

export function equipment_sidebar(game,t,esc){
 if(!equipment_phase(game))return '';
 const state=equipment_open(game,0),item=EQUIPMENT_ITEMS[state.offer],p=game.players[0];
 return `<section class="equipment-shop"><h3>${t('equipmentShop')}</h3>
 <div class="equipment-offer equipment-hover" tabindex="0">${item?`<strong>${esc(t('item_'+state.offer))}</strong><div>${esc(t('item_flavor_'+state.offer))}</div><p>${esc(equipment_effect(state.offer,t))}</p>${item.exclusive?`<strong class="equipment-exclusive">${esc(t('item_exclusive_'+state.offer))}</strong>`:''}${equipment_tooltip(state.offer,t,esc)}`:t('equipmentSold')}</div>
 <div class="actions"><button data-equipment-action="equipment_buy" ${!item||equipment_cash(game,0)<item.price?'disabled':''}>${t('equipmentBuy')}${item?' · €'+item.price:''}</button><button data-equipment-action="equipment_refresh" ${state.refreshed||equipment_cash(game,0)<1?'disabled':''}>${state.refreshed?t('equipmentRefreshed'):t('equipmentRefresh')+' · €1'}</button></div>
 <h4>${t('equipmentInventory')}</h4><div class="equipment-inventory">${state.inventory.map(piece=>`<span class="equipment-hover"><button draggable="true" data-equipment-item="${piece.uid}">${esc(t('item_'+piece.id))}</button>${equipment_tooltip(piece.id,t,esc)}</span>${equipment_compatible(game,0,EQUIPMENT_ITEMS[piece.id])?'':`<button data-equipment-action="equipment_refund" data-uid="${piece.uid}">${t('equipment_refund')} · €${EQUIPMENT_ITEMS[piece.id].price}</button>`}`).join('')||'—'}</div>
 <div class="equipment-fallback" hidden><select aria-label="${t('equipmentTarget')}">${p.owned.filter(c=>!c.neutralChair).map(c=>`<option value="${esc(c.id)}">${esc(c.displayName||c.name)}</option>`).join('')}</select><button data-equipment-action="equipment_pick">${t('equipmentTarget')}</button></div>
 <small role="status" class="equipment-status"></small><dialog class="equipment-choice"></dialog></section>`;
}

function equipment_preserve_scroll(render){
 const scrollers=['.deployment-grid','#deployment-effects','#deployment-skills','.collection-scroll','.sidebar-scroll'];
 const positions=scrollers.map(selector=>{
  const el=document.querySelector(selector);
  return [selector,el?.scrollTop||0,el?.scrollLeft||0];
 });
 const left=window.scrollX,top=window.scrollY;
 const visible=[...document.querySelectorAll('[data-equipment-card]')].find(el=>{
  const rect=el.getBoundingClientRect();
  return rect.height>0&&rect.bottom>0&&rect.top<window.innerHeight;
 });
 const cardId=visible?.dataset.equipmentCard,cardTop=visible?.getBoundingClientRect().top;
 render();
 for(const [selector,y,x] of positions){
  const el=document.querySelector(selector);
  if(el){el.scrollTop=y;el.scrollLeft=x;}
 }
 const replacement=cardId&&[...document.querySelectorAll('[data-equipment-card]')].find(el=>el.dataset.equipmentCard===cardId);
 const restoredTop=replacement?window.scrollY+replacement.getBoundingClientRect().top-cardTop:top;
 window.scrollTo({left,top:restoredTop,behavior:'instant'});
}

export function equipment_bind({getGame,getIds,render,t,loc,esc}){
 let picked=null,dragging=null,shown=null,choice=null;
 let tooltip=null,tooltipAnchor=null;
 const hideTooltip=()=>{
  if(tooltip?.matches(':popover-open'))tooltip.hidePopover();
  if(tooltip)tooltip.hidden=true;
  tooltipAnchor=null;
 };
 const openTooltip=anchor=>{
  const source=anchor?.querySelector(':scope > .equipment-tooltip');
  if(!source||dragging!==null){hideTooltip();return;}
  if(tooltipAnchor===anchor)return;
  hideTooltip();
  tooltip??=Object.assign(document.createElement('div'),{className:'equipment-tooltip equipment-tooltip-floating'});
  tooltip.setAttribute('popover','manual');
  tooltip.setAttribute('role','tooltip');
  if(!tooltip.isConnected)document.body.append(tooltip);
  tooltip.innerHTML=source.innerHTML;
  tooltip.hidden=false;
  tooltip.style.left='0px';tooltip.style.top='0px';
  tooltip.showPopover?.();
  const rect=anchor.getBoundingClientRect(),box=tooltip.getBoundingClientRect(),gap=10;
  let left=rect.left-box.width-gap;
  if(left<gap)left=rect.right+gap;
  left=Math.max(gap,Math.min(left,window.innerWidth-box.width-gap));
  const top=Math.max(gap,Math.min(rect.top,window.innerHeight-box.height-gap));
  tooltip.style.left=left+'px';tooltip.style.top=top+'px';
  tooltipAnchor=anchor;
 };
 document.addEventListener('mouseover',event=>openTooltip(event.target.closest('.equipment-hover')));
 document.addEventListener('mouseout',event=>{
  if(tooltipAnchor&&!tooltipAnchor.contains(event.relatedTarget))hideTooltip();
 });
 document.addEventListener('focusin',event=>openTooltip(event.target.closest('.equipment-hover')));
 document.addEventListener('focusout',hideTooltip);
 document.addEventListener('scroll',hideTooltip,true);
 globalThis.addEventListener?.('resize',hideTooltip);
 document.addEventListener('dragstart',hideTooltip);
 const cardOf=el=>el.closest('.card-bookmarks')?null:el.closest('[data-equipment-card]');
 const status=msg=>{const el=document.querySelector('.equipment-status');if(el)el.textContent=t(msg);};
 const execute=(action,args)=>{
  try{getGame().command(action,args);picked=null;dragging=null;choice=null;show(null);equipment_preserve_scroll(render);status('equipmentDone');
   if(action==='equipment_assign'){
    const card=[...document.querySelectorAll('[data-equipment-card]')].find(el=>el.dataset.equipmentCard===args.id);
    if(card){
     card.classList.add('equipment-confirmed');
     const slot=card.querySelector('[data-equipment-slot="'+args.slot+'"]');
     if(slot){
      const note=document.createElement('span');
      note.className='slot-receipt';note.textContent=slot.textContent.trim();
      card.append(note);note.addEventListener('animationend',()=>note.remove());
     }
    }
   }
  }
  catch(err){status(err.message);}
 };
 function show(card,slot){
  if(shown&&shown!==card)shown.querySelector('.equipment-mask').hidden=true;
  shown=card;
  if(!card)return {};
  const target=equipment_target(getGame(),0,dragging??picked,card.dataset.equipmentCard,getIds());
  const mask=card.querySelector('.equipment-mask');
  mask.hidden=!target.item;
  const upgrading=target.availableSlots?.some(index=>target.slots[index]);
  mask.querySelector('small').textContent=target.valid?(upgrading?t('equipmentUpgrade'):target.slots?'':t('equipmentUse')):t('equipment_unavailable');
  mask.querySelectorAll('[data-equipment-slot]').forEach(el=>{
   el.disabled=!target.valid||(target.slots&&!target.availableSlots.includes(Number(el.dataset.equipmentSlot)));
   el.classList.toggle('over',el===slot&&!el.disabled);
  });
  return target;
 }
 function give(uid,id,slot){
  const ids=getIds(),target=equipment_target(getGame(),0,uid,id,ids);
  if(!target.valid){status('equipment_unavailable');return;}
  const args={uid,id,slot,ids};
  if(target.routes){
   choice=args;
   openChoices(target.routes.map(r=>[r.id,`${loc(r.name)} +${r.amount}`]),'route');
  }else if(target.slots&&slot===undefined){
   choice=args;openChoices(target.availableSlots.map(n=>[n,target.slots[n]?t('equipmentUpgrade'):t('equipmentSlot')+' '+(n+1)]),'slot');
  }else execute('equipment_assign',args);
 }
 function openChoices(options,key){
  const dialog=document.querySelector('.equipment-choice');
  dialog.innerHTML=`<form method="dialog">${options.map(([v,label])=>`<button type="button" data-equipment-option="${esc(v)}" data-equipment-key="${key}">${esc(label)}</button>`).join('')}<button>${t('equipmentCancel')}</button></form>`;
  dialog.showModal();
 }
 document.addEventListener('click',event=>{
  const el=event.target,action=el.closest('[data-equipment-action]'),piece=el.closest('[data-equipment-item]'),option=el.closest('[data-equipment-option]'),slot=el.closest('[data-equipment-slot]'),card=cardOf(el);
  if(!action&&!piece&&!option&&!slot&&!(card&&picked!==null&&equipment_phase(getGame())))return;
  event.stopImmediatePropagation();
  if(piece){
   picked=Number(piece.dataset.equipmentItem);show(null);
   document.querySelector('.equipment-fallback').hidden=false;
   document.querySelectorAll('[data-equipment-item]').forEach(button=>button.setAttribute('aria-pressed',String(button===piece)));
  }else if(action?.dataset.equipmentAction==='equipment_pick')give(picked,document.querySelector('.equipment-fallback select').value);
  else if(action)execute(action.dataset.equipmentAction,{uid:Number(action.dataset.uid)});
  else if(option&&choice){
   const key=option.dataset.equipmentKey,value=option.dataset.equipmentOption;
   execute('equipment_assign',{...choice,[key]:key==='slot'?Number(value):value});
  }else if(slot&&card)give(picked,card.dataset.equipmentCard,Number(slot.dataset.equipmentSlot));
  else if(card)show(card);
 },true);
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'){hideTooltip();if(!document.querySelector('.equipment-choice')?.open){picked=null;show(null);}}
 });
 document.addEventListener('dragstart',event=>{
  const piece=event.target.closest('[data-equipment-item]');if(!piece)return;
  dragging=Number(piece.dataset.equipmentItem);event.dataTransfer.effectAllowed='copy';event.dataTransfer.setData('application/x-kp-equipment',piece.dataset.equipmentItem);
 });
 document.addEventListener('dragover',event=>{
  if(dragging===null)return;
  const card=cardOf(event.target),slot=event.target.closest('[data-equipment-slot]'),target=show(card,slot);
  if(card){event.preventDefault();event.dataTransfer.dropEffect=target.valid&&(!target.slots||(slot&&!slot.disabled))?'copy':'none';}
 });
 document.addEventListener('drop',event=>{
  const card=cardOf(event.target);if(!card||dragging===null)return;
  event.preventDefault();
  const uid=Number(event.dataTransfer.getData('application/x-kp-equipment'));
  const slot=event.target.closest('[data-equipment-slot]');
  const target=equipment_target(getGame(),0,uid,card.dataset.equipmentCard,getIds());
  if(uid===dragging&&(!target.slots||slot))give(uid,card.dataset.equipmentCard,slot?Number(slot.dataset.equipmentSlot):undefined);
  dragging=null;show(null);
 });
 document.addEventListener('dragend',()=>{dragging=null;show(null);});
 return ()=>{hideTooltip();picked=null;dragging=null;choice=null;show(null);};
}
