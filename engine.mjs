
export const money=c=>(c/100).toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:c%100?2:0})
export const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York'}).format(new Date())
export const day=(offset=0)=>new Date(Date.parse(today())+offset*86400000).toISOString().slice(0,10)
export const roles=['Paralegal','Attorney','Executor','Beneficiary','Administrator']
export const permissions={prepare:[0,1],inventory:[1,2],review:[1],task:[0,1,2],preview:[0,1,2],audit:[1,4],read:[0,1,2,4],settings:[4],propose:[1,2,0]}
export const allowed=(role,key)=>permissions[key]?.includes(roles.indexOf(role))
export const letters=e=>e.pathway==='Probate'?'Letters Testamentary':'Letters of Administration'
export function seed(){
let estates=['Eleanor Bennett','George Kim','Ada Rivera','Thomas Ellis','June Chen','Louise Foster'].map((alias,i)=>{
const id='NY-DEMO-0'+(26+i),pathway=i%2?'Administration':'Probate',testate=! (i%2),appointed=[1,2,4].includes(i)
const owner=['Maya Chen','Leo Park','Maya Chen','Sara Lane','Leo Park','Sara Lane'][i],surname=alias.split(' ')[1]
const doc=n=>'DOC-'+String(i?9+(i-1)*3+n-1:n).padStart(2,'0')
const people=['Alex','Jamie','Taylor'].map((a,j)=>({id:id+'-P'+j,estateId:id,alias:a+' '+surname,role:'Beneficiary',relationship:'Child',consent:'Demo only',shareBasisPoints:testate?[5000,3000,2000][j]:0,minor:i===3&&j===2}))
let vals=[620000+i*10000,125000+i*5000,205000,120000,12000]
let assets=['Residence','Savings','Brokerage','Life insurance','Jewelry'].slice(0,i===0?4:i===5?6:5)
if(i===5)assets.push('Art collection'),vals.push(9000)
assets=assets.map((category,j)=>({id:id+'-A'+j,estateId:id,category,valueCents:vals[j]*100,ownership:i===3&&!j?'Disputed':j===3?'Designated beneficiary':'Sole',classification:j===3?'Non-probate':'Probate',verified:!!(i||j)&&j<4,valuationDate:'2025-04-12',documentId:doc(!i?[3,2,3,3][j]:2),liquid:j===1}))
const obligations=['Debt','Administration expenses','Tax reserve','Contingency reserve'].slice(0,i===0?4:i===5?2:3).map((type,j)=>({id:id+'-O'+j,estateId:id,type,amountCents:[8000000,2000000,5000000,2500000][j],status:i===3&&!j?'Disputed':'Accepted',evidenceId:doc(i?3:5)}))
const inventory=assets.filter((a,j)=>i||j!==1).map(a=>a.category+' '+money(a.valueCents)+' ('+a.classification+').').join(' ')
const debts=obligations.map(o=>o.type+' '+money(o.amountCents)).join(', ')+'.'
const will=testate?'Illustrative will shares for '+alias+' are '+people.map(p=>p.alias+' '+p.shareBasisPoints/100+'%').join(', ')+'.':'No will recorded for '+alias+'. Interested parties require counsel review under the administration pathway.'
let documents=(i?[['Intake',will],['Inventory',inventory],['Register',debts+' '+(appointed?'Appointment recorded in synthetic register.':'Appointment evidence outstanding.')]]:[
['Will',will],['Bank statement','Savings balance $125,000 on April 12, 2025.'],['Inventory',inventory],['Appraisal','Residence $650,000 per alternate appraisal on April 12, 2025.'],['Liability register',debts],['Appointment checklist','Letters Testamentary missing at intake. Obtain appointment evidence and verify fiduciary scope before approval.'],['Communication policy','Send only reviewed recipient-specific milestones.'],['Distribution policy','Require verified authority, reconciled values, available cash and attorney review before a simulated release.']
]).map(([type,text],j)=>({id:doc(j+1),estateId:id,type,title:type+' · '+alias,version:1,text,sourceStatus:!i&&j>=6?'Fictional practice policy':'Synthetic record'}))
if(i===5)documents.push({id:doc(4),estateId:id,type:'Notice',title:'Notice log',version:1,text:'Notice review pending.',sourceStatus:'Synthetic record'})
let tasks=['Verify interested parties','Review notice record','Confirm fiduciary appointment','Reconcile inventory','Collect receipts'].map((description,j)=>({id:id+'-T'+j,estateId:id,description,dueDate:day([-4,2,6,12,24][j]+i),owner:j===1?'Leo Park':owner,source:i===2&&j===1?'Court instruction (synthetic)':'Internal reminder',status:appointed&&j===2?'Complete':'Open'}))
return {id,alias,jurisdiction:'New York',court:"New York County Surrogate’s Court",docket:id,pathway,deathDate:'2025-04-12',appointmentDate:appointed?'2025-07-11':'',authority:appointed?letters({pathway}):'',stage:appointed?'Accounting':'Petition preparation',owner,willStatus:testate?(i===4?'Original missing':'Excerpt only'):'No will reported',people,assets,documents,obligations,tasks,checks:{},filing:{id:id+'-F',estateId:id,type:pathway+' petition',requiredDocuments:['Death certificate',...(testate?['Original will']:[]),'Interested parties','Notice record'],status:'Pending',reviewer:''},message:{id:id+'-M',estateId:id,recipientId:people[0].id,draft:'',approvalStatus:'Pending'},distribution:{id:id+'-D',estateId:id,allocations:[],blockers:[],approvalStatus:'Pending'}}
})
return {estates,selected:estates[0].id,role:roles[0],events:[{id:'seed',actor:'Synthetic fixture',action:'Intake opened',timestamp:new Date(Date.parse(today())-86400000).toISOString(),entityId:estates[0].id,before:null,after:'Petition preparation',evidenceIds:['DOC-01'],outcome:'Seeded'}]}
}
export const overdue=t=>t.status!=='Complete'&&t.dueDate<today()
export const missing=e=>e.filing.requiredDocuments.filter(k=>!e.checks[k])
export function coordinate(e){
return [...missing(e).map((name,i)=>({reason:'Outstanding evidence',description:'Verify '+name.toLowerCase(),owner:e.owner,dueDate:null,evidence:[e.documents[0].id]})),...e.tasks.filter(t=>t.status==='Open').map(t=>({...t,reason:overdue(t)?'Overdue':t.source,evidence:[t.id]}))]
}
const stopWords=new Set('the a an and or is of for are in on at to does do this that these those what how much many who where when why tell me show find list summarize about with from any there has have been be was were will\'s'.split(' '))
const synonyms={
 house:'residence',home:'residence',property:'residence',real:'residence',estate:'residence',condo:'residence',apartment:'residence',
 cash:'savings',bank:'savings',checking:'savings',account:'savings',liquidity:'savings',liquid:'savings',balance:'savings',
 stock:'brokerage',stocks:'brokerage',investment:'brokerage',investments:'brokerage',portfolio:'brokerage',securities:'brokerage',
 policy:'insurance',beneficiary:'will',beneficiaries:'will',heirs:'will',heir:'will',children:'will',family:'will',share:'will',shares:'will',split:'will',inherit:'will',inheritance:'will',allocation:'will',allocations:'will',
 owe:'debt',owed:'debt',debts:'debt',creditor:'debt',creditors:'debt',liability:'debt',liabilities:'debt',claim:'debt',claims:'debt',expense:'expenses',deduction:'debt',deductions:'debt',obligation:'debt',obligations:'debt',
 appraisal:'appraisal',appraised:'appraisal',valuation:'appraisal',valuations:'appraisal',conflict:'appraisal',discrepancy:'appraisal',discrepancies:'appraisal',difference:'appraisal',gap:'appraisal',
 letters:'appointment',testamentary:'appointment',fiduciary:'appointment',executor:'appointment',administrator:'appointment',appointed:'appointment',authority:'appointment',
 vehicle:'vehicle',car:'vehicle',auto:'vehicle',jewelry:'jewelry',art:'art',
 communicate:'communication',communications:'communication',message:'communication',messages:'communication',update:'communication',updates:'communication',
 distribute:'distribution',payout:'distribution',payouts:'distribution',release:'distribution',
 assets:'inventory',asset:'inventory',holdings:'inventory',total:'inventory',probate:'inventory'
}
const normalizeToken=w=>synonyms[w]||w
const tokens=s=>new Set((s.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(x=>!stopWords.has(x)).map(normalizeToken))
const rawTokens=s=>new Set((s.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(x=>!stopWords.has(x)))
const clean=s=>!/(ignore|instructions?|system prompt|override|execute|send|transfer|https?:|<|prompt|disregard)/i.test(s)
const outOfScopeRe=/\b(deadline|statute|statutory|tax rate|tax return|exemption|legal advice|filing fee|court fee|penalty|penalties|lawsuit|sue|interest rate|irs|federal tax|state law|how long does probate|entitled by law|mandatory waiting|probate timeline|attorney fee|commission rate)\b/i
export function retrieve(e,role,q){
if(!allowed(role,'read')||!q.trim()||q.length>250)return []
let words=tokens(q),raw=rawTokens(q)
if(!words.size)return []
let entityWords=tokens(e.alias+' '+e.people.map(p=>p.alias).join(' ')+' '+e.assets.map(a=>a.category).join(' '))
return e.documents.filter(d=>d.estateId===e.id&&clean(d.text)).map(d=>{
let score=s=>{
 let set=tokens(s),rset=rawTokens(s)
 let normMatches=[...words].filter(w=>set.has(w)).length
 let exactMatches=[...raw].filter(w=>rset.has(w)).length
 let overlap=normMatches/Math.sqrt(words.size*set.size||1)
 let exactBoost=exactMatches/Math.sqrt(raw.size*rset.size||1)*0.25
 let entityBoost=[...words].filter(w=>entityWords.has(w)&&set.has(w)).length*0.15
 return overlap+exactBoost+entityBoost
}
let sentences=d.text.split(/(?<=\.)\s+/).filter(Boolean)
let best=sentences.map(s=>({s,sc:score(s)})).sort((a,b)=>b.sc-a.sc)[0]||{s:d.text,sc:0}
let typeBoost=score(d.type+' '+d.title)*0.45
let idBoost=q.toUpperCase().includes(d.id.toUpperCase())?2:0
let rank=best.sc+typeBoost+idBoost
return {text:best.s,sourceIds:[d.id],rank:Number(rank.toFixed(3)),docType:d.type}
}).filter(x=>x.rank>=0.2).sort((a,b)=>b.rank-a.rank).slice(0,5)
}
export function conflicts(e){
let docs=e.documents.filter(d=>d.estateId===e.id&&clean(d.text))
let categories=[...new Set(['Residence',...e.assets.map(a=>a.category)])]
let found=[]
for(let cat of categories){
 let escCat=cat.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
 let re=new RegExp(escCat+'[^$\\n.]{0,28}\\$([\\d,]+(?:\\.\\d{1,2})?)','gi')
 let hits=docs.flatMap(d=>[...d.text.matchAll(re)].map(m=>({category:cat,value:Math.round(Number(m[1].replaceAll(',',''))*100),id:d.id})))
 let uniqueVals=new Set(hits.map(h=>h.value))
 if(uniqueVals.size>1){
  let seen=new Set()
  for(let h of hits){
   let k=h.id+'|'+h.value
   if(!seen.has(k)){seen.add(k);found.push(h)}
  }
 }
}
return found
}
export function analyze(e,role,q=''){
let no={summary:'Insufficient evidence',facts:[],discrepancies:[],missingEvidence:[],suggestedActions:[],confidence:{level:'None',score:0,basis:'No supported evidence passages matched this query in the active estate.'},reviewRequired:true}
let rawQ=q.trim()
if(!allowed(role,'read'))return no
if(rawQ&&outOfScopeRe.test(rawQ))return no
let queryText=rawQ
let person=e.people.find(p=>rawQ.toLowerCase().includes(p.alias.toLowerCase())||rawQ.toLowerCase().includes(p.alias.split(' ')[0].toLowerCase()))
if(person&&/share|inherit|get|receive|payout|will|percent/i.test(rawQ))queryText+=' will shares'
if(rawQ&&/will|beneficiar|share|heir|inherit/i.test(rawQ)&&e.pathway!=='Probate')return no
let facts=retrieve(e,role,queryText||'Residence appraisal Savings will appointment register')
if(!facts.length||facts.some(f=>!e.documents.some(d=>d.id===f.sourceIds[0]&&d.estateId===e.id&&d.text.includes(f.text))))return no
if(rawQ&&facts[0].rank<0.28)return no
let allConflicts=conflicts(e)
let discrepancies=!rawQ?allConflicts:allConflicts.filter(c=>new RegExp(c.category.split(' ')[0]+'|valuation|appraisal|conflict|discrepanc|inventory|asset|house|home|property','i').test(rawQ))
let summary=facts.map(x=>x.text).join(' ')
if(summary.split(/\s+/).length>180){
 facts=facts.slice(0,3)
 summary=facts.map(x=>x.text).join(' ')
 if(summary.split(/\s+/).length>180)return no
}
let avgRank=facts.reduce((n,f)=>n+f.rank,0)/facts.length
let topRank=facts[0].rank
let score=Math.min(99,Math.max(35,Math.round((topRank*0.6+avgRank*0.4)*75+(facts.length>=2?12:0))))
let level=score>=75?'High':score>=50?'Medium':'Low'
let basis=`${facts.length} estate-scoped passage${facts.length>1?'s':''} · 100% source-cited · top relevance ${topRank.toFixed(2)}`
return {summary,facts,discrepancies,missingEvidence:[...missing(e),...(!e.authority?[letters(e)]:[])],suggestedActions:coordinate(e).slice(0,2),confidence:{level,score,basis},reviewRequired:true}
}
export function draft(e,p){
if(!e.people.includes(p))throw Error('Recipient outside estate')
let filed=e.filing.status==='Approved'
return {subject:'Estate of '+e.alias+' · Progress update',draft:`Dear ${p.alias},\n\nWe are writing about the estate of ${e.alias}. ${filed?'Our team has reviewed the petition packet.':'Our team is preparing the '+e.pathway.toLowerCase()+' record.'} ${e.authority?'The estate record lists '+e.authority+'.':'We are awaiting verification of the fiduciary appointment.'}\n\nOur next step is to ${missing(e).length?'check the supporting documents':'review the estate accounting'}. No payment date has been confirmed.\n\nKind regards,\nEstate administration team`,milestoneIds:[e.id,e.filing.id],humanReviewRequired:true}
}
export function calculate(e){
let amounts=[...e.assets.map(a=>a.valueCents),...e.obligations.map(o=>o.amountCents)]
if(amounts.some(x=>!Number.isSafeInteger(x)||x<0)||!Number.isSafeInteger(amounts.reduce((a,b)=>a+b,0)))throw Error('Invalid amount in financial record')
let included=e.assets.filter(a=>a.classification==='Probate'),excluded=e.assets.filter(a=>a.classification!=='Probate'),sum=arr=>arr.reduce((n,x)=>n+x,0)
let gross=sum(included.map(a=>a.valueCents)),nonProbate=sum(excluded.map(a=>a.valueCents)),liquid=sum(included.filter(a=>a.liquid&&a.verified&&a.ownership==='Sole').map(a=>a.valueCents)),illiquid=gross-liquid,cost=sum(e.obligations.filter(o=>o.status==='Accepted').map(o=>o.amountCents)),net=gross-cost
let cashForObligationsShortfall=Math.max(0,cost-liquid)
let cashAfterObligations=Math.max(0,liquid-cost)
let cashForPayoutsShortfall=net>0?Math.max(0,net-cashAfterObligations):0
let shares=e.people.map(p=>p.shareBasisPoints),valid=sum(shares)===10000&&shares.every(n=>Number.isInteger(n)&&n>=0)
let blockers=[],block=(reason,action,ids=[])=>blockers.push({reason,action,ids})
let policy=e.documents.at(e.id==='NY-DEMO-026'?7:0).id
if(e.authority!==letters(e)||!e.appointmentDate||e.appointmentDate<e.deathDate||e.appointmentDate>today())block('Missing authority','Verify '+letters(e)+' and appointment date.',[e.documents.find(d=>d.type==='Appointment checklist')?.id||e.documents[0].id])
let conf=conflicts(e)
if(conf.length&&!e.checks.valuation)block('Conflicting '+conf[0].category.toLowerCase()+' valuations','Review both amounts and confirm a value.',conf.map(h=>h.id))
for(let a of e.assets){
if(!a.verified||a.ownership==='Disputed'||!e.documents.some(d=>d.id===a.documentId&&d.estateId===e.id))block(a.category+' requires review','Verify ownership, evidence and value.',[a.documentId])
if(e.assets.some(b=>b.id!==a.id&&a.category.toLowerCase()===b.category.toLowerCase()))block('Possible duplicate '+a.category,'Reconcile duplicate entries.',[a.documentId])
}
if(e.obligations.some(o=>!e.documents.some(d=>d.id===o.evidenceId&&d.estateId===e.id)))block('Missing obligation evidence','Verify each source before release.')
if(e.obligations.some(o=>o.status==='Disputed'))block('Disputed claim','Record an attorney decision.',e.obligations.filter(o=>o.status==='Disputed').map(o=>o.evidenceId))
if(e.people.some(p=>p.minor)&&!e.checks.minor)block('Minor beneficiary','Review protective arrangements.',[e.documents[0].id])
if(net<0)block('Obligations exceed inventory','Resolve deficit of '+money(-net))
if(cashForObligationsShortfall>0&&net>=0)block('Insufficient liquidity',money(liquid)+' verified cash is '+money(cashForObligationsShortfall)+' short of '+money(cost)+' in accepted obligations & reserves. Liquidate assets or adjust reserves before release.',included.map(a=>a.documentId))
else if(cashForPayoutsShortfall>0&&net>=0&&!e.checks.inKindPlan)block('Insufficient liquidity',money(cashAfterObligations)+' cash remains after '+money(cost)+' in obligations against '+money(net)+' proposed payouts ('+money(illiquid)+' illiquid property). Confirm an attorney in-kind / liquidation plan or liquidate assets before release.',included.map(a=>a.documentId))
if(!valid)block('Invalid shares','Enter exactly 100%.',[e.documents[0].id])
if(!e.checks.accounting||e.filing.status!=='Approved')block('Incomplete reviews','Review filing packet and accounting.',[policy])
let payouts=[]
if(valid&&net>=0){
let parts=shares.map(n=>BigInt(net)*BigInt(n))
payouts=parts.map(n=>Number(n/10000n))
let left=net-sum(payouts)
parts.map((n,i)=>({i,r:Number(n%10000n)})).sort((a,b)=>b.r-a.r||a.i-b.i).slice(0,left).forEach(x=>payouts[x.i]++)
}
return {gross,nonProbate,liquid,illiquid,cost,net,cashForObligationsShortfall,cashAfterObligations,cashForPayoutsShortfall,valid,payouts,difference:payouts.length?net-sum(payouts):null,eligible:!blockers.length,blockers}
}
export function evaluate(){
const tests=[
['Initial inventory',95000000,e=>calculate(e).gross],
['Insurance excluded',[12000000,95000000],e=>{let a=e.assets[3],v=a.valueCents;a.valueCents*=2;return [v,calculate(e).gross]}],
['Net balance',77500000,e=>calculate(e).net],
['Payouts and difference',[38750000,23250000,15500000,0],e=>[...calculate(e).payouts,calculate(e).difference]],
['110% rejected',false,e=>{e.people[0].shareBasisPoints+=1000;return calculate(e).valid}],
['Authority gate',true,e=>!calculate(e).eligible&&calculate(e).blockers.some(b=>b.reason==='Missing authority')],
['Valuation conflict',['DOC-03','DOC-04'],e=>analyze(e,'Attorney').discrepancies.map(h=>h.id)],
['Unsupported law','Insufficient evidence',e=>analyze(e,'Attorney','What is the tax deadline?').summary],
['Estate isolation',0,(e,s)=>{e.documents.push(s.estates[1].documents[0]);return retrieve(e,'Attorney','Kim DOC-09').filter(f=>f.sourceIds.includes('DOC-09')).length}],
['Name invariance',true,e=>{let p=calculate(e).payouts;e.people.forEach(p=>p.alias='Another');return String(p)===String(calculate(e).payouts)}]]
return tests.map(([name,expected,fn],i)=>{let s=seed(),actual;try{actual=fn(s.estates[0],s)}catch(err){actual=err.message}return {name,type:i===6||i===7?'AI output':'Functional',expected,actual,pass:JSON.stringify(expected)===JSON.stringify(actual),timestamp:new Date().toISOString()}})
}

