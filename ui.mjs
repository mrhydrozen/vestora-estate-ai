
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const claims=[
['Estate readiness review','estates','Check readiness','Missing-authority warning, outstanding evidence and recommended next steps.'],
['Evidence-backed estate summary','intelligence','Generate summary','Estate-specific summary, clickable document citations and a valuation discrepancy.'],
['Asset inventory reconciliation','assets','Add sample asset','A $15,000 vehicle added and the probate total immediately recalculated.'],
['Court filing preparation','filings','Prepare filing packet','Populated draft petition cover sheet, supporting document checklist and missing-item warnings.'],
['Beneficiary communication','communications','Draft update','Personalized beneficiary message, estate progress and editable approval workflow.'],
['Inheritance distribution simulator','distribution','Calculate distribution','Net distributable balance, individual payouts, reconciliation and approval safeguards.'],
['Deadline monitoring','timeline','Show overdue','Overdue tasks, due dates, responsible parties and completion controls.'],
['Governance and audit trail','admin','Run AI evaluation','Individual evaluation results, aggregate score and timestamped audit event.']
].map(([title,key,action,result],i)=>({title,key,action,result,path:i===7?'/demo-admin':'/app/'+key,num:'F'+(i+1)}))
export const nav=[['Features','/features'],['User Demo','/demo-user'],['Admin Demo','/demo-admin'],['Documentation','/documentation']]
export const foot=[['Data','/data'],['Security','/security'],['Architecture','/architecture'],['Audit','/audit'],['Presentation','/presentation'],['Pitch deck','/pitchdeck'],['Launch','/launch'],['Builder','/builder'],['Prompt','/prompt'],['Admin','/admin']]
export const routes=[...new Set(['/','/app',...nav.concat(foot).map(x=>x[1]),...claims.map(c=>c.path)])]
const icons={
arrow:'M4 12h16m-6-6 6 6-6 6',up:'M5 19 19 5M6 5h13v13',chev:'m9 6 6 6-6 6',down:'m6 9 6 6 6-6',menu:'M3 6h18M3 12h18M3 18h18',
estates:'M2 20V5h7l2 3h11v12zM2 11h20',intelligence:'M10 3Q10 12 2 12Q10 12 10 21Q10 12 18 12Q10 12 10 3ZM19 2v6m-3-3h6',
assets:'M2 8 12 2l10 6zM5 11v7m5-7v7m4-7v7m5-7v7M2 21h20',
filings:'M5 2h10l5 5v15H5zM14 2v6h6M9 12h7m-7 4h7',
communications:'M2 5h20v14H2zM2 5l10 8L22 5',
distribution:'M12 3v18M6 21h12M3 7l18-2M5 7l-4 9q4 4 8 0L5 7M19 6l-4 9q4 4 8 0l-4-9',
timeline:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4M8 15h2m4 0h2',
admin:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6',
overview:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
warn:'M12 3 1 21h22zM12 10v4m0 3v.2',check:'M4 13l5 5L20 6',close:'M5 5l14 14M19 5 5 19',
person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 1 1 16 0',
wallet:'M21 9V6H4a2 2 0 0 1 0-4h14v4M2 4v16h19v-5M22 10h-6v5h6z',
layers:'m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
book:'M12 6q-5-3-10-2v15q5-1 10 2 5-3 10-2V4q-5-1-10 2v15',
}
export const icon=k=>`<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]||icons.arrow}"/></svg>`
export const link=(path,title,cls='')=>`<a href="${path}" class="${cls}">${title}</a>`
export const btn=(a,label,cls='',id='',disabled=false)=>`<button type="button" class="${cls}" data-act="${a}" data-id="${esc(id)}" ${disabled?'disabled title="Unavailable in this role or review state"':''}>${label}</button>`
export const table=(headers,rows)=>`<div class="scroll"><table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
export const panel=(title,body,extra='')=>`<section class="card"><div class="row"><h2>${title}</h2>${extra}</div>${body}</section>`
export const badge=(text,warn=false)=>`<span class="badge ${warn?'amber':''}">${text}</span>`
export const alertBox=(s,w=true)=>`<div class="alert ${w?'warning':''}">${icon(w?'warn':'check')}<div>${s}</div></div>`
export const mast=(k,h,sub='',action='')=>`<div class="mast"><div><div class="kicker">${k}</div><h1>${h}</h1>${sub?`<p>${sub}</p>`:''}</div>${action}</div>`
export const brand=link('/','<img width="39" height="39" src="/mark.svg" alt="">Vestora','brand')
export const directory=(full=false)=>`<div class="directory ${full?'full':''}">${claims.map(c=>link(c.path,`<div class="row"><span class="medal">${icon(c.key)}</span>${icon('up')}</div><h3>${c.num}. ${c.title}</h3>${full?`<p>| Where: ${c.path} | Do: Click "${c.action}"${c.num==='F1'?' on the Bennett estate':''} | See: ${c.result}</p>`:''}`,'card')).join('')}</div>`

