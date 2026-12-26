
import {esc,link,icon,btn,table,panel,mast,directory,alertBox} from './ui.mjs'
import {roles,permissions,allowed} from './engine.mjs'
export const law=`<p>New York reference points for counsel · <a href="https://www.nysenate.gov/legislation/laws/EPT/4-1.1">Estates, Powers and Trusts Law (EPTL) 4-1.1 · intestacy</a> and <a href="https://www.nysenate.gov/legislation/laws/SCP/1802">Surrogate’s Court Procedure Act (SCPA) 1802 · claims</a>. Verify venue, entitlement, notices and timing with qualified counsel. No legal deadline is inferred.</p>`
const sections=items=>items.map(([title,body])=>panel(title,body)).join('')
const p=s=>'<p>'+s+'</p>'
const model=[[100,2,2000],[500,10,10000],[2000,40,40000],[5000,120,80000],[10000,250,150000]]
export function projection(adoption=100){
return model.map(row=>{
let [practices,enterprise,matters]=row.map(v=>Math.round(v*adoption/100))
let revenue=6000*practices+100000*enterprise+100*matters,cost=1200*practices+25000*enterprise+25*matters
return {practices,enterprise,matters,revenue,cost,profit:revenue-cost,margin:revenue?((revenue-cost)*100/revenue).toFixed(1)+'%':'—'}
})
}
const fmt=n=>n.toLocaleString('en-US')
const millions=n=>'$'+Number((n/1000000).toFixed(4))+'M'
const slides=[
['Problem','Keeping an estate ledger in sync','Projection · A paralegal reconciling 25 estates at 45 minutes each spends 18.75 hours a week. At $50 per hour that is $937.50. Every missing document adds another follow-up.'],
['Synthetic Bennett case','Two values for one home','The inventory lists $620,000 and an appraisal lists $650,000. Keep the first figure provisional. A $950,000 probate inventory is distinct from $125,000 in available cash.'],
['Solution','One record from petition to receipt','Verify the appointment, reconcile claims, prepare an accounting and draft an update. Changes feed every screen and invalidate stale reviews.'],
['Intelligence','Follow a fact back to its source','Local sentence ranking brings the appraisal and inventory together. Click each citation to inspect its excerpt. Questions outside supported evidence receive an insufficient-evidence response.'],
['Governance','The attorney owns the decision','No release without authority and complete checks. The proposed $775,000 is a preview. Conflicting evidence and a cash shortfall block approval even when payouts reconcile.'],
['Market','Start with New York probate teams','Small practices need repeatable reviews. Multi-office firms, institutional fiduciaries and trust administrators need consistent oversight and a record of decisions.'],
['Business model','Charge for the practice and its volume','Projection · $6,000 annually per practice, $100,000 per enterprise and $100 per completed estate above the included allowance. Measure packet time and retention before expanding.'],
['Expansion','Grow one jurisdiction at a time','Start with Manhattan counsel. Add state rule sets and court templates after local review. Separate regional storage and translation review precede each international launch.']
]
const pitch=[
['Investment thesis','A traceable record for every decision','Combine cited source excerpts, exact cents and supervised releases. A reviewer can challenge an amount, see what it changes and prevent a stale release.'],
['Customer economics','Reclaim reconciliation time','Projection · Moving 25 weekly reviews from 45 to 15 minutes at $50 per hour would save 12.5 hours or $625 per week. Validate with reviewed-packet timestamps in pilots.'],
['Distribution','Reach practices through education','Projection · Recruit the first 100 paying practices through attorney outreach, webinars, professional referrals and practice-management channels. No customer or partnership is assumed.'],
['Scale','A path to $100M · Projection','Projection · Year 5 combines $60M from practices, $25M from enterprise subscriptions and $15M from incremental completed matters. Explore the assumptions below.']
]
function deck(items,index=0){
let i=Math.max(0,Math.min(index,items.length-1))
return `${items.map(([name,title,text],j)=>`<section class="card slide" ${i===j?'':'hidden'}><div class="kicker">${j+1} / ${items.length} · ${name}</div><h2>${title}</h2><p>${text}</p></section>`).join('')}<div class="row">${btn('slide','Previous','',i-1,!i)}${btn('print','Print slides','small')}${btn('slide','Next '+icon('arrow'),'primary',i+1,i===items.length-1)}</div><br>`
}
function financial(view){
let scale=view.adoption??100,rows=projection(scale)
return sections([
['Pricing & costs · Projection',p('Practice subscription $500/month or $6,000/year. Enterprise subscription $100,000/year. Charge $100 for each completed matter beyond included allowances. Only incremental matters count toward usage revenue.')+p('Annual service costs assume $1,200 per practice for hosting, support and processing, $25,000 per enterprise for dedicated support, infrastructure and compliance operations, and $25 per incremental matter for document extraction, verification and storage. Gross profit excludes operating expenses.')],
['Five-year economics · Projection',`<label>Projection · Adoption ${scale}% of plan<input id="adoption" type="range" min="0" max="150" step="5" value="${scale}"></label>
<div class="chart" aria-label="Annual revenue projection">${rows.map((x,i)=>`<div><b>${millions(x.revenue)}</b><i style="height:${x.revenue/150000000*75}%"></i>Y${i+1}</div>`).join('')}</div>
${table(['Projection','Practices','Enterprise','Extra estates','Revenue','Cost','Gross profit','Margin'],rows.map((x,i)=>['Year '+(i+1),fmt(x.practices),fmt(x.enterprise),fmt(x.matters),...['revenue','cost','profit'].map(k=>'$'+fmt(x[k])),x.margin]))}
<p>Projection · Each row multiplies customer and matter counts by their respective annual prices and costs. Adoption scales all volumes and rounds to whole units. Year 5 at this setting produces ${millions(rows[4].revenue)} revenue less ${millions(rows[4].cost)} cost, yielding ${millions(rows[4].profit)} gross profit.</p>`],
['Distribution and risks',p('Start with probate practices, then multi-office firms, institutional fiduciaries and trust administrators. Prioritize successful first packets and repeat use. Monitor churn after estates close. Pair renewal reviews with new intake training.')+p('Enterprise security procurement may delay larger contracts. Run security validation before forecasting a close. Diversify referrals and direct education if channel integrations lag. Delay regional releases when translations or venue templates lack counsel sign-off.')+link('/launch','Read the acquisition plan','inline')],
['Expansion plan',table(['Region','Language / currency','Workflow and safeguards','Proposed storage'],[
['New York City','English · USD','State-specific review and attorney-led onboarding','US'],
['United States','English · USD','Local counsel verifies state rules, configurable court requirements, venue data and practice-management integrations','US'],
['England and Wales, UK','English · GBP','Grant of representation · UK GDPR review','UK'],
['Ontario, Canada','English and French · CAD','Provincial estate procedures and privacy review','Canada'],
['New South Wales, Australia','English · AUD','State probate procedures and privacy review','Australia']
])+p('Separate regional databases by tenant. Version jurisdiction-specific validation and translated templates locally. Require legal review of cross-border transfers before enabling any data movement.')]
])
}
const launch=()=>sections([
['Launch post',p('Every estate decision, traced to its evidence. Vestora helps probate teams reconcile assets, prepare court-ready drafts and keep beneficiaries informed through one shared estate record.')+p('Open our synthetic Manhattan estate and investigate a $30,000 valuation gap. Follow both sources, prepare a petition cover sheet and see why a balanced distribution still needs review. Explore the public demo with your team and identify the first handoff you would simplify.')],
['Practitioner outreach email',`<pre>Subject · A shorter weekly review for your probate team

Dear Counsel,

How much time does your team spend comparing the latest inventory against the file? In the Vestora demo, a paralegal can inspect conflicting valuations and give the reviewing attorney a cited status packet.

Would you join a short walkthrough using our synthetic Bennett matter? Bring a workflow question and leave client information out of the session.

Best,
Vestora team</pre>`],
['Channel copy',p('<b>LinkedIn</b> · When the appraisal and inventory disagree, which number reaches the ledger? Open Vestora’s Bennett demo and follow both citations to the review decision.')+p('<b>Webinar invitation</b> · Join a guided New York estate reconciliation. We’ll prepare a draft packet and explain why exact payouts still require a cash check. No client documents needed.')+p('<b>Referral newsletter</b> · Working with estate teams on asset statements? Share Vestora’s public sandbox to explore how a source-linked inventory can support a cleaner accounting handoff.')],
['First 100 paying practices · Projection',table(['Channel','Qualified leads','Pilot starts','Paid target','Owner'],[['Attorney outreach',400,80,40,'Practice lead'],['Educational webinars',250,50,25,'Education lead'],['Accountant and estate-planning referrals',200,40,20,'Referral lead'],['Practice-management channels',150,30,15,'Product lead']])+p('Projection · 1,000 qualified leads × 20% pilot conversion × 50% paid conversion = 100 practices. These are acquisition targets. No partnerships or traction are claimed.')],
['Pilot playbook · Projection',p('Week 1 · Practice lead qualifies matter volume, assigns attorney reviewers and schedules synthetic training. If pilot conversion falls below 20%, narrow the outreach list and test the valuation case first.')+p('Week 2 · Customer success configures a synthetic matter, verifies sources and times the first reviewed packet. Target 15 minutes per estate. If slower, inspect missing evidence and simplify onboarding.')+p('Week 4 · Sales reviews time saved, overdue work, discrepancies and citation coverage with counsel. Below 50% paid conversion, interview lost pilots and revise the value case.')+p('Day 90 · Customer success targets 90% practice retention. If lower, run renewal reviews, refresh staff training and check repeated packet use. Production pilots require security readiness first.')]
])
const entities=[
['Estate','Matter ID, pathway, venue, docket, death, appointment, authority, stage and owner'],
['Person','Estate-linked alias, role, relationship, consent, minority flag and basis points'],
['Asset','Category, cents, ownership, classification, verification, valuation date and source ID'],
['Obligation','Type, cents, decision status and evidence ID'],
['Document','Estate-scoped title, excerpt, type, version and source status'],
['Filing','Petition type, required documents, reviewer and readiness'],
['Task','Description, owner, entered date, source and completion status'],
['Message','Recipient ID, draft, milestone IDs and decision'],
['Distribution','Payouts, blockers and approval state'],
['AuditEvent','Time, actor, entity, action, before and after, evidence and outcome']
]
function data(can){
return sections([
['Synthetic lineage',p('The in-browser fixture generator creates six related matters with 18 beneficiaries, 30 assets, 18 obligations, 24 documents and 30 tasks. Names and records are fictional. Dates for reminders are relative to New York’s calendar at setup. No real consent is collected. Never enter client details or credentials.')+p('Will shares reference DOC-01. Bank and property figures trace to DOC-02 through DOC-04. DOC-05 lists deductions and DOC-06 describes missing authority. DOC-07 and DOC-08 are fictional practice policies. Edits create human decision references. The ledger recalculates from current records.')],
['Entity dictionary',table(['Entity','Stored fields'],entities)],
['Retention and deletion',p('The active estate, role, edits, test results and audit events reside in this browser under vestora:ny:v1. Expiry is checked on load seven days after initialization. If storage fails, state remains in memory until reload. Reset replaces the entire local demo. Delete downloaded files separately.')+p('Administrator export excludes names, free text, drafts and audit details. Production would require consent review, regional US tenant storage for New York, deletion workflows and independently verified retention controls.')+btn('exportData','Export sanitized JSON','primary','',!can('settings'))+' '+btn('reset','Reset demo')+' '+link('/demo-admin','Enter as administrator','inline')]
])
}
function security(){
return sections([
['Role simulation',table(['Capability',...roles],Object.entries({read:'Matter records',prepare:'Prepare packets and drafts',inventory:'Edit inventory',propose:'Propose payouts',task:'Manage tasks',review:'Approve sensitive actions',audit:'Inspect log and evaluate',settings:'Export sanitized data'}).map(([key,label])=>[label,...roles.map(role=>allowed(role,key)?'Yes':'—')]))+p('The Beneficiary view lets visitors switch between synthetic beneficiary identities in the active matter, strictly scoping visible progress and approved communications to the selected recipient. Paralegals can also add the fixed sample vehicle. All visitors may switch roles and reset fixtures. Admin demo and audit links enable review access for public testing.')],
['Human decisions',p('An attorney confirms classifications, authority, filing readiness, recipient release, accounting and distribution. Reasons accompany approvals and rejections. Changes can reopen decisions. No court, bank or messaging transport is connected.')],
['Actual controls and limits',p('Action permissions and scoped document filtering run locally. Imported instructions have no execution channel. Analysis uses a constrained query vocabulary, filters instruction-like text, checks source membership, and returns bounded extracts or insufficient evidence. User text is length checked and escaped. Monetary operations use integer cents.')+p('Demo roles, local logs, privacy filters and checkboxes simulate oversight. Browser data can be inspected or altered. Recipient name filtering cannot detect every disclosure. Attorney review is essential. There is no production authentication, tamper-proof logging or certification.')],
['Before production',p('Require identity verification, MFA, server-side authorization, tenant isolation, encryption in transit and at rest, key rotation, immutable audit retention, backups, data loss prevention and independent security assessment. Validate jurisdictional templates and release policy with counsel.')]
])
}
const diagram=()=>`<div class="flow">${['Interface','Role validation','Estate engine','Scoped retrieval','Financial verification','Human approval','Audit & storage'].map(t=>'<span>'+t+'</span>').join(icon('arrow'))}</div>`
function architecture(){return diagram()+sections([
['Static application boundary',p('index.html loads browser modules through absolute paths. Vercel rewrites deep links to the entry point. app.mjs handles history, dialogs, permissions, review transitions and local storage. ui.mjs and pages.mjs render shared components and public materials. engine.mjs owns the synthetic fixtures and pure calculations.')],
['Bounded components',table(['Component','Inputs & permitted operations','Output'],[
['Evidence analyst','Active estate and permitted excerpts. Normalized token overlap, type and source matches, sentence ranking and numeric comparison.','Read-only summary, source IDs, gaps and discrepancies. Five excerpts and 180 words maximum.'],
['Workflow coordinator','Filing checklist and open tasks. Compare entered dates to the New York calendar.','Recommendations with owner, evidence and known dates only.'],
['Communication drafter','One selected recipient, petition milestone and recorded authority.','Editable template, milestone IDs and mandatory review.'],
['Distribution reviewer','Probate assets, obligations and share basis points. BigInt products with largest remainders.','Payouts, difference, blockers and review eligibility. No payment permission.']
])],
['Failure boundaries',p('Without evidence, decline the question. Invalid allocations suppress payouts. Reviews block release on disputes, provisional values and insufficient cash. Storage errors switch to memory. Document text never invokes commands. No remote model is used.')+p('Future integrations could use a server gateway for document OCR, secure tenant storage and practice management. Deploy only after authorization, regional validation, timeout handling and audit controls.')]
])}
function manual(){
return sections([
['Operator quick start',p('Open User Demo to select Bennett as Paralegal. Check readiness in Estates. Verify venue, the will and interested parties. Generate a summary and inspect DOC-03 and DOC-04. Draft a petition and confirm only synthetic items you have reviewed. Record reminders in Timeline.')+p('Choose Attorney to verify the appointment with a date and synthetic reference. Confirm any minor protections. Review the residence in Assets, select the verified value and enter a reason. Executor edits remain provisional. Verify available cash only after simulated liquidation. Changes reopen prior reviews.')+p('Prepare and approve the filing after reconciling the ledger. Calculate proposed shares, review the accounting, then review distribution. Draft and save a beneficiary update before attorney approval. Complete the receipt and remaining tasks to close the estate. External actions are simulated.')],
['Review and measurement',p('Use Status packet in Overview to inspect current accounting. Attorney confirmation records elapsed seconds from first opening to review, including idle time. Print to PDF from the browser. Monitor overdue tasks and unresolved checks in Overview, payout differences in Distribution, and source coverage in the evidence analysis event.')+p('Projection · A weekly reduction from 45 to 15 minutes across 25 estates at $50/hour would save 12.5 hours or $625. These assumptions are separate from the local elapsed-time measurement.')],
['Testing and recovery',p('Use Features for isolated actions. User Demo selects Paralegal and Admin Demo selects Administrator. Change to Attorney for approval decisions. Run AI evaluation for ten fresh-fixture assertions. Audit provides per-case results, event details and same-origin route checks. Reset demo restores all fixtures, including the $950,000 starting inventory. Clearing site storage has the same effect. There is no remote backup.')+p('If a control is disabled, check the role and outstanding prerequisites. On an invalid share or date, correct the field and retry. If storage is unavailable, print required drafts before closing the tab.')],
['Legal scope',p('Administrative drafts require qualified New York review. The estate pathway distinguishes testate probate and Letters Testamentary from intestate administration and Letters of Administration. No legal entitlement, filing acceptance, tax rate or payment authority is determined here.')+law]
])
}
export function publicPage(path,view,s,can){
let pages={
'/presentation':['Presentation','Vestora in eight slides',()=>deck(slides,view.slide)+link('/pitchdeck','Explore the financial model '+icon('arrow'),'button')],
'/pitchdeck':['Business plan · Projection','The path to $100M',()=>deck(pitch,view.slide)+financial(view)],
'/launch':['Launch kit','Every estate decision, traced to its evidence.',launch],
'/data':['Data governance','Inside the estate record',()=>data(can)],
'/security':['Responsible use','Permissions & safeguards',security],
'/architecture':['System design','How Vestora works',architecture],
'/documentation':['Operator manual','Using Vestora',manual],
'/prompt':['Project record','Original master prompt',()=>panel('MASTER_PROMPT.md','<pre id="prompt">The original file is unavailable in this build. No substitute prompt has been generated.</pre>')],
'/builder':['Public project dossier','Vestora',()=>sections([
['AI Probate & Estate Administration Platform',p('Built for a Manhattan probate paralegal coordinating court preparation, financial review and beneficiary updates. Registered builder · Codex + Antigravity CLI Custom Orchestrator.')+`<div class="cluster" style="margin:14px 0"><a class="button primary" href="https://vestora-estate-ai.vercel.app" target="_blank" rel="noopener">Live Production App</a><a class="button" href="https://github.com/mrhydrozen/vestora-estate-ai" target="_blank" rel="noopener">Public GitHub Repository</a></div>`+diagram()+link('/architecture','Architecture details','inline')],
['Implementation evidence',p('Inspect the public modules for deterministic seed generation, BigInt integer-cent allocation, liquidity breakdown, local extractive NLP with synonym normalization and evidence-confidence scoring, multi-asset discrepancy detection, recipient-scoped beneficiary portal, approval gates, audit events and printable drafts.')+['engine.mjs','app.mjs','ui.mjs','pages.mjs','court.mjs','style.css','vercel.json'].map(x=>link('/'+x,x,'button small')).join(' ')],
['Reproduce verification',p('Reset demo. Follow F1 through F8 below. Admin Demo runs independent fixtures, including isolation, unsupported questions and exact reconciliation. Open Audit for observed results and HTTP checks. Results are generated in this browser.')+link('/demo-admin','Run evaluation in Admin Demo','inline')],
['Limitations',p('Synthetic data only. The application uses local extractive analysis and deterministic templates. It has no remote model, court integration, bank transfer mechanism, production identity service or shared database. All legal decisions require qualified review.')]
])+directory(true)]
}
let [k,h,body]=pages[path]
return mast(k,h)+`<div class="prose">${body()}</div>`
}

