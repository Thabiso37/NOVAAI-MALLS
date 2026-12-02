const SUPABASE_URL="https://naeaddqpkhedqwmgqqme.supabase.co";
const SUPABASE_PUBLISHABLE_KEY="sb_publishable__p7FH1vEdQH8SYKczGO4Xg_sqQ2eO0A";
const tvDb=window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
const scenes=["scene-one","scene-two","scene-three","scene-four","scene-five"];
const durations=[8,5,10,7,10];
let current=0,started=Date.now();
const scene=document.getElementById("visualScene");
function playNext(){current=(current+1)%scenes.length;scene.className="visual-scene "+scenes[current];started=Date.now();}
setInterval(()=>{if(Date.now()-started>=durations[current]*1000)playNext()},100);
const adOverlay=document.getElementById("tvAdOverlay"),adImage=document.getElementById("tvAdImage"),adCounter=document.getElementById("tvAdCounter");
let tvAds=[],adIndex=0,adTimer=null;
async function loadTvAds(){
 const {data,error}=await tvDb.from("mall_advertisements").select("id,title,image_url,click_url,sort_order").eq("is_active",true).order("sort_order").order("created_at");
 if(error||!data?.length){adOverlay.hidden=true;return}
 tvAds=data;showTvAd();
 if(adTimer)clearInterval(adTimer);
 adTimer=setInterval(()=>{adIndex=(adIndex+1)%tvAds.length;showTvAd()},12000);
}
function showTvAd(){
 const ad=tvAds[adIndex];if(!ad)return;
 adImage.src=ad.image_url;adImage.alt=ad.title;adOverlay.hidden=false;
 adCounter.textContent=(adIndex+1)+" / "+tvAds.length;
 adOverlay.dataset.clickUrl=ad.click_url||"";
}
adOverlay.addEventListener("click",()=>{const url=adOverlay.dataset.clickUrl;if(url)window.open(url,"_blank","noopener,noreferrer")});
loadTvAds();
setInterval(loadTvAds,60000);
// Keep the TV screen clean; swipe up to open the Malls section.
let touchStartY=null;
document.addEventListener("touchstart",event=>{touchStartY=event.changedTouches[0].clientY},{passive:true});
document.addEventListener("touchend",event=>{if(touchStartY===null)return;const distance=touchStartY-event.changedTouches[0].clientY;if(distance>70)document.dispatchEvent(new Event("showMalls"));touchStartY=null},{passive:true});
document.addEventListener("keydown",event=>{if(event.key==="ArrowUp")document.dispatchEvent(new Event("showMalls"))});
