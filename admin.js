const SUPABASE_URL="https://naeaddqpkhedqwmgqqme.supabase.co";
const SUPABASE_PUBLISHABLE_KEY="sb_publishable__p7FH1vEdQH8SYKczGO4Xg_sqQ2eO0A";
const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const AUTHORISED_ADMIN_EMAIL="thabisoputlane@gmail.com";
let activeTab="stores",adminUser=null;
const mallNames={"vaal-on-mall":"Vaal on Mall","botshabelo-on-mall":"Botshabelo on Mall"};
function message(id,text,error=false){const el=$(id);el.textContent=text;el.classList.toggle("error",error)}
function show(view){["#loginView","#deniedView","#dashboardView"].forEach(s=>$(s).hidden=s!==view);$("#signOutBtn").hidden=view!=="#dashboardView"}
async function signOut(){await db.auth.signOut();adminUser=null;show("#loginView")}
async function checkAdmin(){
 const {data:{session}}=await db.auth.getSession();
 if(!session){show("#loginView");return}
 if(String(session.user.email||"").toLowerCase()!==AUTHORISED_ADMIN_EMAIL){await db.auth.signOut();message("#loginMessage","This admin sign-in is restricted to the authorised administrator email.",true);show("#loginView");return}
 const {data,error}=await db.from("mall_admins").select("user_id").eq("user_id",session.user.id).maybeSingle();
 if(error||!data){$("#deniedMessage").textContent=error?"Could not verify admin access. Please try again.":"This signed-in account has not been assigned administrator access yet.";show("#deniedView");return}
 adminUser=session.user;show("#dashboardView");await refreshAll();
}
async function refreshAll(){await Promise.all([loadStats(),loadTab(activeTab)])}
async function loadStats(){
 const queries=await Promise.all([
 db.from("mall_destinations").select("slug",{count:"exact",head:true}),
 db.from("seller_profiles").select("id",{count:"exact",head:true}),
 db.from("stores").select("id",{count:"exact",head:true}),
 db.from("stores").select("id",{count:"exact",head:true}).eq("status","pending"),
 db.from("products").select("id",{count:"exact",head:true}),
 db.from("products").select("id",{count:"exact",head:true}).eq("status","pending"),
 db.from("skill_service_listings").select("id",{count:"exact",head:true}).eq("status","pending")
 ]);
 const ids=["#statMalls","#statSellers","#statStores","#statPendingStores","#statProducts","#statPendingProducts","#statPendingSkills"];
 queries.forEach((q,i)=>$(ids[i]).textContent=q.error?"—":String(q.count??0));
}
function setTab(tab){activeTab=tab;document.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));const meta={sellers:["SELLER MANAGEMENT","Seller accounts"],stores:["SELLER MANAGEMENT","Storefronts"],products:["LISTING MANAGEMENT","Products"],malls:["DESTINATION MANAGEMENT","Mall destinations"],advertising:["PROMOTION MANAGEMENT","Advertising board"],skills:["SKILLS DIRECTORY","Skills & Services"]}[tab];$("#panelEyebrow").textContent=meta[0];$("#panelTitle").textContent=meta[1];message("#actionMessage","");loadTab(tab)}
async function loadTab(tab){
 $("#adminContent").innerHTML='<div class="loading">Loading…</div>';
 if(tab==="sellers"){
 const {data,error}=await db.from("seller_profiles").select("id,display_name,created_at").order("created_at",{ascending:false});
 if(error)return fail(error);
 const ids=(data||[]).map(s=>s.id);
 let storeRows=[];
 if(ids.length){const result=await db.from("stores").select("owner_id,id,name,status").in("owner_id",ids);if(result.error)return fail(result.error);storeRows=result.data||[];}
 const grouped={};storeRows.forEach(s=>{(grouped[s.owner_id]??=[]).push(s)});
 $("#adminContent").innerHTML=data?.length?'<div class="record-list">'+data.map(s=>{const owned=grouped[s.id]||[];return '<article class="record"><div class="record-main"><span class="record-avatar">S</span><div class="record-copy"><strong>'+esc(s.display_name||"Seller")+'</strong><small>Seller account · Joined '+new Date(s.created_at).toLocaleDateString()+' · '+owned.length+' storefront(s)</small><small>Account reference: '+esc(s.id)+'</small></div></div><div class="record-controls">'+(owned.length?owned.map(st=>'<span class="status status-'+esc(st.status)+'">'+esc(st.name)+' · '+esc(st.status)+'</span>').join(""):'<span class="status">No storefront yet</span>')+'</div></article>'}).join("")+'</div>':'<div class="empty">No seller profiles have been created yet. Seller accounts appear here after they sign in.</div>';
 }else if(tab==="stores"){
 const {data,error}=await db.from("stores").select("id,name,slug,description,logo_url,mall_slug,status,created_at").order("created_at",{ascending:false});
 if(error)return fail(error);
 $("#adminContent").innerHTML=data?.length?'<div class="record-list">'+data.map(s=>'<article class="record"><div class="record-main">'+(s.logo_url?'<img class="record-avatar" src="'+esc(s.logo_url)+'" alt="">':'<span class="record-avatar">'+esc(s.name.slice(0,1).toUpperCase())+'</span>')+'<div class="record-copy"><strong>'+esc(s.name)+'</strong><small>'+esc(mallNames[s.mall_slug]||s.mall_slug)+' · /'+esc(s.slug)+' · '+esc(s.description||"No description")+'</small></div></div><div class="record-controls"><span class="status status-'+esc(s.status)+'">'+esc(s.status)+'</span><select aria-label="Store status" id="store-status-'+s.id+'">'+["pending","approved","rejected","suspended"].map(v=>'<option '+(s.status===v?'selected':'')+' value="'+v+'">'+v+'</option>').join("")+'</select><button class="save-btn" data-save-store="'+s.id+'">Save</button></div></article>').join("")+'</div>':'<div class="empty">No seller storefronts have been submitted yet.</div>';
 }else if(tab==="products"){
 const {data,error}=await db.from("products").select("id,name,description,category,price,currency,image_url,status,store_id,stores(name,mall_slug)").order("created_at",{ascending:false});
 if(error)return fail(error);
 $("#adminContent").innerHTML=data?.length?'<div class="record-list">'+data.map(p=>'<article class="record"><div class="record-main">'+(p.image_url?'<img class="record-avatar" src="'+esc(p.image_url)+'" alt="">':'<span class="record-avatar">P</span>')+'<div class="record-copy"><strong>'+esc(p.name)+'</strong><small>'+esc(p.stores?.name||"Store")+' · '+esc(p.category||"General")+' · R '+Number(p.price).toFixed(2)+'</small></div></div><div class="record-controls"><span class="status status-'+esc(p.status)+'">'+esc(p.status)+'</span><select aria-label="Product status" id="product-status-'+p.id+'">'+["pending","approved","rejected","archived"].map(v=>'<option '+(p.status===v?'selected':'')+' value="'+v+'">'+v+'</option>').join("")+'</select><button class="save-btn" data-save-product="'+p.id+'">Save</button></div></article>').join("")+'</div>':'<div class="empty">No product listings have been submitted yet.</div>';
 }else if(tab==="skills"){
 const {data,error}=await db.from("skill_service_listings").select("id,display_name,service_title,category,description,suburb,city,province,phone_number,whatsapp_number,photo_urls,status,created_at").order("created_at",{ascending:false});
 if(error)return fail(error);
 $("#adminContent").innerHTML=data?.length?'<div class="record-list">'+data.map(s=>'<article class="record"><div class="record-main">'+(s.photo_urls?.[0]?'<img class="record-avatar" src="'+esc(s.photo_urls[0])+'" alt="">':'<span class="record-avatar">S</span>')+'<div class="record-copy"><strong>'+esc(s.service_title)+'</strong><small>'+esc(s.display_name)+' · '+esc(s.category)+'</small><small>'+esc(s.suburb)+', '+esc(s.city)+', '+esc(s.province)+'</small><small>'+esc(s.description||"No description")+'</small>'+(s.photo_urls?.length?'<small>'+s.photo_urls.length+' work photo(s) attached</small>':'<small>No work photos attached</small>')+'</div></div><div class="record-controls"><span class="status status-'+esc(s.status)+'">'+esc(s.status)+'</span><select aria-label="Skill profile status" id="skill-status-'+s.id+'">'+["pending","approved","rejected","suspended"].map(v=>'<option '+(s.status===v?'selected':'')+' value="'+v+'">'+v+'</option>').join("")+'</select><button class="save-btn" data-save-skill="'+s.id+'">Save</button></div></article>').join("")+'</div>':'<div class="empty">No skill and service profiles have been submitted yet.</div>';
 }else if(tab==="advertising"){
 const {data,error}=await db.from("mall_advertisements").select("*").order("sort_order").order("created_at",{ascending:false});
 if(error)return fail(error);
 $("#adminContent").innerHTML='<form id="adCreateForm" class="ad-create-form"><h3>Add an advertisement</h3><label>Advertisement title<input name="title" maxlength="120" required placeholder="Campaign or business name"></label><label>Advertisement media (maximum 50 MB)</label><div class="ad-media-choices"><button type="button" class="secondary-btn" id="chooseAdImage">Choose image</button><button type="button" class="secondary-btn" id="chooseAdVideo">Choose video</button></div><input id="adImageFile" type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" hidden><input id="adVideoFile" type="file" accept="video/mp4,video/webm,.mp4,.webm" hidden><p id="adSelectedMediaName" class="muted">No media selected yet.</p><div id="adMediaPreview" class="ad-media-preview" hidden aria-live="polite"></div><label>Advertising placement<select name="placement"><option value="footer1">Footer 1 · Malls page</option><option value="footer2">Footer 2 · Stores page</option><option value="mall">Mall detail advertising board</option></select></label><label>Mall destination (only for mall detail advertising)<select name="mall_slug"><option value="">Choose a mall</option><option value="vaal-on-mall">Vaal on Mall</option><option value="botshabelo-on-mall">Botshabelo on Mall</option></select></label><label>Click-through link (optional)<input name="click_url" type="url" placeholder="https://example.com"></label><label>Display order<input name="sort_order" type="number" value="0"></label><button class="primary-btn" type="submit">Upload advertisement</button><p class="message" id="adFormMessage" role="status"></p></form><h3 class="ad-list-heading">Advertising board</h3>'+(data?.length?'<div class="record-list">'+data.map(ad=>'<article class="record ad-record"><div class="record-main">'+(ad.media_type==="video"?'<video class="record-avatar ad-preview" src="'+esc(ad.video_url)+'" muted playsinline controls preload="metadata"></video>':'<img class="record-avatar ad-preview" src="'+esc(ad.image_url||"")+'" alt="">')+'<div class="record-copy"><strong>'+esc(ad.title)+'</strong><small>'+(ad.media_type==="video"?"VIDEO":"IMAGE")+' · '+(ad.placement==="footer1"?"Footer 1 · Malls page":ad.placement==="footer2"?"Footer 2 · Stores page":(mallNames[ad.mall_slug]||ad.mall_slug||"Mall detail"))+' · '+(ad.is_active?'Active':'Paused')+'</small></div></div><div class="record-controls"><label class="toggle-label"><input type="checkbox" data-ad-active="'+ad.id+'" '+(ad.is_active?'checked':'')+'> Active</label><button class="save-btn" data-ad-delete="'+ad.id+'">Delete</button></div></article>').join("")+'</div>':'<div class="empty">No advertisements yet. Upload your first campaign above.</div>');
 }else{
 const {data,error}=await db.from("mall_destinations").select("slug,name,city,province,is_active,image_url").order("name");
 if(error)return fail(error);
 $("#adminContent").innerHTML=data?.length?'<div class="record-list">'+data.map(m=>'<article class="record destination-record"><div class="record-copy" style="width:100%"><strong>'+esc(m.name)+'</strong><small>'+esc(m.slug)+' · Destination visibility and display details</small><form class="destination-edit" data-mall-form="'+esc(m.slug)+'"><label>Display name<input name="name" maxlength="80" required value="'+esc(m.name)+'"></label><label>City / town<input name="city" maxlength="80" required value="'+esc(m.city)+'"></label><label>Province<input name="province" maxlength="80" required value="'+esc(m.province)+'"></label><label class="destination-photo-label">Mall front photo (JPG, PNG or WebP · max 8 MB)<input type="file" name="front_photo" accept="image/jpeg,image/png,image/webp" data-mall-photo>'+(m.image_url?'<span class="destination-photo-preview"><img src="'+esc(m.image_url)+'" alt="Current mall front photo"></span>':'<span class="destination-photo-empty">No mall front photo uploaded yet.</span>')+'</label><div class="record-controls"><label class="toggle-label"><input type="checkbox" name="is_active" '+(m.is_active?'checked':'')+'> Visible to public</label><button class="save-btn" type="submit">Save destination</button></div></form></div></article>').join("")+'</div>':'<div class="empty">No mall destinations found.</div>';
 }
}
function fail(error){$("#adminContent").innerHTML='<div class="empty">Could not load this section: '+esc(error.message)+'</div>'}
async function saveStatus(table,id,status){
 const allowed=table==="stores"?["pending","approved","rejected","suspended"]:["pending","approved","rejected","archived"];
 if(!allowed.includes(status))return;
 const {error}=await db.from(table).update({status,updated_at:new Date().toISOString()}).eq("id",id);
 if(error){message("#actionMessage",error.message,true);return}
 message("#actionMessage","Saved successfully.");await refreshAll();
}
let selectedMediaUrl=null,selectedMediaFile=null;
document.addEventListener("click",e=>{
 if(e.target.closest("#chooseAdImage")){$("#adImageFile")?.click();return}
 if(e.target.closest("#chooseAdVideo")){$("#adVideoFile")?.click();return}
});
document.addEventListener("change",e=>{
 if(e.target.matches("[data-mall-photo]")){const file=e.target.files&&e.target.files[0],label=e.target.closest("label");if(!file||!label)return;let preview=label.querySelector(".destination-photo-preview");if(!preview){preview=document.createElement("span");preview.className="destination-photo-preview";label.appendChild(preview)}const url=URL.createObjectURL(file);preview.innerHTML='<img alt="New mall front photo preview" src="'+url+'">' ;return}
 if(!e.target.matches("#adImageFile,#adVideoFile"))return;
 const file=e.target.files&&e.target.files[0],box=$("#adMediaPreview"),name=$("#adSelectedMediaName");
 if(!file)return;
 selectedMediaFile=file;
 if(selectedMediaUrl)URL.revokeObjectURL(selectedMediaUrl);
 selectedMediaUrl=URL.createObjectURL(file);
 const isVideo=e.target.id==="adVideoFile";
 name.textContent=(isVideo?"Video selected: ":"Image selected: ")+file.name;
 box.hidden=false;
 box.innerHTML=isVideo
  ? '<video controls playsinline muted preload="metadata" src="'+esc(selectedMediaUrl)+'"></video><p>'+esc(file.name)+' · '+(file.size/1024/1024).toFixed(1)+' MB</p>'
  : '<img alt="Selected advertisement preview" src="'+esc(selectedMediaUrl)+'"><p>'+esc(file.name)+' · '+(file.size/1024/1024).toFixed(1)+' MB</p>';
});
document.addEventListener("click",async e=>{
 const del=e.target.closest("[data-ad-delete]");if(del){if(!confirm("Delete this advertisement from the board?"))return;del.disabled=true;const {error}=await db.from("mall_advertisements").delete().eq("id",del.dataset.adDelete);if(error){message("#actionMessage",error.message,true);del.disabled=false;return}message("#actionMessage","Advertisement deleted.");await loadTab("advertising");return}
 const toggle=e.target.closest("[data-ad-active]");if(toggle){const {error}=await db.from("mall_advertisements").update({is_active:toggle.checked,updated_at:new Date().toISOString()}).eq("id",toggle.dataset.adActive);if(error){message("#actionMessage",error.message,true);toggle.checked=!toggle.checked}else message("#actionMessage","Advertising board updated.");return}
 const s=e.target.closest("[data-save-store]");if(s){s.disabled=true;await saveStatus("stores",s.dataset.saveStore,$("#store-status-"+s.dataset.saveStore).value);return}
 const p=e.target.closest("[data-save-product]");if(p){p.disabled=true;await saveStatus("products",p.dataset.saveProduct,$("#product-status-"+p.dataset.saveProduct).value);return}
 const sk=e.target.closest("[data-save-skill]");if(sk){sk.disabled=true;await saveStatus("skill_service_listings",sk.dataset.saveSkill,$("#skill-status-"+sk.dataset.saveSkill).value);return}
 const t=e.target.closest("[data-tab]");if(t)setTab(t.dataset.tab);
});
document.addEventListener("submit",async e=>{
 if(e.target.matches("#adCreateForm")){
  e.preventDefault();
  const form=e.target,fd=new FormData(form),file=selectedMediaFile,title=String(fd.get("title")||"").trim(),raw=String(fd.get("click_url")||"").trim();
  if(!file||!file.size){message("#adFormMessage","Choose an image or video to upload.",true);return}
  if(file.size>50*1024*1024){message("#adFormMessage","Media must be 50 MB or smaller.",true);return}
  const ext=(String(file.name||"").split(".").pop()||"").toLowerCase();
  const mimeByExt={"jpg":"image/jpeg","jpeg":"image/jpeg","png":"image/png","webp":"image/webp","mp4":"video/mp4","webm":"video/webm"};
  const detectedMime=String(file.type||"").toLowerCase();
  const uploadMime=detectedMime||mimeByExt[ext]||"";
  const acceptedMime=["image/jpeg","image/png","image/webp","video/mp4","video/webm"];
  const acceptedExtension=["jpg","jpeg","png","webp","mp4","webm"];
  if(!acceptedMime.includes(uploadMime)&&!acceptedExtension.includes(ext)){message("#adFormMessage","This file format is not supported. Choose an MP4 or WebM video (or JPG, PNG or WebP image). File type detected: "+(detectedMime||"not reported")+".",true);return}
  const finalMime=acceptedMime.includes(uploadMime)?uploadMime:mimeByExt[ext];
  if(!finalMime){message("#adFormMessage","Could not identify this media file. Please choose an MP4 or WebM video.",true);return}
  let click_url=null;
  if(raw){try{const u=new URL(raw);if(!["http:","https:"].includes(u.protocol))throw 0;click_url=u.href}catch{message("#adFormMessage","Enter a valid http or https link.",true);return}}
  const media_type=finalMime.startsWith("video/")?"video":"image";
  const btn=form.querySelector("button[type=submit]");btn.disabled=true;
  let uploadFile=file,uploadContentType=finalMime,uploadName=String(file.name||("advertisement."+ext));
  if(media_type==="image"){
   if(typeof window.optimizeMallImage!=="function"){btn.disabled=false;message("#adFormMessage","Image optimiser is still loading. Refresh the page and try again.",true);return}
   message("#adFormMessage","Optimising advertisement image…");
   try{uploadFile=await window.optimizeMallImage(file,{maxWidth:1600,maxHeight:1200});uploadContentType="image/webp";uploadName=uploadFile.name}
   catch(err){btn.disabled=false;message("#adFormMessage",err.message||"Could not optimise this advertisement image.",true);return}
  }
  message("#adFormMessage","Uploading "+media_type+" advertisement…");
  const safeName=uploadName.replace(/[^a-zA-Z0-9._-]/g,"_");
  const path=adminUser.id+"/advertising/"+crypto.randomUUID()+"-"+safeName;
  const upload=await db.storage.from("mall-store-assets").upload(path,uploadFile,{cacheControl:"3600",upsert:false,contentType:uploadContentType});
  if(upload.error){btn.disabled=false;message("#adFormMessage",upload.error.message,true);return}
  const publicUrl=db.storage.from("mall-store-assets").getPublicUrl(path).data.publicUrl;
  const placement=String(fd.get("placement")||"footer1"),selectedMall=String(fd.get("mall_slug")||"");if(placement==="mall"&&!selectedMall){btn.disabled=false;message("#adFormMessage","Choose a mall for mall detail advertising.",true);return}const payload={title,placement,media_type,image_url:media_type==="image"?publicUrl:null,video_url:media_type==="video"?publicUrl:null,click_url,mall_slug:placement==="mall"?selectedMall:null,sort_order:Number(fd.get("sort_order")||0),created_by:adminUser.id,is_active:true};
  const saved=await db.from("mall_advertisements").insert(payload);btn.disabled=false;
  if(saved.error){message("#adFormMessage",saved.error.message,true);return}
  form.reset();selectedMediaFile=null;if(selectedMediaUrl){URL.revokeObjectURL(selectedMediaUrl);selectedMediaUrl=null}message("#actionMessage",media_type==="video"?"Video advertisement added to the board.":"Image advertisement added to the board.");await loadTab("advertising");return
 }
 if(e.target.matches("#adminLogin")){e.preventDefault();if($("#adminEmail").value.trim().toLowerCase()!==AUTHORISED_ADMIN_EMAIL){message("#loginMessage","Use the authorised administrator email.",true);return}message("#loginMessage","Signing in…");const {error}=await db.auth.signInWithPassword({email:AUTHORISED_ADMIN_EMAIL,password:$("#adminPassword").value});if(error){message("#loginMessage",error.message,true);return}await checkAdmin()}
 if(e.target.matches("[data-mall-form]")){e.preventDefault();const f=e.target,fd=new FormData(f),slug=f.dataset.mallForm,file=fd.get("front_photo");const payload={name:String(fd.get("name")).trim(),city:String(fd.get("city")).trim(),province:String(fd.get("province")).trim(),is_active:fd.get("is_active")==="on"};const btn=f.querySelector("button");btn.disabled=true;message("#actionMessage","Saving "+slug.replace(/-/g," ")+" destination…");if(file&&file.size){const allowed=["image/jpeg","image/png","image/webp"];if(!allowed.includes(file.type)){btn.disabled=false;message("#actionMessage","Choose a JPG, PNG or WebP image.",true);return}if(file.size>8*1024*1024){btn.disabled=false;message("#actionMessage","Mall front photos must be 8 MB or smaller.",true);return}if(typeof window.optimizeMallImage!=="function"){btn.disabled=false;message("#actionMessage","Image optimiser is still loading. Refresh the page and try again.",true);return}let optimised;try{optimised=await window.optimizeMallImage(file,{maxWidth:1000,maxHeight:1400})}catch(err){btn.disabled=false;message("#actionMessage",err.message||"Could not optimise this photo.",true);return}const path=adminUser.id+"/destinations/"+slug+"/"+crypto.randomUUID()+".webp";const upload=await db.storage.from("mall-store-assets").upload(path,optimised,{cacheControl:"3600",upsert:false,contentType:"image/webp"});if(upload.error){btn.disabled=false;message("#actionMessage",upload.error.message,true);return}payload.image_url=db.storage.from("mall-store-assets").getPublicUrl(path).data.publicUrl}const {error}=await db.from("mall_destinations").update(payload).eq("slug",slug);btn.disabled=false;if(error){message("#actionMessage",error.message,true);return}message("#actionMessage","Destination updated"+(payload.image_url?" with new mall front photo.":"."));await refreshAll()}
});
$("#signOutBtn").addEventListener("click",signOut);$("#deniedSignOut").addEventListener("click",signOut);$("#refreshBtn").addEventListener("click",refreshAll);
$("#year").textContent=new Date().getFullYear();
db.auth.onAuthStateChange(()=>setTimeout(checkAdmin,0));
checkAdmin();
