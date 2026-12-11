(function(){
"use strict";
const API="https://naeaddqpkhedqwmgqqme.supabase.co/rest/v1";
const KEY="sb_publishable__p7FH1vEdQH8SYKczGO4Xg_sqQ2eO0A";
const $=id=>document.getElementById(id);
const safe=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=v=>String(v||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s+/g," ").trim();
let adTimer=null,allMalls=[],nearbyFilter=null;
async function rows(path){
 const r=await fetch(API+"/"+path,{headers:{apikey:KEY,Accept:"application/json"},cache:"no-store"});
 if(!r.ok)throw new Error("HTTP "+r.status);
 return r.json();
}
function renderCards(data){
 const grid=$("mallGrid");if(!grid)return;
 allMalls=Array.isArray(data)&&data.length?data:[];
 const query=norm($("mallSearch")?.value);
 const visible=allMalls.filter(m=>{
  if(!norm([m.name,m.city,m.province].join(" ")).includes(query))return false;
  if(!nearbyFilter)return true;
  const area=norm(nearbyFilter.city),province=norm(nearbyFilter.province);
  const covered=norm(m.city)===area||(m.communities||[]).some(c=>norm(c)===area);
  return covered&&(!province||norm(m.province)===province);
 });
 const count=$("mallCount");
 if(count){count.hidden=false;count.textContent=visible.length+" destination"+(visible.length===1?"":"s");}
 grid.innerHTML=visible.length?visible.map((m,i)=>
  '<article class="mall-card" data-mall="'+safe(m.slug)+'" tabindex="0" role="button" aria-label="Enter '+safe(m.name)+'">'+
  (m.image_url?'<div class="mall-card-art"><img class="mall-front-photo" src="'+safe(m.image_url)+'" alt="'+safe(m.name)+' mall front photo" loading="lazy"></div>':'<div class="mall-card-art mall-art-'+(i+1)+'" aria-hidden="true"><div class="mall-card-sky"></div><div class="mall-card-building"><div class="mall-card-roof"></div><div class="mall-card-glass"></div><div class="mall-card-entrance"></div><div class="mall-card-light"></div></div><div class="mall-card-palms"><i></i><i></i></div><span class="mall-card-art-label">NOVAAI DIGITAL DESTINATION</span></div>')+
  '<div class="mall-card-footer"><span class="mall-card-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16l-1.4 13H5.4L4 8Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></svg></span><div class="mall-card-info"><h3>'+safe(m.name)+'</h3><span>'+safe(m.city)+' · '+safe(m.province)+'</span><p>Shop local. Shop smart.</p></div></div><button type="button" class="card-share-button mall-destination-share" style="position:absolute!important;right:12px!important;bottom:12px!important;top:auto!important;left:auto!important;display:grid!important;visibility:visible!important;opacity:1!important;z-index:999!important;width:44px!important;height:44px!important;min-width:44px!important;max-width:44px!important;place-items:center!important;margin:0!important;padding:0!important;border:2px solid #21cfff!important;border-radius:50%!important;background:#07558a!important;color:#fff!important;box-shadow:0 0 0 3px #061a3b,0 0 18px #12cfff99!important" aria-label="Share '+safe(m.name)+'" title="Share mall" data-share-card data-share-title="'+safe(m.name)+'" data-share-text="Explore '+safe(m.name)+' on NOVAAI MALLS" data-share-url="'+safe((()=>{const u=new URL(window.location.href);u.searchParams.set("mall",m.slug);u.hash="";return u.toString()})())+'"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.6 6.6-4.2M8.7 13.4l6.6 4.2"/></svg></button></article>'
 ).join(""):'<div class="empty-state">No destinations match your search.</div>';
 grid.querySelectorAll("[data-mall]").forEach(card=>{
  const mall=visible.find(m=>m.slug===card.getAttribute("data-mall"));
  card.style.cursor="pointer";
  card.addEventListener("click",e=>{
   if(e.target.closest("[data-share-card]"))return;
   e.preventDefault();
   if(mall)enterMall(mall);
  });
  card.addEventListener("keydown",e=>{
   if(e.key==="Enter"||e.key===" "){e.preventDefault();if(mall)enterMall(mall);}
  });
 });
}
async function loadDirectory(){
 try{
  const data=await rows("mall_destinations?select=slug,name,city,province,image_url,communities&is_active=eq.true&order=name.asc");
  renderCards(data);
  const params=new URLSearchParams(window.location.search);
  const sharedMall=params.get("mall");
  if(sharedMall){const target=allMalls.find(m=>m.slug===sharedMall);if(target)enterMall(target);}
  const sharedStoreId=params.get("store");
  if(sharedStoreId){
   const stores=await rows("stores?select=id,mall_slug&id=eq."+encodeURIComponent(sharedStoreId)+"&status=eq.approved");
   const sharedStore=stores[0],target=sharedStore&&allMalls.find(m=>m.slug===sharedStore.mall_slug||m.id===sharedStore.mall_slug);
   if(sharedStore&&target){await enterMall(target);await enterStore(sharedStore.id,target);}
  }
 }catch(e){
  console.error("Mall directory recovery:",e);
  if(!$("mallGrid")?.children.length){
   $("mallGrid").innerHTML='<div class="empty-state">Mall destinations could not load. Please refresh the page.</div>';
  }
 }
}
function loadFooterAds(){
 const host=$("globalAdvertisingBoard");if(!host)return;
 if(adTimer)clearTimeout(adTimer);
 rows("mall_advertisements?select=id,title,media_type,image_url,video_url,click_url,sort_order,created_at&is_active=eq.true&placement=eq.footer1&order=sort_order.asc,created_at.asc")
 .then(ads=>{
  const valid=(ads||[]).filter(a=>a.media_type==="video"?a.video_url:a.image_url);
  if(!valid.length){host.innerHTML='<div class="global-ad-empty"><span>✦</span><b>Advertising board</b><small>Featured promotions will appear here.</small></div>';return;}
  let i=0;
  const render=()=>{
   const a=valid[i%valid.length],video=a.media_type==="video";
   const link=document.createElement("a");link.className="global-ad-link";link.target="_blank";link.rel="noopener noreferrer";
   if(a.click_url&&/^https:\/\//i.test(a.click_url))link.href=a.click_url;
   const frame=document.createElement("div");frame.className="global-ad-frame";
   const media=document.createElement(video?"video":"img");media.className="global-ad-media";
   if(video){media.src=a.video_url;media.autoplay=true;media.muted=true;media.loop=true;media.playsInline=true;media.setAttribute("playsinline","");media.addEventListener("error",()=>{i++;render()},{once:true});}
   else{media.src=a.image_url;media.alt=a.title||"Mall advertisement";}
   const tag=document.createElement("span");tag.className="global-ad-tag";tag.textContent="ADVERTISEMENT";
   const title=document.createElement("span");title.className="global-ad-title";title.textContent=a.title||"";
   frame.append(media,tag,title);link.append(frame);host.replaceChildren(link);
   if(video){media.play().catch(()=>{});adTimer=setTimeout(()=>{i=(i+1)%valid.length;render()},30000);}
   else adTimer=setTimeout(()=>{i=(i+1)%valid.length;render()},8000);
  };
  render();
 }).catch(e=>console.error("Footer advertising recovery:",e));
}
function enterProduct(product,store,mall){
 const content=$("mallDetailContent");if(!content||!product||!store)return;
 const back=()=>enterStore(store.id,mall);
 const money="R "+Number(product.price||0).toLocaleString("en-ZA",{minimumFractionDigits:2,maximumFractionDigits:2});
 const phone=String(store.phone_number||"").trim();
 let digits=String(store.whatsapp_number||"").replace(/\\D/g,"");
 if(digits.startsWith("0"))digits="27"+digits.slice(1);
 else if(digits.length===9&&/^[678]/.test(digits))digits="27"+digits;
 const wa=digits?"https://wa.me/"+digits+"?text="+encodeURIComponent("Hi, I am interested in "+(product.name||"your product")+" on NOVAAI MALLS."):"";
 const photos=Array.isArray(product.image_urls)&&product.image_urls.length?product.image_urls.slice(0,5):(product.image_url?[product.image_url]:[]);
 content.innerHTML=
 '<button type="button" class="mall-product-back" aria-label="Back to storefront">← <span>Back to '+safe(store.name)+'</span></button>'+
 '<section class="mall-product-detail"><div class="mall-product-detail-photo">'+(photos[0]?'<img class="mall-main-product-photo" src="'+safe(photos[0])+'" alt="'+safe(product.name||"Product photo")+'" loading="eager">':'<div class="market-style-product-placeholder">Product photo unavailable</div>')+'</div>'+
 '<div class="mall-product-detail-content"><p class="mall-product-category">'+safe(product.category||"GENERAL")+'</p><h1>'+safe(product.name||"Product")+'</h1><div class="mall-product-price-row"><div class="mall-product-detail-price">'+money+'</div><span class="mall-product-availability">Ask seller</span></div>'+
 '<section class="mall-product-description"><h2>Product information</h2><p>'+safe(product.description||"The seller has not supplied a product description.")+'</p></section>'+
 '<section class="mall-product-seller"><div class="mall-seller-identity"><span class="mall-seller-avatar">'+safe((store.name||"S").trim().charAt(0).toUpperCase())+'</span><div><h2>'+safe(store.name)+'</h2><p class="mall-approved-label">APPROVED SELLER</p></div></div><p class="mall-product-seller-note">Contact the seller directly about this product.</p><div class="mall-product-contact">'+(phone?'<a class="mall-product-contact-button mall-call-button" href="tel:'+safe(phone.replace(/[^+\\d]/g,""))+'">Call Seller</a>':'')+(wa?'<a class="mall-product-contact-button mall-whatsapp-button" href="'+wa+'" target="_blank" rel="noopener noreferrer">WhatsApp Seller</a>':'')+((!phone&&!wa)?'<p class="mall-no-contact">Seller contact details have not been added yet.</p>':'')+'</div></section></div></section>'+
 (photos.length>1?'<div class="mall-product-gallery">'+photos.map((url,i)=>'<button type="button" class="mall-product-thumb '+(i===0?'active':'')+'" data-photo="'+i+'"><img src="'+safe(url)+'" alt="'+safe(product.name||"Product")+' photo '+(i+1)+'"></button>').join("")+'</div>':'');
 content.querySelector(".mall-product-back")?.addEventListener("click",back);
 content.querySelectorAll("[data-photo]").forEach(button=>button.addEventListener("click",()=>{const main=content.querySelector(".mall-main-product-photo");if(main)main.src=photos[Number(button.dataset.photo)];content.querySelectorAll("[data-photo]").forEach(b=>b.classList.toggle("active",b===button));}));
 window.scrollTo({top:0,left:0,behavior:"instant"});
}
async function enterStore(storeId,mall){
 const content=$("mallDetailContent");if(!content)return;
 const back=()=>enterMall(mall);
 content.innerHTML='<p class="directory-loading">Opening storefront…</p>';
 window.scrollTo({top:0,left:0,behavior:"instant"});
 try{
  const list=await rows("stores?select=id,name,slug,description,logo_url,store_banner_url,phone_number,whatsapp_number,store_background_color&id=eq."+encodeURIComponent(storeId)+"&status=eq.approved");
  const store=list[0];
  if(!store){content.innerHTML='<p class="directory-loading">This storefront is unavailable.</p>';return;}
  const products=await rows("products?select=id,name,description,price,image_url,image_urls,size_variants,category&store_id=eq."+encodeURIComponent(storeId)+"&status=eq.approved&order=created_at.desc");
  const background=/^#[0-9a-f]{6}$/i.test(store.store_background_color||"")?store.store_background_color:"#ffffff";
  const banner=store.store_banner_url||store.logo_url;
  content.innerHTML=
   '<section class="market-style-store" style="--store-background:'+background+';--store-text:#172b49;--store-muted:#64748b;">'+
   '<div class="market-style-banner">'+(banner?'<img src="'+safe(banner)+'" alt="'+safe(store.name)+' storefront banner">':'<span class="market-style-monogram">'+safe((store.name||"S").slice(0,1).toUpperCase())+'</span>')+'</div>'+
   '<div class="market-style-identity"><div class="market-style-store-logo">'+(store.logo_url?'<img src="'+safe(store.logo_url)+'" alt="">':'<span>'+safe((store.name||"S").slice(0,1).toUpperCase())+'</span>')+'</div><div class="market-style-store-info"><p class="eyebrow">INDEPENDENT STOREFRONT</p><h1>'+safe(store.name)+'</h1><p>'+safe(store.description||"Browse products from this independent seller.")+'</p><div class="market-style-store-meta"><span>✦ Approved store</span><span>'+products.length+' product'+(products.length===1?"":"s")+'</span></div></div></div>'+
   '<div class="market-style-products-head"><div><p class="eyebrow">SHOP THE COLLECTION</p><h2>Products from this Store</h2></div><span>'+products.length+' available</span></div>'+
   '<div class="market-style-product-grid">'+(products.length?products.map(p=>{const shareUrl=new URL(window.location.href);shareUrl.searchParams.set("store",store.id);shareUrl.searchParams.set("product",p.id);const shareText=(p.name||"Product")+" — R "+Number(p.price||0).toLocaleString("en-ZA",{minimumFractionDigits:2,maximumFractionDigits:2})+" | "+store.name+" | NOVAAI MALLS";return '<article class="market-style-product-card mall-product-open" data-product="'+safe(p.id)+'" aria-label="View '+safe(p.name||"product")+'" role="button" tabindex="0" style="position:relative!important;padding-bottom:66px!important">'+(p.image_url?'<img loading="lazy" src="'+safe(p.image_url)+'" alt="'+safe(p.name)+'">':'<div class="market-style-product-placeholder">N</div>')+'<span class="market-style-product-info"><small>'+safe(p.category||"General")+'</small><b>'+safe(p.name||"Product")+'</b><span class="mall-product-short-description">'+safe(p.description||"")+'</span><strong>R '+Number(p.price||0).toLocaleString("en-ZA",{minimumFractionDigits:2,maximumFractionDigits:2})+'</strong><em>View product →</em></span><button type="button" class="storefront-product-share" aria-label="Share '+safe(p.name||"Product")+'" title="Share product" data-share-card data-share-title="'+safe(p.name||"Product")+'" data-share-text="'+safe(shareText)+'" data-share-url="'+safe(shareUrl.toString())+'" style="position:absolute!important;right:10px!important;bottom:10px!important;display:grid!important;visibility:visible!important;opacity:1!important;z-index:100!important;width:44px!important;height:44px!important;place-items:center!important;border:1px solid #21cfff!important;border-radius:50%!important;background:#07558a!important;color:#54e5ff!important;box-shadow:0 0 18px #12cfff88!important"><svg viewBox="0 0 24 24" aria-hidden="true" style="width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.9"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.6 6.6-4.2M8.7 13.4l6.6 4.2"/></svg></button></article>';}).join(""):'<div class="market-style-empty"><b>No products available yet</b><p>This store has not published approved products. Check back soon.</p></div>')+'</div></section>';
  content.querySelectorAll("[data-product]").forEach(card=>{card.addEventListener("click",event=>{if(event.target.closest("[data-share-card]"))return;const selected=products.find(p=>String(p.id)===card.dataset.product);if(selected)enterProduct(selected,store,mall);});card.addEventListener("keydown",event=>{if((event.key==="Enter"||event.key===" ")&&!event.target.closest("[data-share-card]")){event.preventDefault();card.click();}});});
  const sharedProductId=new URLSearchParams(window.location.search).get("product");
  if(sharedProductId){const sharedProduct=products.find(p=>String(p.id)===sharedProductId);if(sharedProduct)enterProduct(sharedProduct,store,mall);}
 }catch(err){
  console.error("Storefront recovery:",err);
  content.innerHTML='<p class="directory-loading">The storefront could not load right now. Please try again.</p>';
 }
}
async function enterMall(mall){
 const directory=$("malls"),detail=$("mallDetailPage"),content=$("mallDetailContent");
 if(!mall||!detail||!content)return;
 if(directory)directory.hidden=true;
 if($("sellerArea"))$("sellerArea").hidden=true;
 if($("mallApp")){$("mallApp").hidden=false;$("mallApp").style.display="block";}
 detail.hidden=false;
 document.body.classList.remove("tv-home");
 const title=$("mallBrandName"),suffix=$("mallBrandSuffix"),tagline=$("mallBrandTagline"),back=$("mallHeaderBack");
 if(title)title.textContent=mall.name||"NOVAAI";
 if(suffix)suffix.hidden=true;if(tagline)tagline.hidden=true;
 if(back){back.hidden=false;back.onclick=showDirectory;}
 if($("globalAdBoardSection"))$("globalAdBoardSection").hidden=true;
 if($("footer2AdBoardSection"))$("footer2AdBoardSection").hidden=true;
 $("mallsNavButton")?.classList.add("active");
 content.innerHTML='<div class="mall-page-hero"><section class="mall-advertising-section mall-advertising-hero" aria-label="Mall advertising"><div class="mall-ad-display" id="mallAdvertisingBoard"><div class="mall-ad-empty"><span>✦</span><b>Advertising space</b><small>Loading promotions…</small></div></div></section><div class="mall-page-directory"><div class="mall-store-list" id="liveStoreGrid"><p class="directory-loading">Loading approved stores…</p></div></div></div>';
 window.scrollTo({top:0,left:0,behavior:"instant"});
 try{
  const ads=await rows("mall_advertisements?select=id,title,media_type,image_url,video_url,click_url&is_active=eq.true&placement=eq.mall&mall_slug=eq."+encodeURIComponent(mall.slug)+"&order=sort_order.asc");
  const board=$("mallAdvertisingBoard");
  if(board&&ads.length){
   let i=0;
   const show=()=>{
    const ad=ads[i%ads.length],src=ad.media_type==="video"?ad.video_url:ad.image_url;
    if(!src)return;
    const link=document.createElement("a");link.className="mall-ad-link";
    if(ad.click_url&&/^https:\/\//i.test(ad.click_url)){link.href=ad.click_url;link.target="_blank";link.rel="noopener noreferrer";}
    const frame=document.createElement("div");frame.className="mall-ad-frame";
    const media=document.createElement(ad.media_type==="video"?"video":"img");media.className="mall-ad-media";
    if(ad.media_type==="video"){media.src=src;media.autoplay=true;media.muted=true;media.loop=true;media.playsInline=true;media.setAttribute("playsinline","");media.play().catch(()=>{});}
    else{media.src=src;media.alt=ad.title||"Mall advertisement";}
    frame.append(media);link.append(frame);board.replaceChildren(link);
   };
   show();if(ads.length>1){if(adTimer)clearInterval(adTimer);adTimer=setInterval(()=>{i++;show();},10000);}
  }
  const stores=await rows("stores?select=id,name,slug,description,logo_url,store_banner_url&mall_slug=eq."+encodeURIComponent(mall.slug)+"&status=eq.approved&order=created_at.desc");
  const grid=$("liveStoreGrid");if(!grid||detail.hidden)return;
  if(!stores.length){grid.innerHTML='<div class="no-live-stores"><span>✦</span><b>Be one of the first stores here.</b><p>This destination is ready for independent sellers. Approved stores will appear here automatically.</p></div>';return;}
  grid.innerHTML=stores.map(st=>'<button class="mall-store-card" type="button" data-fallback-store="'+safe(st.id)+'"><span class="mall-store-picture-tile">'+(st.store_banner_url||st.logo_url?'<img loading="lazy" src="'+safe(st.store_banner_url||st.logo_url)+'" alt="'+safe(st.name)+' storefront">':'<span class="mall-store-picture-fallback"></span>')+'</span><span class="mall-store-card-content"><span class="mall-store-card-identity"><span class="mall-store-card-logo">'+(st.logo_url?'<img loading="lazy" src="'+safe(st.logo_url)+'" alt="">':'<b>'+safe((st.name||"S").slice(0,1).toUpperCase())+'</b>')+'</span><span class="mall-store-card-copy"><strong class="mall-store-name">'+safe(st.name)+'</strong><small class="mall-store-approved">✓ Approved store</small></span></span><span class="mall-store-description">'+safe(st.description||"")+'</span><span class="mall-store-card-bottom"><span class="mall-store-product-count">Visit this store</span><span class="mall-store-card-visit">Visit Store ›</span></span></span></button>').join("");
  grid.querySelectorAll("[data-fallback-store]").forEach(btn=>btn.addEventListener("click",()=>enterStore(btn.dataset.fallbackStore,mall)));
 }catch(err){console.error("Could not open mall:",err);const grid=$("liveStoreGrid");if(grid)grid.innerHTML='<p class="directory-loading">This mall is temporarily unavailable. Please try again.</p>';}
}
function showDirectory(){
 if($("tvHome"))$("tvHome").hidden=true;
 if($("mallApp")){$("mallApp").hidden=false;$("mallApp").style.display="block";}
 document.body.classList.remove("tv-home");
 if($("malls"))$("malls").hidden=false;
 if($("mallDetailPage"))$("mallDetailPage").hidden=true;
 if($("sellerArea"))$("sellerArea").hidden=true;
 if($("globalAdBoardSection")){$("globalAdBoardSection").hidden=false;$("globalAdBoardSection").style.display="block";}
 if($("footer2AdBoardSection"))$("footer2AdBoardSection").hidden=true;
 $("tvNavButton")?.classList.remove("active");$("mallsNavButton")?.classList.add("active");$("sellerNavButton")?.classList.remove("active");
 window.scrollTo(0,0);loadDirectory();loadFooterAds();
}
document.addEventListener("DOMContentLoaded",function(){
 $("mallsNavButton")?.addEventListener("click",e=>{e.preventDefault();showDirectory();},true);
 $("mallGrid")?.addEventListener("click",e=>{
  if(e.target.closest("[data-share-card]"))return;
  const card=e.target.closest("[data-mall]");if(!card)return;
  const mall=allMalls.find(m=>m.slug===card.dataset.mall)||allMalls.find(m=>m.id===card.dataset.mall);
  if(!mall)return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  enterMall(mall);
 },true);
 $("mallGrid")?.addEventListener("keydown",e=>{
  if(e.key!=="Enter"&&e.key!==" ")return;
  if(e.target.closest("[data-share-card]"))return;
  const card=e.target.closest("[data-mall]");if(!card)return;
  const mall=allMalls.find(m=>m.slug===card.dataset.mall)||allMalls.find(m=>m.id===card.dataset.mall);
  if(!mall)return;e.preventDefault();e.stopPropagation();enterMall(mall);
 },true);
 $("mallSearch")?.addEventListener("input",()=>renderCards(allMalls));
 $("mallNearbyToggle")?.addEventListener("click",()=>{
  const panel=$("mallNearbyPanel");if(!panel)return;
  panel.hidden=!panel.hidden;$("mallNearbyToggle").setAttribute("aria-expanded",String(!panel.hidden));
  if(!panel.hidden)$("mallNearbyCity")?.focus();
 });
 $("mallNearbySearch")?.addEventListener("click",()=>{
  const city=$("mallNearbyCity")?.value||"",province=$("mallNearbyProvince")?.value||"";
  if(!norm(city)){if($("mallNearbyStatus"))$("mallNearbyStatus").textContent="Enter a town or city first.";return;}
  nearbyFilter={city,province};renderCards(allMalls);
  if($("mallNearbyStatus"))$("mallNearbyStatus").textContent="Showing malls serving that area.";
 });
 $("mallNearbyClear")?.addEventListener("click",()=>{
  nearbyFilter=null;if($("mallNearbyCity"))$("mallNearbyCity").value="";
  if($("mallNearbyProvince"))$("mallNearbyProvince").value="";
  if($("mallNearbyStatus"))$("mallNearbyStatus").textContent="Nearby filter cleared.";
  renderCards(allMalls);
 });
 $("mallNearbyCity")?.addEventListener("keydown",e=>{if(e.key==="Enter")$("mallNearbySearch")?.click();});
 $("tvNavButton")?.addEventListener("click",()=>{if($("mallApp"))$("mallApp").hidden=true;if($("tvHome"))$("tvHome").hidden=false;document.body.classList.add("tv-home");},true);
 document.addEventListener("showMalls",showDirectory);
 loadDirectory();
 if(location.hash==="#malls")showDirectory();
});
window.addEventListener("pageshow",()=>{if(location.hash==="#malls")showDirectory();});
})();