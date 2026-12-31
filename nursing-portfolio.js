(()=> {
  const groups = [
    {key:"education", title:"Education", fields:[
      ["level","Degree / qualification"],["year","Graduation year","number"],["institution","Institution"]
    ]},
    {key:"experience", title:"Work experience", fields:[
      ["institution","Hospital / clinic"],["movement","Transfer / rotation / reassignment"],["start","Start date","month"],["end","End date","month"],["position","Position"]
    ]},
    {key:"internalActivities", title:"Internal nursing activities", fields:[
      ["activity","Activity / team / committee"],["period","Period"]
    ]},
    {key:"externalActivities", title:"External nursing activities", fields:[
      ["activity","Activity / team / committee"],["period","Period"]
    ]},
    {key:"internalTraining", title:"Internal training", fields:[
      ["subject","Subject"],["date","Date","date"],["trainer","Instructor"],["sign","Signature / notes"],["hours","Hours","number"]
    ]},
    {key:"externalTraining", title:"External training", fields:[
      ["subject","Subject"],["date","Date","date"],["organizer","Organizer"],["period","Period"],["credit","Continuing education credits","number"]
    ]},
    {key:"recertification", title:"Recertification record", fields:[
      ["topic","Topic"],["organizer","Organizer"],["latest","Current certification","date"],["renewal1","Recertification 1","date"],["renewal2","Recertification 2","date"],["renewal3","Recertification 3","date"]
    ]},
    {key:"achievements", title:"Individual achievements", fields:[
      ["date","Date","date"],["achievement","Achievement"],["supervisor","Direct supervisor / signature"]
    ]},
    {key:"coaching", title:"Individual coaching notes", fields:[
      ["date","Coaching date","date"],["coaching","Coaching / guidance"],["target","Improvement target"],["nurseSign","Nurse signature"],["supervisorSign","Supervisor signature"],["signDate","Signature date","date"],["improvement","Improvements achieved"],["evalDate","Evaluation date","date"]
    ]}
  ];
  const blank = () => ({profile:{},sections:Object.fromEntries(groups.map(g=>[g.key,[]]))});
  let loaded = blank();
  const root = () => document.getElementById("portfolioRoot");
  const esc = value => window.escapeHtml ? window.escapeHtml(String(value ?? "")) : String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function renderView(content) {
    const data=content||blank(), profile=data.profile||{};
    const profileFields=[["Full name","fullName"],["Place / date of birth","placeDob"],["Employee ID","employeeId"],["Employment start date","onboardDate"]];
    const profileHtml=profileFields.map(([label,key])=>'<div class="portfolio-view-item"><span>'+esc(label)+'</span><strong>'+esc(profile[key]||"—")+'</strong></div>').join("");
    const sectionHtml=groups.map(g=>{
      const rows=Array.isArray(data.sections?.[g.key])?data.sections[g.key]:[];
      const body=rows.length?rows.map((row,index)=>'<article class="portfolio-view-entry"><h4>Entry '+(index+1)+'</h4><div class="portfolio-view-grid">'+g.fields.map(([key,label])=>row[key]?'<div class="portfolio-view-item"><span>'+esc(label)+'</span><strong>'+esc(row[key])+'</strong></div>':'').join("")+'</div></article>').join(""):'<p class="portfolio-view-empty">No saved entries.</p>';
      return '<section class="panel portfolio-section"><h3>'+esc(g.title)+'</h3>'+body+'</section>';
    }).join("");
    document.getElementById("portfolioView").innerHTML='<section class="portfolio-view-cover"><p>NURSING E-PORTOFOLIO</p><h1>'+esc(profile.fullName||"Nursing Portfolio")+'</h1><span>Professional nursing portfolio</span></section><section class="panel portfolio-section"><h3>Informasi pribadi</h3><div class="portfolio-view-grid">'+profileHtml+'</div></section>'+sectionHtml;
  }
  function setMode(mode) {
    const viewing=mode==="view";
    document.getElementById("portfolioEditor").hidden=viewing;
    document.getElementById("portfolioView").hidden=!viewing;
    document.getElementById("savePortfolio").hidden=viewing;
    document.getElementById("editPortfolio").hidden=!viewing;
    document.getElementById("printPortfolio").hidden=!viewing;
  }
  function draw(content) {
    const data = content && typeof content==="object" ? content : blank();
    const profile = data.profile || {};
    const sectionHost=document.getElementById("portfolioSections");
    sectionHost.innerHTML=groups.map(g=>'<section class="panel portfolio-section"><div class="portfolio-section-head"><h3>'+esc(g.title)+'</h3><button type="button" class="secondary" data-add="'+g.key+'">Add entry</button></div><div id="portfolioRows-'+g.key+'"></div></section>').join("");
    root().querySelectorAll("[data-p-profile]").forEach(input=>input.value=profile[input.dataset.pProfile] || "");
    for (const g of groups) {
      const host=document.getElementById("portfolioRows-"+g.key);
      const rows=Array.isArray(data.sections?.[g.key]) ? data.sections[g.key] : [];
      host.innerHTML=rows.length ? rows.map((row,index)=>'<div class="portfolio-entry" data-p-row="'+g.key+'"><div class="portfolio-entry-head"><strong>Entry '+(index+1)+'</strong><button type="button" class="secondary portfolio-remove" data-remove="'+g.key+'">Remove</button></div><div class="portfolio-entry-grid">'+g.fields.map(([key,label,type])=>'<label>'+esc(label)+'<input type="'+(type||"text")+'" data-p-field="'+key+'" value="'+esc(row[key]||"")+'" '+(type==="number"?'min="0" step="any"':"")+'></label>').join("")+'</div></div>').join("") : '<div class="portfolio-empty">No entries yet. Select “Add entry” to begin.</div>';
    }
  }
  function collect() {
    const profile={};
    root().querySelectorAll("[data-p-profile]").forEach(input=>profile[input.dataset.pProfile]=input.value.trim());
    const sections={};
    for (const g of groups) sections[g.key]=Array.from(document.querySelectorAll('[data-p-row="'+g.key+'"]')).map(row=>Object.fromEntries(Array.from(row.querySelectorAll("[data-p-field]")).map(input=>[input.dataset.pField,input.value.trim()]))).filter(row=>Object.values(row).some(Boolean));
    return {profile,sections};
  }
  function message(text,kind="") {const el=document.getElementById("portfolioMessage");el.textContent=text;el.className="portfolio-message "+kind}
  async function load() {
    if(!supabaseClient || !currentSession){message("Sign-in session not found. Please sign in again.","error");return}
    message("Loading your portfolio…");
    try {
      const request=supabaseClient.from("nursing_portfolios").select("content,updated_at").eq("user_id",currentSession.user.id).maybeSingle();
      const timeout=new Promise((_,reject)=>setTimeout(()=>reject(new Error("Loading timed out. Check your connection and reopen the portfolio.")),15000));
      const {data,error}=await Promise.race([request,timeout]);
      if(error)throw error;
      loaded=data?.content || blank();draw(loaded);
      if(data?.content){renderView(loaded);setMode("view");}else{setMode("edit");}
      message(data?.updated_at ? "Portfolio saved • "+new Date(data.updated_at).toLocaleString("en-GB") : "No saved data yet. Complete the required sections and save.","");
    } catch(error) {
      draw(loaded||blank());setMode("edit");
      message("Unable to load portfolio: "+(error?.message||"periksa koneksi Supabase dan coba lagi."),"error");
    }
  }
  window.openNursingPortfolio=load;
  document.addEventListener("click",async event=>{
    const add=event.target.closest("[data-add]");
    if(add){const g=groups.find(x=>x.key===add.dataset.add);if(!g)return;const draft=collect();const rows=draft.sections[g.key]||[];rows.push({});draft.sections[g.key]=rows;loaded=draft;draw(loaded);setMode("edit");return}
    const remove=event.target.closest("[data-remove]");
    if(remove){const g=groups.find(x=>x.key===remove.dataset.remove);if(!g)return;const row=remove.closest("[data-p-row]");const rows=Array.from(document.querySelectorAll('[data-p-row="'+g.key+'"]'));const idx=rows.indexOf(row);const draft=collect();if(idx>=0)(draft.sections[g.key]||[]).splice(idx,1);loaded=draft;draw(loaded);setMode("edit");return}
    if(event.target.closest("#savePortfolio")) {
      if(!supabaseClient || !currentSession){message("Sign-in session not found. Please sign in again.","error");return}
      const button=document.getElementById("savePortfolio");button.disabled=true;message("Saving portfolio…");
      const content=collect();
      const {error}=await supabaseClient.from("nursing_portfolios").upsert({user_id:currentSession.user.id,content,updated_at:new Date().toISOString()},{onConflict:"user_id"});
      button.disabled=false;
      if(error){message("Unable to save portfolio: "+error.message,"error");return}
      loaded=content;renderView(content);setMode("view");message("Portfolio saved and ready to view.","success");
    }
    if(event.target.closest("#editPortfolio")){draw(loaded);setMode("edit");message("Portfolio editing mode.");return}
    if(event.target.closest("#printPortfolio"))window.print();
    if(event.target.closest("#backToMenu")){document.getElementById("portfolioPanel").hidden=true;document.getElementById("homePanel").hidden=false}
  });
})();