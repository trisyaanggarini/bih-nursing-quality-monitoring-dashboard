(()=> {
  const groups = [
    {key:"education", title:"Latar belakang pendidikan", fields:[
      ["level","Pendidikan"],["year","Tahun lulus","number"],["institution","Nama institusi"]
    ]},
    {key:"experience", title:"Pengalaman kerja", fields:[
      ["institution","Rumah sakit / klinik"],["movement","Pindah / rotasi / mutasi"],["start","Mulai","month"],["end","Sampai","month"],["position","Posisi"]
    ]},
    {key:"internalActivities", title:"Kegiatan keperawatan internal", fields:[
      ["activity","Kegiatan / tim / komite"],["period","Periode"]
    ]},
    {key:"externalActivities", title:"Kegiatan keperawatan eksternal", fields:[
      ["activity","Kegiatan / tim / komite"],["period","Periode"]
    ]},
    {key:"internalTraining", title:"Pelatihan internal", fields:[
      ["subject","Materi"],["date","Tanggal","date"],["trainer","Nama pengajar"],["sign","Paraf / catatan"],["hours","Jumlah jam","number"]
    ]},
    {key:"externalTraining", title:"Pelatihan eksternal", fields:[
      ["subject","Materi"],["date","Tanggal","date"],["organizer","Penyelenggara"],["period","Periode"],["credit","Kredit SKP","number"]
    ]},
    {key:"recertification", title:"Rekaman sertifikasi ulang", fields:[
      ["topic","Topik"],["organizer","Penyelenggara"],["latest","Sertifikasi terkini","date"],["renewal1","Resertifikasi 1","date"],["renewal2","Resertifikasi 2","date"],["renewal3","Resertifikasi 3","date"]
    ]},
    {key:"achievements", title:"Catatan prestasi individu", fields:[
      ["date","Tanggal","date"],["achievement","Prestasi"],["supervisor","Atasan langsung / paraf"]
    ]},
    {key:"coaching", title:"Catatan coaching individu", fields:[
      ["date","Tanggal coaching","date"],["coaching","Pembinaan"],["target","Target perbaikan"],["nurseSign","Paraf perawat"],["supervisorSign","Paraf atasan langsung"],["signDate","Tanggal paraf","date"],["improvement","Perbaikan yang dicapai"],["evalDate","Tanggal evaluasi","date"]
    ]}
  ];
  const blank = () => ({profile:{},sections:Object.fromEntries(groups.map(g=>[g.key,[]]))});
  let loaded = blank();
  const root = () => document.getElementById("portfolioRoot");
  const esc = value => window.escapeHtml ? window.escapeHtml(String(value ?? "")) : String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function renderView(content) {
    const data=content||blank(), profile=data.profile||{};
    const profileFields=[["Nama lengkap","fullName"],["Tempat / tanggal lahir","placeDob"],["Nomor pegawai","employeeId"],["Tanggal masuk kerja","onboardDate"]];
    const profileHtml=profileFields.map(([label,key])=>'<div class="portfolio-view-item"><span>'+esc(label)+'</span><strong>'+esc(profile[key]||"—")+'</strong></div>').join("");
    const sectionHtml=groups.map(g=>{
      const rows=Array.isArray(data.sections?.[g.key])?data.sections[g.key]:[];
      const body=rows.length?rows.map((row,index)=>'<article class="portfolio-view-entry"><h4>Entri '+(index+1)+'</h4><div class="portfolio-view-grid">'+g.fields.map(([key,label])=>row[key]?'<div class="portfolio-view-item"><span>'+esc(label)+'</span><strong>'+esc(row[key])+'</strong></div>':'').join("")+'</div></article>').join(""):'<p class="portfolio-view-empty">Belum ada catatan tersimpan.</p>';
      return '<section class="panel portfolio-section"><h3>'+esc(g.title)+'</h3>'+body+'</section>';
    }).join("");
    document.getElementById("portfolioView").innerHTML='<section class="portfolio-view-cover"><p>NURSING E-PORTOFOLIO</p><h1>'+esc(profile.fullName||"Portofolio Keperawatan")+'</h1><span>Portofolio profesional keperawatan</span></section><section class="panel portfolio-section"><h3>Informasi pribadi</h3><div class="portfolio-view-grid">'+profileHtml+'</div></section>'+sectionHtml;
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
    sectionHost.innerHTML=groups.map(g=>'<section class="panel portfolio-section"><div class="portfolio-section-head"><h3>'+esc(g.title)+'</h3><button type="button" class="secondary" data-add="'+g.key+'">Tambah catatan</button></div><div id="portfolioRows-'+g.key+'"></div></section>').join("");
    root().querySelectorAll("[data-p-profile]").forEach(input=>input.value=profile[input.dataset.pProfile] || "");
    for (const g of groups) {
      const host=document.getElementById("portfolioRows-"+g.key);
      const rows=Array.isArray(data.sections?.[g.key]) ? data.sections[g.key] : [];
      host.innerHTML=rows.length ? rows.map((row,index)=>'<div class="portfolio-entry" data-p-row="'+g.key+'"><div class="portfolio-entry-head"><strong>Entri '+(index+1)+'</strong><button type="button" class="secondary portfolio-remove" data-remove="'+g.key+'">Hapus</button></div><div class="portfolio-entry-grid">'+g.fields.map(([key,label,type])=>'<label>'+esc(label)+'<input type="'+(type||"text")+'" data-p-field="'+key+'" value="'+esc(row[key]||"")+'" '+(type==="number"?'min="0" step="any"':"")+'></label>').join("")+'</div></div>').join("") : '<div class="portfolio-empty">Belum ada catatan. Pilih “Tambah catatan” untuk mengisi.</div>';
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
    if(!supabaseClient || !currentSession){message("Sesi login tidak ditemukan. Silakan masuk kembali.","error");return}
    message("Memuat portofolio pribadi…");
    try {
      const request=supabaseClient.from("nursing_portfolios").select("content,updated_at").eq("user_id",currentSession.user.id).maybeSingle();
      const timeout=new Promise((_,reject)=>setTimeout(()=>reject(new Error("Pemuatan melewati batas waktu. Periksa koneksi lalu coba buka ulang portofolio.")),15000));
      const {data,error}=await Promise.race([request,timeout]);
      if(error)throw error;
      loaded=data?.content || blank();draw(loaded);
      if(data?.content){renderView(loaded);setMode("view");}else{setMode("edit");}
      message(data?.updated_at ? "Portofolio tersimpan • "+new Date(data.updated_at).toLocaleString("id-ID") : "Belum ada data tersimpan. Isi bagian yang diperlukan lalu simpan.","");
    } catch(error) {
      draw(loaded||blank());setMode("edit");
      message("Portofolio belum dapat dimuat: "+(error?.message||"periksa koneksi Supabase dan coba lagi."),"error");
    }
  }
  window.openNursingPortfolio=load;
  document.addEventListener("click",async event=>{
    const add=event.target.closest("[data-add]");
    if(add){const g=groups.find(x=>x.key===add.dataset.add);if(!g)return;const draft=collect();const rows=draft.sections[g.key]||[];rows.push({});draft.sections[g.key]=rows;loaded=draft;draw(loaded);setMode("edit");return}
    const remove=event.target.closest("[data-remove]");
    if(remove){const g=groups.find(x=>x.key===remove.dataset.remove);if(!g)return;const row=remove.closest("[data-p-row]");const rows=Array.from(document.querySelectorAll('[data-p-row="'+g.key+'"]'));const idx=rows.indexOf(row);const draft=collect();if(idx>=0)(draft.sections[g.key]||[]).splice(idx,1);loaded=draft;draw(loaded);setMode("edit");return}
    if(event.target.closest("#savePortfolio")) {
      if(!supabaseClient || !currentSession){message("Sesi login tidak ditemukan. Silakan masuk kembali.","error");return}
      const button=document.getElementById("savePortfolio");button.disabled=true;message("Menyimpan portofolio…");
      const content=collect();
      const {error}=await supabaseClient.from("nursing_portfolios").upsert({user_id:currentSession.user.id,content,updated_at:new Date().toISOString()},{onConflict:"user_id"});
      button.disabled=false;
      if(error){message("Gagal menyimpan portofolio: "+error.message,"error");return}
      loaded=content;renderView(content);setMode("view");message("Portofolio berhasil disimpan dan siap dilihat.","success");
    }
    if(event.target.closest("#editPortfolio")){draw(loaded);setMode("edit");message("Mode edit portofolio.");return}
    if(event.target.closest("#printPortfolio"))window.print();
    if(event.target.closest("#backToMenu")){document.getElementById("portfolioPanel").hidden=true;document.getElementById("homePanel").hidden=false}
  });
})();