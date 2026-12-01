const malls = [
  {id:"vaal-mall",name:"Vaal Mall",city:"Vanderbijlpark",province:"Gauteng",area:"Vaal Triangle",website:"https://vaalmallshopping.co.za/",image:"https://www.nws.co.za/wp-content/uploads/2018/10/Vaal-Mall95.png",description:"A major shopping destination in the Vaal Triangle."},
  {id:"mimosa-mall",name:"Mimosa Mall",city:"Bloemfontein",province:"Free State",area:"Brandwag",website:"https://www.mimosamall.co.za/",image:"https://getoccupi.com/cdn-cgi/image/width%3D900%2Cquality%3D85%2Cformat%3Dauto/https%3A/static.getoccupi.com/uploads/mall_photo/photo/14625/1K1A5201-Large.jpeg",description:"Shopping, dining and entertainment in Bloemfontein."},
  {id:"loch-logan",name:"Loch Logan Waterfront",city:"Bloemfontein",province:"Free State",area:"Central Bloemfontein",website:"https://lochlogan.co.za/",image:"https://iol-prod.appspot.com/image/a1682eb2a443b4724e03e4af9ae550de40fe5ec4/1000/jpeg",description:"A waterfront shopping and entertainment destination."},
  {id:"northridge-mall",name:"Northridge Mall",city:"Bloemfontein",province:"Free State",area:"Northern Bloemfontein",website:"https://northridgemall.co.za/",description:"A shopping destination serving Bloemfontein's northern suburbs."},
  {id:"twin-city-mall",name:"Twin City Mall",city:"Bloemfontein",province:"Free State",area:"Heidedal",website:"https://twincitymall.co.za/",description:"A community shopping centre in Heidedal."},
  {id:"middestad-mall",name:"Middestad Mall",city:"Bloemfontein",province:"Free State",area:"CBD",website:"https://middestadmall.co.za/",image:"https://ucarecdn.com/23f4bad2-9699-4755-a57f-cd6a7cb8ab0b/-/format/auto/-/preview/3000x3000/-/quality/lighter/",description:"A shopping centre in the heart of Bloemfontein CBD."},
  {id:"fleurdal-mall",name:"Fleurdal Mall",city:"Bloemfontein",province:"Free State",area:"Southern Bloemfontein",website:"https://fleurdalmall.co.za/",image:"https://pub-5bcc3edf34304d04b59dc91e1ad9d2fd.r2.dev/southafrica.tortoisepath.com/uploads/2026/01/13162653/tp-image-6170.jpg",description:"A regional shopping centre in Bloemfontein's southern suburbs."},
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
