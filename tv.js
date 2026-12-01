const scenes=["scene-one","scene-two","scene-three","scene-four","scene-five"];
const durations=[8,5,10,7,10];
let current=0,started=Date.now();
const scene=document.getElementById("visualScene");
function playNext(){current=(current+1)%scenes.length;scene.className="visual-scene "+scenes[current];started=Date.now();}
setInterval(()=>{if(Date.now()-started>=durations[current]*1000)playNext()},100);

// Keep the TV screen completely clean; swipe up to open the Malls section.
let touchStartY = null;
document.addEventListener("touchstart", event => {
  touchStartY = event.changedTouches[0].clientY;
}, {passive:true});
document.addEventListener("touchend", event => {
  if (touchStartY === null) return;
  const distance = touchStartY - event.changedTouches[0].clientY;
  if (distance > 70) document.dispatchEvent(new Event("showMalls"));
  touchStartY = null;
}, {passive:true});
document.addEventListener("keydown", event => {
  if (event.key === "ArrowUp") document.dispatchEvent(new Event("showMalls"));
});
