import {NETWORK_LIMIT,network_full,network_contacts,network_support,network_groups,network_state,network_price} from './network.js';
export function network_panel(g,loc,esc,focus){
 const L=(zh,en,de)=>loc({zh,en,de});
 const rows=network_groups(g,0),s=network_state(g,0),p=g.players[0];
 const active=rows.filter(r=>r.contacts.length),r=active.find(d=>d.id===(focus||s.group))||active[0];
 const title=L('工作组人脉','Working groups','Arbeitsgruppen');
 const button=(a,id,name,off=false)=>`<button data-net="${a}" data-id="${esc(id)}" ${off?'disabled':''}>${esc(name)}</button>`;
 const open=button('open','',title+' · Network '+active.length+'/'+rows.length);
 if(!r)return open+'<dialog id="kp-network">'+button('close','','×')+' '+L('招募任一工作组成员即可解锁，包括替补。','Recruit any group member, including reserves.','Ein Gruppenmitglied genügt, auch auf der Bank.')+'</dialog>';
 const external=network_contacts(g,0),full=network_full(p);
 const signed=[...external,...p.owned].find(c=>c.id===s.signed);
 const line=({c,state,status,links},offer=false)=>{
 const note=links.filter(id=>id!==r.id).map(id=>loc(rows.find(x=>x.id===id).name)).join(' / ');
 const label={external:L('场外','External','Extern'),owned:L('已持有','Owned','Im Kader'),unavailable:L('不可招募','Unavailable','Gesperrt'),level:'Lv.'+c.tier,ready:'€'+network_price(c)}[status];
 return `<div class="net-row"><div><b>${esc(c.name)}</b><small>${esc([c.party,loc(state),'Lv.'+c.tier].filter(Boolean).join(' · '))}${note?' → '+esc(note):''}</small></div>${offer?button('network_sign',c.id,L('场外签约','External contract','Extern binden')+' €'+network_price(c),status!=='ready'||p.cash<network_price(c)):esc(label)}</div>`;
 };
 const offers=!full&&s.group===r.id?s.offers.map(id=>r.available.find(m=>m.c.id===id)).filter(Boolean):[];
 return open+`<dialog id="kp-network"><header><strong>NETWORK　/　${title}　·　€${p.cash}</strong>${button('close','',L('关闭','Close','Schließen'))}</header>
 <p>${L('持有 1 人建立联系，替补也算。上场 2 人激活，3 人强化。每次引荐最多 3 名，替换上一批。本轮限签 1 人，名单回合末失效。','One contact opens a group, including reserves. Deploy 2 to activate, 3 to strengthen. Each draw replaces all offers with up to 3 names. Sign once per round. Offers expire this round.','Ein Kontakt genügt, auch auf der Bank. 2 im Einsatz aktivieren, 3 verstärken. Bis zu 3 neue Vorschläge ersetzen alle bisherigen. Eine Verpflichtung pro Runde. Angebote verfallen am Rundenende.')}</p>
 <div class="net-external"><b>${L('场外联系人','External contacts','Externe Kontakte')} · ${external.length}/${NETWORK_LIMIT}</b>
 ${g.agenda?' · '+L('本轮每次行动','Per action','Pro Aktion')+' +'+network_support(g,0).toFixed(2):''}
 <div>${external.map(c=>esc(c.name)).join(' · ')||'—'}</div>
 <small>${L('签约后只在场外支援，可开新组，不进入编队或计算盟约人数。专业匹配本轮议题时，每人提供行动力 +0.15，合计最多 +0.30。','External contacts open groups without occupying slots or counting toward alliances. Each matching contact adds 0.15 action power, up to 0.30.','Externe Kontakte öffnen Gruppen, zählen aber weder zum Kader noch für Bündnisse. Pro passendem Fachgebiet +0,15 Aktionsstärke je Kontakt, höchstens +0,30.')}</small></div>
 <div class="net-grid"><div class="net-list">${active.map(d=>button('select',d.id,loc(d.name)+' · '+d.contacts.length,d===r)).join('')}</div>
 <section><b>${esc(loc(r.name))} · ${r.contacts.length}/${r.members.length}</b>
 <p>${esc(r.contacts.map(c=>c.name).join(' · '))}</p>
 ${signed?L('本轮已签约','Signed this round','Diese Runde verpflichtet')+' · '+esc(signed.name):full?L('场外名额已满','External roster full','Externe Plätze belegt'):button('network_draw',r.id,L('引荐','Introduce','Vorschlagen')+' €1 · '+r.available.length+L(' 人可签约',' eligible',' verfügbar'),!r.available.length||p.cash<1)}
 <div class="net-offers">${offers.map(m=>line(m,true)).join('')}</div>
 <hr>${r.members.map(m=>line(m)).join('')}</section></div></dialog>`;
}
