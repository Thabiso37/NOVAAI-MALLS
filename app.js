const SUPABASE_URL="https://naeaddqpkhedqwmgqqme.supabase.co";
const SUPABASE_PUBLISHABLE_KEY="sb_publishable__p7FH1vEdQH8SYKczGO4Xg_sqQ2eO0A";
let db=null;
try{if(window.supabase?.createClient)db=window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY)}catch(error){console.warn("NOVAAI MALLS connection is unavailable:",error)}
let malls=[
 {id:"vaal-on-mall",name:"Vaal on Mall",city:"Vanderbijlpark",province:"Gauteng",logo:"assets/vaal-on-mall.svg",description:"A digital shopping destination for independent businesses across the Vaal."},
 {id:"botshabelo-on-mall",name:"Botshabelo on Mall",city:"Botshabelo",province:"Free State",logo:"assets/botshabelo-on-mall.svg",description:"A digital shopping destination connecting shoppers with independent local sellers."}
];
const $=s=>document.querySelector(s);
const mallGrid=$("#mallGrid"),search=$("#mallSearch"),dialog=$("#detailDialog");
let authMode="login",currentUser=null,ownedStores=[],mallAdRotationTimer=null;
const escapeHtml=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const slugify=value=>value.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
function setFeedback(id,msg,isError=false){const el=$("#"+id);el.textContent=msg;el.classList.toggle("error",isError)}
async function loadMallDestinations(){
 if(!db){renderMalls();return}
 const {data,error}=await db.from("mall_destinations").select("slug,name,city,province,image_url").eq("is_active",true).order("name");
 if(error){console.warn("Could not load mall destinations:",error);renderMalls();return}
 const logos={"vaal-on-mall":"assets/vaal-on-mall.svg","botshabelo-on-mall":"assets/botshabelo-on-mall.svg"};
 malls=(data||[]).map(m=>({id:m.slug,name:m.name,city:m.city,province:m.province,image_url:m.image_url||null,logo:logos[m.slug]||"assets/favicon.svg",description:"A NOVAAI digital shopping destination for independent sellers."}));
 renderMalls();
}
function renderMalls(query=""){
 const filtered=malls.filter(m=>(m.name+" "+m.city+" "+m.province).toLowerCase().includes(query.toLowerCase()));
 $("#mallCount").textContent=filtered.length+" destination"+(filtered.length===1?"":"s");
 mallGrid.innerHTML=filtered.length?filtered.map((m,i)=>`<article class="mall-card" data-mall="${m.id}" tabindex="0" role="button" aria-label="Enter ${m.name}">${m.image_url?`<div class="mall-card-art mall-art-${i+1}"><img class="mall-front-photo" src="${escapeHtml(m.image_url)}" alt="${escapeHtml(m.name)} mall front photo" loading="lazy"></div>`:`<div class="mall-card-art mall-art-${i+1}" aria-hidden="true"><div class="mall-card-sky"></div><div class="mall-card-building"><div class="mall-card-roof"></div><div class="mall-card-glass"></div><div class="mall-card-entrance"></div><div class="mall-card-light"></div></div><div class="mall-card-palms"><i></i><i></i></div><span class="mall-card-art-label">NOVAAI DIGITAL DESTINATION</span></div>`}<div class="mall-card-footer"><span class="mall-card-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16l-1.4 13H5.4L4 8Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></svg></span><div class="mall-card-info"><h3>${escapeHtml(m.name)}</h3><span>${escapeHtml(m.city)} · ${escapeHtml(m.province)}</span><p>${i===0?"Shop local. Shop smart.":"More choice. Better shopping."}</p></div><span class="mall-enter-button">Enter Mall <b>›</b></span></div></article>`).join(""):'<div class="empty-state">No destinations match your search.</div>';
}
let currentMallId=null;
function showMallListing(){
 $("#mallDetailPage").hidden=true;
 $("#malls").hidden=false;
 $("#sellerArea").hidden=true;
 window.scrollTo({top:0,behavior:"smooth"});
}
async function loadMallAdvertisingBoard(mallId,host){
 if(mallAdRotationTimer){clearInterval(mallAdRotationTimer);mallAdRotationTimer=null}
 host.innerHTML='<div class="mall-ad-empty"><span>✦</span><b>Advertising board</b><small>Loading active advertisements…</small></div>';
 if(!db)return;
 const {data,error}=await db.from("mall_advertisements").select("id,title,media_type,image_url,video_url,click_url,sort_order,created_at").eq("is_active",true).or("mall_slug.is.null,mall_slug.eq."+mallId).order("sort_order",{ascending:true}).order("created_at",{ascending:false});
 if(currentMallId!==mallId||!host.isConnected)return;
 const ads=(data||[]).filter(ad=>(ad.media_type==="video"?ad.video_url:ad.image_url)&&/^https:\/\//i.test(ad.media_type==="video"?ad.video_url:ad.image_url));
 if(error||!ads.length){host.innerHTML='<div class="mall-ad-empty"><span>✦</span><b>Advertising board</b><small>Featured promotions will appear here.</small></div>';return}
 let index=0;
 const show=()=>{
  if(!host.isConnected)return;
  const ad=ads[index];
  const media=ad.media_type==="video"?'<video class="mall-ad-media" src="'+escapeHtml(ad.video_url)+'" autoplay muted playsinline loop></video>':'<img class="mall-ad-media" src="'+escapeHtml(ad.image_url)+'" alt="'+escapeHtml(ad.title||"Advertisement")+'" loading="eager">';
  const content='<div class="mall-ad-frame">'+media+'<span class="mall-ad-label">ADVERTISEMENT</span>'+(ad.title?'<span class="mall-ad-title">'+escapeHtml(ad.title)+'</span>':'')+'</div>';
  host.innerHTML=ad.click_url&&/^https:\/\//i.test(ad.click_url)?'<a class="mall-ad-link" href="'+escapeHtml(ad.click_url)+'" target="_blank" rel="noopener noreferrer" aria-label="Open '+escapeHtml(ad.title||"advertisement")+'">'+content+'</a>':content;
 };
 show();
 if(ads.length>1)mallAdRotationTimer=setInterval(()=>{index=(index+1)%ads.length;show()},10000);
}
async function openMall(id){
 const mall=malls.find(m=>m.id===id);if(!mall)return;
 currentMallId=id;
 $("#malls").hidden=true;
 $("#sellerArea").hidden=true;
 $("#mallDetailPage").hidden=false;
 const page=$("#mallDetailContent");
 page.innerHTML='<button type="button" class="mall-page-back" id="backToMallList">← All malls</button><div class="mall-page-hero"><div class="mall-interior-hero"><div class="interior-ceiling"></div><div class="interior-balcony"></div><div class="interior-shopfronts"><i></i><i></i><i></i><i></i><i></i></div><div class="interior-floor"></div><span class="interior-label">NOVAAI MALLS · '+escapeHtml(mall.city.toUpperCase())+'</span></div><div class="mall-page-title"><img src="'+mall.logo+'" alt=""><div><p class="eyebrow">'+escapeHtml(mall.city.toUpperCase())+' · '+escapeHtml(mall.province.toUpperCase())+'</p><h1>'+escapeHtml(mall.name)+'</h1><p>'+escapeHtml(mall.description)+'</p></div></div></div><section class="mall-advertising-section" aria-label="Mall advertising"><div class="mall-ad-heading"><span>✦</span><div><b>Advertising board</b><small>Promotions from our advertising partners</small></div></div><div class="mall-ad-display" id="mallAdvertisingBoard"><div class="mall-ad-empty"><span>✦</span><b>Advertising board</b><small>Loading active advertisements…</small></div></div></section><div class="mall-page-directory"><div class="store-section-heading"><span class="directory-count" id="storeCount">Loading…</span></div><div class="mall-store-list" id="liveStoreGrid"><p class="directory-loading">Loading stores…</p></div></div>';
 $("#backToMallList").addEventListener("click",showMallListing);
 loadMallAdvertisingBoard(id,$("#mallAdvertisingBoard"));

 if(!db){$("#liveStoreGrid").innerHTML='<p class="directory-loading">The store directory is reconnecting. Please try again shortly.</p>';$("#storeCount").textContent="";return}
 const {data:stores,error}=await db.from("stores").select("id,name,slug,description,logo_url").eq("mall_slug",id).eq("status","approved").order("created_at",{ascending:false});
 if(currentMallId!==id||$("#mallDetailPage").hidden)return;
 const grid=$("#liveStoreGrid");
 if(error){grid.innerHTML='<p class="directory-loading">Store directory is temporarily unavailable. Please try again.</p>';$("#storeCount").textContent="";return}
 $("#storeCount").textContent=(stores?.length||0)+" stores";
 if(!stores?.length){grid.innerHTML='<div class="no-live-stores"><span>✦</span><b>Be one of the first stores here.</b><p>This destination is ready for independent sellers. Approved stores will appear here automatically.</p></div>';return}
 const storeIds=stores.map(s=>s.id);
 const {data:mallProducts,error:mallProductsError}=storeIds.length?await db.from("products").select("id,store_id,name,price,image_url").in("store_id",storeIds).eq("status","approved").order("created_at",{ascending:false}):{data:[],error:null};
 if(mallProductsError)console.warn("Mall product previews could not be loaded:",mallProductsError.message);
 const productsByStore={};
 (mallProducts||[]).forEach(p=>{(productsByStore[p.store_id] ||= []).push(p)});
 grid.innerHTML=stores.map(s=>'<button class="mall-store-card" type="button" data-store="'+s.id+'" aria-label="Open '+escapeHtml(s.name)+' storefront"><span class="mall-store-picture-tile">'+(s.logo_url?'<img loading="lazy" src="'+escapeHtml(s.logo_url)+'" alt="">':'<span class="mall-store-picture-fallback" aria-hidden="true"></span>')+'</span><span class="mall-store-name">'+escapeHtml(s.name)+' store'+'</span><span class="mall-store-description">'+escapeHtml((s.description||"").trim().split(/\s+/).slice(0,25).join(" "))+'</span></button>').join("");
 grid.querySelectorAll("[data-store]").forEach(btn=>btn.addEventListener("click",()=>openStore(btn.dataset.store)));
}
async function openStore(storeId){
 if(!db)return;
 const page=$("#mallDetailContent");
 page.innerHTML='<button type="button" class="mall-page-back" id="backToMall">← Back to stores</button><p class="directory-loading">Opening storefront…</p>';
 $("#backToMall").addEventListener("click",()=>openMall(currentMallId));
 const {data:store,error}=await db.from("stores").select("id,name,description,logo_url").eq("id",storeId).eq("status","approved").single();
 if(error||!store){page.innerHTML='<button type="button" class="mall-page-back" id="backToMall">← Back to stores</button><p class="directory-loading">This storefront is unavailable.</p>';$("#backToMall").addEventListener("click",()=>openMall(currentMallId));return}
 const {data:products,error:productsError}=await db.from("products").select("id,name,description,price,image_url,category").eq("store_id",storeId).eq("status","approved").order("created_at",{ascending:false});
 if(productsError){page.innerHTML='<button type="button" class="mall-page-back" id="backToMall">← Back to stores</button><p class="directory-loading">Products could not be loaded. Please try again.</p>';$("#backToMall").addEventListener("click",()=>openMall(currentMallId));return}
 const rows=products||[];
 page.innerHTML='<button type="button" class="mall-page-back" id="backToMall">← Back to stores</button>'+
 '<section class="market-style-store">'+
 '<div class="market-style-banner">'+(store.logo_url?'<img src="'+escapeHtml(store.logo_url)+'" alt="'+escapeHtml(store.name)+' store image">':'<span class="market-style-monogram">'+escapeHtml(store.name.slice(0,1).toUpperCase())+'</span>')+'<button type="button" class="store-photo-share" id="shareStoreButton" aria-label="Share this store" title="Share this store"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><path d="m8.7 10.6 6.6-4.2M8.7 13.4l6.6 4.2"></path></svg></button></div>'+
 '<div class="market-style-identity"><div class="market-style-store-logo">'+(store.logo_url?'<img src="'+escapeHtml(store.logo_url)+'" alt="">':'<span>'+escapeHtml(store.name.slice(0,1).toUpperCase())+'</span>')+'</div><div class="market-style-store-info"><p class="eyebrow">INDEPENDENT STOREFRONT</p><h1>'+escapeHtml(store.name)+'</h1><p>'+escapeHtml(store.description||"Browse products from this independent seller.")+'</p><div class="market-style-store-meta"><span>✦ Approved store</span><span>'+rows.length+' product'+(rows.length===1?"":"s")+'</span></div></div></div>'+
 '<div class="market-style-products-head"><div><p class="eyebrow">SHOP THE COLLECTION</p><h2>Products from this Store</h2></div><span>'+rows.length+' available</span></div>'+
 '<div class="market-style-product-grid">'+(rows.length?rows.map(p=>'<article class="market-style-product-card">'+(p.image_url?'<img loading="lazy" src="'+escapeHtml(p.image_url)+'" alt="'+escapeHtml(p.name)+'">':'<div class="market-style-product-placeholder">N</div>')+'<div class="market-style-product-info"><small>'+escapeHtml(p.category||"General")+'</small><b>'+escapeHtml(p.name||"Product")+'</b><p>'+escapeHtml(p.description||"")+'</p><strong>R '+Number(p.price||0).toLocaleString("en-ZA",{minimumFractionDigits:2,maximumFractionDigits:2})+'</strong></div></article>').join(""):'<div class="market-style-empty"><b>No products available yet</b><p>This store has not published approved products. Check back soon.</p></div>')+'</div></section>';
 $("#backToMall").addEventListener("click",()=>openMall(currentMallId));
 $("#shareStoreButton").addEventListener("click",async()=>{
  const shareUrl=new URL(window.location.href);shareUrl.searchParams.set("store",store.id);
  const shareData={title:store.name+" | NOVAAI MALLS",text:"Visit "+store.name+" on NOVAAI MALLS.",url:shareUrl.toString()};
  try{if(navigator.share){await navigator.share(shareData)}else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(shareData.url);const b=$("#shareStoreButton");b.setAttribute("aria-label","Store link copied");b.title="Store link copied";setTimeout(()=>{if(b.isConnected){b.setAttribute("aria-label","Share this store");b.title="Share this store"}},2200)}else{window.prompt("Copy this store link:",shareData.url)}}catch(err){if(err.name!=="AbortError")window.prompt("Copy this store link:",shareData.url)}
 });
 window.scrollTo({top:0,behavior:"smooth"});
}
function showSeller(){ $("#malls").hidden=true;$("#mallDetailPage").hidden=true;$("#sellerArea").hidden=false;window.scrollTo(0,0);refreshAuth();}
function showMalls(){ $("#sellerArea").hidden=true;$("#mallDetailPage").hidden=true;$("#malls").hidden=false;window.scrollTo(0,0);}
function setAuthMode(mode){authMode=mode;const signup=mode==="signup";$("#showLogin").classList.toggle("active",!signup);$("#showSignup").classList.toggle("active",signup);$("#displayNameField").hidden=!signup;$("#sellerAuthSubmit").textContent=signup?"Create seller account":"Sign in";$("#sellerPassword").autocomplete=signup?"new-password":"current-password";setFeedback("sellerAuthFeedback","");}
async function refreshAuth(){
 if(!db){$("#sellerAuthCard").hidden=false;$("#sellerDashboard").hidden=true;setFeedback("sellerAuthFeedback","Seller services are reconnecting. Please refresh and try again.",true);return}
 const {data:{session}}=await db.auth.getSession();currentUser=session?.user||null;
 if(currentUser){
  const {error:profileError}=await db.from("seller_profiles").upsert({id:currentUser.id,display_name:String(currentUser.user_metadata?.display_name||"").slice(0,80)},{onConflict:"id"});
  if(profileError)console.warn("Seller profile sync failed:",profileError.message);
 }
 $("#sellerAuthCard").hidden=!!currentUser;$("#sellerDashboard").hidden=!currentUser;
 if(currentUser)await loadSellerDashboard();
}
async function loadSellerDashboard(){
 $("#sellerWelcome").textContent="Welcome"+(currentUser.user_metadata?.display_name?" "+currentUser.user_metadata.display_name:"");
 $("#sellerAccountEmail").textContent=currentUser.email||"";
 const {data:stores,error}=await db.from("stores").select("id,name,slug,mall_slug,status,created_at").eq("owner_id",currentUser.id).order("created_at",{ascending:false});
 if(error){setFeedback("storeFeedback",error.message,true);return}
 ownedStores=stores||[];
 $("#productStore").innerHTML=ownedStores.length?ownedStores.map(s=>'<option value="'+s.id+'">'+escapeHtml(s.name)+' · '+escapeHtml(s.status)+'</option>').join(""):'<option value="">Create a store first</option>';
 $("#sellerRecords").innerHTML=ownedStores.length?ownedStores.map(s=>'<div class="seller-record-row"><div><b>'+escapeHtml(s.name)+'</b><small>'+escapeHtml(malls.find(m=>m.id===s.mall_slug)?.name||s.mall_slug)+'</small></div><span class="status-pill status-'+s.status+'">'+escapeHtml(s.status)+'</span></div>').join(""):'<p class="directory-loading">You have not opened a storefront yet.</p>';
 const {data:products}=await db.from("products").select("id,name,status,price,store_id").eq("owner_id",currentUser.id).order("created_at",{ascending:false});
 if(products?.length)$("#sellerRecords").innerHTML+='<div class="seller-product-list"><b>Your product submissions</b>'+products.map(p=>'<div class="seller-record-row"><div><b>'+escapeHtml(p.name)+'</b><small>R '+Number(p.price).toFixed(2)+'</small></div><span class="status-pill status-'+p.status+'">'+escapeHtml(p.status)+'</span></div>').join("")+'</div>';
}
async function uploadAsset(file){
 if(!file)return null;
 if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>5*1024*1024)throw new Error("Use a JPG, PNG or WebP image up to 5 MB.");
 const ext=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg";
 const path=currentUser.id+"/"+crypto.randomUUID()+"."+ext;
 const {error}=await db.storage.from("mall-store-assets").upload(path,file,{upsert:false,contentType:file.type});
 if(error)throw error;
 return db.storage.from("mall-store-assets").getPublicUrl(path).data.publicUrl;
}
$("#mallSearch").addEventListener("input",()=>renderMalls(search.value.trim()));
mallGrid.addEventListener("click",e=>{const card=e.target.closest("[data-mall]");if(card)openMall(card.dataset.mall)});
mallGrid.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("[data-mall]")){e.preventDefault();openMall(e.target.dataset.mall)}});
$("#closeDialog").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
$("#sellerOpenButton").addEventListener("click",showSeller);
$("#backToMalls").addEventListener("click",showMalls);
$("#showLogin").addEventListener("click",()=>setAuthMode("login"));
$("#showSignup").addEventListener("click",()=>setAuthMode("signup"));
$("#sellerRegisterLink").addEventListener("click",()=>setAuthMode("signup"));
$("#sellerAuthForm").addEventListener("submit",async e=>{
 e.preventDefault();setFeedback("sellerAuthFeedback","Working…");
 const email=$("#sellerEmail").value.trim(),password=$("#sellerPassword").value;
 let result;
 if(authMode==="signup"){
  const display_name=$("#sellerDisplayName").value.trim();
  if(!display_name){setFeedback("sellerAuthFeedback","Enter your contact name.",true);return}
  result=await db.auth.signUp({email,password,options:{data:{display_name},emailRedirectTo:window.location.origin+window.location.pathname}});
  if(!result.error&&!result.data.session){setFeedback("sellerAuthFeedback","Account created. Check your email to confirm your address, then sign in.");return}
 }else result=await db.auth.signInWithPassword({email,password});
 if(result.error){setFeedback("sellerAuthFeedback",result.error.message,true);return}
 setFeedback("sellerAuthFeedback","Signed in successfully.");await refreshAuth();
});
$("#sellerSignOut").addEventListener("click",async()=>{await db.auth.signOut();currentUser=null;await refreshAuth();setAuthMode("login")});
$("#storeName").addEventListener("input",()=>{if(!$("#storeSlug").dataset.edited)$("#storeSlug").value=slugify($("#storeName").value)});
$("#storeSlug").addEventListener("input",()=>{$("#storeSlug").dataset.edited="1";$("#storeSlug").value=slugify($("#storeSlug").value)});
$("#storeDescription").addEventListener("input",e=>{const words=e.target.value.trim().split(/\s+/).filter(Boolean);if(words.length>25)e.target.value=words.slice(0,25).join(" ")});
$("#createStoreForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!currentUser)return;setFeedback("storeFeedback","Submitting storefront…");
 try{
  const logo_url=await uploadAsset($("#storeLogo").files[0]);
  const payload={mall_slug:$("#storeMall").value,owner_id:currentUser.id,name:$("#storeName").value.trim(),slug:slugify($("#storeSlug").value),description:$("#storeDescription").value.trim().split(/\s+/).slice(0,25).join(" "),logo_url,status:"pending"};
  const {error}=await db.from("stores").insert(payload);if(error)throw error;
  e.target.reset();$("#storeSlug").dataset.edited="";setFeedback("storeFeedback","Storefront submitted for review. It will appear in the mall after approval.");await loadSellerDashboard();
 }catch(err){setFeedback("storeFeedback",err.message||"Could not submit storefront.",true)}
});
$("#createProductForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!currentUser)return;setFeedback("productFeedback","Submitting product…");
 try{
  const store=ownedStores.find(s=>s.id===$("#productStore").value);if(!store)throw new Error("Create a storefront first.");
  const image_url=await uploadAsset($("#productImage").files[0]);
  const payload={store_id:store.id,owner_id:currentUser.id,name:$("#productName").value.trim(),description:$("#productDescription").value.trim(),category:$("#productCategory").value.trim()||"General",price:Number($("#productPrice").value),image_url,status:"pending"};
  const {error}=await db.from("products").insert(payload);if(error)throw error;
  e.target.reset();setFeedback("productFeedback","Product submitted for review.");await loadSellerDashboard();
 }catch(err){setFeedback("productFeedback",err.message||"Could not submit product.",true)}
});
if(db)db.auth.onAuthStateChange(()=>{setTimeout(refreshAuth,0)});
$("#year").textContent=new Date().getFullYear();
$("#menuToggle").addEventListener("click",()=>{const nav=$("#mainNav"),open=nav.classList.toggle("open");$("#menuToggle").setAttribute("aria-expanded",String(open))});
$("#mainNav").addEventListener("click",e=>{if(e.target.closest("a")){$("#mainNav").classList.remove("open");$("#menuToggle").setAttribute("aria-expanded","false")}});
loadMallDestinations().then(async()=>{const sharedStoreId=new URLSearchParams(window.location.search).get("store");if(!sharedStoreId||!db)return;const {data:sharedStore}=await db.from("stores").select("id,mall_slug").eq("id",sharedStoreId).eq("status","approved").maybeSingle();if(sharedStore&&malls.some(m=>m.id===sharedStore.mall_slug)){await openMall(sharedStore.mall_slug);await openStore(sharedStore.id)}});setAuthMode("login");
