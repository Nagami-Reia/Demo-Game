;(()=>{
const dossier={
 issue:CONTENT.agendas.find(a=>a.id==='infrastructure'),
 edition:['news_021','news_020','news_015'].map(id=>CONTENT.newsEvents.find(x=>x.id===id)),
 verified:[
 ['GG Art. 87e (1), (5)','联邦铁路的交通行政由联邦自行管理。依据该条第 1 至 4 款制定的法律须获联邦参议院同意。','gg/art_87e.html'],
 ['GG Art. 77 (1)','联邦议院通过的联邦法律须立即转送联邦参议院。周三裁定仅代表游戏内表决。','gg/art_77.html']
 ].map(([title,text,path])=>({title,text,url:'https://www.gesetze-im-internet.de/'+path,checked:'2026-12-20'})),
 model:{unit:'亿欧元',price:[6,12,21],capacity:[6,14,26],period:[3,6,12],limits:[12,24,36],deadline:24,reportNews:'news_021',teams:['CDU','CSU','SPD','Grüne','Linke','AfD','SSW']},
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
let plan=null
const demo={fields:dossier.fields,groups:dossier.groups,experts:dossier.experts,initial:dossier.initial}
let fields=demo.fields
const M=dossier.model,headline=dossier.edition[0],pl={...CONTENT.platforms,SSW:{title:{zh:'SSW · 独立表态'},priorities:{social:.6,climate:.5},positions:{investment:0}}}
// 2025 final election result. SSW is a single simulated seat, not a playable faction.
const seats=[164,44,120,85,64,152,1]
const majorityNames={simple:'简单多数',absolute:'绝对多数',twoThirds:'全体三分之二'}
function majorityRule(agenda){
 return agenda.majority??({confidence:'absolute',chancellor:'absolute',constitutional:'twoThirds'}[agenda.procedure]||'simple')
}
function requiredVotes(rule,valid){
 if(rule==='absolute')return 316
 if(rule==='twoThirds')return 420
 if(rule!=='simple')throw Error('unknown_majority')
 return Math.floor(valid/2)+1
}
function ballotLabel(r){
 return r.breakdown?'赞成 '+r.yesVotes+' · 反对 '+r.noVotes+' · 弃权 '+r.abstentions+' · 缺席 '+r.absent+' · '+majorityNames[r.rule]+' '+r.threshold+' 票':'旧制 · '+(r.yesVotes??r.yes*6)+' / 600 票'
}
const byId=id=>CONTENT.roster.find(c=>c.id===id)||game?.players.flatMap(p=>p.owned).find(c=>c.id===id), surname=id=>byId(id).name.split(' ').at(-1)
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
function liveIssue(){return integrated()&&game.agenda.id!==dossier.issue.id}
function issueName(){return loc(game.agenda.title)}
function generalRecord(id,scene,c){
 const d=byId(id),topic=issueName()
 const records={
  proposal:'提请审议《'+topic+'》的实施方案，拟投入'+c.money+'，采取'+c.area+'。',
  question_funding:'请明确经费来源及拨付条件。',question_authority:'谁负责执行，谁承担监督责任？',
  question_schedule:'过渡期间如何保障受影响的人群？',question_oversight:'出现超支时由谁复审？',
  question_complete:'实施效果未达预期时如何退出？',amendment:'提出修正动议，'+c.patch+'。',
  reply_funding:c.funding+'，'+c.payout+'。',reply_authority:c.duties+'。',reply_schedule:c.start+'，过渡期 '+c.transition+' 个月。',reply_oversight:c.report+'，'+c.review+'。',
  reply_ready:'相关材料已经备齐。',reply_unready:'尚需补交书面说明。',success:'转入落实和监督。',failure:'本次表决未通过，记录保留意见。'
 }
 if(records[scene])return records[scene]
 if(scene.startsWith('mobilize'))return '由'+d.name+'联络'+d.party+'成员，核实表决意向。'
 return ['协调发言顺序','核对外传的会议记录','接替缺席成员的联络工作'][s.scene]+'。'+opinion(d).why
}
function speechLine(id,scene,p=current(),extra={}){
 if(plan){
  const i=['funding','authority','schedule','oversight'].indexOf(scene.split('_')[1])
  const q=plan.q
  let text
  if(scene==='proposal')text=(q?'政府就':'本组就')+plan.subjects[0]+'提出以下说明，'+clause(p,0)+'，'+clause(p,plan.guard)+'。'
  else if(scene==='question_complete')text='如何核验'+plan.subjects[plan.guard]+'方面的承诺？'
  else if(i>=0&&scene.startsWith('question'))text=plan.subjects[i]+'方面，'+fields[Object.keys(plan.checks(p)[i])[0]??i+4][0]+'如何安排？'
  else if(i>=0&&scene.startsWith('reply'))text=plan.groups[i].slice(1).map(k=>clause(p,k)).join('，')+'。'
  else if(scene==='amendment'&&extra.patch==='没有新增修改要求')text='现有文本已覆盖本次追问。'
  else if(scene==='amendment')text=(q?'请补充说明，':'建议修正，')+extra.patch+'。'
  else if(scene.startsWith('mobilize'))text='就'+plan.subjects[0]+'与'+byId(id).party+'核对立场。'
  else text=({reply_ready:'材料已备齐。',reply_unready:'仍有材料待补交。',success:q?'答复获得多数认可。':'文本获多数支持。',failure:q?'答复未获多数认可。':'文本未获多数支持。'})[scene]||opinion(byId(id)).why
  return speech_is_active(CONTENT.characterSpeech)?speechText(text):text
 }
 const c=speechContext(id,p,extra)
 if(integrated()&&(liveIssue()||!CONTENT.characterSpeech?.profiles?.[id]?.lines?.[scene]?.length)){const record=generalRecord(id,scene,c);return speech_is_active(CONTENT.characterSpeech)?speechText(record):record}
 if(!speech_is_active(CONTENT.characterSpeech)){
  // Procedural records while the authored draft is withdrawn; these are not character dialogue.
  const records={proposal:`提案范围：${c.area}；预算：${c.money}；资金安排：${c.funding}。`,reply_funding:`预算 ${c.money}；${c.funding}；${c.payout}。`,reply_authority:c.duties,reply_schedule:`${c.start}；过渡 ${c.transition} 个月；启动后 ${c.deadline} 个月内完成。`,reply_oversight:`${c.report}；${c.review}；${c.exit}。`,reply_ready:'准备材料可供核对。',reply_unready:'准备材料不足，后续需补充书面说明。',question_funding:'审查资金来源与修复范围是否匹配。',question_authority:'审查联邦、州与市镇的责任分工。',question_schedule:'审查施工期限与客运保障。',question_oversight:'审查信息公开与复审安排。',question_complete:'审查超支后的复议与退出安排。',amendment:'修正动议：'+(c.patch||''),success:'记录议案通过及后续实施责任。',failure:'记录本次表决未通过。'}
  if(records[scene])return records[scene]
  return scene.startsWith('mobilize_')?'进行党团表决前联络。': '审阅工作组意见与发言安排。'
 }
 return character_speech(CONTENT.characterSpeech,id,scene,c,s.scene+s.versions.length)
}
const remark=id=>speechLine(id,meetingScenes[s.scene])
function floorSpeech(id,p){return speechLine(id,"proposal",p)}
function floorReply(id,p,k,ready){
 const content=speechLine(id,["reply_funding","reply_authority","reply_schedule","reply_oversight"][k],p)
 const close=speechLine(id,ready?"reply_ready":"reply_unready",p)
 return speech_is_active(CONTENT.characterSpeech)?speechText([content,close].map(text=>text.slice(1,-1)).join("")):content+' '+close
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
 selected=new Set(dossier.pool.slice(0,deployment_limit(game.round)))
 equipment_open(game,0).slots={Linnemann:[{id:'directory'},null],Frei:[{id:'legal'},null]}
}
const me=()=>game.players[0],cpu=()=>game.players[1],team=()=>[...selected].map(id=>me().owned.find(c=>c.id===id)??byId(id))


const cap=n=>Math.min(99,Math.max(1,Math.round(n)))
const opinion=c=>{
 const mandate=leader_profile(c),strength=Math.round((c.expertise||3)+domain_weight(c.domains,game.agenda)*3+(mandate?.influence||0)*2)
 if(plan){
  const axis=issueStance(c.party)
  const k=c.domains.includes(game.agenda.domain)?0:c.domains.includes('justice')?plan.guard:c.domains.includes('research')?1:2
  const v=k===0?(axis>.35?2:axis<-.35?0:1):strength>6?2:1
  return {id:c.id,k,v,why:'建议'+fields[k][v+1]+'。',strength,role:mandate?office_label(mandate,'zh'):t(c.domains[0])+'组'}
 }
 const invest=pl[c.party]?.positions.investment??0
 const [k,v,why]=c.domains.includes('economy')&&invest<0?[3,1,'把每笔拨款与验收挂钩。']:
 c.domains.includes('digital')?[8,1,'执行进度应按季公开。']:
 c.domains.includes('justice')&&invest<0?[11,1,'两季未达标就暂停拨款。']:
 invest>0?[10,1,'过渡期间须提供替代服务。']:[9,1,'半年评估后再决定扩围。']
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
 const groups=routes.filter(r=>r.bloc)
 s.groupPrep=groups.map(r=>({name:r.name.zh,gain:(r.tier===2?3:1)+(r.domains.some(d=>agenda_weights(game.agenda)[d]>0)?1:0)}))
 return Math.round(prep/3+(routes.length-groups.length)*.65+sum(s.groupPrep.map(g=>g.gain))+Math.min(5,routes.filter(r=>!r.regionalKey).reduce((n,r)=>n+r.layers,0)/4)+routes.filter(r=>r.regionalKey).reduce((n,r)=>n+4*Math.log1p(r.layers/16),0))
}
function gaps(p){
 if(plan)return plan.checks(p).map(x=>Object.keys(x).length>0)
 return [p[1]<p[0]||!p[2]||M.price[p[1]]>M.capacity[p[2]],p[7]!==1,!p[5]||p[6]<p[0]||p[5]>p[6]||p[0]+p[4]>p[6]||!p[10],!p[8]||!p[9]]
}
function met(p,a){return Object.entries(a).every(([k,v])=>p[k]===v)}
function issueStance(party){
 const a=game.agenda
 return (pl[party]?.positions?.[a.policy.axis]||0)*a.policy.proposalDirection
}
function policySignal(p,party){
 const stance=issueStance(party)
 const evidence=p[4]+p[5]+p[6]+p[7]
 if(plan.q)return (evidence-4)*1.6+(p[10]-1)*2+stance*(p[0]-1)*2
 if(plan.budget)return stance*(p[8]+p[0]-2)*4+(p[6]+p[7]-2)*2
 return stance*(p[0]-1)*8+(p[6]+p[10]-2)*(1.5-stance)
}
function issueAssessment(p){
 const patches=plan.checks(p),g=gaps(p),promises=s.promises.filter(a=>!met(p,a.patch))
 const burden=p.slice(4).reduce((n,x)=>n+x,0)
 const need=5+Math.ceil(burden/2)+p[0]+p[plan.guard]+Number(plan.condition(p))*2
 const retained=s.consults.filter(x=>x.status==='采纳'&&met(p,x.patch)).length
 const prep=(s.prep||0)+retained*(region_now(game,0)?.key==='Baden-Württemberg'&&region_now(game,0).count>=5?3:2)
 const fit=Number(!g[0])+Number(!g[plan.guard])
 const goals=plan.subjects.map((name,i)=>['核查',name+' · '+(g[i]?Object.entries(patches[i]).map(([j,v])=>fields[j][v+1]).join('、'):'条件齐备'),!g[i],dossier.experts[i][0]])
 const trigger=plan.condition(p)
 goals.push(['联动',trigger?plan.reason:'当前选择未触发额外核查',!trigger||p[plan.required]===2,fields[plan.trigger][p[plan.trigger]+1]])
 const procedural=plan.q?[['可核验答复',p[4]+p[5]+p[6]>=4],['允许追问',p[11]>0]]:
  plan.budget?[['额度有来源支撑',p[4]>=p[8]],['审计与放款联动',p[7]>=p[6]&&p[6]>0]]:
  [['权责相称',p[5]>=p[0]],['可独立救济',p[6]===2||p[10]===2]]
 for(const [text,ok] of procedural)goals.push([plan.name,text,ok,issueName()])
 goals.push(['承诺','保留联署意见',!promises.length,promises.map(a=>a.name).join('、')||'组内协调','pledges'])
 const achievement=Math.round(100*goals.filter(x=>x[2]).length/goals.length)
 const risk=cap(7+g.filter(Boolean).length*10+(2-fit)*6+Math.max(0,need-prep)*4+promises.length*7+procedural.filter(x=>!x[1]).length*6+(trigger&&p[plan.required]<2?12:0))
 return {g,goals,achievement,need,prep,retained,fit,promises,risk,cost:burden}
}
function assessment(p,groups=s.discipline){
 if(plan)return partyAssessment(p,groups,issueAssessment(p))

 // Standalone railway demonstration only. All campaign agendas return above.
 const g=gaps(p),limit=pl[me().party].positions.investment<0?12:21
 const cost=M.price[p[1]],need=6+p[0]*4+p[1]+p[8]+p[9]+p[11]+(p[3]===2?2:0)+p[2]+p[10]
 const promises=s.promises.filter(a=>!met(p,a.patch))
 const goals=[
 ['核心',liveIssue()?'扩大覆盖并落实资金':'修复汉堡并覆盖北部干线',p[0]>=1&&p[1]>=p[0],issueName()],
 ['底线','追加资金，分段或审计拨付',!g[0]&&!!p[3],loc(pl[me().party].goals)],
 ['新闻',liveIssue()?'公开进度并提供保障':'公开恢复进度并保障接驳',!!(p[8]&&p[10]),loc(game.news?.edition?.entries?.[0]?.event.title||game.socialEvent?.title||game.agenda.title)],
 ['权限','明确三级分工',!g[1],'地方财政简讯与权限审查'],
 ['协商','联邦投入控制在 '+limit+' 亿以内',cost<=limit,loc(pl[me().party].title)],
 ['时间','留足过渡期，24 个月内完工',!g[2]&&M.limits[p[6]]<=M.deadline&&p[4]<2,'执行期限和过渡安排'],
 ['评估','定期监督及复审',!g[3],'公众监督要求'],
 ['承诺','维持已署名条款',!promises.length,promises.map(x=>x.name).join('、')||'周一协调及周二咨询','pledges']
 ]
 const procedure=game.agenda.procedure
 const requirements=procedure==='budget'?[
  ['独立审计后拨付',p[3]===2],['超支两成自动复议',p[11]===2]
 ]:procedure==='question'?[
  ['按月公开并独立审计',p[8]===2],['每季度评估',p[9]===2]
 ]:game.agenda.domain==='social'||game.agenda.domain==='health'?[
  ['过渡期至少 12 个月',p[5]===2],['下季或以后启动',p[4]>=1]
 ]:[
  ['保留紧急例外和最低保障',p[10]===2],['季度评估并复查超支',p[9]===2]
 ]
 goals.unshift(...requirements.map(([text,ok])=>['议程',text,ok,issueName()]))
 const fit=requirements.filter(x=>x[1]).length
 const achievement=Math.round(goals.filter(x=>x[2]).length*100/goals.length)
 const retained=s.consults.filter(x=>x.status==='采纳'&&met(p,x.patch)).length
 const prep=s.prep+retained*(region_now(game,0)?.key==='Baden-Württemberg'&&region_now(game,0).count>=5?3:2)
 const risk=cap(8+g.filter(Boolean).length*13+Math.max(0,need-prep)*3+promises.length*7+(p[0]+p[4]>p[6]?9:0)+(!p[11]?5:0)+(!p[3]?7:0)+Math.max(0,p[5]-p[6])*6-p[8]*2-p[9]*2)
 return partyAssessment(p,groups,{g,goals,achievement,prep,need,cost,risk,promises,retained,fit,limit})
}
function partyAssessment(p,groups,{g,goals,achievement,prep,need,cost,risk,promises,retained,fit,limit}){
 const domain=game.agenda.domain
 const polls=game.polls?.shares||{},baseline=initial_polls().shares
 const votes=M.teams.map((party,j)=>{
  const partyLine=pl[party],relation=CONTENT.policyRelations.find(r=>[r.a,r.b].includes(me().party)&&[r.a,r.b].includes(party))
  const home=party===me().party,ally=caucus_key(party)===caucus_key(me().party)
  const trust=home?1:ally ? .85 : relation?.cooperation??.15
  const priority=partyLine.priorities[domain]??.55
  const opinion=party==='SSW'?0:3*Math.tanh(((polls[party]??baseline[party])-baseline[party])/4)
  const affinity=(relation?.sharedDomains.includes(domain)?3:0)-(relation?.frictionDomains.includes(domain)?2:0)
  const stance=issueStance(party)
  const base=(party==='SSW'?46:34)+stance*9+17*(trust-.4)+10*(priority-.6)+opinion+affinity
  const cohesion=groups?.[caucus_key(party)]?.cohesion??.65
  const coalition=['CDU','CSU','SPD'].includes(party)
  const coordination=base+(coalition?12*cohesion:-5)+(s.coordination?.[j]||0)+5*Math.tanh(s.org*4)+(ally?1:party===cpu().party?-1:0)*cohesion*6
  const line=plan?policySignal(p,party):partyLine.positions.investment*(cost-10)*1.25+partyLine.priorities.social*(p[10]?3:-4)+partyLine.priorities.climate*(p[0]-1)*4
  const scope=plan?(fit-1)*priority*3:priority>.75?(p[0]-1)*5:0
  const policy=coordination+line+scope+(achievement-55)*(plan?.q ? .32 : .26)-(risk-35)*(plan?.budget ? .22 : .16)+(fit-1)*(3+priority*2)
  const mobilized=policy+mobilizationShift(s.mobilization?.boosts[party]||0,s.mobilization,party)
  const value=projectedSupport(party,mobilized,0)
  const stages=[base,coordination,mobilized]
  return {party,value,stages,status:value>=65?'支持':value>=45?'附条件':'保留',reason:plan?(g.some(Boolean)?'要求说明'+plan.subjects[g.indexOf(true)]:plan.name+' · '+clause(p,0)):partyLine.positions.investment<0&&cost>limit?'要求压低总额':!p[10]?'补上通勤保障':g[0]?'补足资金来源':g[1]?'明确州的职责':loc(partyLine.title)}
 })
 const support=Math.round(votes.reduce((n,a,i)=>n+a.value*seats[i],0)/630)
 return {g,goals,achievement,prep,need,cost,risk,votes,support,promises,retained}
}
function debate(p){
 const a=assessment(p),short=a.g.findIndex(Boolean)
 const move=integrated()?counter('debate',p):null
 const k=move?move.focus:short<0?3:short
 const fix=dossier.experts[k][3](p)
 if(plan&&short<0){const key=[k+4,k+8].find(j=>p[j]<2);if(key!=null)fix[key]=p[key]+1}
 else if(short<0){for(const key of Object.keys(fix))delete fix[key];Object.assign(fix,{11:2,9:2})}
 const speaker=s.mobilization?.speaker||team()[0].id
 const reply=floorReply(speaker,p,k,a.prep>=a.need)
 const questioner=move?.speaker||opposition()[0]?.id||null
 const question=plan&&plan.condition(p)&&p[plan.required]<2&&k===plan.required?plan.reason+'，政府将如何回应？':questioner?speechLine(questioner,!plan&&short<0?'question_complete':['question_funding','question_authority','question_schedule','question_oversight'][k],p):plan?'请说明'+plan.subjects[k]+'。':'请说明执行责任。'
 return {fix,k,reply,speaker,questioner,question}
}
// A rank keeps its identity as the party centre moves across the four stages.
// Firm no, leaning no, uncommitted, leaning yes, firm yes.
const voteOdds=[0,.22,.5,.78,1]
const abstainOdds=[0,.04,.16,.04,0],absenceRate=.02
const projected=(pct,i)=>Math.round(seats[i]*(1-absenceRate)*Math.min(100,Math.max(0,pct))/100)
// A divided caucus has more persuadable members. Counter-pressure still reduces the whole effect.
const mobilizationShift=(n,action,party)=>(24+(n>0&&party&&action?.swingTarget===party?(action.swingReach||0):0))*Math.tanh(n/10)
function bands(centre,size=100){
 const [a,b,c,d]=[-24,-8,8,24].map(offset=>Math.min(size,Math.max(0,Math.round(size*(centre+offset)/100))))
 return [size-d,d-c,c-b,b-a,a]
}
function seatEstimate(centre){
 return Math.round(bands(centre).reduce((n,count,k)=>n+count*voteOdds[k]*(1-abstainOdds[k]),0))
}
// Local stream per caucus. Replaying a speech or restoring a save never rerolls.
function seatDraw(j){
 let x=((game.initialSeed??game.seed)^Math.imul(game.round,0x9e3779b9)^Math.imul(j+1,0x85ebca6b))>>>0
 return ()=>{
  x=(x+0x6d2b79f5)>>>0
  let t=Math.imul(x^(x>>>15),x|1)
  t^=t+Math.imul(t^(t>>>7),t|61)
  return ((t^(t>>>14))>>>0)/4294967296
 }
}
function countBallots(breakdown,rule){
 if(breakdown.length!==seats.length||breakdown.some((r,i)=>{
  const values=[r.yes,r.no,r.abstain,r.absent]
  return values.some(n=>!Number.isInteger(n)||n<0)||sum(values)!==seats[i]
 }))throw Error('invalid_seat_count')
 const partyVotes=breakdown.map(r=>r.yes),yesVotes=sum(partyVotes)
 const total=k=>sum(breakdown.map(r=>r[k]))
 const noVotes=total('no'),abstentions=total('abstain'),absent=total('absent')
 const valid=yesVotes+noVotes,threshold=requiredVotes(rule,valid)
 return {breakdown,partyVotes,yesVotes,noVotes,abstentions,absent,rule,threshold,
  yes:Math.round(10000*yesVotes/630)/100,passed:yesVotes>=threshold}
}
function liveLedger(){
 const pcs=game.roundRuntime?.pcs
 return pcs?.mode==='live'?pcs:null
}
function conversion(party,centre,observer){
 return caucusConversion({totals:liveLedger().totals,agenda:game.agenda,party,centre,observer,homes:[me().party,cpu().party]})
}
function projectedSupport(party,centre,side){
 if(!liveLedger())return seatEstimate(centre)
 const c=conversion(party,centre,side)
 return Math.round(sum(bands(c.final).map((count,k)=>count*caucusOdds(c,voteOdds[k],abstainOdds[k],absenceRate).yes))/(1-absenceRate))
}
function floorModel(p,actual=false,withoutPressure=false){
 const a=actual?assessment(p,game.discipline?.groups??{}):assessment(p)
 const powers=game.roundRuntime?.power||[0,0]
 const conversions=[]
 const balance=actual&&!liveLedger()?Math.round(10*(powers[0]-powers[1])/(1+powers[0]+powers[1])):0
 const moves=withoutPressure?[]:[s.moves[0],s.moves[2]].filter(Boolean)
 // Replay with identical seat draws. Restore the Tuesday mobilization that was
 // subtracted at vote(), in both the current and prior texts (same boost).
 const liaison=withoutPressure?s.moves[1]:null
 const shifts=[],stages=[]
 const breakdown=a.votes.map((v,j)=>{
  const prior=s.ballot.votes[j]||v
  const centre=v.stages[2]+.2*((prior.stages?.[2]??prior.value)-v.stages[2])
  const speech=(s.swing[j]||0)*.7
  const pressure=moves.reduce((n,m)=>n+(v.party===m.party?m.pressure:0),0)
  const weight=v.party===me().party ? .55 : v.party===cpu().party ? .75 : 1
  const boost=s.mobilization?.boosts[v.party]||0
  const restore=liaison?.party===v.party?mobilizationShift(boost+liaison.pressure,s.mobilization,v.party)-mobilizationShift(boost,s.mobilization,v.party):0
  const raw=centre+speech+balance*weight-pressure+restore
  const conversionRow=liveLedger()?conversion(v.party,raw,actual?null:0):null
  const final=conversionRow?.final??raw
  if(conversionRow)conversions.push({party:v.party,...conversionRow})
  shifts.push({speech,pressure})
  const size=seats[j]
  const states=[v.stages[0],v.stages[1],prior.stages?.[2]??prior.value,final].map(x=>bands(x,size))
  stages.push(states)
  const r={party:v.party,yes:0,no:0,abstain:0,absent:0}
  const odds=conversionRow&&voteOdds.map((pct,k)=>caucusOdds(conversionRow,pct,abstainOdds[k],absenceRate))
  if(!actual&&odds){
   const expected=key=>Math.round(sum(states[3].map((n,k)=>n*odds[k][key])))
   r.absent=expected('absent')
   r.abstain=Math.min(size-r.absent,expected('abstain'))
   r.yes=Math.min(size-r.absent-r.abstain,expected('yes'))
   r.no=size-r.absent-r.abstain-r.yes
   return r
  }
  if(!actual){
   const forecast=bands(final)
   r.absent=Math.round(size*absenceRate)
   r.abstain=Math.round((size-r.absent)*sum(forecast.map((n,k)=>n*abstainOdds[k]))/100)
   r.yes=Math.min(size-r.absent-r.abstain,projected(seatEstimate(final),j))
   r.no=size-r.absent-r.abstain-r.yes
   return r
  }
  const draw=seatDraw(j)
  states[3].forEach((count,k)=>{
   for(let seat=0;seat<count;seat++){
    const attendance=draw(),abstain=draw(),support=draw()
    r[attendance<(odds?.[k].absence??absenceRate)?'absent':abstain<(odds?.[k].neutral??abstainOdds[k])?'abstain':support<(odds?.[k].support??voteOdds[k])?'yes':'no']++
   }
  })
  return r
 })
 return {...countBallots(breakdown,majorityRule(game.agenda)),stages,...(conversions.length?{conversions}:{}),balance,floor:Math.round(sum(shifts.map((x,j)=>x.speech*seats[j]))/630),pushback:sum(shifts.map(x=>x.pressure))}
}
function verdict(p){
 const a=assessment(p,game.discipline?.groups??{}),b=s.ballot,amend=s.answer==='修正'
 const outcome=floorModel(p,true)
 const {passed}=outcome
 if(integrated()&&!active_crisis(game)){
  const baseline=floorModel(p,true,true)
  const blocked=Math.max(0,baseline.yesVotes-outcome.yesVotes)
  const newNo=Math.min(blocked,Math.max(0,outcome.noVotes-baseline.noVotes))
  const focus=s.challenge.k
  const challenged=!!s.challenge.questioner
  const gap=challenged&&!!b.g[focus]
  const changed=challenged&&amend&&p.some((v,i)=>v!==s.second[i])
  // A correction by the opposition cannot earn authorship credit for government.
  const objectives=a.goals.map((goal,i)=>({goal,i})).filter(({goal})=>goal[4]!=='pledges')
  const retained=objectives.filter(({goal,i})=>goal[2]&&b.goals[i][2]).length
  return {...outcome,...week_score({
   question:game.agenda.procedure==='question',passed,
   goals:objectives.length,retained,prep:a.prep,need:a.need,broken:a.promises.length,
   seats:sum(seats),yesVotes:outcome.yesVotes,noVotes:outcome.noVotes,
   represented:opposition().length>0,challenged,focus,gap,changed,repaired:changed&&gap&&!a.g[focus],
   blocked,newNo
  })}
 }
 // The standalone demo and terminal crisis retain their existing contract.
 const quality=Math.round(a.achievement*(plan?.q ? .31 : .25)),defense=Math.round(Math.min(9,a.prep-a.need)*.75)+a.retained*2
 const oppositionScore=Math.round(b.risk*.23)+b.promises.length*3
 const mandate=Math.round(b.support*.65+a.support*.35)
 const left=[['达成目标',quality],['准备与答辩',defense],['党团动员',Math.round(mandate/6)],[plan?.q?'答复获认可':'议案通过',passed?(plan?.q?6:12):0],['失约',-a.promises.length*4]]
 const right=[['质询缺口',oppositionScore],[plan?.q?'推动补充答复':'推动修正',amend?(plan?.q?6:9):0],['保留意见',b.votes.filter(v=>v.party!=='SSW'&&v.value<45).length*3],[plan?.q?'答复未获认可':'阻止议案',passed?0:(plan?.q?6:12)]]
 const points=[left,right].map(rows=>Math.max(0,rows.reduce((n,x)=>n+x[1],0)))
 return {...outcome,left,right,points}
}

let s
const current=()=>s.versions.at(-1).p
const integrated=()=>!!game?.parliament
const opposition=()=>integrated()?game.roundRuntime.teams[1]:cpu().owned
function counter(stage,bill=null){
 const move=week_opponent({review:plan&&bill&&plan.condition(bill)&&bill[plan.required]<2?plan.required:null,subjects:plan?.subjects,domains:plan?.domains,guard:plan?.guard,stage,team:opposition().map(c=>c.meetingFocus?.partners?{...c,outreachByParty:Object.fromEntries(c.meetingFocus.partners.map(p=>[p,meetingRating(c,'outreach',p)]))}:c.meetingFocus?{...c,[c.meetingFocus.skill]:meetingRating(c,c.meetingFocus.skill)}:c),party:cpu().party,agenda:game.agenda,
  seatCounts:seats,rule:majorityRule(game.agenda),forecast:oppositionDesk.rows.at(-1).slice(),parties:M.teams.slice(),bill:bill?.slice()||null,
  gaps:bill?gaps(bill):null,round:game.round,previous:s.moves.at(-1)||null})
 s.moves.push(move)
 s.log.push(cpu().party+' · '+(move.speaker?surname(move.speaker)+' · ':'')+move.label)
 return move
}
function fresh(live=false){
 const scene=s?(s.scene+1)%sessions.length:0
 plan=live?issuePlan(game.agenda):null
 const schema=plan||demo
 fields=schema.fields
 dossier.groups=schema.groups;dossier.experts=schema.experts;dossier.initial=schema.initial
 if(!live)setup()
 s={issueModel:plan?.id,moves:[],scene:live?(game.round-1)%sessions.length:scene,phase:0,tab:0,group:0,prep:0,org:0,versions:[],undo:[],log:[],promises:[],consults:[],stage:'组队',paper:true,events:[],lead:null,branch:null,settled:false}
 writeVersion(dossier.initial,loc(game.agenda.title)+' · 工作底稿')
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
 const teams=[team(),opposition()]
 if(!integrated())teams.forEach((squad,i)=>trait_prepare(game,i,squad.map(c=>c.id)))
 s.prep=potential()
 s.org=organization_state(game,teams)[0].command
 const disciplineResult=game.roundRuntime?.weekGate?.discipline??resolve_discipline(game,teams.flatMap((row,i)=>row.map(card=>({card,player:i,profile:leader_profile(card),success:true})).filter(a=>a.profile)),teams)
 s.disciplineReaction=Object.fromEntries(team().map(c=>[c.id,disciplineResult.trace.find(t=>t.player===0&&t.name===c.name)?.status]))
 // Unseen caucuses use the neutral prior, never the computer's private cohesion.
 s.discipline=Object.fromEntries(team().map(c=>[caucus_key(c.party),(game.discipline?.groups??{})[caucus_key(c.party)]]))
 s.receipts=trait_round(game,0).events.map(e=>surname(e.source)+' · '+(e.kind==='cash'?'资金 +'+e.amount:e.kind==='item'?EQUIPMENT_ITEMS[e.item].name:loc(e.name)+' +'+e.amount+' 层'))
 const region=region_now(game,0)
 for(const g of s.groupPrep)s.receipts.push(g.name+' · 准备 +'+g.gain)
 if(region)s.receipts.push(regional_receipt(region,region_layers(game,0)))
 s.log.push('锁定 '+team().map(c=>c.name).join(' / '),...s.receipts)
 game.phase='WEEK';s.phase=1;s.stage='组内协调';s.discussion=proposals()
 s.nodes=[];s.track=[];s.frames=[];s.swing=M.teams.map(()=>0)
 oppositionDesk=oppositionStart(opposition())
 if(integrated())counter('meeting')
 decision('锁定阵容','根据我方准备和底稿建立初始预测')
 s.readings=s.discussion.voices.map(a=>{
  const row=s.discussion.merged.find(r=>r.k===a.k&&r.v===a.v)
  if(row.ids[0]===a.id)update({[row.k]:row.v},row.ids.map(surname).join(' + '),!plan,false)
  return assessment(current()).votes.map(v=>v.value)
 })
 s.tab=0
 return s.discussion.voices.map((a,i)=>[byId(a.id).name,i?speechLine(a.id,meetingScenes[s.scene]+'_reply'):remark(a.id),a.id]).concat([['共同拟稿',s.discussion.merged.map(r=>r.ids.map(surname).join(' + ')+' · '+clause(current(),r.k)).join(' ｜ ')],['安排发言',session().open]])
}
function submit(){
 if(s.phase!==1||!s.room)return
 s.draft=current();s.draftA=assessment(current());decision('提交初稿','向各党公开工作组初稿',true);s.phase=2;s.undo=[];s.tab=0;s.group=0;s.stage='初稿评估';s.log.push('周一初稿已封存')
}
function invite(i){
 const fee=advisePrice(i)
 if(s.stage!=='咨询与修订'||me().cash<fee||s.consults.some(x=>x.i===i))return
 const [name,issue,keys,fn]=dossier.experts[i],p=current(),hit=gaps(p)[i]
 me().cash-=fee;cash_note(me(),'党团咨询')
 region_consult(game,i)
 s.consults.push({i,fee,name,hit,patch:fn(p),version:s.versions.length,issue,status:hit?'待决定':'无需修改',advice:hit?diff(p,Object.assign([...p],fn(p))):[]})
 decision('邀请'+name,hit?'确认缺口，等待处理':'现有条款已覆盖')
 s.log.push('邀请'+name+' · −€'+fee+' · '+(hit?issue:'当前方案已覆盖'))
}
function decide(i,take){
 const a=s.consults.find(x=>x.i===i)
 if(!a||a.status!=='待决定'||s.stage!=='咨询与修订')return
 if(take&&gaps(current())[i]){
  a.patch=dossier.experts[i][3](current())
  update(a.patch,a.name,true)
  const region=region_now(game,0)
  if(region?.key==='Baden-Württemberg')region_gain(game,0,'采纳'+i,2)
  a.status='采纳';s.group=plan?i:[1,3,2,4][i]
 }else a.status=take?'已自行修复':'未采纳'
 decision(a.name+' · '+a.status,take?'依照现有条款和准备情况重新估计':'维持现有条款')
 s.log.push(a.name+' · '+a.status)
}
function vote(){
 if(s.stage!=='表决动员'||!s.mobilization)return
 s.consults.forEach(x=>{if(x.status==='待决定')x.status='未采纳'})
 s.undo=[];s.second=current()
 if(integrated()){
  const move=counter('mobilize',s.second)
  const boosts=s.mobilization.boosts
  boosts[move.party]=(boosts[move.party]||0)-move.pressure
 }
 const region=region_now(game,0)
 const groups=s.discipline
 s.ballot=assessment(s.second,groups)
 if(region?.key==='Brandenburg'){
  const saved=s.mobilization
  s.mobilization=null
  const base=assessment(s.second,groups)
  s.mobilization=saved
  s.ballot.votes.forEach((v,i)=>{if(base.votes[i].value<45&&v.value>=45)region_gain(game,0,'争取'+v.party,2)})
 }
 s.stage='二次方案';s.tab=0
 const m=s.mobilization
 return [[m.record,m.reply||'动员完成，开始党团表决。',m.speaker],...s.ballot.votes.map(v=>[v.party+' · '+v.status,'预计 '+projected(v.value,M.teams.indexOf(v.party))+' / '+seats[M.teams.indexOf(v.party)]+' 票　'+v.reason+(s.mobilization.boosts[v.party]?' · 已动员':'')])]
}
function assemble(){
 if(s.stage!=='二次方案')return
 decision('提交全会',plan?.q?'公布政府答复':'公布二次方案',true)
 s.phase=3;s.stage='全体辩论';s.tab=0;s.challenge=debate(current())
 const id=s.challenge.speaker
 const questioner=s.challenge.questioner
 return [[byId(id).name+(plan?.q?' · 政府答复':' · 提案'),floorSpeech(id,current()),id],[(byId(questioner)?.name||cpu().party)+' · 质询',s.challenge.question,questioner],[byId(id).name+' · 回应',s.challenge.reply,id],[(byId(questioner)?.name||cpu().party)+(plan?.q?' · 补充要求':' · 修正动议'),questioner?speechLine(questioner,'amendment',current(),{patch:patchText(s.challenge.fix)}):patchText(s.challenge.fix),questioner]]
}
function patchText(patch){if(!Object.keys(patch).length)return '没有新增修改要求';return Object.entries(patch).map(([i,v])=>fields[i][0]+'改为'+fields[i][v+1]).join('，')}
function finish(amend){
 if(s.phase!==3||s.settled)return
 amend=amend&&!met(current(),s.challenge.fix)
 s.answer=amend?'修正':'维持'
 update(amend?s.challenge.fix:{},'全会 · '+s.answer+'文本',false,false)
 decision(s.answer+'文本',amend?'按修正后的条款重估':'保留原案和答辩影响',true)
 const forecast=s.track.at(-1).slice()
 s.nodes.at(-1).threshold=floorModel(current()).threshold
 const res=s.result={...verdict(current()),forecast,expected:sum(forecast)}
 s.settled=true;s.stage='裁定';s.tab=0
 s.payouts=integrated()?null:[team(),cpu().owned].map((row,i)=>{
  const pay=alliance_settle(game,i,row,[])
  game.players[i].cash+=pay.cash;game.players[i].income+=pay.income;game.players[i].score+=res.points[i]
  return pay
 })
 const speaker=s.challenge?.speaker||team()[0].id
 return [['联邦议院 · 最终文本',billText(current()),null,16000],[(game.agenda.procedure==='question'?'质询模拟表态 · ':'议案裁定 · ')+(plan?.q?(res.passed?'答复获认可':'答复未获认可'):res.passed?'通过':'未通过'),ballotLabel(res),null,3000],[byId(speaker).name+' · 表决后',speechLine(speaker,res.passed?'success':'failure'),speaker],['议会周折入本轮积分','玩家 +'+(res.points[0]/10).toFixed(1)+'　｜　电脑 +'+(res.points[1]/10).toFixed(1)]]
}

function economyDrawer(){
 drawer('资金流水','<p>每轮 €8。第 4 轮起，上轮单轮领先至少 10 分再领 €1。永久收入与待领款另计。</p>'+cash_view(me()).replace('<details ','<details open '))
}
const B=(action,title,cls='',disabled=false)=>`<button class="${cls}" data-do="${action}" ${disabled?'disabled':''}>${title}</button>`
const tag=x=>'<span class="domain-chip">'+x+'</span>'
const bar=(label,n,warn=false)=>`<div class="meter ${warn?'warn':''}"><div class="row">${label}<b>${n}%</b></div><i style="--n:${n}%"></i></div>`
const line=(x,y)=>`<div class="line"><span>${x}</span><b>${y}</b></div>`
const panel=(title,body,cls='')=>`<section class="panel pane ${cls}"><h3>${title}</h3><div class="scroll">${body}</div></section>`
const chair=c=>`<b class="chair" style="--pc:${FACTIONS[c.party]?.color||'#b17b22'}">${c.party}　${c.name||''}</b>`

function renderFrame(){
 const p=game.players.map(x=>playing&&s.settled&&cursor<2?{...x,score:'—'}:x)
 $('#top').innerHTML=faction_board_view(p)
 const ticker=$('#ticker')
 if(integrated()){
  ticker.innerHTML='<div class="news-summary"><b>第 '+game.round+' / '+match_round_limit(game)+' 轮 · '+loc(game.agenda.title)+'</b><span>'+me().party+' / '+cpu().party+'</span></div>'
 }else{
 ticker.innerHTML=environment_view(game,t,loc,esc)
 const summary=ticker.querySelector('.news-summary')
 ticker.replaceChildren(summary)
 summary.querySelector('.news-summary-list').remove()
 summary.querySelector('.news-summary-deck').textContent='● '+headline.region+' · '+headline.durationRounds+' 轮 · 资金 −€1'
 }
 $('#heading').innerHTML=`<ol class="preparation-steps">${['编队与叠层','周一 · 组内讨论','周二 · 咨询与表决','周三 · 辩论与积分'].map((name,i)=>`<li ${i===s.phase?'aria-current="step"':''}><b>0${i+1}</b> <span>${name}</span></li>`).join('')}</ol>
 <div class="week-tools">${(s.phase?B('point:'+forecastIndex(),'票势'):'')+B('agenda','议题')+B('econ','资金流水','',playing&&s.settled)+B('info','依据')+B('history','记录','',playing)+B('motion',reduced?'动态关':'动态开')}</div>`
}
function front(){
 const el=$('#edition')
 el.innerHTML=news_page(game,t,loc,esc,!!game.news.edition.startApplied)
 el.hidden=false;el.scrollTop=0;$('#frame').inert=true
}
function lineup(){
 const root=$('#panels')
 root.className='workspace deployment-workspace'
 root.innerHTML=`<section class="panel">${deployment_view(game,selected,t,loc,esc,card,deployment_limit(game.round))}</section><aside class="panel">${deployment_skill_view(game,selected,t,loc,esc)}${equipment_sidebar(game,t,esc)}</aside>`
 const file=root.querySelector('.agenda-file')
 s.file=file.outerHTML
 file.querySelector('.agenda-file-tab').textContent='01 · 铁路基础设施'
 file.querySelector('h2').textContent=issueName()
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
// Committee specialisms supplement the broad agenda weights only in the two meetings.
const meetingFields={
 rent_extension:['housing','justice'],rent_enforcement:['housing','justice'],
 detention_counsel:['justice'],safe_origins:['justice'],family_reunion:['justice'],
 family_hardship:['justice'],border_question:['justice'],training_priority:['education'],
 digital_sovereignty:['research'],digital_question:['research'],hospital_reform:['research'],
 infrastructure:['transport'],electricity_scope:['climate'],climate_fund:['research']
}
function meetingRating(c,key,target){
 const f=c.meetingFocus
 const applies=f?.skill===key&&(!f.partners||f.partners.includes(target))&&meetingFit(c).matches.includes(f.domain)
 return Math.min(10,(c[key]??5)+(applies?(f.bonus??2):0))
}
function meetingTraining(o,lead,partner,monday){
 if(me().party!=='CSU'||o.publicBrief)return
 const target=o.swingTarget||o.targetParty||partner?.party||lead.party
 const negotiation=o.swingTarget||o.targetParty||partner&&(partner.party!==lead.party||s.room?.stance[partner.id]==='观望')
 for(const c of [lead,partner].filter(Boolean)){
  const trained=action=>faction_training_bonus(me(),c,action,game.round)>0
  const label=' · '+surname(c.id)
  if(monday){
   if(trained('coordinate')){
    o.gain+=2
    o.why+=label+' 协调专项，准备 +2'
   }else if(trained('amend')&&meetingFit(c).rank){
    o.gain++
    o.why+=label+' 修正专项，对口准备 +1'
   }
  }else if(negotiation&&trained('negotiate')&&target in o.boosts){
   o.boosts[target]+=2
   o.why+=label+' 谈判专项，'+target+' 动员 +2'
  }
 }
}
function meetingRoles(o,lead,partner,monday){
 const rate=(c,k,target)=>meetingModifier(meetingRating(c,k,target))
 const note=(label,n)=>{if(n)o.why+=' · '+label+' '+(n>0?'+':'')+n}
 if(monday){
  const chair=rate(lead,'chairing')
  const organizer=partner||lead
  const crew=rate(organizer,'organizing')
  const bridge=partner&&lead.party!==partner.party?rate(lead,'outreach',partner.party)+rate(partner,'outreach',lead.party):0
  o.gain=Math.max(0,o.gain+chair+crew+bridge)
  note('主持准备',chair)
  note(surname(organizer.id)+' 召集',crew)
  note('跨党联署',bridge)
  return
 }
 if(o.publicBrief)return
 function add(p,label,n){
  const before=o.boosts[p]
  if(before==null)return
  o.boosts[p]=Math.max(0,before+n)
  note(p+' '+label,o.boosts[p]-before)
 }
 if(o.swingTarget||partner&&s.room.stance[partner.id]==='观望'){
  add(o.swingTarget||partner.party,'争取观望',2*rate(lead,'persuasion'))
 }
 if(o.delegates){
  for(const c of team().filter(c=>o.delegates.includes(c.id)))add(c.party,'分头召集',rate(c,'organizing'))
 }else if(partner||o.targetParty){
  const target=o.targetParty||partner.party
  if(target!==lead.party||o.targetParty&&lead.party!==me().party)
   add(target,'跨党沟通',rate(lead,'outreach',target===lead.party?me().party:target)+(partner?rate(partner,'outreach',lead.party):0))
 }else if(!o.swingTarget)add(lead.party,'党内召集',2*rate(lead,'organizing'))
}
function meetingFit(c){
 const {id,domain}=game.agenda
 const matches=[...new Set([domain,...Object.keys(agenda_weights(game.agenda)),...(meetingFields[id]||[])])].filter(d=>c.domains.includes(d))
 const primary=matches.includes(domain)
 const rank=primary?2:matches.length?1:0
 return {matches,rank,label:rank?(primary?'主领域 ':'相关领域 ')+matches.map(t).join('、'):'无对应专业'}
}
function signingSupport(lead,partner){
 const a=meetingFit(lead),b=partner?meetingFit(partner):null
 const extra=b?.matches.filter(d=>!a.matches.includes(d))||[]
 const shared=b?.matches.filter(d=>a.matches.includes(d))||[]
 const complementary=!!a.rank&&extra.length>0
 const gain=a.rank+Number(!!b?.rank)+Number(complementary)
 const reviewers={}
 // One review per signatory. A second specialist takes a different desk.
 for(const c of [lead,partner].filter(Boolean)){
  const fit=meetingFit(c)
  if(!fit.rank)continue
  const desks=[0,1,2,3].filter(i=>!reviewers[i])
  const desk=desks.find(i=>i===0?fit.rank===2:plan.domains[i].some(d=>d!==game.agenda.domain&&fit.matches.includes(d)))
   ??(desks.includes(plan.guard)?plan.guard:desks[0])
  reviewers[desk]=c.id
 }
 const notes=[]
 if(a.rank)notes.push('主持 +'+a.rank)
 if(b?.rank)notes.push('联署 +1')
 if(complementary)notes.push(extra.map(t).join('、')+'补位 +1')
 if(shared.length)notes.push(shared.map(t).join('、')+'共同背书，联署各党协调 +1')
 return {gain,reviewers,notes,shared:shared.length>0}
}
function promisedClauses(ids){
 return s.discussion.merged.flatMap(row=>{
  const signers=row.ids.filter(id=>ids.includes(id))
  return signers.length&&current()[row.k]===row.v?[{signers,patch:{[row.k]:row.v},name:signers.map(surname).join('、')+' · '+clause(current(),row.k)}]:[]
 })
}
function advisePrice(i){return s.room?.support?.reviewers?.[i]?1:2}
function applyMeetingSkills(o,lead,partner,monday){
 if(monday){
  const support=signingSupport(lead,partner)
  o.support=support
  o.gain+=support.gain
  o.signers=[lead.id,...(partner?[partner.id]:[])]
  const pledges=promisedClauses(o.signers)
  const desks=Object.entries(support.reviewers).map(([i,id])=>surname(id)+'协助'+plan.subjects[i])
  if(support.notes.length)o.why+=' · '+support.notes.join('，')
  if(desks.length)o.why+='。周二'+desks.join('、')+'，各 €1'
  if(pledges.length)o.why+='。承诺保留 '+pledges.map(x=>x.name).join('；')
  return
 }
 const a=meetingFit(lead),b=partner&&partner!==lead?meetingFit(partner):null
 const target=o.targetParty||partner?.party||lead.party
 const continuity=c=>meetingFit(c).rank&&s.promises.some(x=>x.signers?.includes(c.id)&&met(current(),x.patch))
 const follow=continuity(lead)||partner&&continuity(partner)?1:0
 const extra=b?.matches.some(d=>!a.matches.includes(d))&&a.rank?1:0
 const bonus=a.rank+(b?.rank||0)+extra+follow
 if(!bonus)return
 if(o.publicBrief){
  for(const p of Object.keys(o.boosts))o.boosts[p]+=Math.min(1,bonus)
  o.why+=' · 专业说明，各党动员 +1'
 }else{
  o.boosts[target]=(o.boosts[target]||0)+bonus
  o.why+=' · '+target+' 动员 +'+bonus+'（'+[a.rank?'主持 +'+a.rank:'',b?.rank?'联络 +'+b.rank:'',extra?'互补 +1':'',follow?'履约 +1':''].filter(Boolean).join('，')+'）'
 }
}
// Read only the confirmed delegation. No reserves, Network contacts or private opponent data.
function meetingAbilities(){
 if(!plan||!integrated())return {}
 return Object.fromEntries(alliance_preview(game,[...selected]).filter(r=>r.active&&r.category==='special').map(r=>[r.id,r]))
}
function majorityOptions(route,people,lead,monday,options){
 if(!route||!lead)return
 const member=c=>route.members.includes(c.id)
 if(monday){
  for(const o of options){
   if(!people.some(c=>member(c)&&o.stance[c.id]==='联署'))continue
   const reserve=people.filter(c=>o.stance[c.id]==='观望').slice(0,route.tier)
   if(!reserve.length)continue
   for(const c of reserve)o.stance[c.id]='支持'
   o.organized=reserve.map(c=>c.id)
   o.why+=' · 组织多数：'+reserve.map(c=>surname(c.id)).join('、')+'由观望转为支持，不追加承诺。'
  }
  return
 }
 if(!member(lead))return
 const helpers=people.filter(c=>c!==lead&&member(c)&&s.room.stance[c.id]!=='观望')
 if(!helpers.length)return
 const boosts={[lead.party]:lead.negotiation+2}
 const parties=new Set([lead.party])
 const contacts=[]
 for(const c of helpers){
  if(parties.has(c.party))continue
  parties.add(c.party);contacts.push(c)
  boosts[c.party]=2+Math.ceil(c.negotiation/2)
  if(contacts.length===route.tier)break
 }
 if(!contacts.length)return
 options.splice(options.length-1,0,{name:'组织多数 · 分头动员',speaker:lead.id,delegates:contacts.map(c=>c.id),boosts,
  why:surname(lead.id)+' 联络 '+lead.party+'，'+contacts.map(c=>surname(c.id)+' 联络 '+c.party).join('，')+'。仅限周一已表态的盟约成员。',
  reply:'按周一的分工分别联络各党团。'})
}
function foresightReview(){
 const route=meetingAbilities().foresight
 if(!route||!['初步方案','初稿评估','咨询与修订'].includes(s.stage))return ''
 const p=current(),base=assessment(p)
 const details=plan.checks(p).flatMap((patch,k)=>{
  if(!Object.keys(patch).length)return []
  const after=assessment(Object.assign([...p],patch))
  let text=plan.subjects[k]+' · 风险 '+base.risk+'% → '+after.risk+'%'
  if(route.tier>=2)text+=' · 未兑现 '+base.promises.length+' → '+after.promises.length+' 项'
  if(route.tier>=3)text+=' · 支持 '+base.support+'% → '+after.support+'%'
  return [text]
 })
 return '<div class="faction-note note"><strong>远见 · '+route.count+' 人预审</strong><br>'+(details.length?'逐项单独修订的我方估计，不含后续反制。<br>'+details.join('<br>'):'当前四项审查均已通过。')+'</div>'
}
function meeting(){
 const monday=s.stage==='组内协调',people=team(),lead=people[s.lead]
 const root=(plan?plan.subjects[0]+' · ':'')+(monday?session().root:session().vote)
 const abilities=meetingAbilities()
 const profile=c=>'会议能力 /10　'+(monday?'主持 '+meetingRating(c,'chairing')+' · 召集 '+meetingRating(c,'organizing'):'说服 '+meetingRating(c,'persuasion')+' · 召集 '+meetingRating(c,'organizing'))+' · 跨党 '+meetingRating(c,'outreach')+(c.meetingFocus?.partners&&meetingFit(c).matches.includes(c.meetingFocus.domain)?'（对 '+c.meetingFocus.partners.join('/')+' +'+c.meetingFocus.bonus+'）':'')+'<br>组织票数 '+(c.voteWhip??5)+'/10 · '+(abilities.organizational_majority?.members.includes(c.id)?'组织多数 · ':'')+(plan?meetingFit(c).label+'<br>':'')+(monday?'领导 '+c.leadership+' · '+opinion(c).role+'<br>'+remark(c.id):'谈判 '+c.negotiation+' · 发言 '+c.oratory+'<br>周一 · '+s.room.stance[c.id])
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
    options.push({name:(status==='观望'?'单独争取 ':'请 ')+surname(c.id)+(status==='观望'?'':' '+session().appeal),speaker:c.id,reply:speechLine(c.id,s.scene===1?"mobilize_correction":s.scene===2?"mobilize_absence":status==="观望"?"mobilize_reserve":"mobilize_joint"),why:c.party+' · '+status+(link?' · '+loc(link.label):'')+'。'+(s.scene===1?'请对方确认记录，有合作关系时动员再加 2。':s.scene===2?'请对方确认名单，争取观望者动员额外加 2。':status==='观望'?'给未联署者单独发言的机会。':'由对方回党团传达共同意见。'),boosts})
   }
   if(integrated())for(const partner of ['CDU','CSU','SPD']){
    if(partner===me().party)continue
    const liaison=people.filter(c=>c.party===partner&&c!==lead).sort((a,b)=>meetingFit(b).rank-meetingFit(a).rank||meetingRating(b,'outreach',lead.party)-meetingRating(a,'outreach',lead.party)||(b.voteWhip??5)-(a.voteWhip??5)||b.negotiation-a.negotiation)[0]??(lead.party===partner?lead:null)
    const boost=lead.negotiation+backing+(liaison?4:1)
    options.push({targetParty:partner,name:'与 '+partner+' 协调联合立场',speaker:liaison?.id||lead.id,reply:'核对共同承诺，争取执政伙伴支持。',why:liaison?'由 '+surname(liaison.id)+' 联络两党。':'由主持人联络伙伴党团。',boosts:{[partner]:boost,[me().party]:2+backing}})
   }
   options.push({name:'亲自召集本党成员',speaker:lead.id,reply:speechLine(lead.id,'mobilize_self'),why:'集中动员 '+lead.party+'，不再请其他人转达。',boosts:{[lead.party]:lead.oratory+backing+2}})
   const j=M.teams.indexOf(lead.party)
   if(j>=0){
    const support=assessment(current()).votes[j].value
    const swing=Math.max(0,4-Math.floor(Math.abs(support-50)/8))
    const swingReach=swing*Math.max(0,1+meetingModifier(meetingRating(lead,'persuasion'))+meetingFit(lead).rank)
    options.push({swingTarget:lead.party,swingReach,name:'说服 '+lead.party+' 党内摇摆成员',speaker:lead.id,
     reply:'逐一回应尚未表态的同事提出的疑问。',why:'我方估计该党支持度 '+support+'%，越接近半数，越有争取空间。说服与专业使动员上限 +'+swingReach+'。',
     boosts:{[lead.party]:Math.ceil(lead.negotiation/2)+backing+1+swing}})
   }
   options.push({publicBrief:true,name:'向全院公开说明',speaker:lead.id,reply:speechLine(lead.id,'mobilize_public'),why:'向全院说明，覆盖面广，单党动员较弱。',boosts:Object.fromEntries(M.teams.map(p=>[p,Math.max(1,lead.oratory-2)]))})
  }
 }
 majorityOptions(abilities.organizational_majority,people,lead,monday,options)
 if(lead)for(const o of options){
  const partner=people.find(c=>c!==lead&&(monday?o.stance[c.id]==='联署':o.speaker===c.id))
  meetingRoles(o,lead,partner,monday)
  if(plan)applyMeetingSkills(o,lead,partner,monday)
  if(integrated())meetingTraining(o,lead,partner,monday)
  // One contribution per active organizer, only for their own caucus.
  o.whip={}
  for(const c of people){
   if(c!==lead&&c!==partner&&!o.delegates?.includes(c.id))continue
   if(!monday&&!(c.party in o.boosts))continue
   o.whip[c.party]=(o.whip[c.party]||0)+meetingModifier(c.voteWhip)
  }
  for(const [party,delta] of Object.entries(o.whip)){
   if(!monday){
    const old=o.boosts[party]
    o.boosts[party]=Math.max(0,old+delta)
    o.whip[party]=o.boosts[party]-old
   }
   const n=o.whip[party]
   if(n)o.why+=' · 组织票数：'+party+(monday?' 协调 ':' 动员 ')+(n>0?'+':'')+n
  }
 }
 const reg=region_now(game,0)
 if(!monday&&reg)for(const option of options){
  if(reg.key==='Brandenburg'){
   const spread=reg.count>=5?1+Math.floor(region_layers(game,0)/20):0
   for(const party of M.teams){
    if(option.boosts[party])option.boosts[party]=Math.round(option.boosts[party]*(1+region_layers(game,0)*.013))
    else if(spread)option.boosts[party]=spread
   }
  }
  if(reg.key==='Schleswig-Holstein'&&reg.count>=4)for(const party of M.teams)if(party!==me().party&&option.boosts[party])option.boosts[party]+=1+Math.floor(region_layers(game,0)/12)
 }
 return {monday,people,lead,root,profile,options}
}
function effects(o){
 if(o.stance)return '准备 +'+o.gain+' · '+Object.entries(o.stance).map(([id,x])=>surname(id)+' '+x).join(' / ')
 return Object.entries(o.boosts).map(([party,n])=>{
  const prior=assessment(current()).votes[M.teams.indexOf(party)]
  const j=M.teams.indexOf(party)
  return party+' '+projected(prior.value,j)+' → '+projected(seatEstimate(prior.stages[2]+mobilizationShift(n,o,party)),j)+' 票'
 }).join(' · ')
}
function treeView(){
 const {monday,people,lead,root,profile,options}=meeting(),pick=options[s.branch]
 const fork=(items,cmd,selected)=>'<div class="fork">'+items.map((html,i)=>'<div><button data-do="'+cmd+':'+i+'" aria-pressed="'+(i===selected)+'">'+html+'</button></div>').join('')+'</div>'
 const box=$('#panels')
 box.className='panel meeting'
 $('#tabs').innerHTML=''
 box.innerHTML='<div class="decision">'+(s.moves.length?'<div class="faction-note">'+cpu().party+' · '+s.moves.at(-1).label+'</div>':'')+'<small>'+session().name+' · '+(monday?'周一　/　工作组协调':'周二　/　表决前动员　·　'+s.room.record)+'</small><h3>'+root+'</h3>'+
 fork(people.map(c=>chair(c)+'<small>'+profile(c)+'</small>'),'lead',s.lead)+
 (lead?'<h3 class="joint">'+surname(lead.id)+'　·　'+(monday?session().next:'通过谁传达意见？')+'</h3>'+fork(options.map(o=>'<b>'+o.name+'</b><small>'+o.why+'</small><em>'+effects(o)+'</em>'),'branch',s.branch):'')+
 (pick?'<p class="joint">✓ '+pick.name+'　·　'+effects(pick)+'</p>':'')+'</div><aside class="week-forecast-rail">'+forecastOverview(assessment(current()))+'</aside>'
 $('#actions').innerHTML='<p>'+(plan&&monday?'确认后，仅署名人写入初稿的意见计入承诺。':'可改选，不改动文本')+'</p><div>'+(!monday?B('backConsult','返回咨询'):'')+B('confirmRoom',monday?'结束讨论，进入拟稿 →':'确认动员，开始表决 →','prime',!pick)+'</div>'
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
  const region=region_now(game,0)
  const signedMembers=team().filter(c=>o.stance[c.id]==='联署')
  if(region?.key==='Nordrhein-Westfalen'&&new Set(signedMembers.map(c=>c.party)).size>1&&signedMembers.some(c=>region.members.includes(c.id))){
   region_gain(game,0,'跨党联署',region.count>=4?3:2)
   s.prep+=Math.ceil(region_layers(game,0)/10)
  }
  if(plan){
   o.pledges=promisedClauses(o.signers)
   s.promises=o.pledges.slice()
   s.undo=[]
   s.log.push(o.why)
  }
  s.room={...o,record};s.prep+=o.gain;s.coordination=s.swing.slice();s.swing.fill(0)
  for(const person of team()){
   const j=M.teams.indexOf(person.party)
   if(j<0)continue
   s.coordination[j]+=({联署:2,主讲:1,观望:-1,支持:1})[o.stance[person.id]]
  }
  for(const [party,n] of Object.entries(o.whip)){
   const j=M.teams.indexOf(party)
   if(j>=0)s.coordination[j]+=n
  }
  if(o.support?.shared)for(const party of new Set(signedMembers.map(c=>c.party))){
   const j=M.teams.indexOf(party)
   if(j>=0)s.coordination[j]+=1
  }
  decision(record,plan?o.why:'依据联署、观望和准备变化重新估计')
  s.stage='初步方案';s.group=0;s.tab=0
  show(true)
 }else{
  s.mobilization={...o,record}
  if(plan)s.log.push(o.why)
  decision(record,plan?o.why:'计入我方动员，等待各党表态')
  transition(vote)
 }
}
function discussion(){
 const {merged,voices}=s.discussion
 return '<h4>'+s.room.record+'</h4><p>'+(s.room.support?s.room.why+'<br>':'')+effects(s.room)+'</p><h4>成员提议 · '+voices.length+' 人</h4>'+merged.map(r=>'<div class="faction-note note">'+r.why+'<p>'+r.ids.map(id=>chair(byId(id))).join(' ')+'</p></div>').join('')
}
function goals(a,all=false,overview=false){
 return `<div class="meters">${bar('目标',a.achievement)+bar('条款基准',a.support)+bar('风险',a.risk,true)}</div>${overview?'':line(plan?'准备 / 需求':'投入 / 准备',(plan?'':a.cost+' 亿　')+a.prep+' / '+a.need)}
 ${a.goals.slice(0,all?a.goals.length:4).map(([kind,x,ok,reason])=>`<p class="goal ${ok?'ok':''}"><b>${ok?'✓':'!'} ${kind}</b>　${x}${all?'<br>'+reason:''}</p>`).join('')}
 ${all?line('未兑现承诺',a.promises.map(x=>x.name).join('、')||'无')+votes(a):B('goals','全部目标与支持预测 ↗')}`
}
function forecastOverview(a){
 const end=forecastIndex(),row=s.track[end];if(!row)return ''
 const legacy=row.length===6,capacity=legacy?600:630
 const final=s.settled&&end>=s.frames[1]
 const total=final&&!s.result.partyVotes?s.result.yes*6:sum(row)
 const threshold=legacy?306:final?s.result.threshold:s.nodes[end]?.threshold??requiredVotes(majorityRule(game.agenda),630)
 const palette=openingPartyPalette[me().party]||{accent:FACTIONS[me().party]?.color||'#586777',ci:'#d8e5ef'}
 const own=liveLedger()?.totals[0]
 const ledger=liveLedger()
 const lines=ledger?team().map(card=>{
  const rows=ledger.entries.filter(e=>e.side===0&&e.source.characterId===card.id)
  if(!rows.length)return ''
  const total=k=>sum(rows.filter(e=>e.channel===k).map(e=>e.final)).toFixed(1)
  const sources=new Set(rows.flatMap(e=>e.modifiers.map(m=>m.source)))
  const labels={topic_fit:'专业匹配',policy_specialist:'政策专家',coordination_team:'协作',working_group_pair:'低本工作组',working_group_core:'低本工作组强化'}
  return '<p>'+surname(card.id)+' · PC '+total('PC')+' / OC '+total('OC')+'<br><small>'+[...sources].map(k=>labels[k]).filter(Boolean).join(' · ')+'</small></p>'
 }).join(''):''
 const summary=own?'<div class="week-preparation"><b>我方贡献 · PC '+own.PC.toFixed(1)+' / OC '+own.OC.toFixed(1)+'</b><p>PC 影响各党支持意愿，OC 提高本阵营到场和表态率。预测仅含我方情报。</p><details><summary>分人物查看</summary>'+lines+'</details></div>':''
 return summary+week_forecast_view({total,capacity,threshold,final,prep:a.prep,need:a.need,accent:palette.accent,ci:palette.ci})
}
function votes(a){return a.votes.map((v,j)=>`<div class="faction-note note"><div class="row">${chair(v)} <b>预计 ${projected(v.value,j)} / ${seats[j]} 票　${v.status}</b></div>${v.reason}</div>`).join('')}
const editable=()=>s.stage==='初步方案'||s.stage==='咨询与修订'
function billText(p){
 if(plan){
  const c=k=>clause(p,k)
  const intro=plan.q?'针对《'+issueName()+'》，政府拟作如下答复。':plan.budget?'本轮预算决议拟'+c(0)+'，'+c(8)+'。':'本案拟'+c(0)+'，并'+c(1)+'。'
  if(plan.q)return intro+'就'+plan.subjects[0]+'，'+c(0)+'，'+c(4)+'，并'+c(8)+'。有关'+plan.subjects[1]+'的说明将'+c(1)+'，同时'+c(5)+'，'+c(9)+'。对于'+plan.subjects[2]+'，将'+c(2)+'，'+c(6)+'，'+c(10)+'。最后，就'+plan.subjects[3]+'，'+c(3)+'，'+c(7)+'，'+c(11)+'。'
  if(plan.budget)return intro+'资金安排上，'+c(4)+'，'+c(1)+'，并'+c(5)+'。执行时'+c(2)+'，'+c(9)+'，'+c(6)+'。监督方面，'+c(3)+'，'+c(7)+'。出现偏差时'+c(10)+'，结余部分'+c(11)+'。'
  return intro+'适用时'+c(4)+'，'+c(5)+'，'+c(8)+'。为落实上述安排，拟'+c(9)+'。在'+plan.subjects[2]+'方面，'+c(2)+'，'+c(6)+'，'+c(10)+'。就'+plan.subjects[3]+'，'+c(3)+'，'+c(7)+'，必要时'+c(11)+'。'
 }

 const [area,amount,source,payout,start,transition,deadline,authority,report,review,service,exit]=p
 const project=liveIssue()?clause(p,0):['改造汉堡铁路枢纽的信号系统','整修北部铁路干线及汉堡枢纽','更新全国铁路干线及相关枢纽'][area]
 const funding=['从现有预算中调剂','由联邦追加专项拨款','由联邦专项拨款和各州配套资金共同承担'][source]
 const release=['在项目启动时一次性拨付','按实施进度分段拨付，每个阶段须先通过验收','经独立审计确认后拨付'][payout]
 const duties=liveIssue()?clause(p,7):['联邦负责统筹实施，地方政府的配合事项另行商定','联邦负责铁路网建设，各州协调客运服务，市镇负责接驳','各州牵头实施，联邦的具体权限尚待核定'][authority]
 const travel=liveIssue()?['过渡期不另设特别安排','过渡期间须提供替代服务','特殊情况可予豁免，但须保留最低保障'][service]:['本方案不另设客运保障措施','因施工停运时，须为乘客提供替代接驳服务','紧急施工期间可调整班次，但须维持最低发车频次'][service]
 const disclosure=['由执行单位内部通报','由执行单位按季度向公众公布','由执行单位按月公开，并接受独立审计'][report]
 const oversight=['项目到期办理结项手续','每半年评估一次实施情况，每年复审一次','每季度评估一次实施情况，发生超支时须另行复审'][review]
 const termination=['本项特别措施于实施期满时终止','如连续两个季度未达到既定目标，应暂停拨款','实际支出超出预算两成时，自动启动复议程序'][exit]
 const purpose=liveIssue()?"针对《"+issueName()+"》，本方案拟自":"为恢复铁路运输秩序，本方案拟自"
 return `${purpose}${['本季度','下季度','次年'][start]}起${project}，设置 ${M.period[transition]} 个月的过渡期，并于启动后 ${M.limits[deadline]} 个月内完工。项目预算总额为 ${M.price[amount]} 亿欧元，${funding}。项目资金${release}。${duties}。${travel}。实施进度${disclosure}。${oversight}。${termination}。`
}
function billArticle(p){
 return '<article class="bill-copy"><h3>'+(plan?issueName()+' · '+plan.name:liveIssue()?issueName()+' · 实施方案':'铁路基础设施修复与更新方案')+'</h3><p>'+billText(p)+'</p></article>'
}

function documentView(){
 const p=current()
 if(s.phase===3)return billArticle(p)+'<div class="groups">'+B('full','阅读全文')+B('diff','与初稿比较')+'</div>'
 return `${s.stage==='初步方案'?foresightReview():''}${plan?'<p class="faction-note">'+plan.name+' · '+(plan.condition(p)?plan.reason:'选择「'+fields[0][3]+'」需配套「'+fields[plan.guard][3]+'」')+'</p>':''}<div class="groups">${dossier.groups.map(([label],i)=>B('group:'+i,label,i===s.group?'on':'')).join('')}</div>
 ${dossier.groups[s.group].slice(1).map(k=>`<div class="field"><strong>${fields[k][0]}</strong>${editable()?fields[k].slice(1).map((x,v)=>B('set:'+k+':'+v,x,p[k]===v?'on':'',p[k]===v)).join(''):'<p>'+clause(p,k)+'</p>'}<small>${s.promises.filter(x=>x.patch[k]===p[k]).map(x=>'✎ '+x.name).join('　')}</small></div>`).join('')}
 ${s.draft?B('diff','与初稿比较') :''} ${B('full','阅读全文')}
 <div class="note summary"><b>条款摘要</b>${dossier.groups.map(([title,...indices],j)=>'<div class="clause"><small>'+title+'</small><div>'+indices.map(k=>clause(p,k)).join(' · ')+'</div><small>'+s.promises.filter(x=>indices.some(k=>x.patch[k]===p[k])).map(x=>'✎ '+x.name).join('　')+'</small></div>').join('')}</div>`
}
// Joint sponsors may agree to the exact safeguard required by the current draft.
function renewal(i){
 if(!plan||s.stage!=='咨询与修订'||s.room?.signers?.length!==2||!s.room.support.gain)return
 const pledge=s.promises[i]
 if(!pledge?.signers?.length||pledge.renewed)return
 const k=Number(Object.keys(pledge.patch)[0]),p=current()
 const original=pledge.patch[k]
 if(p[k]<original||k===0)return
 const check=[...p];check[k]=original
 const required=plan.checks(check)[k]?.[k]
 if(!(required>original)||p[k]>required)return
 const signers=pledge.signers.map(surname).join('、')
 return {k,required,signers,name:signers+' · '+fields[k][required+1]}
}
function renewPledge(i){
 const next=renewal(i)
 if(!next)return
 const {k,required,name}=next,patch={[k]:required}
 s.undo.push({p:current(),promises:s.promises.slice(),consults:structuredClone(s.consults)})
 s.promises[i]={...s.promises[i],patch,name,renewed:true}
 update(patch,'重新联署 · '+name,false,false)
 decision('重新联署',name+'，按新承诺核算')
 show(true)
}
function consult(a){
 if(s.ballot)return '<p>'+(s.moves.length?cpu().party+' · '+s.moves.at(-1).label+'<br>':'')+s.mobilization.record+(plan?'<br>'+s.mobilization.why:'')+'</p><h4>相较周一初稿</h4>'+changes(s.draft,current())+votes(s.ballot)
 const list=dossier.experts.map(([name,issue],i)=>{
 const c=s.consults.find(x=>x.i===i),helper=s.room?.support?.reviewers?.[i]
 return `<div class="faction-note note"><strong>${name}</strong>${helper?' · '+surname(helper)+' 协助':''}　${tag(a.g[i]?'有缺口':'已覆盖')}<p>${a.g[i]?(plan?Object.entries(plan.checks(current())[i]).map(([j,v])=>fields[j][0]+'需达到「'+fields[j][v+1]+'」').join('，'):issue):'本项检查通过'}</p>
 ${s.stage==='初稿评估'?'':!c?B('invite:'+i,'邀请 · €'+advisePrice(i),'',me().cash<advisePrice(i)):'V'+c.version+' · −€'+(c.fee??2)+' · '+c.status+'<p>'+c.advice.join('<br>')+'</p>'+(c.status==='待决定'?B('accept:'+i,'采纳','prime')+B('reject:'+i,'保留原案'):c.status==='采纳'&&!met(current(),c.patch)?tag('已被改写'):'')}</div>`
 }).join('')
 const p=current()
 let fork=''
 if(plan&&s.stage==='咨询与修订'&&plan.condition(p)&&p[plan.required]<2){
  const rollback=plan.trigger,fix=plan.required
  fork='<div class="faction-note note"><strong>'+ (plan.q?'补充质询':plan.budget?'拨款条件复核':'专项听证')+'</strong><p>'+plan.reason+'。维持现状将增加风险。</p>'+B('set:'+fix+':2',fields[fix][3],'prime')+B('set:'+rollback+':0','改为'+fields[rollback][1])+'</div>'
 }
 const renewals=s.promises.map((x,i)=>{
  const next=renewal(i)
  return next?'<div class="faction-note note"><strong>联署复核 · '+fields[next.k][0]+'</strong><p>原承诺「'+fields[next.k][x.patch[next.k]+1]+'」无法满足当前要求。确认后同步修改该项和承诺。</p>'+B('renew:'+i,'请 '+next.signers+' 确认「'+fields[next.k][next.required+1]+'」')+'</div>':''
 }).join('')
 return foresightReview()+renewals+fork+'<b>初稿缺口 '+s.draftA.g.filter(Boolean).length+' 项　/　当前 '+a.g.filter(Boolean).length+' 项</b><p>咨询每项 €2，署名成员协助的项目 €1。采纳有效意见并保留至辩论，准备 +2。</p>'+list
}
function voteReview(r){
 if(!r.stages||!r.forecast)return ''
 const labels=['基础支持','组内协调','党团表决','全体辩论']
 return '<details class="faction-note"><summary>四阶段立场变化</summary><p>各党按席位分组。数字依次为坚定反对、倾向反对、未决定、倾向赞成、坚定赞成。缺席、弃权和摇摆票都会带来偏差。</p>'+
 M.teams.slice(0,r.partyVotes.length).map((party,j)=>'<details><summary>'+party+' · 预计 '+r.forecast[j]+' → 实际 '+r.partyVotes[j]+'</summary>'+(r.breakdown?line('反对 / 弃权 / 缺席',[r.breakdown[j].no,r.breakdown[j].abstain,r.breakdown[j].absent].join(' / ')):'')+
 (r.conversions?.[j]?line('政策偏移 / 组织兑现',r.conversions[j].shift.toFixed(2)+' 个百分点 / '+(100*r.conversions[j].pull).toFixed(1)+'%'):'')+
 r.stages[j].map((counts,k)=>line(labels[k],counts.join(' / '))).join('')+'</details>').join('')+'</details>'
}
function weekReceipt(scoring){
 if(!scoring)return ''
 const x=scoring.input
 return '<details><summary>议会周计分依据</summary>'+
  line('政府自主达成且保留',x.retained+' / '+x.goals+' 项')+
  line('准备 / 需求',x.prep+' / '+x.need+' · 未兑现 '+x.broken+' 项')+
  line('反方质询',!x.challenged?'无人出席':x.repaired?'纠正缺口':x.gap?'指出缺口':x.changed?'补充条款':'未改变条款')+
  line('定向施压净影响','赞成减少 '+x.blocked+' 票，估计其中 '+x.newNo+' 票转为反对')+
  line('计分席位',x.yesVotes+' 票赞成 · '+(x.noVotes-x.newNo)+' 票反对')+
  '<p>按同一组出席和投票抽样移除反方定向施压，再与实际表决比较。已计入施压的转票不再计反对席位。每 10 点折合 1 分。</p></details>'
}
function plenary(){
 const a=s.ballot,r=s.result
 if(!r)return `<h3>${(byId(s.challenge.questioner)?.name||cpu().party)} · 质询</h3><p>${speech_is_active(CONTENT.characterSpeech)?speechText(s.challenge.question):s.challenge.question}</p><h3>${byId(s.challenge.speaker||team()[0].id).name} · 答辩</h3><p>${speech_is_active(CONTENT.characterSpeech)?speechText(s.challenge.reply):s.challenge.reply}</p><div class="faction-note note">${plan?.q?'要求补充答复':'修正动议'}<p>${patchText(s.challenge.fix)}</p></div>${line('仍有缺口',a.g.filter(Boolean).length)+line('违背承诺',a.promises.length)}`
 return `<div class="ruling"><small>ABSTIMMUNG　/　${game.agenda.procedure==="question"?"质询模拟表态":"模拟表决"}</small><h2>${plan?.q?(r.passed?'答复获多数认可':'答复未获多数认可'):r.passed?'议案通过':'议案未通过'}　赞成占全院 ${r.yes}%</h2>${ballotLabel(r)} · ${s.answer}文本${r.forecast?`<p>预计 ${r.expected} 票 · 实际偏差 ${signed(r.yesVotes-r.expected)} 票</p>`:''}</div>${voteReview(r)}${weekReceipt(r.scoring)}${integrated()?line('双方行动实力修正',signed(r.balance))+line('答辩修正',signed(r.floor))+line('反方定向施压（组内及辩论）',signed(-r.pushback)):''}${[r.left,r.right].map((rows,i)=>'<h3>'+game.players[i].party+'　+'+r.points[i]+(r.scoring?' / '+r.scoring.sides[i].entries.reduce((n,x)=>n+x.limit,0)+' 点':' 分')+'</h3>'+rows.map(x=>line(...x)).join('')+(s.payouts?line('盟约资金 / 永久收入','+'+s.payouts[i].cash+' / +'+s.payouts[i].income):line('折入本轮积分','+'+(r.points[i]/10).toFixed(1)))).join('')}`
}
function changes(a,b){return diff(a,b).map(x=>'<p>'+x+'</p>').join('')||'条文无变化'}
function checkpoint(){
 if(active&&integrated()&&typeof save==='function')save({round:game.round,s,oppositionDesk,playing,cursor})
}
function show(reset=false){
 const previousForecast=Number(document.querySelector('[data-forecast-number]')?.textContent??NaN)
 checkpoint()
 const old=[...document.querySelectorAll('#panels .scroll')].map(x=>[x.scrollTop,x.scrollLeft])
 renderFrame()
 if(['组内协调','表决动员'].includes(s.stage))return treeView()
 const a=assessment(current()),phase=s.phase
 const tabs=phase?[[ ],['意见',plan?.q?'答复':'方案','票势'],[s.ballot?'表决':'咨询',plan?.q?'答复':'方案','票势'],['全会','文本','票势']][phase]:['人物','盟约','技能与物品']
 $('#tabs').innerHTML=tabs.map((x,i)=>B('tab:'+i,x,i===s.tab?'on':'')).join('')
 if(!phase){lineup();return}
 $('#panels').className='workspace papers'
 $('#panels').innerHTML=[panel(phase===1?'工作组意见':phase===2?(plan?.q&&s.ballot?'答复意见':s.stage):'议会现场',phase===1?discussion():phase===2?consult(a):plenary()),panel((s.settled?'最终文本':s.ballot?(plan?.q?'答复定稿':'二次方案'):s.stage==='初稿评估'?'周一初稿':plan?.name||'措施文件')+'　V'+s.versions.length,documentView()),panel('我方预测',forecastOverview(a)+goals(a,false,true))].join('')
 document.querySelectorAll('#panels .pane').forEach((el,i)=>el.classList.toggle('visible',s.tab===i))
 week_forecast_animate($('#panels'),previousForecast,reduced||document.documentElement.classList.contains('quiet'))
 if(!reset)document.querySelectorAll('#panels .scroll').forEach((x,i)=>{if(old[i])x.scrollTo(old[i][1],old[i][0])})
 const buttons=phase===1?B('submit',plan?.q?'提交答复稿　→':'提交初稿　→','prime'):s.stage==='初稿评估'?B('begin',plan?.q?'核查答复依据　→':plan?.budget?'审查拨款条件　→':'开始咨询与修订　→','prime'):s.stage==='咨询与修订'?B('vote',plan?.q?'协调答复立场　→':'表决前协调　→','prime'):phase===2?B('assemble','进入全体辩论　→','prime'):s.settled?B('settle','本轮结算　→','prime'):B('keep',plan?.q?'维持答复':'维持原案')+(met(current(),s.challenge.fix)?'':B('amend',plan?.q?'补充答复　→':'接受修正　→','prime'))
 const hint=s.settled?'表决完成 · 进入本轮总计':s.stage==='咨询与修订'?'未决定的建议将在表决时记为未采纳':'缺口 '+a.g.filter(Boolean).length+' 项　·　预计 '+sum(s.track.at(-1))+' 票'
 $('#actions').innerHTML='<p>'+hint+'</p><div>'+(s.events.length?B('replay','重播'):'')+(editable()?B('undo','撤回','',!s.undo.length):'')+buttons+'</div>'
 
}

let reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches??false
let playing=false,paused=false,fast=false,timer,cursor=0,remaining=0,since=0,busy=false
function setMotion(){document.documentElement.classList.toggle('quiet',reduced)}
function notifyLine(x){if(!reduced)announce_transition($('#transition'),x,{duration:1900})}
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
function phaseCue(label){
 if(reduced||!active||!label)return
 const host=$('#heading')
 if(!host?.append||!host.querySelector)return
 host.querySelector('.phase-cue')?.remove()
 const cue=document.createElement('span')
 cue.className='phase-cue';cue.textContent=label
 host.append(cue)
 cue.addEventListener('animationend',e=>{if(e.target===cue)cue.remove()})
}
function transition(fn){
 if(busy||!active)return
 busy=true
 try{
  const events=fn()
  if(events?.length)play(events)
  else {s.events=[];show(true)}
  phaseCue(s.settled?'最终表决':s.phase===3?'周三 · 全体辩论':s.ballot?'党团表决':'周二 · 咨询与修订')
 }finally{busy=false}
}
function revisionCue(before){
 if(reduced||!active)return
 const edits=fields.flatMap(([label],i)=>before[i]===current()[i]?[]:['<div><b>'+label+'</b>　<del>'+clause(before,i)+'</del> → <ins>'+clause(current(),i)+'</ins></div>'])
 const pane=$('#panels .pane:nth-child(2) .scroll')
 if(!edits.length||!pane?.prepend)return
 const note=document.createElement('div')
 note.className='revision-cue';note.innerHTML=edits.join('')
 pane.prepend(note);pane.scrollTop=0
}
function readPaper(){
 if(integrated())return drawer('本轮议题',s.file)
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
// Convert party support percentages to projected seat counts before display.
const counts=a=>a.votes.map((v,j)=>projected(v.value,j))
const sum=row=>row.reduce((a,b)=>a+b,0)
// The two whips keep separate notebooks. Only announced actions reach the other side.
let oppositionDesk
function oppositionStart(cards){
 const strength=cards.reduce((n,c)=>n+(c.negotiation||0)+(c.oratory||0),0)
 const home=cpu().party
 const base=M.teams.map(p=>cap(49+(plan?issueStance(p):pl[p].positions.investment)*5+(p===home?-strength:0)))
 return {home,strength,rows:[liveLedger()?base.map((v,j)=>projectedSupport(M.teams[j],v,1)):base]}
}
function observePublic(desk,event){
 const last=desk.rows.at(-1),{party,force=0,published,report}=event
 const next=last.map((n,j)=>{
  const p=M.teams[j]
  if(report?.party===p)return liveLedger()?projectedSupport(p,report.centre,1):report.value
  if(published){
   const gapsCount=gaps(published).filter(Boolean).length
   const signal=59-5*gapsCount+(plan?policySignal(published,p):pl[p].positions.investment*(M.price[published[1]]-10)+(published[10]?4:0))
   return cap(.35*n+.65*(liveLedger()?projectedSupport(p,signal,1):signal)-(p===desk.home?desk.strength*.55:0))
  }
  return cap(n+force*(party===p?1:p===desk.home?.25:.5))
 })
 desk.rows.push(next)
}
function recordPoint(label,values,why,visible=null){
 s.track.push(values.slice())
 // Estimate attendance from public support alone. No hidden ballots enter the time series.
 const projectedValid=sum(values.map((yes,i)=>{
  const present=seats[i]-Math.round(seats[i]*absenceRate)
  const rates=bands(100*yes/present)
  return Math.max(yes,present-Math.round(present*sum(rates.map((n,k)=>n*abstainOdds[k]))/100))
 }))
 const threshold=s.settled?s.nodes.at(-1)?.threshold:requiredVotes(majorityRule(game.agenda),projectedValid)
 s.nodes.push({label,why,phase:s.phase,threshold})
 if(visible)observePublic(oppositionDesk,visible)
 return s.track.length-1
}
function decision(label,why,publicBill=false){
 const base=assessment(current()).votes.map(v=>v.value)
 const row=s.answer&&s.phase===3?floorModel(current()).partyVotes:base.map((v,j)=>projected(v+s.swing[j],j))
 recordPoint(label,row,why,publicBill?{published:current()}:null)
}
function applySignal(base,party,force,spill=0){
 return base.map((n,j)=>{
  const p=M.teams[j]
  const delta=p===party?force:caucus_key(p)===caucus_key(party)?Math.round(force*.6):spill
  s.swing[j]=Math.max(-15,Math.min(15,s.swing[j]+delta))
  return projected(n+s.swing[j],j)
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
   row=applySignal(assessment(current()).votes.map(v=>v.value),c.party,force)
   why='联络人回应，计入动员效果'
  }else{
   const report=s.ballot.votes[i-1]
   row=last.slice();row[i-1]=projected(report.value,i-1);s.swing[i-1]=0
   why=report.party+' 已表态，更新该党基准'
   // A public stance cannot carry the player's private PC/OC estimate.
   visible={report:{party:report.party,centre:report.stages?.[2],value:liveLedger()?seatEstimate(report.stages[2]):report.value}}
  }
 }else if(s.phase===3&&!s.settled&&c){
  const a=s.ballot,ready=a.prep>=a.need,holes=a.g.filter(Boolean).length
  const strength=Math.max(1,Math.round((c.oratory+c.negotiation)/2))
  const force=[strength,-strength-(holes?2:0),ready?strength+2:-2,holes?-3:0][i]
  const spill=[1,holes?-2:0,ready?2:-1,holes?-1:0][i]
  row=applySignal(a.votes.map(v=>v.value),c.party,force,spill)
  why=['提案人争取本党支持',holes?'质询指出执行缺口':'反方追问复审责任',ready?'准备充分，答辩挽回支持':'答辩材料不足，部分支持转为观望',holes?'修正动议分流原案支持':'动议未改变当前估计'][i]
  visible={party:c.party,force}
 }else if(s.settled&&i===0){
  why='最终文本宣读完毕'
 }else if(s.settled){
  row=s.result.partyVotes||last
  why=i===1?'公布各党实际赞成票':'表决结束，计票已封存'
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
const inks=['#858fa3','#3388f0','#e94a56','#31a96a','#be65d8','#13b9c9','#b17b22']
const signed=n=>n>0?'+'+n:String(n)
function tally(end=forecastIndex(),expanded=false){
 const row=s.track[end];if(!row)return ''
 const previous=s.track[end-1]||row,node=s.nodes[end]
 const disclosed=s.settled&&s.frames[1]!=null&&end>=s.frames[1]
 const comparison=disclosed?line('最终赞成票',sum(row))+line('实际偏差',signed(sum(row)-s.result.expected)+' 票'):''
 return '<div class="vote-record">'+line(node.label,sum(row)+' 票')+comparison+'<p>'+node.why+'</p>'+M.teams.slice(0,row.length).map((party,i)=>line(party,row[i]+' · '+signed(row[i]-previous[i]))).join('')+'</div>'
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
 playing=true;cursor=0;paused=false;frameEvent();checkpoint()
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
 $('#panels').classList.toggle('fast',fast);$('#panels').classList.toggle('paused',paused)
 $('#actions').innerHTML='<span>记录 '+(cursor+1)+' / '+s.events.length+'</span><div>'+B('pause',paused?'继续':'暂停')+B('speed',fast?'3× 快放':'1× 正常')+B('skip','跳至结果','prime')+'</div>'
}
function frameEvent(){
 advanceForecast(cursor)
 const [title,body,id,duration]=s.events[cursor]
 renderFrame()
 $('#tabs').innerHTML=''
 const finalVote=s.settled&&cursor===1
 const count=finalVote?s.result.yes:s.phase===2&&s.ballot&&cursor>0?s.ballot.votes[cursor-1]?.value:null
 const meter=count==null?'':'<div class="roll-bar" style="--votes:'+count+'%"><i></i></div>'
 $('#panels').className='panel movie'
 $('#panels').innerHTML=`<div class="screen"><div class="speakers">${team().map(c=>`<span class="delegate ${c.id===id?'live':''}">${chair({...c,name:surname(c.id)})}</span>`).join('')}</div><article class="speech agenda-file-sheet"><small>${['',session().name,'党团表决',s.settled?'表决结果':'全体辩论'][s.phase]}　/　${String(cursor+1).padStart(2,'0')}</small>${meter}<div class="${count==null?'':'roll-outcome'}"><h2>${title}</h2><p>${id&&speech_is_active(CONTENT.characterSpeech)?speechText(body):body}</p></div></article></div><aside class="week-forecast-rail">${forecastOverview(assessment(current()))}</aside>`
 remaining=duration||Math.min(6500,Math.max(3000,body.length*105))
 playbackControls();resumeClock()
}
function endPlay(){advanceForecast(s.events.length-1);freeze();playing=false;paused=false;if(s.settled)s.stage='积分明细';show(true)}
document.addEventListener?.('visibilitychange',()=>active&&(document.hidden?freeze():resumeClock()))

function drawer(title,html){
 freeze()
 $('#detailTitle').textContent=title;$('#details').innerHTML=html
 if(!$('#drawer').open)$('#drawer').showModal()
 $('#details').scrollTop=0
}
function historyView(){
 drawer('版本与记录',B('log','完整日志')+s.versions.map((v,i)=>`<div class="note"><b>V${i+1}　${v.source}</b> ${B('version:'+i,'全文')}<p>${i?changes(s.versions[i-1].p,v.p):''}</p>${v.reasons.join('<br>')}<p>${plan?plan.name:'投入 '+v.a.cost+' 亿'} · 准备 ${v.a.prep}/${v.a.need} · 支持 ${v.a.support}% · 风险 ${v.a.risk}%</p></div>`).reverse().join(''))
}
function toggleSeat(id){
 if(s.phase||!dossier.pool.includes(id))return
 if(selected.has(id))selected.delete(id)
 else if(selected.size<deployment_limit(game.round))selected.add(id)
 else return notifyLine('本轮编队已满，请先取消一名成员')
 show()
 if($('#drawer').open)allSeats()
}
function allSeats(){
 drawer('出席名单　'+selected.size+' / '+deployment_limit(game.round),me().owned.map(c=>line(chair(c)+'<br>'+c.domains.map(t).join(' · '),B('pick:'+c.id,selected.has(c.id)?'移出':'加入'))).join(''))
}
function handle(command){
 const [action,key,value]=command.split(':'),i=Number(key),v=Number(value)
 if(busy)return
 switch(action){
 case 'point':return inspectPoint(i)
 case 'agenda':return drawer('本轮议题',s.file)
 case 'motion':reduced=!reduced;setMotion();$('#heading .phase-cue')?.remove();renderFrame();return
 case 'close':return $('#drawer').close()
 case 'news':return readPaper()
 case 'fold':if(integrated())return $('#drawer').close();return fold()
 case 'econ':return economyDrawer();case 'info':if(integrated())return drawer('本轮依据',s.file+'<p>'+loc(pl[me().party].goals)+'</p><p>2025 年大选席位分布，CDU 164、CSU 44、SPD 120、Grüne 85、Linke 64、AfD 152、SSW 1。普通议案赞成多于反对即通过，质询采用模拟表态。表决计入本轮行动实力、答辩和反方动员。议会分按十分之一折入总分。</p>');return drawer('铁路基础设施 · 资料卡','<h3>'+issueName()+'</h3><p>'+loc(dossier.issue.summary)+'</p><p>党纲 · '+loc(pl[me().party].goals)+'</p><h3>核实依据</h3>'+dossier.verified.map(x=>'<p><a href="'+x.url+'" target="_blank" rel="noopener">'+x.title+'</a>　'+x.checked+'<br>'+x.text+'</p>').join('')+'<h3>玩法估算</h3><p>模拟情景，非现实预测。三个范围最低分别投入 6、12、21 亿。专项拨款上限 14 亿，州配套可增至 26 亿。过渡至少半年。公开进度并保证接驳，回应汉堡新闻。预算与玩家资金分开。</p><p>六党各计 100 张模拟票，折线记录各党在议程节点的赞成票估计。最终票数按裁定百分比折算，306 票通过。六党各占相同预测权重，65% 起支持，45% 起附条件。周三综合两版支持、目标、风险、准备差和修正动议，51% 通过。德国实际立法程序未在此完整模拟。</p>')
 case 'history':return historyView()
 case 'log':return drawer('本周日志',s.log.map((x,j)=>line(String(j+1).padStart(2,'0'),x)).join('')+s.consults.map(c=>'<p>'+c.name+' · V'+c.version+' · €'+(c.fee??2)+' · '+c.status+'<br>'+c.advice.join('<br>')+'</p>').join('')+(s.payouts?s.payouts[0].gains.map(g=>line(loc(g.name),'+'+g.add+' 层')).join(''):''))
 case 'goals':return drawer('党团目标与依据',goals(assessment(current()),true))
 case 'diff':return drawer('相较周一初稿',changes(s.draft,current())+['achievement','support','risk','need','cost'].map((k,j)=>line(['达成率','支持率','风险','准备要求',plan?'配套强度':'投入（亿）'][j],s.draftA[k]+' → '+assessment(current())[k])).join(''))
 case 'version':case 'full':{
 const version=s.versions[i]||s.versions.at(-1)
 return drawer(loc(game.agenda.title)+'　/　V'+(s.versions.indexOf(version)+1),B('history','历史版本')+billArticle(version.p))}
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
 case 'set':if(editable()&&current()[i]!==v){const before=current(),prev=assessment(current()),oldTotal=sum(s.track.at(-1));update({[i]:v},'手动修订 · '+fields[i][0]);decision(fields[i][0]+' · '+clause(current(),i),'按修订后的条文重新估计');const a=assessment(current());notifyLine('预计 '+oldTotal+' → '+sum(s.track.at(-1))+' 票　风险 '+prev.risk+' → '+a.risk+'%');show();revisionCue(before)}return
 case 'undo':if(editable()){const before=current();undoEdit();show();revisionCue(before)}return
 case 'submit':return transition(submit)
 case 'begin':decision('开始咨询','初稿评估完成');s.stage='咨询与修订';s.tab=0;return show(true)
 case 'renew':return renewPledge(i)
 case 'invite':invite(i);show();return
 case 'accept':case 'reject':{const before=current();decide(i,action==='accept');if(current()!==before)s.tab=1;show();revisionCue(before);return}
 case 'vote':if(s.stage==='咨询与修订'){s.stage='表决动员';s.lead=s.branch=null;show(true)}return
 case 'assemble':return transition(assemble)
 case 'keep':case 'amend':return transition(()=>finish(action==='amend'))
 case 'pause':case 'speed':freeze();if(action==='pause')paused=!paused;else fast=!fast;playbackControls();resumeClock();return
 case 'skip':return endPlay()
 case 'replay':return play()
 case 'settle':return settleWeek()
 
 }
}

function settleWeek(){
 if(!active||!s.settled||playing||game.phase!=='WEEK')return
 const f=game.roundRuntime
 if(f.finished||f.weekResult)return
 f.weekResult={...s.result,decision:s.issueModel?{id:s.issueModel,procedure:game.agenda.procedure,choices:[...current()],gaps:gaps(current())}:null,text:billText(current()),answer:s.answer,versions:s.versions.length,actions:s.moves.map(m=>m.label)}
 if(!active_crisis(game)){
  const joint=week_joint_commitment(s.room?.signers,s.promises,current())
  if(joint)f.weekResult.jointCommitment=joint
 }
 game.simulate(f.ids)
 game.version++
 freeze();active=false;playing=false;selected.clear()
 document.documentElement.classList.remove('quiet')
 document.body.classList.remove('week-mode')
 render();globalThis.scrollTo?.({top:0,behavior:'instant'})
 if(!reduced&&round_motion_available($('.result-page'))){
  const page=$('.result-page')
  if(page)reveal_round_settlement(page)
  const gains=game.result.alliances?.[0]?.gains||[]
  if(gains.length&&$('#transition'))announce_transition($('#transition'),gains.map(g=>loc(g.name)+' +'+g.add+' 层').join(' · '),{duration:1500})
 }
}
let active=false
function start(){
 if(game?.phase!=='WEEK'||!game.roundRuntime?.weekGate||active)return
 selected=new Set(game.roundRuntime.ids)
 fresh(true);s.paper=false
 s.file='<h3>'+loc(game.agenda.title)+'</h3><p>'+loc(game.agenda.summary)+'</p>'
 const boss=active_crisis(game)
 if(boss)s.file+='<h3>第 9 轮 · 共同处置目标</h3>'+boss.objectives.map(o=>'<p>'+loc(o.title)+' · 需要 '+o.target+' 次有效行动</p>').join('')+'<p>危机贡献与本次议会表态分别计分。</p>'
 const restored=game.weekState?.round===game.round?game.weekState:null
 delete game.weekState
 if(restored&&!restored.s.issueModel&&restored.s.settled){
  // Do not reinterpret an already counted legacy text using the new field indices.
  plan=null;fields=demo.fields;Object.assign(dossier,demo)
 }
 if(restored&&!restored.s.issueModel&&!restored.s.settled){
  // Pre-migration tuples denote unrelated construction terms. Restart only this week.
  for(const c of restored.s.consults||[])me().cash+=c.fee??2
  cash_note(me(),'旧版咨询退款')
  s.log.push('议题规则已更新，旧版咨询费用已退回')
  delete restored.s
 }
 if(restored?.s){
  s=restored.s;oppositionDesk=restored.oppositionDesk
  if(!s.settled&&s.track[0]?.length===6){
   s.track=s.track.map(row=>[...row,50].map(projected))
   s.swing.push(0)
   s.readings?.forEach(row=>row.push(50))
   oppositionDesk.rows.forEach(row=>row.push(50))
   if(s.ballot)s.ballot=assessment(s.second)
   if(s.coordination)s.coordination.push(0)
  }
 }
 const events=restored?.s?null:lock()
 active=true; busy=false;playing=false;paused=false
 document.body.classList.add('week-mode')
 $('#main').innerHTML=`<div id="frame"><div id="top"></div><div id="ticker"></div><section id="workspace">
 <div id="heading"></div><div id="tabs"></div><div id="panels"></div><div id="actions" class="deployment-controls"></div></section></div>
 <div id="edition" hidden></div><dialog id="drawer"><div class="row"><h2 id="detailTitle"></h2>${B('close','×','close')}</div><div id="details"></div></dialog>`
 $('#drawer').addEventListener('close',()=>{if(active)resumeClock()})
 $('#ticker').setAttribute('role','button');$('#ticker').tabIndex=0
 $('#ticker').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();readPaper()}}
 $('#status').textContent=t('round')+' '+game.round+' · 议会周'
 setMotion()
 if(!restored?.s){play(events);phaseCue('周一 · 组内讨论')}
 else if(restored.playing){playing=true;cursor=restored.cursor;frameEvent()}
 else show(true)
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
document.addEventListener?.('click',event=>{
 if(!active)return
 if(event.target.closest('#news-button')){event.stopPropagation();return drawer('本轮新闻',news_page(game,t,loc,esc,true))}
 if(event.target.closest('#rules')){freeze();$('#rules-dialog').addEventListener('close',()=>{if(active)resumeClock()},{once:true});return}
 if(!event.target.closest('#main'))return
 const el=event.target.closest('[data-do],[data-action]')
 const action=el?.dataset.action
 const cmd=el?.dataset.do||({ack_news:'fold',close_news:'fold',deploy:'lock',show_news:'news'})[action]||(event.target.closest('#ticker')?'news':null)
 if(cmd){event.stopPropagation();if(!el?.disabled)handle(cmd)}
 else if(busy)event.stopPropagation()
},true)
document.addEventListener?.('keydown',event=>{
 if(!active||busy||$('#drawer').open||$('#rules-dialog').open)return
 if(s.paper){if(event.key==='Escape'&&game.news.edition.startApplied)fold();return}
 if(playing&&event.key===' '&&event.target.tagName!=='BUTTON'){event.preventDefault();handle('pause')}
})

})();
