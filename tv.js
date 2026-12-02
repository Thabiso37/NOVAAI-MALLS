const SUPABASE_URL="https://naeaddqpkhedqwmgqqme.supabase.co";
const SUPABASE_PUBLISHABLE_KEY="sb_publishable__p7FH1vEdQH8SYKczGO4Xg_sqQ2eO0A";
const tvDb=window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
const scenes=["scene-one","scene-two","scene-three","scene-four","scene-five"];
const durations=[8,5,10,7,10];
let current=0,started=Date.now();
const scene=document.getElementById("visualScene");
function playNext(){current=(current+1)%scenes.length;scene.className="visual-scene "+scenes[current];started=Date.now();}
setInterval(()=>{if(Date.now()-started>=durations[current]*1000)playNext()},100);

const adOverlay=document.getElementById("tvAdOverlay");
const adImage=document.getElementById("tvAdImage");
const adCounter=document.getElementById("tvAdCounter");
let tvAds=[],adIndex=0,adTimer=null;
let lastAdIds="";
async function loadTvAds(){
 try{
  const {data,error}=await tvDb.from("mall_advertisements")
   .select("id,title,image_url,click_url,sort_order,created_at")
   .eq("is_active",true)
   .order("sort_order",{ascending:true})
   .order("created_at",{ascending:true});
  if(error)throw error;
  const valid=(data||[]).filter(ad=>ad.image_url&&/^https:\/\//i.test(ad.image_url));
  if(!valid.length){tvAds=[];adOverlay.hidden=true;if(adTimer){clearInterval(adTimer);adTimer=null;}return;}
  const ids=valid.map(ad=>ad.id).join(",");
  tvAds=valid;
  if(ids!==lastAdIds){lastAdIds=ids;adIndex=0;}
  else adIndex=adIndex%tvAds.length;
  showTvAd();
  if(adTimer)clearInterval(adTimer);
  adTimer=setInterval(()=>{if(tvAds.length>1){adIndex=(adIndex+1)%tvAds.length;showTvAd();}},12000);
 }catch(error){
  console.error("NOVAAI MALLS TV advertisement load failed:",error);
  adOverlay.hidden=true;
 }
}
function showTvAd(){
 const ad=tvAds[adIndex];if(!ad)return;
 adOverlay.dataset.clickUrl=ad.click_url||"";
 adImage.alt=ad.title||"Advertisement";
 adImage.onload=()=>{adOverlay.hidden=false;};
 adImage.onerror=()=>{console.error("NOVAAI MALLS TV could not load advertisement image:",ad.image_url);adOverlay.hidden=true;};
 adImage.src=ad.image_url;
 adCounter.textContent=(adIndex+1)+" / "+tvAds.length;
 if(adImage.complete&&adImage.naturalWidth>0)adOverlay.hidden=false;
}
adOverlay.addEventListener("click",()=>{const url=adOverlay.dataset.clickUrl;if(url)window.open(url,"_blank","noopener,noreferrer")});
loadTvAds();
setInterval(loadTvAds,30000);

// Keep the TV screen clean; swipe up to open the Malls section.
let touchStartY=null;
document.addEventListener("touchstart",event=>{touchStartY=event.changedTouches[0].clientY},{passive:true});
document.addEventListener("touchend",event=>{if(touchStartY===null)return;const distance=touchStartY-event.changedTouches[0].clientY;if(distance>70)document.dispatchEvent(new Event("showMalls"));touchStartY=null},{passive:true});
document.addEventListener("keydown",event=>{if(event.key==="ArrowUp")document.dispatchEvent(new Event("showMalls"))});
