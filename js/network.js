import {can_recruit} from './party-relations.js';
import {is_neutral_chair} from './roles.js';
import {recruitment_is_banned} from './recruitment.js';
import {agenda_weights} from './agenda-domains.js';
import {cash_note} from './economy.js';

// Contacts are persistent IDs, never roster cards or action owners.
export const NETWORK_LIMIT=7;
export function network_full(p){return (p.networkContacts?.length||0)>=NETWORK_LIMIT;}
export function network_contacts(g,i){
 const ids=g.players[i].networkContacts||[];
 return ids.map(id=>g.data.roster.find(c=>c.id===id)).filter(Boolean);
}
export function network_support(g,i){
 if(!g.parliament||!g.agenda||!g.players[i].networkContacts?.length)return 0;
 const weights=agenda_weights(g.agenda);
 return .15*Math.min(2,network_contacts(g,i).filter(c=>c.domains.some(d=>weights[d]>0)).length);
}
export function network_groups(g,i){
 const p=g.players[i],owned=new Set(p.owned.map(c=>c.id)),external=new Set(p.networkContacts),used=new Set(g.used);
 const groups=(g.data.allianceDefinitions||[]).filter(d=>d.bloc);
 const states=new Map(g.data.allianceDefinitions?.filter(d=>d.category==='state').map(d=>[d.id,d.name]));
 const rows=new Map(groups.map(d=>[d.id,{...d,contacts:[],members:[],available:[]}]));
 for(const c of g.data.roster){
  if(is_neutral_chair(c))continue;
  const tags=c.allianceTags||[];
  const links=tags.filter(t=>rows.has(t));
  if(!links.length)continue;
  const status=owned.has(c.id)?'owned':external.has(c.id)?'external':used.has(c.id)||recruitment_is_banned(g,c.id)||!can_recruit(p.party,c)?'unavailable':c.tier>g.level?'level':'ready';
  const member={c,status,state:states.get(tags.find(t=>states.has(t))),links};
  for(const id of links){
   const r=rows.get(id);r.members.push(member);
   if(status==='owned'||status==='external')r.contacts.push(c);
   if(status==='ready')r.available.push(member);
  }
 }
 return [...rows.values()].sort((a,b)=>b.contacts.length-a.contacts.length);
}
export function network_state(g,i){
 const s=g.players[i].network;
 return s?.round===g.round?s:{round:g.round,offers:[],signed:null};
}
export function network_price(c){return c.tier+2;}
export function network_act(g,i,action,id){
 if(!['UPGRADE','DEPLOYMENT'].includes(g.phase))throw Error('invalid_phase');
 const p=g.players[i],s=network_state(g,i),rows=network_groups(g,i);
 if(s.signed||network_full(p))throw Error('network_limit');
 const r=rows.find(d=>d.id===(action==='network_draw'?id:s.group));
 if(!r?.contacts.length)throw Error('network_locked');
 if(action==='network_draw'){
  if(p.cash<1||!r.available.length)throw Error('network_unavailable');
  const pool=[...r.available],offers=[];
  while(pool.length&&offers.length<3)offers.push(pool.splice(Math.floor(g.random()*pool.length),1)[0].c.id);
  p.network={...s,group:id,offers};p.cash--;cash_note(p,'Network · '+r.name.zh);
  return;
 }
 const c=r.available.find(m=>m.c.id===id)?.c;
 if(action!=='network_sign'||!c||!s.offers.includes(id)||p.cash<network_price(c))throw Error('network_invalid');
 p.network={...s,signed:id,offers:[]};p.cash-=network_price(c);
 cash_note(p,'Network · '+c.name);
 (p.networkContacts??=[]).push(id);g.used.push(id);
}
export function network_cpu(g){
 const p=g.players[1];
 if(network_full(p)||p.cash<4||network_state(g,1).signed)return;
 const groups=network_groups(g,1).filter(r=>r.contacts.length&&r.available.length&&r.available.every(m=>network_price(m.c)+1<=p.cash));
 const rank=r=>Number(r.domains.includes(g.agenda?.domain))*3+Number(r.contacts.length<3)*2+r.available.filter(m=>m.links.length>1).length/r.available.length;
 const r=groups.sort((a,b)=>rank(b)-rank(a))[0];if(!r)return;
 network_act(g,1,'network_draw',r.id);
 const fit=m=>Number(m.c.domains.includes(g.agenda?.domain))*4+m.links.length+m.c.tier;
 const pick=r.available.filter(m=>p.network.offers.includes(m.c.id)).sort((a,b)=>fit(b)-fit(a))[0];
 network_act(g,1,'network_sign',pick.c.id);
}
