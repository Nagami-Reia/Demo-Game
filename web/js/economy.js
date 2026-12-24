/** Economy policy for Koalitionsprotokoll (integer game euros).
 * Unspent cash expires at the next funding phase.
 * Income bonuses start at the NEXT funding phase.
 * The controller owns atomic payment, the one-upgrade-per-round guard and
 * lastUpgradeRound. Budget posting and ledger updates mutate the wallet.
 *
 * Reference reviewed: Stronghold-Protocol's fan-game source, NOT official
 * Arknights source. Concepts reimplemented here, no source text copied:
 * https://github.com/sganggs/Stronghold-Protocol/blob/master/server/match/player/round.js
 * startRound: upgradePrice - 1 (floor 0) after round 1; incoming funds and
 * pending funds; endPrep clears cash except specifically exempt strategy IDs.
 * https://github.com/sganggs/Stronghold-Protocol/blob/master/server/match/player/economy.js
 * priceOf applies price hooks; refresh consumes freeRefreshes before paid refresh;
 * levelUp resets the NEXT tier's upgrade base price. Buy/sell use fixed prices.
 * https://github.com/sganggs/Stronghold-Protocol/blob/master/server/match/gamedata.js
 * DEFAULTS: tier prices [2,3,3,3,4,4], refresh 1; mode data can override these.
 *
 * Adaptations: our center is shared, its discount is shared, floor is 4 (not 0),
 * and fixed recruit prices become minimum auction bids. No refresh is added:
 * refreshing would change the required three sequential public cards per round.
 */
export const costs=Object.freeze([6,9,12,16,22]);
export const bonuses=Object.freeze([1,1,1,2,2]);
const recruitmentPrices=Object.freeze([2,3,3,3,4,4]);
const integer = (value,fallback=0) => Number.isFinite(value) ? Math.max(0,Math.floor(value)) : fallback;

export function round_budget(round,income=0,gap=0){
 return 8+integer(income)+Number(round>=4&&Number.isFinite(gap)&&Math.round(gap*10)>=100);
}
export function cash_note(p,label){
 const b=p.cashBook;
 if(!b||p.cash===b.balance)return;
 b.entries.push({label,amount:p.cash-b.balance,balance:p.cash});
 b.balance=p.cash;
}
export function start_budget(g){
 const scores=g.history?.find(h=>h.round===g.round-1)?.result?.scores||[0,0];
 g.players.forEach((p,i)=>{
  const prior=p.cashBook,gap=scores[i]-scores[1-i];
  p.cashBook={round:g.round,expired:p.cash||0,gap,entries:[],balance:0,pending:[],advanced:{}};
  p.cash=8;cash_note(p,'基础拨款');
  p.cash=round_budget(g.round,0,gap);cash_note(p,'上轮领先奖励');
  p.cash+=integer(p.income);cash_note(p,'永久收入');
  if(prior?.round===g.round-1)for(const item of prior.pending){
   p.cash+=item.amount;cash_note(p,'上轮 · '+item.label);
  }
 });
}
export function cash_award(g,i,label,amount,last){
 const p=g.players[i];
 if(!amount)return;
 if(amount<0||!p.cashBook){p.cash=Math.max(0,p.cash+amount);cash_note(p,label);return}
 (p.cashBook[last?'finalAwards':'pending']??=[]).push({label,amount});
}
export function cash_view(p){
 const b=p.cashBook;
 if(!b)return '';
 const rows=b.entries.map(e=>e.label+'　'+(e.amount>0?'+':'')+e.amount+'　余额 €'+e.balance);
 if(b.balance!==p.cash)rows.push('本阶段变动　'+(p.cash-b.balance)+'　余额 €'+p.cash);
 const due=[...b.pending,...(p.tactics?.pending||[]).filter(o=>o.kind==='grant'&&o.due===b.round+1).map(o=>({label:'附带拨款',amount:o.amount})),...(p.equipment?.pending||[]).filter(o=>o.round===b.round+1).map(o=>({label:'道具',amount:o.amount}))];
 const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
 return '<details class="faction-note"><summary>资金流水 · 余额 €'+p.cash+' · 下轮待领 €'+due.reduce((n,o)=>n+o.amount,0)+'</summary>上轮清零 €'+b.expired+'<br>'+rows.map(safe).join('<br>')+due.map(o=>'<br>下轮 · '+safe(o.label)+' +€'+o.amount).join('')+(b.finalAwards||[]).map(o=>'<br>终局统计 · '+safe(o.label)+' €'+o.amount+'（不再发放）').join('')+'<br>本轮普通余额不结转</details>';
}

export function upgrade_price(level,round,lastUpgradeRound=0){
  const tier=integer(level);
  if(tier<1||tier>=6)return null; // maximum level has no purchasable upgrade
  const now=Math.max(1,integer(round,1));
  const entered=integer(lastUpgradeRound);
  const elapsed=entered===0?now-1:Math.max(0,now-entered);
  return Math.max(4,costs[tier-1]-elapsed);
}

export function starting_price(card){
  const tier=Math.max(1,Math.min(6,integer(card?.tier,1)));
  return recruitmentPrices[tier-1];
}
