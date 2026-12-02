const malls = [
  {id:"vaal-mall",name:"Vaal on Mall",city:"Vanderbijlpark",province:"Gauteng",area:"Vaal Triangle",logo:"assets/vaal-on-mall.svg",description:"A digital shopping destination for independent businesses across the Vaal."},
  {id:"botshabelo-mall",name:"Botshabelo on Mall",city:"Botshabelo",province:"Free State",area:"Botshabelo",logo:"assets/botshabelo-on-mall.svg",description:"A digital shopping destination connecting Botshabelo shoppers with independent local sellers."}
];
const $=s=>document.querySelector(s);
const mallGrid=$("#mallGrid"), search=$("#mallSearch"), dialog=$("#detailDialog");
function renderMalls(query=""){
 const filtered=malls.filter(m=>(m.name+" "+m.city+" "+m.province+" "+m.area).toLowerCase().includes(query.toLowerCase()));
 $("#mallCount").textContent=filtered.length+" destination"+(filtered.length===1?"":"s");
 mallGrid.innerHTML=filtered.length?filtered.map((m,i)=>`<article class="mall-card" data-mall="${m.id}" tabindex="0" role="button" aria-label="Enter ${m.name}">
  <div class="mall-visual mall-architecture mall-architecture-${i+1}" aria-hidden="true">
   <div class="mall-skyline"></div><div class="mall-building-shell"><div class="mall-roofline"></div><div class="mall-glass-level level-upper"><i></i><i></i><i></i><i></i><i></i></div><div class="mall-canopy"></div><div class="mall-glass-level level-lower"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="mall-entry"><span></span></div><div class="mall-steps"></div></div><div class="mall-landscape landscape-left"></div><div class="mall-landscape landscape-right"></div><span class="mall-visual-kicker">NOVAAI DIGITAL DESTINATION</span><span class="mall-number">N° 0${i+1}</span>
  </div>
  <div class="mall-card-body"><img class="destination-logo" src="${m.logo}" alt="" loading="lazy"><div class="mall-card-copy"><h3>${m.name}</h3><span class="mall-location">${m.city} · ${m.province}</span><p>Independent shops. Local finds. One destination.</p></div><span class="mall-enter" aria-hidden="true">↗</span></div>
 </article>`).join(""):'<div class="empty-state">No destinations match your search. Try another location.</div>';
}
function openMall(id){
 const mall=malls.find(m=>m.id===id);if(!mall)return;
 const spaces=Array.from({length:6},(_,i)=>`<article class="storefront-space"><div class="storefront-art"><div class="storefront-awning"></div><div class="storefront-window"><span></span><span></span><span></span></div><div class="storefront-door"></div></div><div class="storefront-caption"><span>SELLER SPACE 0${i+1}</span><b>Independent storefront</b></div></article>`).join("");
 $("#dialogContent").innerHTML=`<div class="mall-interior-hero"><div class="interior-ceiling"></div><div class="interior-balcony"></div><div class="interior-shopfronts"><i></i><i></i><i></i><i></i><i></i></div><div class="interior-floor"></div><span class="interior-label">NOVAAI MALLS · ${mall.city.toUpperCase()}</span></div><div class="dialog-mall-heading"><img class="dialog-destination-logo" src="${mall.logo}" alt=""><div><p class="eyebrow">${mall.city.toUpperCase()} · ${mall.province.toUpperCase()}</p><h2 class="dialog-title">${mall.name}</h2><p class="dialog-muted">${mall.description}</p></div></div><div class="store-section-heading"><div><p class="eyebrow">THE SHOPPING DIRECTORY</p><h3>Independent storefronts</h3><p>Each space is ready for an independent seller to make it their own.</p></div><span class="store-count">SELLER SPACES</span></div><div class="store-directory">${spaces}</div><div class="seller-invite"><div class="seller-invite-mark">N</div><div><b>Your business belongs here.</b><p>Seller storefronts and their real logos will appear as businesses join this destination.</p></div></div>`;
 dialog.showModal();
}
mallGrid.addEventListener("click",e=>{const card=e.target.closest("[data-mall]");if(card)openMall(card.dataset.mall)});
mallGrid.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("[data-mall]")){e.preventDefault();openMall(e.target.dataset.mall)}});
search.addEventListener("input",()=>renderMalls(search.value.trim()));
$("#closeDialog").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
$("#year").textContent=new Date().getFullYear();
$("#menuToggle").addEventListener("click",()=>{const nav=$("#mainNav"),open=nav.classList.toggle("open");$("#menuToggle").setAttribute("aria-expanded",String(open))});
$("#mainNav").addEventListener("click",e=>{if(e.target.closest("a")){$("#mainNav").classList.remove("open");$("#menuToggle").setAttribute("aria-expanded","false")}});
renderMalls();
