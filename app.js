const malls = [
  {id:"vaal-mall",name:"Vaal Mall",city:"Vanderbijlpark",province:"Gauteng",area:"Vaal Triangle",website:"https://vaalmallshopping.co.za/",image:"https://www.nws.co.za/wp-content/uploads/2018/10/Vaal-Mall95.png",description:"A major shopping destination in the Vaal Triangle."},
  {id:"botshabelo-mall",name:"Botshabelo Mall",city:"Botshabelo",province:"Free State",area:"Botshabelo",website:"",description:"A community shopping mall serving Botshabelo and surrounding areas."}
];
const $=s=>document.querySelector(s);
const mallGrid=$("#mallGrid"), search=$("#mallSearch"), dialog=$("#detailDialog");
function mallZone(m){return m.city==="Vanderbijlpark"?"Vaal":m.city;}
function renderMalls(query=""){
 const filtered=malls.filter(m=>(m.name+" "+m.city+" "+m.province+" "+m.area).toLowerCase().includes(query.toLowerCase()));
 $("#mallCount").textContent=filtered.length+" mall"+(filtered.length===1?"":"s");
 mallGrid.innerHTML=filtered.length?filtered.map((m,i)=>`<article class="mall-card" data-mall="${m.id}" tabindex="0" role="button" aria-label="View ${m.name}"><div class="mall-visual">${m.image?`<img class="mall-photo" src="${m.image}" alt="Mall interior concept for ${m.name}" loading="lazy">`:`<div class="mall-photo-placeholder"><span>${m.name}</span></div>`}<div class="mall-photo-shade"></div><span class="mall-visual-kicker">NOVAAI MALLS</span><div class="mall-visual-title"><strong>${mallZone(m)}</strong><span>ON MALL</span></div><span class="mall-number">N° ${String(i+1).padStart(2,"0")}</span></div><div class="mall-card-body"><span class="mall-location">${m.city} · ${m.province}</span><h3>${m.name}</h3><div class="mall-meta"><span>${m.area}</span><span class="mall-open">View details ↗</span></div><div class="card-link"><span>EXPLORE MALL</span><span>→</span></div></div></article>`).join(""):'<div class="empty-state">No malls match that search. Try another mall or location.</div>';
}
function openMall(id){
 const mall=malls.find(m=>m.id===id);if(!mall)return;
 const website=mall.website?`<a class="button button-light" href="${mall.website}" target="_blank" rel="noopener noreferrer">Visit official mall website <span>↗</span></a>`:'<p class="dialog-muted">Official website link is not currently available.</p>';
 $("#dialogContent").innerHTML=`<p class="eyebrow">${mallZone(mall).toUpperCase()} ON MALL · ${mall.province.toUpperCase()}</p><h2 class="dialog-title">${mall.name}</h2><p class="dialog-muted">${mall.description}</p><p class="dialog-muted">Area: ${mall.area}</p><div class="mall-detail-actions">${website}</div>`;
 dialog.showModal();
}
mallGrid.addEventListener("click",e=>{const card=e.target.closest("[data-mall]");if(card)openMall(card.dataset.mall)});
mallGrid.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("[data-mall]")){e.preventDefault();openMall(e.target.dataset.mall)}});
search.addEventListener("input",()=>renderMalls(search.value));
$("#closeDialog").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
$("#year").textContent=new Date().getFullYear();
$("#menuToggle").addEventListener("click",()=>{const nav=$("#mainNav"),open=nav.classList.toggle("open");$("#menuToggle").setAttribute("aria-expanded",String(open))});
$("#mainNav").addEventListener("click",e=>{if(e.target.closest("a")){$("#mainNav").classList.remove("open");$("#menuToggle").setAttribute("aria-expanded","false")}});
renderMalls();
