const SUPABASE_URL="https://naeaddqpkhedqwmgqqme.supabase.co";
const SUPABASE_PUBLISHABLE_KEY="sb_publishable__p7FH1vEdQH8SYKczGO4Xg_sqQ2eO0A";
let db=null;
try{if(window.supabase?.createClient){const sellerAuthPage=document.body.classList.contains("seller-standalone");db=window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,sellerAuthPage?{auth:{storageKey:"novaai_malls_seller_auth"}}:{auth:{storageKey:"novaai_malls_public_auth"}})}}catch(error){console.warn("NOVAAI MALLS connection is unavailable:",error)}
let malls=[
 {id:"vaal-on-mall",name:"Vaal on Mall",city:"Vanderbijlpark",province:"Gauteng",communities:["Vanderbijlpark","Vereeniging","Sebokeng","Evaton","Sharpeville","Boipatong","Bophelong","Meyerton","Sasolburg","Zamdela","Three Rivers","Deneysville","Walkerville","De Deur","Henley on Klip","Vaal Oewer"],logo:"assets/vaal-on-mall.svg",description:"A digital shopping destination for independent businesses across the Vaal."},
 {id:"botshabelo-on-mall",name:"Botshabelo on Mall",city:"Botshabelo",province:"Free State",communities:[],logo:"assets/botshabelo-on-mall.svg",description:"A digital shopping destination connecting shoppers with independent local sellers."}
];
const $=s=>document.querySelector(s);
function isClothingCategory(category){return /fashion|clothing|apparel/i.test(String(category||""))}
function isFootwearCategory(category){return /shoe|footwear|sneaker|boot/i.test(String(category||""))}
const mallGrid=$("#mallGrid"),search=$("#mallHeaderSearch"),dialog=$("#detailDialog");
let authMode="login",currentUser=null,ownedStores=[],mallAdRotationTimer=null,sellerAuthTransitioning=false,editingProductId=null;
const escapeHtml=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function storefrontShareButton(product,store){const title=product.name||"Product";const price=Number(product.price||0).toLocaleString("en-ZA",{minimumFractionDigits:2,maximumFractionDigits:2});const shareUrl=new URL(window.location.href);shareUrl.searchParams.set("store",store.id);shareUrl.searchParams.set("product",product.id);return '<button type="button" class="card-share-button storefront-product-share" aria-label="Share '+escapeHtml(title)+'" title="Share product" data-share-card data-share-title="'+escapeHtml(title)+'" data-share-text="'+escapeHtml(title+" — R "+price+" | "+store.name+" | NOVAAI MALLS")+'" data-share-url="'+escapeHtml(shareUrl.toString())+'" style="position:absolute!important;right:10px!important;bottom:10px!important;top:auto!important;left:auto!important;display:grid!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;z-index:50!important;width:42px!important;height:42px!important;min-width:42px!important;place-items:center!important;border:1px solid #21cfff!important;border-radius:50%!important;background:linear-gradient(145deg,#082b50,#07558a)!important;color:#54e5ff!important;box-shadow:0 0 16px #12cfff88!important;cursor:pointer!important"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.6 6.6-4.2M8.7 13.4l6.6 4.2"/></svg></button>';}
function cardShareButton(title,text,url){return '<span class="card-share-button" role="button" tabindex="0" aria-label="Share '+escapeHtml(title)+'" title="Share" data-share-card data-share-title="'+escapeHtml(title)+'" data-share-text="'+escapeHtml(text)+'" data-share-url="'+escapeHtml(url)+'" style="position:absolute!important;right:12px!important;bottom:12px!important;top:auto!important;left:auto!important;z-index:30!important;width:40px!important;height:40px!important;min-width:40px!important;display:inline-grid!important;place-items:center!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;border:1px solid #21cfff!important;border-radius:50%!important;background:linear-gradient(145deg,#082b50,#07558a)!important;color:#54e5ff!important;box-shadow:0 0 16px #12cfff55!important;cursor:pointer!important"><svg viewBox="0 0 24 24" aria-hidden="true" style="display:block;width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.6 6.6-4.2M8.7 13.4l6.6 4.2"/></svg></span>';}
function mallDestinationShareButton(title,text,url){return '<button type="button" class="card-share-button mall-destination-share" style="position:absolute!important;right:12px!important;bottom:12px!important;top:auto!important;left:auto!important;display:grid!important;visibility:visible!important;opacity:1!important;z-index:999!important;width:44px!important;height:44px!important;min-width:44px!important;max-width:44px!important;place-items:center!important;margin:0!important;padding:0!important;border:2px solid #21cfff!important;border-radius:50%!important;background:#07558a!important;color:#fff!important;box-shadow:0 0 0 3px #061a3b,0 0 18px #12cfff99!important" aria-label="Share '+escapeHtml(title)+'" title="Share mall" data-share-card data-share-title="'+escapeHtml(title)+'" data-share-text="'+escapeHtml(text)+'" data-share-url="'+escapeHtml(url)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.6 6.6-4.2M8.7 13.4l6.6 4.2"/></svg></button>';}
function showMallSharePanel(data){
 let panel=document.getElementById("novaaimallSharePanel");
 if(!panel){panel=document.createElement("div");panel.id="novaaimallSharePanel";panel.innerHTML='<div class="share-panel-backdrop" data-share-close></div><section class="share-panel-card" role="dialog" aria-modal="true" aria-labelledby="mallShareHeading"><button type="button" class="share-panel-close" data-share-close aria-label="Close">×</button><h3 id="mallShareHeading">Share this mall</h3><p class="share-panel-description"></p><button type="button" class="share-panel-action share-panel-whatsapp">Send with WhatsApp</button><button type="button" class="share-panel-action share-panel-system">More sharing options</button><button type="button" class="share-panel-action share-panel-copy">Copy link</button><p class="share-panel-status" aria-live="polite"></p></section>';
 const style=document.createElement("style");style.textContent='#novaaimallSharePanel{position:fixed;inset:0;z-index:999999;display:grid;place-items:center;padding:20px;font-family:inherit}#novaaimallSharePanel .share-panel-backdrop{position:absolute;inset:0;background:#020b18d9}#novaaimallSharePanel .share-panel-card{position:relative;width:min(100%,360px);padding:24px 18px 18px;border:1px solid #20cfff;border-radius:20px;background:linear-gradient(155deg,#082b50,#06152f);color:#fff;box-shadow:0 18px 60px #0009}#novaaimallSharePanel h3{margin:0 35px 7px 0;font-size:20px}#novaaimallSharePanel .share-panel-description{margin:0 0 16px;color:#d5eafa}#novaaimallSharePanel .share-panel-close{position:absolute;right:12px;top:10px;border:0;background:transparent;color:#fff;font-size:28px}#novaaimallSharePanel .share-panel-action{display:block;width:100%;margin:9px 0;padding:13px;border:1px solid #21cfff;border-radius:12px;background:#07558a;color:#fff;font-weight:700;font-size:15px}#novaaimallSharePanel .share-panel-status{min-height:18px;margin:8px 0 0;color:#7deaff;font-size:13px}';document.head.appendChild(style);document.body.appendChild(panel);
 panel.addEventListener("click",async e=>{if(e.target.closest("[data-share-close]")){panel.remove();return;}const action=e.target.closest(".share-panel-action");if(!action)return;const message=(data.text+" "+data.url).trim();if(action.classList.contains("share-panel-whatsapp")){window.open("https://wa.me/?text="+encodeURIComponent(message),"_blank","noopener");panel.querySelector(".share-panel-status").textContent="WhatsApp opened. Choose a contact, then tap Send.";return;}if(action.classList.contains("share-panel-system")){try{if(navigator.share){await navigator.share(data);panel.querySelector(".share-panel-status").textContent="Choose where to share.";}else{window.open("mailto:?subject="+encodeURIComponent(data.title)+"&body="+encodeURIComponent(message),"_self");}}catch(err){if(err.name!=="AbortError")panel.querySelector(".share-panel-status").textContent="Sharing could not be opened. Try WhatsApp or Copy link."; }return;}try{await navigator.clipboard.writeText(message);panel.querySelector(".share-panel-status").textContent="Link copied. Paste it into any message.";}catch(err){const field=document.createElement("textarea");field.value=data.url;panel.appendChild(field);field.select();panel.querySelector(".share-panel-status").textContent="Select and copy the link shown.";}});}
 panel.querySelector(".share-panel-description").textContent=data.title;
 panel.querySelector(".share-panel-status").textContent="";
}
document.addEventListener("click",event=>{const icon=event.target.closest("[data-share-card]");if(!icon)return;event.preventDefault();event.stopImmediatePropagation();const data={title:icon.dataset.shareTitle||"NOVAAI MALLS",text:icon.dataset.shareText||"",url:icon.dataset.shareUrl||window.location.href};showMallSharePanel(data);},true);
document.addEventListener("keydown",event=>{if((event.key==="Enter"||event.key===" ")&&event.target.closest("[data-share-card]")){event.preventDefault();event.target.closest("[data-share-card]").click();}});
function storeColorTheme(value){const background=/^#[0-9a-f]{6}$/i.test(String(value||""))?String(value):"#ffffff";const rgb=background.match(/[0-9a-f]{2}/gi).map(v=>parseInt(v,16)/255);const luminance=rgb.map(v=>v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4)).reduce((sum,v,i)=>sum+v*[0.2126,0.7152,0.0722][i],0);return{background,text:luminance<0.42?"#ffffff":"#172033",muted:luminance<0.42?"#e5eaf2":"#526174"};}
const slugify=value=>value.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
function setFeedback(id,msg,isError=false){const el=$("#"+id);el.textContent=msg;el.classList.toggle("error",isError)}
async function loadMallDestinations(){
 // Render built-in destinations immediately so the Malls page is never blank
 // while the public database request is loading or temporarily unavailable.
 renderMalls();
 if(!db){return}
 const {data,error}=await db.from("mall_destinations").select("slug,name,city,province,image_url,communities").eq("is_active",true).order("name");
 if(error){console.warn("Could not load mall destinations:",error);renderMalls();return}
 const logos={"vaal-on-mall":"assets/vaal-on-mall.svg","botshabelo-on-mall":"assets/botshabelo-on-mall.svg"};
 // Keep the built-in mall destinations visible if the public Data API returns
 // an empty result (for example, when an anonymous SELECT policy is missing).
 // Only replace the defaults when the database actually returns active rows.
 if(Array.isArray(data)&&data.length){
  malls=data.map(m=>({id:m.slug,name:m.name,city:m.city,province:m.province,communities:Array.isArray(m.communities)?m.communities:[],image_url:m.image_url||null,logo:logos[m.slug]||"assets/favicon.svg",description:m.slug==="vaal-on-mall"?"A digital shopping destination for independent businesses across the Vaal.":"A NOVAAI digital shopping destination for independent sellers."}));
 }
 const mallSelect=$("#storeMall");
 if(mallSelect){
  const selected=mallSelect.value;
  mallSelect.innerHTML=malls.map(m=>'<option value="'+escapeHtml(m.id)+'">'+escapeHtml(m.name)+'</option>').join("");
  if(malls.some(m=>m.id===selected))mallSelect.value=selected;
 }
 renderMalls();
}
let activeNearbySearch=null;
function normalizeNearbyPlace(value){return String(value||"").normalize("NFKD").replace(/[\\u0300-\\u036f]/g,"").toLocaleLowerCase("en-ZA").replace(/\\s+/g," ").trim()}
function renderMalls(query=""){
 const filtered=malls.filter(m=>{
  const textMatch=(m.name+" "+m.city+" "+m.province+" "+(m.communities||[]).join(" ")).toLowerCase().includes(query.toLowerCase());
  if(!textMatch)return false;
  if(!activeNearbySearch)return true;
  const cityMatch=normalizeNearbyPlace(m.city)===activeNearbySearch.city;
  const communityMatch=(m.communities||[]).some(name=>normalizeNearbyPlace(name)===activeNearbySearch.city);
  const provinceMatch=!activeNearbySearch.province||normalizeNearbyPlace(m.province)===activeNearbySearch.province;
  return (cityMatch||communityMatch)&&provinceMatch;
 });
 $("#mallCount").textContent=filtered.length+" destination"+(filtered.length===1?"":"s");
 mallGrid.innerHTML=filtered.length?filtered.map((m,i)=>`<article class="mall-card" data-mall="${m.id}" tabindex="0" role="button" aria-label="Enter ${m.name}">${m.image_url?`<div class="mall-card-art mall-art-${i+1}"><img class="mall-front-photo" src="${escapeHtml(m.image_url)}" alt="${escapeHtml(m.name)} mall front photo" loading="lazy"></div>`:`<div class="mall-card-art mall-art-${i+1}" aria-hidden="true"><div class="mall-card-sky"></div><div class="mall-card-building"><div class="mall-card-roof"></div><div class="mall-card-glass"></div><div class="mall-card-entrance"></div><div class="mall-card-light"></div></div><div class="mall-card-palms"><i></i><i></i></div><span class="mall-card-art-label">NOVAAI DIGITAL DESTINATION</span></div>`}<div class="mall-card-footer"><span class="mall-card-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16l-1.4 13H5.4L4 8Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></svg></span><div class="mall-card-info"><h3>${escapeHtml(m.name)}</h3><span>${escapeHtml(m.city)} · ${escapeHtml(m.province)}</span><p>${i===0?"Shop local. Shop smart.":"More choice. Better shopping."}</p></div></div>${mallDestinationShareButton(m.name,"Explore "+m.name+" on NOVAAI MALLS",(()=>{const u=new URL(window.location.href);u.searchParams.set("mall",m.slug||m.id);u.hash="";return u.toString()})())}</article>`).join(""):'<div class="empty-state">No destinations match your search.</div>';
}
let currentMallId=null;
function setTopMallTitle(name){
 const title=$("#mallBrandName"),suffix=$("#mallBrandSuffix"),tagline=$("#mallBrandTagline"),back=$("#mallHeaderBack");
 if(!title)return;
 const productInfo=document.body.classList.contains("mall-product-information-open");
 title.textContent=productInfo?"NOVAAI":(name||"NOVAAI");
 if(suffix)suffix.hidden=productInfo?false:!!name;
 if(tagline)tagline.hidden=productInfo?false:!!name;

 if(back){back.hidden=!name;back.setAttribute("aria-label",productInfo?"Back to products":"Back to malls");back.onclick=()=>{if(document.body.classList.contains("global-products-open")&&document.body.classList.contains("mall-product-information-open"))showAllProducts();else showMallListing();};}
}
function restoreMallDetailPage(){const detail=document.getElementById("mallDetailPage"),home=document.getElementById("mallDetailHome");if(detail&&home&&home.parentNode&&detail.parentNode!==home.parentNode)home.parentNode.insertBefore(detail,home.nextSibling);if(detail){detail.hidden=true;detail.style.removeProperty("display");detail.style.removeProperty("position");detail.style.removeProperty("inset");detail.style.removeProperty("z-index");detail.style.removeProperty("height");detail.style.removeProperty("width");detail.style.removeProperty("overflow-y");}}
function showMallListing(){restoreAllProductsSearch();restoreMallDetailPage();restoreGlobalAdBoard();
 document.body.classList.remove("mall-destination-open","global-products-open","mall-product-information-open","mall-storefront-open");
 document.body.classList.add("global-malls-open");
 setTopMallTitle("");
 setFooterAdPlacement("footer1");
 $("#mallDetailPage").hidden=true;
 $("#allProductsPage").hidden=true;
 $("#malls").hidden=false;
 $("#sellerArea").hidden=true;
 window.scrollTo({top:0,behavior:"smooth"});
}
function moveAllProductsSearchToHeader(){const field=document.querySelector("#allProductsPage .all-products-search"),group=document.querySelector("#mallApp .brand-search-group");if(field&&group&&field.parentNode!==group)group.appendChild(field);}
 function restoreAllProductsSearch(){const field=document.querySelector("#allProductsPage .all-products-search"),home=document.getElementById("allProductsSearchHome");if(field&&home&&home.parentNode)home.parentNode.insertBefore(field,home.nextSibling);}
 function moveMallSearchToHeader(){const field=document.getElementById("mallSearch"),group=document.querySelector("#mallApp .brand-search-group");if(field&&group&&field.parentNode!==group)group.appendChild(field);}
function restoreMallSearchToDirectory(){const field=document.getElementById("mallSearch"),home=document.getElementById("mallSearchHome");if(field&&home&&home.parentNode)home.parentNode.insertBefore(field,home.nextSibling);}
function moveGlobalAdBoardToMalls(){const board=document.getElementById("globalAdBoardSection"),mount=document.getElementById("mallsAdBoardMount");if(board&&mount)mount.appendChild(board);}
 function moveGlobalAdBoardToProducts(){const board=document.getElementById("globalAdBoardSection"),mount=document.getElementById("productsAdBoardMount");if(board&&mount)mount.appendChild(board);}
function restoreGlobalAdBoard(){const board=document.getElementById("globalAdBoardSection"),home=document.getElementById("globalAdBoardHome");if(board&&home&&home.parentNode)home.parentNode.insertBefore(board,home.nextSibling);}
async function showAllProducts(){
 document.body.classList.remove("mall-storefront-open");
 moveAllProductsSearchToHeader();
 restoreMallDetailPage();
 document.body.classList.add("global-products-open");
 document.body.classList.remove("global-malls-open","mall-destination-open","mall-product-information-open");
 setTopMallTitle("");moveGlobalAdBoardToProducts();setFooterAdPlacement("footer1");
 $("#malls").hidden=true;$("#mallDetailPage").hidden=true;$("#mallDetailPage").style.removeProperty("display");$("#sellerArea").hidden=true;$("#allProductsPage").hidden=false;$("#allProductsPage").style.removeProperty("display");
 window.scrollTo({top:0,left:0,behavior:"instant"});
 const page=$("#allProductsGrid");page.innerHTML='<p class="directory-loading">Loading approved products from all malls…</p>';
 if(!db){page.innerHTML='<p class="directory-loading">Product directory is reconnecting. Please try again shortly.</p>';return}
 const {data:stores,error:storeError}=await db.from("stores").select("id,name,description,logo_url,phone_number,whatsapp_number,mall_slug").eq("status","approved").order("created_at",{ascending:false});
 if(!document.body.classList.contains("global-products-open")||$("#allProductsPage").hidden)return;
 if(storeError){page.innerHTML='<p class="directory-loading">Stores could not be loaded. Please try again.</p>';return}
 if(!stores?.length){page.innerHTML='<div class="market-style-empty"><b>No approved stores yet</b><p>Products will appear here as stores are approved.</p></div>';return}
 const {data:products,error:productError}=await db.from("products").select("id,store_id,name,description,category,price,image_url,image_urls,size_variants,color_variants,created_at").in("store_id",stores.map(s=>s.id)).eq("status","approved").order("created_at",{ascending:false});
 if(!document.body.classList.contains("global-products-open")||$("#allProductsPage").hidden)return;
 if(productError){page.innerHTML='<p class="directory-loading">Products could not be loaded. Please try again.</p>';return}
 const storeMap=new Map(stores.map(s=>[String(s.id),s]));
 window.novaaiAllMallProducts=(products||[]).map(p=>({...p,_store:storeMap.get(String(p.store_id))})).filter(p=>p._store);
 const mallName=slug=>malls.find(m=>m.id===slug)?.name||String(slug||"NOVAAI MALLS").replace(/-/g," ").replace(/\b\w/g,c=>c.toUpperCase());
 const render=term=>{
  const q=String(term||"").trim().toLowerCase();
  const rows=window.novaaiAllMallProducts.filter(p=>!q||[p.name,p.description,p.category,p._store.name].some(v=>String(v||"").toLowerCase().includes(q)));
  $("#allProductsCount").textContent=rows.length+" product"+(rows.length===1?"":"s");
  page.innerHTML=rows.length?rows.map(p=>'<button type="button" class="market-style-product-card global-product-card" data-global-product="'+escapeHtml(p.id)+'">'+(p.image_url?'<img loading="lazy" src="'+escapeHtml(p.image_url)+'" alt="'+escapeHtml(p.name||"Product")+'">':'<div class="market-style-product-placeholder">N</div>')+'<span class="market-style-product-info"><small class="global-product-category" title="'+escapeHtml(p.category||"General")+'">'+escapeHtml(p.category||"General")+'</small><small class="global-product-store" title="'+escapeHtml(p._store.name)+'">'+escapeHtml(p._store.name)+'</small><b>'+escapeHtml(p.name||"Product")+'</b><span class="mall-product-short-description">'+escapeHtml(p.description||"")+'</span><strong>R '+Number(p.price||0).toLocaleString("en-ZA",{minimumFractionDigits:2,maximumFractionDigits:2})+'</strong><em>'+escapeHtml(mallName(p._store.mall_slug))+' <span class="global-product-share" role="button" tabindex="0" aria-label="Share '+escapeHtml(p.name||"product")+'" data-share-product="'+escapeHtml(p.id)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.6 6.6-4.2M8.7 13.4l6.6 4.2"/></svg></span></em></span></button>').join(""):'<div class="market-style-empty"><b>No matching products</b><p>Try another product name, category or store.</p></div>';
  page.querySelectorAll("[data-share-product]").forEach(icon=>{const share=async event=>{event.preventDefault();event.stopPropagation();const product=window.novaaiAllMallProducts.find(p=>String(p.id)===icon.dataset.shareProduct);if(!product)return;const url=window.location.origin+window.location.pathname+"#products";const shareText=product.name+" — R "+Number(product.price||0).toLocaleString("en-ZA",{minimumFractionDigits:2,maximumFractionDigits:2})+" | "+product._store.name+" | NOVAAI MALLS";try{if(navigator.share)await navigator.share({title:product.name,text:shareText,url});else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(shareText+" "+url);icon.classList.add("shared");setTimeout(()=>icon.classList.remove("shared"),1400);}else window.prompt("Copy product link",url);}catch(error){if(error.name!=="AbortError")console.warn("Product share failed",error);}};icon.addEventListener("click",share);icon.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){share(event);}});});
   page.querySelectorAll("[data-global-product]").forEach(button=>button.addEventListener("click",async(event)=>{if(event.target.closest("[data-share-product]"))return;const selected=window.novaaiAllMallProducts.find(p=>String(p.id)===button.dataset.globalProduct);if(!selected||!selected._store)return;document.body.classList.remove("mall-storefront-open");
 document.body.classList.add("mall-product-information-open");const collectionPage=$("#allProductsPage"),detailPage=$("#mallDetailPage");collectionPage.hidden=true;collectionPage.style.setProperty("display","none","important");detailPage.hidden=false;detailPage.style.setProperty("display","block","important");$("#malls").hidden=true;$("#sellerArea").hidden=true;setTopMallTitle(selected.name||"Product information");window.scrollTo({top:0,left:0,behavior:"instant"});try{await openMallProduct(selected,selected._store);setTopMallTitle(selected.name||"Product information")}catch(error){console.error("Could not open product information:",error);$("#mallDetailContent").innerHTML='<div class="market-style-empty"><b>Product information could not load</b><p>Please go back and try opening this product again.</p></div>';}}));
 };
 const search=$("#allProductsSearch");search.value="";search.oninput=()=>render(search.value);render("");
}
async function loadMallAdvertisingBoard(mallId,host){
 if(mallAdRotationTimer){clearInterval(mallAdRotationTimer);mallAdRotationTimer=null}
 host.innerHTML='<div class="mall-ad-empty"><span>✦</span><b>Advertising board</b><small>Loading active advertisements…</small></div>';
 if(!db)return;
 const {data,error}=await db.from("mall_advertisements").select("id,title,media_type,image_url,video_url,click_url,sort_order,created_at").eq("is_active",true).eq("placement","mall").eq("mall_slug",mallId).order("sort_order",{ascending:true}).order("created_at",{ascending:false});
 if(currentMallId!==mallId||!host.isConnected)return;
 const ads=(data||[]).filter(ad=>(ad.media_type==="video"?ad.video_url:ad.image_url)&&/^https:\/\//i.test(ad.media_type==="video"?ad.video_url:ad.image_url));
 if(error||!ads.length){host.innerHTML='<div class="mall-ad-empty"><span>✦</span><b>Advertising board</b><small>Featured promotions will appear here.</small></div>';return}
 let index=0;
 // Create the board and both media nodes once. Rotation only changes sources/text/visibility.
 const link=document.createElement("a");link.className="mall-ad-link";link.target="_blank";link.rel="noopener noreferrer";
 const frame=document.createElement("div");frame.className="mall-ad-frame";
 const img=document.createElement("img");img.className="mall-ad-media";img.alt="Mall advertisement";img.loading="eager";
 const video=document.createElement("video");video.className="mall-ad-media";video.autoplay=true;video.muted=true;video.playsInline=true;video.loop=true;video.preload="metadata";video.setAttribute("playsinline","");
 const tag=document.createElement("span");tag.className="mall-ad-label";tag.textContent="ADVERTISEMENT";
 const title=document.createElement("span");title.className="mall-ad-title";
 frame.append(img,video,tag,title);link.append(frame);host.replaceChildren(link);
 const show=()=>{
  if(!host.isConnected||currentMallId!==mallId)return;
  const ad=ads[index],isVideo=ad.media_type==="video";
  img.hidden=isVideo;video.hidden=!isVideo;
  const src=isVideo?ad.video_url:ad.image_url;
  const media=isVideo?video:img;
  if(media.getAttribute("src")!==src)media.setAttribute("src",src);
  if(isVideo){video.play().catch(()=>{});}else{video.alt=ad.title||"Mall advertisement";video.decode?.().catch(()=>{});}
  if(ad.click_url&&/^https:\/\//i.test(ad.click_url)){link.href=ad.click_url;link.setAttribute("aria-label","Open "+(ad.title||"advertisement"));}
  else{link.removeAttribute("href");link.removeAttribute("aria-label");}
  title.textContent=ad.title||"";title.hidden=!ad.title;
 };
 show();
 if(ads.length>1)mallAdRotationTimer=setInterval(()=>{index=(index+1)%ads.length;show()},10000);
}
let footerAdRotationTimer=null;
let currentFooterAdPlacement="footer1";
async function loadFooterAdvertisingBoard(placement,host){
 if(footerAdRotationTimer){clearTimeout(footerAdRotationTimer);footerAdRotationTimer=null}
 if(!host)return;
 host.innerHTML='<div class="global-ad-empty"><span>✦</span><b>Advertising board</b><small>Loading promotions…</small></div>';
 if(!db)return;
 const {data,error}=await db.from("mall_advertisements").select("id,title,media_type,image_url,video_url,click_url,sort_order,created_at").eq("is_active",true).eq("placement",placement).is("mall_slug",null).order("sort_order",{ascending:true}).order("created_at",{ascending:false});
 if(!host.isConnected||currentFooterAdPlacement!==placement)return;
 const ads=(data||[]).filter(ad=>(ad.media_type==="video"?ad.video_url:ad.image_url)&&String(ad.media_type==="video"?ad.video_url:ad.image_url).startsWith("https://"));
 if(error||!ads.length){host.innerHTML='<div class="global-ad-empty"><span>✦</span><b>Advertising board</b><small>No active '+(placement==="footer2"?"Footer 2":"Footer 1")+' advertisements yet.</small></div>';return}
 let index=0;
 const link=document.createElement("a");link.className="global-ad-link";link.target="_blank";link.rel="noopener noreferrer";
 const frame=document.createElement("div");frame.className="global-ad-frame";
 const img=document.createElement("img");img.className="global-ad-media";img.alt="Footer advertisement";img.loading="eager";
 const video=document.createElement("video");video.className="global-ad-media";video.autoplay=true;video.muted=true;video.defaultMuted=true;video.playsInline=true;video.loop=false;video.controls=false;video.preload="auto";video.setAttribute("playsinline","");video.setAttribute("muted","");video.setAttribute("autoplay","");
 const tag=document.createElement("span");tag.className="global-ad-tag";tag.textContent="ADVERTISEMENT";
 const title=document.createElement("span");title.className="global-ad-title";
 const pagination=document.createElement("span");pagination.className="global-ad-pagination";
 frame.append(img,video,tag,title,pagination);link.append(frame);host.replaceChildren(link);
 const next=()=>{if(footerAdRotationTimer)clearTimeout(footerAdRotationTimer);footerAdRotationTimer=null;index=(index+1)%ads.length;show()};
 const show=()=>{
  if(!host.isConnected||currentFooterAdPlacement!==placement)return;
  if(footerAdRotationTimer){clearTimeout(footerAdRotationTimer);footerAdRotationTimer=null}
  video.pause();video.onended=null;video.onerror=null;video.onloadeddata=null;video.controls=false;
  const ad=ads[index],isVideo=ad.media_type==="video",media=isVideo?video:img;
  img.hidden=isVideo;video.hidden=!isVideo;
  const src=isVideo?ad.video_url:ad.image_url;
  if(isVideo){
   if(video.getAttribute("src")!==src){video.setAttribute("src",src);video.load()}
   video.onloadeddata=()=>{
    if(!host.isConnected||currentFooterAdPlacement!==placement)return;
    video.play().then(()=>{video.controls=false}).catch(()=>{video.controls=true});
   };
   video.onerror=()=>{footerAdRotationTimer=setTimeout(next,1200)};
   video.onended=()=>{footerAdRotationTimer=setTimeout(next,500)};
   footerAdRotationTimer=setTimeout(next,30000);
  }else{
   if(img.getAttribute("src")!==src){img.setAttribute("src",src);img.decode?.().catch(()=>{})}
   img.alt=ad.title||"Footer advertisement";
   footerAdRotationTimer=setTimeout(next,8000);
  }
  if(ad.click_url&&String(ad.click_url).startsWith("https://")){link.href=ad.click_url;link.setAttribute("aria-label","Open "+(ad.title||"advertisement"));}
  else{link.removeAttribute("href");link.removeAttribute("aria-label");}
  title.textContent=ad.title||"";title.hidden=!ad.title;
  pagination.textContent=ads.length>1?(index+1)+" / "+ads.length:"";pagination.hidden=ads.length<=1;
 };
 show();
}
function setFooterAdPlacement(placement){
 currentFooterAdPlacement=placement;
 const footer1=$("#globalAdBoardSection"),footer2=$("#footer2AdBoardSection");
 if(footer1)footer1.hidden=placement!=="footer1";
 if(footer2)footer2.hidden=placement!=="footer2";
 if(placement==="none")return;
 const host=placement==="footer2"?$("#footer2AdvertisingBoard"):$("#globalAdvertisingBoard");
 loadFooterAdvertisingBoard(placement,host);
}
async function openMall(id){
 const mall=malls.find(m=>m.id===id);if(!mall)return;
 document.body.classList.add("mall-destination-open");
 currentMallId=id;
 setTopMallTitle(mall.name);
 setFooterAdPlacement("footer2");
 $("#malls").hidden=true;
 $("#sellerArea").hidden=true;
 $("#allProductsPage").hidden=true;
 $("#mallDetailPage").hidden=false;
 window.scrollTo({top:0,left:0,behavior:"instant"});
 const page=$("#mallDetailContent");
  page.innerHTML='<div class="mall-page-hero"><section class="mall-advertising-section mall-advertising-hero" aria-label="Mall advertising"><div class="mall-ad-display" id="mallAdvertisingBoard"><div class="mall-ad-empty"><span>✦</span><b>Advertising space</b><small>Featured promotions will appear here.</small></div></div></section><div class="mall-page-directory"><div class="mall-store-list" id="liveStoreGrid"><p class="directory-loading">Loading stores…</p></div></div>';

 loadMallAdvertisingBoard(id,$("#mallAdvertisingBoard"));
 if(!db){$("#liveStoreGrid").innerHTML='<p class="directory-loading">The store directory is reconnecting. Please try again shortly.</p>';return}
 const {data:stores,error}=await db.from("stores").select("id,name,slug,description,logo_url,store_banner_url").eq("mall_slug",id).eq("status","approved").order("created_at",{ascending:false});
 if(currentMallId!==id||$("#mallDetailPage").hidden)return;
 const grid=$("#liveStoreGrid");
 if(error){grid.innerHTML='<p class="directory-loading">Store directory is temporarily unavailable. Please try again.</p>';$("#storeCount").textContent="";return}
 
 if(!stores?.length){grid.innerHTML='<div class="no-live-stores"><span>✦</span><b>Be one of the first stores here.</b><p>This destination is ready for independent sellers. Approved stores will appear here automatically.</p></div>';return}
 const storeIds=stores.map(s=>s.id);
 const {data:mallProducts,error:mallProductsError}=storeIds.length?await db.from("products").select("id,store_id,name,price,image_url").in("store_id",storeIds).eq("status","approved").order("created_at",{ascending:false}):{data:[],error:null};
 if(mallProductsError)console.warn("Mall product previews could not be loaded:",mallProductsError.message);
 const productsByStore={};
 (mallProducts||[]).forEach(p=>{(productsByStore[p.store_id] ||= []).push(p)});
 grid.innerHTML=stores.map(s=>{
  const items=productsByStore[s.id]||[];
  const banner=s.store_banner_url||s.logo_url;
  return `<button class="mall-store-card" type="button" data-store="${escapeHtml(s.id)}" aria-label="Open ${escapeHtml(s.name)} storefront"><span class="mall-store-picture-tile">${banner?`<img loading="lazy" src="${escapeHtml(banner)}" alt="${escapeHtml(s.name)} storefront">`:'<span class="mall-store-picture-fallback" aria-hidden="true"></span>'}</span><span class="mall-store-card-content"><span class="mall-store-card-identity"><span class="mall-store-card-logo">${s.logo_url?`<img loading="lazy" src="${escapeHtml(s.logo_url)}" alt="">`:`<b>${escapeHtml(s.name.slice(0,1).toUpperCase())}</b>`}</span><span class="mall-store-card-copy"><strong class="mall-store-name">${escapeHtml(s.name)}</strong><small class="mall-store-approved">✓ Approved store</small></span></span><span class="mall-store-description">${escapeHtml((s.description||"").trim().split(/\s+/).slice(0,25).join(" "))}</span><span class="mall-store-card-bottom"><span class="mall-store-product-count">${items.length} product${items.length===1?'':'s'}</span><span class="mall-store-card-visit">Visit Store <b aria-hidden="true">›</b></span></span></span>${cardShareButton(s.name,"Visit "+s.name+" on NOVAAI MALLS",window.location.origin+window.location.pathname+"#malls")}</button>`;
 }).join("");
 grid.querySelectorAll("[data-store]").forEach(btn=>btn.addEventListener("click",()=>openStore(btn.dataset.store)));
}
async function openStore(storeId){
 if(!db)return;
 document.body.classList.add("mall-storefront-open");
 document.body.classList.remove("global-products-open","mall-product-information-open");
 const page=$("#mallDetailContent");
 page.innerHTML='<p class="directory-loading">Opening storefront…</p>';
 // Reset scroll once when navigation starts, not after the asynchronous database requests.
 window.scrollTo({top:0,left:0,behavior:"instant"});
 const {data:store,error}=await db.from("stores").select("id,name,description,logo_url,store_banner_url,phone_number,whatsapp_number,store_background_color").eq("id",storeId).eq("status","approved").single();
 if(error||!store){page.innerHTML='<p class="directory-loading">This storefront is unavailable.</p>';return}
 const {data:products,error:productsError}=await db.from("products").select("id,name,description,price,image_url,image_urls,category,size_variants,color_variants").eq("store_id",storeId).eq("status","approved").order("created_at",{ascending:false});
 if(productsError){page.innerHTML='<p class="directory-loading">Products could not be loaded. Please try again.</p>';return}
 const rows=products||[];
 const storeTheme=storeColorTheme(store.store_background_color);
 page.innerHTML=
 '<section class="market-style-store" style="--store-background:'+storeTheme.background+';--store-text:'+storeTheme.text+';--store-muted:'+storeTheme.muted+';">'+
 '<div class="market-style-banner">'+((store.store_banner_url||store.logo_url)?'<img src="'+escapeHtml(store.store_banner_url||store.logo_url)+'" alt="'+escapeHtml(store.name)+' storefront banner">':'<span class="market-style-monogram">'+escapeHtml(store.name.slice(0,1).toUpperCase())+'</span>')+'<button type="button" class="store-photo-share" id="shareStoreButton" aria-label="Share this store" title="Share this store"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><path d="m8.7 10.6 6.6-4.2M8.7 13.4l6.6 4.2"></path></svg></button></div>'+
 '<div class="market-style-identity"><div class="market-style-store-logo">'+(store.logo_url?'<img src="'+escapeHtml(store.logo_url)+'" alt="">':'<span>'+escapeHtml(store.name.slice(0,1).toUpperCase())+'</span>')+'</div><div class="market-style-store-info"><p class="eyebrow">INDEPENDENT STOREFRONT</p><h1>'+escapeHtml(store.name)+'</h1><p>'+escapeHtml(store.description||"Browse products from this independent seller.")+'</p><div class="market-style-store-meta"><span>✦ Approved store</span><span>'+rows.length+' product'+(rows.length===1?"":"s")+'</span></div></div></div>'+
 '<div class="market-style-products-head"><div><p class="eyebrow">SHOP THE COLLECTION</p><h2>Products from this Store</h2></div><span>'+rows.length+' available</span></div>'+
  '<div class="market-style-product-grid">'+(rows.length?rows.map(p=>'<article class="market-style-product-card mall-product-open" data-product="'+p.id+'" aria-label="View '+escapeHtml(p.name||"product")+'" role="button" tabindex="0" style="position:relative!important;display:block!important;width:100%!important;min-width:0!important;overflow:hidden!important;padding:0 0 62px!important;cursor:pointer!important;text-align:left!important">'+(p.image_url?'<img loading="lazy" src="'+escapeHtml(p.image_url)+'" alt="'+escapeHtml(p.name)+'">':'<div class="market-style-product-placeholder">N</div>')+'<span class="market-style-product-info"><small>'+escapeHtml(p.category||"General")+'</small><b>'+escapeHtml(p.name||"Product")+'</b><span class="mall-product-short-description">'+escapeHtml(p.description||"")+'</span><strong>R '+Number(p.price||0).toLocaleString("en-ZA",{minimumFractionDigits:2,maximumFractionDigits:2})+'</strong><em>View product <span>→</span></em></span>'+storefrontShareButton(p,store)+'</article>').join(""):'<div class="market-style-empty"><b>No products available yet</b><p>This store has not published approved products. Check back soon.</p></div>')+'</div></section>';
  page.querySelectorAll("[data-product]").forEach(card=>{card.addEventListener("click",()=>{const selected=rows.find(p=>String(p.id)===card.dataset.product);if(selected)openMallProduct(selected,store)});card.addEventListener("keydown",event=>{if((event.key==="Enter"||event.key===" ")&&!event.target.closest("[data-share-card]")){event.preventDefault();card.click()}});const share=card.querySelector("[data-share-card]");if(share)share.addEventListener("click",event=>event.stopPropagation(),true)});
 $("#shareStoreButton").addEventListener("click",async()=>{
  const shareUrl=new URL(window.location.href);shareUrl.searchParams.set("store",store.id);
  const shareData={title:store.name+" | NOVAAI MALLS",text:"Visit "+store.name+" on NOVAAI MALLS.",url:shareUrl.toString()};
  try{if(navigator.share){await navigator.share(shareData)}else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(shareData.url);const b=$("#shareStoreButton");b.setAttribute("aria-label","Store link copied");b.title="Store link copied";setTimeout(()=>{if(b.isConnected){b.setAttribute("aria-label","Share this store");b.title="Share this store"}},2200)}else{window.prompt("Copy this store link:",shareData.url)}}catch(err){if(err.name!=="AbortError")window.prompt("Copy this store link:",shareData.url)}
 });
}
async function openMallProduct(product,store){
 const detailPage=document.getElementById("mallDetailPage");if(detailPage){detailPage.hidden=false;detailPage.style.removeProperty("position");detailPage.style.removeProperty("inset");detailPage.style.removeProperty("z-index");detailPage.style.removeProperty("width");detailPage.style.removeProperty("height");detailPage.style.removeProperty("overflow-y");detailPage.style.removeProperty("display");}
 const page=$("#mallDetailContent");if(!product||!store)return;
 let liveStockRows=[];
 if(db){
  const {data:stockRows,error:stockError}=await db.from("product_stock").select("variant_key,variant_type,variant_label,quantity_available").eq("product_id",product.id);
  if(!stockError&&Array.isArray(stockRows)){
   liveStockRows=stockRows;
   const stockMap=new Map(stockRows.map(row=>[row.variant_key,Number(row.quantity_available)||0]));
   product={...product,
    color_variants:(Array.isArray(product.color_variants)?product.color_variants:[]).map(v=>({...v,stock:stockMap.get("colour:"+String(v.color||"").trim())??(Number(v.stock)||0)})),
    size_variants:(Array.isArray(product.size_variants)?product.size_variants:[]).map(v=>({...v,stock:stockMap.get("size:"+String(v.size||"").trim())??(Number(v.stock)||0)}))
   };
  }
 }
 document.body.classList.add("mall-product-information-open");
 setTopMallTitle("All Products");
 setFooterAdPlacement("none");
 $("#allProductsPage").hidden=true;$("#mallDetailPage").hidden=false;
 const phone=String(store.phone_number||"").trim(),whatsapp=String(store.whatsapp_number||"").trim();
 const digits=value=>{let d=String(value||"").replace(/\D/g,"");if(d.startsWith("00"))d=d.slice(2);if(d.startsWith("0"))d="27"+d.slice(1);else if(d.length===9&&/^[678]/.test(d))d="27"+d;return d};
 const callHref=phone?"tel:"+phone.replace(/[^+\d]/g,""):"";
 const waDigits=digits(whatsapp),waHref=waDigits?"https://wa.me/"+waDigits+"?text="+encodeURIComponent("Hi, I am interested in "+(product.name||"your product")+" on NOVAAI MALLS."):"";
 const money="R "+Number(product.price||0).toLocaleString("en-ZA",{minimumFractionDigits:2,maximumFractionDigits:2});
  const shoeOrClothing=isFootwearCategory(product.category)||isClothingCategory(product.category);
  const publicVariants=shoeOrClothing?(Array.isArray(product.size_variants)?product.size_variants:[]):(Array.isArray(product.color_variants)?product.color_variants:[]);
  const standardStock=liveStockRows.find(row=>row.variant_key==="standard");
  const totalAvailable=publicVariants.length?publicVariants.reduce((sum,v)=>sum+Math.max(0,Number(v.stock)||0),0):Math.max(0,Number(standardStock?.quantity_available)||0);
  const availabilityText=totalAvailable>0?totalAvailable+" available":"Out of stock";
 page.innerHTML=
 '<section class="mall-product-detail">'+
 '<div class="mall-product-detail-photo">'+(product.image_url?'<img id="mallMainProductPhoto" class="mall-main-product-photo" src="'+escapeHtml(product.image_url)+'" alt="'+escapeHtml(product.name||"Product photo")+'" tabindex="0" role="button" aria-label="View product photo full screen">':'<div class="market-style-product-placeholder">N</div>')+'<span class="mall-photo-hint">Tap photo to view full screen</span><span class="mall-photo-pagination">'+(Array.isArray(product.image_urls)&&product.image_urls.length>1?escapeHtml("1 / "+Math.min(product.image_urls.length,5)):"")+'</span><button type="button" class="mall-product-share" id="shareMallProduct" aria-label="Share product" title="Share product"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><path d="m8.7 10.6 6.6-4.2M8.7 13.4l6.6 4.2"></path></svg></button></div>'+
 '<div class="mall-product-detail-content"><p class="mall-product-category">'+escapeHtml(product.category||"GENERAL")+'</p><h1>'+escapeHtml(product.name||"Product")+'</h1><div class="mall-product-price-row"><div class="mall-product-detail-price">'+money+'</div><span class="mall-product-availability">'+availabilityText+'</span></div>'+
 '<section class="mall-product-description"><h2>Product information</h2><p>'+escapeHtml(product.description||"The seller has not supplied a product description.")+'</p></section>'+'<section class="mall-clothing-sizes" id="mallClothingSizes" hidden><div class="mall-clothing-size-heading"><div><p class="eyebrow">FIND YOUR FIT</p><h2>Select a size</h2></div><span class="mall-clothing-selected-label" id="clothingSelectedLabel">Select size</span></div><div class="mall-clothing-size-chips" id="clothingSizeChips"></div><div class="mall-clothing-measurements" id="clothingMeasurements" aria-live="polite"><b>Garment measurements</b><p>Select a size to view its measurements.</p></div></section>'+
 '<section class="mall-product-colors" id="mallProductColors" hidden><p class="eyebrow">AVAILABLE COLOURS</p><h2>Choose a colour</h2><div class="mall-product-color-list" id="mallProductColorList"></div></section>'+'<section class="mall-product-seller"><div class="mall-seller-identity"><span class="mall-seller-avatar">'+escapeHtml((store.name||"S").trim().charAt(0).toUpperCase())+'</span><div><h2>'+escapeHtml(store.name)+'</h2><p class="mall-approved-label">APPROVED SELLER <svg viewBox="0 0 20 20" aria-label="Approved seller" role="img"><path d="M10 1.5 12.4 3l3-.1.9 2.8 2.2 2-1 2.8.5 2.9-2.5 1.7-1.2 2.7-3-.4-2.7 1.3-2.2-2-3-.5-.5-2.9-2.1-2 1-2.8-.5-2.9 2.5-1.7 1.2-2.7 3 .4z" fill="currentColor"/><path d="m6.2 10.1 2.4 2.3 5.1-5" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></p></div></div><p class="mall-product-seller-note">Contact the seller directly about this product.</p><div class="mall-product-contact">'+
 (phone?'<a class="mall-product-contact-button mall-call-button" href="'+escapeHtml(callHref)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h4l2 5-3 2a15 15 0 0 0 6 6l2-3 5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2Z"/></svg>Call Seller</a>':'')+
 (waHref?'<a class="mall-product-contact-button mall-whatsapp-button" href="'+escapeHtml(waHref)+'" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.2A8.5 8.5 0 1 1 20 11.5Z"/><path d="M8.2 7.8c.3-.5.6-.5.9-.5h.5l1.1 2.4-.8.9c.7 1.3 1.7 2.2 3 2.8l.8-.9 2.4 1.1v.5c0 .4-.2.8-.6 1-1 .5-2.5.1-4.2-.8-1.7-.9-3.3-2.5-4-4.1-.5-1.2-.2-2 .9-2.4Z"/></svg>WhatsApp Seller</a>':'')+
 ((!phone&&!waHref)?'<p class="mall-no-contact">Seller contact details have not been added yet.</p>':'')+
 '</div></section></div></section>'+(Array.isArray(product.image_urls)&&product.image_urls.length>1?'<div class="mall-product-gallery" aria-label="Product photos">'+product.image_urls.slice(0,5).map((url,index)=>'<button type="button" class="mall-product-thumb '+(index===0?'active':'')+'" data-photo-index="'+index+'" aria-label="View photo '+(index+1)+'"><img src="'+escapeHtml(url)+'" alt="'+escapeHtml((product.name||"Product")+' photo '+(index+1))+'"></button>').join("")+'</div>':'')+'<div id="mallPhotoLightbox" class="mall-photo-lightbox" hidden role="dialog" aria-modal="true" aria-label="Product photo full screen"><button type="button" class="mall-photo-lightbox-close" aria-label="Close full screen photo">×</button><img id="mallLightboxImage" alt="'+escapeHtml(product.name||"Product photo")+'"></div>';
 const colorVariants=Array.isArray(product.color_variants)?product.color_variants:[];
 if(colorVariants.length){
  const colorSection=$("#mallProductColors"),colorList=$("#mallProductColorList");
  colorSection.hidden=false;
  colorList.innerHTML=colorVariants.map((v,i)=>'<button type="button" class="mall-product-color-choice '+(i===0?'active':'')+'" data-color-choice="'+i+'" aria-pressed="'+(i===0?'true':'false')+'" '+(Number(v.stock)<=0?'disabled':'')+'>'+(v.image_url?'<img src="'+escapeHtml(v.image_url)+'" alt="'+escapeHtml(v.color||"Colour")+'">':'<span class="mall-product-color-placeholder">●</span>')+'<span class="mall-product-color-choice-info"><b>'+escapeHtml(v.color||"Colour")+'</b><small>'+(Math.max(0,Number(v.stock)||0)>0?Math.max(0,Number(v.stock)||0)+' available':'Out of stock')+'</small></span></button>').join("");
   colorList.querySelectorAll("[data-color-choice]").forEach(button=>button.addEventListener("click",()=>{
    colorList.querySelectorAll("[data-color-choice]").forEach(item=>{const active=item===button;item.classList.toggle("active",active);item.setAttribute("aria-pressed",String(active))});
    const chosen=colorVariants[Number(button.dataset.colorChoice)];
    const main=$("#mallMainProductPhoto");if(chosen?.image_url&&main)main.src=chosen.image_url;
   }));
 }
 if(isFootwearCategory(product.category)){
  const variants=Array.isArray(product.size_variants)?product.size_variants:[];
  if(variants.length){
   const section=document.createElement("section");section.className="mall-clothing-sizes mall-shoe-sizes";section.innerHTML='<div class="mall-clothing-size-heading"><div><p class="eyebrow">SHOE SIZE & STOCK</p><h2>Choose your shoe size</h2></div><span class="mall-clothing-selected-label" id="shoeSelectedLabel">Select size</span></div><div class="mall-clothing-size-chips" id="shoeSizeChips"></div>';
   const colors=$("#mallProductColors");(colors||page.querySelector(".mall-product-seller"))?.before(section);
   const available=variants.slice().sort((a,b)=>Number(a.size)-Number(b.size));const chips=section.querySelector("#shoeSizeChips"),label=section.querySelector("#shoeSelectedLabel");
       chips.innerHTML=available.map(v=>'<button type="button" class="mall-clothing-size-chip mall-shoe-size-chip" data-shoe-size="'+escapeHtml(v.size)+'" aria-pressed="false" '+(Number(v.stock)<=0?'disabled aria-label="Size '+escapeHtml(v.size)+' out of stock':'')+'><b>'+escapeHtml(v.size)+'</b><small>'+(Math.max(0,Number(v.stock)||0)>0?Math.max(0,Number(v.stock)||0)+' available':'Out of stock')+'</small></button>').join("");
   chips.querySelectorAll("button:not(:disabled)").forEach(b=>b.addEventListener("click",()=>{chips.querySelectorAll("button").forEach(x=>{const active=x===b;x.classList.toggle("active",active);x.setAttribute("aria-pressed",String(active))});const chosen=available.find(v=>String(v.size)===b.dataset.shoeSize);label.textContent="Size "+chosen.size+" · "+chosen.stock+" available"}));
   const first=chips.querySelector("button:not(:disabled)");if(first)first.click();else label.textContent="All sizes out of stock";
  }
 }
 if(isClothingCategory(product.category)){
  const variants=Array.isArray(product.size_variants)?product.size_variants:[];
  if(variants.length){
   const section=$("#mallClothingSizes"),chips=$("#clothingSizeChips"),measure=$("#clothingMeasurements"),label=$("#clothingSelectedLabel");
   section.hidden=false;
   const available=["XS","S","M","L","XL","XXL"].map(size=>variants.find(v=>String(v.size).toUpperCase()===size)).filter(Boolean);
   let selected=available.find(v=>Number(v.stock)>0)||available[0];
   const showVariant=v=>{
    selected=v;label.textContent=v.size+" selected";
    chips.querySelectorAll("button").forEach(b=>{const active=b.dataset.size===v.size;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active))});
    const fields=[["Shoulder",v.shoulder_cm],["Bust",v.bust_cm],["Length",v.length_cm],["Sleeve length",v.sleeve_length_cm]].filter(x=>Number(x[1])>0);
    measure.innerHTML='<b>'+escapeHtml(v.size)+' garment measurements</b>'+(fields.length?'<div class="mall-clothing-measurement-grid">'+fields.map(x=>'<span>'+x[0]+'<strong>'+Number(x[1]).toLocaleString("en-ZA")+' cm</strong></span>').join("")+'</div>':'<p>Measurements have not been provided for this size.</p>');
   };
   chips.innerHTML=available.map(v=>'<button type="button" class="mall-clothing-size-chip" data-size="'+escapeHtml(v.size)+'" aria-pressed="false" '+(Number(v.stock)<=0?'disabled aria-label="'+escapeHtml(v.size)+' out of stock':'')+'>'+escapeHtml(v.size)+(Number(v.stock)<=0?'<small>Out</small>':Number(v.stock)<=5?'<small>'+Number(v.stock)+' left</small>':'')+'</button>').join("");
   chips.querySelectorAll("button:not(:disabled)").forEach(b=>b.addEventListener("click",()=>showVariant(available.find(v=>v.size===b.dataset.size))));
   if(selected&&Number(selected.stock)>0)showVariant(selected);else if(selected){label.textContent="Out of stock";measure.innerHTML='<b>'+escapeHtml(selected.size)+'</b><p>This size is currently out of stock.</p>'}
  }
 }
 const gallery=Array.isArray(product.image_urls)&&product.image_urls.length?product.image_urls.slice(0,5):(product.image_url?[product.image_url]:[]);
 const mainPhoto=$("#mallMainProductPhoto"),lightbox=$("#mallPhotoLightbox"),lightboxImage=$("#mallLightboxImage");
 const showPhoto=index=>{if(!mainPhoto||!gallery[index])return;mainPhoto.src=gallery[index];const pager=page.querySelector(".mall-photo-pagination");if(pager)pager.textContent=(index+1)+" / "+gallery.length;page.querySelectorAll(".mall-product-thumb").forEach((b,i)=>b.classList.toggle("active",i===index));};
 const openLightbox=()=>{if(!mainPhoto||!lightbox)return;lightboxImage.src=mainPhoto.src;lightbox.hidden=false;document.body.classList.add("mall-photo-lightbox-open");};
 const closeLightbox=()=>{if(!lightbox)return;lightbox.hidden=true;lightboxImage.removeAttribute("src");document.body.classList.remove("mall-photo-lightbox-open");};
 if(mainPhoto){mainPhoto.addEventListener("click",openLightbox);mainPhoto.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openLightbox();}});}
 page.querySelectorAll(".mall-product-thumb").forEach(button=>button.addEventListener("click",()=>showPhoto(Number(button.dataset.photoIndex))));
 if(lightbox){lightbox.querySelector(".mall-photo-lightbox-close").addEventListener("click",closeLightbox);lightbox.addEventListener("click",e=>{if(e.target===lightbox)closeLightbox();});}
 const lightboxEsc=e=>{if(e.key==="Escape"&&lightbox&&!lightbox.hidden){closeLightbox();document.removeEventListener("keydown",lightboxEsc);}};
 document.addEventListener("keydown",lightboxEsc);
 $("#shareMallProduct").addEventListener("click",async()=>{
  const shareUrl=new URL(window.location.href);shareUrl.searchParams.set("store",store.id);
  const data={title:(product.name||"Product")+" | NOVAAI MALLS",text:"View "+(product.name||"this product")+" from "+store.name+" on NOVAAI MALLS.",url:shareUrl.toString()};
  try{if(navigator.share)await navigator.share(data);else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(data.url);const b=$("#shareMallProduct");b.title="Link copied";b.setAttribute("aria-label","Link copied")}else window.prompt("Copy product link:",data.url)}catch(err){if(err.name!=="AbortError")window.prompt("Copy product link:",data.url)}
 });
 window.scrollTo({top:0,left:0,behavior:"instant"});
}
// Expose product detail navigation for the independent mall storefront recovery view.
window.openMallProduct=openMallProduct;

function showSeller(){if(!document.body.classList.contains("seller-standalone")){window.location.href="seller.html";return;}document.body.classList.remove("global-malls-open");$("#malls").hidden=true;$("#mallDetailPage").hidden=true;$("#allProductsPage").hidden=true;$("#sellerArea").hidden=false;refreshAuth();}
function showMalls(){ restoreMallDetailPage();moveMallSearchToHeader();moveGlobalAdBoardToMalls();document.body.classList.remove("mall-product-information-open","mall-destination-open","global-products-open");document.body.classList.add("global-malls-open");setTopMallTitle("");setFooterAdPlacement("footer1");$("#sellerArea").hidden=true;$("#mallDetailPage").hidden=true;$("#allProductsPage").hidden=true;$("#malls").hidden=false;window.scrollTo(0,0);}
function setAuthMode(mode){authMode=mode==="signup"?"signup":"login";const signup=authMode==="signup";const form=$("#sellerAuthForm");if(form)form.dataset.authMode=authMode;$("#showLogin").classList.toggle("active",!signup);$("#showSignup").classList.toggle("active",signup);$("#showLogin").setAttribute("aria-pressed",String(!signup));$("#showSignup").setAttribute("aria-pressed",String(signup));$("#displayNameField").hidden=!signup;$("#sellerEmail").name=signup?"email":"username";$("#sellerEmail").autocomplete=signup?"email":"username";$("#sellerPassword").name=signup?"new-password":"password";$("#sellerPassword").autocomplete=signup?"new-password":"current-password";$("#sellerAuthSubmit").textContent=signup?"Create seller account":"Sign in";setFeedback("sellerAuthFeedback","");}
async function refreshAuth(){
 if(!db){$("#sellerAuthCard").hidden=false;$("#sellerDashboard").hidden=true;setFeedback("sellerAuthFeedback","Seller services are reconnecting. Please refresh and try again.",true);return}
 const {data:{session}}=await db.auth.getSession();if(sellerAuthTransitioning)return;currentUser=session?.user||null;
 if(currentUser){
  const {data:profile,error:profileError}=await db.from("seller_profiles").select("id,display_name").eq("id",currentUser.id).maybeSingle();if(sellerAuthTransitioning)return;
  if(profileError){console.warn("Seller profile check failed:",profileError.message);$("#sellerAuthCard").hidden=false;$("#sellerDashboard").hidden=true;setFeedback("sellerAuthFeedback","We could not verify this seller account. Please try again.",true);return;}
  if(!profile&&currentUser.user_metadata?.account_type==="seller"){
   const {error:createProfileError}=await db.from("seller_profiles").upsert({id:currentUser.id,display_name:String(currentUser.user_metadata?.display_name||"").slice(0,80)},{onConflict:"id"});
   if(createProfileError){console.warn("Seller profile creation failed:",createProfileError.message);$("#sellerAuthCard").hidden=false;$("#sellerDashboard").hidden=true;setFeedback("sellerAuthFeedback","Seller account setup could not be completed. Please try again.",true);return;}
  }else if(!profile){
   await db.auth.signOut();currentUser=null;$("#sellerAuthCard").hidden=false;$("#sellerDashboard").hidden=true;setFeedback("sellerAuthFeedback","This is not a NOVAAI MALLS seller account. Create a seller account or use the seller sign-in details.",true);return;
  }
 }
 $("#sellerAuthCard").hidden=!!currentUser;$("#sellerDashboard").hidden=!currentUser;
 if(currentUser)await loadSellerDashboard();
}
function syncStoreContactFields(){const s=ownedStores.find(x=>x.id===$("#contactStore").value);$("#contactPhone").value=s?.phone_number||"";$("#contactWhatsapp").value=s?.whatsapp_number||"";$("#contactStoreBackgroundColor").value=s?.store_background_color||"#ffffff";const preview=$("#contactStoreBannerPreview");if(preview){preview.src=s?.store_banner_url||"";preview.hidden=!s?.store_banner_url;}if($("#contactStoreBanner"))$("#contactStoreBanner").value="";$("#contactStoreFeedback").textContent="";}
function showSellerView(view="home"){
 const dashboard=$("#sellerDashboard");
 const menu=$("#sellerDashboardMenu");
 const isHome=view==="home";
 document.body.classList.toggle("seller-detail-open",!isHome);
 if(dashboard)dashboard.classList.toggle("seller-dashboard-in-section",!isHome);
 if(menu){
  menu.hidden=!isHome;
  menu.style.display=isHome?"grid":"none";
  menu.setAttribute("aria-hidden",String(!isHome));
 }
 ["store","product","contact","records","stock"].forEach(key=>{
  const panel=$("#sellerView"+key[0].toUpperCase()+key.slice(1));
  if(!panel)return;
  const active=view===key;
  if(key==="store"&&ownedStores.length){panel.hidden=true;panel.style.display="none";panel.setAttribute("aria-hidden","true");return;}
  panel.hidden=!active;
  panel.style.display=active?"block":"none";
  panel.setAttribute("aria-hidden",String(!active));
 });
 if(view==="stock")loadSellerStockManager();
 if(!isHome){
  window.scrollTo({top:0,behavior:"instant"});
  const activePanel=$("#sellerView"+view[0].toUpperCase()+view.slice(1));
  activePanel?.querySelector("[data-seller-home]")?.focus({preventScroll:true});
 }else{
  window.scrollTo({top:0,behavior:"instant"});
 }
}
document.addEventListener("click",event=>{
 const editProductButton=event.target.closest("[data-edit-product]");
 if(editProductButton){event.preventDefault();editSellerProduct(editProductButton.dataset.editProduct);return;}
 const tile=event.target.closest("[data-seller-view]");
 if(tile){
  event.preventDefault();
  showSellerView(tile.dataset.sellerView);
  return;
 }
 if(event.target.closest("[data-seller-home]")){
  event.preventDefault();
  showSellerView("home");
 }
});
async function loadSellerDashboard(){
 showSellerView("home");
 $("#sellerWelcome").textContent="Welcome"+(currentUser.user_metadata?.display_name?" "+currentUser.user_metadata.display_name:"");
 $("#sellerAccountEmail").textContent=currentUser.email||"";
 const {data:stores,error}=await db.from("stores").select("id,name,slug,mall_slug,status,created_at,phone_number,whatsapp_number,store_background_color,store_banner_url").eq("owner_id",currentUser.id).order("created_at",{ascending:false});
 if(error){setFeedback("storeFeedback",error.message,true);return}
 ownedStores=stores||[];
 const storeTile=document.querySelector('[data-seller-view="store"]');
 if(storeTile){storeTile.disabled=ownedStores.length>0;storeTile.hidden=ownedStores.length>0;storeTile.setAttribute("aria-hidden",String(ownedStores.length>0));}
 $("#productStore").innerHTML=ownedStores.length?ownedStores.map(s=>'<option value="'+s.id+'">'+escapeHtml(s.name)+' · '+escapeHtml(s.status)+'</option>').join(""):'<option value="">Create a store first</option>';
  $("#contactStore").innerHTML=ownedStores.length?ownedStores.map(s=>'<option value="'+s.id+'">'+escapeHtml(s.name)+'</option>').join(""):'<option value="">Create a store first</option>';
  syncStoreContactFields();
 $("#sellerRecords").innerHTML=ownedStores.length?ownedStores.map(s=>'<div class="seller-record-row"><div><b>'+escapeHtml(s.name)+'</b><small>'+escapeHtml(malls.find(m=>m.id===s.mall_slug)?.name||s.mall_slug)+'</small></div><span class="status-pill status-'+s.status+'">'+escapeHtml(s.status)+'</span></div>').join(""):'<p class="directory-loading">You have not opened a storefront yet.</p>';
 const {data:products,error:productsError}=await db.from("products").select("id,name,description,category,status,price,store_id,image_url,image_urls,size_variants,color_variants").eq("owner_id",currentUser.id).order("created_at",{ascending:false});
 if(productsError)console.warn("Could not load seller products:",productsError);
 if(products?.length){for(const product of products){try{await syncProductStock(product.id,currentUser.id,product.color_variants,product.size_variants,true)}catch(stockError){console.warn("Stock sync needs attention:",stockError.message)}}}
 if(products?.length)$("#sellerRecords").innerHTML+='<div class="seller-product-list"><b>Your product submissions</b>'+products.map(p=>{const photo=Array.isArray(p.image_urls)&&p.image_urls.length?p.image_urls[0]:p.image_url;return '<article class="seller-product-entry"><img class="seller-product-thumb" src="'+escapeHtml(photo||"assets/favicon.svg")+'" alt="'+escapeHtml(p.name)+'" loading="lazy"><div class="seller-product-info"><b>'+escapeHtml(p.name)+'</b><small>R '+Number(p.price).toFixed(2)+'</small><span class="status-pill status-'+escapeHtml(p.status)+'">'+escapeHtml(p.status)+'</span></div><button type="button" class="seller-product-edit" data-edit-product="'+p.id+'">Edit product</button></article>'}).join("")+'</div>';
}

function stockVariantRows(colorVariants=[],sizeVariants=[]){
 const rows=[];
 (Array.isArray(colorVariants)?colorVariants:[]).forEach(v=>{const label=String(v.color||"").trim();if(label)rows.push({variant_key:"colour:"+label,variant_type:"colour",variant_label:label,quantity_available:Math.max(0,Math.floor(Number(v.stock)||0))})});
 (Array.isArray(sizeVariants)?sizeVariants:[]).forEach(v=>{const label=String(v.size||"").trim();if(label)rows.push({variant_key:"size:"+label,variant_type:"size",variant_label:label,quantity_available:Math.max(0,Math.floor(Number(v.stock)||0))})});
 if(!rows.length)rows.push({variant_key:"standard",variant_type:"standard",variant_label:"Standard",quantity_available:0});
 return rows;
}
async function syncProductStock(productId,ownerId,colorVariants=[],sizeVariants=[],preserveExisting=true){
 const desired=stockVariantRows(colorVariants,sizeVariants);
 const {data:existing,error:readError}=await db.from("product_stock").select("id,variant_key").eq("product_id",productId).eq("owner_id",ownerId);
 if(readError)throw readError;
 const existingKeys=new Set((existing||[]).map(row=>row.variant_key));
 const rows=desired.filter(row=>!preserveExisting||!existingKeys.has(row.variant_key)).map(row=>({...row,product_id:productId,owner_id:ownerId}));
 if(rows.length){const {error}=await db.from("product_stock").upsert(rows,{onConflict:"product_id,variant_key"});if(error)throw error;}
 const desiredKeys=desired.map(row=>row.variant_key);
 const stale=(existing||[]).filter(row=>!desiredKeys.includes(row.variant_key)).map(row=>row.id);
 if(stale.length){const {error}=await db.from("product_stock").delete().in("id",stale).eq("owner_id",ownerId);if(error)throw error;}
}
async function loadSellerStockManager(){
 const host=$("#sellerStockManager");if(!host||!currentUser)return;
 host.innerHTML='<p class="directory-loading">Loading your products and stock…</p>';
 const {data:products,error}=await db.from("products").select("id,name,status,color_variants,size_variants").eq("owner_id",currentUser.id).order("created_at",{ascending:false});
 if(error){host.innerHTML='<p class="seller-stock-feedback error">'+escapeHtml(error.message)+'</p>';return;}
 if(!products?.length){host.innerHTML='<div class="seller-stock-empty"><b>No products yet</b><p>List a product first. Its stock will appear here.</p></div>';return;}
 const {data:stocks,error:stockError}=await db.from("product_stock").select("id,product_id,variant_key,variant_type,variant_label,quantity_available").eq("owner_id",currentUser.id);
 if(stockError){host.innerHTML='<p class="seller-stock-feedback error">'+escapeHtml(stockError.message)+'</p>';return;}
 const byProduct=new Map();(stocks||[]).forEach(row=>{if(!byProduct.has(row.product_id))byProduct.set(row.product_id,[]);byProduct.get(row.product_id).push(row)});
 host.innerHTML=products.map(product=>{
  const rows=byProduct.get(product.id)||[];
  return '<article class="seller-stock-product"><header><div><b>'+escapeHtml(product.name)+'</b><small class="status-pill status-'+escapeHtml(product.status)+'">'+escapeHtml(product.status)+'</small></div><span>'+rows.reduce((sum,row)=>sum+Number(row.quantity_available||0),0)+' total</span></header>'+
   (rows.length?rows.map(row=>'<div class="seller-stock-row" data-stock-row="'+escapeHtml(row.id)+'"><div class="seller-stock-variant"><b>'+escapeHtml(row.variant_label)+'</b><small>'+escapeHtml(row.variant_type)+'</small><strong>'+Number(row.quantity_available||0)+' available</strong></div><label>Set quantity<input type="number" min="0" step="1" data-stock-set value="'+Number(row.quantity_available||0)+'"></label><button type="button" data-stock-save="'+escapeHtml(row.id)+'">Save</button><label>Sold quantity<input type="number" min="1" step="1" inputmode="numeric" data-stock-sold placeholder="e.g. 2"></label><button type="button" class="seller-stock-sale" data-stock-sale="'+escapeHtml(row.id)+'">Record sale</button></div>').join(""):'<p class="seller-stock-feedback">Stock rows are being prepared. Refresh this section in a moment.</p>')+'</article>';
 }).join("");
}
document.addEventListener("click",async event=>{
 const saveButton=event.target.closest("[data-stock-save]"),saleButton=event.target.closest("[data-stock-sale]");
 if(!saveButton&&!saleButton)return;
 const button=saveButton||saleButton,row=button.closest("[data-stock-row]");if(!row||!currentUser)return;
 const stockId=saveButton?saveButton.dataset.stockSave:saleButton.dataset.stockSale;button.disabled=true;
 try{
  if(saveButton){
   const quantity=Math.max(0,Math.floor(Number(row.querySelector("[data-stock-set]").value)||0));
   const {error}=await db.from("product_stock").update({quantity_available:quantity,updated_at:new Date().toISOString()}).eq("id",stockId).eq("owner_id",currentUser.id);
   if(error)throw error;
  }else{
   const quantity=Math.floor(Number(row.querySelector("[data-stock-sold]").value)||0);
   if(quantity<1)throw new Error("Enter how many items were sold.");
   const {error}=await db.rpc("record_product_sale",{p_stock_id:stockId,p_quantity:quantity});if(error)throw error;
  }
  await loadSellerStockManager();
 }catch(error){const note=document.createElement("p");note.className="seller-stock-feedback error";note.textContent=error.message||"Stock could not be updated.";row.appendChild(note);}
 finally{button.disabled=false;}
});
function renderColorVariantEditor(variants=[]){
 const host=$("#colorVariantRows");if(!host)return;
 const rows=Array.isArray(variants)&&variants.length?variants:[{color:"",stock:0}];
 host.innerHTML=rows.map(v=>'<div class="color-variant-editor-row"><label class="color-variant-photo-pick"><span class="color-variant-photo-preview">'+(v.image_url?'<img src="'+escapeHtml(v.image_url)+'" alt="">':'＋')+'</span><span>Colour photo</span><input type="file" accept="image/png,image/jpeg,image/webp" data-color-image hidden></label><div class="color-variant-text-fields"><input type="text" maxlength="30" data-color-name placeholder="Colour (e.g. Black)" aria-label="Colour name" value="'+escapeHtml(v.color||"")+'"><input type="number" min="0" step="1" data-color-stock aria-label="Quantity available" placeholder="Qty" value="'+Math.max(0,Number(v.stock)||0)+'"></div><button type="button" class="color-variant-remove" aria-label="Remove colour">×</button><input type="hidden" data-color-existing-image value="'+escapeHtml(v.image_url||"")+'"></div>').join("");
}
function collectColorVariants(){
 return Array.from(document.querySelectorAll("#colorVariantRows .color-variant-editor-row")).map(row=>({
  color:row.querySelector("[data-color-name]").value.trim(),
  stock:Math.max(0,Math.floor(Number(row.querySelector("[data-color-stock]").value)||0))
 })).filter(v=>v.color);
}
async function editSellerProduct(productId){
 if(!currentUser)return;
 const {data:product,error}=await db.from("products").select("id,store_id,name,description,category,price,image_url,image_urls,size_variants,color_variants,status").eq("id",productId).eq("owner_id",currentUser.id).maybeSingle();
 if(error||!product){setFeedback("productFeedback",error?.message||"That product could not be opened for editing.",true);return;}
 editingProductId=product.id;
 $("#productStore").value=product.store_id;
 $("#productName").value=product.name||"";
 const categorySelect=$("#productCategory");if(product.category&&!Array.from(categorySelect.options).some(option=>option.value===product.category)){categorySelect.add(new Option(product.category,product.category));}categorySelect.value=product.category||"Other";
 $("#productPrice").value=product.price??"";
 $("#productDescription").value=product.description||"";
 $("#clothingSizeFields").hidden=!isClothingCategory(product.category);$("#shoeSizeFields").hidden=!isFootwearCategory(product.category);
 document.querySelectorAll("[data-size-row]").forEach(row=>{
  const saved=(Array.isArray(product.size_variants)?product.size_variants:[]).find(v=>v.size===row.dataset.sizeRow)||{};
  row.querySelectorAll("[data-size-field]").forEach(input=>{input.value=saved[input.dataset.sizeField]??(input.dataset.sizeField==="stock"?0:"")});
 });
 document.querySelectorAll("[data-shoe-size-row]").forEach(row=>{const saved=(Array.isArray(product.size_variants)?product.size_variants:[]).find(v=>String(v.size)===row.dataset.shoeSizeRow)||{};row.querySelector("[data-shoe-stock]").value=saved.stock??0;});
 renderColorVariantEditor(Array.isArray(product.color_variants)?product.color_variants:[]);
 const photos=Array.isArray(product.image_urls)&&product.image_urls.length?product.image_urls:(product.image_url?[product.image_url]:[]);
 $("#productImagePreview").innerHTML=photos.map((url,i)=>'<img src="'+escapeHtml(url)+'" alt="Current product photo '+(i+1)+'">').join("");
 $("#productImage").value="";
 $("#createProductForm h3").textContent="Edit product";
 $("#createProductForm .seller-primary-button").textContent="Save changes for review";
 $("#cancelProductEdit").hidden=false;
 setFeedback("productFeedback",product.status==="approved"?"Editing this approved product will temporarily remove it from public view until an admin approves the changes.":"Update your product details. It will remain pending review.");
 showSellerView("product");
}
function resetProductEditor(){
 editingProductId=null;
 $("#createProductForm").reset();
 $("#clothingSizeFields").hidden=true;$("#shoeSizeFields").hidden=true;
 renderColorVariantEditor([]);
 $("#productImagePreview").innerHTML="";
 $("#createProductForm h3").textContent="List a product";
 $("#createProductForm .seller-primary-button").textContent="Submit product";
 $("#cancelProductEdit").hidden=true;
 setFeedback("productFeedback","");
}
async function uploadAsset(file){
 if(!file)return null;
 if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>5*1024*1024)throw new Error("Choose a JPG, PNG or WebP image up to 5 MB.");
 if(typeof window.optimizeMallImage!=="function")throw new Error("Image optimiser is still loading. Please try again.");
 const optimised=await window.optimizeMallImage(file,{maxWidth:1000,maxHeight:1400});
 const path=currentUser.id+"/"+crypto.randomUUID()+".webp";
 const {error}=await db.storage.from("mall-store-assets").upload(path,optimised,{upsert:false,contentType:"image/webp"});
 if(error)throw error;
 return db.storage.from("mall-store-assets").getPublicUrl(path).data.publicUrl;
}
search?.addEventListener("input",event=>renderMalls(event.currentTarget.value.trim()));
const nearbyToggle=$("#mallNearbyToggle"),nearbyPanel=$("#mallNearbyPanel"),nearbyCity=$("#mallNearbyCity"),nearbyProvince=$("#mallNearbyProvince"),nearbySearch=$("#mallNearbySearch"),nearbyClear=$("#mallNearbyClear"),nearbyStatus=$("#mallNearbyStatus");
nearbyToggle?.addEventListener("click",()=>{const open=nearbyPanel.hidden;nearbyPanel.hidden=!open;nearbyToggle.setAttribute("aria-expanded",String(open));if(open)nearbyCity.focus()});
nearbySearch?.addEventListener("click",()=>{const city=normalizeNearbyPlace(nearbyCity.value),province=normalizeNearbyPlace(nearbyProvince.value);if(!city){nearbyStatus.textContent="Enter a town or city first. Nearby search needs a city to match mall destinations.";return}activeNearbySearch={city,province};renderMalls(search.value.trim());const matches=malls.filter(m=>(normalizeNearbyPlace(m.city)===city||(m.communities||[]).some(name=>normalizeNearbyPlace(name)===city))&&(!province||normalizeNearbyPlace(m.province)===province));const count=matches.length;nearbyStatus.textContent=count?matches.map(m=>m.name).join(", ")+" serves your area.":"No mall destination currently serves that area. Try another town or city.";});
nearbyClear?.addEventListener("click",()=>{activeNearbySearch=null;nearbyCity.value="";nearbyProvince.value="";nearbyStatus.textContent="Nearby filter cleared. Showing all mall destinations.";renderMalls(search.value.trim())});
nearbyCity?.addEventListener("keydown",e=>{if(e.key==="Enter")nearbySearch.click()});
nearbyProvince?.addEventListener("change",()=>{if(activeNearbySearch)nearbySearch.click()});
mallGrid.addEventListener("click",e=>{const card=e.target.closest("[data-mall]");if(card)openMall(card.dataset.mall)});
mallGrid.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("[data-mall]")){e.preventDefault();openMall(e.target.dataset.mall)}});
$("#closeDialog").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
document.addEventListener("novaaimalls:show-products",showAllProducts);
$("#sellerOpenButton").addEventListener("click",()=>{if(!document.body.classList.contains("seller-standalone"))window.location.href="seller.html";else showSeller()});
$("#backToMalls").addEventListener("click",()=>{if(document.body.classList.contains("seller-standalone"))window.location.href="index.html#malls";else showMalls();});
$("#showLogin").addEventListener("click",()=>setAuthMode("login"));
$("#showSignup").addEventListener("click",()=>setAuthMode("signup"));
$("#sellerRegisterLink").addEventListener("click",()=>setAuthMode("signup"));
$("#sellerAuthForm").addEventListener("submit",async e=>{
 e.preventDefault();sellerAuthTransitioning=true;setFeedback("sellerAuthFeedback","Signing in…");
 const email=$("#sellerEmail").value.trim(),password=$("#sellerPassword").value;
 try{
  let result;
  if(($("#sellerAuthForm").dataset.authMode||authMode)==="signup"){
   const display_name=$("#sellerDisplayName").value.trim();
   if(!display_name){sellerAuthTransitioning=false;setFeedback("sellerAuthFeedback","Enter your contact name.",true);return}
   result=await db.auth.signUp({email,password,options:{data:{display_name,account_type:"seller"},emailRedirectTo:window.location.origin+window.location.pathname}});
   if(result.error)throw result.error;
   if(!result?.data?.session){sellerAuthTransitioning=false;setFeedback("sellerAuthFeedback","Account created. Check your email to confirm your address, then sign in.");return}
  }else{
   result=await db.auth.signInWithPassword({email,password});
   if(result.error)throw result.error;
  }
  // A successful login made on this dedicated seller page is an explicit
  // request to use the account as a seller. Provision legacy accounts too,
  // so accounts created before seller/public auth separation can enter.
  let signedInUser=result?.data?.user||result?.data?.session?.user||null;
  if(!signedInUser){
   const sessionResult=await db.auth.getSession();
   if(sessionResult?.error)throw sessionResult.error;
   signedInUser=sessionResult?.data?.session?.user||null;
  }
  if(!signedInUser)throw new Error("Authentication returned no user session. Please check your email confirmation and try signing in again.");
  // Authentication is sufficient to open the dedicated seller management page.
  // Do not make dashboard access depend on a profile upsert or a racing startup check.
  currentUser=signedInUser;
  $("#sellerAuthCard").hidden=true;
  $("#sellerDashboard").hidden=false;
  setFeedback("sellerAuthFeedback","");
  sellerAuthTransitioning=false;
  try{await loadSellerDashboard();}catch(dashboardError){console.warn("Seller dashboard data could not load:",dashboardError);setFeedback("storeFeedback",dashboardError?.message||"Your management page opened, but some records could not load.",true);}
 }catch(error){
  sellerAuthTransitioning=false;
  console.warn("Seller sign-in failed:",error);
  setFeedback("sellerAuthFeedback",error?.message||"Could not sign in. Please try again.",true);
 }
});
$("#sellerSignOut").addEventListener("click",async()=>{await db.auth.signOut();currentUser=null;await refreshAuth();setAuthMode("login")});
$("#storeName").addEventListener("input",()=>{if(!$("#storeSlug").dataset.edited)$("#storeSlug").value=slugify($("#storeName").value)});
$("#storeSlug").addEventListener("input",()=>{$("#storeSlug").dataset.edited="1";$("#storeSlug").value=slugify($("#storeSlug").value)});
$("#storeDescription").addEventListener("input",e=>{const words=e.target.value.trim().split(/\s+/).filter(Boolean);if(words.length>25)e.target.value=words.slice(0,25).join(" ")});
$("#createStoreForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!currentUser)return;
 if(ownedStores.length){setFeedback("storeFeedback","You have already submitted a storefront. You can manage its details and products from your seller dashboard.",true);showSellerView("home");return;}
 setFeedback("storeFeedback","Checking your existing storefront…");
 try{
  const {data:existingStores,error:existingError}=await db.from("stores").select("id").eq("owner_id",currentUser.id).limit(1);
  if(existingError)throw existingError;
  if(existingStores?.length){await loadSellerDashboard();setFeedback("storeFeedback","You have already submitted a storefront. A second storefront cannot be submitted from this seller account.",true);showSellerView("home");return;}
  setFeedback("storeFeedback","Submitting storefront…");
  const logo_url=await uploadAsset($("#storeLogo").files[0]);
  const store_banner_url=await uploadAsset($("#newStoreBanner").files[0]);
  const payload={mall_slug:$("#storeMall").value,owner_id:currentUser.id,name:$("#storeName").value.trim(),slug:slugify($("#storeSlug").value),description:$("#storeDescription").value.trim().split(/\s+/).slice(0,25).join(" "),logo_url,store_banner_url,phone_number:$("#newStorePhone").value.trim()||null,whatsapp_number:$("#newStoreWhatsapp").value.trim()||null,store_background_color:$("#newStoreBackgroundColor").value||"#ffffff",status:"pending"};
  const {error}=await db.from("stores").insert(payload);if(error)throw error;
  e.target.reset();$("#storeSlug").dataset.edited="";setFeedback("storeFeedback","Storefront submitted for review. It will appear in the mall after approval.");await loadSellerDashboard();
 }catch(err){setFeedback("storeFeedback",err.message||"Could not submit storefront.",true)}
});
 $("#contactStore").addEventListener("change",syncStoreContactFields);
 $("#storeContactForm").addEventListener("submit",async e=>{
  e.preventDefault();const store=ownedStores.find(s=>s.id===$("#contactStore").value);if(!store||!currentUser)return;
  setFeedback("contactStoreFeedback","Saving contact details…");
  const phone_number=$("#contactPhone").value.trim()||null,whatsapp_number=$("#contactWhatsapp").value.trim()||null,store_background_color=$("#contactStoreBackgroundColor").value||"#ffffff";
  const selectedBanner=$("#contactStoreBanner").files?.[0];const store_banner_url=selectedBanner?await uploadAsset(selectedBanner):store.store_banner_url||null;
  const {error}=await db.from("stores").update({phone_number,whatsapp_number,store_background_color,store_banner_url}).eq("id",store.id).eq("owner_id",currentUser.id);
  if(error){setFeedback("contactStoreFeedback",error.message,true);return}
  store.phone_number=phone_number;store.whatsapp_number=whatsapp_number;store.store_background_color=store_background_color;store.store_banner_url=store_banner_url;syncStoreContactFields();
  setFeedback("contactStoreFeedback","Store appearance and contact details saved.");
 });
$("#productCategory").addEventListener("change",()=>{const category=$("#productCategory").value;$("#clothingSizeFields").hidden=!isClothingCategory(category);$("#shoeSizeFields").hidden=!isFootwearCategory(category)});
 $("#cancelProductEdit").addEventListener("click",()=>resetProductEditor());
document.addEventListener("click",event=>{
 if(event.target.closest("#addColorVariant")){
  const host=$("#colorVariantRows");if(!host)return;
  const row=document.createElement("div");row.className="color-variant-editor-row";
  row.innerHTML='<label class="color-variant-photo-pick"><span class="color-variant-photo-preview">＋</span><span>Colour photo</span><input type="file" accept="image/png,image/jpeg,image/webp" data-color-image hidden></label><div class="color-variant-text-fields"><input type="text" maxlength="30" data-color-name placeholder="Colour (e.g. Black)" aria-label="Colour name"><input type="number" min="0" step="1" data-color-stock aria-label="Quantity available" placeholder="Qty" value="0"></div><button type="button" class="color-variant-remove" aria-label="Remove colour">×</button><input type="hidden" data-color-existing-image value="">';
  host.appendChild(row);row.querySelector("[data-color-name]").focus();
 }
 const remove=event.target.closest(".color-variant-remove");
 if(remove)remove.closest(".color-variant-editor-row").remove();
});
document.addEventListener("change",event=>{
  const photoInput=event.target.closest("[data-color-image]");
  if(!photoInput)return;
  const file=photoInput.files?.[0];if(!file)return;
  if(file.size>5*1024*1024){setFeedback("productFeedback","Colour photo must be 5 MB or smaller.",true);photoInput.value="";return;}
  const preview=photoInput.closest(".color-variant-editor-row").querySelector(".color-variant-photo-preview");
  const url=URL.createObjectURL(file);preview.innerHTML='<img src="'+url+'" alt="Selected colour photo">';preview.querySelector("img").onload=()=>URL.revokeObjectURL(url);
});
$("#productImage").addEventListener("change",()=>{const files=Array.from($("#productImage").files||[]),preview=$("#productImagePreview");preview.innerHTML="";if(files.length>5){setFeedback("productFeedback","Choose no more than 5 product photos.",true);$("#productImage").value="";return;}files.forEach((file,index)=>{const url=URL.createObjectURL(file),img=document.createElement("img");img.src=url;img.alt="Selected product photo "+(index+1);img.onload=()=>URL.revokeObjectURL(url);preview.appendChild(img);});setFeedback("productFeedback",files.length?files.length+" photo(s) selected.": "");});
$("#createProductForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!currentUser)return;setFeedback("productFeedback",editingProductId?"Saving changes…":"Submitting product…");
 try{
  const store=ownedStores.find(s=>s.id===$("#productStore").value);if(!store)throw new Error("Choose one of your storefronts.");
  const selectedFiles=Array.from($("#productImage").files||[]);if(selectedFiles.length>5)throw new Error("Choose no more than 5 product photos.");
  const newPhotos=selectedFiles.length?await Promise.all(selectedFiles.map(file=>uploadAsset(file))):null;
  let existingPhotos=[];
  if(editingProductId&&!newPhotos){
   const {data:oldProduct,error:oldError}=await db.from("products").select("image_url,image_urls").eq("id",editingProductId).eq("owner_id",currentUser.id).maybeSingle();
   if(oldError||!oldProduct)throw oldError||new Error("Could not reload the existing product photos.");
   existingPhotos=Array.isArray(oldProduct.image_urls)&&oldProduct.image_urls.length?oldProduct.image_urls:(oldProduct.image_url?[oldProduct.image_url]:[]);
  }
  const image_urls=newPhotos||existingPhotos,image_url=image_urls[0]||null;
  const category=$("#productCategory").value.trim()||"General";
  const size_variants=isClothingCategory(category)?Array.from(document.querySelectorAll("[data-size-row]")).map(row=>{const v={size:row.dataset.sizeRow};row.querySelectorAll("[data-size-field]").forEach(input=>{v[input.dataset.sizeField]=Number(input.value||0)});return v}).filter(v=>v.stock>0||v.shoulder_cm>0||v.bust_cm>0||v.length_cm>0||v.sleeve_length_cm>0):isFootwearCategory(category)?Array.from(document.querySelectorAll("[data-shoe-size-row]")).map(row=>({size:row.dataset.shoeSizeRow,stock:Math.max(0,Math.floor(Number(row.querySelector("[data-shoe-stock]").value)||0))})).filter(v=>v.stock>0):[];
  const colorRows=Array.from(document.querySelectorAll("#colorVariantRows .color-variant-editor-row"));
  const color_variants=[];
  for(const row of colorRows){
   const color=row.querySelector("[data-color-name]").value.trim();if(!color)continue;
   const file=row.querySelector("[data-color-image]")?.files?.[0];
   const image_url=file?await uploadAsset(file):(row.querySelector("[data-color-existing-image]")?.value||"");
   color_variants.push({color,stock:Math.max(0,Math.floor(Number(row.querySelector("[data-color-stock]").value)||0)),image_url});
  }
  const payload={store_id:store.id,owner_id:currentUser.id,name:$("#productName").value.trim(),description:$("#productDescription").value.trim(),category,price:Number($("#productPrice").value),image_url,image_urls,size_variants,color_variants,status:"pending"};
  if(editingProductId){
   const {data:updated,error}=await db.from("products").update(payload).eq("id",editingProductId).eq("owner_id",currentUser.id).select("id").maybeSingle();
   if(error)throw error;if(!updated)throw new Error("The product was not updated. Refresh and try again.");
   await syncProductStock(editingProductId,currentUser.id,color_variants,size_variants,true);
   resetProductEditor();await loadSellerDashboard();setFeedback("productFeedback","Changes submitted for admin review. The product is pending approval.");
  }else{
   if(!image_url)throw new Error("Add at least one product photo.");
   const {data:created,error}=await db.from("products").insert(payload).select("id").single();if(error)throw error;
   await syncProductStock(created.id,currentUser.id,color_variants,size_variants,false);
   e.target.reset();$("#clothingSizeFields").hidden=true;$("#shoeSizeFields").hidden=true;renderColorVariantEditor([]);$("#productImagePreview").innerHTML="";setFeedback("productFeedback","Product submitted for review.");await loadSellerDashboard();
  }
 }catch(err){setFeedback("productFeedback",err.message||"Could not save product.",true)}
});
// Seller auth refreshes explicitly on page load, sign-in and sign-out to prevent duplicate layout updates during scrolling.
$("#year").textContent=new Date().getFullYear();
setFooterAdPlacement("footer1");
 document.addEventListener("novaaimalls:show-directory",()=>{if(!mallGrid.children.length)renderMalls(search?.value||"");});
 loadMallDestinations().then(async()=>{const params=new URLSearchParams(window.location.search);const sharedMall=params.get("mall"),sharedStoreId=params.get("store"),sharedProductId=params.get("product");if(sharedMall||sharedStoreId||sharedProductId){document.dispatchEvent(new Event("showMalls"));document.body.classList.remove("tv-home");}if(sharedMall){const target=malls.find(m=>m.slug===sharedMall||m.id===sharedMall);if(target)await openMall(target.id);}if(!sharedStoreId||!db)return;const {data:sharedStore}=await db.from("stores").select("id,mall_slug").eq("id",sharedStoreId).eq("status","approved").maybeSingle();if(sharedStore&&malls.some(m=>m.id===sharedStore.mall_slug)){await openMall(sharedStore.mall_slug);await openStore(sharedStore.id);if(sharedProductId){const {data:sharedProduct}=await db.from("products").select("id,name,description,price,image_url,image_urls,category,size_variants,color_variants").eq("id",sharedProductId).eq("store_id",sharedStore.id).eq("status","approved").maybeSingle();if(sharedProduct)await openMallProduct(sharedProduct,sharedStore);}}});setAuthMode("login");