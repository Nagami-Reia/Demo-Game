;(()=>{
const dossier={
 issue:CONTENT.agendas.find(a=>a.id==='infrastructure'),
 edition:['news_021','news_020','news_015'].map(id=>CONTENT.newsEvents.find(x=>x.id===id)),
 verified:[
 ['GG Art. 87e (1), (5)','联邦铁路的交通行政由联邦自行管理。依据该条第 1 至 4 款制定的法律须获联邦参议院同意。','gg/art_87e.html'],
 ['GG Art. 77 (1)','联邦议院通过的联邦法律须立即转送联邦参议院。周三裁定仅代表游戏内表决。','gg/art_77.html']
 ].map(([title,text,path])=>({title,text,url:'https://www.gesetze-im-internet.de/'+path,checked:'2026-12-20'})),
 model:{unit:'亿欧元',price:[6,12,21],capacity:[6,14,26],period:[3,6,12],limits:[12,24,36],deadline:24,reportNews:'news_021',teams:['CDU','CSU','SPD','Grüne','Linke','AfD']},
 fields:[
 ['范围','汉堡枢纽信号系统','北部干线及汉堡枢纽','全国干线与枢纽'],
 ['投入','6 亿欧元','12 亿欧元','21 亿欧元'],
 ['来源','调剂既有预算','追加联邦专项拨款','联邦专项与州配套'],
 ['拨付','开工一次拨付','分段验收后拨付','独立审计后拨付'],
 ['生效','本季启动','下季启动','次年启动'],
 ['过渡','3 个月','6 个月','12 个月'],
 ['截止','第 12 个月','第 24 个月','第 36 个月'],
 ['执行','联邦统筹，地方配合待定','联邦管线网，州协调客运，市镇接驳','州主导，联邦权限待核'],
 ['监督','内部报告','按季公开进度','每月公开并独立审计'],
 ['复审','到期结项','半年评估，年度复审','季度评估，超支再审'],
 ['保障','无特别安排','停运时提供替代接驳','紧急施工例外，保留最低班次'],
 ['退出','期满退出','连续两季未达标即暂停','超支两成自动复议']
 ],
 groups:[['对象与范围',0],['资金安排',1,2,3],['实施期限',4,5,6],['执行分工',7],['监督复审',8,9],['例外与退出',10,11]],
 experts:[
 ['财政审计师','资金不足或缺少追加来源',[1,2],p=>({1:Math.max(p[0],p[1]),2:Math.max(p[0],p[1])===2?2:1})],
 ['联邦制研究员','联邦、州与市镇职责未划清',[7],()=>({7:1})],
 ['铁路调度员','施工窗口过短或缺少接驳',[5,6,10],p=>({4:0,5:Math.max(p[5],1),6:Math.max(p[6],p[0],p[5],1),10:p[10]||1})],
 ['公共监督员','公众无法追踪修复与复审进度',[8,9],p=>({8:2,9:1})]
 ],
 initial:[1,1,0,0,0,0,1,0,0,0,0,0],
 pool:['Linnemann','Frei','Spahn','Baer','Pistorius','Dobrindt','Wadephul','mdb_Armin_Laschet','Merz','Klingbeil']
}
const M=dossier.model,fields=dossier.fields,headline=dossier.edition[0],pl=CONTENT.platforms
const byId=id=>CONTENT.roster.find(c=>c.id===id), surname=id=>byId(id).name.split(' ').at(-1)
const clause=(p,i)=>fields[i][p[i]+1], same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const diff=(a,b)=>fields.flatMap(([label],i)=>a[i]===b[i]?[]:[label+' · '+clause(a,i)+' → '+clause(b,i)])
const sessions=[
 {name:'主持权',open:'两位组员都想代表工作组发言。谁来收尾？',root:'谁来主持这一轮讨论？',next:'如何安排发言？',vote:'谁来代表工作组争取支持？',solo:'由主持人直接归纳',pair:'共同主持',appeal:'联合拉票'},
 {name:'会前走漏消息',open:'记者已拿到一份未核实的会议纪要。谁来联系被点名的同事？',root:'谁先接手澄清？',next:'找谁核对记录？',vote:'谁去修复党团之间的信任？',solo:'由一人承担说明责任',pair:'共同核对纪要',appeal:'一起向党团澄清'},
 {name:'临场缺席',open:'原定联络员临时离席。剩下两轮发言，谁来接手联络？',root:'谁来代班？',next:'把哪一组联络交给搭档？',vote:'谁来确认还没答复的席位？',solo:'代班人按名单逐个致电',pair:'分头联系同事',appeal:'核实出席名单'}
].map((row,i)=>({...row,lines:dossier.pool.map(id=>character_speech(CONTENT.characterSpeech,id,["meeting_chair","meeting_leak","meeting_absence"][i]))}))
const session=()=>sessions[s.scene]
const speechText=speech_quote
const meetingScenes=["meeting_chair","meeting_leak","meeting_absence"]
function speechContext(id,p,extra={}){
 // Spoken equivalents of the selected fields; the bill editor retains its concise labels.
 return {area:clause(p,0),money:M.price[p[1]]+" 亿欧元",
  funding:['从现有预算里调钱','由联邦另拨专项资金','联邦出专项资金，各州再配套'][p[2]],
  payout:['开工时一次拨出','先验收，再分段拨款','审计确认后再拨款'][p[3]],
  start:clause(p,4),transition:M.period[p[5]],deadline:M.limits[p[6]],duties:clause(p,7),
  report:['只做内部报告','每季度公开一次进度','每月公开进度，还要做独立审计'][p[8]],
  review:['到期办理结项','每半年评估一次，每年复审一次','每季度评估，超支就再审'][p[9]],
  service:['不另设特别保障','停运时安排替代接驳','紧急施工可以调整班次，但要保留最低发车频次'][p[10]],
  exit:['到期就结束这项特别安排','连续两季没达标就暂停拨款','支出超出预算两成，就自动复议'][p[11]],
  party:({CDU:'基民盟',CSU:'基社盟',SPD:'社民党','Grüne':'绿党',Linke:'左翼党',AfD:'AfD'})[byId(id)?.party]||byId(id)?.party||"",...extra}
}
function speechLine(id,scene,p=current(),extra={}){
 return character_speech(CONTENT.characterSpeech,id,scene,speechContext(id,p,extra),s.scene+s.versions.length)
}
const remark=id=>speechLine(id,meetingScenes[s.scene])
function floorSpeech(id,p){return speechLine(id,"proposal",p)}
function floorReply(id,p,k,ready){
 const content=speechLine(id,["reply_funding","reply_authority","reply_schedule","reply_oversight"][k],p)
 const close=speechLine(id,ready?"reply_ready":"reply_unready",p)
 return speechText([content,close].map(text=>text.slice(1,-1)).join(""))
}
function likeness(c){
 const p=portrait_spec(c,CONTENT.portraits)
 if(!p)return '<span class="initials" aria-hidden="true">'+c.name.split(' ').map(x=>x[0]).slice(0,2).join('')+'</span>'
 const h=58/p.faceHeight,w=h*p.aspect
 return '<span class="likeness" aria-hidden="true" data-face="'+c.id+'" style="background-size:'+w+'% '+h+'%;background-position:'+((50-w*p.faceX)/(100-w)*100)+'% '+((46-h*p.faceY)/(100-h)*100)+'%"></span>'
}

function setup(){
 game=new Game(CONTENT,'CDU',77)
 game.phase='DEPLOYMENT';game.recruitmentBan=null
 game.players[1].party='Grüne'
 game.players[0].owned=dossier.pool.map(byId)
 game.players[1].owned=['Droege','mdb_Ricarda_Lang'].map(byId)
 game.agenda=dossier.issue
 game.news.edition={round:1,entries:dossier.edition.map((event,slot)=>({event,slot,strength:slot?.5:1,startedRound:1,untilRound:1+(slot?Math.min(2,event.durationRounds):event.durationRounds)}))}
 game.socialEvent={...headline,domain:headline.domains[0]}
 selected=new Set(dossier.pool.slice(0,5))
 equipment_open(game,0).slots={Linnemann:[{id:'directory'},null],Frei:[{id:'legal'},null]}
}
const me=()=>game.players[0],cpu=()=>game.players[1],team=()=>[...selected].map(byId)


const cap=n=>Math.min(99,Math.max(1,Math.round(n)))
const opinion=c=>{
 const mandate=leader_profile(c),strength=Math.round((c.expertise||3)+domain_weight(c.domains,dossier.issue)*3+(mandate?.influence||0)*2)
 const invest=pl[c.party].positions.investment
 const [k,v,why]=c.domains.includes('economy')&&invest<0?[3,1,'把每笔拨款与验收挂钩。']:
 c.domains.includes('digital')?[8,1,'信号恢复进度应按季公开。']:
 c.domains.includes('justice')&&invest<0?[11,1,'两季未达标就暂停拨款。']:
 invest>0?[10,1,'停运期间必须保障通勤接驳。']:[9,1,'半年评估后再决定扩围。']
 return {id:c.id,k,v,why,strength,role:mandate?office_label(mandate,'zh'):t(c.domains[0])+'组'}
}
function proposals(){
 const voices=team().map(opinion),merged=[]
 for(const a of voices){
  let row=merged.find(b=>b.k===a.k&&b.v===a.v)
  if(!row)merged.push(row={...a,ids:[]})
  row.ids.push(a.id)
 }
 return {voices,merged}
}
function potential(){
 const routes=alliance_preview(game,[...selected]).filter(r=>r.active)
 const prep=team().reduce((n,c)=>n+opinion(c).strength+equipment_rate(me(),c.id,'negotiate')*10+equipment_rate(me(),c.id,'scrutinize')*10,0)
 return Math.round(prep/3+routes.length*.65+Math.min(5,routes.reduce((n,r)=>n+r.layers,0)/4))
}
function gaps(p){
 return [p[1]<p[0]||!p[2]||M.price[p[1]]>M.capacity[p[2]],p[7]!==1,!p[5]||p[6]<p[0]||p[5]>p[6]||p[0]+p[4]>p[6]||!p[10],!p[8]||!p[9]]
}
function met(p,a){return Object.entries(a).every(([k,v])=>p[k]===v)}
function assessment(p,groups=s.discipline){
 const g=gaps(p),limit=pl.CDU.positions.investment<0?12:21
 const cost=M.price[p[1]],need=6+p[0]*4+p[1]+p[8]+p[9]+p[11]+(p[3]===2?2:0)+p[2]+p[10]
 const promises=s.promises.filter(a=>!met(p,a.patch))
 const goals=[
 ['核心','修复汉堡并覆盖北部干线',p[0]>=1&&p[1]>=p[0],loc(dossier.issue.title)],
 ['底线','追加资金，分段或审计拨付',!g[0]&&!!p[3],loc(pl.CDU.goals)],
 ['新闻','公开恢复进度并保障接驳',headline.id!==M.reportNews||!!(p[8]&&p[10]),loc(headline.title)],
 ['权限','明确三级分工',!g[1],'地方财政简讯与权限审查'],
 ['协商','联邦投入控制在 '+limit+' 亿以内',cost<=limit,loc(pl.CDU.title)],
 ['时间','留足过渡期，24 个月内完工',!g[2]&&M.limits[p[6]]<=M.deadline&&p[4]<2,'施工窗口与通勤压力'],
 ['评估','定期监督及复审',!g[3],'公众监督要求'],
 ['承诺','维持已署名条款',!promises.length,promises.map(x=>x.name).join('、')||'周一协调及周二咨询']
 ]
 const achievement=Math.round(goals.filter(x=>x[2]).length*100/goals.length)
 const retained=s.consults.filter(x=>x.status==='采纳'&&met(p,x.patch)).length
 const prep=s.prep+retained*2
 const risk=cap(8+g.filter(Boolean).length*13+Math.max(0,need-prep)*3+promises.length*7+(p[0]+p[4]>p[6]?9:0)+(!p[11]?5:0)+(!p[3]?7:0)+Math.max(0,p[5]-p[6])*6-p[8]*2-p[9]*2)
 const votes=M.teams.map(party=>{
  const partyLine=pl[party],relation=CONTENT.policyRelations.find(r=>[r.a,r.b].includes('CDU')&&[r.a,r.b].includes(party))
  const trust=party==='CDU'?1:relation?.cooperation??.15
  const line=partyLine.positions.investment*(cost-10)*1.6+partyLine.priorities.social*(p[10]?6:-5)+partyLine.priorities.climate*p[0]*3
  const discipline=(groups?.[caucus_key(party)]?.cohesion??.65)*(party==='CDU'||party==='CSU'?10:party==='SPD'?6:-4)
  const value=cap((s.mobilization?.boosts[party]||0)+22+achievement*.29-risk*.31+line+trust*23+discipline+s.org*28+Math.min(7,prep*.35)-promises.length*3)
  return {party,value,status:value>=65?'支持':value>=45?'附条件':'保留',reason:partyLine.positions.investment<0&&cost>limit?'要求压低总额':!p[10]?'补上通勤保障':g[0]?'补足资金来源':g[1]?'明确州的职责':loc(partyLine.title)}
 })
 const support=Math.round(votes.reduce((n,a)=>n+a.value,0)/votes.length)
 return {g,goals,achievement,prep,need,cost,risk,votes,support,promises,retained}
}
function debate(p){
 const a=assessment(p),short=a.g.findIndex(Boolean)
 const k=short<0?3:short
 const fix=dossier.experts[k][3](p)
 if(short<0)Object.assign(fix,{11:2,9:2})
 const speaker=s.mobilization?.speaker||team()[0].id
 const reply=floorReply(speaker,p,k,a.prep>=a.need)
 const questioner=cpu().owned.find(c=>c.id===(k===2?'mdb_Ricarda_Lang':'Droege'))?.id||'Droege'
 const question=speechLine(questioner,short<0?'question_complete':['question_funding','question_authority','question_schedule','question_oversight'][k],p)
 return {fix,k,reply,speaker,questioner,question}
}
function verdict(p){
 const a=assessment(p,game.discipline.groups),b=s.ballot,amend=s.answer==='修正'
 const quality=Math.round(a.achievement*.25),defense=Math.round(Math.min(9,a.prep-a.need)*.75)+a.retained*2
 const opposition=Math.round(b.risk*.23)+b.promises.length*3
 const mandate=Math.round(b.support*.65+a.support*.35)
 const yes=cap(mandate+defense+Math.round((a.achievement-60)/6)-Math.round(a.risk/6)+(amend?4:0))
 const passed=yes>=51
 const left=[['达成目标',quality],['准备与答辩',defense],['党团动员',Math.round(mandate/6)],['议案通过',passed?12:0],['失约',-a.promises.length*4]]
 const right=[['质询缺口',opposition],['推动修正',amend?9:0],['保留意见',b.votes.filter(v=>v.value<45).length*3],['阻止议案',passed?0:12]]
 const points=[left,right].map(rows=>Math.max(0,rows.reduce((n,x)=>n+x[1],0)))
 return {passed,yes,left,right,points}
}

let s
const current=()=>s.versions.at(-1).p
function fresh(){
 const scene=s?(s.scene+1)%sessions.length:0
 setup()
 s={scene,phase:0,tab:0,group:0,prep:0,org:0,versions:[],undo:[],log:[],promises:[],consults:[],stage:'组队',paper:true,events:[],lead:null,branch:null,settled:false}
 writeVersion(dossier.initial,'基建特别基金 · 铁路工作底稿')
}
function writeVersion(p,source){
 const old=s.versions.at(-1),a=assessment(p)
 const reasons=a.goals.flatMap(([kind,desc,ok],i)=>!old||old.a.goals[i][2]!==ok?[kind+' · '+desc+(ok?' ✓':' 未达')]:[])
 s.versions.push({p:[...p],source,a,reasons,phase:s.phase})
 s.log.push('V'+s.versions.length+'　'+source)
}
function update(patch,name,sign=false,track=true){
 const p=current()
 if(track)s.undo.push({p,promises:s.promises.slice(),consults:structuredClone(s.consults)})
 if(sign)s.promises.push({patch,name})
 writeVersion(Object.assign([...p],patch),name)
}
function undoEdit(){
 const prev=s.undo.pop()
 if(!prev)return
 const paid=s.consults.filter(x=>!prev.consults.some(y=>y.i===x.i))
 s.consults=prev.consults.concat(paid)
 s.promises=prev.promises
 writeVersion(prev.p,'撤回 V'+s.versions.length+' · 已付咨询费保留')
 decision('撤回修订','按恢复后的版本重新估计')
}
function lock(){
 if(s.phase||!selected.size)return
 const teams=[team(),cpu().owned]
 teams.forEach((squad,i)=>trait_prepare(game,i,squad.map(c=>c.id)))
 s.prep=potential()
 s.org=organization_state(game,teams)[0].command
 const disciplineResult=resolve_discipline(game,teams.flatMap((row,i)=>row.map(card=>({card,player:i,profile:leader_profile(card),success:true})).filter(a=>a.profile)),teams)
 s.disciplineReaction=Object.fromEntries(team().map(c=>[c.id,disciplineResult.trace.find(t=>t.player===0&&t.name===c.name)?.status]))
 // Unseen caucuses use the neutral prior, never the computer's private cohesion.
 s.discipline=Object.fromEntries(team().map(c=>[caucus_key(c.party),game.discipline.groups[caucus_key(c.party)]]))
 s.receipts=trait_round(game,0).events.map(e=>surname(e.source)+' · '+(e.kind==='cash'?'资金 +'+e.amount:e.kind==='item'?EQUIPMENT_ITEMS[e.item].name:loc(e.name)+' +'+e.amount+' 层'))
 s.log.push('锁定 '+team().map(c=>c.name).join(' / '),...s.receipts)
 game.phase='WEEK';s.phase=1;s.stage='组内协调';s.discussion=proposals()
 s.nodes=[];s.track=[];s.frames=[];s.swing=M.teams.map(()=>0)
 oppositionDesk=oppositionStart(cpu().owned)
 decision('锁定阵容','根据我方准备和底稿建立初始预测')
 s.readings=s.discussion.voices.map(a=>{
  const row=s.discussion.merged.find(r=>r.k===a.k&&r.v===a.v)
  if(row.ids[0]===a.id)update({[row.k]:row.v},row.ids.map(surname).join(' + '),true,false)
  return counts(assessment(current()))
 })
 s.tab=0
 return s.discussion.voices.map((a,i)=>[byId(a.id).name,i?speechLine(a.id,meetingScenes[s.scene]+'_reply'):remark(a.id),a.id]).concat([['共同拟稿',s.discussion.merged.map(r=>r.ids.map(surname).join(' + ')+' · '+clause(current(),r.k)).join(' ｜ ')],['安排发言',session().open]])
}
function submit(){
 if(s.phase!==1||!s.room)return
 s.draft=current();s.draftA=assessment(current());decision('提交初稿','向各党公开工作组初稿',true);s.phase=2;s.undo=[];s.tab=0;s.group=0;s.stage='初稿评估';s.log.push('周一初稿已封存')
}
function invite(i){
 if(s.stage!=='咨询与修订'||me().cash<2||s.consults.some(x=>x.i===i))return
 const [name,issue,keys,fn]=dossier.experts[i],p=current(),hit=gaps(p)[i]
 me().cash-=2
 s.consults.push({i,name,hit,patch:fn(p),version:s.versions.length,issue,status:hit?'待决定':'无需修改',advice:hit?diff(p,Object.assign([...p],fn(p))):[]})
 decision('邀请'+name,hit?'确认缺口，等待处理':'现有条款已覆盖')
 s.log.push('邀请'+name+' · −€2 · '+(hit?issue:'当前方案已覆盖'))
}
function decide(i,take){
 const a=s.consults.find(x=>x.i===i)
 if(!a||a.status!=='待决定'||s.stage!=='咨询与修订')return
 if(take&&gaps(current())[i]){
  a.patch=dossier.experts[i][3](current())
  update(a.patch,a.name,true)
  a.status='采纳';s.group=[1,3,2,4][i]
 }else a.status=take?'已自行修复':'未采纳'
 decision(a.name+' · '+a.status,take?'依照现有条款和准备情况重新估计':'维持现有条款')
 s.log.push(a.name+' · '+a.status)
}
function vote(){
 if(s.stage!=='表决动员'||!s.mobilization)return
 s.consults.forEach(x=>{if(x.status==='待决定')x.status='未采纳'})
 s.undo=[];s.second=current();s.ballot=assessment(s.second,game.discipline.groups)
 s.stage='二次方案';s.tab=0
 const m=s.mobilization
 return [[m.record,m.reply||'动员完成，开始党团表决。',m.speaker],...s.ballot.votes.map(v=>[v.party+' · '+v.status,v.value+'%　'+v.reason+(s.mobilization.boosts[v.party]?' · 已动员':'')])]
}
function assemble(){
 if(s.stage!=='二次方案')return
 decision('提交全会','公布二次方案',true)
 s.phase=3;s.stage='全体辩论';s.tab=0;s.challenge=debate(current())
 const id=s.challenge.speaker
 const questioner=s.challenge.questioner||'Droege'
 return [[byId(id).name+' · 提案',floorSpeech(id,current()),id],[byId(questioner).name+' · 质询',s.challenge.question,questioner],[byId(id).name+' · 回应',s.challenge.reply,id],[byId(questioner).name+' · 修正动议',speechLine(questioner,'amendment',current(),{patch:patchText(s.challenge.fix)}),questioner]]
}
function patchText(patch){return Object.entries(patch).map(([i,v])=>fields[i][0]+'改为'+fields[i][v+1]).join('，')}
function finish(amend){
 if(s.phase!==3||s.settled)return
 s.answer=amend?'修正':'维持'
 update(amend?s.challenge.fix:{},'全会 · '+s.answer+'文本',false,false)
 decision(s.answer+'文本',amend?'按修正后的条款重估':'保留原案和答辩影响',true)
 const res=s.result=verdict(current())
 s.settled=true;s.stage='裁定';s.tab=0
 s.payouts=[team(),cpu().owned].map((row,i)=>{
  const pay=alliance_settle(game,i,row,[])
  game.players[i].cash+=pay.cash;game.players[i].income+=pay.income;game.players[i].score+=res.points[i]
  return pay
 })
 const speaker=s.challenge?.speaker||team()[0].id
 return [['联邦议院 · 最终文本',billText(current()),null,16000],['议案裁定 · '+(res.passed?'通过':'未通过'),'模拟支持 '+res.yes+'%　/　门槛 51%',null,3000],[byId(speaker).name+' · 表决后',speechLine(speaker,res.passed?'success':'failure'),speaker],['成果结算','玩家 +'+res.points[0]+'　｜　电脑 +'+res.points[1]]]
}

const trial={round:4,gap:-12,threshold:10,price:9,carry:0,other:0,permanent:0,oppIncome:0,base:8}
function budgetTest(o){
 return [0,1].map(i=>{
 const gap=i?-o.gap:o.gap,carry=i?o.other:o.carry,permanent=i?o.oppIncome:o.permanent
 const grant=o.base+Number(o.round>=4&&gap>=o.threshold)
 const available=grant+carry+permanent
 return {grant,carry,permanent,available,due:available-o.price,old:round_budget(o.round,permanent,carry)}
 })
}
function calculate(){
 const rows=budgetTest(trial)
 $('#estimate').innerHTML='<div class="pair">'+rows.map((r,i)=>'<div class="side"><strong>'+(i?'电脑':'玩家')+'</strong>'+line('新拨款',r.grant)+line('结余 + 永久',r.carry+' + '+r.permanent)+line('可用',r.available)+line('原版可用',r.old)+'<b>'+(r.due>=0?'升级后余 '+r.due:'升级还缺 '+(-r.due))+'</b></div>').join('')+'</div><p>'+ (rows.every(x=>x.due>=0)?'双方都有支付能力，仍受轮流优先与每轮升级一次限制。':rows.every(x=>x.due<0)?'双方都需储蓄或等待折价。':'只有一方能付款。中心对双方开放，付款方从下轮起独享永久收入。')+'</p>'
}
function economyDrawer(){
 if(s.settled)Object.assign(trial,{gap:me().score-cpu().score,carry:me().cash,other:cpu().cash,permanent:me().income,oppIncome:cpu().income})
 drawer('拨款试算　/　独立沙盘','<p>仅试算。前 3 轮等额，第 4 轮起只看上一轮成果差，大胜方多 1。保底仅指新拨款，新闻、特质等另计。'+(s.settled?'已代入本次结算，轮次可调整。':'默认模拟玩家上轮落后 12 分。')+'</p><div id="estimate"></div><div class="inputs">'+Object.entries(trial).map(([k,v],j)=>'<label>'+['拨款轮次','上轮分差（玩家−电脑）','大胜门槛','本次升级价','玩家结余','电脑结余','玩家永久收入','电脑永久收入','等额基础款'][j]+'<input type="number" min="'+(j===1?-200:[0,2,3,8].includes(j)?1:0)+'" max="'+(j===0?9:200)+'" value="'+v+'" data-trial="'+k+'"></label>').join('')+'</div><p>原版升级基础价 '+costs.join(' / ')+'，等待每轮减 1，最低 4。永久收入增量 '+bonuses.join(' / ')+'。这里用可调的当轮成交价测试临界点。与游戏存档无关。</p>')
 calculate()
}
document.addEventListener('input',e=>{
 const k=e.target.dataset.trial
 if(k&&e.target.value!==''){trial[k]=Math.max(+e.target.min,Math.min(+e.target.max,Math.round(+e.target.value)));calculate()}
})

const B=(action,title,cls='',disabled=false)=>`<button class="${cls}" data-do="${action}" ${disabled?'disabled':''}>${title}</button>`
const tag=x=>'<span class="domain-chip">'+x+'</span>'
const bar=(label,n,warn=false)=>`<div class="meter ${warn?'warn':''}"><div class="row">${label}<b>${n}%</b></div><i style="--n:${n}%"></i></div>`
const line=(x,y)=>`<div class="line"><span>${x}</span><b>${y}</b></div>`
const panel=(title,body,cls='')=>`<section class="panel pane ${cls}"><h3>${title}</h3><div class="scroll">${body}</div></section>`
const chair=c=>`<b class="chair" style="--pc:${FACTIONS[c.party].color}">${c.party}　${c.name||''}</b>`

function renderFrame(){
 const p=game.players.map(x=>playing&&s.settled&&cursor<2?{...x,score:'—'}:x)
 $('#top').innerHTML=faction_board_view(p)
 const ticker=$('#ticker')
 ticker.innerHTML=environment_view(game,t,loc,esc)
 const summary=ticker.querySelector('.news-summary')
 ticker.replaceChildren(summary)
 summary.querySelector('.news-summary-list').remove()
 summary.querySelector('.news-summary-deck').textContent='● '+headline.region+' · '+headline.durationRounds+' 轮 · 资金 −€1'
 $('#heading').innerHTML=`<ol class="preparation-steps">${['编队与叠层','周一 · 组内讨论','周二 · 咨询与表决','周三 · 辩论与积分'].map((name,i)=>`<li ${i===s.phase?'aria-current="step"':''}><b>0${i+1}</b> <span>${name}</span></li>`).join('')}</ol>
 <div class="week-tools">${(s.phase?B('point:'+forecastIndex(),'票势'):'')+B('agenda','议题')+B('econ','拨款试算','',playing&&s.settled)+B('info','依据')+B('history','记录','',playing)+B('motion',reduced?'动态关':'动态开')}</div>`
}
function front(){
 const el=$('#edition')
 el.innerHTML=news_page(game,t,loc,esc,!!game.news.edition.startApplied)
 el.hidden=false;el.scrollTop=0;$('#frame').inert=true
}
function lineup(){
 const root=$('#panels')
 root.className='workspace deployment-workspace'
 root.innerHTML=`<section class="panel">${deployment_view(game,selected,t,loc,esc,card,MAX_DEPLOYMENT)}</section><aside class="panel">${deployment_skill_view(game,selected,t,loc,esc)}${equipment_sidebar(game,t,esc)}</aside>`
 const file=root.querySelector('.agenda-file')
 s.file=file.outerHTML
 file.querySelector('.agenda-file-tab').textContent='01 · 铁路基础设施'
 file.querySelector('h2').textContent=loc(dossier.issue.title)
 root.querySelector('.preparation-steps').remove()
 const ctr=root.querySelector('.deployment-controls')
 $('#actions').replaceChildren(...ctr.childNodes)
 ctr.remove()
 const deploy=$('#actions [data-action=deploy]')
 deploy.textContent='锁定阵容'
 root.querySelector('.deployment-browse').prepend(Object.assign(document.createElement('span'),{innerHTML:B('list','全名单')}))
 root.querySelector('.deployment-browse').prepend(root.querySelector('.deployment-preparation>h3'))
 root.querySelector('.deployment-preparation').prepend(root.querySelector('.deployment-browse'))
 const picker=document.createElement('select')
 picker.setAttribute('aria-label','协调情景')
 picker.innerHTML=sessions.map((x,i)=>'<option '+(i===s.scene?'selected':'')+'>'+x.name+'</option>').join('')
 picker.onchange=()=>{s.scene=picker.selectedIndex}
 root.querySelector('.deployment-browse').append(picker)
 root.dataset.tab=s.tab
 refresh_portraits(document,CONTENT.portraits)
}
// Only the meeting state changes here. The bill editor owns policy choices.
function meeting(){
 const monday=s.stage==='组内协调',people=team(),lead=people[s.lead]
 const root=monday?session().root:session().vote
 const profile=c=>monday?'组织 '+c.leadership+' · '+opinion(c).role+'<br>'+remark(c.id):'谈判 '+c.negotiation+' · 发言 '+c.oratory+'<br>周一 · '+s.room.stance[c.id]
 const options=[]
 if(lead){
  const others=people.filter(c=>c!==lead)
  if(monday){
   for(const c of others){
    const pair=[lead,c],link=personal_links(pair,game.agenda,combined_relations(CONTENT,pair)).active[0]
    const across=c.party!==lead.party
    const gain=Math.floor((lead.leadership+c.negotiation)/4)+(link?1:0)+(s.scene===1&&across?2:s.scene===2&&c.leadership>=4?1:0)
    const stance=Object.fromEntries(people.map(x=>[x.id,pair.includes(x)?'联署':pair.some(y=>x.party===y.party)?'支持':'观望']))
    options.push({name:'请 '+surname(c.id)+' '+session().pair,why:s.scene===1?(across?'两党分别核对原话，交叉确认，准备额外 +2。':'先让本党经手人核对发言记录。'):s.scene===2?'由搭档接手联络，组织达到 4 时准备额外 +1。':(link?loc(link.label)+' · ':'')+(across?'两党共同说明，其他人按党派回应':'先统一党内口径，其他党派保留意见'),gain,stance})
   }
   options.push({name:others.length?session().solo:'独立整理发言',why:others.length?'由一人接手，其余成员保持观望。':'集中准备答辩，表决时可自行联络党团。',gain:lead.leadership,stance:Object.fromEntries(people.map(x=>[x.id,x===lead?'主讲':'观望']))})
  }else{
   const backing={联署:3,支持:2,主讲:1,观望:0}[s.room.stance[lead.id]]
   for(const c of others){
    const status=s.room.stance[c.id]
    const pair=[lead,c],link=personal_links(pair,game.agenda,combined_relations(CONTENT,pair)).active[0]
    const bonus=(s.scene===1&&link?2:s.scene===2&&status==='观望'?2:0)+lead.negotiation+backing+(status==='观望'?4:status==='联署'?2:1)+(link?1:0)
    const boosts={[c.party]:bonus}
    if(lead.party!==c.party)boosts[lead.party]=Math.ceil(backing/2)
    options.push({name:(status==='观望'?'单独争取 ':'请 ')+surname(c.id)+(status==='观望'?'':' '+session().appeal),speaker:c.id,reply:speechLine(c.id,s.scene===1?"mobilize_correction":s.scene===2?"mobilize_absence":status==="观望"?"mobilize_reserve":"mobilize_joint"),why:c.party+' · '+status+(link?' · '+loc(link.label):'')+'。'+(s.scene===1?'请对方确认记录，有合作关系时再加 2 票。':s.scene===2?'请对方确认名单，争取观望者额外加 2 票。':status==='观望'?'给未联署者单独发言的机会。':'由对方回党团传达共同意见。'),boosts})
   }
   options.push({name:'亲自召集本党成员',speaker:lead.id,reply:speechLine(lead.id,'mobilize_self'),why:'集中动员 '+lead.party+'，不再请其他人转达。',boosts:{[lead.party]:lead.oratory+backing+2}})
   options.push({name:'向六党公开说明',speaker:lead.id,reply:speechLine(lead.id,'mobilize_public'),why:'把发言时间分给各党，不单独接触。',boosts:Object.fromEntries(M.teams.map(p=>[p,Math.max(1,lead.oratory-2)]))})
  }
 }
 return {monday,people,lead,root,profile,options}
}
function effects(o){
 if(o.stance)return '准备 +'+o.gain+' · '+Object.entries(o.stance).map(([id,x])=>surname(id)+' '+x).join(' / ')
 return Object.entries(o.boosts).map(([party,n])=>{
  const before=s.track.at(-1)[M.teams.indexOf(party)]
  return party+' '+before+'% → '+cap(before+n)+'%'
 }).join(' · ')
}
function treeView(){
 const {monday,people,lead,root,profile,options}=meeting(),pick=options[s.branch]
 const fork=(items,cmd,selected)=>'<div class="fork">'+items.map((html,i)=>'<div><button data-do="'+cmd+':'+i+'" aria-pressed="'+(i===selected)+'">'+html+'</button></div>').join('')+'</div>'
 const box=$('#panels')
 box.className='panel meeting'
 $('#tabs').innerHTML=''
 box.innerHTML='<div class="decision"><small>'+session().name+' · '+(monday?'周一　/　工作组协调':'周二　/　表决前动员　·　'+s.room.record)+'</small><h3>'+root+'</h3>'+
 fork(people.map(c=>chair(c)+'<small>'+profile(c)+'</small>'),'lead',s.lead)+
 (lead?'<h3 class="joint">'+surname(lead.id)+'　·　'+(monday?session().next:'通过谁传达意见？')+'</h3>'+fork(options.map(o=>'<b>'+o.name+'</b><small>'+o.why+'</small><em>'+effects(o)+'</em>'),'branch',s.branch):'')+
 (pick?'<p class="joint">✓ '+pick.name+'　·　'+effects(pick)+'</p>':'')+'</div>'+tally()
 $('#actions').innerHTML='<p>模拟协调 · 可改选，不改动法案条文</p><div>'+(!monday?B('backConsult','返回咨询'):'')+B('confirmRoom',monday?'结束讨论，进入拟稿 →':'确认动员，开始表决 →','prime',!pick)+'</div>'
 if(lead)box.querySelector(s.branch==null?'h3.joint':'p.joint').scrollIntoView({block:'nearest'})
 else box.scrollTop=0
}
function confirmRoom(){
 if(!['组内协调','表决动员'].includes(s.stage))return
 const {lead,options,monday}=meeting(),o=options[s.branch]
 if(!lead||!o)return
 const record=surname(lead.id)+' · '+o.name
 s.log.push(s.stage+'　'+record+'　'+effects(o))
 s.lead=s.branch=null
 if(monday){
  s.room={...o,record};s.prep+=o.gain
  for(const person of team()){
   const j=M.teams.indexOf(person.party)
   s.swing[j]+=({联署:2,主讲:1,观望:-1,支持:1})[o.stance[person.id]]
  }
  decision(record,'依据联署、观望和准备变化重新估计')
  s.stage='初步方案';s.group=0;s.tab=0
  show(true)
 }else{
  s.mobilization={...o,record}
  decision(record,'计入我方动员，等待各党表态')
  transition(vote)
 }
}
function discussion(){
 const {merged,voices}=s.discussion
 return '<h4>'+s.room.record+'</h4><p>'+effects(s.room)+'</p><h4>联合条款 · '+voices.length+' 人</h4>'+merged.map(r=>'<div class="faction-note note">'+r.why+'<p>'+r.ids.map(id=>chair(byId(id))).join(' ')+'</p></div>').join('')
}
function goals(a,all=false){
 return `<div class="meters">${bar('目标',a.achievement)+bar('条款基准',a.support)+bar('风险',a.risk,true)}</div>${line('投入 / 准备',''+a.cost+' 亿　'+a.prep+' / '+a.need)}
 ${a.goals.slice(0,all?8:4).map(([kind,x,ok,reason])=>`<p class="goal ${ok?'ok':''}"><b>${ok?'✓':'!'} ${kind}</b>　${x}${all?'<br>'+reason:''}</p>`).join('')}
 ${all?line('未兑现承诺',a.promises.map(x=>x.name).join('、')||'无')+votes(a):B('goals','全部目标与支持预测 ↗')}`
}
function votes(a){return a.votes.map(v=>`<div class="faction-note note"><div class="row">${chair(v)} <b>${v.value}%　${v.status}</b></div>${v.reason}</div>`).join('')}
const editable=()=>s.stage==='初步方案'||s.stage==='咨询与修订'
function billText(p){
 const [area,amount,source,payout,start,transition,deadline,authority,report,review,service,exit]=p
 const project=['改造汉堡铁路枢纽的信号系统','整修北部铁路干线及汉堡枢纽','更新全国铁路干线及相关枢纽'][area]
 const funding=['从现有预算中调剂','由联邦追加专项拨款','由联邦专项拨款和各州配套资金共同承担'][source]
 const release=['在工程开工时一次性拨付','按工程进度分段拨付，每段工程须先通过验收','经独立审计确认后拨付'][payout]
 const duties=['联邦负责统筹实施，地方政府的配合事项另行商定','联邦负责铁路网建设，各州协调客运服务，市镇负责接驳','各州牵头实施，联邦的具体权限尚待核定'][authority]
 const travel=['本方案不另设客运保障措施','因施工停运时，须为乘客提供替代接驳服务','紧急施工期间可调整班次，但须维持最低发车频次'][service]
 const disclosure=['由执行单位内部通报','由执行单位按季度向公众公布','由执行单位按月公开，并接受独立审计'][report]
 const oversight=['项目到期办理结项手续','每半年评估一次实施情况，每年复审一次','每季度评估一次实施情况，发生超支时须另行复审'][review]
 const termination=['本项特别措施于实施期满时终止','如连续两个季度未达到既定目标，应暂停拨款','实际支出超出预算两成时，自动启动复议程序'][exit]
 return `为恢复铁路运输秩序，本方案拟自${['本季度','下季度','次年'][start]}起${project}，设置 ${M.period[transition]} 个月的过渡期，并于启动后 ${M.limits[deadline]} 个月内完工。项目预算总额为 ${M.price[amount]} 亿欧元，${funding}。项目资金${release}。${duties}。${travel}。工程进度${disclosure}。${oversight}。${termination}。`
}
function billArticle(p){
 return '<article class="bill-copy"><h3>铁路基础设施修复与更新方案</h3><p>'+billText(p)+'</p></article>'
}

function documentView(){
 const p=current()
 if(s.phase===3)return billArticle(p)+'<div class="groups">'+B('full','阅读全文')+B('diff','与初稿比较')+'</div>'
 return `<div class="groups">${dossier.groups.map(([label],i)=>B('group:'+i,label,i===s.group?'on':'')).join('')}</div>
 ${dossier.groups[s.group].slice(1).map(k=>`<div class="field"><strong>${fields[k][0]}</strong>${editable()?fields[k].slice(1).map((x,v)=>B('set:'+k+':'+v,x,p[k]===v?'on':'',p[k]===v)).join(''):'<p>'+clause(p,k)+'</p>'}<small>${s.promises.filter(x=>x.patch[k]===p[k]).map(x=>'✎ '+x.name).join('　')}</small></div>`).join('')}
 ${s.draft?B('diff','与初稿比较') :''} ${B('full','阅读全文')}
 <div class="note summary"><b>条款摘要</b>${dossier.groups.map(([title,...indices],j)=>'<div class="clause"><small>'+title+'</small><div>'+indices.map(k=>clause(p,k)).join(' · ')+'</div><small>'+s.promises.filter(x=>indices.some(k=>x.patch[k]===p[k])).map(x=>'✎ '+x.name).join('　')+'</small></div>').join('')}</div>`
}
function consult(a){
 if(s.ballot)return '<p>'+s.mobilization.record+'</p><h4>相较周一初稿</h4>'+changes(s.draft,current())+votes(s.ballot)
 const list=dossier.experts.map(([name,issue],i)=>{
 const c=s.consults.find(x=>x.i===i)
 return `<div class="faction-note note"><strong>${name}</strong>　${tag(a.g[i]?'有缺口':'已覆盖')}<p>${a.g[i]?issue:'本项检查通过'}</p>
 ${s.stage==='初稿评估'?'':!c?B('invite:'+i,'邀请 · €2','',me().cash<2):'V'+c.version+' · −€2 · '+c.status+'<p>'+c.advice.join('<br>')+'</p>'+(c.status==='待决定'?B('accept:'+i,'采纳','prime')+B('reject:'+i,'保留原案'):c.status==='采纳'&&!met(current(),c.patch)?tag('已被改写'):'')}</div>`
 }).join('')
 return '<b>初稿缺口 '+s.draftA.g.filter(Boolean).length+' 项　/　当前 '+a.g.filter(Boolean).length+' 项</b><p>按需邀请，每项 €2。采纳有效意见并保留至辩论，准备 +2。</p>'+list
}
function plenary(){
 const a=s.ballot,r=s.result
 if(!r)return `<h3>${byId(s.challenge.questioner||'Droege').name} · 质询</h3><p>${speechText(s.challenge.question)}</p><h3>${byId(s.challenge.speaker||team()[0].id).name} · 答辩</h3><p>${speechText(s.challenge.reply)}</p><div class="faction-note note">修正动议<p>${patchText(s.challenge.fix)}</p></div>${line('仍有缺口',a.g.filter(Boolean).length)+line('违背承诺',a.promises.length)}`
 return `<div class="ruling"><small>ABSTIMMUNG　/　模拟表决</small><h2>${r.passed?'议案通过':'议案未通过'}　${r.yes}%</h2>通过门槛 51% · ${s.answer}文本</div>${[r.left,r.right].map((rows,i)=>'<h3>'+(i?'Grüne':'CDU')+'　+'+r.points[i]+' 分</h3>'+rows.map(x=>line(...x)).join('')+line('盟约资金 / 永久收入','+'+s.payouts[i].cash+' / +'+s.payouts[i].income)).join('')}`
}
function changes(a,b){return diff(a,b).map(x=>'<p>'+x+'</p>').join('')||'条文无变化'}
function show(reset=false){
 const old=[...document.querySelectorAll('#panels .scroll')].map(x=>[x.scrollTop,x.scrollLeft])
 renderFrame()
 if(['组内协调','表决动员'].includes(s.stage))return treeView()
 const a=assessment(current()),phase=s.phase
 const tabs=phase?[[ ],['意见','方案','票势'],[s.ballot?'表决':'咨询','方案','票势'],['全会','文本','票势']][phase]:['人物','盟约','技能与物品']
 $('#tabs').innerHTML=tabs.map((x,i)=>B('tab:'+i,x,i===s.tab?'on':'')).join('')
 if(!phase){lineup();return}
 $('#panels').className='workspace papers'
 $('#panels').innerHTML=[panel(phase===1?'工作组意见':phase===2?s.stage:'议会现场',phase===1?discussion():phase===2?consult(a):plenary()),panel((s.settled?'最终文本':s.ballot?'二次方案':s.stage==='初稿评估'?'周一初稿':'措施文件')+'　V'+s.versions.length,documentView()),panel('我方预测',tally()+goals(a))].join('')
 document.querySelectorAll('#panels .pane').forEach((el,i)=>el.classList.toggle('visible',s.tab===i))
 if(!reset)document.querySelectorAll('#panels .scroll').forEach((x,i)=>{if(old[i])x.scrollTo(old[i][1],old[i][0])})
 const buttons=phase===1?B('submit','提交初稿　→','prime'):s.stage==='初稿评估'?B('begin','开始咨询与修订　→','prime'):s.stage==='咨询与修订'?B('vote','表决前协调　→','prime'):phase===2?B('assemble','进入全体辩论　→','prime'):s.settled?B('restart','再试一周　↻','prime'):B('keep','维持原案')+B('amend','接受修正　→','prime')
 const hint=s.settled?'结算完成':s.stage==='咨询与修订'?'未决定的建议将在表决时记为未采纳':'缺口 '+a.g.filter(Boolean).length+' 项　·　预计 '+sum(s.track.at(-1))+' 票'
 $('#actions').innerHTML='<p>'+hint+'</p><div>'+(s.events.length?B('replay','重播'):'')+(editable()?B('undo','撤回','',!s.undo.length):'')+buttons+'</div>'
 
}

let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let playing=false,paused=false,fast=false,timer,cursor=0,remaining=0,since=0,busy=false
function setMotion(){document.documentElement.classList.toggle('quiet',reduced)}
function notifyLine(x){announce_transition($('#transition'),x,{duration:1900})}
function animateOnce(el,frames,options){
 if(!el.animate)return Promise.resolve()
 const effect=el.animate(frames,options)
 return Promise.race([effect.finished.catch(()=>{}),new Promise(done=>setTimeout(done,options.duration+90))]).then(()=>effect.cancel())
}
function weekFade(el,enter){
 if(reduced)return Promise.resolve()
 return animateOnce(el,enter?[{opacity:0},{opacity:1}]:[{opacity:1},{opacity:0}],
  {duration:enter?190:140,easing:enter?'ease-out':'ease-in'})
}
function transition(fn){
 if(busy)return
 busy=true
 const box=$('#panels')
 const go=()=>{
  if(!active||!box.isConnected)return;const events=fn()
  busy=false
  if(events?.length)play(events)
  else {s.events=[];show(true)}
  weekFade(box,true)
 }
 if(reduced)go()
 else weekFade(box,false).then(go)
}
function readPaper(){
 if(busy)return
 s.paper=true;freeze();front()
 weekFade($('#edition'),true)
}
async function fold(){
 if(busy||!s.paper)return
 busy=true
 const paper=$('#edition')
 if(!game.news.edition.startApplied){
  acknowledge_news(game)
  s.log.push('报纸确认 · 双方资金 '+game.news.edition.start[0].cash)
  show()
 }
 await weekFade(paper,false)
 if(!active||!paper.isConnected)return;paper.hidden=true;s.paper=false;busy=false;$('#frame').inert=false;resumeClock()
}
// Each party has 100 simulated votes, preserving the six equal weights.
const counts=a=>a.votes.map(v=>v.value)
const sum=row=>row.reduce((a,b)=>a+b,0)
// The two whips keep separate notebooks. Only announced actions reach the other side.
let oppositionDesk
function oppositionStart(cards){
 const strength=cards.reduce((n,c)=>n+(c.negotiation||0)+(c.oratory||0),0)
 const home=cpu().party
 const base=M.teams.map(p=>cap(49+pl[p].positions.investment*5+(p===home?-strength:0)))
 return {home,strength,rows:[base]}
}
function observePublic(desk,event){
 const last=desk.rows.at(-1),{party,force=0,published,report}=event
 const next=last.map((n,j)=>{
  const p=M.teams[j]
  if(report?.party===p)return report.value
  if(published){
   const gapsCount=gaps(published).filter(Boolean).length
   const signal=59-5*gapsCount+pl[p].positions.investment*(M.price[published[1]]-10)+(published[10]?4:0)
   return cap(.35*n+.65*signal-(p===desk.home?desk.strength*.55:0))
  }
  return cap(n+force*(party===p?1:p===desk.home?.25:.5))
 })
 desk.rows.push(next)
}
function recordPoint(label,values,why,visible=null){
 s.track.push(values.slice())
 s.nodes.push({label,why,phase:s.phase})
 if(visible)observePublic(oppositionDesk,visible)
 return s.track.length-1
}
function decision(label,why,publicBill=false){
 const base=counts(s.ballot&&s.answer!=='修正'?s.ballot:assessment(current()))
 const row=base.map((v,j)=>cap(v+s.swing[j]))
 recordPoint(label,row,why,publicBill?{published:current()}:null)
}
function applySignal(base,party,force,spill=0){
 return base.map((n,j)=>{
  const p=M.teams[j]
  const delta=p===party?force:caucus_key(p)===caucus_key(party)?Math.round(force*.6):spill
  s.swing[j]=Math.max(-15,Math.min(15,s.swing[j]+delta))
  return cap(n+s.swing[j])
 })
}
function observeFrame(event,i){
 const [title,,id]=event
 const last=s.track.at(-1),c=id&&byId(id)
 let row=last,why='没有新的表态',visible=null
 if(s.phase===1&&c){
  const a=s.discussion.voices[i],base=s.readings[i]
  const repeat=s.discussion.voices.slice(0,i).some(b=>b.k===a.k&&b.v===a.v)
  const tension=(s.scene===1&&i===0)||s.disciplineReaction[id]==='disciplineBacklash'
  const force=tension?-Math.max(2,5-c.negotiation):repeat?1:Math.min(5,Math.round(a.strength/2))
  row=applySignal(base,c.party,force)
  why=tension?'协调受阻，本党支持回落':repeat?'附议既有主张，增强本党信心':'提出新主张，重新评估草案及本党支持'
 }else if(s.phase===2){
  if(i===0){
   const force=Math.max(1,Math.round(c.negotiation/2))
   row=applySignal(counts(assessment(current())),c.party,force)
   why='联络人回应，计入动员效果'
  }else{
   const report=s.ballot.votes[i-1]
   row=last.slice();row[i-1]=report.value;s.swing[i-1]=0
   why=report.party+' 已表态，更新该党基准'
   visible={report:{party:report.party,value:report.value}}
  }
 }else if(s.phase===3&&!s.settled&&c){
  const a=s.ballot,ready=a.prep>=a.need,holes=a.g.filter(Boolean).length
  const strength=Math.max(1,Math.round((c.oratory+c.negotiation)/2))
  const force=[strength,-strength-(holes?2:0),ready?strength+2:-2,holes?-3:0][i]
  const spill=[1,holes?-2:0,ready?2:-1,holes?-1:0][i]
  row=applySignal(counts(a),c.party,force,spill)
  why=['提案人争取本党支持',holes?'质询指出执行缺口':'反方追问复审责任',ready?'准备充分，答辩挽回支持':'答辩材料不足，部分支持转为观望',holes?'修正动议分流原案支持':'动议未改变当前估计'][i]
  visible={party:c.party,force}
 }else if(s.settled&&i===0){
  why='最终文本宣读完毕'
 }else if(s.settled){
  why=i===1?'已公布总票，保留表决前的分党预测':'表决结束，预测已封存'
 }
 return recordPoint(title,row,why,visible)
}
// Commit on display, or in order when skipping. Replays point to the original samples.
function advanceForecast(to){
 while(s.frames.length<=to&&s.frames.length<s.events.length){
  const i=s.frames.length
  s.frames.push(observeFrame(s.events[i],i))
 }
}
function forecastIndex(){return playing?s.frames[cursor]:s.track.length-1}
const inks=['#858fa3','#3388f0','#e94a56','#31a96a','#be65d8','#13b9c9']
const signed=n=>n>0?'+'+n:String(n)
function tally(end=forecastIndex(),expanded=false){
 const rows=s.track.slice(0,end+1),last=rows.at(-1),previous=rows.at(-2)||last
 const node=s.nodes[end],n=s.events.length
 const final=s.settled&&end>=s.frames[1],total=final?s.result.yes*6:sum(last)
 const w=expanded?560:334,h=expanded?245:173
 const x=i=>30+(w-43)*i/Math.max(4,end),y=v=>h-26-v*(h-40)/100
 const grid=[0,25,50,75,100].map(v=>`<path d="M30 ${y(v)}H${w-13}" stroke="currentColor" opacity=".16"/><text x="24" y="${y(v)+4}" text-anchor="end">${v}</text>`).join('')
 const ticks=rows.map((_,i)=>i===end||i===0||i%Math.ceil(Math.max(end,1)/5)===0&&end-i>Math.max(1,end/10)?`<text x="${x(i)}" y="${h-8}" text-anchor="middle">${i}</text>`:'').join('')
 const lines=M.teams.map((p,j)=>`<g stroke="${inks[j]}" fill="${inks[j]}"><polyline fill="none" stroke-width="2.1" stroke-linejoin="round" points="${rows.map((r,i)=>x(i)+','+y(r[j])).join(' ')}"/>${rows.map((r,i)=>`<circle cx="${x(i)}" cy="${y(r[j])}" r="${i===end?3.5:1.55}"><title>${s.nodes[i].label} · ${p} ${r[j]} 票</title></circle>`).join('')}</g>`).join('')
 const hit=rows.map((_,i)=>`<rect data-do="point:${i}" x="${x(i)-(x(1)-30)/2}" y="0" width="${x(1)-30}" height="${h}" fill="transparent"><title>${s.nodes[i].label}</title></rect>`).join('')
 return `<aside class="whip">${playing&&!expanded?`<div class="row"><b>议程进度</b><span>${cursor+1} / ${n}</span></div><progress value="${cursor+1}" max="${n}" aria-label="议程进度"></progress>`:''}
 <div class="row"><b>${final?'最终折算赞成票':'我方预计赞成票'}</b><strong>${total}<small> / 600</small></strong></div>
 <div class="threshold">${total>=306?'高出门槛 '+(total-306)+' 票':'距通过还差 '+(306-total)+' 票'} · 通过线 306 票</div>
 <div class="row trend-title"><b>各党赞成票</b><small>票 / 议程时间</small></div>
 <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="我方预测，纵轴票数，横轴按议程先后排列">${grid}${ticks}<path d="M${x(end)} 10V${h-26}" stroke="currentColor" stroke-dasharray="3 4" opacity=".45"/>${lines}${hit}</svg>
 <div class="vote-key">${M.teams.map((p,i)=>`<span><i style="background:${inks[i]}"></i>${p}<b>${last[i]}</b><small>${signed(last[i]-previous[i])}</small></span>`).join('')}</div>
 <div class="trend-note"><b>#${end}　${node.label}</b><br>${node.why} · ${signed(sum(last)-sum(previous))} 票</div>
 ${expanded?'<small>我方估计，每党 100 张模拟票。横轴每一步代表一次决策或议程事件。最终只公布折算总票。</small>':B('point:'+end,'查看时间线 ↗','trend-open')}</aside>`
}
function inspectPoint(i){
 const max=forecastIndex()
 if(!Number.isInteger(i)||i<0||i>max)return
 drawer('我方票数预测',tally(i,true)+'<div class="row">'+B('point:'+(i-1),'上一节点','',!i)+B('point:'+max,'回到当前')+B('point:'+(i+1),'下一节点','',i===max)+'</div>')
}

function play(events){
 if(events){
  s.frames=[]
  s.events=structuredClone(events)
  s.log.push(...events.map(e=>e[0]+' · '+e[1]))
 }
 playing=true;cursor=0;paused=false;frameEvent()
}
function freeze(){
 clearTimeout(timer)
 if(since)remaining=Math.max(0,remaining-(performance.now()-since)*(fast?3:1))
 since=0
}
function resumeClock(){
 if(!playing||paused||s.paper||document.hidden||$('#drawer').open||since)return
 since=performance.now()
 timer=setTimeout(()=>{since=0;cursor++;if(cursor>=s.events.length)endPlay();else frameEvent()},remaining/(fast?3:1))
}
function playbackControls(){
 $('#actions').innerHTML='<span>记录 '+(cursor+1)+' / '+s.events.length+'</span><div>'+B('pause',paused?'继续':'暂停')+B('speed',fast?'3× 快放':'1× 正常')+B('skip','跳至结果','prime')+'</div>'
}
function frameEvent(){
 advanceForecast(cursor)
 const [title,body,id,duration]=s.events[cursor]
 renderFrame()
 $('#tabs').innerHTML=''
 $('#panels').className='panel movie'
 $('#panels').innerHTML=`<div class="screen"><div class="speakers">${team().map(c=>`<span class="delegate ${c.id===id?'live':''}">${chair({...c,name:surname(c.id)})}</span>`).join('')}</div><article class="speech agenda-file-sheet"><small>${['',session().name,'党团表决',s.settled?'表决结果':'全体辩论'][s.phase]}　/　${String(cursor+1).padStart(2,'0')}</small><h2>${title}</h2><p>${id?speechText(body):body}</p></article></div>${tally()}`
 remaining=duration||Math.min(6500,Math.max(3000,body.length*105))
 playbackControls();resumeClock()
}
function endPlay(){advanceForecast(s.events.length-1);freeze();playing=false;paused=false;if(s.settled)s.stage='积分明细';show(true)}
document.addEventListener('visibilitychange',()=>active&&(document.hidden?freeze():resumeClock()))

function drawer(title,html){
 freeze()
 $('#detailTitle').textContent=title;$('#details').innerHTML=html
 if(!$('#drawer').open)$('#drawer').showModal()
 $('#details').scrollTop=0
}
function historyView(){
 drawer('版本与记录',B('log','完整日志')+s.versions.map((v,i)=>`<div class="note"><b>V${i+1}　${v.source}</b> ${B('version:'+i,'全文')}<p>${i?changes(s.versions[i-1].p,v.p):''}</p>${v.reasons.join('<br>')}<p>投入 ${v.a.cost} 亿 · 准备 ${v.a.prep}/${v.a.need} · 支持 ${v.a.support}% · 风险 ${v.a.risk}%</p></div>`).reverse().join(''))
}
function toggleSeat(id){
 if(s.phase||!dossier.pool.includes(id))return
 if(selected.has(id))selected.delete(id)
 else if(selected.size<5)selected.add(id)
 else return notifyLine('已满五人，请先取消一名成员')
 show()
 if($('#drawer').open)allSeats()
}
function allSeats(){
 drawer('出席名单　'+selected.size+' / 5',me().owned.map(c=>line(chair(c)+'<br>'+c.domains.map(t).join(' · '),B('pick:'+c.id,selected.has(c.id)?'移出':'加入'))).join(''))
}
function handle(command){
 const [action,key,value]=command.split(':'),i=Number(key),v=Number(value)
 if(busy)return
 switch(action){
 case 'point':return inspectPoint(i)
 case 'agenda':return drawer('铁路基础设施',s.file)
 case 'motion':reduced=!reduced;setMotion();renderFrame();return
 case 'close':return $('#drawer').close()
 case 'news':return readPaper()
 case 'fold':return fold()
 case 'econ':return economyDrawer();case 'info':return drawer('铁路基础设施 · 资料卡','<h3>'+loc(dossier.issue.title)+'</h3><p>'+loc(dossier.issue.summary)+'</p><p>党纲 · '+loc(pl.CDU.goals)+'</p><h3>核实依据</h3>'+dossier.verified.map(x=>'<p><a href="'+x.url+'" target="_blank" rel="noopener">'+x.title+'</a>　'+x.checked+'<br>'+x.text+'</p>').join('')+'<h3>玩法估算</h3><p>模拟情景，非现实预测。三个范围最低分别投入 6、12、21 亿。专项拨款上限 14 亿，州配套可增至 26 亿。过渡至少半年。公开进度并保证接驳，回应汉堡新闻。预算与玩家资金分开。</p><p>六党各计 100 张模拟票，折线记录各党在议程节点的赞成票估计。最终票数按裁定百分比折算，306 票通过。六党各占相同预测权重，65% 起支持，45% 起附条件。周三综合两版支持、目标、风险、准备差和修正动议，51% 通过。德国实际立法程序未在此完整模拟。</p>')
 case 'history':return historyView()
 case 'log':return drawer('本周日志',s.log.map((x,j)=>line(String(j+1).padStart(2,'0'),x)).join('')+s.consults.map(c=>'<p>'+c.name+' · V'+c.version+' · €2 · '+c.status+'<br>'+c.advice.join('<br>')+'</p>').join('')+(s.settled?s.payouts[0].gains.map(g=>line(loc(g.name),'+'+g.add+' 层')).join(''):''))
 case 'goals':return drawer('党团目标与依据',goals(assessment(current()),true))
 case 'diff':return drawer('相较周一初稿',changes(s.draft,current())+['achievement','support','risk','need','cost'].map((k,j)=>line(['达成率','支持率','风险','准备要求','投入（亿）'][j],s.draftA[k]+' → '+assessment(current())[k])).join(''))
 case 'version':case 'full':{
 const version=s.versions[i]||s.versions.at(-1)
 return drawer('铁路基础设施　/　V'+(s.versions.indexOf(version)+1),B('history','历史版本')+billArticle(version.p))}
 case 'list':return allSeats()
 case 'pick':return toggleSeat(key)
 
 case 'tab':s.tab=i;if(!s.phase){$('#panels').dataset.tab=i;$('#tabs').querySelectorAll('button').forEach((b,j)=>b.classList.toggle('on',j===i));refresh_portraits(document,CONTENT.portraits);return}show();if(i===0&&!s.room)$('.scroll').scrollTop=0;return
 case 'group':s.group=i;show();document.querySelectorAll('#panels .scroll')[1].scrollTop=0;return
 case 'lock':if(!selected.size||s.phase)return;return transition(()=>{const events=lock();notifyLine(s.receipts.join('　')||'阵容锁定 · 准备 '+s.prep);return events})
 case 'lead':case 'branch':
  if(!['组内协调','表决动员'].includes(s.stage))return
  if(action==='lead'){s.lead=i;s.branch=null}else s.branch=i
  return treeView()
 case 'confirmRoom':return confirmRoom()
 case 'backConsult':if(s.stage==='表决动员'){s.lead=s.branch=null;s.stage='咨询与修订';show(true)}return
 case 'set':if(editable()&&current()[i]!==v){const prev=assessment(current()),oldTotal=sum(s.track.at(-1));update({[i]:v},'手动修订 · '+fields[i][0]);decision(fields[i][0]+' · '+clause(current(),i),'按修订后的条文重新估计');const a=assessment(current());notifyLine('预计 '+oldTotal+' → '+sum(s.track.at(-1))+' 票　风险 '+prev.risk+' → '+a.risk+'%');show()}return
 case 'undo':if(editable()){undoEdit();show()}return
 case 'submit':return transition(submit)
 case 'begin':decision('开始咨询','初稿评估完成');s.stage='咨询与修订';s.tab=0;return show(true)
 case 'invite':invite(i);show();return
 case 'accept':case 'reject':decide(i,action==='accept');show();return
 case 'vote':if(s.stage==='咨询与修订'){s.stage='表决动员';s.lead=s.branch=null;show(true)}return
 case 'assemble':return transition(assemble)
 case 'keep':case 'amend':return transition(()=>finish(action==='amend'))
 case 'pause':case 'speed':freeze();if(action==='pause')paused=!paused;else fast=!fast;playbackControls();resumeClock();return
 case 'skip':return endPlay()
 case 'replay':return play()
 case 'restart':return drawer('重新开始本周？','<p>当前版本、记录及积分将被清空。</p>'+B('reset','确认重新开始','prime'))
 case 'reset':freeze();playing=false;$('#drawer').close();start();return
 }
}

let active=false
function start(){
 active=true; busy=false;playing=false;paused=false
 document.body.classList.add('week-mode')
 $('#main').innerHTML=`<div id="frame"><div id="top"></div><div id="ticker"></div><section id="workspace">
 <div id="heading"></div><div id="tabs"></div><div id="panels"></div><div id="actions" class="deployment-controls"></div></section></div>
 <div id="edition" hidden></div><dialog id="drawer"><div class="row"><h2 id="detailTitle"></h2>${B('close','×','close')}</div><div id="details"></div></dialog>`
 $('#drawer').addEventListener('close',()=>{if(active)resumeClock()})
 $('#ticker').setAttribute('role','button');$('#ticker').tabIndex=0
 $('#ticker').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();readPaper()}}
 $('#status').textContent=t('round')+' 1 · 议会周'
 fresh();setMotion();show(true);front()
}
function exit(){
 freeze();playing=false;active=false;busy=false;resetEquipmentUi()
 document.documentElement.classList.remove('quiet')
 document.body.classList.remove('week-mode')
 $('#transition').classList.remove('play');$('#transition').textContent='';game=null;selected=new Set();$('#status').textContent='';render()
}
function refresh(){
 document.documentElement.lang=lang;apply_theme();$('#language').value=lang;$('#new').textContent=t('new')
 if(playing)renderFrame();else show()
 if(s.paper)front()
}
globalThis.kpWeek={get active(){return active},start,exit,refresh}
document.addEventListener('click',event=>{
 if(!active)return
 if(event.target.closest('#rules')){freeze();$('#rules-dialog').addEventListener('close',()=>{if(active)resumeClock()},{once:true});return}
 if(!event.target.closest('#main'))return
 const el=event.target.closest('[data-do],[data-action]')
 const action=el?.dataset.action
 const cmd=el?.dataset.do||({ack_news:'fold',close_news:'fold',deploy:'lock',show_news:'news'})[action]||(event.target.closest('#ticker')?'news':null)
 if(cmd){event.stopPropagation();if(!el?.disabled)handle(cmd)}
 else if(busy)event.stopPropagation()
},true)
document.addEventListener('keydown',event=>{
 if(!active||busy||$('#drawer').open||$('#rules-dialog').open)return
 if(s.paper){if(event.key==='Escape'&&game.news.edition.startApplied)fold();return}
 if(playing&&event.key===' '&&event.target.tagName!=='BUTTON'){event.preventDefault();handle('pause')}
})

})();
