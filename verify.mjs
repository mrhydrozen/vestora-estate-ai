
import {createServer} from 'node:http'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {seed,calculate,evaluate,analyze,day,overdue,draft} from './engine.mjs'
import {projection} from './pages.mjs'
import {routes,claims} from './ui.mjs'
let s=seed(),e=s.estates[0]
assert.deepEqual(['people','assets','obligations','documents','tasks'].map(k=>s.estates.flatMap(x=>x[k]).length),[18,30,18,24,30])
assert.equal(s.estates.length,6)
assert.ok(evaluate().every(t=>t.pass))
assert.deepEqual(projection().map(x=>x.revenue),[1e6,5e6,20e6,50e6,100e6])
assert.equal(projection()[4].cost,22e6)
assert.equal(projection()[4].profit,78e6)
assert.ok(overdue({dueDate:day(-1),status:'Open'}))
assert.ok(!overdue({dueDate:day(0),status:'Open'}))
assert.ok(!draft(e,e.people[0]).draft.includes('Jamie'))
assert.equal(analyze(e,'Beneficiary').facts.length,0)
for(let cents=0;cents<501;cents++){
 e.assets[0].valueCents=62000000+cents
 let r=calculate(e)
 assert.equal(r.difference,0)
 assert.equal(r.payouts.reduce((a,b)=>a+b,0),r.net)
}
console.log('PASS seed, 10 evaluations, projection, calendar, recipient scope, 501 cent scenarios')
if(!process.argv.includes('--browser'))process.exit()
let server=createServer((req,res)=>{
 let url=req.url.split('?')[0],file=/^\/[\w.-]+$/.test(url)&&existsSync('.'+url)?'.'+url:'index.html'
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Type',({'mjs':'text/javascript','css':'text/css','svg':'image/svg+xml','json':'application/json'})[file.split('.').pop()]||'text/html')
 res.end(readFileSync(file))
})
await new Promise(r=>server.listen(4189,'127.0.0.1',r))
const base='http://127.0.0.1:4189'
const {webSocketDebuggerUrl}=await (await fetch('http://127.0.0.1:9438/json/new?'+base,{method:'PUT'})).json()
const ws=new WebSocket(webSocketDebuggerUrl)
await new Promise(r=>ws.onopen=r)
let n=0,requests={},errors=[]
ws.onmessage=msg=>{let a=JSON.parse(msg.data);if(a.id)requests[a.id](a.result);if(a.method==='Runtime.exceptionThrown'){errors.push(a.params.exceptionDetails.exception?.description);console.log(errors.at(-1))}}
const send=(method,params={})=>new Promise(r=>{requests[++n]=r;ws.send(JSON.stringify({id:n,method,params}))})
async function run(expression){
 let r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})
 if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description+expression)
 return r.result.value
}
const pause=ms=>new Promise(r=>setTimeout(r,ms))
async function until(expr){for(let i=0;i<70;i++){try{if(await run(expr))return}catch{}await pause(45)}throw Error('Timeout '+expr)}
const open=async url=>{
 await send('Page.navigate',{url:base+url})
 await until(`location.pathname==='${url}'&&document.readyState==='complete'&&!!document.querySelector('main')`)
}
const screenshot=async(width,height,name)=>{
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})
 await pause(100)
 let data=await send('Page.captureScreenshot',{format:'png'})
 writeFileSync(process.env.TEMP+'/'+name+'.png',Buffer.from(data.data,'base64'))
}
const click=async (action,id)=>{let ok=await run(`(()=>{let b=document.querySelector('button[data-act="${action}"]${id!==undefined?'[data-id="'+id+'"]':''}:not(:disabled)');if(!b)return false;b.click();return true})()`);if(!ok)throw Error('Missing '+action+' '+id+' '+await run('document.body.innerText.slice(0,500)'))}
const change=(id,v)=>run(`(()=>{let el=document.getElementById('${id}');el.value=${JSON.stringify(v)};el.dispatchEvent(new Event('change',{bubbles:true}))})()`)
const shows=async t=>{let body=await run("document.body.innerText+' '+(document.querySelector('textarea')?.value||'')");assert.ok(body.includes(t),t+' missing '+body.slice(0,650))}
try{
await send('Runtime.enable')
await open('/')
await run('localStorage.clear()')
await open('/')
await screenshot(1440,1050,'vestora-web')
await screenshot(390,900,'vestora-mobile')
console.log('screens captured')
if(!process.argv.includes('--shots')){
for(let url of routes){
 await open(url)
 assert.ok(await run("document.querySelector('main').innerText.length>55"),url)
 let w=await run('document.documentElement.scrollWidth')
 if(w>390)console.log('overflow',url,w)
}
console.log('PASS direct routes',routes.length)
await send('Emulation.setDeviceMetricsOverride',{width:1366,height:940,deviceScaleFactor:1,mobile:false})
for(let [i,action] of ['ready','summary','sample','packet','draft','calc','late','evaluate'].entries()){
 await open('/features')
 await run(`document.querySelectorAll('.directory a')[${i}].click()`)
 await click(action)
 for(let txt of [['Missing authority','Outstanding evidence','Recommended next steps'],['DOC-03','DOC-04','Valuation discrepancy'],['$965,000','$15,000'],['Draft petition cover sheet','Supporting document checklist','Missing items'],['Dear Alex Bennett','Pending'],['$790,000','$395,000','$0 difference'],['Overdue tasks','Maya Chen'],['10/10','AI evaluation']][i])await shows(txt)
 if(i===1){await click('doc','DOC-04');await shows('alternate appraisal');await click('close');await change('query','What is the legal deadline?');await click('ask');await shows('Insufficient evidence')}
 if(i===2)assert.ok(await run('document.querySelector("[data-act=sample]").disabled'))
 if(i===6){await click('complete');await shows('No overdue tasks')}
 console.log('PASS F'+(i+1))
}
await open('/audit')
await click('routes')
await until("document.querySelectorAll('#http tbody tr').length===23")
assert.equal(await run("document.querySelector('#http').innerText.match(/Entry found/g)?.length"),23)
await click('reset');await click('confirmReset')
await open('/demo-user')
await open('/app/distribution')
await click('calc')
await shows('$387,500')
await change('share0','60');await click('calc');await shows('Shares must total exactly 100%')
await change('share0','50');await click('calc')
await click('why');await shows('Insufficient liquidity');await click('close')
await open('/app/communications')
await click('draft');await change('role','Attorney');await click('decision','message');await change('reason','Reviewed');await click('approve','message');await shows('Approved')
await change('role','Beneficiary');await shows('Dear Alex Bennett');assert.ok(!await run("document.body.innerText.includes('Jamie')"))
await change('role','Attorney')
await open('/app/assets');await click('editAsset','NY-DEMO-026-A0');await change('amount','650000');await change('reference','Appraisal accepted');await run("document.getElementById('verified').checked=true");await click('saveAsset','NY-DEMO-026-A0');await shows('$980,000')
await open('/app/communications');await shows('Pending')
await open('/pitchdeck');await change('adoption','50');await shows('$50,000,000')
await open('/presentation');await click('slide','1');await shows('Two values for one home')

await open('/app/assets')
await change('role','Attorney')
for(let index of [0,2]){
 await click('editAsset','NY-DEMO-026-A'+index)
 await run("document.querySelector('#cash').checked=true")
 await change('reference','Simulated liquidation verified')
 await click('saveAsset','NY-DEMO-026-A'+index)
}
await open('/app/filings')
await change('appointment','2025-10-10')
await change('proof','Simulated court record 026')
await click('authority')
await run("document.querySelectorAll('input[type=checkbox]').forEach(el=>el.checked=true)")
await click('checklist')
await click('packet')
await click('decision','filing')
await change('reason','Complete packet verified')
await click('approve','filing')
await shows('Approved')
await run("window.print=()=>window.paper=document.getElementById('paper').innerText")
await click('printPacket')
assert.ok((await run("window.paper")).includes('Eleanor Bennett'))
await open('/app/distribution')
await click('calc')
await click('accountReview')
await change('reason','Approved balance')
await click('confirmAccounting')
await click('decision','distribution')
await change('reason','All gates reviewed')
await click('approve','distribution')
await shows('Approved')
await open('/app/timeline')
for(let i=0;i<5;i++)await click('complete','NY-DEMO-026-T'+i)
await click('closeEstate')
await open('/app/estates')
await shows('Closed')
await change('estate','NY-DEMO-027')
await open('/app/intelligence')
await click('summary')
await shows('George Kim')
assert.ok(!await run("document.body.innerText.includes('DOC-01')"))
await open('/demo-user')
await screenshot(1366,980,'vestora-overview')
await open('/app/intelligence')
await click('summary')
await screenshot(1366,980,'vestora-analysis')
await open('/app/distribution')
await click('calc')
await screenshot(1366,980,'vestora-dist')
await open('/demo-admin')
await click('evaluate')
await screenshot(1366,980,'vestora-admin')
console.log('PASS appointment, checklist, filing review, printable draft, accounting, supervised distribution, receipts, closure and estate switch')
assert.deepEqual(errors,[])
console.log('PASS route checker, baseline, invalid shares, blockers, recipient approval and redaction, edited asset + invalidation, slider and slides')
}
}finally{await send('Page.close');ws.close();server.close()}

