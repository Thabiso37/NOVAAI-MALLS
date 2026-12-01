const scenes=["scene-one","scene-two","scene-three","scene-four","scene-five"];
const durations=[8,5,10,7,10];
let current=0,started=Date.now();
const scene=document.getElementById("visualScene");
function playNext(){current=(current+1)%scenes.length;scene.className="visual-scene "+scenes[current];started=Date.now();}
setInterval(()=>{if(Date.now()-started>=durations[current]*1000)playNext()},100);
