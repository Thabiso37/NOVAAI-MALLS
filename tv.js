const SUPABASE_URL="https://naeaddqpkhedqwmgqqme.supabase.co";
const SUPABASE_PUBLISHABLE_KEY="sb_publishable__p7FH1vEdQH8SYKczGO4Xg_sqQ2eO0A";
const scenes=["scene-one","scene-two","scene-three","scene-four","scene-five"];
const durations=[8,5,10,7,10];
let current=0,started=Date.now();
const scene=document.getElementById("visualScene");
function playNext(){if(!scene)return;current=(current+1)%scenes.length;scene.className="visual-scene "+scenes[current];started=Date.now();}
setInterval(()=>{if(Date.now()-started>=durations[current]*1000)playNext()},100);

const adOverlay=document.getElementById("tvAdOverlay");
const adImage=document.getElementById("tvAdImage");
const adCounter=document.getElementById("tvAdCounter");
let tvAds=[],adIndex=0,adTimer=null;
let lastAdIds="",loadingAds=false;
async function loadTvAds(){
 if(loadingAds)return;
 loadingAds=true;
 try{
  // Use the public REST endpoint directly so TV playback does not depend on
  // the Supabase browser SDK having initialized successfully.
  const endpoint=SUPABASE_URL+"/rest/v1/mall_advertisements?select=id,title,image_url,click_url,sort_order,created_at&is_active=eq.true&order=sort_order.asc,created_at.asc";
  const response=await fetch(endpoint,{method:"GET",cache:"no-store",headers:{
   apikey:SUPABASE_PUBLISHABLE_KEY,
   Authorization:"Bearer "+SUPABASE_PUBLISHABLE_KEY,
   Accept:"application/json"
  }});
  if(!response.ok)throw new Error("Advertisement request failed ("+response.status+"): "+(await response.text()).slice(0,300));
  const data=await response.json();
  const valid=(Array.isArray(data)?data:[]).filter(ad=>ad.image_url&&/^https:\/\//i.test(ad.image_url));
  if(!valid.length){
   tvAds=[];adOverlay.hidden=true;
   if(adTimer){clearInterval(adTimer);adTimer=null;}
   console.info("NOVAAI MALLS TV: no active advertisements returned.");
   return;
  }
  const ids=valid.map(ad=>ad.id).join(",");
  tvAds=valid;
  if(ids!==lastAdIds){lastAdIds=ids;adIndex=0;}else adIndex=adIndex%tvAds.length;
  showTvAd();
  if(adTimer)clearInterval(adTimer);
  adTimer=setInterval(()=>{if(tvAds.length>1){adIndex=(adIndex+1)%tvAds.length;showTvAd();}},12000);
  console.info("NOVAAI MALLS TV: loaded "+tvAds.length+" active advertisement(s).");
 }catch(error){
  console.error("NOVAAI MALLS TV advertisement load failed:",error);
  // Keep an already loaded advertisement visible during a temporary refresh failure.
  if(!tvAds.length)adOverlay.hidden=true;
 }finally{loadingAds=false;}
}
function showTvAd(){
 const ad=tvAds[adIndex];if(!ad)return;
 adOverlay.dataset.clickUrl=ad.click_url||"";
 adImage.alt=ad.title||"Advertisement";
 adImage.onload=()=>{adOverlay.hidden=false;};
 adImage.onerror=()=>{
  console.error("NOVAAI MALLS TV could not load advertisement image:",ad.image_url);
  adOverlay.hidden=true;
 };
 adImage.src=ad.image_url;
 adCounter.textContent=(adIndex+1)+" / "+tvAds.length;
 if(adImage.complete&&adImage.naturalWidth>0)adOverlay.hidden=false;
}
adOverlay.addEventListener("click",()=>{const url=adOverlay.dataset.clickUrl;if(url)window.open(url,"_blank","noopener,noreferrer")});
loadTvAds();
setInterval(loadTvAds,15000);

let touchStartY=null;
document.addEventListener("touchstart",event=>{touchStartY=event.changedTouches[0].clientY},{passive:true});
document.addEventListener("touchend",event=>{if(touchStartY===null)return;const distance=touchStartY-event.changedTouches[0].clientY;if(distance>70)document.dispatchEvent(new Event("showMalls"));touchStartY=null},{passive:true});
document.addEventListener("keydown",event=>{if(event.key==="ArrowUp")document.dispatchEvent(new Event("showMalls"))});
