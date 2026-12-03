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
  '<div class="mall-card-footer"><span class="mall-card-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16l-1.4 13H5.4L4 8Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></svg></span><div class="mall-card-info"><h3>'+safe(m.name)+'</h3><span>'+safe(m.city)+' · '+safe(m.province)+'</span><p>Shop local. Shop smart.</p></div></div></article>'
 ).join(""):'<div class="empty-state">No destinations match your search.</div>';
}
async function loadDirectory(){
 try{
  const data=await rows("mall_destinations?select=slug,name,city,province,image_url,communities&is_active=eq.true&order=name.asc");
  renderCards(data);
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