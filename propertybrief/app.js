
const TEMPLATES=[["Lead & CRM", "Respond to new lead", "Agent", "High", "15 minutes", "Response logged"], ["Lead & CRM", "Qualify lead needs and timeline", "Agent", "High", "Same day", "Qualification note"], ["Lead & CRM", "Schedule first consultation", "Agent", "Normal", "24 hours", "Calendar confirmation"], ["Lead & CRM", "Create follow-up sequence", "Agent", "Normal", "24 hours", "Sequence reviewed"], ["Lead & CRM", "Re-engage dormant lead", "Agent", "Normal", "7 days", "Contact attempt logged"], ["Buyer", "Confirm buyer consultation completed", "Agent", "High", "Before showings", "Consultation record"], ["Buyer", "Collect buyer property criteria", "Agent", "Normal", "Before search setup", "Criteria summary"], ["Buyer", "Set property search / alerts", "Agent", "Normal", "Same day", "Search confirmation"], ["Buyer", "Prepare showing itinerary", "Agent", "High", "Before showing day", "Itinerary reviewed"], ["Buyer", "Send post-showing follow-up", "Agent", "High", "Same day", "Client communication approved"], ["Listing", "Schedule listing consultation", "Agent", "High", "24 hours", "Calendar confirmation"], ["Listing", "Collect property facts from seller", "Agent", "High", "Before marketing", "Seller-approved facts"], ["Listing", "Order photography / media", "Agent or Coordinator", "Normal", "Before launch", "Vendor confirmation"], ["Listing", "Prepare listing launch checklist", "Coordinator", "High", "Before launch", "Checklist complete"], ["Listing", "Verify listing content before publication", "Agent/Broker", "High", "Before publication", "Human approval"], ["Marketing", "Draft listing description", "Agent", "Normal", "Before launch", "Human-reviewed copy"], ["Marketing", "Draft social media launch post", "Agent", "Normal", "Launch day", "Human-reviewed copy"], ["Marketing", "Create open-house promotion plan", "Agent", "Normal", "3 days before", "Plan reviewed"], ["Marketing", "Prepare seller marketing update", "Agent", "Normal", "Weekly", "Update approved"], ["Marketing", "Review marketing assets for accuracy", "Agent", "High", "Before publication", "Accuracy signoff"], ["Showings", "Confirm showing appointment", "Agent/Assistant", "High", "Before showing", "Confirmation logged"], ["Showings", "Prepare property access instructions", "Agent/Assistant", "High", "Before showing", "Access verified"], ["Showings", "Complete pre-open-house setup check", "Agent/Assistant", "High", "Before open", "Checklist complete"], ["Showings", "Capture visitor follow-up requests", "Agent", "Normal", "Same day", "Follow-up list"], ["Showings", "Complete post-showing property reset", "Agent/Assistant", "Normal", "After showing", "Reset verified"], ["Transaction", "Create contract milestone checklist", "Transaction Coordinator", "High", "After acceptance", "Checklist reviewed"], ["Transaction", "Track inspection milestone", "Transaction Coordinator", "High", "Per contract", "Status verified"], ["Transaction", "Track appraisal milestone", "Transaction Coordinator", "High", "Per contract", "Status verified"], ["Transaction", "Track financing / lender follow-up", "Agent/Coordinator", "High", "Per timeline", "Update logged"], ["Transaction", "Prepare closing readiness checklist", "Transaction Coordinator", "High", "Before closing", "Human verification"], ["Seller", "Send weekly seller status update", "Agent", "Normal", "Weekly", "Client update approved"], ["Seller", "Review showing feedback themes", "Agent", "Normal", "Weekly", "Summary reviewed"], ["Seller", "Track agreed property preparation items", "Agent/Seller", "Normal", "Before launch", "Evidence/status"], ["Seller", "Schedule price-strategy review meeting", "Agent", "Normal", "As needed", "Meeting scheduled"], ["Seller", "Confirm closing / move-out logistics", "Agent/Coordinator", "High", "Before closing", "Logistics confirmed"], ["Property Management", "Log maintenance request", "Property Manager", "High", "Same day", "Request ID"], ["Property Management", "Assign approved vendor", "Property Manager", "High", "Same day", "Vendor assignment"], ["Property Management", "Collect vendor completion evidence", "Property Manager", "Normal", "After work", "Photo/invoice/reference"], ["Property Management", "Verify repair complete", "Property Manager/Owner", "High", "After evidence", "Human verification"], ["Property Management", "Prepare owner maintenance update", "Property Manager", "Normal", "After completion", "Owner update approved"], ["Rental Turnover", "Schedule move-out inspection", "Property Manager", "High", "Before move-out", "Inspection scheduled"], ["Rental Turnover", "Create turnover repair list", "Property Manager", "High", "After inspection", "Repair list reviewed"], ["Rental Turnover", "Assign cleaning / repair vendors", "Property Manager", "Normal", "After inspection", "Assignments confirmed"], ["Rental Turnover", "Verify turnover readiness", "Property Manager", "High", "Before marketing", "Readiness verified"], ["Rental Turnover", "Prepare owner turnover summary", "Property Manager", "Normal", "After turnover", "Summary approved"], ["Coverage & QA", "Reassign active leads during absence", "Team Lead/Broker", "High", "Before absence", "Coverage accepted"], ["Coverage & QA", "Reassign showings / appointments", "Team Lead/Broker", "High", "Before absence", "Coverage accepted"], ["Coverage & QA", "Reassign transaction deadlines", "Team Lead/Broker", "High", "Before absence", "Coverage accepted"], ["Coverage & QA", "Review overdue tasks and blockers", "Team Lead/Broker", "High", "Daily", "Review logged"], ["Coverage & QA", "Generate end-of-day PropertyBrief", "Agent/Team Lead", "Normal", "End of day", "Human-reviewed brief"]];
const $=id=>document.getElementById(id);
const nowISO=()=>new Date().toISOString().slice(0,16);
const today=()=>new Date().toLocaleDateString("en-CA");
const stamp=x=>x?new Date(x).getTime():Infinity;
const esc=s=>String(s||"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
function storageIssue(){const n=$("storageNotice");n.style.display="block";n.textContent="Local browser storage is unavailable or contains invalid data. Your edits may not persist. Use a normal browser window, or reset stored site data."}
function readCollection(key){try{const raw=localStorage.getItem(key);const value=raw?JSON.parse(raw):[];if(!Array.isArray(value)){storageIssue();return []}return value}catch(e){storageIssue();return []}}
function writeCollection(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch(e){storageIssue()}}
let tasks=readCollection("pbe_tasks");
let leads=readCollection("pbe_leads");
let txns=readCollection("pbe_txns");
let maint=readCollection("pbe_maint");
let briefApproved=false,briefSnapshot="";

document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{document.querySelectorAll(".module").forEach(x=>x.classList.remove("active"));document.querySelectorAll("[data-go]").forEach(n=>n.removeAttribute("aria-current"));$(b.dataset.go).classList.add("active");b.setAttribute("aria-current","page");window.scrollTo({top:0,behavior:"smooth"})});
function saveAll(){writeCollection("pbe_tasks",tasks);writeCollection("pbe_leads",leads);writeCollection("pbe_txns",txns);writeCollection("pbe_maint",maint);renderAll()}
function dueNow(v){return v&&stamp(v)<=Date.now()}
function openTask(t){return t.status!=="Verified complete"}
function taskLate(t){return openTask(t)&&t.due&&stamp(t.due)<Date.now()}
function badge(text,kind=""){return `<span class="badge ${kind}">${esc(text)}</span>`}

const cats=["All",...new Set(TEMPLATES.map(t=>t[0]))];
cats.forEach(c=>{const b=document.createElement("button");b.className="secondary";b.textContent=c;b.onclick=()=>renderTemplates(c);$("cats").append(b)});
function renderTemplates(f="All"){$("templates").innerHTML="";TEMPLATES.forEach((t,i)=>{if(f!=="All"&&t[0]!==f)return;$("templates").insertAdjacentHTML("beforeend",`<div class="template">${badge(i+1)}${badge(t[0])}<h4>${esc(t[1])}</h4><div class="small">Default owner: ${esc(t[2])} • ${esc(t[3])} • Target: ${esc(t[4])}</div><div class="small">Evidence: ${esc(t[5])}</div><button style="margin-top:8px" onclick="addTemplate(${i})">Add to execution board</button></div>`)});}
window.addTemplate=i=>{const t=TEMPLATES[i];tasks.push({title:t[1],category:t[0],owner:t[2],due:"",priority:t[3],status:"Open",broker:"No",dependency:"",contingency:"",evidence:"",barrier:"",reminder:"",escalation:"",reopened:0});saveAll();document.querySelector('[data-go="tasks"]').click()};

function renderTasks(){
 const r=$("taskList");r.innerHTML=tasks.length?"":"No workflow tasks.";
 tasks.forEach((t,i)=>{let k=taskLate(t)?"bad":t.status.includes("Awaiting")||t.status==="Blocked"?"warn":t.status==="Verified complete"?"good":"";
 r.insertAdjacentHTML("beforeend",`<div class="item"><div class="itemtop"><div><strong>${esc(t.title)}</strong><div class="meta">${badge(t.category)}${badge(t.owner)}${badge(t.priority)}${badge(taskLate(t)?"OVERDUE":t.status,k)}${t.due?badge("Due "+t.due):""}${t.broker==="Yes"?badge("Broker approval"):""}</div>${t.dependency?`<div class="small">Dependency: ${esc(t.dependency)}</div>`:""}${t.evidence?`<div class="small">Evidence: ${esc(t.evidence)}</div>`:""}${t.barrier?`<div class="small">Barrier/support: ${esc(t.barrier)}</div>`:""}${t.contingency?`<div class="small">Contingency ref: ${esc(t.contingency)}</div>`:""}</div><button class="ghost" onclick="removeTask(${i})">Remove</button></div></div>`);});
}
window.removeTask=i=>{tasks.splice(i,1);saveAll()};

function renderLeads(){
 const r=$("leadList");r.innerHTML=leads.length?"":"No leads.";
 leads.slice().sort((a,b)=>stamp(a.responseDue)-stamp(b.responseDue)).forEach((l,i)=>{
  const late=["New","Active"].includes(l.status)&&dueNow(l.responseDue);const follow=l.follow&&dueNow(l.follow)&&!["Lost","Closed"].includes(l.status);
  r.insertAdjacentHTML("beforeend",`<div class="item"><div class="itemtop"><div><strong>${esc(l.ref||"Lead")}</strong><div class="meta">${badge(l.source)}${badge(l.agent)}${badge(l.status)}${late?badge("RESPONSE OVERDUE","bad"):""}${follow?badge("FOLLOW-UP DUE","warn"):""}</div><div class="small">Received: ${esc(l.received||"—")} • attempts: ${esc(l.attempts)}</div><div class="small">Consultation: ${esc(l.consult)}${l.follow?" • next follow-up: "+esc(l.follow):""}</div>${l.preference?`<div class="small">Client need: ${esc(l.preference)}</div>`:""}${l.inactive?`<div class="small">Inactive reason: ${esc(l.inactive)}</div>`:""}</div><button class="ghost" onclick="removeLead(${leads.indexOf(l)})">Remove</button></div></div>`);
 });
}
window.removeLead=i=>{leads.splice(i,1);saveAll()};

function renderTxns(){
 const r=$("txnList");r.innerHTML=txns.length?"":"No transactions.";
 txns.forEach((x,i)=>{const risk=x.ready.includes("At risk")||(x.date&&x.date<today()&&x.stage!=="Closed");r.insertAdjacentHTML("beforeend",`<div class="item"><div class="itemtop"><div><strong>${esc(x.ref||"Transaction")}</strong><div class="meta">${badge(x.stage)}${badge(x.owner)}${x.date?badge("Milestone "+x.date):""}${risk?badge("AT RISK","bad"):""}${x.broker==="Pending"?badge("Broker pending","warn"):""}</div>${x.dependency?`<div class="small">Awaiting/dependency: ${esc(x.dependency)}</div>`:""}<div class="small">Evidence: ${esc(x.evidence)} • Broker: ${esc(x.broker)} • Closing: ${esc(x.ready)}</div>${x.contingency?`<div class="small">Contingency ref: ${esc(x.contingency)}</div>`:""}</div><button class="ghost" onclick="removeTxn(${i})">Remove</button></div></div>`);});
}
window.removeTxn=i=>{txns.splice(i,1);saveAll()};

function renderMaint(){
 const r=$("maintList");r.innerHTML=maint.length?"":"No maintenance items.";
 maint.forEach((m,i)=>{const need=m.status!=="Closed"&&(m.status.includes("pending")||m.ownerApproval==="Pending"||m.priority.includes("Urgent"));r.insertAdjacentHTML("beforeend",`<div class="item"><div class="itemtop"><div><strong>${esc(m.prop||"Property")} — ${esc(m.ref||"Request")}</strong><div class="meta">${badge(m.priority,need?"warn":"")}${badge(m.status)}${badge("Vendor: "+(m.vendor||"unassigned"))}${badge("Owner approval: "+m.ownerApproval)}</div>${m.evidence?`<div class="small">Evidence: ${esc(m.evidence)}</div>`:""}<div class="small">Communication: ${esc(m.comm)}</div>${m.recurring?`<div class="small">Recurring/history: ${esc(m.recurring)}</div>`:""}</div><button class="ghost" onclick="removeMaint(${i})">Remove</button></div></div>`);});
}
window.removeMaint=i=>{maint.splice(i,1);saveAll()};

function dashboard(){
 const newLeads=leads.filter(l=>l.status==="New").length;
 const leadLate=leads.filter(l=>["New","Active"].includes(l.status)&&dueNow(l.responseDue)).length;
 const follow=leads.filter(l=>l.follow&&dueNow(l.follow)&&!["Lost","Closed"].includes(l.status)).length;
 const appts=tasks.filter(t=>openTask(t)&&["Showings","Buyer"].includes(t.category)&&t.due&&new Date(t.due).toLocaleDateString("en-CA")===today()).length;
 const listing=tasks.filter(t=>openTask(t)&&["Listing","Marketing","Seller"].includes(t.category)&&t.due&&dueNow(t.due)).length;
 const txnD=txns.filter(x=>x.stage!=="Closed"&&x.date&&x.date<=today()).length;
 const vendor=maint.filter(m=>m.status!=="Closed"&&(m.status.includes("pending")||m.ownerApproval==="Pending"||m.priority.includes("Urgent"))).length;
 const approvals=tasks.filter(t=>openTask(t)&&(t.status==="Awaiting human approval"||t.broker==="Yes")).length+txns.filter(x=>x.broker==="Pending").length;
 const blocked=tasks.filter(t=>t.status==="Blocked").length;
 const ev=tasks.filter(t=>t.status==="Completed — evidence pending").length+maint.filter(m=>m.status==="Evidence pending").length+txns.filter(x=>x.evidence==="Verification pending").length;
 [["dNewLeads",newLeads],["dLeadLate",leadLate],["dFollow",follow],["dAppts",appts],["dListing",listing],["dTxn",txnD],["dVendor",vendor],["dApprovals",approvals],["dBlocked",blocked],["dEvidence",ev]].forEach(([id,v])=>$(id).textContent=v);
 const alerts=[];if(leadLate)alerts.push(`${leadLate} lead response deadline(s) missed`);if(txnD)alerts.push(`${txnD} transaction milestone(s) due/late`);if(approvals)alerts.push(`${approvals} approval(s) waiting`);if(blocked)alerts.push(`${blocked} blocked task(s)`);$("todayAlert").className=alerts.length?"notice":"goodnotice";$("todayAlert").textContent=alerts.length?alerts.join(" • "):"No urgent items.";
 oversight(leadLate);
}
function oversight(leadLate=0){
 const overdue=tasks.filter(taskLate).length;
 const unverified=tasks.filter(t=>["Completed — evidence pending","Awaiting human approval"].includes(t.status)).length+maint.filter(m=>["Evidence pending","Verification pending","Work reported complete"].includes(m.status)).length;
 const txrisk=txns.filter(x=>x.ready.includes("At risk")||(x.date&&x.date<today()&&x.stage!=="Closed")).length;
 $("oOverdue").textContent=overdue;$("oLeadLate").textContent=leadLate;$("oUnverified").textContent=unverified;$("oTxnRisk").textContent=txrisk;
 const q=$("approvalQueue");const arr=tasks.filter(t=>t.status==="Blocked"||t.status==="Awaiting human approval"||t.broker==="Yes");
 q.innerHTML=arr.length?arr.map(t=>`<div class="item"><strong>${esc(t.title)}</strong><div class="small">${esc(t.status)} • ${esc(t.owner)}${t.barrier?" • "+esc(t.barrier):""}</div></div>`).join(""):"No approvals or blockers.";
 const counts={};tasks.filter(openTask).forEach(t=>counts[t.owner]=(counts[t.owner]||0)+1);txns.filter(x=>x.stage!=="Closed").forEach(x=>counts[x.owner]=(counts[x.owner]||0)+1);$("workload").innerHTML=Object.keys(counts).length?Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([o,n])=>`<div class="item"><strong>${esc(o)}</strong><div class="small">${n} open assigned item(s)</div></div>`).join(""):"No assigned work.";
}
function renderAll(){renderTasks();renderLeads();renderTxns();renderMaint();dashboard()}

$("addLead").onclick=()=>{
 const obj={ref:$("lRef").value.trim(),source:$("lSource").value,received:$("lReceived").value,responseDue:$("lResponseDue").value,agent:$("lAgent").value.trim()||"Agent",status:$("lStatus").value,attempts:+$("lAttempts").value||0,follow:$("lFollow").value,consult:$("lConsult").value,preference:$("lPreference").value.trim(),inactive:$("lInactive").value.trim()};
 leads.push(obj);["lRef","lReceived","lResponseDue","lFollow","lPreference","lInactive"].forEach(id=>$(id).value="");$("lAttempts").value=0;saveAll();$("leadMsg").textContent="Lead added. No demographic/protected-class score was created.";
};
$("addTask").onclick=()=>{
 if(!$("tTitle").value.trim()){$("taskMsg").className="notice";$("taskMsg").textContent="Enter a task.";return}
 tasks.push({title:$("tTitle").value.trim(),category:$("tCategory").value.trim()||"Custom",owner:$("tOwner").value.trim()||"Agent",due:$("tDue").value,priority:$("tPriority").value,status:$("tStatus").value,broker:$("tBroker").value,dependency:$("tDependency").value.trim(),contingency:$("tContingency").value.trim(),evidence:$("tEvidence").value.trim(),barrier:$("tBarrier").value.trim(),reminder:$("tReminder").value,escalation:$("tEscalation").value,reopened:0});
 ["tTitle","tDependency","tContingency","tEvidence","tBarrier","tDue","tReminder","tEscalation"].forEach(id=>$(id).value="");saveAll();$("taskMsg").className="goodnotice";$("taskMsg").textContent="Workflow added.";
};
$("clearTasks").onclick=()=>{tasks=[];try{localStorage.removeItem("pbe_tasks")}catch(e){storageIssue()}saveAll();$("taskMsg").textContent="Workflow tasks cleared."};
$("addTxn").onclick=()=>{txns.push({ref:$("xRef").value.trim(),owner:$("xOwner").value.trim()||"Transaction Coordinator",stage:$("xStage").value,date:$("xDate").value,dependency:$("xDependency").value.trim(),contingency:$("xContingency").value.trim(),evidence:$("xEvidence").value,broker:$("xBroker").value,ready:$("xReady").value});["xRef","xDate","xDependency","xContingency"].forEach(id=>$(id).value="");saveAll();$("txnMsg").textContent="Transaction added. Contract/legal interpretation remains human.";
};
$("addMaint").onclick=()=>{maint.push({prop:$("mProp").value.trim(),ref:$("mRef").value.trim(),priority:$("mPriority").value,vendor:$("mVendor").value.trim(),ownerApproval:$("mOwnerApproval").value,status:$("mStatus").value,evidence:$("mEvidence").value.trim(),comm:$("mComm").value,recurring:$("mRecurring").value.trim()});["mProp","mRef","mVendor","mEvidence","mRecurring"].forEach(id=>$(id).value="");saveAll();$("maintMsg").textContent="Maintenance item added.";
};

$("loadEliteDemo").onclick=()=>{
 const n=Date.now(),plus=m=>new Date(n+m*60000).toISOString().slice(0,16);
 leads=[{ref:"Lead A",source:"Referral",received:plus(-90),responseDue:plus(-30),agent:"Agent 1",status:"New",attempts:0,follow:plus(30),consult:"Not scheduled",preference:"Buyer wants a 3-bedroom home near work; flexible timing.",inactive:""},{ref:"Lead B",source:"Open house",received:plus(-1440),responseDue:plus(-1380),agent:"Agent 2",status:"Active",attempts:1,follow:plus(-15),consult:"Scheduled",preference:"Seller consultation requested.",inactive:""}];
 tasks=[{title:"Verify listing content before publication",category:"Listing",owner:"Agent 1 / Broker",due:plus(60),priority:"High",status:"Awaiting human approval",broker:"Yes",dependency:"Seller factual confirmation",contingency:"",evidence:"Draft listing prepared",barrier:"",reminder:plus(30),escalation:plus(90),reopened:0},{title:"Confirm showing appointment",category:"Showings",owner:"Assistant",due:plus(45),priority:"High",status:"In progress",broker:"No",dependency:"Client confirmation",contingency:"",evidence:"",barrier:"",reminder:plus(20),escalation:"",reopened:0},{title:"Collect vendor completion evidence",category:"Property Management",owner:"Property Manager",due:plus(-120),priority:"Normal",status:"Completed — evidence pending",broker:"No",dependency:"Vendor invoice",contingency:"",evidence:"",barrier:"Vendor has not uploaded invoice",reminder:"",escalation:plus(60),reopened:0}];
 txns=[{ref:"Txn 101",owner:"Transaction Coordinator",stage:"Inspection",date:today(),dependency:"Inspector report",contingency:"Contract milestone ref 3",evidence:"Requested",broker:"Pending",ready:"At risk — human review"}];
 maint=[{prop:"Property 12",ref:"WO-24",priority:"High",vendor:"Vendor A",ownerApproval:"Approved",status:"Evidence pending",evidence:"",comm:"Owner update drafted",recurring:"Second similar plumbing work order this quarter"}];
 saveAll();
};
$("makeCoverage").onclick=()=>{
 const selected=[];if($("cLeads").checked)selected.push("Leads + follow-ups");if($("cAppts").checked)selected.push("Appointments/showings");if($("cListings").checked)selected.push("Listings + launch deadlines");if($("cTransactions").checked)selected.push("Transactions + milestones");if($("cVendors").checked)selected.push("Vendors/property-management issues");if($("cClient").checked)selected.push("Client communications requiring follow-up");
 $("coverageText").value=`COVERAGERELAY 2.0 — HUMAN REVIEW REQUIRED
Absence: ${$("cType").value} / ${$("cDuration").value}
Outgoing: ${$("cOut").value||"Not entered"}
Incoming coverage owner: ${$("cIn").value||"Not entered"}
Dates: ${$("cStart").value||"Not set"} to ${$("cEnd").value||"Not set"}

TRANSFER CATEGORIES
${selected.map(x=>"• "+x).join("\n")||"• None selected"}

OWNERSHIP ACCEPTANCE
${$("cAccepted").checked?"✓ Incoming owner explicitly accepted the responsibilities selected above.":"⚠ NOT ACCEPTED — handoff is incomplete until incoming owner accepts responsibility."}

REQUIRED CHECK
• Surface every item due during the absence.
• Identify dependencies and approval requirements.
• Reassign reminders/escalations.
• Confirm broker/team-lead escalation path.
• Keep client/private data in approved systems.
• Human review required before relying on this handoff.`;
};

function buildBrief(){
 const open=tasks.filter(openTask),late=tasks.filter(taskLate),leadLate=leads.filter(l=>["New","Active"].includes(l.status)&&dueNow(l.responseDue)),follow=leads.filter(l=>l.follow&&dueNow(l.follow)&&!["Lost","Closed"].includes(l.status)),risk=txns.filter(x=>x.ready.includes("At risk")||(x.date&&x.date<=today()&&x.stage!=="Closed")),pm=maint.filter(m=>m.status!=="Closed"&&(m.status.includes("pending")||m.priority.includes("Urgent")));
 let s=`PROPERTYBRIEF AI ELITE — DRAFT / HUMAN REVIEW REQUIRED
Date: ${today()}

30-SECOND VIEW
• New leads: ${leads.filter(l=>l.status==="New").length}
• Lead response deadlines missed: ${leadLate.length}
• Follow-ups due: ${follow.length}
• Open workflow tasks: ${open.length}
• Overdue workflow tasks: ${late.length}
• Transactions needing attention: ${risk.length}
• Property-management/vendor issues needing attention: ${pm.length}

LEAD FOLLOW-UP
${leadLate.length?leadLate.map(l=>`• RESPONSE OVERDUE — ${l.ref||"Lead"} — ${l.agent}`).join("\n"):"• No overdue lead response deadlines."}
${follow.length?follow.map(l=>`• FOLLOW-UP DUE — ${l.ref||"Lead"} — ${l.agent}`).join("\n"):""}

WORKFLOW PRIORITIES
${open.filter(t=>t.priority!=="Normal"||taskLate(t)||t.status.includes("Awaiting")||t.status==="Blocked").map(t=>`• [${t.priority}] ${t.title} — ${t.status} — owner: ${t.owner}${t.dependency?" — dependency: "+t.dependency:""}`).join("\n")||"• No elevated workflow items."}

TRANSACTIONS
${risk.map(x=>`• ${x.ref||"Transaction"} — ${x.stage} — milestone ${x.date||"not set"} — ${x.ready}${x.dependency?" — awaiting: "+x.dependency:""}`).join("\n")||"• No elevated transaction items."}

PROPERTY MANAGEMENT
${pm.map(m=>`• ${m.prop||"Property"} / ${m.ref||"Request"} — ${m.status} — vendor: ${m.vendor||"unassigned"} — owner approval: ${m.ownerApproval}`).join("\n")||"• No elevated property-management items."}

HUMAN REVIEW
[ ] Verify all deadlines/statuses
[ ] Verify client-facing facts
[ ] Verify broker/MLS requirements
[ ] Check fair-housing/advertising risk
[ ] Do not treat AI output as contract/legal interpretation
[ ] Do not imply pricing/appraisal/lending guarantees
[ ] Do not send client-facing content without authorized human review

Approval: Pending human review`;
 return s;
}
$("generateBrief").onclick=()=>{$("briefText").value=buildBrief();briefApproved=false;briefSnapshot="";$("briefReview").checked=false;$("briefMsg").className="goodnotice";$("briefMsg").textContent="Internal brief drafted. Human review required.";};
$("briefText").addEventListener("input",()=>{briefApproved=false;briefSnapshot="";$("briefReview").checked=false});
$("approveBrief").onclick=()=>{let r=$("briefText").value.trim();if(!$("briefReview").checked||!r){$("briefMsg").className="notice";$("briefMsg").textContent="Complete human review first.";return}if(!r.includes("HUMAN REVIEW")||!r.includes("Approval: Pending human review")){$("briefMsg").className="badnotice";$("briefMsg").textContent="Integrity sections missing. Regenerate.";return}r=r.replace("DRAFT / HUMAN REVIEW REQUIRED","HUMAN-REVIEWED").replace("Approval: Pending human review","Approval: Human-reviewed local confirmation");$("briefText").value=r;briefApproved=true;briefSnapshot=r;$("briefMsg").className="goodnotice";$("briefMsg").textContent="Approved locally. This is not an authenticated broker signature.";};
function copyText(t,el){navigator.clipboard?.writeText(t).then(()=>el.textContent="Copied.").catch(()=>el.textContent="Clipboard unavailable; select text manually.")}
function downloadText(name,t){const a=document.createElement("a"),u=URL.createObjectURL(new Blob([t],{type:"text/plain;charset=utf-8"}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$("copyBrief").onclick=()=>{if(!briefApproved||briefSnapshot!==$("briefText").value){$("briefMsg").className="notice";$("briefMsg").textContent="Approve the current unchanged brief first.";return}copyText($("briefText").value,$("briefMsg"));};
$("saveBrief").onclick=()=>{if(!briefApproved||briefSnapshot!==$("briefText").value){$("briefMsg").className="notice";$("briefMsg").textContent="Approve the current unchanged brief first.";return}downloadText("PropertyBrief-Elite-Daily-Brief.txt",$("briefText").value);$("briefMsg").textContent="Saved.";};

$("evalPilot").onclick=()=>{
 const a=+$("pBase").value,b=+$("pNew").value,m0=+$("pMiss0").value,m1=+$("pMiss1").value,e0=+$("pErr0").value,e1=+$("pErr1").value,r=+$("pRating").value,again=$("pAgain").value==="yes";const red=a>0?(a-b)/a*100:-999;
 const gates=[["Preparation time reduced ≥60%",red>=60,`${red.toFixed(1)}%`],["Missed tasks do not increase",m1<=m0,`${m0} → ${m1}`],["Errors do not increase",e1<=e0,`${e0} → ${e1}`],["Usefulness ≥4/5",r>=4,`${r}/5`],["Would continue using",again,again?"Yes":"No"]];
 const root=$("pilotGates");root.innerHTML="";gates.forEach(g=>root.insertAdjacentHTML("beforeend",`<div class="gate ${g[1]?"pass":"fail"}"><strong>${g[1]?"PASS":"FAIL"} — ${g[0]}</strong><div class="small">${g[2]}</div></div>`));const passed=gates.filter(g=>g[1]).length;$("pilotScore").textContent=`${passed}/${gates.length} gates`;$("pilotVerdict").className=passed===gates.length?"goodnotice":"notice";$("pilotVerdict").textContent=passed===gates.length?"GO FOR REPEAT PILOT: repeat with multiple users before making any 60% claim.":"NO-GO / ITERATE: fix failed gates before expansion.";
};
document.querySelector('[data-go="today"]').setAttribute("aria-current","page");
renderTemplates();renderAll();
const openModule = name => document.querySelector('[data-go="' + name + '"]').click();
document.querySelectorAll('[data-open]').forEach(button => {
  button.onclick = () => openModule(button.dataset.open);
});
if (location.hash === '#mirage') openModule('mirage');
$('copyNotes').onclick = async () => {
  const field = $('mirageNotes');
  if (!field.value.trim()) {
    $('copyStatus').textContent = 'Add a note first.';
    field.focus();
    return;
  }
  try {
    await navigator.clipboard.writeText(field.value.trim());
    $('copyStatus').textContent = 'Copied. Paste it into your reply to Dee.';
  } catch {
    field.focus();
    field.select();
    $('copyStatus').textContent = 'Your notes are selected. Use Copy on your device.';
  }
};
