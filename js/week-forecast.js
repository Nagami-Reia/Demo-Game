// Display only: receives the same public checkpoint used by the existing tally.
export function week_forecast_view({total,capacity,threshold,final,prep,need,accent,ci}){
 const votes=Math.max(0,Math.min(capacity,total)),filled=Math.round(votes/capacity*126);
 const gap=Math.max(0,need-prep),ready=need>0?Math.max(0,Math.min(100,prep/need*100)):100;
 return `<section class="week-forecast" style="--forecast-accent:${accent};--forecast-ci:${ci}">
 <small>${final?'最终赞成':'预计支持席位'} / ${capacity} 席</small>
 <div class="week-forecast-number"><strong data-forecast-number="${votes}">${votes}</strong><span>席</span></div>
 <div class="week-forecast-bar" role="img" aria-label="${votes}席，${final?'通过':'预计'}门槛${threshold}票"><i style="width:${votes/capacity*100}%"></i><b style="left:${Math.min(100,threshold/capacity*100)}%"></b></div>
 <div class="week-forecast-labels"><span>${final?'已开票':'我方预测'}</span><span>${final?'通过线':'预计门槛'} ${threshold}</span></div>
 <div class="week-seat-grid" aria-hidden="true">${Array.from({length:126},(_,i)=>`<i class="${i<filled?'filled':''}"></i>`).join('')}</div>
 <small class="week-forecast-note">席位块为比例示意 · 精确票数见上方</small>
 <div class="week-preparation"><div><span>执行准备</span><b>${prep} / ${need}</b></div><div class="week-preparation-bar" role="img" aria-label="准备${prep}，需求${need}"><i style="width:${ready}%"></i></div><div><span>准备缺口</span><b class="${gap?'shortfall':''}">${gap||'已满足'}</b></div></div></section>`;
}
export function week_forecast_animate(root,previous,reduced=false){
 const number=root.querySelector('[data-forecast-number]');if(!number||reduced||!Number.isFinite(previous))return;
 const target=Number(number.dataset.forecastNumber);if(previous===target)return;
 const start=performance.now();
 const tick=now=>{if(!number.isConnected)return;const t=Math.min(1,(now-start)/850);number.textContent=Math.round(previous+(target-previous)*(1-Math.pow(1-t,4)));if(t<1)requestAnimationFrame(tick)};
 requestAnimationFrame(tick);
}
