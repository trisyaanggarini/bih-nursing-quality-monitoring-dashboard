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
    const {data,error}=await supabaseClient.from("nursing_portfolios").select("content,updated_at").eq("user_id",currentSession.user.id).maybeSingle();
    if(error){message("Portofolio belum dapat dimuat: "+error.message,"error");draw(blank());return}
    loaded=data?.content || blank();draw(loaded);
    message(data?.updated_at ? "Terakhir disimpan "+new Date(data.updated_at).toLocaleString("id-ID") : "Belum ada data tersimpan. Isi bagian yang diperlukan lalu simpan.","");
  }
  window.openNursingPortfolio=load;
  document.addEventListener("click",async event=>{
    const add=event.target.closest("[data-add]");
    if(add){const g=groups.find(x=>x.key===add.dataset.add);if(!g)return;const rows=loaded.sections?.[g.key]||[];rows.push({});loaded.sections[g.key]=rows;draw(loaded);return}
    const remove=event.target.closest("[data-remove]");
    if(remove){const g=groups.find(x=>x.key===remove.dataset.remove);if(!g)return;const row=remove.closest("[data-p-row]");const rows=Array.from(document.querySelectorAll('[data-p-row="'+g.key+'"]'));const idx=rows.indexOf(row);if(idx>=0)(loaded.sections[g.key]||[]).splice(idx,1);draw(loaded);return}
    if(event.target.closest("#savePortfolio")) {
      if(!supabaseClient || !currentSession){message("Sesi login tidak ditemukan. Silakan masuk kembali.","error");return}
      const button=document.getElementById("savePortfolio");button.disabled=true;message("Menyimpan portofolio…");
      const content=collect();
      const {error}=await supabaseClient.from("nursing_portfolios").upsert({user_id:currentSession.user.id,content,updated_at:new Date().toISOString()},{onConflict:"user_id"});
      button.disabled=false;
      if(error){message("Gagal menyimpan portofolio: "+error.message,"error");return}
      loaded=content;message("Portofolio berhasil disimpan "+new Date().toLocaleString("id-ID"),"success");
    }
    if(event.target.closest("#printPortfolio"))window.print();
    if(event.target.closest("#backToMenu")){document.getElementById("portfolioPanel").hidden=true;document.getElementById("homePanel").hidden=false}
  });
})();