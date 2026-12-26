
import {seed,roles,permissions,allowed,day,today,overdue,money,letters,missing,calculate,evaluate,coordinate,conflicts,analyze,draft} from './engine.mjs'
import {esc,claims,nav,foot,routes,icon,link,btn,table,panel,badge,alertBox,mast,brand,directory} from './ui.mjs'
import {publicPage,law} from './pages.mjs'
import {court} from './court.mjs'
const $=s=>document.querySelector(s),root=$('#root'),drawer=$('#drawer'),key='vestora:ny:v1'
let s=seed(),memory=false,view={},path='',e,r,role,toastTimer
try{
 const old=JSON.parse(localStorage.getItem(key))
 if(old?.expires>Date.now()&&roles.includes(old.role)&&old.estates.length===6&&old.estates.some(x=>x.id===old.selected)){
 const canonical=seed()
 for(let [i,x] of old.estates.entries()){
 let original=canonical.estates[i]
 if(['id','court','pathway','docket','deathDate','owner','alias'].some(k=>x[k]!==original[k])||x.filing.type!==original.filing.type||JSON.stringify(x.filing.requiredDocuments)!==JSON.stringify(original.filing.requiredDocuments))throw Error()
 if(x.documents.some(d=>!d.id||d.estateId!==x.id)||[...x.tasks,...x.obligations,...x.people,...x.assets,x.filing,x.message,x.distribution].some(y=>y.estateId!==x.id))throw Error()
 if(x.assets.some(a=>!['Probate','Non-probate'].includes(a.classification)||!['Disputed','Designated beneficiary','Sole'].includes(a.ownership))||x.obligations.some(o=>!['Accepted','Rejected','Disputed'].includes(o.status)))throw Error()
 if(x.people.length!==3||x.people.some((p,j)=>p.alias!==original.people[j].alias))throw Error()
 calculate(x)
 if([...x.assets.map(a=>a.valueCents),...x.obligations.map(o=>o.amountCents),...x.people.map(p=>p.shareBasisPoints)].some(n=>!Number.isSafeInteger(n)||n<0)||x.documents.some(d=>d.estateId!==x.id))throw Error()
 }
 if(!Array.isArray(old.events)||old.tour!=null&&(!Number.isInteger(old.tour)||old.tour<0||old.tour>5))throw Error()
 s=old
 }else localStorage.removeItem(key)
}catch{memory=true}
function save(){
 s.expires??=Date.now()+604800000
 try{localStorage.setItem(key,JSON.stringify(s));memory=false}catch{memory=true}
}
const notify=msg=>{clearTimeout(toastTimer);$('#toast').textContent=msg;toastTimer=setTimeout(()=>$('#toast').textContent='',4200)}
const can=k=>allowed(s.role,k)
const A=(a,t,k,cls='',id='',off=false)=>btn(a,t,cls,id,off||!can(k))
const act=(a,t,k='prepare',id='',off=false)=>A(a,t,k,'primary',id,off)
const small=(a,t,k,id='',off=false)=>A(a,t,k,'small',id,off)
const cite=ids=>[...new Set(ids)].filter(id=>e.documents.some(d=>d.id===id)).map(id=>btn('doc',esc(id),'cite',id)).join(' ')
const date=d=>d?new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}):'Not recorded'
const options=(list,v)=>list.map(x=>`<option ${x===v?'selected':''}>${esc(x)}</option>`).join('')
const select=(id,label,list,v)=>`<label>${label}<select id="${id}">${options(list,v)}</select></label>`
const field=(id,label,v='',type='text',props='maxlength="100"')=>`<label>${label}<input id="${id}" type="${type}" value="${esc(v)}" ${props} required></label>`
const dollars=(id,label,v)=>field(id,label,v/100,'number','min="0" max="10000000000" step=".01"')
const rolePicker=()=>select('role','Demo role',roles,s.role)
const picker=()=>`<label>Active estate<select id="estate">${s.estates.map(x=>`<option value="${x.id}" ${x===e?'selected':''}>${esc(x.alias)}</option>`).join('')}</select></label>`
const bodyText=(id,value)=>`<textarea id="${id}" aria-label="Draft body" maxlength="2000" rows="10">${esc(value)}</textarea>`
function log(action,after='',ids=[],outcome='Recorded',before=null,component=''){
 s.events.unshift({id:crypto.randomUUID(),timestamp:new Date().toISOString(),actor:s.role,entityId:s.selected,action,before,after,evidenceIds:[...new Set(ids)],outcome,...(component?{component,executionMode:component==='Evidence analyst'?'Local extractive analysis':component==='Communication drafter'?'Recipient template':'Deterministic rules',validation:outcome,humanApproval:'Pending'}:{})})
 save()
}
function modal(title,html){
 drawer.innerHTML=`<div class="row"><h2 id="drawerTitle">${title}</h2>${btn('close',icon('close')+' Close','small')}</div>${html}<div id="problem" role="alert"></div>`
 if(!drawer.open)drawer.showModal()
 drawer.querySelector('button')?.focus()
 drawer.scrollTop=0
}
function invalidate(finance=true){
 if(finance){e.checks.accounting=false;e.checks.inKindPlan=false;e.distribution={...e.distribution,approvalStatus:'Pending',allocations:[],blockers:[]};view.calculated=false}
 e.filing.status='Pending';e.message.approvalStatus='Pending';e.message.draft='';e.approvedMessages={};e.stage='Review pending'
}
function sync(){e=s.estates.find(x=>x.id===s.selected);r=calculate(e);role=s.role}
const status=()=>badge(r.eligible?'Ready for review':'Needs review',!r.eligible)
const issues=()=>r.blockers.map((b,i)=>`<div class="line"><span class="medal warn">${icon('warn')}</span><div><strong>${esc(b.reason)}</strong><p>${esc(b.action)}</p>${cite(b.ids)} ${link('/app/'+(/authority|reviews|Minor/.test(b.reason)?'filings':/shares/.test(b.reason)?'distribution':'assets'),'Resolve '+icon('chev'),'inline')}</div></div>`).join('')||alertBox('All checks complete. Attorney approval is still required.',false)
const why=()=>btn('why','Why is distribution blocked? '+icon('chev'),'inline')
const units=(arr)=>`<div class="units">${arr.map(([label,n,k,hint])=>`<div><div class="unitTitle">${icon(k)} ${label}</div><strong>${n}</strong>${hint?`<small>${hint}</small>`:''}</div>`).join('')}</div>`
function financial(){
 return units([['Probate inventory',money(r.gross),'assets',money(r.nonProbate)+' non-probate excluded'],['Obligations & reserves',money(r.cost),'wallet',r.cashForObligationsShortfall?money(r.cashForObligationsShortfall)+' cash shortfall':'Covered by cash'],['Proposed balance',money(r.net),'distribution',r.difference===0?'Reconciled ($0 diff)':'Preview pending'],['Available cash',money(r.liquid),'layers',money(r.illiquid)+' illiquid property']])
}
function lifecycle(){
 const steps=[
  ['Intake & will','/app/estates',true],
  ['Petition packet','/app/filings',e.filing.status==='Approved'],
  ['Appointment','/app/filings',e.authority===letters(e)&&!!e.appointmentDate],
  ['Inventory & claims','/app/assets',e.assets.every(a=>a.verified&&a.ownership!=='Disputed')&&!e.obligations.some(o=>o.status==='Disputed')&&(!conflicts(e).length||!!e.checks.valuation)],
  ['Accounting & payout','/app/distribution',!!e.checks.accounting&&e.distribution.approvalStatus==='Approved'],
  ['Receipts & closure','/app/timeline',e.stage==='Closed']
 ]
 let firstOpen=steps.findIndex(x=>!x[2])
 return `<nav class="lifecycle" aria-label="Estate administration progress">${steps.map(([label,href,done],i)=>link(href,`<span class="step-dot">${done?icon('check'):i+1}</span><span>${label}</span>`,done?'step done':i===firstOpen?'step current':'step')).join('')}</nav>`
}
const initials=()=>e.alias.split(' ').map(x=>x[0]).join('')
function overview(home=false){
let tasks=e.tasks.filter(t=>t.status==='Open').sort((a,b)=>a.dueDate.localeCompare(b.dueDate))
let assetList=e.assets.filter(a=>a.classification==='Probate').sort((a,b)=>b.valueCents-a.valueCents)
return `<section class="card overview">
<div class="row estatehead"><div class="cluster"><span class="seal">${esc(initials())}</span><div><h2>Estate of ${esc(e.alias)}</h2><small>${e.id} &nbsp; · &nbsp; New York County &nbsp; · &nbsp; ${e.pathway}</small></div>${status()}</div>${home?link('/app','View estate '+icon('arrow'),'inline'):btn('ready','Check readiness','primary')}</div>
${units([['Probate inventory',money(r.gross),'assets'],['Obligations & reserves',money(r.cost),'wallet'],['Proposed distribution',money(r.net),'distribution'],['Open tasks',tasks.length+' <em>'+tasks.filter(overdue).length+' overdue</em>','timeline']])}
<div class="pair split"><div><div class="row"><h3>Next actions</h3>${link('/app/timeline','Timeline '+icon('chev'),'inline')}</div>
${(r.blockers.some(b=>b.reason==='Missing authority')?link('/app/filings',`<span class="medal warn">${icon('filings')}</span><div>Verify ${letters(e)}<small>Fiduciary authority missing</small></div>${icon('chev')}`,'line'):'')}
${conflicts(e).length&&!e.checks.valuation?link('/app/intelligence',`<span class="medal">${icon('intelligence')}</span><div>Reconcile residence valuations<small>${conflicts(e).map(h=>money(h.value)).join(' vs ')}</small></div>${icon('chev')}`,'line'):''}
${tasks.slice(0,2).map(t=>link('/app/timeline',`<span class="medal">${icon('clock')}</span><div>${esc(t.description)}<small>${date(t.dueDate)} · ${esc(t.owner)}</small></div>${icon('chev')}`,'line')).join('')}
${!r.eligible?why():link('/app/distribution','Review distribution','inline')}</div>
<div><div class="row"><h3>Asset breakdown</h3>${link('/app/assets','Inventory '+icon('chev'),'inline')}</div>
<div class="bar">${assetList.map((a,i)=>`<span style="width:${a.valueCents/(r.gross||1)*100}%;background:var(--c${i},#968678)"></span>`).join('')}</div>
${assetList.map((a,i)=>`<div class="row asset"><span><i style="background:var(--c${i},#968678)"></i>${esc(a.category)}</span><b>${money(a.valueCents)}</b></div>`).join('')}
<small>${money(r.liquid)} available cash · ${money(e.assets.filter(a=>a.classification!=='Probate').reduce((n,a)=>n+a.valueCents,0))} excluded</small></div></div></section>`
}
function home(){
return `<div class="hero"><div class="copy"><div class="kicker">Probate & estate administration</div><h1>Every estate decision,<br><i>traced to its evidence.</i></h1><p>Reconcile assets, prepare court filings, and keep beneficiaries informed from one shared estate record.</p><div class="cluster">${link('/demo-user','Explore estate '+icon('arrow'),'button primary')}${link('/demo-admin',icon('admin')+' Open admin demo','button')}</div></div>${court()}</div>
${can('read')?overview(true):personal()}
<div class="mast"><div><div class="kicker">Explore the platform</div><h2>Estate workflows</h2></div>${link('/features','All features '+icon('arrow'),'inline')}</div>${directory()}`
}
function personal(){
let p=e.people.find(x=>x.id===s.beneficiaryId)||e.people[0]
let approved=e.approvedMessages?.[p.id]||(e.message.approvalStatus==='Approved'&&e.message.recipientId===p.id?e.message:null)
let nextSteps=[]
if(!e.authority)nextSteps.push('Awaiting court verification of '+letters(e)+'.')
if(e.filing.status!=='Approved')nextSteps.push('Estate petition packet is under administrative review.')
if(e.distribution.approvalStatus!=='Approved')nextSteps.push('Final accounting and distribution review are still in progress. No payment date is confirmed.')
else nextSteps.push('Distribution review is complete. Receipt confirmation is required before simulated closure.')
return `<section class="card"><div class="row"><div><div class="kicker">Scoped beneficiary portal</div><h2>Welcome, ${esc(p.alias)}</h2><small>Estate of ${esc(e.alias)} · ${e.id} · ${e.pathway} · Stage: ${esc(e.stage)}</small></div></div>
<p>This view is strictly scoped to <b>${esc(p.alias)}</b>. Other beneficiaries’ identities, shares, internal drafts, and private communications are hidden.</p>
${units([['Estate stage',esc(e.stage),'estates'],['Fiduciary authority',e.authority?'Verified':'Pending','filings'],['Petition status',esc(e.filing.status),'layers'],['Personal updates',approved?'1 approved':'None yet','communications']])}</section>
${panel('Pending requests & estate progress',nextSteps.map(t=>`<p>• ${esc(t)}</p>`).join('')+'<small>Synthetic status summary only. Contact estate counsel for legal questions.</small>')}
${panel('Approved personal communications · '+esc(p.alias),approved?`<h3>${esc(approved.subject||'Progress update')}</h3><pre>${esc(approved.draft)}</pre><small>Approved by reviewing attorney · Scoped exclusively to ${esc(p.alias)}.</small>`:`<p>No approved personal update for ${esc(p.alias)} yet. Updates appear here only after attorney approval.</p>`)}`
}
const docList=()=>panel('Evidence library',e.documents.map(d=>btn('doc',icon('filings')+esc(d.id+' · '+d.type),'evidence',d.id)).join(''))
function intelligence(){
let a=view.analysis
let confClass=a?.confidence?.level==='High'?'conf-high':a?.confidence?.level==='Medium'?'conf-med':'conf-low'
return `${panel('Ask the evidence',`<p>Local extractive analysis · Synonym normalization, sentence relevance ranking, and estate-scoped citations (up to 5 passages, 180 words max). Draft for review.</p>
<div class="cluster grow"><input aria-label="Question" id="query" maxlength="250" placeholder="Ask in plain English, e.g. How much cash is in savings?" value="${esc(view.query)}">${btn('ask','Ask question')}</div>
<div class="cluster">${['Residence valuations','How much cash is in savings?','Who gets what from the will?','What debts are recorded?','Appointment'].map(q=>btn('ask',q,'cite',q)).join('')}</div>`)}
${a?panel('Analysis · '+esc(e.alias),`${a.confidence?`<div class="conf ${confClass}"><b>Evidence confidence · ${esc(a.confidence.level)} (${a.confidence.score}%)</b><span>${esc(a.confidence.basis)}</span></div>`:''}
${!a.facts.length?alertBox(a.summary+' — No supported passage in this estate answers that question. Legal deadlines, tax rates, and statutory entitlements require qualified counsel.'):a.facts.map(f=>`<p class="fact">${esc(f.text)} ${cite(f.sourceIds)} <small class="rank-meta">${esc(f.docType||'Source')} · relevance ${f.rank}</small></p>`).join('')}
${a.discrepancies.length?alertBox(`<b>Valuation discrepancy (${esc([...new Set(a.discrepancies.map(x=>x.category))].join(', '))})</b> · ${a.discrepancies.map(x=>esc(x.category)+' '+money(x.value)+' '+cite([x.id])).join(' vs ')}<p>Working residence value ${money(e.assets[0].valueCents)} · ${e.checks.valuation?'Reviewed':'Provisional'}</p>${link('/app/assets','Review asset','inline')}`):''}
${a.facts.length?`<p>Outstanding evidence · ${esc(a.missingEvidence.join(', ')||'None')}</p>${a.suggestedActions.map(t=>esc(t.description)+' · '+esc(t.owner)).join('<br>')}`:''}`,badge('Human review required',true)):''}${docList()}`
}
function assets(){
return `<section class="card">${financial()}${table(['Asset','Value · USD','Classification','Valuation','Evidence',''],e.assets.map(a=>[esc(a.category)+'<small>'+esc(a.ownership)+(a.liquid?' · Cash':'')+'</small>',money(a.valueCents),badge(a.classification)+(a.verified?'':'<small>Provisional</small>'),date(a.valuationDate),cite([a.documentId]),small('editAsset','Edit','inventory',a.id)]))}<p>Only verified sole cash counts as available. Property and brokerage estimates require liquidation review.</p>${A('editAsset','Add asset','inventory')} ${btn('account','Print accounting')}</section>
${panel('Obligations & reserves',table(['Item','Deduction','Status','Evidence',''],e.obligations.map(o=>[o.type,money(o.amountCents),esc(o.status),cite([o.evidenceId]),small('editCost','Edit','inventory',o.id)]))+`<p>Accepted items reduce the proposed balance. Disputed claims block approval.</p>${law}`)}
${panel('Review exceptions',issues())}`
}
function packet(){
return `<h3>Draft petition cover sheet</h3><p>${e.court} · ${e.docket}<br>Estate of ${esc(e.alias)} · Death ${date(e.deathDate)}<br>${e.filing.type} · ${esc(e.willStatus)}<br>Authority requested · ${letters(e)}<br>Prepared by ${esc(e.owner)} · Probate inventory ${money(r.gross)}</p><p>Interested parties · ${e.people.map(p=>esc(p.alias)+' ('+p.relationship+')').join(', ')}</p>
<h3>Supporting document checklist</h3>${e.filing.requiredDocuments.map(k=>`<p>${e.checks[k]?'Verified':'Missing'} · ${k}</p>`).join('')}
${missing(e).length?alertBox('Missing items · '+missing(e).join(', ')):alertBox('Checklist complete. Attorney review required.',false)}<p>Administrative draft only · No court submission or acceptance.</p>`
}
const check=(k,t,v)=>`<label class="tick"><input type="checkbox" id="${k}" ${v?'checked':''}>${t}</label>`
function filings(){
return `${e.filing.prepared?panel(e.filing.type,packet()+btn('printPacket','Print packet')+' '+small('decision','Review filing','review','filing'),badge(e.filing.status)):''}
${panel('Appointment & notices',`<p>${e.court} · ${e.docket} · ${e.pathway}</p><p>Will status · ${e.willStatus}<br>${letters(e)} · ${e.authority?date(e.appointmentDate):'Missing authority'}</p>
${e.filing.requiredDocuments.map((k,i)=>check('chk'+i,k,e.checks[k])).join('')}
${act('checklist','Record checklist')}<p>Checks are explicit simulated evidence confirmations. Attorney review is separate.</p>
${field('appointment','Appointment date for '+letters(e),e.appointmentDate,'date',`min="${e.deathDate}" max="${today()}"`)}
${field('proof','Synthetic authority reference',e.proof||'')}
${e.people.some(p=>p.minor)?check('minor','Protective arrangements reviewed',e.checks.minor):''}
${act('authority','Confirm authority','review')}<p>Attorney confirmation only. Never inferred from a petition.</p>${law}`)}
${panel('Interested parties',table(['Name','Relationship','Review'],e.people.map(p=>[esc(p.alias),p.relationship,p.minor?'Minor · counsel required':'Adult'])))}
`}
function communications(){
let m=e.message
return panel('Recipient',`<select id="person" aria-label="Recipient">${e.people.map(p=>`<option value="${p.id}" ${(view.recipient||m.recipientId)===p.id?'selected':''}>${esc(p.alias)}</option>`).join('')}</select>
<p>Recipient-specific template · No external delivery. Use synthetic details only.</p>${m.draft&&(!view.recipient||view.recipient===m.recipientId)?`<h3>${esc(m.subject)}</h3><p>For ${esc(e.people.find(p=>p.id===m.recipientId).alias)} · Milestones ${esc(m.milestoneIds.join(', '))}</p>${bodyText('body',m.draft)}<p id="unsaved" role="status"></p><div class="cluster">${act('saveMessage','Save edits')}${small('decision','Review message','review','message')}${btn('printMessage','Print saved draft')}</div><p>Save edits before review. Approval releases only to the simulated recipient view.</p>`:''}`,badge(m.approvalStatus))
}
function distribution(){
return `<section class="card">${financial()}${view.calculated?`<h2>Net distributable balance · ${money(r.net)}</h2>${r.difference===null?alertBox('No payout preview. Check the balance and shares.'):alertBox('Reconciled · '+money(r.difference)+' difference · Preview only',false)}`:''}
${table(['Beneficiary','Proposed share (%)','Proposed payout'],e.people.map((p,i)=>[esc(p.alias)+(p.minor?' · Minor':''),field('share'+i,'',p.shareBasisPoints/100,'number','aria-label="'+esc(p.alias)+' share" step=".01" min="0" max="100"'),view.calculated&&r.payouts.length?money(r.payouts[i]):'—']))}
<p id="unsaved" role="status"></p><p>${e.pathway==='Probate'?'Synthetic will instructions':'Intestacy · Enter only attorney-directed shares'}. No legal defaults. ${cite([e.documents[0].id])} Total ${e.people.reduce((n,p)=>n+p.shareBasisPoints,0)/100}%.</p>
${!r.valid?alertBox('Shares must total exactly 100%.'):''}
<div class="cluster">${act('calc','Calculate distribution','propose')}${btn('account','Print accounting')}${small('accountReview','Review accounting','review')}${r.cashForObligationsShortfall===0&&r.cashForPayoutsShortfall>0&&!e.checks.inKindPlan?small('inKindPlan','Confirm in-kind / liquidation plan','review'):''}${small('decision','Review distribution','review','distribution',!view.calculated||!r.eligible)}</div></section>
${panel('Liquidity & estate breakdown',table(['Component','Amount','Notes'],[
 ['Gross probate inventory',money(r.gross),'Included probate assets only'],
 ['Excluded non-probate assets',money(r.nonProbate),'Designated-beneficiary property outside probate'],
 ['Verified sole cash (available liquidity)',money(r.liquid),'Cash immediately available for obligations & payouts'],
 ['Illiquid probate property',money(r.illiquid),'Real property, brokerage, or personalty requiring sale or in-kind transfer'],
 ['Accepted obligations & reserves',money(r.cost),'Debts, administration expenses, tax & contingency reserves'],
 ['Cash remaining after obligations',money(r.cashAfterObligations),r.cashForObligationsShortfall?money(r.cashForObligationsShortfall)+' cash shortfall to cover obligations':'Obligations covered by available cash'],
 ['Proposed net distribution',money(r.net),r.cashForPayoutsShortfall?(e.checks.inKindPlan?'Attorney confirmed in-kind / liquidation plan':money(r.cashForPayoutsShortfall)+' requires liquidation or attorney in-kind plan'):'Fully covered by available cash']
]))}
${panel('Approval safeguards',(!r.eligible?why():'')+issues(),badge(e.distribution.approvalStatus))}`
}
function timeline(){
let tasks=e.tasks.filter(t=>!view.late||overdue(t)).sort((a,b)=>a.dueDate.localeCompare(b.dueDate))
return panel(view.late?'Overdue tasks':'Matter timeline',table(['Task','Due date','Owner','Source','Status',''],tasks.map(t=>[esc(t.description),date(t.dueDate),esc(t.owner),esc(t.source),badge(overdue(t)?'Overdue':t.status,overdue(t)),small('complete',t.status==='Complete'?'Reopen':'Complete','task',t.id)]))+(tasks.length?'':'<p>No overdue tasks.</p>')+'<p>New York calendar · '+today()+' · Dates are entered reminders or synthetic instructions.</p>',small('newTask','Add task','task'))+panel('Close estate',`<p>Collect receipts, complete tasks and obtain distribution approval before simulated closure.</p>${small('closeEstate','Confirm receipts and close','review','',e.tasks.some(t=>t.status!=='Complete')||e.distribution.approvalStatus!=='Approved')}`)
}


const tests=()=>s.tests?panel('Evaluation · '+s.tests.filter(t=>t.pass).length+'/'+s.tests.length,`<p>Isolated fixtures · Cents for monetary values · ${esc(s.tests[0].timestamp)}</p>`+table(['Case','Type','Expected','Actual','Result'],s.tests.map(t=>[esc(t.name),t.type,esc(JSON.stringify(t.expected)),esc(JSON.stringify(t.actual)),badge(t.pass?'Pass':'Fail',!t.pass)]))):''
function events(limit=1000){
let list=s.events.filter(x=>!view.filter||JSON.stringify(x).toLowerCase().includes(view.filter.toLowerCase())).slice(0,limit)
return table(['Time · UTC','Actor','Decision','Matter & evidence','Outcome'],list.map(x=>[esc(x.timestamp.replace('T',' ').slice(0,19)),esc(x.actor),btn('event',esc(x.action),'inline',x.id),esc(x.entityId)+' '+(x.entityId===e.id?cite(x.evidenceIds):esc(x.evidenceIds.join(', '))),esc(x.outcome)]))
}
function admin(audit){
return `${mast('Practice controls',audit?'Audit trail':'Admin demo','Simulated review · Choose Attorney to decide approvals.',act('evaluate','Run AI evaluation','audit'))}
<section class="card cluster">${rolePicker()}${can('read')?picker():''}${btn('reset','Reset demo')}${link(audit?'/admin':'/audit',audit?'Approval queue':'Audit trail','inline')}</section>
${!can('audit')?alertBox('Select Administrator or Attorney to inspect events.'):`
${tests()}
${!audit?panel('Approval queue · '+esc(e.alias),table(['Review','Status','Dependency',''],['filing','message','distribution'].map((k,i)=>[k[0].toUpperCase()+k.slice(1),esc(e[k].approvalStatus||e[k].status),link(['/app/filings','/app/communications','/app/distribution'][i],[missing(e).length+' missing items',e.message.draft?'Review saved text':'Prepare draft',r.blockers.length+' blockers'][i],'inline'),small('decision','Review','review',k)]))+why()+issues()):''}
${panel('Activity log',`<div class="cluster">${field('filter','Search events',view.filter)}${btn('filter','Filter')}${btn('clear','Clear')}${btn('exportEvents','Export events')}</div>`+events()+'<p>Browser-local, editable history. Seeded intake is identified separately.</p>')}
${audit?panel('Same-origin route checker','<p>Fetch each public route and verify the entry module reference. This checks HTTP availability only.</p>'+btn('routes','Check routes')+`<div id="http">${view.http||''}</div>`):''}`}`
}
const tour=[['/app/estates','Check readiness','Open the Bennett checklist and inspect missing appointment evidence.'],['/app/intelligence','Generate summary','Open DOC-03 and compare the appraisal.'],['/app/filings','Prepare filing packet','Check the draft and record verified supporting items.'],['/app/assets','Reconcile assets','Compare the inventory with the source documents.'],['/app/distribution','Calculate distribution','Inspect the balance, payouts and approval blockers.'],['/app/communications','Draft update','Review the recipient and save a synthetic draft.']]
function workspace(){
let k=path.split('/')[2]||'overview',c=claims.find(x=>x.key===k)
let bPicker=()=>`<label>Demo beneficiary<select id="beneficiary">${e.people.map(x=>`<option value="${x.id}" ${(s.beneficiaryId||e.people[0].id)===x.id?'selected':''}>${esc(x.alias)}</option>`).join('')}</select></label>`
let bar=`<div class="tools">${can('read')?picker():bPicker()}${rolePicker()}${btn('tour','Guided tour','small')}${btn('reset','Reset demo','small')}</div>`
if(!can('read'))return bar+personal()
let actions={estates:()=>act('ready',c.action,'read'),intelligence:()=>act('summary',c.action,'read'),assets:()=>act('sample',e.assets.some(a=>a.category==='Vehicle')?'Vehicle added':c.action,'preview','',e.assets.some(a=>a.category==='Vehicle')),filings:()=>act('packet',c.action),communications:()=>act('draft',c.action),distribution:()=>act('calc',c.action,'propose'),timeline:()=>btn('late',view.late?'Show all':c.action,'primary')}
let pages={intelligence,assets,filings,communications,distribution,timeline,estates:()=>lifecycle()+overview()+panel('Estate portfolio',table(['Estate','Docket','Pathway','Stage','Owner',''],s.estates.map(x=>[esc(x.alias),x.id,x.pathway,x.stage,x.owner,btn('choose',x===e?'Selected':'Open','small',x.id,x===e)])))+docList(),
overview:()=>lifecycle()+overview()+panel('Recent activity',table(['Time','Actor','Action'],s.events.filter(x=>x.entityId===e.id).slice(0,5).map(x=>[esc(x.timestamp),esc(x.actor),esc(x.action)])))+panel('Packet review',`<p>Started ${esc(e.opened)} · ${e.elapsed==null?'No measured review yet':e.elapsed+' seconds to reviewed status packet'} · ${r.blockers.length} unresolved checks · ${r.difference===0?'Payouts reconcile':'No valid reconciliation'}</p>${btn('status','Review status packet')}`)}
return `<nav class="subnav">${[['overview','Overview','/app'],...claims.slice(0,7).map((a,i)=>[a.key,['Estates','Intelligence','Assets','Filings','Messages','Distribution','Timeline'][i],a.path])].map(([name,title,url])=>link(url,icon(name)+title,name===k?'current':'')).join('')}</nav>${bar}
${s.tour!=null?`<div class="alert row"><div>${s.tour+1}/6 · <b>${tour[s.tour][1]}</b><p>${tour[s.tour][2]}</p></div><div>${btn('skip','Skip','small')} ${btn('nextTour',s.tour===5?'Finish':'Next','small')}</div></div>`:''}
${c?mast(esc(e.alias)+' · '+e.id,c.title,'',actions[k]()):mast('New York · '+e.id,'Estate overview','',btn('status','Status packet'))}
${role!=='Paralegal'&&role!=='Attorney'?alertBox('Viewing as '+role+'. Switch demo roles to use restricted actions.',false):''}
${pages[k]()}`
}
function render(){
 sync()
 let work=path==='/app'||path.startsWith('/app/')
 let control=['/demo-admin','/admin','/audit'].includes(path)
 let content=path==='/'?home():work?workspace():control?admin(path==='/audit'):path==='/features'?mast('Feature directory','Eight ways to explore Vestora','Links open the synthetic Bennett matter in the matching demo role. Reset demo restores all fixtures.',btn('reset','Reset demo'))+directory(true):publicPage(path,view,s,can)
 root.innerHTML=`<header><div class="wrap top">${brand}<nav>${nav.map(([t,h])=>link(h,t,h===path?'active':'')).join('')}</nav>${link('/app','Open workspace '+icon('up'),'button primary compact')}</div></header>
 <main class="wrap ${work?'workspace':''}">${memory?alertBox('Using in-memory storage only. Changes will be lost on refresh.'):''}${content}</main>
 <footer><div class="wrap"><div class="row">${brand}${btn('reset','Reset demo','small')}</div><p>Synthetic New York demonstration · Draft administrative assistance requiring qualified review. No real filings, messages or transfers.</p><nav>${foot.map(([t,h])=>link(h,t)).join('')}</nav></div></footer>`
 document.title=(root.querySelector('h1')?.innerText||'Estate administration')+' · Vestora'
 if(path==='/prompt')fetch('/MASTER_PROMPT.md').then(async response=>{let t=await response.text();if(response.ok&&!response.headers.get('content-type')?.includes('html')&&!/^\s*<!doctype html/i.test(t)&&$('#prompt'))$('#prompt').textContent=t}).catch(()=>{})
}
function go(url,push=true,feature=false){
 drawer.close()
 if(push)history.pushState({},'',url)
 path=url.replace(/\/$/,'')||'/';view={}
 if(!routes.includes(path))path='/'
 if(feature||path==='/demo-user'||path==='/demo-admin'){
 if(path!=='/demo-admin'||feature)s.selected=s.estates[0].id
 s.role=path==='/demo-admin'?'Administrator':'Paralegal'
 }
 if(path==='/demo-user')path='/app'
 if(path==='/audit'&&!can('audit'))s.role='Administrator'
 if(path==='/audit'&&!s.tests){s.tests=evaluate();log('Initial AI evaluation',s.tests.filter(t=>t.pass).length+'/10',['DOC-03','DOC-04'],'Executed',null,'Evaluation harness')}
 if(path==='/admin'&&!can('audit'))s.role='Administrator'
 sync()
 if(path.startsWith('/app')&&can('read')&&!e.opened){e.opened=new Date().toISOString();log('Estate opened',e.opened)}
 save();render();scrollTo(0,0)
}
window.onpopstate=()=>go(location.pathname,false)
document.addEventListener('click',ev=>{
 let a=ev.target.closest('a[href^="/"]')
 if(a&&!ev.ctrlKey&&!ev.metaKey&&!ev.shiftKey){ev.preventDefault();go(a.getAttribute('href'),true,!!a.closest('.directory'));return}
 let b=ev.target.closest('button[data-act]')
 if(b&&!b.disabled)dispatch(b.dataset.act,b.dataset.id)
})
document.addEventListener('input',ev=>{
 if(ev.target.id==='body'){
 const changed=ev.target.value!==e.message.draft
 document.querySelectorAll('[data-act="decision"][data-id="message"],[data-act="printMessage"]').forEach(b=>b.disabled=changed||!can(b.dataset.act==='decision'?'review':'prepare'))
 $('#unsaved').textContent=changed?'Unsaved changes. Save before review or switching role.':''
 }
 if(ev.target.id.startsWith('share')){
 document.querySelectorAll('[data-act="decision"][data-id="distribution"],[data-act="accountReview"]').forEach(b=>b.disabled=true)
 $('#unsaved').textContent='Calculate distribution to apply edited shares. Shown payouts reflect the previous calculation.'
 }
})
document.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&['query','filter'].includes(ev.target.id)){ev.preventDefault();dispatch(ev.target.id==='query'?'ask':'filter','')}})
document.addEventListener('change',ev=>{
 let {id,value}=ev.target
 if(id==='role'&&roles.includes(value)){let old=s.role;s.role=value;log('Demo role changed',value,[],'Recorded',old);view={};render()}
 if(id==='estate')dispatch('choose',value)
 if(id==='beneficiary'&&e.people.some(x=>x.id===value)){s.beneficiaryId=value;save();render()}
 if(id==='person'){view.recipient=value;render()}
 if(id==='adoption'){view.adoption=Number(value);render();$('#adoption').focus()}
})
function download(obj,name){
 let a=document.createElement('a');a.download='vestora-'+name+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function printView(title,html){
 let page=document.createElement('article');page.id='paper';page.innerHTML=brand+'<h1>'+title+'</h1><p>Draft · '+esc(e.alias)+' · '+e.id+' · '+today()+'</p>'+html+'<p>Synthetic administrative draft · No external action · Qualified review required.</p>'
 document.body.append(page);window.print();page.remove()
}
function accounting(){
 return financial()+table(['Asset','Value','Class','Source'],e.assets.map(a=>[esc(a.category),money(a.valueCents),a.classification,esc(a.documentId)]))+table(['Obligation','Value','Status'],e.obligations.map(o=>[o.type,money(o.amountCents),o.status]))+table(['Recipient','Share','Proposed'],e.people.map((p,i)=>[esc(p.alias),p.shareBasisPoints/100+'%',r.payouts.length?money(r.payouts[i]):'—']))+'<p>'+r.blockers.map(b=>esc(b.reason)).join(' · ')+'</p>'
}
const get=id=>$('#'+id)?.value.trim()||''
const requireThat=(v,t)=>{if(!v)throw Error(t)}
function amount(id,cap=10000000000){
 let v=get(id)
 requireThat(/^\d{1,11}(\.\d{1,2})?$/.test(v)&&Number(v)<=cap,'Enter nonnegative values up to '+cap+' with at most two decimals.')
 let [a,b='']=v.split('.');return Number(a)*100+Number(b.padEnd(2,'0'))
}
function validDate(id,min='1900-01-01',max='2100-12-31'){
 let d=get(id);requireThat(/^\d{4}-\d\d-\d\d$/.test(d)&&d>=min&&d<=max&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d,'Enter a valid date between '+min+' and '+max+'.');return d
}
function textField(id,max=100){
 let v=get(id);requireThat(v.length&&v.length<=max&&!/[<>]/.test(v),'Enter synthetic text only (1–'+max+' characters, no angle brackets).');return v
}
function record(type,text){
 let id=e.id+'-R'+(e.documents.length+1)
 e.documents.push({id,estateId:e.id,title:type,type,text,version:1,sourceStatus:'Human demo decision'})
 return id
}
function decision(k){
 requireThat(['filing','message','distribution'].includes(k),'Unknown review')
 let ok=k==='filing'?e.filing.prepared&&!missing(e).length:k==='message'?!!e.message.draft:r.eligible&&e.distribution.allocations.length>0
 let html=k==='filing'?packet():k==='message'?'<pre>'+esc(e.message.draft||'Prepare a draft first.')+'</pre>':accounting()
 modal('Review '+k,html+(ok?'':alertBox('Approval blocked until all prerequisites are complete.'))+field('reason','Required review reason')+btn('approve','Approve simulation','primary',k,!ok)+' '+btn('reject','Reject','',k))
}
const gates={
 read:'ready why doc summary ask status account choose tour nextTour',preview:'sample',propose:'calc',inventory:'editAsset saveAsset editCost saveCost',prepare:'packet checklist draft saveMessage printPacket printMessage',review:'decision approve reject accountReview confirmAccounting inKindPlan confirmInKind confirmStatus authority closeEstate',task:'complete newTask saveTask',audit:'evaluate event filter clear exportEvents',settings:'exportData'
}
async function dispatch(a,id=''){
try{
 let gate=Object.keys(gates).find(k=>gates[k].split(' ').includes(a))
 if(gate&&!can(gate)){log('Denied '+a,'',[],'Denied');notify('Action unavailable for this role.');return}
 let done='Saved'
 switch(a){
 case 'close':view.returnWhy=false;return drawer.close()
 case 'reset':return modal('Reset demo?',`<p>Delete all local changes, approvals and audit history and restore the six synthetic estates.</p>${btn('confirmReset','Restore fixtures','primary')}`)
 case 'confirmReset':s=seed();save();return go(location.pathname,false)
 case 'choose':requireThat(s.estates.some(x=>x.id===id),'Unknown estate');s.selected=id;sync();e.opened??=new Date().toISOString();view={};log('Estate selected',id);done='Active estate changed';break
 case 'tour':s.tour=0;return go(tour[0][0])
 case 'nextTour':if(s.tour<5)return go(tour[++s.tour][0])
 case 'skip':delete s.tour;done='Tour closed';break
 case 'doc':{
 let d=e.documents.find(d=>d.id===id);requireThat(d,'No permitted source')
 return modal(esc(d.title),`<p>${esc(id)} · v${d.version} · ${esc(d.sourceStatus)}</p><blockquote>${esc(d.text)}</blockquote><small>${e.id} · Synthetic evidence · Source excerpt, not current approval.</small>${btn('backEvidence','Return','small')}`)
 }
 case 'backEvidence':if(view.returnWhy){view.returnWhy=false;return modal('Distribution safeguards',issues())}return drawer.close()
 case 'why':view.returnWhy=true;return modal('Why is distribution blocked?',issues())
 case 'ready':{
 let list=coordinate(e)
 log('Readiness checked',list,[e.documents[0].id,...r.blockers.flatMap(b=>b.ids)],'Review required',null,'Workflow coordinator')
 return modal('Readiness · '+esc(e.alias),(e.authority?alertBox(e.authority+' recorded',false):alertBox('<b>Missing authority</b> · Obtain and verify '+letters(e)+'.'))+'<h3>Outstanding evidence</h3><p>'+esc(missing(e).join(' · ')||'Checklist complete')+'</p><h3>Recommended next steps</h3>'+list.map(t=>`<p>${esc(t.description)} · ${esc(t.owner)}<small>${esc(t.reason)} · ${t.dueDate?date(t.dueDate):'No deadline entered'} · ${esc(t.evidence.join(', '))}</small></p>`).join('')+link('/app/filings','Prepare filing packet','button primary')+issues())
 }
 case 'summary':case 'ask':{
 view.query=a==='ask'?id||textField('query',250):''
 let result=view.analysis=analyze(e,role,view.query)
 let refs=result.facts.flatMap(f=>f.sourceIds)
 log('Evidence analysis', {query:view.query||'Summary',coverage:refs.length?refs.length+'/'+result.facts.length:'No facts'},[...refs,...result.discrepancies.map(x=>x.id)],refs.length?'Validated':'Insufficient evidence',null,'Evidence analyst')
 done='Local extractive analysis complete';break
 }
 case 'sample':{
 requireThat(!e.assets.some(x=>x.category.toLowerCase()==='vehicle'),'Vehicle already added.')
 let documentId=record('Vehicle inventory','Vehicle $15,000. Synthetic inventory entry dated '+today()+'.')
 e.assets.push({id:e.id+'-A'+e.assets.length,estateId:e.id,category:'Vehicle',valueCents:1500000,ownership:'Sole',classification:'Probate',verified:true,valuationDate:today(),documentId,liquid:false})
 invalidate();log('Sample vehicle added',calculate(e).gross,[documentId],'Recorded',r.gross);done='Vehicle added · '+money(calculate(e).gross)+' probate inventory';break
 }
 case 'editAsset':{
 let x=e.assets.find(x=>x.id===id)
 return modal(x?'Edit '+esc(x.category):'Add asset',(!x?field('category','Asset label'):'')+dollars('amount','Valuation (USD)',x?.valueCents||0)+field('valuation','Valuation date',x?.valuationDate||today(),'date')+select('classify','Classification',['Probate','Non-probate'],x?.classification)+select('ownership','Ownership',['Sole','Disputed','Designated beneficiary'],x?.ownership)+check('cash','Liquidated or available as cash',x?.liquid)+check('verified','Attorney confirms valuation and ownership',x?.verified)+field('reference','Synthetic evidence or review reason')+'<p>Classification, ownership, liquidity and verification decisions require Attorney. Executor edits are provisional.</p>'+btn('saveAsset',can('review')?'Approve asset record':'Save provisional value','primary',id))
 }
 case 'saveAsset':{
 let x=e.assets.find(x=>x.id===id),category=x?.category||textField('category',60),valueCents=amount('amount'),valuationDate=validDate('valuation',e.deathDate,today()),classification=get('classify'),ownership=get('ownership'),liquid=$('#cash').checked,reason=textField('reference'),verified=can('review')&&$('#verified').checked
 requireThat(!e.assets.some(y=>y!==x&&y.category.toLowerCase()===category.toLowerCase()),'Duplicate asset. Edit the existing record.')
 requireThat(can('review')||((x?.classification||'Probate')===classification&&(x?.ownership||'Sole')===ownership&&!!x?.liquid===liquid),'Attorney approval required for this change.')
 requireThat(!(ownership==='Designated beneficiary'&&classification==='Probate'),'Resolve the designated ownership before inclusion.')
 let before=x?{...x}:null
 let documentId=record('Valuation decision',category+' recorded at '+money(valueCents)+' on '+valuationDate+'. '+reason)
 let next={id:id||e.id+'-A'+e.assets.length,estateId:e.id,category,valueCents,classification,ownership,verified,liquid,valuationDate,documentId}
 if(x)Object.assign(x,next);else e.assets.push(next)
 if(category==='Residence')e.checks.valuation=verified
 invalidate();log('Asset record changed',next,[documentId,...(before?[before.documentId]:[])],verified?'Approved':'Provisional',before);break
 }
 case 'editCost':{
 let o=e.obligations.find(x=>x.id===id)
 return modal(o.type,dollars('amount','Amount (USD)',o.amountCents)+select('claim','Status',['Accepted','Disputed','Rejected'],o.status)+field('reference','Synthetic evidence or decision')+btn('saveCost','Save obligation','primary',id))
 }
 case 'saveCost':{
 let o=e.obligations.find(x=>x.id===id),before={...o},n=amount('amount'),status=get('claim'),reason=textField('reference')
 requireThat(can('review')||status==='Disputed','Executor changes require Disputed status pending attorney review.')
 o.amountCents=n;o.status=status;o.evidenceId=record('Claim review',o.type+' '+money(n)+' · '+status+'. '+reason)
 invalidate();log('Obligation changed',o.evidenceId,[before.evidenceId,o.evidenceId],status,before);break
 }
 case 'packet':e.filing.prepared=true;log('Filing packet prepared',missing(e),[e.documents[0].id],'Draft',null,'Workflow coordinator');done='Draft prepared';break
 case 'checklist':{
 let before=missing(e)
 e.filing.requiredDocuments.forEach((k,i)=>e.checks[k]=$('#chk'+i).checked)
 if(e.pathway==='Probate')e.willStatus=e.checks['Original will']?'Original verified':'Original missing'
 invalidate();log('Checklist recorded',missing(e),[record('Checklist','Verified items: '+e.filing.requiredDocuments.filter(k=>e.checks[k]).join(', '))],'Recorded',before);break
 }
 case 'authority':{
 let appointmentDate=validDate('appointment',e.deathDate,today()),proof=textField('proof')
 let before=e.appointmentDate;e.proof=proof;e.appointmentDate=appointmentDate;e.authority=letters(e);e.checks.minor=!!$('#minor')?.checked
 invalidate();log('Authority confirmed',appointmentDate,[record('Appointment',letters(e)+' dated '+appointmentDate+' · '+proof)],'Attorney confirmed',before);break
 }
 case 'printPacket':return printView('Petition packet',packet())
 case 'account':return printView('Estate accounting',accounting())
 case 'draft':{
 let p=e.people.find(p=>p.id===get('person'))
 Object.assign(e.message,draft(e,p),{recipientId:p.id,approvalStatus:'Pending'})
 log('Update drafted',e.message.milestoneIds,[e.documents.find(d=>d.type==='Communication policy')?.id||e.documents[0].id],'Validated',null,'Communication drafter');done='Draft ready for editing';break
 }
 case 'saveMessage':{
 let body=textField('body',2000)
 requireThat(!e.people.some(p=>p.id!==e.message.recipientId&&body.toLowerCase().includes(p.alias.split(' ')[0].toLowerCase())),'Remove references to other beneficiaries.')
 requireThat(body.includes(e.people.find(p=>p.id===e.message.recipientId).alias),'Keep the recipient’s full name.')
 e.message.draft=body;e.message.approvalStatus='Pending';log('Message edited',e.message.recipientId,[],'Pending');break
 }
 case 'printMessage':return printView(esc(e.message.subject),'<pre>'+esc(e.message.draft)+'</pre>')
 case 'calc':{
 let before=e.people.map(p=>p.shareBasisPoints),shares=before.map((_,i)=>amount('share'+i,100))
 if(String(before)!==String(shares)){e.checks.accounting=false;e.distribution.approvalStatus='Pending'}
 e.people.forEach((p,i)=>p.shareBasisPoints=shares[i])
 view.calculated=true;r=calculate(e);e.distribution.allocations=r.payouts;e.distribution.blockers=r.blockers
 log('Distribution calculated',{shares,payouts:r.payouts,difference:r.difference},[e.documents[0].id,...e.assets.map(a=>a.documentId),...e.obligations.map(o=>o.evidenceId)],r.valid&&r.difference===0?'Reconciled':'Invalid preview',before,'Distribution reviewer');done=r.valid?'Preview updated':'Shares must total 100%';break
 }
 case 'accountReview':return modal('Review accounting',accounting()+field('reason','Review note')+btn('confirmAccounting','Confirm accounting','primary','',!r.valid||r.net<0))
 case 'confirmAccounting':{
 let reason=textField('reason');e.checks.accounting=true;log('Accounting reviewed',reason,e.assets.map(a=>a.documentId),'Approved');break
 }
 case 'inKindPlan':return modal('Confirm in-kind / liquidation plan',`<p>Verified cash (${money(r.liquid)}) covers accepted obligations & reserves (${money(r.cost)}), leaving ${money(r.cashAfterObligations)} cash and ${money(r.illiquid)} in illiquid property toward ${money(r.net)} proposed distributions.</p>`+field('reason','Attorney plan note (e.g., partial in-kind transfer or scheduled sale)')+btn('confirmInKind','Confirm plan','primary'))
 case 'confirmInKind':{
 let reason=textField('reason');e.checks.inKindPlan=true;log('In-kind / liquidation plan confirmed',reason,[record('Liquidity plan',reason)],'Approved');break
 }
 case 'decision':return decision(id)
 case 'approve':case 'reject':{
 let reason=textField('reason'),ok=a==='approve'
 requireThat(!ok||(id==='filing'?e.filing.prepared&&!missing(e).length:id==='message'?!!e.message.draft:id==='distribution'&&r.eligible&&e.distribution.allocations.length&&r.difference===0),'Prerequisites missing')
 let next=ok?'Approved':'Rejected'
 if(id==='filing'){e.filing.status=next;e.filing.reviewer=role;e.distribution.approvalStatus='Pending';e.message.draft='';e.message.approvalStatus='Pending';e.approvedMessages={};e.stage=ok?'Packet reviewed':'Review pending'}
 else{
  e[id].approvalStatus=next
  if(id==='message'){
   e.approvedMessages??={}
   if(ok)e.approvedMessages[e.message.recipientId]={subject:e.message.subject,draft:e.message.draft,recipientId:e.message.recipientId,approvalStatus:'Approved'}
   else delete e.approvedMessages[e.message.recipientId]
  }
 }
 log('Review '+id,reason,[record('Attorney decision',id+' · '+next+' · '+reason)],next);done=next+' · Simulation only';break
 }
 case 'late':view.late=!view.late;done=view.late?'Overdue only':'Showing all tasks';break
 case 'complete':{
 let t=e.tasks.find(x=>x.id===id);t.status=t.status==='Open'?'Complete':'Open';if(e.stage==='Closed')e.stage='Review pending';log('Task '+t.status,t.description,[id]);break
 }
 case 'newTask':return modal('Add reminder',field('task','Description')+field('owner','Responsible owner',e.owner)+field('due','Due date',today(),'date')+select('source','Source',['Internal reminder','Court instruction (synthetic)'])+field('sourceRef','Reason or instruction reference')+btn('saveTask','Add task','primary'))
 case 'saveTask':{
 let task={id:e.id+'-T'+e.tasks.length,estateId:e.id,description:textField('task'),owner:textField('owner'),dueDate:validDate('due'),source:get('source'),status:'Open',reference:textField('sourceRef')}
 e.tasks.push(task);if(e.stage==='Closed')e.stage='Review pending';log('Reminder created',task,[task.id]);break
 }
 case 'closeEstate':requireThat(e.tasks.every(t=>t.status==='Complete')&&e.distribution.approvalStatus==='Approved'&&r.eligible,'Finish receipts and reviews first');e.stage='Closed';log('Receipts confirmed and estate closed',e.stage);break
 case 'status':return modal('Status packet',accounting()+`<p>${e.tasks.filter(overdue).length} overdue · ${r.blockers.length} open checks</p>`+small('confirmStatus','Mark reviewed and print','review'))
 case 'confirmStatus':e.elapsed=Math.round((Date.now()-Date.parse(e.opened))/1000);log('Status packet reviewed',e.elapsed+' seconds');drawer.close();render();return printView('Reviewed status packet',accounting()+'<p>'+e.elapsed+' seconds from opening · '+e.tasks.filter(overdue).length+' overdue</p>')
 case 'evaluate':s.tests=evaluate();log('AI evaluation',s.tests.filter(x=>x.pass).length+'/10',['DOC-03','DOC-04'],'Executed',null,'Evaluation harness');done='Evaluation recorded';break
 case 'event':return modal('Event details','<pre>'+esc(JSON.stringify(s.events.find(x=>x.id===id),null,2))+'</pre>')
 case 'filter':view.filter=get('filter');break
 case 'clear':view.filter='';break
 case 'exportEvents':return download(s.events,'audit')
 case 'exportData':return download(s.estates.map(x=>({id:x.id,pathway:x.pathway,assets:x.assets.map(({id,valueCents,classification,documentId})=>({id,valueCents,classification,documentId})),obligations:x.obligations.map(({id,amountCents,status})=>({id,amountCents,status})),tasks:x.tasks.map(({id,status,dueDate})=>({id,status,dueDate}))})),'sanitized')
 case 'routes':{
 $('#http').textContent='Checking…'
 let results=await Promise.all(routes.map(async url=>{try{let res=await fetch(url,{cache:'no-store'});return [url,res.status,res.ok&&(await res.text()).includes('src="/app.mjs"')?'Entry found':'Check failed']}catch{return [url,'—','Unavailable']}}))
 if($('#http'))$('#http').innerHTML=view.http='<p>'+new Date().toISOString()+'</p>'+table(['Route','HTTP','Result'],results)
 return
 }
 case 'slide':view.slide=Number(id);render();return scrollTo(0,0)
 case 'print':return window.print()
 default:return
 }
 drawer.close();save();render();notify(done)
}catch(err){if(drawer.open)$('#problem').textContent=err.message;else notify(err.message)}
}
go(location.pathname,false)

