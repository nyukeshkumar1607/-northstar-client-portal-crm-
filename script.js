/* Northstar Client Portal CRM - frontend demo */
"use strict";

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const defaultData = {
  projects: [
    {id:1,name:"Website redesign",client:"Northstar Studio",owner:"Maya Chen",status:"Active",progress:78,due:"2027-01-18"},
    {id:2,name:"Mobile app experience",client:"Northstar Studio",owner:"Jordan Lee",status:"In review",progress:62,due:"2027-02-04"},
    {id:3,name:"Brand identity refresh",client:"Northstar Studio",owner:"Maya Chen",status:"Planning",progress:25,due:"2027-02-20"},
    {id:4,name:"Analytics dashboard",client:"Northstar Studio",owner:"Sam Rivera",status:"Active",progress:91,due:"2027-01-09"}
  ],
  tickets: [
    {id:1042,title:"Update the homepage banner",category:"Website",priority:"Medium",status:"Open",date:"2026-12-22"},
    {id:1041,title:"Unable to download project brief",category:"Documents",priority:"High",status:"In progress",date:"2026-12-20"},
    {id:1039,title:"Question about invoice #INV-204",category:"Billing",priority:"Low",status:"Resolved",date:"2026-12-16"}
  ],
  invoices: [
    {id:"INV-204",description:"Website redesign — December",date:"2026-12-01",due:"2026-12-31",amount:2400,status:"Pending"},
    {id:"INV-198",description:"Brand discovery workshop",date:"2026-11-01",due:"2026-11-15",amount:1200,status:"Paid"},
    {id:"INV-187",description:"Analytics setup",date:"2026-10-01",due:"2026-10-15",amount:850,status:"Paid"}
  ],
  documents: [
    {name:"Website project brief.pdf",type:"PDF document",size:"2.4 MB",date:"Dec 20, 2026"},
    {name:"Brand guidelines.pdf",type:"PDF document",size:"5.1 MB",date:"Dec 12, 2026"},
    {name:"Project timeline.xlsx",type:"Spreadsheet",size:"840 KB",date:"Dec 08, 2026"},
    {name:"Meeting notes.docx",type:"Word document",size:"126 KB",date:"Dec 02, 2026"},
    {name:"Homepage wireframes.fig",type:"Design file",size:"8.2 MB",date:"Nov 28, 2026"}
  ],
  messages: [
    {from:"Maya Chen",text:"The latest homepage concepts are ready for your review. I've added them to the Documents area.",mine:false,time:"10:24 AM"},
    {from:"You",text:"Thanks, Maya! I'll review them this afternoon.",mine:true,time:"10:31 AM"},
    {from:"Maya Chen",text:"Perfect. Let me know if you'd like any changes before we move forward.",mine:false,time:"10:34 AM"}
  ],
  activities: [
    {icon:"file-check",title:"New project brief uploaded",detail:"Maya Chen · 2 hours ago"},
    {icon:"message-circle",title:"A message was sent to you",detail:"Maya Chen · Yesterday"},
    {icon:"receipt",title:"Invoice INV-204 is ready",detail:"Finance team · Dec 20"},
    {icon:"check-circle",title:"Analytics dashboard updated",detail:"Sam Rivera · Dec 18"}
  ]
};

let state = {
  user: null,
  page: "dashboard",
  data: loadData(),
  chart: null
};

function loadData() {
  try {
    const saved = localStorage.getItem("northstarCRMData");
    return saved ? {...structuredClone(defaultData), ...JSON.parse(saved)} : structuredClone(defaultData);
  } catch (error) {
    console.warn("Saved data could not be loaded; using demo data.", error);
    return structuredClone(defaultData);
  }
}
function saveData() {
  try { localStorage.setItem("northstarCRMData", JSON.stringify(state.data)); }
  catch (error) { console.warn("Browser storage unavailable.", error); }
}
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function icon(name) {
  return `<i data-lucide="${escapeHTML(name)}"></i>`;
}
function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}
function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 2600);
}
function initials(name) {
  return String(name).trim().split(/\s+/).slice(0,2).map(part => part[0]).join("").toUpperCase();
}
function money(amount) {
  return new Intl.NumberFormat("en-IN", {style:"currency",currency:"INR",maximumFractionDigits:0}).format(amount);
}
function heading(title, subtitle, actions = "") {
  return `<div class="page-heading"><div><span class="eyebrow">NORTHSTAR WORKSPACE</span><h2>${title}</h2><p>${subtitle}</p></div><div class="heading-actions">${actions}</div></div>`;
}
function statusClass(status) {
  const s = String(status).toLowerCase();
  if (s.includes("paid") || s.includes("resolved") || s.includes("complete")) return "status-paid";
  if (s.includes("overdue") || s.includes("high")) return "status-overdue";
  if (s.includes("review") || s.includes("pending") || s.includes("progress")) return "status-review";
  if (s.includes("planning")) return "status-planning";
  return "status-active";
}
function statusPill(status) {
  return `<span class="status ${statusClass(status)}">${escapeHTML(status)}</span>`;
}
function statCard(label, value, note, iconName) {
  return `<article class="card stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon(iconName)}</span></div><div class="stat-value">${value}</div><div class="stat-foot">${note}</div></article>`;
}
function projectRows(limit = 4) {
  return state.data.projects.slice(0,limit).map(project => `
    <div class="project-row">
      <div><div class="project-title">${escapeHTML(project.name)}</div><div class="project-sub">${escapeHTML(project.owner)} · Due ${escapeHTML(project.due)}</div>
      <div class="progress"><span style="width:${Math.max(0,Math.min(100,Number(project.progress)||0))}%"></span></div></div>
      <div class="progress-value">${Number(project.progress)||0}%</div>
    </div>`).join("");
}
function dashboardPage() {
  const firstName = escapeHTML(state.user.name.split(" ")[0]);
  const pending = state.data.invoices.filter(i => i.status !== "Paid").reduce((sum,i) => sum + Number(i.amount),0);
  return `${heading(`Good afternoon, ${firstName} 👋`,"Here’s what’s happening with your workspace today.",`<button class="btn btn-outline" data-action="projects">${icon("folder-kanban")} View projects</button><button class="btn btn-primary" data-action="new-ticket">${icon("plus")} New request</button>`)}
    <div class="grid stats-grid">
      ${statCard("Active projects",state.data.projects.filter(p=>p.status==="Active").length,"Across your workspace","folder-kanban")}
      ${statCard("Open requests",state.data.tickets.filter(t=>t.status!=="Resolved").length,"Support items needing attention","life-buoy")}
      ${statCard("Pending invoices",money(pending),"Outstanding balance","wallet")}
      ${statCard("Total documents",state.data.documents.length,"Files shared with you","files")}
    </div>
    <div class="grid dashboard-grid">
      <section class="card"><div class="card-head"><div><h3>Project progress</h3><p class="muted" style="font-size:10px;margin:5px 0 0">A snapshot of your active work</p></div><button class="text-link" data-action="projects">All projects →</button></div><div class="chart-wrap"><canvas id="progressChart" aria-label="Project progress chart"></canvas></div></section>
      <section class="card"><div class="card-head"><h3>Project milestones</h3><button class="text-link" data-action="projects">View all →</button></div><div class="project-list">${projectRows(4) || '<div class="empty-state">No projects yet.</div>'}</div></section>
      <section class="card"><div class="card-head"><h3>Recent activity</h3><span class="eyebrow">LATEST</span></div><div class="activity-list">${state.data.activities.map(a=>`<div class="activity-item"><span class="activity-icon">${icon(a.icon)}</span><div><strong>${escapeHTML(a.title)}</strong><small>${escapeHTML(a.detail)}</small></div></div>`).join("")}</div></section>
      <section class="card"><div class="card-head"><h3>Need a hand?</h3></div><p class="muted" style="font-size:11px;line-height:1.7">Our team is here to help with project questions, billing or technical support.</p><button class="btn btn-primary" data-action="new-ticket">${icon("plus")} Create support request</button></section>
    </div>`;
}
function projectsPage() {
  return `${heading("Projects","Track deliverables, owners and progress.",`<button class="btn btn-primary" data-action="new-project">${icon("plus")} Add project</button>`)}
    <div class="toolbar"><div class="search-box">${icon("search")}<input id="tableSearch" placeholder="Search projects..." aria-label="Search projects"></div><select id="statusFilter" class="filter-select"><option value="">All statuses</option><option>Active</option><option>In review</option><option>Planning</option></select></div>
    <section class="card table-card"><div class="table-wrap"><table><thead><tr><th>Project</th><th>Project lead</th><th>Due date</th><th>Progress</th><th>Status</th></tr></thead><tbody id="projectsTable">${state.data.projects.map(p=>`<tr data-search="${escapeHTML((p.name+" "+p.owner+" "+p.status).toLowerCase())}" data-status="${escapeHTML(p.status)}"><td><div class="table-primary">${escapeHTML(p.name)}</div><div class="table-secondary">${escapeHTML(p.client)}</div></td><td>${escapeHTML(p.owner)}</td><td>${escapeHTML(p.due)}</td><td><div style="display:flex;align-items:center;gap:8px"><div class="progress" style="width:90px;margin:0"><span style="width:${p.progress}%"></span></div>${p.progress}%</div></td><td>${statusPill(p.status)}</td></tr>`).join("") || '<tr><td colspan="5" class="empty-state">No projects found.</td></tr>'}</tbody></table></div></section>`;
}
function ticketsPage() {
  return `${heading("Support requests","Raise an issue and follow its progress.",`<button class="btn btn-primary" data-action="new-ticket">${icon("plus")} New request</button>`)}
    <div class="toolbar"><div class="search-box">${icon("search")}<input id="tableSearch" placeholder="Search requests..." aria-label="Search requests"></div><select id="statusFilter" class="filter-select"><option value="">All statuses</option><option>Open</option><option>In progress</option><option>Resolved</option></select></div>
    <section class="card table-card"><div class="table-wrap"><table><thead><tr><th>Request</th><th>Category</th><th>Priority</th><th>Created</th><th>Status</th></tr></thead><tbody>${state.data.tickets.map(t=>`<tr data-search="${escapeHTML((t.title+" "+t.category+" "+t.id).toLowerCase())}" data-status="${escapeHTML(t.status)}"><td><div class="table-primary">#${t.id} · ${escapeHTML(t.title)}</div></td><td>${escapeHTML(t.category)}</td><td>${statusPill(t.priority)}</td><td>${escapeHTML(t.date)}</td><td>${statusPill(t.status)}</td></tr>`).join("") || '<tr><td colspan="5" class="empty-state">No support requests yet.</td></tr>'}</tbody></table></div></section>`;
}
function documentsPage() {
  return `${heading("Documents","Find the files and resources shared by your team.",`<button class="btn btn-primary" data-action="upload-document">${icon("upload")} Add document</button>`)}
    <div class="grid document-grid">${state.data.documents.map((d,i)=>`<article class="card document-card"><div class="file-icon">${icon("file-text")}</div><div><strong>${escapeHTML(d.name)}</strong><small>${escapeHTML(d.type)} · ${escapeHTML(d.size)}<br>${escapeHTML(d.date)}</small><button class="text-link" data-action="download-document" data-index="${i}">View details →</button></div></article>`).join("") || '<div class="card empty-state">No documents have been shared yet.</div>'}</div>`;
}
function invoicesPage() {
  const total = state.data.invoices.reduce((sum,i)=>sum+Number(i.amount),0);
  return `${heading("Invoices","Review billing details and payment status.")}
    <div class="grid stats-grid">${statCard("Total invoiced",money(total),"All listed invoices","receipt")}${statCard("Paid",money(state.data.invoices.filter(i=>i.status==="Paid").reduce((s,i)=>s+i.amount,0)),"Successfully settled","badge-check")}${statCard("Awaiting payment",money(state.data.invoices.filter(i=>i.status!=="Paid").reduce((s,i)=>s+i.amount,0)),"Pending balance","clock")}${statCard("Invoice count",state.data.invoices.length,"In your account","files")}</div>
    <section class="card table-card"><div class="table-wrap"><table><thead><tr><th>Invoice</th><th>Issue date</th><th>Due date</th><th>Amount</th><th>Status</th></tr></thead><tbody>${state.data.invoices.map(i=>`<tr><td><div class="table-primary">${escapeHTML(i.id)}</div><div class="table-secondary">${escapeHTML(i.description)}</div></td><td>${escapeHTML(i.date)}</td><td>${escapeHTML(i.due)}</td><td class="invoice-total">${money(i.amount)}</td><td>${statusPill(i.status)}</td></tr>`).join("")}</tbody></table></div></section>`;
}
function messagesPage() {
  return `${heading("Messages","Stay in touch with your Northstar project team.")}
    <section class="card message-layout"><div class="message-list"><div class="message-person active"><div class="avatar">MC</div><div><strong>Maya Chen</strong><small>Project manager</small></div></div><div class="message-person"><div class="avatar">NS</div><div><strong>Northstar team</strong><small>Workspace updates</small></div></div></div>
    <div class="chat-area"><div class="chat-head">Maya Chen <span class="muted" style="font-weight:400">· Project manager</span></div><div class="chat-messages" id="chatMessages">${state.data.messages.map(m=>`<div class="bubble ${m.mine?"mine":""}">${escapeHTML(m.text)}<small>${escapeHTML(m.from)} · ${escapeHTML(m.time)}</small></div>`).join("")}</div><form class="chat-compose" id="chatForm"><input id="chatInput" placeholder="Write a message..." aria-label="Write a message" required><button class="btn btn-primary" type="submit">${icon("send")} Send</button></form></div></section>`;
}
function profilePage() {
  return `${heading("My profile","Manage your account information and preferences.")}
    <div class="grid profile-grid"><section class="card profile-card"><div class="profile-avatar">${initials(state.user.name)}</div><h3>${escapeHTML(state.user.name)}</h3><p>${escapeHTML(state.user.email)}</p><span class="status status-active">${state.user.role==="admin"?"Administrator":"Client account"}</span></section>
    <section class="card"><div class="card-head"><h3>Personal information</h3></div><form id="profileForm" class="profile-form"><div class="field"><label for="profileName">Full name</label><input id="profileName" value="${escapeHTML(state.user.name)}" required></div><div class="field"><label for="profileEmail">Email address</label><input id="profileEmail" type="email" value="${escapeHTML(state.user.email)}" required></div><div class="field full"><label for="profileCompany">Company</label><input id="profileCompany" value="Northstar Studio"></div><div class="field full"><label for="profileAbout">About</label><textarea id="profileAbout" placeholder="A little about your role...">Working with the Northstar team.</textarea></div><div class="field full"><button class="btn btn-primary" type="submit">Save changes</button></div></form></section></div>`;
}
function renderPage() {
  const pages = {dashboard:dashboardPage,projects:projectsPage,tickets:ticketsPage,documents:documentsPage,invoices:invoicesPage,messages:messagesPage,profile:profilePage};
  const titles = {dashboard:"Overview",projects:"Projects",tickets:"Support requests",documents:"Documents",invoices:"Invoices",messages:"Messages",profile:"My profile"};
  $("#pageContent").innerHTML = (pages[state.page] || dashboardPage)();
  $("#pageCrumb").textContent = titles[state.page] || "Overview";
  $$(".nav-item[data-page]").forEach(btn=>btn.classList.toggle("active",btn.dataset.page===state.page));
  if (state.page === "dashboard") drawChart();
  refreshIcons();
}
function drawChart() {
  const canvas = $("#progressChart");
  if (!canvas || !window.Chart) return;
  if (state.chart) state.chart.destroy();
  state.chart = new Chart(canvas, {
    type:"bar",
    data:{labels:state.data.projects.map(p=>p.name.length>18?p.name.slice(0,18)+"…":p.name),datasets:[{label:"Completion",data:state.data.projects.map(p=>p.progress),backgroundColor:"#737df0",borderRadius:7,barThickness:22}]},
    options:{responsive:true,maintainAspectRatio:false,indexAxis:"y",plugins:{legend:{display:false},tooltip:{callbacks:{label:ctx=>`${ctx.raw}% complete`}}},scales:{x:{min:0,max:100,grid:{color:"rgba(130,140,160,.12)"},ticks:{callback:v=>v+"%",font:{size:10}}},y:{grid:{display:false},ticks:{font:{size:10}}}}}
  });
}
function showApp() {
  $("#loginView").classList.add("hidden");
  $("#appView").classList.remove("hidden");
  $("#sidebarName").textContent=state.user.name;
  $("#sidebarRole").textContent=state.user.role==="admin"?"Administrator":"Client account";
  $("#sidebarAvatar").textContent=initials(state.user.name);
  $("#topAvatar").textContent=initials(state.user.name);
  $("#todayLabel").textContent=new Intl.DateTimeFormat("en-IN",{weekday:"short",day:"numeric",month:"short",year:"numeric"}).format(new Date());
  renderPage();
}
function login(event) {
  event.preventDefault();
  const email=$("#loginEmail").value.trim().toLowerCase();
  const password=$("#loginPassword").value;
  if (!email || !password) return;
  const isAdmin=email==="admin@northstar.demo";
  state.user={name:isAdmin?"Northstar Admin":email==="alex@northstar.demo"?"Alex Carter":email.split("@")[0].replace(/[._-]/g," ").replace(/\b\w/g,c=>c.toUpperCase()),email,role:isAdmin?"admin":"client"};
  sessionStorage.setItem("northstarUser",JSON.stringify(state.user));
  showApp();
  toast(`Welcome back, ${state.user.name.split(" ")[0]}!`);
}
function logout() {
  sessionStorage.removeItem("northstarUser");
  state.user=null;
  if(state.chart){state.chart.destroy();state.chart=null;}
  $("#appView").classList.add("hidden");
  $("#loginView").classList.remove("hidden");
  $("#loginPassword").value="";
}
function openModal(title, eyebrow, fields, onSubmit) {
  $("#modalTitle").textContent=title;
  $("#modalEyebrow").textContent=eyebrow;
  const form=$("#modalForm");
  form.innerHTML=fields+`<div class="modal-actions"><button type="button" class="btn btn-outline" id="cancelModal">Cancel</button><button type="submit" class="btn btn-primary">Save</button></div>`;
  $("#cancelModal").addEventListener("click",()=>$("#modal").close());
  form.onsubmit=(event)=>{event.preventDefault();const values=Object.fromEntries(new FormData(form).entries());onSubmit(values);$("#modal").close();};
  $("#modal").showModal();
  refreshIcons();
}
function field(name,label,placeholder="",type="text",required=true) {
  return `<div class="field"><label>${label}</label><input name="${name}" type="${type}" placeholder="${placeholder}" ${required?"required":""}></div>`;
}
function createProject() {
  openModal("Add project","PROJECTS",field("name","Project name","e.g. Customer portal") + field("owner","Project lead","e.g. Maya Chen") + field("due","Due date","","date"),v=>{
    state.data.projects.unshift({id:Date.now(),name:v.name,client:"Northstar Studio",owner:v.owner,status:"Planning",progress:0,due:v.due});
    saveData();renderPage();toast("Project added successfully.");
  });
}
function createTicket() {
  openModal("Create support request","SUPPORT",field("title","What do you need help with?","Briefly describe the issue")+
    `<div class="field"><label>Category</label><select name="category"><option>Website</option><option>Billing</option><option>Documents</option><option>Technical</option><option>Other</option></select></div>
    <div class="field"><label>Priority</label><select name="priority"><option>Low</option><option selected>Medium</option><option>High</option></select></div>`,v=>{
      state.data.tickets.unshift({id:Math.max(1000,...state.data.tickets.map(t=>Number(t.id)||0))+1,title:v.title,category:v.category,priority:v.priority,status:"Open",date:new Date().toISOString().slice(0,10)});
      saveData();renderPage();toast("Your support request was created.");
    });
}
function addDocument() {
  openModal("Add document details","DOCUMENTS",field("name","File name","e.g. Project notes.pdf")+field("type","File type","PDF document")+field("size","File size","e.g. 1.2 MB"),v=>{
    state.data.documents.unshift({...v,date:new Date().toLocaleDateString("en-IN",{month:"short",day:"2-digit",year:"numeric"})});
    saveData();renderPage();toast("Document added to the list. (Demo only — no file was uploaded.)");
  });
}
function handleAction(action, index) {
  if(action==="projects") {state.page="projects";renderPage();}
  if(action==="new-project") createProject();
  if(action==="new-ticket") createTicket();
  if(action==="upload-document") addDocument();
  if(action==="download-document") {
    const doc=state.data.documents[Number(index)];
    if(doc) toast(`${doc.name} — file preview is not available in this demo.`);
  }
}
function filterTable() {
  const search=($("#tableSearch")?.value||"").toLowerCase();
  const status=$("#statusFilter")?.value||"";
  $$("tbody tr").forEach(row=>{
    const matchText=(row.dataset.search||"").includes(search);
    const matchStatus=!status||row.dataset.status===status;
    row.style.display=matchText&&matchStatus?"":"none";
  });
}
function bindPageEvents() {
  $("#pageContent").addEventListener("click",event=>{
    const button=event.target.closest("[data-action]");
    if(button) handleAction(button.dataset.action,button.dataset.index);
  });
  $("#tableSearch")?.addEventListener("input",filterTable);
  $("#statusFilter")?.addEventListener("change",filterTable);
  $("#chatForm")?.addEventListener("submit",event=>{
    event.preventDefault();
    const input=$("#chatInput"),text=input.value.trim();
    if(!text)return;
    state.data.messages.push({from:"You",text,mine:true,time:new Date().toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})});
    saveData();renderPage();toast("Message sent.");
  });
  $("#profileForm")?.addEventListener("submit",event=>{
    event.preventDefault();
    state.user.name=$("#profileName").value.trim();
    state.user.email=$("#profileEmail").value.trim();
    sessionStorage.setItem("northstarUser",JSON.stringify(state.user));
    $("#sidebarName").textContent=state.user.name;
    $("#sidebarAvatar").textContent=initials(state.user.name);
    $("#topAvatar").textContent=initials(state.user.name);
    renderPage();toast("Profile updated.");
  });
}
document.addEventListener("DOMContentLoaded",()=>{
  $("#loginForm").addEventListener("submit",login);
  $("#logoutBtn").addEventListener("click",logout);
  $("#modalClose").addEventListener("click",()=>$("#modal").close());
  $("#themeToggle").addEventListener("click",()=>{
    document.body.classList.toggle("dark");
    localStorage.setItem("northstarDark",document.body.classList.contains("dark")?"1":"0");
    toast(document.body.classList.contains("dark")?"Dark mode enabled":"Light mode enabled");
  });
  if(localStorage.getItem("northstarDark")==="1")document.body.classList.add("dark");
  $$(".nav-item[data-page]").forEach(btn=>btn.addEventListener("click",()=>{
    state.page=btn.dataset.page;renderPage();$("#sidebar").classList.remove("open");
  }));
  $("#openSidebar").addEventListener("click",()=>$("#sidebar").classList.add("open"));
  $("#closeSidebar").addEventListener("click",()=>$("#sidebar").classList.remove("open"));
  $("#notificationBtn").addEventListener("click",()=>toast("You're all caught up!"));
  $("#pageContent").addEventListener("click",()=>{}); // Page content is re-rendered; delegation is attached below.
  document.addEventListener("click",event=>{
    if(event.target.closest("#pageContent")) bindPageEventsOnce();
  });
  let pageEventsBound=false;
  function bindPageEventsOnce(){if(!pageEventsBound){$("#pageContent").addEventListener("click",event=>{const b=event.target.closest("[data-action]");if(b)handleAction(b.dataset.action,b.dataset.index);});pageEventsBound=true;}}
  const savedUser=sessionStorage.getItem("northstarUser");
  if(savedUser){try{state.user=JSON.parse(savedUser);showApp();}catch{sessionStorage.removeItem("northstarUser");}}
  refreshIcons();
});
